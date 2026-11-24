/**
 * Phase 2 scroll timelines: passenger pickup, journey, fare comparison, drop-off & payment,
 * use cases, driver earnings, a day in the life and the smart-city network.
 * Every value is a scrubbed tween or set on the shared `anim` state, so scrolling up reverses exactly.
 * Positions are scene fractions (0–1); camera positions are vehicle-relative when anim.follow = 1.
 */
import { anim } from './animState'
import { cut, dip, shot, v } from './cameraAnimation'
import type { SceneBuilder, SceneWindow, Timeline } from './types'
import { LANE_X, KERB_X, stops } from '../config/routeConfig'

/** Everything the phase 2 scenes switch on, in its neutral state. Applied at each environment cut. */
export const STORY_OFF = {
  paxVisible: 0,
  paxBoard: 0,
  paxExit: 0,
  paxHail: 0,
  paxPay: 0,
  cvVisible: 0,
  fareShow: 0,
  fareSpot: 0,
  fareProg: 0,
  fareDemo: 0,
  ucVisible: 0,
  ucBoard: 0,
  earnBars: 0,
  earnPanels: 0,
  daySet: 0,
  dayProg: 0,
  daySummary: 0,
  network: 0,
  netAerial: 0,
  indicator: 0,
  brake: 0,
  signal: 0,
  traffic: 1,
  peds: 1,
  driverLook: 0,
  driverStand: 0,
  kerb: 0,
  sunset: 0,
  comfortHotspots: 0,
  followYaw: 0,
  dof: 0,
  streaks: 0,
}

const to = (tl: Timeline, w: SceneWindow, f0: number, f1: number, vars: Record<string, number>, ease = 'power2.inOut') =>
  tl.to(anim, { ...vars, duration: w.len(f1 - f0), ease }, w.at(f0))

/** Vehicle-relative camera shot (anim.follow = 1). */
const fshot = shot

/** City base state used after a cut into the story. */
const DRIVER_IN = { driverVisible: 1, driverWalk: 1, driverEnter: 1, driverGrip: 1, dashboard: 1, motorOn: 1, driverStand: 0, kerb: 0 }
const CITY = { envStudio: 0, envShowroom: 0, envCity: 1, green: 1, ground: 0, particles: 0.15, showroom: 0, spot: 0, studio: 1, dim: 0, xray: 0, cells: 0, cable: 0, chargeFlow: 0, stationVisible: 0 }

