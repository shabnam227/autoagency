import { anim } from './animState'
import { dip, shot, v } from './cameraAnimation'
import type { SceneBuilder } from './types'
import { LANE_X as LANE } from '../config/routeConfig'

export const LANE_X = LANE
export const ROAD_END = 300

/** 06 — city driving begins (daytime). The story continues into the passenger pickup. */
export const drivingScene: SceneBuilder = (tl, w) => {
  dip(tl, w, 0, 0.08, (pos) => {
    tl.set(anim, { envStudio: 0, envCity: 1, follow: 1, followYaw: 1, vx: LANE_X, vz: 0, vRot: 0, night: 0, sunset: 0, green: 1, ground: 0, particles: 0.25, driverVisible: 1, driverWalk: 1, driverEnter: 1, driverGrip: 1, dashboard: 1, streaks: 1, traffic: 1, peds: 1 }, pos)
    tl.set(anim.cam, v(-0.4, 2.1, -6.6), pos)
    tl.set(anim.target, v(0, 1.0, 3), pos)
    tl.set(anim, { shiftX: 0.08 }, pos)
  })
  // acceleration then cruise
  tl.to(anim, { vz: 14, odo: 14.2, speed: 38, duration: w.len(0.16), ease: 'power1.in' }, w.at(0.08))
  tl.to(anim, { vz: 74, odo: 74.2, duration: w.len(0.76), ease: 'none' }, w.at(0.24))
  tl.to(anim, { speed: 46, duration: w.len(0.3), ease: 'sine.inOut' }, w.at(0.24))
  tl.to(anim, { speed: 36, duration: w.len(0.3), ease: 'sine.inOut' }, w.at(0.62))
  tl.to(anim, { hud: 1, efficiency: 62, duration: w.len(0.08) }, w.at(0.1))
  tl.to(anim, { batteryPct: 86, rangeKm: 136, duration: w.len(0.9), ease: 'none' }, w.at(0.1))
  tl.to(anim, { hud: 0, duration: w.len(0.06) }, w.at(0.92))

  // camera: rear → side → front → high three-quarter → rear
  shot(tl, w, 0.18, 0.32, v(5.6, 1.3, 0.6), v(0, 0.95, 0.6))
  shot(tl, w, 0.4, 0.54, v(2.2, 0.75, 6.8), v(0, 0.95, 0))
  shot(tl, w, 0.62, 0.76, v(6, 9, -7), v(0, 0, 4))
  shot(tl, w, 0.82, 0.96, v(-3.4, 2.3, -6.4), v(0, 1.0, 3))
}
