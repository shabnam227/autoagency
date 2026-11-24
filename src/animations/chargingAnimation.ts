import { anim } from './animState'
import { shot, v } from './cameraAnimation'
import type { SceneBuilder } from './types'
import { LANE_X, ROAD_END } from './drivingAnimation'

export const BAY = { x: 5.7, z: ROAD_END + 26 }
/** Station is placed beside the bay, level with the charging port. */
export const STATION = { x: BAY.x + 1.65, z: BAY.z - 1.15 }

export const chargingScene: SceneBuilder = (tl, w) => {
  // continuing from the evening drive: no riders aboard
  tl.set(anim, { daySet: 0, daySummary: 0, paxVisible: 0, followYaw: 0, streaks: 0, indicator: 1, indicatorSide: 1 }, w.at(0))
  tl.set(anim, { indicator: 0 }, w.at(0.3))
  // slow down and pull into the charging bay
  tl.to(anim, { vz: BAY.z, odo: ROAD_END + 26.2, speed: 0, duration: w.len(0.3), ease: 'power2.out' }, w.at(0))
  tl.fromTo(anim, { vx: LANE_X }, { vx: BAY.x, duration: w.len(0.26), ease: 'sine.inOut', immediateRender: false }, w.at(0.02))
  tl.to(anim, { vRot: 0.22, duration: w.len(0.12), ease: 'sine.inOut' }, w.at(0.02))
  tl.to(anim, { vRot: 0, duration: w.len(0.14), ease: 'sine.inOut' }, w.at(0.14))
  shot(tl, w, 0, 0.3, v(-3.2, 2.6, -5.2), v(0.8, 0.9, 0.5))
  tl.to(anim, { shiftX: 0.16, duration: w.len(0.2) }, w.at(0.05))
  tl.to(anim, { motorOn: 0, hud: 0, duration: w.len(0.05) }, w.at(0.3))

  // focus the charging port, connect the cable
  shot(tl, w, 0.3, 0.42, v(2.7, 1.45, -3.1), v(0.68, 0.82, -1.15))
  tl.to(anim, { cable: 1, duration: w.len(0.12), ease: 'power2.inOut' }, w.at(0.36))

  // energy flow + battery visualisation + charge counter
  tl.to(anim, { chargeFlow: 1, duration: w.len(0.04) }, w.at(0.48))
  tl.to(anim, { xray: 0.75, cells: 1, duration: w.len(0.08) }, w.at(0.52))
  shot(tl, w, 0.5, 0.64, v(-2.6, 2.5, -3.6), v(0.9, 0.7, -0.8))
  tl.to(anim, { charge: 1, batteryPct: 100, rangeKm: 160, duration: w.len(0.3), ease: 'power1.inOut' }, w.at(0.52))

  // ready for another journey
  tl.to(anim, { chargeFlow: 0, xray: 0, cells: 0, duration: w.len(0.05) }, w.at(0.84))
  tl.to(anim, { cable: 0, duration: w.len(0.08) }, w.at(0.86))
  shot(tl, w, 0.82, 0.96, v(1.6, 1.0, 5.2), v(0, 0.9, 0))
}
