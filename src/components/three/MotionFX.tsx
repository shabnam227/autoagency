/**
 * Subtle motion cues for the city scenes:
 *  - speed streaks: faint instanced light streaks around the vehicle, only above city speeds,
 *  - wheel dust: soft particles kicked up behind the rear wheels when accelerating or braking.
 * Both are disabled in reduced-motion mode and on the low tier.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { anim } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'

function rand(a: number, b: number) {
  return a + Math.random() * (b - a)
}

function SpeedStreaks() {
  const n = 70
  const { mesh, mat, items } = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.012, 0.012, 3)
    const mat = new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
    const mesh = new THREE.InstancedMesh(geo, mat, n)
    mesh.frustumCulled = false
    const items = Array.from({ length: n }, () => {
      const a = rand(0, Math.PI * 2)
      const r = rand(2.6, 7)
      return { x: Math.cos(a) * r, y: Math.max(0.15, 1.2 + Math.sin(a) * r * 0.45), z: rand(-30, 30) }
    })
    return { mesh, mat, items }
  }, [])
  useEffect(() => () => {
    mesh.geometry.dispose()
    mat.dispose()
  }, [mesh, mat])
  const d = useMemo(() => new THREE.Object3D(), [])
  const last = useRef(anim.odo)
  useFrame(() => {
    const k = THREE.MathUtils.clamp((anim.speed - 25) / 25, 0, 1) * anim.streaks * (anim.envCity > 0.5 ? 1 : 0)
    mesh.visible = k > 0.01
    const moved = anim.odo - last.current
    last.current = anim.odo
    if (!mesh.visible) return
    mat.opacity = 0.16 * k
    items.forEach((it, i) => {
      it.z -= moved * 1.6
      if (it.z < -30) it.z += 60
      if (it.z > 30) it.z -= 60
      d.position.set(anim.vx + it.x, it.y, anim.vz + it.z)
      d.updateMatrix()
      mesh.setMatrixAt(i, d.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })
  return <primitive object={mesh} />
}

function WheelDust() {
  const n = 90
  const { points, geo, mat, ps } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(n), 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uColor: { value: new THREE.Color('#9c8f7c') } },
      vertexShader: `attribute float aAlpha; varying float vA; void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = 90.0 / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uColor, vA * (1.0 - d * 2.0) * 0.35); }`,
    })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    const ps = Array.from({ length: n }, () => ({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }))
    return { points, geo, mat, ps }
  }, [])
  useEffect(() => () => {
    geo.dispose()
    mat.dispose()
  }, [geo, mat])
  const prev = useRef({ speed: 0, i: 0, acc: 0 })
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const P = prev.current
    const accel = dt > 0 ? Math.abs(anim.speed - P.speed) / dt : 0
    P.speed = anim.speed
    const on = anim.envCity > 0.5
    points.visible = on
    if (!on) return
    // emission rate rises with acceleration/braking and a little with speed
    const rate = Math.min(60, accel * 0.8 + (anim.speed > 8 ? anim.speed * 0.15 : 0))
    P.acc += rate * dt
    const c = Math.cos(anim.vRot)
    const s = Math.sin(anim.vRot)
    while (P.acc >= 1) {
      P.acc -= 1
      const p = ps[P.i]
      P.i = (P.i + 1) % n
      const lx = (Math.random() > 0.5 ? 1 : -1) * 0.62
      const lz = -1.2
      p.x = anim.vx + c * lx + s * lz
      p.z = anim.vz - s * lx + c * lz
      p.y = 0.05
      p.vx = rand(-0.3, 0.3)
      p.vy = rand(0.15, 0.5)
      p.vz = -rand(0.2, 0.8)
      p.life = 1
    }
    const pos = geo.attributes.position as THREE.BufferAttribute
    const alpha = geo.attributes.aAlpha as THREE.BufferAttribute
    ps.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt * 0.9
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        p.vy *= 0.97
      }
      pos.setXYZ(i, p.x, p.y, p.z)
      alpha.setX(i, Math.max(0, p.life))
    })
    pos.needsUpdate = true
    alpha.needsUpdate = true
  })
  return <primitive object={points} />
}

export default function MotionFX() {
  const tier = useAppStore((s) => s.tier)
  const reduced = useAppStore((s) => s.reducedMotion)
  if (tier === 'low' || reduced) return null
  return (
    <>
      <SpeedStreaks />
      <WheelDust />
    </>
  )
}
