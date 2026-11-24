/** Scroll timelines for the remaining scenes + the time-based opening intro. */
import gsap from 'gsap'
import { anim, intro } from './animState'
import { dip, shot, v } from './cameraAnimation'
import type { SceneBuilder } from './types'
import { LANE_X } from './drivingAnimation'
import { STORY_OFF } from './storyAnimation'

/** Opening sequence (plays once after the loader): darkness → particles → silhouette → LEDs → ground light → approach. */
export function playIntro(instant = false) {
  const tl = gsap.timeline()
  if (instant) {
    Object.assign(intro, { reveal: 1, particles: 1, silhouette: 1, head: 1, ground: 1, cam: 0 })
    return tl
  }
  tl.to(intro, { particles: 1, duration: 1.6, ease: 'power1.out' }, 0.1)
  tl.to(intro, { silhouette: 1, duration: 1.4, ease: 'power2.inOut' }, 0.7)
  tl.to(intro, { head: 1, duration: 0.25, ease: 'power4.in' }, 1.9)
  tl.to(intro, { ground: 1, duration: 0.9, ease: 'power2.out' }, 2.15)
  tl.to(intro, { reveal: 1, duration: 1.6, ease: 'power2.inOut' }, 2.2)
  tl.to(intro, { cam: 0, duration: 3.2, ease: 'power3.inOut' }, 0.4)
  return tl
}

const shift = (tl: Parameters<SceneBuilder>[0], w: Parameters<SceneBuilder>[1], v: number, f = 0, d = 0.1) =>
  tl.to(anim, { shiftX: v, duration: w.len(d), ease: 'sine.inOut' }, w.at(f))

export const heroScene: SceneBuilder = (tl, w) => {
  shot(tl, w, 0, 0.5, v(3.8, 1.25, 4.6), v(0, 0.85, 0.1), 'sine.inOut')
  tl.to(anim, { vRot: 0.55, duration: w.len(0.6), ease: 'sine.inOut' }, w.at(0.05))
}

export const technologyScene: SceneBuilder = (tl, w) => {
  shift(tl, w, 0.1)
  tl.to(anim, { vRot: 0, duration: w.len(0.1) }, w.at(0))
  tl.to(anim, { xray: 1, duration: w.len(0.12) }, w.at(0.02))
  shot(tl, w, 0, 0.16, v(2.9, 2.35, 1.2), v(0, 0.5, -0.6))
  tl.to(anim, { cells: 1, duration: w.len(0.1) }, w.at(0.12))
  tl.to(anim, { energy: 1, duration: w.len(0.14), ease: 'none' }, w.at(0.24))
  tl.to(anim, { motorSpin: 1, duration: w.len(0.1) }, w.at(0.32))
  shot(tl, w, 0.3, 0.46, v(2.0, 1.05, -2.8), v(0.12, 0.34, -0.85))
  tl.to(anim, { techHotspots: 1, duration: w.len(0.04) }, w.at(0.5))
  shot(tl, w, 0.46, 0.62, v(3.4, 2.5, 2.9), v(0, 0.5, -0.4))
  tl.to(anim, { techHotspots: 0, duration: w.len(0.03) }, w.at(0.86))
  tl.to(anim, { xray: 0, cells: 0, energy: 0, motorSpin: 0, duration: w.len(0.1) }, w.at(0.88))
  shot(tl, w, 0.86, 1, v(2.2, 1.6, 2.0), v(0, 1.05, 0.2))
}

export const interiorScene: SceneBuilder = (tl, w) => {
  shift(tl, w, 0.12)
  shot(tl, w, 0, 0.2, v(0.02, 1.56, -0.12), v(0, 1.0, 1.6))
  tl.to(anim, { dashboard: 1, duration: w.len(0.1) }, w.at(0.16))
  tl.to(anim, { cabinLight: 1, duration: w.len(0.08) }, w.at(0.24))
  tl.to(anim, { interiorHotspots: 1, duration: w.len(0.05) }, w.at(0.26))
  tl.to(anim, { speed: 0, duration: w.len(0.01) }, w.at(0.26))
  shot(tl, w, 0.4, 0.6, v(0.25, 1.48, 0.55), v(-0.1, 0.95, -1.0), 'sine.inOut')
  shot(tl, w, 0.66, 0.84, v(2.6, 1.5, -0.4), v(0, 1.0, -0.2), 'sine.inOut')
  tl.to(anim, { interiorHotspots: 0, duration: w.len(0.04) }, w.at(0.84))
  tl.to(anim, { dashboard: 0, cabinLight: 0, headlights: 0, taillights: 0, duration: w.len(0.06) }, w.at(0.9))
  shot(tl, w, 0.84, 1, v(4.6, 1.7, 3.6), v(1.0, 0.95, 0.2))
}

