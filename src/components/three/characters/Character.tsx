/**
 * A scroll-posed character. Every frame the `pose` callback fills a CharacterPose (root motion,
 * clip times and blend weights) and returns whether the character is visible. Clip times are set
 * manually (time scale 0) so the result is a pure function of scroll position and reverses exactly.
 *
 * Positions are given in a local frame (usually the vehicle's frame) and transformed by
 * frameX/frameZ/frameRot into the parent's space.
 */
import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { CharacterLook } from '../../../config/characterConfig'
import { buildCharacter, characterClips } from './rig'

export interface CharacterPose {
  x: number
  y: number
  z: number
  rotY: number
  walkTime: number
  walkW: number
  sitTime: number
  sitW: number
  gripW: number
  crouch: number
  hail: number
  look: number
  sway: number
  phone: number
  frameX: number
  frameZ: number
  frameRot: number
}

export const emptyPose = (): CharacterPose => ({
  x: 0,
  y: 0,
  z: 0,
  rotY: 0,
  walkTime: 0,
  walkW: 0,
  sitTime: 0,
  sitW: 0,
  gripW: 0,
  crouch: 0,
  hail: 0,
  look: 0,
  sway: 0,
  phone: 0,
  frameX: 0,
  frameZ: 0,
  frameRot: 0,
})

export function resetPose(p: CharacterPose) {
  Object.assign(p, emptyPose())
  return p
}

export function useCharacter(look: CharacterLook) {
  const rig = useMemo(() => buildCharacter(look), [look])
  const { mixer, actions } = useMemo(() => {
    const mixer = new THREE.AnimationMixer(rig.root)
    const c = characterClips()
    const actions = {
      stand: mixer.clipAction(c.stand),
      walk: mixer.clipAction(c.walk),
      sit: mixer.clipAction(c.sit),
      grip: mixer.clipAction(c.grip),
      duck: mixer.clipAction(c.duck, undefined, THREE.AdditiveAnimationBlendMode),
      hail: mixer.clipAction(c.hail, undefined, THREE.AdditiveAnimationBlendMode),
      lookLeft: mixer.clipAction(c.lookLeft, undefined, THREE.AdditiveAnimationBlendMode),
      sway: mixer.clipAction(c.sway, undefined, THREE.AdditiveAnimationBlendMode),
      phone: mixer.clipAction(c.phone, undefined, THREE.AdditiveAnimationBlendMode),
    }
    Object.values(actions).forEach((a) => {
      a.play()
      a.setEffectiveTimeScale(0)
      a.setEffectiveWeight(0)
    })
    return { mixer, actions }
  }, [rig])

  useEffect(
    () => () => {
      mixer.stopAllAction()
      mixer.uncacheRoot(rig.root)
      rig.mats.forEach((m) => m.dispose())
    },
    [mixer, rig],
  )

  const seatedState = useMemo(() => ({ seated: false }), [])

  /** Apply a pose; returns false when hidden. */
  const apply = (p: CharacterPose, visible: boolean, t: number) => {
    rig.root.visible = visible
    if (!visible) return
    const c = Math.cos(p.frameRot)
    const s = Math.sin(p.frameRot)
    rig.root.position.set(p.frameX + c * p.x + s * p.z, p.y, p.frameZ - s * p.x + c * p.z)
    rig.root.rotation.y = p.rotY + p.frameRot
    actions.walk.time = ((p.walkTime % 1) + 1) % 1
    actions.walk.setEffectiveWeight(p.walkW)
    actions.sit.time = p.sitTime
    actions.sit.setEffectiveWeight(p.sitW)
    actions.grip.time = 1
    actions.grip.setEffectiveWeight(p.gripW)
    actions.stand.setEffectiveWeight(Math.max(0, 1 - p.walkW - p.sitW - p.gripW))
    actions.duck.time = 1
    actions.duck.setEffectiveWeight(p.crouch)
    actions.hail.time = (t * 1.4) % 1
    actions.hail.setEffectiveWeight(p.hail)
    actions.lookLeft.time = 1
    actions.lookLeft.setEffectiveWeight(Math.abs(p.look))
    actions.sway.time = (t * 0.35 + rig.root.id * 0.137) % 1
    actions.sway.setEffectiveWeight(p.sway)
    actions.phone.time = 1
    actions.phone.setEffectiveWeight(p.phone)
    rig.phone.visible = p.phone > 0.3
    const seated = p.sitW + p.gripW > 0.6 && p.sitTime > 0.8
    if (seated !== seatedState.seated) {
      seatedState.seated = seated
      rig.standingOnly.forEach((o) => (o.visible = !seated))
      rig.seatedOnly.forEach((o) => (o.visible = seated))
    }
    mixer.update(0)
  }
  return { rig, apply }
}

export default function Character({ look, pose }: { look: CharacterLook; pose: (out: CharacterPose, t: number) => boolean }) {
  const { rig, apply } = useCharacter(look)
  const p = useMemo(emptyPose, [])
  useFrame((s) => {
    resetPose(p)
    const vis = pose(p, s.clock.elapsedTime)
    apply(p, vis, s.clock.elapsedTime)
  })
  return <primitive object={rig.root} />
}
