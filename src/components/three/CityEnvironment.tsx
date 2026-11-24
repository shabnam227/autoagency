/**
 * Procedural city for the driving + sustainability scenes.
 * Buildings are merged into a single draw call; streetlights, trees, light pools, solar panels and
 * traffic are instanced. Day→night (anim.night) and smog→green (anim.green) are shader/material blends.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { anim } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'
import { lerp } from '../../utils/math'

import { city, stops } from '../../config/routeConfig'
import CityDetails from './CityDetails'

export const ROAD_HALF = city.roadHalf
const Z_MIN = city.zMin
const Z_MAX = city.zMax
const CROSS_Z = city.crossZ

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

function facadeTextures() {
  const r = rng(7)
  const lit: boolean[] = []
  for (let i = 0; i < 64; i++) lit.push(r() > 0.45)
  const draw = (emissive: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = emissive ? '#000' : '#c9ced6'
    g.fillRect(0, 0, 256, 256)
    let k = 0
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const on = lit[k++ % 64]
        if (emissive) g.fillStyle = on ? (k % 5 === 0 ? '#9fdcff' : '#ffd9a0') : '#000'
        else g.fillStyle = '#2c3644'
        g.fillRect(x * 64 + 10, y * 64 + 12, 44, 40)
        if (!emissive) {
          g.fillStyle = 'rgba(160,200,230,0.35)'
          g.fillRect(x * 64 + 10, y * 64 + 12, 44, 8)
        }
      }
  }
  return { map: canvasTex(256, 256, draw(false)), emissive: canvasTex(256, 256, draw(true)) }
}

/** Curtain-wall glass facade for modern commercial towers. */
function glassTextures() {
  const r = rng(19)
  const draw = (emissive: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = emissive ? '#000' : '#5f7c95'
    g.fillRect(0, 0, 256, 256)
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 4; x++) {
        const lit = r() > 0.5
        if (emissive) g.fillStyle = lit ? '#bfe3ff' : '#000'
        else {
          const v = 70 + r() * 40
          g.fillStyle = `rgb(${v * 0.7},${v * 0.95},${v * 1.25})`
        }
        g.fillRect(x * 64 + 3, y * 32 + 3, 58, 26)
      }
    if (!emissive) {
      g.fillStyle = 'rgba(255,255,255,0.12)'
      g.fillRect(0, 0, 256, 60)
    }
  }
  return { map: canvasTex(256, 256, draw(false)), emissive: canvasTex(256, 256, draw(true)) }
}

function roadTexture() {
  return canvasTex(256, 512, (g) => {
    g.fillStyle = '#2a2d31'
    g.fillRect(0, 0, 256, 512)
    const r = rng(3)
    for (let i = 0; i < 2500; i++) {
      const v = 30 + r() * 30
      g.fillStyle = `rgb(${v},${v},${v + 3})`
      g.fillRect(r() * 256, r() * 512, 2, 2)
    }
    g.fillStyle = '#e8e8e0'
    g.fillRect(126, 0, 4, 230) // centre dashes
    g.fillStyle = '#d9d9cf'
    g.fillRect(10, 0, 4, 512)
    g.fillRect(242, 0, 4, 512)
    g.fillStyle = '#c9a227'
    g.fillRect(124, 300, 8, 4)
  })
}

