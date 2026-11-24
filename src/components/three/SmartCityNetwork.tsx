/**
 * Smart-city mobility network (scene 18): a wider district grid around the main avenue, glowing
 * animated route lines, a fleet of instanced electric autos doing pickups/drop-offs, pulsing
 * location pins, charging hubs and district labels. Everything repeated is instanced; the layer is
 * built lazily the first time the scene is reached and is hidden (not rendered) elsewhere.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { anim } from '../../animations/animState'
import { network } from '../../config/routeConfig'
import { useAppStore } from '../../store/useAppStore'

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const KIND_STYLE: Record<string, { h: [number, number]; colors: string[]; fill: number }> = {
  residential: { h: [6, 16], colors: ['#d8c9b0', '#c9b79c', '#e2d6c2', '#b9a88c'], fill: 0.9 },
  office: { h: [30, 85], colors: ['#8fb3cf', '#7fa1bf', '#a7c4dc', '#6d8fae'], fill: 0.75 },
  mall: { h: [10, 18], colors: ['#e9e4ef', '#d6cce3'], fill: 0.95 },
  station: { h: [8, 12], colors: ['#c4ccd4', '#aab3bd'], fill: 0.8 },
  college: { h: [10, 22], colors: ['#b98b6a', '#a8775a', '#c99c7a'], fill: 0.7 },
  market: { h: [5, 10], colors: ['#e0a86a', '#d08b5b', '#e8c07a', '#c46b4f'], fill: 0.95 },
}

function routeShader() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uOpacity; varying vec2 vUv;
      void main(){
        float dash = smoothstep(0.0, 0.25, fract(vUv.x * 40.0 - uTime * 1.2)) * (1.0 - smoothstep(0.55, 0.85, fract(vUv.x * 40.0 - uTime * 1.2)));
        vec3 c = mix(vec3(0.0, 0.75, 1.0), vec3(0.0, 0.91, 0.56), vUv.x);
        gl_FragColor = vec4(c * (0.35 + dash * 1.6), uOpacity * (0.25 + dash * 0.75));
      }`,
  })
}

function buildNetwork(tier: string) {
  const r = rng(101)
  const { avenuesX, streetsZ, extentX, districts } = network
  const disposables: { dispose: () => void }[] = []

  // ---- district blocks (instanced), skipping the detailed central avenue strip
  const blocks: { x: number; z: number; w: number; d: number; h: number; c: THREE.Color }[] = []
  const xs = [-extentX, ...avenuesX, extentX]
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < streetsZ.length - 1; j++) {
      const x0 = xs[i] + 8
      const x1 = xs[i + 1] - 8
      const z0 = streetsZ[j] + 8
      const z1 = streetsZ[j + 1] - 8
      for (let bx = x0; bx < x1 - 6; bx += 16)
        for (let bz = z0; bz < z1 - 6; bz += 16) {
          const cx = bx + 7
          const cz = bz + 7
          if (Math.abs(cx) < 52) continue
          let best = districts[0]
          let bd = Infinity
          for (const d of districts) {
            const dd = (d.x - cx) ** 2 + (d.z - cz) ** 2
            if (dd < bd) {
              bd = dd
              best = d
            }
          }
          const st = KIND_STYLE[best.kind]
          if (r() > st.fill * (tier === 'low' ? 0.6 : 1)) continue
          const wide = best.kind === 'mall' || best.kind === 'station'
          blocks.push({
            x: cx,
            z: cz,
            w: wide ? 15 : 9 + r() * 5,
            d: wide ? 15 : 9 + r() * 5,
            h: st.h[0] + r() * (st.h[1] - st.h[0]),
            c: new THREE.Color(st.colors[Math.floor(r() * st.colors.length)]),
          })
        }
    }
  const blockMat = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.15 })
  const blockMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), blockMat, blocks.length)
  const d = new THREE.Object3D()
  blocks.forEach((b, i) => {
    d.position.set(b.x, b.h / 2, b.z)
    d.scale.set(b.w, b.h, b.d)
    d.updateMatrix()
    blockMesh.setMatrixAt(i, d.matrix)
    blockMesh.setColorAt(i, b.c)
  })
  disposables.push(blockMesh.geometry, blockMat)

  // ---- extra roads (avenues + extended streets)
  const roadGeos: THREE.BufferGeometry[] = []
  const span = streetsZ[streetsZ.length - 1] - streetsZ[0] + 40
  const midZ = (streetsZ[0] + streetsZ[streetsZ.length - 1]) / 2
  for (const x of avenuesX) {
    if (x === 0) continue
    const g = new THREE.PlaneGeometry(10, span)
    g.rotateX(-Math.PI / 2)
    g.translate(x, 0.01, midZ)
    roadGeos.push(g)
  }
  for (const z of streetsZ) {
    for (const side of [-1, 1]) {
      const g = new THREE.PlaneGeometry(extentX - 50, 10)
      g.rotateX(-Math.PI / 2)
      g.translate(side * (50 + (extentX - 50) / 2), 0.01, z)
      roadGeos.push(g)
    }
  }
  const roadMat = new THREE.MeshStandardMaterial({ color: '#2c3036', roughness: 0.85 })
  const roads = new THREE.Mesh(mergeGeometries(roadGeos), roadMat)
  roadGeos.forEach((g) => g.dispose())
  disposables.push(roads.geometry, roadMat)

  // ---- routes between districts along the grid (L-shaped: street, then avenue)
  const snapX = (x: number) => avenuesX.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
  const snapZ = (z: number) => streetsZ.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a))
  const pairs: [number, number][] = [
    [0, 1],
    [0, 3],
    [2, 1],
    [4, 3],
    [5, 1],
    [2, 4],
    [5, 0],
    [3, 1],
    [4, 2],
    [1, 5],
  ]
  const routeMat = routeShader()
  disposables.push(routeMat)
  const routes = pairs.map(([a, b], k) => {
    const A = districts[a]
    const B = districts[b]
    const sa = { x: A.x, z: snapZ(A.z) }
    const sb = { x: B.x, z: snapZ(B.z) }
    const ax = snapX((A.x + B.x) / 2 + (k % 2 ? 20 : -20))
    const y = 1.2
    const pts = [new THREE.Vector3(sa.x, y, sa.z), new THREE.Vector3(ax, y, sa.z), new THREE.Vector3(ax, y, sb.z), new THREE.Vector3(sb.x, y, sb.z)]
    const path = new THREE.CurvePath<THREE.Vector3>()
    for (let i = 0; i < pts.length - 1; i++) if (pts[i].distanceTo(pts[i + 1]) > 0.1) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]))
    const tube = new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 160, 0.9, 6, false)
    disposables.push(tube)
    return { path, mesh: new THREE.Mesh(tube, routeMat), a: pts[0], b: pts[pts.length - 1] }
  })

  // ---- fleet of autos (instanced, simplified body + canopy) moving along routes
  const autoGeo = mergeGeometries([
    new THREE.BoxGeometry(1.3, 0.7, 2.9).translate(0, 0.65, 0),
    new THREE.BoxGeometry(1.4, 0.08, 2.5).translate(0, 1.7, -0.2),
    new THREE.BoxGeometry(1.1, 0.5, 0.5).translate(0, 1.05, 1.2),
  ])
  const autoMat = new THREE.MeshStandardMaterial({ color: '#00C27A', metalness: 0.4, roughness: 0.35, emissive: '#00E890', emissiveIntensity: 0.25 })
  const fleet = new THREE.InstancedMesh(autoGeo, autoMat, network.autos)
  fleet.frustumCulled = false
  disposables.push(autoGeo, autoMat)
  const units = Array.from({ length: network.autos }, (_, i) => ({ route: i % routes.length, offset: r(), speed: 0.018 + r() * 0.012, dir: r() > 0.5 ? 1 : -1 }))

  // glow points above each auto (reads at aerial distance)
  const glowGeo = new THREE.BufferGeometry()
  glowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(network.autos * 3), 3))
  const glowMat = new THREE.PointsMaterial({ color: '#7dffd0', size: 9, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  const glow = new THREE.Points(glowGeo, glowMat)
  glow.frustumCulled = false
  disposables.push(glowGeo, glowMat)

  // ---- pins at route ends (pickup/drop-off points)
  const pinPts = routes.flatMap((rt) => [rt.a, rt.b])
  const pinMat = new THREE.MeshStandardMaterial({ color: '#00E890', emissive: '#00E890', emissiveIntensity: 1.4, toneMapped: false })
  const pinGeo = new THREE.ConeGeometry(2.2, 6, 16).rotateX(Math.PI).translate(0, 9, 0)
  const pins = new THREE.InstancedMesh(pinGeo, pinMat, pinPts.length)
  const ringGeo = new THREE.RingGeometry(3, 4, 40).rotateX(-Math.PI / 2)
  const ringMat = new THREE.MeshBasicMaterial({ color: '#00E890', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })
  const rings = new THREE.InstancedMesh(ringGeo, ringMat, pinPts.length)
  pinPts.forEach((p, i) => {
    d.position.set(p.x, 0, p.z)
    d.scale.set(1, 1, 1)
    d.updateMatrix()
    pins.setMatrixAt(i, d.matrix)
    rings.setMatrixAt(i, d.matrix)
  })
  disposables.push(pinGeo, pinMat, ringGeo, ringMat)

  // ---- charging hubs
  const hubGeo = new THREE.CylinderGeometry(3, 3, 16, 24, 1, true).translate(0, 8, 0)
  const hubMat = new THREE.MeshBasicMaterial({ color: '#00BFFF', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  const hubs = new THREE.InstancedMesh(hubGeo, hubMat, network.hubs.length)
  network.hubs.forEach(([x, z], i) => {
    d.position.set(x, 0, z)
    d.scale.set(1, 1, 1)
    d.updateMatrix()
    hubs.setMatrixAt(i, d.matrix)
  })
  disposables.push(hubGeo, hubMat)

  return { blockMesh, roads, routes, routeMat, fleet, units, glow, glowMat, pins, rings, ringMat, hubs, disposables }
}

export default function SmartCityNetwork() {
  const tier = useAppStore((s) => s.tier)
  // lazy: build the network the first time the scene is reached
  const [active, setActive] = useState(false)
  useFrame(() => {
    if (!active && anim.network > 0.001) setActive(true)
  })
  if (!active) return null
  return <NetworkLayer tier={tier} />
}

function NetworkLayer({ tier }: { tier: string }) {
  const net = useMemo(() => buildNetwork(tier), [tier])
  useEffect(() => () => net.disposables.forEach((x) => x.dispose()), [net])
  const root = useRef<THREE.Group>(null)
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const d = useMemo(() => new THREE.Object3D(), [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), [])

  useFrame((s) => {
    const vis = anim.network > 0.01 && anim.envCity > 0.5
    if (root.current) root.current.visible = vis
    labels.current.forEach((el) => {
      if (el) el.style.opacity = vis ? String(anim.netAerial) : '0'
    })
    if (!vis) return
    const t = s.clock.elapsedTime
    net.routeMat.uniforms.uTime.value = t
    net.routeMat.uniforms.uOpacity.value = anim.network
    net.glowMat.opacity = anim.netAerial * 0.9
    net.ringMat.opacity = anim.network * (0.35 + 0.35 * Math.sin(t * 3))
    const pos = net.glow.geometry.attributes.position as THREE.BufferAttribute
    net.units.forEach((u, i) => {
      const rt = net.routes[u.route]
      // stop-and-go: pause briefly at each end (pickup / drop-off)
      let ph = (u.offset + t * u.speed) % 2
      if (ph > 1) ph = 2 - ph
      const k = THREE.MathUtils.smoothstep(ph, 0.04, 0.96)
      rt.path.getPointAt(Math.min(0.999, Math.max(0.001, k)), tmp.p)
      rt.path.getPointAt(Math.min(1, k + 0.002), tmp.t)
      d.position.set(tmp.p.x + 2.2, 0, tmp.p.z)
      d.rotation.set(0, Math.atan2(tmp.t.x - tmp.p.x, tmp.t.z - tmp.p.z), 0)
      d.scale.setScalar(2.2)
      d.updateMatrix()
      net.fleet.setMatrixAt(i, d.matrix)
      pos.setXYZ(i, tmp.p.x + 2.2, 9, tmp.p.z)
    })
    net.fleet.instanceMatrix.needsUpdate = true
    pos.needsUpdate = true
  })

  return (
    <group ref={root} visible={false}>
      <primitive object={net.blockMesh} />
      <primitive object={net.roads} />
      {net.routes.map((r, i) => (
        <primitive key={i} object={r.mesh} />
      ))}
      <primitive object={net.fleet} />
      <primitive object={net.glow} />
      <primitive object={net.pins} />
      <primitive object={net.rings} />
      <primitive object={net.hubs} />
      {network.districts.map((dd, i) => (
        <group key={dd.id} position={[dd.x, 40, dd.z]}>
          <Html center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
            <div ref={(el) => void (labels.current[i] = el)} className="district-label" style={{ opacity: 0 }}>
              {dd.label}
            </div>
          </Html>
        </group>
      ))}
    </group>
  )
}