// ---------------------------------------------------------------- 07 passenger pickup
export const pickupScene: SceneBuilder = (tl, w) => {
  const Z = stops.pickup
  dip(tl, w, 0, 0.06, (pos) => {
    tl.set(anim, { ...CITY, ...DRIVER_IN, follow: 0, followYaw: 0, vx: LANE_X, vz: Z - 40, odo: Z - 40, vRot: 0, speed: 34, night: 0, paxVisible: 1, paxBoard: 0, paxExit: 0, paxHail: 0, paxStopX: KERB_X, paxStopZ: Z, signal: 0, traffic: 1, hud: 0, headlights: 1, streaks: 0, shiftX: 0.17 }, pos)
    // over the waiting passengers' shoulders, looking down the avenue at approaching traffic
    tl.set(anim.cam, v(6.7, 1.7, Z + 7), pos)
    tl.set(anim.target, v(5.2, 1.15, Z - 14), pos)
  })
  // 1. waiting → 2. hail
  to(tl, w, 0.08, 0.13, { paxHail: 1 })
  // 3. approach (decelerating) → 4. driver notices → 5. slows → 6. indicator → 7. safe stop at the kerb
  tl.to(anim, { vz: Z - 9, odo: Z - 9, duration: w.len(0.24), ease: 'none' }, w.at(0.06))
  to(tl, w, 0.06, 0.3, { speed: 22 }, 'power1.inOut')
  to(tl, w, 0.17, 0.23, { driverLook: 1 })
  to(tl, w, 0.31, 0.36, { driverLook: 0 })
  tl.set(anim, { indicator: 1, indicatorSide: 1 }, w.at(0.22))
  to(tl, w, 0.26, 0.29, { brake: 1 })
  tl.to(anim, { vz: Z, odo: Z, speed: 0, duration: w.len(0.14), ease: 'power2.out' }, w.at(0.3))
  tl.to(anim, { vx: KERB_X, duration: w.len(0.16), ease: 'sine.inOut' }, w.at(0.27))
  to(tl, w, 0.27, 0.34, { vRot: 0.12 }, 'sine.inOut')
  to(tl, w, 0.34, 0.43, { vRot: 0 }, 'sine.inOut')
  shot(tl, w, 0.12, 0.42, v(8.2, 1.55, Z + 8.5), v(5.2, 0.95, Z - 1.5), 'sine.inOut')
  tl.set(anim, { indicator: 0 }, w.at(0.46))
  to(tl, w, 0.42, 0.46, { paxHail: 0, brake: 0.25 })
  // 8–10. passengers walk over, enter one at a time and sit (kerb-side angle, then cabin view)
  tl.to(anim, { paxBoard: 1, duration: w.len(0.42), ease: 'none' }, w.at(0.44))
  shot(tl, w, 0.42, 0.52, v(8.0, 2.05, Z + 4.4), v(5.4, 1.0, Z - 0.4), 'sine.inOut')
  shot(tl, w, 0.6, 0.68, v(KERB_X - 2.1, 1.6, Z - 0.35), v(KERB_X + 0.15, 1.1, Z - 0.6), 'sine.inOut')
  to(tl, w, 0.6, 0.68, { fov: 44, dof: 1 })
  to(tl, w, 0.82, 0.88, { dof: 0, fov: 34 })
  // 11. the driver checks that passengers are seated
  to(tl, w, 0.86, 0.9, { driverLook: 1 })
  to(tl, w, 0.92, 0.95, { driverLook: 0 })
  shot(tl, w, 0.84, 0.9, v(KERB_X + 2.3, 1.7, Z + 3.4), v(KERB_X, 1.15, Z - 0.3), 'sine.inOut')
  // 12. trip starts: indicate right, pull away from the kerb
  tl.set(anim, { indicator: 1, indicatorSide: -1 }, w.at(0.9))
  to(tl, w, 0.9, 0.92, { brake: 0 })
  tl.to(anim, { vz: Z + 9, odo: Z + 9, duration: w.len(0.1), ease: 'power1.in' }, w.at(0.9))
  tl.to(anim, { vx: LANE_X, duration: w.len(0.1), ease: 'sine.inOut' }, w.at(0.9))
  to(tl, w, 0.9, 0.95, { vRot: -0.1, speed: 16 }, 'sine.inOut')
  to(tl, w, 0.95, 1, { vRot: 0 }, 'sine.inOut')
  tl.set(anim, { indicator: 0 }, w.at(0.99))
  shot(tl, w, 0.9, 1, v(7.6, 1.8, Z - 4), v(3.6, 1.0, Z + 8), 'sine.inOut')
}

