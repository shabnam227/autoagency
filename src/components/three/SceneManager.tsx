/**
 * The single persistent WebGL canvas. Mounted once; never remounted between scenes.
 * Rendering pauses (frameloop="never") once the user scrolls past the cinematic experience.
 */
import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { useAppStore } from '../../store/useAppStore'
import ElectricAuto from './ElectricAuto'
import Studio from './Studio'
import CityEnvironment from './CityEnvironment'
import ChargingStation from './ChargingStation'
import Particles from './Particles'
import Lighting from './Lighting'
import CameraController from './CameraController'
import Effects from './Effects'
import ShowroomInput from './ShowroomInput'
import Passengers from './Passengers'
import ConventionalAuto from './ConventionalAuto'
import SmartCityNetwork from './SmartCityNetwork'
import MotionFX from './MotionFX'
import { FareRouteDemo, EarningsBars } from './BusinessViz'
import { anim } from '../../animations/animState'
import { useFrame } from '@react-three/fiber'

/** Mounts its children the first time `when()` becomes true (lazy creation of scene-specific assets). */
function LazyMount({ when, children }: { when: () => boolean; children: React.ReactNode }) {
  const [on, setOn] = useState(false)
  useFrame(() => {
    if (!on && when()) setOn(true)
  })
  return on ? <>{children}</> : null
}

export default function SceneManager() {
  const tier = useAppStore((s) => s.tier)
  const inCinematic = useAppStore((s) => s.inCinematic)
  const set = useAppStore((s) => s.set)
  const [dpr, setDpr] = useState<number>(tier === 'high' ? 1.75 : tier === 'medium' ? 1.4 : 1)
  const [visible, setVisible] = useState(!document.hidden)

  useEffect(() => {
    const onVis = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  return (
    <div className="scene-canvas" aria-hidden="true">
      <Canvas
        frameloop={inCinematic && visible ? 'always' : 'never'}
        dpr={[1, dpr]}
        shadows={tier === 'high'}
        camera={{ position: [5.2, 1.6, 6.2], fov: 34, near: 0.05, far: 1500 }}
        gl={{ antialias: tier !== 'high', powerPreference: 'high-performance', alpha: false, stencil: false }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          scene.background = new THREE.Color('#05070a')
          requestAnimationFrame(() => requestAnimationFrame(() => set({ canvasReady: true })))
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            setDpr((d) => Math.max(1, d - 0.25))
            if (tier === 'high') set({ tier: 'medium' })
          }}
          flipflops={3}
          onFallback={() => set({ tier: 'low' })}
        />
        <AdaptiveDpr pixelated={false} />
        <Suspense fallback={null}>
          <Lighting />
          <Studio />
          <CityEnvironment />
          <ChargingStation />
          <ElectricAuto />
          <Passengers />
          <LazyMount when={() => anim.cvVisible > 0.5 || anim.fareDemo > 0.5}>
            <ConventionalAuto />
          </LazyMount>
          <SmartCityNetwork />
          <LazyMount when={() => anim.fareDemo > 0.5}>
            <FareRouteDemo />
          </LazyMount>
          <LazyMount when={() => anim.earnBars > 0.001}>
            <EarningsBars />
          </LazyMount>
          <MotionFX />
          <Particles />
        </Suspense>
        <CameraController />
        <ShowroomInput />
        <Effects />
      </Canvas>
    </div>
  )
}