export const customizeScene: SceneBuilder = (tl, w) => {
  dip(tl, w, 0, 0.1, (pos) => {
    tl.set(anim, { ...STORY_OFF, envCity: 0, envStudio: 1, envShowroom: 1, follow: 0, vx: 0, vz: 0, vRot: 0, odo: 0, night: 0, driverVisible: 0, hud: 0, xray: 0, cells: 0, cable: 0, chargeFlow: 0, dashboard: 0, motorOn: 0, ground: 1, particles: 0.6, headlights: 1, taillights: 1, speed: 0 }, pos)
    tl.set(anim.cam, v(5.0, 1.6, 4.4), pos)
    tl.set(anim.target, v(0, 0.85, 0), pos)
    tl.set(anim, { shiftX: -0.13 }, pos)
  })
  tl.to(anim, { showroom: 1, duration: w.len(0.08) }, w.at(0.06))
  tl.to(anim, { showroom: 0, dim: 0.72, shiftX: 0, duration: w.len(0.12) }, w.at(0.88))
  tl.to(anim.cam, { x: 4.6, y: 1.3, z: 3.8, duration: w.len(0.12) }, w.at(0.88))
}

/** Specs + calculator: dimmed turntable backdrop */
export const performanceScene: SceneBuilder = (tl, w) => {
  tl.to(anim, { vRot: Math.PI * 0.6, duration: w.len(1), ease: 'none' }, w.at(0))
  tl.to(anim.cam, { x: 1.0, y: 1.6, z: 6.2, duration: w.len(1), ease: 'sine.inOut' }, w.at(0))
}
/** Calculators: the fare route demo (both autos on a route whose length follows the distance slider). */
export const savingsScene: SceneBuilder = (tl, w) => {
  tl.set(anim, { fareDemo: 1, cvVisible: 1, cvx: 0, cvz: 0, codo: 0, showroom: 0 }, w.at(0))
  tl.to(anim, { vRot: Math.PI * 2, dim: 0.42, shiftX: 0, duration: w.len(0.08), ease: 'sine.inOut' }, w.at(0))
  tl.to(anim.cam, { x: 7.8, y: 5.2, z: 2.2, duration: w.len(0.1), ease: 'sine.inOut' }, w.at(0))
  tl.to(anim.target, { x: 0, y: 0.5, z: 0.8, duration: w.len(0.1), ease: 'sine.inOut' }, w.at(0))
  tl.to(anim.cam, { x: 6.4, y: 6.4, z: -3.2, duration: w.len(0.86), ease: 'sine.inOut' }, w.at(0.12))
  tl.set(anim, { fareDemo: 0, cvVisible: 0 }, w.at(0.995))
}

export const sustainabilityScene: SceneBuilder = (tl, w) => {
  dip(tl, w, 0, 0.1, (pos) => {
    tl.set(anim, { ...STORY_OFF, dim: 0, envStudio: 0, envShowroom: 0, envCity: 1, follow: 1, vx: LANE_X, vz: 40, odo: 40, vRot: 0, night: 0, green: 0, ground: 0, particles: 0, driverVisible: 1, driverWalk: 1, driverEnter: 1, driverGrip: 1, dashboard: 1, motorOn: 1, speed: 30 }, pos)
    tl.set(anim.cam, v(9, 6, -14), pos)
    tl.set(anim.target, v(0, 1, 4), pos)
    tl.set(anim, { shiftX: 0.14 }, pos)
  })
  tl.to(anim, { vz: 110, odo: 110, duration: w.len(0.9), ease: 'none' }, w.at(0.1))
  tl.to(anim, { green: 1, particles: 0.9, duration: w.len(0.6), ease: 'sine.inOut' }, w.at(0.18))
  shot(tl, w, 0.12, 0.5, v(12, 15, -8), v(0, 0, 5), 'sine.inOut')
  shot(tl, w, 0.5, 0.9, v(-4.2, 2.0, 7.5), v(0, 1, 0), 'sine.inOut')
}

export const finalScene: SceneBuilder = (tl, w) => {
  dip(tl, w, 0, 0.1, (pos) => {
    tl.set(anim, { ...STORY_OFF, envCity: 0, envStudio: 1, envShowroom: 1, follow: 0, vx: 0, vz: -9, odo: 0, vRot: 0, driverVisible: 0, spot: 0, studio: 0.25, particles: 0.5, ground: 0, headlights: 1, dashboard: 0, motorOn: 1, green: 1 }, pos)
    tl.set(anim.cam, v(3.6, 1.4, 6.5), pos)
    tl.set(anim.target, v(0, 0.8, -2), pos)
    tl.set(anim, { shiftX: 0 }, pos)
  })
  tl.to(anim, { vz: 0, odo: 9, duration: w.len(0.3), ease: 'power2.out' }, w.at(0.1))
  shot(tl, w, 0.1, 0.4, v(3.4, 1.3, 5.2), v(0, 0.85, 0), 'sine.inOut')
  tl.to(anim, { spot: 1, ground: 1, studio: 1, duration: w.len(0.12) }, w.at(0.38))
  tl.to(anim, { motorOn: 0, duration: w.len(0.05) }, w.at(0.4))
  shot(tl, w, 0.4, 0.62, v(-5.2, 2.0, 4.8), v(0, 1.1, 0), 'sine.inOut')
  shot(tl, w, 0.62, 0.84, v(-4.8, 2.4, -6.0), v(0, 1.2, 0), 'sine.inOut')
  tl.to(anim, { finale: 1, duration: w.len(0.1) }, w.at(0.7))
  shot(tl, w, 0.84, 1, v(5.6, 1.7, 6.6), v(0, 1.25, 0), 'sine.inOut')
}