// ---------------------------------------------------------------- 08 passenger comfort & journey
export const journeyScene: SceneBuilder = (tl, w) => {
  const S = stops.signal
  const Z0 = stops.pickup + 10
  dip(tl, w, 0, 0.05, (pos) => {
    tl.set(anim, { ...CITY, ...DRIVER_IN, follow: 1, followYaw: 1, vx: LANE_X, vz: Z0, odo: Z0, vRot: 0, speed: 18, paxVisible: 1, paxBoard: 1, paxHail: 0, indicator: 0, brake: 0, signal: 0, streaks: 1, shiftX: 0.1 }, pos)
    tl.set(anim.cam, v(-0.8, 2.0, -6.4), pos)
    tl.set(anim.target, v(0, 1.0, 3), pos)
  })
  // rear → front view while rolling up to the junction
  tl.to(anim, { vz: S - 6, odo: S - 6, duration: w.len(0.15), ease: 'none' }, w.at(0.05))
  to(tl, w, 0.05, 0.12, { speed: 30 })
  fshot(tl, w, 0.07, 0.17, v(0.7, 1.35, 5.6), v(0, 1.05, 0))
  // the signal turns red; smooth braking to the stop line; side tracking view
  to(tl, w, 0.12, 0.17, { signal: 1 }, 'none')
  to(tl, w, 0.17, 0.2, { brake: 1 })
  tl.to(anim, { vz: S, odo: S, speed: 0, duration: w.len(0.12), ease: 'power2.out' }, w.at(0.2))
  fshot(tl, w, 0.18, 0.3, v(4.3, 1.25, 0.3), v(0, 1.0, 0))
  // waiting at the red light: 3/4 view with comfort hotspots; cross traffic passes
  fshot(tl, w, 0.3, 0.38, v(3.4, 2.25, 3.0), v(0, 0.95, -0.4))
  to(tl, w, 0.37, 0.4, { comfortHotspots: 1 })
  to(tl, w, 0.52, 0.54, { comfortHotspots: 0 })
  // passenger cabin view (shallow depth of field on the passengers)
  cut(tl, w, 0.53, v(-2.1, 1.6, -0.35), v(0.15, 1.1, -0.6))
  tl.set(anim, { dof: 1, fov: 44 }, w.at(0.53))
  tl.set(anim, { dof: 0, fov: 62 }, w.at(0.62))
  to(tl, w, 0.7, 0.76, { fov: 34 })
  // green: smooth electric acceleration through the junction from the driver's perspective
  to(tl, w, 0.58, 0.62, { signal: 0 }, 'none')
  to(tl, w, 0.62, 0.64, { brake: 0 })
  tl.to(anim, { vz: S + 14, odo: S + 14, duration: w.len(0.1), ease: 'power1.in' }, w.at(0.62))
  tl.to(anim, { vz: 238, odo: 238, duration: w.len(0.28), ease: 'none' }, w.at(0.72))
  to(tl, w, 0.62, 0.74, { speed: 40 }, 'power1.inOut')
  cut(tl, w, 0.62, v(0, 1.6, 0.3), v(0, 1.25, 8))
  // aerial view; a gentle lane change (smooth turn) around slower traffic
  fshot(tl, w, 0.72, 0.8, v(-9, 20, -15), v(0, 0, 10))
  to(tl, w, 0.76, 0.81, { vx: 1.3, vRot: -0.09 }, 'sine.inOut')
  to(tl, w, 0.81, 0.86, { vRot: 0.09 }, 'sine.inOut')
  to(tl, w, 0.86, 0.91, { vx: LANE_X, vRot: 0 }, 'sine.inOut')
  // low rear chase to finish
  fshot(tl, w, 0.86, 0.96, v(-1.6, 1.15, -5.8), v(0, 1.0, 4))
  to(tl, w, 0.9, 1, { speed: 34 })
}

// ---------------------------------------------------------------- 09 fare comparison
export const FARE_EV_X = 4.4
export const FARE_CV_X = 1.6
export const fareScene: SceneBuilder = (tl, w) => {
  const Z0 = 262
  const Z1 = 334
  dip(tl, w, 0, 0.06, (pos) => {
    tl.set(anim, { ...CITY, ...DRIVER_IN, follow: 1, followYaw: 0, vx: FARE_EV_X, vz: Z0, odo: Z0, vRot: 0, speed: 0, cvVisible: 1, cvx: FARE_CV_X, cvz: Z0, codo: Z0, traffic: 0, signal: 0, paxVisible: 1, paxBoard: 1, fareProg: 0, fareShow: 0, fareSpot: 0, comfortHotspots: 0, dof: 0, streaks: 1, shiftX: 0 }, pos)
    tl.set(anim.cam, v(-1.4, 3.4, -8.5), pos)
    tl.set(anim.target, v(-1.4, 1.0, 3), pos)
  })
  to(tl, w, 0.06, 0.12, { fareShow: 1 })
  // same start, same route, same demonstration conditions
  tl.to(anim, { vz: Z1, odo: Z1, cvz: Z1, codo: Z1, duration: w.len(0.68), ease: 'sine.inOut' }, w.at(0.12))
  tl.to(anim, { fareProg: 1, duration: w.len(0.68), ease: 'sine.inOut' }, w.at(0.12))
  to(tl, w, 0.12, 0.3, { speed: 34 }, 'power1.in')
  to(tl, w, 0.62, 0.8, { speed: 0 }, 'power1.out')
  fshot(tl, w, 0.14, 0.38, v(5.2, 5.4, -7.5), v(-1.4, 1.0, 1.5), 'sine.inOut')
  fshot(tl, w, 0.4, 0.66, v(-8, 6.2, 3), v(-1.4, 1.0, 0), 'sine.inOut')
  // arrival: final comparison + subtle green spotlight on the electric auto
  fshot(tl, w, 0.7, 0.86, v(-1.4, 2.6, 8.6), v(-1.4, 1.05, 0), 'sine.inOut')
  to(tl, w, 0.82, 0.9, { fareSpot: 1 })
}

