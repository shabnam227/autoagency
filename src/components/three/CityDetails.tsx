/**
 * Street-level city detail: shopfronts with illuminated signs, bus shelters, traffic signals with
 * cross traffic, street furniture, road signs, instanced pedestrians and the use-case landmarks.
 * Repeated objects are instanced; everything is generated procedurally (no downloads).
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { anim } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'
import { city, stops } from '../../config/routeConfig'
import { scenarios, type LandmarkType } from '../../config/scenarioConfig'

const RH = city.roadHalf
const SW = RH + city.sidewalkWidth // outer sidewalk edge

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function signTexture(text: string, bg: string, fg: string, w = 512, h = 128, font = 'bold 64px "Space Grotesk Variable", Arial, sans-serif') {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = fg
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, w / 2, h / 2 + 4, w - 30)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

type Front = { x: number; z: number; w: number; h: number; side: number }

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, n: number, place: (d: THREE.Object3D, i: number) => void, color?: (i: number) => THREE.Color) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n))
  const d = new THREE.Object3D()
  for (let i = 0; i < n; i++) {
    d.position.set(0, 0, 0)
    d.rotation.set(0, 0, 0)
    d.scale.set(1, 1, 1)
    place(d, i)
    d.updateMatrix()
    m.setMatrixAt(i, d.matrix)
    if (color) m.setColorAt(i, color(i))
  }
  m.count = n
  m.instanceMatrix.needsUpdate = true
  return m
}

// ---------------------------------------------------------------- shops + street furniture
function useStatic(fronts: Front[]) {
  const tier = useAppStore((s) => s.tier)
  const res = useMemo(() => {
    const r = rng(77)
    const palette = ['#e4572e', '#29335c', '#f3a712', '#2e8b57', '#a8201a', '#3d5a80', '#9c6644', '#0f7173', '#c9184a']
    const signPalette = ['#ffd166', '#06d6a0', '#ef476f', '#8ecae6', '#ffffff', '#f4a261']
    const awningMat = new THREE.MeshStandardMaterial({ roughness: 0.8 })
    const shopGlassMat = new THREE.MeshStandardMaterial({ color: '#1d2a36', roughness: 0.1, metalness: 0.6, emissive: '#ffd9a0', emissiveIntensity: 0 })
    const signMat = new THREE.MeshBasicMaterial({ toneMapped: false })
    const metal = new THREE.MeshStandardMaterial({ color: '#3a4049', metalness: 0.7, roughness: 0.4 })
    const wood = new THREE.MeshStandardMaterial({ color: '#7b5a3c', roughness: 0.8 })
    const blueSign = new THREE.MeshStandardMaterial({ color: '#1f5fa8', roughness: 0.5, emissive: '#0b2a55', emissiveIntensity: 0.2 })
    const planter = new THREE.MeshStandardMaterial({ color: '#8d8a83', roughness: 0.9 })
    const shrub = new THREE.MeshStandardMaterial({ color: '#3f7d3a', roughness: 0.9, flatShading: true })

    const F = fronts
    const face = (d: THREE.Object3D, f: Front, out: number, y: number) => {
      d.position.set(f.x - f.side * out, y, f.z)
      d.rotation.y = f.side > 0 ? -Math.PI / 2 : Math.PI / 2
    }
    const awnings = instanced(new THREE.BoxGeometry(1, 0.08, 1.4), awningMat, F.length, (d, i) => {
      face(d, F[i], 0.7, 3.2)
      d.scale.set(F[i].w * 0.85, 1, 1)
      d.rotation.x = 0
    }, () => new THREE.Color(palette[Math.floor(r() * palette.length)]))
    const shopGlass = instanced(new THREE.PlaneGeometry(1, 2.6), shopGlassMat, F.length, (d, i) => {
      face(d, F[i], 0.02, 1.4)
      d.scale.set(F[i].w * 0.8, 1, 1)
    })
    const signs = instanced(new THREE.BoxGeometry(1, 0.55, 0.08), signMat, F.length, (d, i) => {
      face(d, F[i], 0.06, 3.75)
      d.scale.set(F[i].w * 0.6, 1, 1)
    }, () => new THREE.Color(signPalette[Math.floor(r() * signPalette.length)]))

    // benches, bins, planters along both sidewalks; bollards at crossings
    const furn: { x: number; z: number; s: number }[] = []
    for (let z = city.zMin + 10; z < city.zMax; z += 18)
      for (const s of [-1, 1]) if (!city.crossZ.some((c) => Math.abs(z - c) < 12) && Object.values(stops).every((sz) => Math.abs(z - sz) > 6)) furn.push({ x: s * (SW - 0.6), z: z + r() * 4, s })
    const benchSeat = instanced(new THREE.BoxGeometry(0.45, 0.06, 1.6), wood, furn.length, (d, i) => {
      d.position.set(furn[i].x, 0.6, furn[i].z)
    })
    const benchLegs = instanced(new THREE.BoxGeometry(0.4, 0.45, 0.06), metal, furn.length * 2, (d, i) => {
      const f = furn[i >> 1]
      d.position.set(f.x, 0.38, f.z + (i % 2 ? 0.65 : -0.65))
    })
    const planters = instanced(new THREE.BoxGeometry(0.9, 0.5, 0.9), planter, furn.length, (d, i) => {
      d.position.set(furn[i].x, 0.4, furn[i].z + 2.6)
    })
    const shrubs = instanced(new THREE.IcosahedronGeometry(0.5, 1), shrub, furn.length, (d, i) => {
      d.position.set(furn[i].x, 0.85, furn[i].z + 2.6)
      d.scale.set(1, 0.75, 1)
    })
    const bollardPos: [number, number][] = []
    for (const c of city.crossZ) for (const s of [-1, 1]) for (const e of [-1, 1]) for (let k = 0; k < 3; k++) bollardPos.push([s * (RH + 0.35), c + e * (9.2 + k * 0.9)])
    const bollards = instanced(new THREE.CylinderGeometry(0.07, 0.08, 0.8, 10), metal, bollardPos.length, (d, i) => d.position.set(bollardPos[i][0], 0.55, bollardPos[i][1]))
    // road signs (blue direction plates) before each crossing
    const signPos: [number, number, number][] = []
    for (const c of city.crossZ) {
      signPos.push([RH + 0.6, c - 24, 1])
      signPos.push([-RH - 0.6, c + 24, -1])
    }
    const signPoles = instanced(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), metal, signPos.length, (d, i) => d.position.set(signPos[i][0], 1.75, signPos[i][1]))
    const signPlates = instanced(new THREE.BoxGeometry(1.3, 0.7, 0.04), blueSign, signPos.length, (d, i) => {
      d.position.set(signPos[i][0] - signPos[i][2] * 0.5, 3.0, signPos[i][1])
      d.rotation.y = signPos[i][2] > 0 ? 0 : Math.PI
    })
    const meshes = [awnings, shopGlass, signs, benchSeat, benchLegs, planters, shrubs, bollards, signPoles, signPlates]
    meshes.forEach((m) => (m.castShadow = tier === 'high'))
    shopGlass.castShadow = false
    return { meshes, mats: [awningMat, shopGlassMat, signMat, metal, wood, blueSign, planter, shrub], shopGlassMat, signMat }
  }, [fronts, tier])
  useEffect(
    () => () => {
      res.meshes.forEach((m) => m.geometry.dispose())
      res.mats.forEach((m) => m.dispose())
    },
    [res],
  )
  return res
}

// ---------------------------------------------------------------- bus shelter
function BusShelter({ x, z, side }: { x: number; z: number; side: number }) {
  const ad = useMemo(() => signTexture('BUS STOP', '#0d3b2e', '#e8fff6', 512, 128), [])
  useEffect(() => () => ad.dispose(), [ad])
  return (
    <group position={[x, city.kerbHeight, z]} rotation={[0, side > 0 ? 0 : Math.PI, 0]}>
      <mesh position={[0, 2.45, 0]} castShadow>
        <boxGeometry args={[1.5, 0.08, 3.6]} />
        <meshStandardMaterial color="#c8ced6" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.6, 1.25, 0]}>
        <boxGeometry args={[0.04, 2.3, 3.4]} />
        <meshPhysicalMaterial color="#cfe6f5" transparent opacity={0.28} roughness={0.05} metalness={0.1} depthWrite={false} />
      </mesh>
      {[-1.7, 1.7].map((zz) => (
        <mesh key={zz} position={[0.62, 1.25, zz]}>
          <boxGeometry args={[0.08, 2.4, 0.08]} />
          <meshStandardMaterial color="#5b636e" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0.25, 0.48, 0]}>
        <boxGeometry args={[0.4, 0.06, 2.4]} />
        <meshStandardMaterial color="#7b5a3c" roughness={0.8} />
      </mesh>
      <mesh position={[0.56, 2.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, 0.5]} />
        <meshBasicMaterial map={ad} toneMapped={false} />
      </mesh>
      <mesh position={[-0.6, 1.4, 1.95]}>
        <cylinderGeometry args={[0.04, 0.04, 2.8, 8]} />
        <meshStandardMaterial color="#5b636e" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[-0.6, 2.6, 1.95]}>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 24]} />
        <meshStandardMaterial color="#1f7a5a" emissive="#0a3a2a" />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- traffic signals + cross traffic
function TrafficSignals() {
  const mats = useMemo(() => {
    const lens = (c: string) => new THREE.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: 0, toneMapped: false })
    return { aR: lens('#ff2a2a'), aA: lens('#ffb020'), aG: lens('#2aff88'), xR: lens('#ff2a2a'), xG: lens('#2aff88'), body: new THREE.MeshStandardMaterial({ color: '#1b1f24', roughness: 0.5, metalness: 0.4 }) }
  }, [])
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])
  useFrame((s) => {
    const sig = anim.signal
    const amber = sig > 0.15 && sig < 0.85
    mats.aR.emissiveIntensity = sig >= 0.85 ? 5 : 0
    mats.aA.emissiveIntensity = amber ? 5 : 0
    mats.aG.emissiveIntensity = sig <= 0.15 ? 5 : 0
    // cross street gets green only while the avenue is fully red
    mats.xR.emissiveIntensity = sig >= 0.95 ? 0 : 5
    mats.xG.emissiveIntensity = sig >= 0.95 ? 5 : 0
    void s
  })
  const head = (red: THREE.Material, amber: THREE.Material, green: THREE.Material) => (
    <group position={[0, 4.6, 0]}>
      <mesh material={mats.body}>
        <boxGeometry args={[0.36, 1.0, 0.3]} />
      </mesh>
      {[
        [red, 0.3],
        [amber, 0],
        [green, -0.3],
      ].map(([m, y], i) => (
        <mesh key={i} material={m as THREE.Material} position={[0, y as number, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.03, 18]} />
        </mesh>
      ))}
    </group>
  )
  return (
    <>
      {city.crossZ.map((c) => (
        <group key={c}>
          {/* avenue signals: facing approaching traffic in each direction */}
          <group position={[RH + 0.5, 0, c - 10.4]} rotation={[0, Math.PI, 0]}>
            <mesh material={mats.body} position={[0, 2.4, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 4.8, 10]} />
            </mesh>
            {head(mats.aR, mats.aA, mats.aG)}
          </group>
          <group position={[-RH - 0.5, 0, c + 10.4]}>
            <mesh material={mats.body} position={[0, 2.4, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 4.8, 10]} />
            </mesh>
            {head(mats.aR, mats.aA, mats.aG)}
          </group>
          {/* cross-street signals */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * (RH + 1.6), 0, c + s * 9.6]} rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <mesh material={mats.body} position={[0, 2.4, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 4.8, 10]} />
              </mesh>
              {head(mats.xR, mats.aA, mats.xG)}
            </group>
          ))}
        </group>
      ))}
    </>
  )
}

