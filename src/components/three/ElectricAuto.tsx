import { Suspense, useEffect, useMemo, useRef } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { anim, intro, vehicleOffset } from '../../animations/animState'
import { parts as partMeta, modelConfig } from '../../config/vehicleConfig'
import { useAppStore } from '../../store/useAppStore'
import { applyPaint, createVehicleMaterials, disposeMaterials, setXray, type VehicleMaterials } from './materials'
import { buildProceduralAuto, disposeObject, WHEEL_RADIUS, type BuiltAuto } from './AutoComponents'
import { createScreen, drawDashboard } from '../../utils/screens'
import { damp } from '../../utils/math'
import Driver from './Driver'
import BatterySystem from './BatterySystem'
import { AssemblyLabels, VehicleHotspots } from './Hotspots'
import { FareTag } from './ConventionalAuto'

/** Volumetric-style light cone (additive, view-independent falloff). */
function makeConeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uIntensity: { value: 0 }, uColor: { value: new THREE.Color('#cfeaff') } },
    vertexShader: /* glsl */ `
      varying float vZ; varying vec3 vN; varying vec3 vV;
      void main(){ vZ = position.z; vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uIntensity; uniform vec3 uColor; varying float vZ; varying vec3 vN; varying vec3 vV;
      void main(){ float along = 1.0 - clamp(vZ / 5.0, 0.0, 1.0);
        float edge = pow(abs(dot(vN, vV)), 1.6);
        gl_FragColor = vec4(uColor, along * along * edge * 0.16 * uIntensity); }`,
  })
}

function buildFromGLTF(scene: THREE.Object3D, m: VehicleMaterials): BuiltAuto {
  const root = scene.clone(true) as THREE.Group
  const parts: Record<string, THREE.Object3D> = {}
  partMeta.forEach((p) => {
    const o = root.getObjectByName(p.name)
    if (o) {
      o.userData.base = o.position.clone()
      parts[p.name] = o
    }
  })
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (mesh.isMesh) {
      mesh.castShadow = mesh.receiveShadow = true
      const name = (mesh.material as THREE.Material)?.name?.toLowerCase() ?? ''
      if (name.includes('paint')) mesh.material = m.paint
      if (name.includes('glass')) mesh.material = m.glass
    }
  })
  const dummy = new THREE.Object3D()
  const screen = (root.getObjectByName('dash_screen') as THREE.Mesh) ?? new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001))
  const head = ['headlight_left', 'headlight_right'].map((n) => {
    const o = root.getObjectByName(n)
    return { pos: o ? o.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1, 1.4), dir: new THREE.Vector3(0, -0.08, 1).normalize() }
  })
  return {
    root,
    sprung: root,
    parts,
    spins: {
      wheel_front: parts.wheel_front ?? dummy,
      wheel_rear_left: parts.wheel_rear_left ?? dummy,
      wheel_rear_right: parts.wheel_rear_right ?? dummy,
    },
    rotor: root.getObjectByName('motor_rotor') ?? dummy,
    steer: parts.steering_handle ?? dummy,
    dashScreen: screen,
    cells: new THREE.InstancedMesh(new THREE.BufferGeometry(), m.cell, 0),
    headAnchors: head,
    anchors: {
      battery: new THREE.Vector3(0, 0.58, -0.76),
      controller: new THREE.Vector3(0, 0.32, -0.15),
      motor: new THREE.Vector3(0.18, 0.27, -0.95),
      port: (root.getObjectByName('charging_port')?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3(0.68, 0.82, -1.15)),
      wheelL: new THREE.Vector3(0.62, 0.25, -0.95),
      wheelR: new THREE.Vector3(-0.62, 0.25, -0.95),
      seat: new THREE.Vector3(0, 0.85, 0.2),
    },
  }
}

function GLBAuto({ url, m, children }: { url: string; m: VehicleMaterials; children: (b: BuiltAuto) => React.ReactNode }) {
  const gltf = useGLTF(url, modelConfig.dracoDecoderPath)
  const built = useMemo(() => buildFromGLTF(gltf.scene, m), [gltf, m])
  return <>{children(built)}</>
}