// ---------------------------------------------------------------- 10 drop-off & payment
export const dropoffScene: SceneBuilder = (tl, w) => {
  const Z = stops.dropoff
  dip(tl, w, 0, 0.06, (pos) => {
    tl.set(anim, { ...CITY, ...DRIVER_IN, follow: 1, followYaw: 1, vx: LANE_X, vz: Z - 36, odo: Z - 36, vRot: 0, speed: 30, cvVisible: 0, fareShow: 0, fareSpot: 0, fareProg: 0, traffic: 1, signal: 0, paxVisible: 1, paxBoard: 1, paxExit: 0, paxPay: 0, paxExitX: KERB_X, paxExitZ: Z, sunset: 0.25, streaks: 1, shiftX: 0.1 }, pos)
    tl.set(anim.cam, v(-2.4, 2.1, -6.6), pos)
    tl.set(anim.target, v(0, 1.0, 2.5), pos)
  })
  // 1. approach → 2. slow down → 3. stop at a safe kerb-side spot
  tl.set(anim, { indicator: 1, indicatorSide: 1 }, w.at(0.1))
  tl.to(anim, { vz: Z, odo: Z, speed: 0, duration: w.len(0.28), ease: 'power2.out' }, w.at(0.06))
  tl.to(anim, { vx: KERB_X, duration: w.len(0.16), ease: 'sine.inOut' }, w.at(0.17))
  to(tl, w, 0.17, 0.25, { vRot: 0.1 }, 'sine.inOut')
  to(tl, w, 0.25, 0.34, { vRot: 0 }, 'sine.inOut')
  to(tl, w, 0.22, 0.26, { brake: 1 })
  fshot(tl, w, 0.08, 0.3, v(2.6, 1.6, 6.2), v(0, 1.0, 0), 'sine.inOut')
  tl.set(anim, { indicator: 0, streaks: 0 }, w.at(0.36))
  // 4–5. passengers prepare and step out (near passenger first)
  tl.to(anim, { paxExit: 1, duration: w.len(0.6), ease: 'none' }, w.at(0.36))
  fshot(tl, w, 0.32, 0.44, v(3.7, 1.65, 2.3), v(0.6, 1.0, -0.3), 'sine.inOut')
  fshot(tl, w, 0.48, 0.6, v(4.5, 1.55, -2.0), v(1.0, 1.0, 0.2), 'sine.inOut')
  // 6–7. one passenger pays at the driver's side; confirmation appears (DOM phone)
  to(tl, w, 0.72, 0.74, { paxPay: 1 })
  to(tl, w, 0.84, 0.86, { paxPay: 0 })
  to(tl, w, 0.7, 0.74, { driverLook: 1 })
  to(tl, w, 0.84, 0.88, { driverLook: 0 })
  fshot(tl, w, 0.64, 0.72, v(2.3, 1.75, 2.5), v(0.85, 1.2, 0.05), 'sine.inOut')
  to(tl, w, 0.68, 0.72, { dof: 1 })
  to(tl, w, 0.84, 0.88, { dof: 0 })
  // 8–9. passengers walk to their destination; the driver is ready for the next trip
  fshot(tl, w, 0.86, 0.98, v(4.8, 2.6, -4.8), v(1.6, 1.0, 3.2), 'sine.inOut')
  to(tl, w, 0.9, 0.94, { brake: 0 })
}

// ---------------------------------------------------------------- 11 passenger use cases
export const usecaseScene: SceneBuilder = (tl, w) => {
  const Z = stops.usecase
  dip(tl, w, 0, 0.08, (pos) => {
    tl.set(anim, { ...CITY, ...DRIVER_IN, follow: 0, followYaw: 0, vx: KERB_X, vz: Z, odo: Z, vRot: 0, speed: 0, paxVisible: 0, paxExit: 0, paxPay: 0, ucVisible: 1, ucBoard: 0, sunset: 0, traffic: 1, signal: 0, brake: 0.25, dof: 0, streaks: 0, shiftX: 0.12 }, pos)
    tl.set(anim.cam, v(9.9, 2.4, Z - 9), pos)
    tl.set(anim.target, v(6.8, 1.2, Z + 1.2), pos)
  })
  tl.to(anim, { ucBoard: 1, duration: w.len(0.74), ease: 'none' }, w.at(0.12))
  shot(tl, w, 0.1, 0.5, v(9.9, 2.5, Z + 7.5), v(6.2, 1.0, Z - 0.4), 'sine.inOut')
  shot(tl, w, 0.52, 0.9, v(9.9, 2.3, Z - 7), v(5.4, 1.0, Z - 0.2), 'sine.inOut')
}