/** Cars on the cross street at the story intersection; they wait at the stop line unless the avenue is red. */
function CrossTraffic() {
  const z = stops.signal + 12
  const cars = useMemo(
    () => [
      { lane: -2.6, dir: 1, x: -30, color: '#2d5c8a' },
      { lane: -2.6, dir: 1, x: -55, color: '#d9dde3' },
      { lane: 2.6, dir: -1, x: 35, color: '#7a1a22' },
      { lane: 2.6, dir: -1, x: 62, color: '#1d2633' },
    ],
    [],
  )
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame((_, dt) => {
    const near = Math.abs(anim.vz - z) < 70
    cars.forEach((c, i) => {
      const g = refs.current[i]
      if (!g) return
      g.visible = near && anim.traffic > 0.5
      if (!g.visible) return
      const go = anim.signal > 0.95
      const stopLine = -c.dir * (RH + 3)
      const before = c.dir > 0 ? c.x < stopLine : c.x > stopLine
      const ahead = cars.some((o, j) => j !== i && o.lane === c.lane && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6)
      const canMove = !ahead && (go || !before || Math.abs(c.x - stopLine) > 0.5)
      if (canMove) {
        const next = c.x + c.dir * 9 * Math.min(dt, 0.05)
        // do not cross the stop line on red/amber
        c.x = !go && before && (c.dir > 0 ? next > stopLine : next < stopLine) ? stopLine : next
      }
      if (c.x > 80) c.x = -80
      if (c.x < -80) c.x = 80
      g.position.set(c.x, 0, z + c.lane)
      g.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2
    })
  })
  return (
    <>
      {cars.map((c, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.8, 0.7, 4.2]} />
            <meshStandardMaterial color={c.color} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.1, -0.2]}>
            <boxGeometry args={[1.6, 0.5, 2.2]} />
            <meshStandardMaterial color="#121821" metalness={0.8} roughness={0.15} />
          </mesh>
        </group>
      ))}
    </>
  )
}