export default function ElectricAuto() {
  const m = useMemo(createVehicleMaterials, [])
  useEffect(() => () => disposeMaterials(m), [m])
  const procedural = useMemo(() => (modelConfig.glbUrl ? null : buildProceduralAuto(m)), [m])
  useEffect(
    () => () => {
      if (procedural) disposeObject(procedural.root)
    },
    [procedural],
  )

  if (procedural) return <AutoRig built={procedural} m={m} />
  return (
    <Suspense fallback={null}>
      <GLBAuto url={modelConfig.glbUrl} m={m}>
        {(b) => <AutoRig built={b} m={m} />}
      </GLBAuto>
    </Suspense>
  )
}

/** Soft elliptical ground-contact shadow (cheap substitute for AO under the vehicle). */
export function contactShadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64)
  gr.addColorStop(0, 'rgba(0,0,0,0.85)')
  gr.addColorStop(0.55, 'rgba(0,0,0,0.45)')
  gr.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

const glowTexture = (() => {
  let tex: THREE.Texture | null = null
  return () => {
    if (tex) return tex
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(0.25, 'rgba(120,255,210,0.8)')
    gr.addColorStop(1, 'rgba(0,191,255,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, 64, 64)
    tex = new THREE.CanvasTexture(c)
    return tex
  }
})()

function AutoRig({ built, m }: { built: BuiltAuto; m: VehicleMaterials }) {
  const tier = useAppStore((s) => s.tier)
  const screen = useMemo(() => createScreen(512, 196), [])
  const coneMat = useMemo(makeConeMaterial, [])
  const coneGeo = useMemo(() => {
    const g = new THREE.ConeGeometry(1.25, 5, 32, 1, true)
    g.translate(0, -2.5, 0)
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  const lightsRef = useRef<THREE.SpotLight[]>([])
  const cones = useRef<THREE.Mesh[]>([])
  const userExplode = useRef(0)
  const headUser = useRef(1)
  const lastDraw = useRef(0)
  const lastDash = useRef('')
  const contact = useRef<THREE.Mesh>(null)
  const greenSpot = useRef<THREE.SpotLight>(null)
  const greenRing = useRef<THREE.Mesh>(null)
  const contactTex = useMemo(contactShadowTexture, [])
  useEffect(() => () => contactTex.dispose(), [contactTex])

  useEffect(() => {
    const mat = new THREE.MeshBasicMaterial({ map: screen.texture, toneMapped: false })
    built.dashScreen.material = mat
    return () => {
      mat.dispose()
      screen.texture.dispose()
      coneMat.dispose()
      coneGeo.dispose()
    }
  }, [built, screen, coneMat, coneGeo])

  // join sparks: one additive sprite per component
  const sparks = useMemo(() => {
    const group = new THREE.Group()
    const map = glowTexture()
    const list = partMeta.map((p) => {
      const o = built.parts[p.name]
      const box = new THREE.Box3()
      if (o) {
        o.updateWorldMatrix(true, true)
        box.setFromObject(o)
      }
      const center = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3())
      const sm = new THREE.SpriteMaterial({ map, color: '#7dffd0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })
      const sp = new THREE.Sprite(sm)
      sp.position.copy(center)
      sp.visible = false
      group.add(sp)
      return { name: p.name, sprite: sp, center }
    })
    return { group, list }
  }, [built])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const st = useAppStore.getState()
    dt = Math.min(dt, 0.05)

    // ---- root transform (+ interactive offset from the fare-calculator route demo)
    built.root.position.set(anim.vx + vehicleOffset.x, 0, anim.vz + vehicleOffset.z)
    built.root.rotation.y = anim.vRot
    built.root.visible = anim.vehicleVisible > 0.5

    // ---- exploded view (scroll) + user exploded toggle in showroom
    userExplode.current = damp(userExplode.current, st.exploded && anim.showroom > 0.5 ? 1 : 0, 4, dt)
    for (const p of partMeta) {
      const o = built.parts[p.name]
      if (!o) continue
      const e = Math.max(anim.parts[p.name] ?? 0, userExplode.current * 0.75)
      const base = o.userData.base as THREE.Vector3
      const bob = Math.sin(t * 1.3 + p.order * 1.7) * 0.04 * e
      o.position.set(base.x + p.explode[0] * e, base.y + p.explode[1] * e + bob, base.z + p.explode[2] * e)
      if (p.spin) o.rotation.set(p.spin[0] * e, p.spin[1] * e + Math.sin(t * 0.7 + p.order) * 0.05 * e, p.spin[2] * e)
    }

    // ---- wheels & motor
    const wheelAngle = (anim.odo + vehicleOffset.odo) / WHEEL_RADIUS
    built.spins.wheel_front.rotation.x = wheelAngle
    built.spins.wheel_rear_left.rotation.x = wheelAngle
    built.spins.wheel_rear_right.rotation.x = wheelAngle
    built.rotor.rotation.x += dt * (anim.motorSpin * 14 + anim.speed * 0.6 + anim.motorOn * 2)
    built.steer.rotation.y = Math.sin(anim.odo * 0.05) * 0.04 * Math.min(1, anim.speed / 20) - anim.vRot * 0.4 * anim.follow

    // ---- suspension: body bob on road + idle motor shimmer
    const road = Math.min(1, anim.speed / 30)
    built.sprung.position.y = Math.sin(anim.odo * 6.1) * 0.006 * road + Math.sin(anim.odo * 2.3) * 0.008 * road + Math.sin(t * 38) * 0.0008 * anim.motorOn
    built.sprung.rotation.x = Math.sin(anim.odo * 3.7) * 0.004 * road

    // ---- paint (smooth colour change)
    applyPaint(m, st.paint, 1 - Math.exp(-6 * dt))

    // ---- lights
    headUser.current = damp(headUser.current, anim.showroom > 0.5 && !st.headlightsUser ? 0 : 1, 8, dt)
    const head = anim.headlights * intro.head * headUser.current
    m.led.emissiveIntensity = head * 6
    m.tail.emissiveIntensity = anim.taillights * intro.head * 3 + anim.brake * 5
    // turn indicators: ~1.5 Hz blink on the selected side
    const blink = anim.indicator > 0.5 && (t * 1.5) % 1 < 0.55 ? 5 : 0
    m.indL.emissiveIntensity = anim.indicatorSide > 0 ? blink : 0
    m.indR.emissiveIntensity = anim.indicatorSide < 0 ? blink : 0
    if (contact.current) contact.current.visible = anim.envCity > 0.5
    // subtle green spotlight on the electric auto at the end of the fare comparison
    if (greenSpot.current) {
      greenSpot.current.intensity = anim.fareSpot * 60
      greenSpot.current.visible = anim.fareSpot > 0.01
    }
    if (greenRing.current) {
      greenRing.current.visible = anim.fareSpot > 0.01
      ;(greenRing.current.material as THREE.MeshBasicMaterial).opacity = anim.fareSpot * (0.55 + 0.15 * Math.sin(t * 3))
    }
    m.ledAccent.emissiveIntensity = (0.3 + anim.drl * 2.2) * Math.max(0.15, intro.silhouette)
    m.cabin.emissiveIntensity = anim.cabinLight * 3
    m.port.emissiveIntensity = 0.4 + anim.chargeFlow * (2 + Math.sin(t * 6) * 1.2)
    lightsRef.current.forEach((l) => (l.intensity = head * (tier === 'low' ? 0 : 38)))
    coneMat.uniforms.uIntensity.value = head * (0.35 + anim.night * 0.9) * (anim.envCity > 0.5 ? 1 : 0.55)
    cones.current.forEach((c) => (c.visible = head > 0.02))

    // ---- x-ray + battery cells
    setXray(m, anim.xray)
    built.cells.visible = anim.cells > 0.01
    m.battery.opacity = 1 - anim.cells * 0.85
    m.battery.depthWrite = anim.cells < 0.5
    m.cell.emissiveIntensity = anim.cells * (0.4 + anim.energy * 0.6 + anim.chargeFlow * (0.6 + 0.4 * Math.sin(t * 5)))
    m.pcb.emissiveIntensity = anim.cells * 0.8

    // ---- dashboard screen (throttled redraw)
    if (t - lastDraw.current > 1 / 24) {
      const key = `${anim.dashboard.toFixed(2)}|${Math.round(anim.speed)}|${Math.round(anim.batteryPct)}|${Math.round(anim.rangeKm)}|${anim.chargeFlow > 0.5}`
      if (key !== lastDash.current) {
        drawDashboard(screen.ctx, { on: anim.dashboard, speed: anim.speed, battery: anim.batteryPct, range: anim.rangeKm, t, charging: anim.chargeFlow })
        screen.texture.needsUpdate = true
        lastDash.current = key
      }
      lastDraw.current = t
    }

    // ---- join sparks during assembly
    for (const s of sparks.list) {
      const e = anim.parts[s.name] ?? 0
      const f = anim.assembling * Math.max(0, 1 - Math.abs(e - 0.05) / 0.05)
      s.sprite.visible = f > 0.01
      if (s.sprite.visible) {
        const o = built.parts[s.name]
        s.sprite.position.copy(s.center).add(o.position).sub(o.userData.base as THREE.Vector3)
        ;(s.sprite.material as THREE.SpriteMaterial).opacity = f
        const sc = 0.4 + f * 0.9 + Math.random() * 0.15
        s.sprite.scale.set(sc, sc, sc)
      }
    }
  })

  return (
    <>
      <primitive object={built.root} />
      {createPortal(
        <>
          <mesh ref={contact} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.15]} renderOrder={1} visible={false}>
            <planeGeometry args={[1.9, 3.6]} />
            <meshBasicMaterial map={contactTex} transparent depthWrite={false} opacity={0.85} />
          </mesh>
          <spotLight
            ref={(l) => {
              greenSpot.current = l
              if (l) {
                l.target.position.set(0, 0, 0)
                l.add(l.target)
                l.target.position.set(0, -6, 0.0001)
              }
            }}
            position={[0, 6, 0]}
            angle={0.4}
            penumbra={0.8}
            distance={14}
            decay={1.4}
            color="#38ffb0"
            intensity={0}
            visible={false}
          />
          <mesh ref={greenRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.1]} visible={false}>
            <ringGeometry args={[1.75, 1.85, 96]} />
            <meshBasicMaterial color="#00E890" transparent opacity={0} toneMapped={false} depthWrite={false} />
          </mesh>
          <FareTag side="electric" />
        </>,
        built.root,
      )}
      {createPortal(
        <>
          <primitive object={sparks.group} />
          <Driver />
          <BatterySystem anchors={built.anchors} />
          <AssemblyLabels parts={built.parts} />
          <VehicleHotspots />
          {built.headAnchors.map((h, i) => (
            <group key={i} position={h.pos}>
              {tier !== 'low' && (
                <spotLight
                  ref={(l) => {
                    if (l) {
                      lightsRef.current[i] = l
                      l.target.position.set(0, -0.5, 6)
                      l.add(l.target)
                    }
                  }}
                  angle={0.42}
                  penumbra={0.6}
                  distance={22}
                  decay={1.6}
                  color="#e6f4ff"
                  intensity={0}
                />
              )}
              <mesh
                ref={(c) => {
                  if (c) cones.current[i] = c
                }}
                material={coneMat}
                geometry={coneGeo}
                rotation={[0.06, 0, 0]}
                renderOrder={10}
              />
            </group>
          ))}
        </>,
        built.sprung,
      )}
    </>
  )
}

