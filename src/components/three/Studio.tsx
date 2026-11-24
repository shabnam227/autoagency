/** Dark automotive studio (hero → driver scenes) + showroom variant (customizer, finale). */
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { anim, intro } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'

function radialTexture(inner: string, outer: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, inner)
  gr.addColorStop(1, outer)
  g.fillStyle = gr
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export default function Studio() {
  const tier = useAppStore((s) => s.tier)
  const root = useRef<THREE.Group>(null)
  const showroom = useRef<THREE.Group>(null)
  const ringMat = useRef<THREE.MeshBasicMaterial>(null)
  const glowMat = useRef<THREE.MeshBasicMaterial>(null)
  const wallMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: '#1c2a36', toneMapped: false }), [])
  const turnRing = useRef<THREE.MeshBasicMaterial>(null)
  const ceiling = useRef<THREE.MeshBasicMaterial>(null)
  const spot = useRef<THREE.SpotLight>(null)
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null)
  const glowTex = useMemo(() => radialTexture('rgba(0,232,144,0.55)', 'rgba(0,191,255,0)'), [])
  const shadowTex = useMemo(() => radialTexture('rgba(0,0,0,0.85)', 'rgba(0,0,0,0)'), [])

  const strips = useMemo(() => {
    const list: { x: number; z: number; h: number; r: number }[] = []
    for (let i = 0; i < 26; i++) {
      const a = -1.15 + (i / 25) * 2.3
      list.push({ x: Math.sin(a) * 13, z: -Math.cos(a) * 13, h: 2.6 + (i % 3) * 0.9, r: -a })
    }
    return list
  }, [])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    const vis = anim.envStudio > 0.5
    if (root.current) root.current.visible = vis
    if (!vis) return
    const show = anim.envShowroom > 0.5
    if (showroom.current) showroom.current.visible = show
    const reveal = intro.reveal
    if (ringMat.current) ringMat.current.opacity = anim.ground * intro.ground * (0.75 + 0.25 * Math.sin(t * 2))
    if (glowMat.current) glowMat.current.opacity = anim.ground * intro.ground * 0.9
    wallMaterial.color.setRGB(0.03 + 0.08 * reveal * anim.studio, 0.06 + 0.26 * reveal * anim.studio, 0.06 + 0.22 * reveal * anim.studio)
    if (turnRing.current) turnRing.current.opacity = 0.6 + 0.4 * Math.sin(t * 1.5)
    if (ceiling.current) ceiling.current.color.setScalar(0.4 + 1.6 * anim.spot)
    if (spot.current) spot.current.intensity = (show ? 25 + anim.spot * 120 : 0) * (anim.studio * 0.6 + 0.4)
    if (shadowMat.current) shadowMat.current.opacity = 0.75 * intro.silhouette
  })

  return (
    <group ref={root}>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[40, 64]} />
        {tier === 'high' ? (
          <MeshReflectorMaterial
            resolution={512}
            blur={[300, 80]}
            mixBlur={1}
            mixStrength={2.2}
            roughness={0.85}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            color="#07090d"
            metalness={0.6}
            mirror={0.5}
          />
        ) : (
          <meshStandardMaterial color="#0a0d12" roughness={0.45} metalness={0.5} />
        )}
      </mesh>
      {/* soft contact shadow under the vehicle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.1]} renderOrder={1}>
        <planeGeometry args={[2.4, 4]} />
        <meshBasicMaterial ref={shadowMat} map={shadowTex} transparent depthWrite={false} />
      </mesh>
      {/* ground light ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[2.55, 2.6, 128]} />
        <meshBasicMaterial ref={ringMat} color="#00E890" transparent opacity={0} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial ref={glowMat} map={glowTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* LED wall */}
      {strips.map((s, i) => (
        <mesh key={i} position={[s.x, s.h / 2 + 0.3, s.z]} rotation={[0, s.r, 0]} material={wallMaterial}>
          <boxGeometry args={[0.035, s.h, 0.035]} />
        </mesh>
      ))}

      {/* showroom additions */}
      <group ref={showroom} visible={false}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[2.9, 3.0, 0.06, 96]} />
          <meshStandardMaterial color="#11161d" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.062, 0]}>
          <ringGeometry args={[2.82, 2.88, 128]} />
          <meshBasicMaterial ref={turnRing} color="#00BFFF" transparent toneMapped={false} />
        </mesh>
        <mesh position={[0, 6.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.2, 2.4, 96]} />
          <meshBasicMaterial ref={ceiling} color="#ffffff" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        <spotLight ref={spot} position={[0, 7, 0.5]} angle={0.42} penumbra={0.7} intensity={0} distance={20} decay={1.2} castShadow={tier === 'high'} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      </group>
    </group>
  )
}