// ---------------------------------------------------------------- pedestrians (instanced)
function Pedestrians() {
  const tier = useAppStore((s) => s.tier)
  const n = tier === 'low' ? 24 : tier === 'medium' ? 48 : 72
  const data = useMemo(() => {
    const r = rng(5)
    const lanes = [RH + 4.2, -(RH + 1.5), -(RH + 3.0)]
    const shirts = ['#d9534f', '#f0ad4e', '#5bc0de', '#e8e8e8', '#3b5998', '#8e44ad', '#2ecc71', '#34495e', '#c0392b', '#f5deb3']
    const people = Array.from({ length: n }, (_, i) => ({
      x: lanes[i % lanes.length] + (r() - 0.5) * 0.5,
      base: r() * 180,
      speed: (r() > 0.5 ? 1 : -1) * (1.1 + r() * 0.5),
      phase: r() * 10,
      h: 0.92 + r() * 0.16,
      shirt: new THREE.Color(shirts[Math.floor(r() * shirts.length)]),
      skin: new THREE.Color().setHSL(0.07, 0.4, 0.3 + r() * 0.25),
    }))
    const body = new THREE.MeshStandardMaterial({ roughness: 0.8 })
    const skin = new THREE.MeshStandardMaterial({ roughness: 0.6 })
    const legs = new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.85 })
    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number, col?: (i: number) => THREE.Color) => {
      const m = new THREE.InstancedMesh(geo, mat, count)
      if (col) for (let i = 0; i < count; i++) m.setColorAt(i, col(i))
      m.frustumCulled = false
      return m
    }
    const torso = mk(new THREE.CapsuleGeometry(0.17, 0.42, 4, 10), body, n, (i) => people[i].shirt)
    const head = mk(new THREE.SphereGeometry(0.11, 14, 10), skin, n, (i) => people[i].skin)
    const legGeo = new THREE.CapsuleGeometry(0.065, 0.62, 4, 8)
    legGeo.translate(0, -0.38, 0)
    const legL = mk(legGeo, legs, n)
    const legR = mk(legGeo, legs, n)
    torso.castShadow = head.castShadow = tier === 'high'
    return { people, meshes: [torso, head, legL, legR], torso, head, legL, legR, mats: [body, skin, legs] }
  }, [n, tier])
  useEffect(
    () => () => {
      data.meshes.forEach((m) => m.geometry.dispose())
      data.mats.forEach((m) => m.dispose())
    },
    [data],
  )
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame((s) => {
    const vis = anim.peds > 0.5
    data.meshes.forEach((m) => (m.visible = vis))
    if (!vis) return
    const t = s.clock.elapsedTime
    const z0 = anim.vz - 90
    data.people.forEach((p, i) => {
      const z = z0 + ((((p.base + p.speed * t - z0) % 180) + 180) % 180)
      const ph = t * Math.abs(p.speed) * 4.8 + p.phase
      const bob = Math.abs(Math.sin(ph)) * 0.035
      const ry = p.speed > 0 ? 0 : Math.PI
      const y0 = city.kerbHeight
      d.rotation.set(0, ry, 0)
      d.scale.setScalar(p.h)
      d.position.set(p.x, y0 + (1.12 + bob) * p.h, z)
      d.updateMatrix()
      data.torso.setMatrixAt(i, d.matrix)
      d.position.set(p.x, y0 + (1.6 + bob) * p.h, z)
      d.updateMatrix()
      data.head.setMatrixAt(i, d.matrix)
      for (const [mesh, side] of [
        [data.legL, 1],
        [data.legR, -1],
      ] as const) {
        d.position.set(p.x + side * 0.09 * (ry ? -1 : 1), y0 + (0.86 + bob) * p.h, z)
        d.rotation.set(Math.sin(ph) * 0.45 * side, ry, 0)
        d.updateMatrix()
        mesh.setMatrixAt(i, d.matrix)
      }
    })
    data.meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true))
  })
  return (
    <>
      {data.meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  )
}

