/** EV charging station with an animated cable connection, energy particles and a live status screen. */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { anim } from '../../animations/animState'
import { BAY, STATION } from '../../animations/chargingAnimation'
import { createScreen, drawStation } from '../../utils/screens'

const PORT = new THREE.Vector3(BAY.x + 0.685, 0.82, BAY.z - 1.15)

export default function ChargingStation() {
  const root = useRef<THREE.Group>(null)
  const plug = useRef<THREE.Group>(null)
  const pts = useRef<THREE.Points>(null)
  const screen = useMemo(() => createScreen(256, 320), [])
  const last = useRef('')
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(0.5, 1.7, 0.45, 4, 0.08), [])

  const { curve, cableGeo, indexCount } = useMemo(() => {
    const socket = new THREE.Vector3(STATION.x - 0.32, 1.05, STATION.z)
    const curve = new THREE.CatmullRomCurve3([
      socket,
      new THREE.Vector3(STATION.x - 0.45, 0.55, STATION.z + 0.15),
      new THREE.Vector3(PORT.x + 0.35, 0.45, PORT.z + 0.12),
      new THREE.Vector3(PORT.x + 0.12, 0.78, PORT.z),
      PORT.clone().add(new THREE.Vector3(0.04, 0, 0)),
    ])
    const cableGeo = new THREE.TubeGeometry(curve, 80, 0.022, 10, false)
    return { curve, cableGeo, indexCount: cableGeo.index!.count }
  }, [])

  const particles = useMemo(() => {
    const n = 60
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    const m = new THREE.PointsMaterial({ color: '#00E890', size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false })
    return { g, m, n }
  }, [])

  useEffect(
    () => () => {
      cableGeo.dispose()
      bodyGeo.dispose()
      particles.g.dispose()
      particles.m.dispose()
      screen.texture.dispose()
    },
    [cableGeo, bodyGeo, particles, screen],
  )

  useFrame((s) => {
    const vis = anim.envCity > 0.5 && anim.green > 0.5
    if (root.current) root.current.visible = vis
    if (!vis) return
    const t = s.clock.elapsedTime
    const c = THREE.MathUtils.clamp(anim.cable, 0, 1)
    const segs = Math.floor((indexCount / 6) * c) * 6
    cableGeo.setDrawRange(0, segs)
    if (plug.current) {
      plug.current.visible = c > 0.02
      const p = curve.getPointAt(Math.max(0.001, c))
      const tan = curve.getTangentAt(Math.max(0.001, c))
      plug.current.position.copy(p)
      plug.current.lookAt(p.clone().add(tan))
    }
    const pos = particles.g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < particles.n; i++) {
      const u = (i / particles.n + t * 0.35) % 1
      const p = curve.getPointAt(u * c)
      pos.setXYZ(i, p.x + Math.sin(i * 7 + t * 9) * 0.015, p.y + Math.cos(i * 3 + t * 8) * 0.015, p.z)
    }
    pos.needsUpdate = true
    particles.m.opacity = anim.chargeFlow
    const key = `${Math.round(anim.charge * 100)}|${anim.chargeFlow > 0.5}|${Math.floor(t * 4)}`
    if (key !== last.current) {
      drawStation(screen.ctx, anim.charge, anim.chargeFlow, t)
      screen.texture.needsUpdate = true
      last.current = key
    }
  })

  return (
    <group ref={root} visible={false}>
      {/* bay marking */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BAY.x, 0.012, BAY.z - 0.2]}>
        <ringGeometry args={[1.7, 1.78, 4, 1, Math.PI / 4]} />
        <meshBasicMaterial color="#00E890" toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BAY.x, 0.011, BAY.z - 0.2]}>
        <planeGeometry args={[2.3, 3.6]} />
        <meshStandardMaterial color="#0f3b2b" roughness={0.8} transparent opacity={0.8} />
      </mesh>
      {/* station */}
      <group position={[STATION.x, 0.15, STATION.z]}>
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[1.0, 0.1, 1.2]} />
          <meshStandardMaterial color="#8d939b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow geometry={bodyGeo}>
          <meshStandardMaterial color="#e9edf1" metalness={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[-0.255, 1.25, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.3, 0.38]} />
          <meshBasicMaterial map={screen.texture} toneMapped={false} />
        </mesh>
        <mesh position={[-0.255, 0.2, 0]}>
          <boxGeometry args={[0.01, 1.6, 0.04]} />
          <meshBasicMaterial color="#00E890" toneMapped={false} />
        </mesh>
        <mesh position={[-0.26, 0.9, 0]}>
          <boxGeometry args={[0.08, 0.14, 0.14]} />
          <meshStandardMaterial color="#1b2027" />
        </mesh>
        {/* canopy */}
        <mesh position={[-1.3, 3.2, 0.4]} castShadow>
          <boxGeometry args={[4.2, 0.14, 4.6]} />
          <meshStandardMaterial color="#1a2029" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[-1.3, 3.12, 0.4]}>
          <boxGeometry args={[3.6, 0.02, 0.08]} />
          <meshBasicMaterial color="#bfeaff" toneMapped={false} />
        </mesh>
        <mesh position={[0.6, 1.6, 2.4]}>
          <cylinderGeometry args={[0.08, 0.08, 3.2, 12]} />
          <meshStandardMaterial color="#2a313b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.6, 1.6, -1.6]}>
          <cylinderGeometry args={[0.08, 0.08, 3.2, 12]} />
          <meshStandardMaterial color="#2a313b" metalness={0.7} roughness={0.3} />
        </mesh>
        <pointLight position={[-1.3, 2.8, 0.4]} intensity={6} distance={9} color="#d6f0ff" />
      </group>
      {/* cable */}
      <mesh geometry={cableGeo} castShadow>
        <meshStandardMaterial color="#111418" roughness={0.6} />
      </mesh>
      <group ref={plug}>
        <mesh>
          <boxGeometry args={[0.07, 0.07, 0.14]} />
          <meshStandardMaterial color="#1b2027" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <torusGeometry args={[0.03, 0.006, 8, 24]} />
          <meshBasicMaterial color="#00E890" toneMapped={false} />
        </mesh>
      </group>
      <points ref={pts} geometry={particles.g} material={particles.m} />
    </group>
  )
}
