/**
 * 3D visualisations for the business scenes (studio environment):
 *  - FareRouteDemo: both autos drive a demonstration route whose length follows the fare calculator's
 *    distance slider; floating counters show the fare accrued along the way (calculator section).
 *  - EarningsBars: animated 3D bars comparing gross earnings, energy cost and earnings after energy
 *    for a conventional vs electric auto (illustrative example, scene 12).
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { anim, convOffset, vehicleOffset } from '../../animations/animState'
import { useFareStore, formatMoney } from '../../store/useFareStore'
import { defaultCurrency, fareFor } from '../../config/fareConfig'
import { earningsExample, exampleDiff } from '../../config/earningsConfig'
import { damp, smooth, range } from '../../utils/math'

const EV_X = 1.15
const CONV_X = -1.15

export function FareRouteDemo() {
  const root = useRef<THREE.Group>(null)
  const endPin = useRef<THREE.Group>(null)
  const lineEv = useRef<THREE.Mesh>(null)
  const lineCv = useRef<THREE.Mesh>(null)
  const tags = useRef<(HTMLDivElement | null)[]>([])
  const st = useRef({ len: 8, prog: 0, wait: 0, blend: 0, lastKm: -1 })
  const routeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#00E890') }, uOpacity: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
          void main(){ float d = step(0.5, fract(vUv.y * 14.0 - uTime * 0.8)); float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
            gl_FragColor = vec4(uColor, uOpacity * (0.25 + 0.6 * d) * edge); }`,
      }),
    [],
  )
  const cvMat = useMemo(() => {
    const m = routeMat.clone()
    m.uniforms.uColor.value = new THREE.Color('#8a94a3')
    return m
  }, [routeMat])
  useEffect(() => () => {
    routeMat.dispose()
    cvMat.dispose()
  }, [routeMat, cvMat])

  useFrame((s, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const S = st.current
    const on = anim.fareDemo > 0.5 && anim.envStudio > 0.5
    S.blend = damp(S.blend, on ? 1 : 0, 4, dt)
    if (root.current) root.current.visible = S.blend > 0.01
    tags.current.forEach((t) => t && (t.style.display = S.blend > 0.5 ? 'block' : 'none'))
    if (S.blend < 0.001) {
      vehicleOffset.x = vehicleOffset.z = vehicleOffset.odo = 0
      convOffset.x = convOffset.z = convOffset.odo = 0
      return
    }
    const f = useFareStore.getState()
    const km = f.distanceKm
    if (km !== S.lastKm) {
      // restart the demonstration trip whenever the distance changes
      S.lastKm = km
      S.prog = 0
      S.wait = 0.4
    }
    // route length on screen grows with distance (1 → 25 km maps to 4 → 13 m)
    S.len = damp(S.len, 4 + Math.min(1, (km - 1) / 24) * 9, 5, dt)
    if (S.wait > 0) S.wait -= dt
    else {
      S.prog += dt / (2 + km * 0.12)
      if (S.prog >= 1) {
        S.prog = 1
        S.wait = 1.6
        S.lastKm = -2 // triggers a restart after the pause
      }
    }
    if (S.lastKm === -2 && S.wait <= 0) {
      S.lastKm = km
      S.prog = 0
      S.wait = 0.3
    }
    const start = -S.len / 2
    const z = start + S.len * smooth(S.prog)
    const b = smooth(S.blend)
    vehicleOffset.x = EV_X * b
    vehicleOffset.z = z * b
    vehicleOffset.odo = z
    convOffset.x = (CONV_X - anim.cvx) * b
    convOffset.z = (z - anim.cvz) * b
    convOffset.odo = z
    if (endPin.current) endPin.current.position.z = start + S.len + 1.6
    for (const [ref, x] of [
      [lineEv, EV_X],
      [lineCv, CONV_X],
    ] as const) {
      if (ref.current) {
        ref.current.scale.set(1, S.len + 3.2, 1)
        ref.current.position.set(x, 0.015, start + S.len / 2)
      }
    }
    routeMat.uniforms.uTime.value = cvMat.uniforms.uTime.value = s.clock.elapsedTime
    routeMat.uniforms.uOpacity.value = cvMat.uniforms.uOpacity.value = b * 0.9
    const d = km * smooth(S.prog)
    const fares = [fareFor(d, f.electric), fareFor(d, f.conventional)]
    tags.current.forEach((el, i) => {
      if (!el) return
      const v = el.querySelector('[data-v]')
      const k = el.querySelector('[data-k]')
      if (v) v.textContent = formatMoney(S.prog > 0.001 ? fares[i] : 0, f.currency)
      if (k) k.textContent = `${d.toFixed(1)} / ${km} km`
    })
  })

  return (
    <group ref={root} visible={false}>
      <mesh ref={lineEv} rotation={[-Math.PI / 2, 0, 0]} material={routeMat}>
        <planeGeometry args={[0.5, 1]} />
      </mesh>
      <mesh ref={lineCv} rotation={[-Math.PI / 2, 0, 0]} material={cvMat}>
        <planeGeometry args={[0.5, 1]} />
      </mesh>
      <group ref={endPin}>
        <mesh position={[0, 1.4, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.22, 0.6, 18]} />
          <meshStandardMaterial color="#00E890" emissive="#00E890" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.35, 0.45, 40]} />
          <meshBasicMaterial color="#00E890" toneMapped={false} />
        </mesh>
      </group>
      {[EV_X, CONV_X].map((x, i) => (
        <TagFollower key={i} x={x} conv={i === 1}>
          <div ref={(el) => void (tags.current[i] = el)} className={`fare-tag ${i === 0 ? 'is-ev' : ''}`} style={{ display: 'none' }}>
            <div className="fare-tag-label">{i === 0 ? 'Electric auto' : 'Conventional auto'}</div>
            <div className="fare-tag-value" data-v>
              —
            </div>
            <div className="fare-tag-sub" data-k />
          </div>
        </TagFollower>
      ))}
    </group>
  )
}

function TagFollower({ x, conv, children }: { x: number; conv: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    if (g.current) g.current.position.set(x, 2.45, conv ? anim.cvz + convOffset.z : anim.vz + vehicleOffset.z)
  })
  return (
    <group ref={g}>
      <Html center zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
        {children}
      </Html>
    </group>
  )
}

// ---------------------------------------------------------------- earnings bars
const MAXV = 1300
const H = 1.8

export function EarningsBars() {
  const root = useRef<THREE.Group>(null)
  const bars = useRef<(THREE.Mesh | null)[]>([])
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const ex = earningsExample
  const diff = exampleDiff()
  const sets = [
    { x: -2.6, title: 'Conventional', items: [ex.conventional.gross, ex.conventional.energy, diff.conventionalNet], colors: ['#5b6b7f', '#c8553d', '#8a9bb0'] },
    { x: 2.7, title: 'Electric', items: [ex.electric.gross, ex.electric.energy, diff.electricNet], colors: ['#5b6b7f', '#00BFFF', '#00E890'] },
  ]
  const names = ['Gross', 'Energy', 'After energy']
  useFrame(() => {
    const on = anim.earnBars > 0.001 && anim.envStudio > 0.5
    if (root.current) root.current.visible = on
    labels.current.forEach((l) => l && (l.style.opacity = on ? String(anim.earnPanels) : '0'))
    if (!on) return
    sets.forEach((set, si) =>
      set.items.forEach((v, i) => {
        const k = si * 3 + i
        const m = bars.current[k]
        if (!m) return
        const g = smooth(range(anim.earnBars, i * 0.18 + si * 0.08, i * 0.18 + si * 0.08 + 0.5))
        const h = Math.max(0.001, (v / MAXV) * H * g)
        m.scale.y = h
        m.position.y = h / 2
      }),
    )
  })
  return (
    <group ref={root} visible={false}>
      {sets.map((set, si) => (
        <group key={set.title} position={[set.x, 0, -0.6]} rotation={[0, set.x < 0 ? 0.5 : -0.5, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <planeGeometry args={[2.2, 1.2]} />
            <meshBasicMaterial color={si ? '#00E890' : '#8a94a3'} transparent opacity={0.08} />
          </mesh>
          {set.items.map((v, i) => (
            <group key={i} position={[(i - 1) * 0.62, 0, 0]}>
              <mesh ref={(m) => void (bars.current[si * 3 + i] = m)} castShadow>
                <boxGeometry args={[0.42, 1, 0.42]} />
                <meshStandardMaterial color={set.colors[i]} metalness={0.3} roughness={0.35} emissive={set.colors[i]} emissiveIntensity={0.18} />
              </mesh>
              <Html center position={[0, (v / MAXV) * H + 0.32, 0]} zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
                <div ref={(el) => void (labels.current[si * 3 + i] = el)} className="bar-label" style={{ opacity: 0 }}>
                  <span>{names[i]}</span>
                  <strong>{formatMoney(v, defaultCurrency)}</strong>
                </div>
              </Html>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}
