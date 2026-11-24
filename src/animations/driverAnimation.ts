/**
 * Driver animation: (1) a pure pose solver mapping scroll-driven values → root motion + clip
 * times/weights, and (2) the scene timeline that drives those values.
 */
import { anim } from './animState'
import { shot, v } from './cameraAnimation'
import type { SceneBuilder } from './types'
import { lerp, range, smooth } from '../utils/math'

const STRIDE = 1.3 // metres per walk cycle (two steps)
const START_X = 2.6
const DOOR_X = 0.98
const PATH_Z = 0.19

/**
 * Entry choreography (enter 0→1):
 *  0.00–0.25  stop at the open side and turn to face forward (outside the canopy)
 *  0.25–1.00  lower into a seated crouch, duck the head and slide across onto the seat;
 *             the head stays below the canopy (≈1.6 m) throughout, the root steps up onto the floor (0.43 m).
 */
export function driverPose(walk: number, enter: number, grip: number) {
  const t1 = range(enter, 0, 0.25)
  const p = range(enter, 0.25, 1)
  let x = lerp(START_X, DOOR_X, walk)
  x = lerp(x, 0.9, t1)
  const slide = smooth(range(p, 0.38, 1))
  x = lerp(x, 0, slide)
  const y = 0.43 * smooth(range(p, 0.38, 0.8))
  const z = lerp(PATH_Z, 0.17, slide)
  const rotY = lerp(-Math.PI / 2, 0, smooth(t1))
  const dist = walk * (START_X - DOOR_X) + t1 * 0.3
  const walkTime = (dist / STRIDE) % 1
  // blend in from a relaxed stand as the walk starts, out as the driver stops at the door
  const walkW = (1 - smooth(range(enter, 0.1, 0.27))) * smooth(range(walk, 0, 0.05))
  const g = smooth(grip)
  return {
    x,
    y,
    z,
    rotY,
    walkTime,
    walkW,
    sitTime: smooth(range(p, 0, 0.55)),
    sitW: (1 - walkW) * (1 - g) * smooth(range(enter, 0.05, 0.25)),
    gripW: (1 - walkW) * g,
    /** extra spine/neck flexion while ducking under the canopy */
    crouch: Math.sin(Math.PI * range(p, 0.15, 1)),
  }
}

export const driverScene: SceneBuilder = (tl, w) => {
  tl.set(anim, { driverVisible: 1, driverWalk: 0, driverEnter: 0, driverGrip: 0 }, w.at(0))
  tl.to(anim, { shiftX: 0.16, duration: w.len(0.1) }, w.at(0))
  shot(tl, w, 0, 0.12, v(4.6, 1.7, 3.6), v(1.0, 0.95, 0.2))
  tl.to(anim, { driverWalk: 1, duration: w.len(0.3), ease: 'none' }, w.at(0.06))
  shot(tl, w, 0.12, 0.36, v(3.6, 1.55, 2.6), v(0.6, 1.0, 0.2), 'sine.inOut')
  tl.to(anim, { driverEnter: 1, duration: w.len(0.24), ease: 'none' }, w.at(0.36))
  shot(tl, w, 0.36, 0.6, v(2.5, 1.65, 2.2), v(0.1, 1.05, 0.3), 'sine.inOut')
  tl.to(anim, { driverGrip: 1, duration: w.len(0.08), ease: 'power1.inOut' }, w.at(0.6))
  tl.to(anim, { dashboard: 1, duration: w.len(0.06) }, w.at(0.66))
  tl.to(anim, { headlights: 1, taillights: 1, duration: w.len(0.04) }, w.at(0.72))
  tl.to(anim, { motorOn: 1, duration: w.len(0.05) }, w.at(0.76))
  shot(tl, w, 0.62, 0.86, v(1.9, 0.85, 4.3), v(0, 0.95, 0.6))
  tl.to(anim, { vz: 0.2, odo: 0.2, duration: w.len(0.12), ease: 'power1.in' }, w.at(0.84))
}