// ---------------------------------------------------------------- 12 driver earnings
export const earningsScene: SceneBuilder = (tl, w) => {
  dip(tl, w, 0, 0.08, (pos) => {
    tl.set(anim, { ...STORY_OFF, envCity: 0, envStudio: 1, envShowroom: 1, follow: 0, vx: 0, vz: 0, odo: 0, vRot: 0.35, speed: 0, driverVisible: 1, driverStand: 1, dsx: 1.2, dsz: 0.75, dsRot: 1.15, dashboard: 1, motorOn: 0, headlights: 1, taillights: 1, ground: 1, particles: 0.4, studio: 1, spot: 0.5, dim: 0, hud: 0, night: 0, shiftX: 0.1 }, pos)
    tl.set(anim.cam, v(4.6, 1.7, 5.6), pos)
    tl.set(anim.target, v(0.4, 1.0, 0), pos)
  })
  tl.to(anim, { earnBars: 1, duration: w.len(0.5), ease: 'none' }, w.at(0.12))
  to(tl, w, 0.2, 0.3, { earnPanels: 1 })
  shot(tl, w, 0.1, 0.48, v(1.2, 3.0, 9.6), v(0.1, 1.0, -0.4), 'sine.inOut')
  shot(tl, w, 0.54, 0.9, v(7.2, 2.7, 6.6), v(1.3, 1.0, -0.5), 'sine.inOut')
}