export default function CityEnvironment() {
  const tier = useAppStore((s) => s.tier)
  const scene = useThree((s) => s.scene)
  const root = useRef<THREE.Group>(null)
  const density = tier === 'low' ? 0.5 : tier === 'medium' ? 0.75 : 1

  const assets = useMemo(() => {
    const r = rng(42)
    const fac = facadeTextures()
    const buildingMat = new THREE.MeshStandardMaterial({
      map: fac.map,
      emissiveMap: fac.emissive,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0,
      roughness: 0.55,
      metalness: 0.35,
      color: '#b9c2cf',
    })
    const glass = glassTextures()
    const glassMat = new THREE.MeshStandardMaterial({
      map: glass.map,
      emissiveMap: glass.emissive,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0,
      roughness: 0.12,
      metalness: 0.75,
      color: '#cfe0f0',
    })
    const geos: THREE.BufferGeometry[] = []
    const glassGeos: THREE.BufferGeometry[] = []
    const roofSpots: THREE.Vector3[] = []
    const fronts: { x: number; z: number; w: number; h: number; side: number }[] = []
    const inCross = (z: number, half: number) => CROSS_Z.some((c) => Math.abs(z - c) < 9 + half)
    for (const side of [-1, 1]) {
      for (const row of [0, 1]) {
        let z = Z_MIN
        while (z < Z_MAX) {
          const w = 8 + r() * 10
          const d = 8 + r() * 8
          const h = row === 0 ? 10 + r() * 34 : 25 + r() * 70
          const cz = z + w / 2
          if (!inCross(cz, w / 2) && r() < density + 0.1) {
            const cx = side * (ROAD_HALF + 7 + row * 22 + d / 2 + r() * 2)
            const g = new THREE.BoxGeometry(d, h, w)
            const uv = g.attributes.uv as THREE.BufferAttribute
            const scale = [
              [w / 4, h / 3.5],
              [w / 4, h / 3.5],
              [0, 0],
              [0, 0],
              [d / 4, h / 3.5],
              [d / 4, h / 3.5],
            ]
            for (let f = 0; f < 6; f++)
              for (let v = 0; v < 4; v++) {
                const i = f * 4 + v
                if (f === 2 || f === 3) uv.setXY(i, 0.01, 0.01)
                else uv.setXY(i, uv.getX(i) * scale[f][0], uv.getY(i) * scale[f][1])
              }
            g.translate(cx, h / 2, cz)
            const isGlass = h > 30 && r() > 0.45
            ;(isGlass ? glassGeos : geos).push(g)
            if (row === 0 && r() > 0.35) roofSpots.push(new THREE.Vector3(cx, h + 0.05, cz))
            if (row === 0 && !isGlass) fronts.push({ x: cx - side * (d / 2), z: cz, w, h, side })
          }
          z += w + 1.5 + r() * 3
        }
      }
    }
    const buildings = new THREE.Mesh(mergeGeometries(geos), buildingMat)
    buildings.receiveShadow = true
    geos.forEach((g) => g.dispose())
    const towers = new THREE.Mesh(glassGeos.length ? mergeGeometries(glassGeos) : new THREE.BufferGeometry(), glassMat)
    glassGeos.forEach((g) => g.dispose())

    // roads
    const roadTex = roadTexture()
    roadTex.repeat.set(1, (Z_MAX - Z_MIN) / 16)
    const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.8, metalness: 0.1 })
    const crossTex = roadTexture()
    crossTex.repeat.set(1, 8)
    const crossMat = new THREE.MeshStandardMaterial({ map: crossTex, roughness: 0.8 })
    const zebraTex = canvasTex(256, 64, (g) => {
      g.fillStyle = '#2a2d31'
      g.fillRect(0, 0, 256, 64)
      g.fillStyle = '#e6e6de'
      for (let i = 0; i < 12; i++) g.fillRect(i * 22 + 4, 4, 12, 56)
    })
    const zebraMat = new THREE.MeshStandardMaterial({ map: zebraTex, roughness: 0.75, transparent: false })
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: '#5b616b', roughness: 0.9 })
    const groundMat = new THREE.MeshStandardMaterial({ color: '#30353c', roughness: 1 })

    // keep story stops clear of poles and trunks (characters walk and cameras sit there)
    const nearStop = (z: number) => Object.values(stops).some((sz) => Math.abs(z - sz) < 7)
    // streetlights
    const lamps: THREE.Vector3[] = []
    for (let z = Z_MIN; z < Z_MAX; z += 24)
      for (const s of [-1, 1]) if (!CROSS_Z.some((c) => Math.abs(z - c) < 8) && !(s > 0 && nearStop(z + 12))) lamps.push(new THREE.Vector3(s * (ROAD_HALF + 0.8), 0, z + (s > 0 ? 12 : 0)))
    // trees
    const trees: THREE.Vector3[] = []
    for (let z = Z_MIN; z < Z_MAX; z += 12)
      for (const s of [-1, 1]) if (!CROSS_Z.some((c) => Math.abs(z - c) < 9) && !(s > 0 && nearStop(z + 7)) && r() < 0.85 * density + 0.15) trees.push(new THREE.Vector3(s * (ROAD_HALF + 2.6), 0, z + 6 + r() * 3))
    // wind turbines (sustainability)
    const turbines = Array.from({ length: 6 }, (_, i) => new THREE.Vector3(-150 - (i % 2) * 30, 0, 60 + i * 55))

    return { buildings, buildingMat, towers, glassMat, fronts, roadMat, crossMat, zebraMat, sidewalkMat, groundMat, lamps, trees, roofSpots, turbines, textures: [fac.map, fac.emissive, glass.map, glass.emissive, roadTex, crossTex, zebraTex] }
  }, [density])

  useEffect(
    () => () => {
      assets.buildings.geometry.dispose()
      assets.towers.geometry.dispose()
      ;[assets.buildingMat, assets.glassMat, assets.roadMat, assets.crossMat, assets.zebraMat, assets.sidewalkMat, assets.groundMat].forEach((m) => m.dispose())
      assets.textures.forEach((t) => t.dispose())
    },
    [assets],
  )

  // instanced: lamp poles, lamp heads, light pools, trunks, foliage, solar panels
  const inst = useMemo(() => {
    const d = new THREE.Object3D()
    const make = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, fn: (i: number) => void) => {
      const m = new THREE.InstancedMesh(geo, mat, n)
      for (let i = 0; i < n; i++) {
        d.position.set(0, 0, 0)
        d.rotation.set(0, 0, 0)
        d.scale.set(1, 1, 1)
        fn(i)
        d.updateMatrix()
        m.setMatrixAt(i, d.matrix)
      }
      m.instanceMatrix.needsUpdate = true
      return m
    }
    const poleMat = new THREE.MeshStandardMaterial({ color: '#2b3038', metalness: 0.7, roughness: 0.4 })
    const headMat = new THREE.MeshStandardMaterial({ color: '#dfe7ee', emissive: '#ffe2b0', emissiveIntensity: 0, toneMapped: false })
    const poolMat = new THREE.MeshBasicMaterial({
      map: canvasTex(128, 128, (g) => {
        const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
        gr.addColorStop(0, 'rgba(255,214,160,0.9)')
        gr.addColorStop(1, 'rgba(255,214,160,0)')
        g.fillStyle = gr
        g.fillRect(0, 0, 128, 128)
      }),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    })
    const L = assets.lamps
    const poles = make(new THREE.CylinderGeometry(0.07, 0.1, 7, 8), poleMat, L.length, (i) => d.position.set(L[i].x, 3.5, L[i].z))
    const arms = make(new THREE.BoxGeometry(1.8, 0.08, 0.1), poleMat, L.length, (i) => d.position.set(L[i].x - Math.sign(L[i].x) * 0.9, 7, L[i].z))
    const heads = make(new THREE.BoxGeometry(0.7, 0.1, 0.28), headMat, L.length, (i) => d.position.set(L[i].x - Math.sign(L[i].x) * 1.7, 6.93, L[i].z))
    const pools = make(new THREE.PlaneGeometry(9, 9), poolMat, L.length, (i) => {
      d.position.set(L[i].x - Math.sign(L[i].x) * 2.2, 0.03, L[i].z)
      d.rotation.x = -Math.PI / 2
    })
    pools.renderOrder = 2
    const T = assets.trees
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#3b2b20', roughness: 1 })
    const leafMat = new THREE.MeshStandardMaterial({ color: '#2f7a46', roughness: 0.9, flatShading: true })
    const trunks = make(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 6), trunkMat, T.length, (i) => d.position.set(T[i].x, 1.2, T[i].z))
    const leaves = make(new THREE.IcosahedronGeometry(1.5, 1), leafMat, T.length, (i) => {
      d.position.set(T[i].x, 3.4, T[i].z)
      d.scale.set(1, 1.15, 1)
    })
    const R = assets.roofSpots
    const solarMat = new THREE.MeshStandardMaterial({ color: '#0d2a4a', metalness: 0.8, roughness: 0.2, emissive: '#00BFFF', emissiveIntensity: 0.05 })
    const solar = make(new THREE.BoxGeometry(5, 0.08, 3), solarMat, R.length, (i) => {
      d.position.set(R[i].x, R[i].y + 0.5, R[i].z)
      d.rotation.z = Math.sign(R[i].x) * 0.35
    })
    ;[poles, arms, heads, trunks, leaves].forEach((m) => (m.castShadow = tier === 'high'))
    return { poles, arms, heads, pools, trunks, leaves, solar, headMat, poolMat, leafMat, solarMat, trunkMat, poleMat }
  }, [assets, tier])

  useEffect(
    () => () => {
      Object.values(inst).forEach((v) => {
        if (v instanceof THREE.InstancedMesh) v.geometry.dispose()
        else if (v instanceof THREE.Material) {
          ;(v as THREE.MeshBasicMaterial).map?.dispose()
          v.dispose()
        }
      })
    },
    [inst],
  )

  // traffic
  const cars = useMemo(() => {
    const r = rng(11)
    return Array.from({ length: tier === 'low' ? 5 : 10 }, (_, i) => ({
      offset: r() * (Z_MAX - Z_MIN),
      lane: i % 3 === 0 ? 2.6 : -2.6,
      color: ['#d9dde3', '#1d2633', '#7a1a22', '#2d5c8a', '#9aa3ae'][i % 5],
      speed: 0.6 + r() * 0.5,
    }))
  }, [tier])
  const carRefs = useRef<(THREE.Group | null)[]>([])
  const carLightMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4d6', emissiveIntensity: 0, toneMapped: false }), [])
  const carTailMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#400', emissive: '#ff2030', emissiveIntensity: 0, toneMapped: false }), [])

  const sky = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uNight: { value: 0 }, uSmog: { value: 0 }, uSunset: { value: 0 } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uNight; uniform float uSmog; uniform float uSunset; varying vec3 vP;
          void main(){ float h = clamp(vP.y, -0.1, 1.0);
            vec3 dayTop = vec3(0.24,0.46,0.72); vec3 dayHor = vec3(0.78,0.86,0.92);
            vec3 nTop = vec3(0.01,0.015,0.035); vec3 nHor = vec3(0.06,0.09,0.15);
            vec3 sTop = vec3(0.42,0.38,0.3); vec3 sHor = vec3(0.62,0.54,0.4);
            vec3 gTop = vec3(0.3,0.32,0.55); vec3 gHor = vec3(1.0,0.56,0.3);
            vec3 top = mix(mix(mix(dayTop, gTop, uSunset), sTop, uSmog), nTop, uNight);
            vec3 hor = mix(mix(mix(dayHor, gHor, uSunset), sHor, uSmog), nHor, uNight);
            float sunDisc = smoothstep(0.995, 0.999, dot(vP, normalize(vec3(-0.75, 0.1, 0.65)))) * uSunset * (1.0 - uNight);
            hor += sunDisc * vec3(1.0, 0.75, 0.45) * 2.0;
            vec3 c = mix(hor, top, pow(max(h,0.0), 0.6));
            float star = step(0.9985, fract(sin(dot(floor(vP.xz*300.0), vec2(12.9898,78.233))) * 43758.5453)) * uNight * step(0.15, h);
            gl_FragColor = vec4(c + star, 1.0); }`,
      }),
    [],
  )
  const fog = useMemo(() => new THREE.FogExp2('#c8d4de', 0.006), [])
  const turbineRefs = useRef<(THREE.Group | null)[]>([])
  const fogDay = useMemo(() => new THREE.Color('#bfd0dc'), [])
  const fogNight = useMemo(() => new THREE.Color('#0b1220'), [])
  const fogSmog = useMemo(() => new THREE.Color('#9c8a66'), [])
  const fogSunset = useMemo(() => new THREE.Color('#d9a27a'), [])
  const leafGreen = useMemo(() => new THREE.Color('#2f7a46'), [])
  const leafDull = useMemo(() => new THREE.Color('#6b6a4a'), [])
  const bldClean = useMemo(() => new THREE.Color('#c4cdd9'), [])
  const bldSmog = useMemo(() => new THREE.Color('#8e877c'), [])

  useEffect(() => () => {
    sky.dispose()
    carLightMat.dispose()
    carTailMat.dispose()
  }, [sky, carLightMat, carTailMat])

  useFrame((s, dt) => {
    const vis = anim.envCity > 0.5
    if (root.current) root.current.visible = vis
    scene.fog = vis ? fog : null
    if (!vis) return
    const night = anim.night
    const smog = 1 - anim.green
    sky.uniforms.uNight.value = night
    sky.uniforms.uSmog.value = smog
    sky.uniforms.uSunset.value = anim.sunset
    fog.color.copy(fogDay).lerp(fogSunset, anim.sunset).lerp(fogSmog, smog).lerp(fogNight, night)
    fog.density = (0.0045 + smog * 0.03 + night * 0.002) * (1 - anim.netAerial * 0.75)
    const windows = Math.max(night, anim.sunset * 0.25)
    assets.buildingMat.emissiveIntensity = windows * 1.3
    assets.glassMat.emissiveIntensity = windows * 1.1
    assets.buildingMat.color.copy(bldClean).lerp(bldSmog, smog)
    inst.headMat.emissiveIntensity = night * 5
    inst.poolMat.opacity = night * 0.55
    inst.leafMat.color.copy(leafGreen).lerp(leafDull, smog)
    inst.solar.visible = anim.green > 0.05
    inst.solar.scale.setScalar(1)
    inst.solarMat.opacity = 1
    inst.leaves.scale.setScalar(1)
    carLightMat.emissiveIntensity = 1 + night * 5
    carTailMat.emissiveIntensity = 0.5 + night * 3
    // traffic is deterministic w.r.t. scroll (odometer) plus a small time drift
    const span = Z_MAX - Z_MIN
    cars.forEach((c, i) => {
      const g = carRefs.current[i]
      if (!g) return
      const dir = c.lane > 0 ? 1 : -1
      let z = c.offset + anim.odo * (dir > 0 ? 0.55 : -0.9) * c.speed + s.clock.elapsedTime * 2 * dir
      z = ((((z - Z_MIN) % span) + span) % span) + Z_MIN
      // keep same-lane traffic out of the hero vehicle's way (shift past it, preserving spacing)
      if (dir > 0 && Math.abs(anim.vx - c.lane) < 1.8 && Math.abs(z - anim.vz) < 14) z += 28
      g.visible = anim.traffic > 0.5
      g.position.set(c.lane, 0, z)
      g.rotation.y = dir > 0 ? 0 : Math.PI
    })
    turbineRefs.current.forEach((t) => {
      if (!t) return
      t.scale.setScalar(Math.max(0.001, anim.green))
      const rotor = t.children[1]
      if (rotor) rotor.rotation.z += dt * 0.8
    })
  })

  const span = Z_MAX - Z_MIN
  const mid = (Z_MAX + Z_MIN) / 2
  return (
    <group ref={root} visible={false}>
      <mesh material={sky}>
        <sphereGeometry args={[700, 32, 16]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, mid]} material={assets.groundMat} receiveShadow>
        <planeGeometry args={[600, span + 200]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, mid]} material={assets.roadMat} receiveShadow>
        <planeGeometry args={[ROAD_HALF * 2, span]} />
      </mesh>
      {CROSS_Z.map((z) => (
        <group key={z}>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.004, z]} material={assets.crossMat} receiveShadow>
            <planeGeometry args={[12, 140]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, z + s * 7.5]} material={assets.zebraMat}>
              <planeGeometry args={[ROAD_HALF * 2, 2.2]} />
            </mesh>
          ))}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (ROAD_HALF + 2.2), 0.075, mid]} material={assets.sidewalkMat} receiveShadow>
          <boxGeometry args={[4.4, 0.15, span]} />
        </mesh>
      ))}
      <primitive object={assets.buildings} />
      <primitive object={assets.towers} />
      <CityDetails fronts={assets.fronts} />
      <primitive object={inst.poles} />
      <primitive object={inst.arms} />
      <primitive object={inst.heads} />
      <primitive object={inst.pools} />
      <primitive object={inst.trunks} />
      <primitive object={inst.leaves} />
      <primitive object={inst.solar} />
      {cars.map((c, i) => (
        <group key={i} ref={(g) => void (carRefs.current[i] = g)}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.8, 0.7, 4.2]} />
            <meshStandardMaterial color={c.color} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.1, -0.2]}>
            <boxGeometry args={[1.6, 0.5, 2.2]} />
            <meshStandardMaterial color="#121821" metalness={0.8} roughness={0.15} />
          </mesh>
          {[-0.65, 0.65].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.6, 2.11]} material={carLightMat}>
                <boxGeometry args={[0.35, 0.12, 0.02]} />
              </mesh>
              <mesh position={[x, 0.65, -2.11]} material={carTailMat}>
                <boxGeometry args={[0.35, 0.1, 0.02]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {assets.turbines.map((p, i) => (
        <group key={i} position={p} ref={(g) => void (turbineRefs.current[i] = g)}>
          <mesh position={[0, 22, 0]}>
            <cylinderGeometry args={[0.5, 1.1, 44, 10]} />
            <meshStandardMaterial color="#e9eef2" roughness={0.6} />
          </mesh>
          <group position={[1.2, 44, 0]} rotation={[0, Math.PI / 2, 0]}>
            {[0, 1, 2].map((b) => (
              <mesh key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]} position={[0, 0, 0]}>
                <boxGeometry args={[0.9, 16, 0.2]} />
                <meshStandardMaterial color="#f3f6f8" roughness={0.5} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      <SunLight />
    </group>
  )
}

/** Directional sun/moon that follows the vehicle so the shadow frustum stays tight. */
const sunsetColor = new THREE.Color('#ffa765')

function SunLight() {
  const tier = useAppStore((s) => s.tier)
  const light = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  useFrame(() => {
    const l = light.current
    if (!l) return
    const low = anim.sunset * (1 - anim.night)
    l.position.set(anim.vx + lerp(30, -45, low), lerp(50, 14, low), anim.vz + lerp(-20, 35, low))
    l.target.position.set(anim.vx, 0, anim.vz + 8)
    l.target.updateMatrixWorld()
    l.intensity = lerp(2.6, 0.12, anim.night) * lerp(0.55, 1, anim.green)
    if (anim.night > 0.5) l.color.set('#9fb4ff')
    else l.color.set('#fff1dc').lerp(sunsetColor, anim.sunset)
    if (hemi.current) hemi.current.intensity = lerp(lerp(1.1, 0.75, anim.sunset), 0.18, anim.night)
  })
  return (
    <>
      <directionalLight
        ref={light}
        castShadow={tier === 'high'}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={150}
        shadow-bias={-0.0005}
      />
      <hemisphereLight ref={hemi} args={['#cfe3ff', '#3a3530', 1]} />
    </>
  )
}
