/**
 * PLACEHOLDER DRIVER CHARACTER (vehicle-space; rendered inside the vehicle's sprung group).
 * Uses the shared procedural bone rig (characters/rig.ts) with Mixamo-style bone names and clips
 * Walk, SitDown, GripHandles, Stand + additive Duck / LookLeft / Sway layers. Clip times and
 * weights are bound to scroll progress (animations/driverAnimation.ts).
 *
 * To use a production character: export a rigged GLB with the same bone names and clip names,
 * then set modelConfig.driverGlbUrl and feed its scene + animations into useCharacter (see README).
 */
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { anim } from '../../animations/animState'
import { driverPose } from '../../animations/driverAnimation'
import { looks } from '../../config/characterConfig'
import { useCharacter, emptyPose, resetPose } from './characters/Character'
import { smooth } from '../../utils/math'

export default function Driver() {
  const { rig, apply } = useCharacter(looks.driver)
  const p = useMemo(emptyPose, [])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    resetPose(p)
    const visible = anim.driverVisible > 0.5
    if (visible) {
      if (anim.driverStand > 0.5) {
        // standing beside the vehicle (earnings scene)
        p.x = anim.dsx
        p.z = anim.dsz
        p.rotY = anim.dsRot
      } else {
        const d = driverPose(anim.driverWalk, anim.driverEnter, anim.driverGrip)
        Object.assign(p, d)
        // standing on the kerb when the auto is parked at the roadside
        if (anim.kerb > 0) p.y += 0.15 * anim.kerb * smooth((d.x - 1.0) / 0.12)
        const moving = Math.min(1, anim.speed / 18)
        p.sway = 0.35 * moving * d.gripW
        p.look = anim.driverLook
      }
    }
    apply(p, visible, t)
  })
  return <primitive object={rig.root} />
}
