import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, SMAA, DepthOfField, N8AO } from '@react-three/postprocessing'
import type { DepthOfFieldEffect } from 'postprocessing'
import { useAppStore } from '../../store/useAppStore'
import { anim } from '../../animations/animState'
import { cameraFocus } from './CameraController'

/**
 * Conditional post-processing: only on capable devices.
 * High tier adds screen-space ambient occlusion (N8AO, half resolution) and a selective depth of
 * field that is only enabled in shots that ask for it (anim.dof) and focuses on the camera target.
 */
export default function Effects() {
  const tier = useAppStore((s) => s.tier)
  const reduced = useAppStore((s) => s.reducedMotion)
  const dof = useRef<DepthOfFieldEffect>(null)
  useFrame(() => {
    const e = dof.current
    if (!e) return
    e.target = cameraFocus
    e.bokehScale = anim.dof * 2.4
  })
  if (tier === 'low') return null
  const high = tier === 'high'
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {high ? <N8AO halfRes aoRadius={0.9} intensity={1.6} distanceFalloff={0.6} quality="performance" /> : <></>}
      {high && !reduced ? <DepthOfField ref={dof} focusRange={6} bokehScale={0} resolutionScale={0.5} /> : <></>}
      <Bloom mipmapBlur intensity={high ? 0.8 : 0.55} luminanceThreshold={0.88} luminanceSmoothing={0.2} radius={0.65} />
      <Vignette eskil={false} offset={0.25} darkness={0.7} />
      <SMAA />
    </EffectComposer>
  )
}
