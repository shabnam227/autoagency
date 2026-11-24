/** Studio lighting rig + procedural environment map (no external HDR download). */
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { anim, intro } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'

export default function Lighting() {
  const tier = useAppStore((s) => s.tier)
  const key = useRef<THREE.SpotLight>(null)
  const rimA = useRef<THREE.PointLight>(null)
  const rimB = useRef<THREE.PointLight>(null)
  const amb = useRef<THREE.AmbientLight>(null)
  const scene = useThree((s) => s.scene)

  useFrame(() => {
    const studio = anim.envStudio > 0.5 ? 1 : 0
    const sil = intro.silhouette
    const rev = intro.reveal
    if (key.current) key.current.intensity = studio * (8 + 70 * rev) * anim.studio
    if (rimA.current) rimA.current.intensity = studio * 14 * sil * anim.rim
    if (rimB.current) rimB.current.intensity = studio * 10 * sil * anim.rim
    if (amb.current) amb.current.intensity = studio ? 0.05 + 0.25 * rev * anim.studio : 0.2
    scene.environmentIntensity = studio ? (0.15 + 0.85 * rev) * (0.5 + 0.5 * anim.studio) : THREE.MathUtils.lerp(0.9, 0.25, anim.night)
  })

  return (
    <>
      <ambientLight ref={amb} intensity={0.1} />
      <spotLight ref={key} position={[3, 7, 4]} angle={0.5} penumbra={0.9} distance={25} decay={1.2} castShadow={tier === 'high'} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0003} />
      <pointLight ref={rimA} position={[-3.5, 2.2, -3.5]} color="#00BFFF" distance={12} decay={1.5} />
      <pointLight ref={rimB} position={[3.5, 1.6, -3.8]} color="#00E890" distance={12} decay={1.5} />
      <Environment resolution={tier === 'low' ? 64 : 256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#bfe9ff" position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#c8ffe6" position={[6, 2, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 1.2, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#00E890" position={[0, 3, -8]} scale={4} />
        <Lightformer form="rect" intensity={0.6} position={[0, 1, 8]} scale={[12, 2, 1]} />
      </Environment>
    </>
  )
}