// ---------------------------------------------------------------- use-case landmarks
const LANDMARK_SIGN: Record<LandmarkType, [string, string, string]> = {
  residential: ['GREEN VIEW RESIDENCY', '#2f5d3a', '#f4f1e6'],
  office: ['BUSINESS PARK', '#1c2a3a', '#bfe3ff'],
  metro: ['M  METRO STATION', '#0d3b66', '#ffffff'],
  college: ['CITY COLLEGE', '#6b1d1d', '#fff3d6'],
  mall: ['SHOPPING CENTRE', '#3d1f5c', '#ffd6f2'],
  clinic: ['+  HEALTH CENTRE', '#f4f7f6', '#11795b'],
  market: ['LOCAL MARKET', '#8a3b12', '#fff1c1'],
}

function Landmark({ type }: { type: LandmarkType }) {
  const [text, bg, fg] = LANDMARK_SIGN[type]
  const tex = useMemo(() => signTexture(text, bg, fg, 1024, 160, 'bold 84px "Space Grotesk Variable", Arial, sans-serif'), [text, bg, fg])
  useEffect(() => () => tex.dispose(), [tex])
  const X = SW + 0.4
  const pillar = (z: number, h = 4.2, c = '#d5d0c6') => (
    <mesh key={z} position={[X, h / 2, z]} castShadow>
      <boxGeometry args={[0.5, h, 0.5]} />
      <meshStandardMaterial color={c} roughness={0.7} />
    </mesh>
  )
  const sign = (y: number, w: number, z = 0) => (
    <mesh position={[X - 0.3, y, z]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[w, w * 0.156]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
  switch (type) {
    case 'metro':
      return (
        <group>
          {pillar(-3)}
          {pillar(3)}
          <mesh position={[X + 1.2, 4.3, 0]} castShadow>
            <boxGeometry args={[3.6, 0.25, 7.2]} />
            <meshStandardMaterial color="#e3e7ec" metalness={0.5} roughness={0.3} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[X + 1.0 + i * 0.35, 0.12 - i * 0.18, 0]} receiveShadow>
              <boxGeometry args={[0.36, 0.2, 4.6]} />
              <meshStandardMaterial color="#8c929a" roughness={0.9} />
            </mesh>
          ))}
          {sign(3.7, 5.5)}
        </group>
      )
    case 'office':
      return (
        <group>
          <mesh position={[X + 3, 9, 0]} castShadow>
            <boxGeometry args={[5, 18, 10]} />
            <meshStandardMaterial color="#8fb3cf" metalness={0.8} roughness={0.12} />
          </mesh>
          <mesh position={[X + 0.2, 3.3, 0]}>
            <boxGeometry args={[1.8, 0.15, 5]} />
            <meshStandardMaterial color="#d7dde4" metalness={0.7} roughness={0.25} />
          </mesh>
          {sign(4.1, 5)}
        </group>
      )
    case 'college':
      return (
        <group>
          {pillar(-3.2, 5, '#b98b6a')}
          {pillar(3.2, 5, '#b98b6a')}
          <mesh position={[X, 5.2, 0]} castShadow>
            <boxGeometry args={[0.6, 0.8, 7]} />
            <meshStandardMaterial color="#9c6b4f" roughness={0.7} />
          </mesh>
          {sign(5.2, 5.2)}
        </group>
      )
    case 'mall':
      return (
        <group>
          <mesh position={[X + 4, 5, 0]} castShadow>
            <boxGeometry args={[7, 10, 14]} />
            <meshStandardMaterial color="#e9e4ef" roughness={0.5} />
          </mesh>
          <mesh position={[X + 0.4, 3.6, 0]}>
            <boxGeometry args={[2.2, 0.2, 7]} />
            <meshStandardMaterial color="#5e3a8c" roughness={0.4} />
          </mesh>
          {sign(5.2, 6.5)}
        </group>
      )
    case 'clinic':
      return (
        <group>
          <mesh position={[X + 3, 4, 0]} castShadow>
            <boxGeometry args={[5, 8, 10]} />
            <meshStandardMaterial color="#f2f4f3" roughness={0.6} />
          </mesh>
          <mesh position={[X + 0.3, 3, 0]}>
            <boxGeometry args={[1.6, 0.15, 4]} />
            <meshStandardMaterial color="#11795b" roughness={0.5} />
          </mesh>
          {sign(4.6, 5)}
        </group>
      )
    case 'market':
      return (
        <group>
          {[-3, -1, 1, 3].map((z, i) => (
            <group key={z} position={[X + 0.6, 0, z]}>
              <mesh position={[0, 0.9, 0]} castShadow>
                <boxGeometry args={[1.2, 0.9, 1.6]} />
                <meshStandardMaterial color="#8b5a2b" roughness={0.8} />
              </mesh>
              <mesh position={[0, 2.3, 0]} rotation={[0, 0, 0.25]}>
                <boxGeometry args={[1.6, 0.06, 1.8]} />
                <meshStandardMaterial color={['#e63946', '#f4a261', '#2a9d8f', '#e9c46a'][i]} roughness={0.8} />
              </mesh>
            </group>
          ))}
          {sign(3.4, 4.5, 0)}
        </group>
      )
    default:
      return (
        <group>
          {pillar(-2.6, 2.6, '#c9c2b5')}
          {pillar(2.6, 2.6, '#c9c2b5')}
          <mesh position={[X + 5, 6, 0]} castShadow>
            <boxGeometry args={[7, 12, 12]} />
            <meshStandardMaterial color="#d8c9b0" roughness={0.8} />
          </mesh>
          {[-4, -2, 0, 2, 4].map((z) =>
            [3, 6, 9].map((y) => (
              <mesh key={`${z}-${y}`} position={[X + 1.4, y, z]}>
                <boxGeometry args={[0.6, 0.12, 1.4]} />
                <meshStandardMaterial color="#8a8172" roughness={0.8} />
              </mesh>
            )),
          )}
          <mesh position={[X + 0.4, 0.5, 4.5]}>
            <boxGeometry args={[1, 0.8, 3]} />
            <meshStandardMaterial color="#3f7d3a" roughness={0.9} />
          </mesh>
          {sign(2.95, 5)}
        </group>
      )
  }
}

function Landmarks() {
  const scenario = useAppStore((s) => s.scenario)
  const sc = scenarios.find((s) => s.id === scenario) ?? scenarios[0]
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (ref.current) ref.current.visible = anim.ucVisible > 0.5
  })
  return (
    <group ref={ref} position={[0, city.kerbHeight, stops.usecase]} visible={false}>
      <Landmark type={sc.pickup.landmark} />
    </group>
  )
}

export default function CityDetails({ fronts }: { fronts: Front[] }) {
  const st = useStatic(fronts)
  useFrame(() => {
    const night = Math.max(anim.night, anim.sunset * 0.35)
    st.signMat.color.setScalar(0.45 + night * 1.4)
    st.shopGlassMat.emissiveIntensity = night * 0.9
  })
  return (
    <>
      {st.meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
      <BusShelter x={SW - 1.2} z={stops.pickup + 3.2} side={1} />
      <BusShelter x={SW - 1.2} z={stops.dropoff + 4} side={1} />
      <BusShelter x={-(SW - 1.2)} z={210} side={-1} />
      <BusShelter x={-(SW - 1.2)} z={300} side={-1} />
      <TrafficSignals />
      <CrossTraffic />
      <Pedestrians />
      <Landmarks />
    </>
  )
}
