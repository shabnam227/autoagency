import { anim } from './animState'
import type { SceneWindow, Timeline } from './types'

type V3 = { x: number; y: number; z: number }
export const v = (x: number, y: number, z: number): V3 => ({ x, y, z })

/** Tween camera + look-at target between scene fractions f0→f1. */
export function shot(tl: Timeline, w: SceneWindow, f0: number, f1: number, cam: V3, target: V3, ease = 'power2.inOut') {
  tl.to(anim.cam, { ...cam, duration: w.len(f1 - f0), ease }, w.at(f0))
  tl.to(anim.target, { ...target, duration: w.len(f1 - f0), ease }, w.at(f0))
}

/** Instantly cut the camera (used during fade-to-black transitions). */
export function cut(tl: Timeline, w: SceneWindow, f: number, cam: V3, target: V3) {
  tl.set(anim.cam, cam, w.at(f))
  tl.set(anim.target, target, w.at(f))
}

/** Dip to black around fraction f; `onBlack` receives the timeline position at full black. */
export function dip(tl: Timeline, w: SceneWindow, f0: number, f1: number, onBlack: (pos: number) => void) {
  const mid = (f0 + f1) / 2
  tl.to(anim, { fade: 1, duration: w.len(mid - f0), ease: 'power1.in' }, w.at(f0))
  onBlack(w.at(mid))
  tl.to(anim, { fade: 0, duration: w.len(f1 - mid), ease: 'power1.out' }, w.at(mid) + 0.001)
}