// ---------------------------------------------------------------- 13 a day in the life
export const dayInLifeScene: SceneBuilder = (tl, w) => {
  const Z = stops.dayStart
  // --- morning: driver walks to the auto, checks the dashboard, starts
  dip(tl, w, 0, 0.04, (pos) => {
    tl.set(anim, { ...STORY_OFF, ...CITY, follow: 1, followYaw: 1, vx: KERB_X, vz: Z, odo: Z, vRot: 0, speed: 0, driverVisible: 1, driverStand: 0, driverWalk: 0, driverEnter: 0, driverGrip: 0, kerb: 1, dashboard: 0, motorOn: 0, headlights: 0, taillights: 0, sunset: 0.6, night: 0, hud: 0, shiftX: 0.1 }, pos)
    tl.set(anim.cam, v(4.9, 1.75, 4.2), pos)
    tl.set(anim.target, v(1.5, 1.0, 0.2), pos)
  })
  tl.to(anim, { driverWalk: 1, duration: w.len(0.08), ease: 'none' }, w.at(0.05))
  tl.to(anim, { driverEnter: 1, duration: w.len(0.07), ease: 'none' }, w.at(0.13))
  to(tl, w, 0.2, 0.22, { driverGrip: 1, kerb: 0 })
  fshot(tl, w, 0.06, 0.15, v(3.6, 1.6, 2.8), v(0.6, 1.0, 0.2), 'sine.inOut')
  fshot(tl, w, 0.19, 0.23, v(0.34, 1.62, -0.16), v(0, 1.2, 0.72), 'sine.inOut')
  to(tl, w, 0.19, 0.23, { fov: 50 })
  to(tl, w, 0.24, 0.27, { fov: 34 })
  to(tl, w, 0.21, 0.23, { dashboard: 1 })
  to(tl, w, 0.23, 0.24, { motorOn: 1, taillights: 1, headlights: 0.6 })
  tl.set(anim, { indicator: 1, indicatorSide: -1 }, w.at(0.24))
  tl.to(anim, { vx: LANE_X, duration: w.len(0.04), ease: 'sine.inOut' }, w.at(0.25))
  tl.to(anim, { vz: Z + 16, odo: Z + 16, duration: w.len(0.05), ease: 'power1.in' }, w.at(0.25))
  to(tl, w, 0.25, 0.3, { speed: 26 })
  fshot(tl, w, 0.24, 0.29, v(-2.8, 2.0, -6.4), v(0, 1.0, 3), 'sine.inOut')
  tl.set(anim, { indicator: 0 }, w.at(0.29))
  // --- afternoon: office riders, then shoppers; counters rise
  dip(tl, w, 0.29, 0.33, (pos) => {
    tl.set(anim, { sunset: 0, daySet: 1, vx: LANE_X, vz: 60, odo: 60, speed: 34, headlights: 0.4, streaks: 1 }, pos)
    tl.set(anim.cam, v(4.3, 1.45, 0.6), pos)
    tl.set(anim.target, v(0, 1.0, -0.2), pos)
  })
  tl.to(anim, { vz: 132, odo: 132, duration: w.len(0.15), ease: 'none' }, w.at(0.31))
  to(tl, w, 0.31, 0.46, { dayProg: 0.38 }, 'none')
  fshot(tl, w, 0.36, 0.45, v(2.2, 1.7, 5.4), v(0, 1.0, -0.2), 'sine.inOut')
  dip(tl, w, 0.45, 0.49, (pos) => {
    tl.set(anim, { daySet: 2, vz: 176, odo: 176, fov: 44 }, pos)
    tl.set(anim.cam, v(-2.1, 1.6, -0.35), pos)
    tl.set(anim.target, v(0.15, 1.1, -0.6), pos)
  })
  tl.to(anim, { vz: 228, odo: 228, duration: w.len(0.17), ease: 'none' }, w.at(0.47))
  to(tl, w, 0.47, 0.64, { dayProg: 0.76 }, 'none')
  fshot(tl, w, 0.53, 0.62, v(-4.2, 2.4, -5.4), v(0, 1.0, 2), 'sine.inOut')
  to(tl, w, 0.53, 0.6, { fov: 34 })
  // --- evening: sunset → dusk, final journey, then to the charging station
  dip(tl, w, 0.62, 0.66, (pos) => {
    tl.set(anim, { daySet: 1, sunset: 1, night: 0.1, vz: 236, odo: 236, headlights: 1 }, pos)
    tl.set(anim.cam, v(-5.2, 3.4, -9), pos)
    tl.set(anim.target, v(0, 1.0, 4), pos)
  })
  tl.to(anim, { vz: 268, odo: 268, duration: w.len(0.14), ease: 'none' }, w.at(0.64))
  to(tl, w, 0.64, 0.8, { night: 0.5, dayProg: 1 }, 'none')
  fshot(tl, w, 0.66, 0.78, v(-3.9, 1.7, 3.4), v(0, 1.0, 0), 'sine.inOut')
  dip(tl, w, 0.78, 0.82, (pos) => {
    tl.set(anim, { daySet: 0, vz: 276, odo: 276, speed: 30 }, pos)
    tl.set(anim.cam, v(5.5, 6.5, -10), pos)
    tl.set(anim.target, v(0, 0.8, 6), pos)
  })
  tl.to(anim, { vz: 298, odo: 298, duration: w.len(0.18), ease: 'none' }, w.at(0.8))
  to(tl, w, 0.84, 0.9, { daySummary: 1 })
  fshot(tl, w, 0.84, 0.98, v(-3.2, 2.6, -5.2), v(0.8, 0.9, 0.5), 'sine.inOut')
}

// ---------------------------------------------------------------- 18 smart-city network
export const networkScene: SceneBuilder = (tl, w) => {
  dip(tl, w, 0, 0.06, (pos) => {
    tl.set(anim, { ...STORY_OFF, ...CITY, ...DRIVER_IN, follow: 1, followYaw: 0, vx: LANE_X, vz: 60, odo: 60, vRot: 0, speed: 36, night: 0.3, sunset: 0.75, headlights: 1, taillights: 1, hud: 0, shiftX: 0.08, streaks: 1 }, pos)
    tl.set(anim.cam, v(-2.4, 2.2, -6.5), pos)
    tl.set(anim.target, v(0, 1.0, 3), pos)
  })
  tl.to(anim, { vz: 150, odo: 150, duration: w.len(0.94), ease: 'none' }, w.at(0.06))
  to(tl, w, 0.14, 0.36, { network: 1 })
  // street level → aerial smart-city view
  fshot(tl, w, 0.08, 0.36, v(-9, 16, -26), v(0, 0, 14), 'sine.inOut')
  tl.to(anim, { follow: 0, duration: w.len(0.32), ease: 'sine.inOut' }, w.at(0.38))
  shot(tl, w, 0.38, 0.7, v(-190, 300, -40), v(0, 0, 250), 'sine.inOut')
  to(tl, w, 0.48, 0.66, { netAerial: 1, streaks: 0 })
  shot(tl, w, 0.72, 1, v(170, 290, 30), v(-10, 0, 270), 'sine.inOut')
}
