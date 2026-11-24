/**
 * The single mutable animation state shared by GSAP (writer) and the R3F render loop (reader).
 * GSAP timelines tween these plain numbers; useFrame hooks read them every frame.
 * Keeping it outside React avoids re-renders during scroll.
 */
import { parts } from '../config/vehicleConfig'

export function createDefaultState() {
  const partState: Record<string, number> = {}
  parts.forEach((p) => (partState[p.name] = 0))
  return {
    /** master timeline time in viewport-heights (updated by ScrollTrigger) */
    time: 0,
    // camera (world space, or vehicle-relative when follow = 1)
    cam: { x: 5.2, y: 1.6, z: 6.2 },
    target: { x: 0, y: 0.85, z: 0 },
    fov: 34,
    /** horizontal subject offset as a fraction of screen width (wide screens only) */
    shiftX: 0.17,
    follow: 0,
    parallax: 1,
    // vehicle transform
    vx: 0,
    vz: 0,
    vRot: 0,
    odo: 0,
    bob: 0,
    vehicleVisible: 1,
    // exploded components 0 = assembled, 1 = exploded
    parts: partState,
    labels: 0,
    assembling: 0,
    sparks: 1,
    // lights & effects
    headlights: 1,
    taillights: 1,
    drl: 1,
    ground: 1,
    particles: 1,
    rim: 1,
    studio: 1,
    spot: 0,
    exposure: 1,
    // technology
    xray: 0,
    cells: 0,
    energy: 0,
    motorSpin: 0,
    techHotspots: 0,
    // interior
    dashboard: 0,
    cabinLight: 0,
    interiorHotspots: 0,
    // driver
    driverVisible: 0,
    driverWalk: 0,
    driverEnter: 0,
    driverGrip: 0,
    motorOn: 0,
    // environments
    envStudio: 1,
    envCity: 0,
    envShowroom: 0,
    fade: 0,
    night: 0,
    green: 1,
    // HUD (illustrative values)
    speed: 0,
    batteryPct: 92,
    rangeKm: 147,
    efficiency: 0,
    hud: 0,
    // charging
    stationVisible: 0,
    cable: 0,
    charge: 0.34,
    chargeFlow: 0,
    // showroom / interaction weight
    showroom: 0,
    dim: 0,
    finale: 0,
    // ---- phase 2: passenger mobility story
    /** camera offset rotates with the vehicle heading (follow mode) */
    followYaw: 0,
    sunset: 0,
    kerb: 0,
    indicator: 0,
    /** 1 = left (kerb side), -1 = right */
    indicatorSide: 1,
    brake: 0,
    /** traffic signal for the avenue: 0 green, 1 red */
    signal: 0,
    traffic: 1,
    peds: 1,
    // driver extras
    driverLook: 0,
    driverStand: 0,
    dsx: 1.25,
    dsz: 0.55,
    dsRot: 0.9,
    // story passengers
    paxVisible: 0,
    paxBoard: 0,
    paxExit: 0,
    paxHail: 0,
    paxPay: 0,
    /** world position of the stop where passengers wait / leave */
    paxStopX: 4.95,
    paxStopZ: 118,
    paxExitX: 4.95,
    paxExitZ: 372,
    // conventional auto (fare comparison)
    cvVisible: 0,
    cvx: -2.4,
    cvz: 0,
    codo: 0,
    fareProg: 0,
    fareShow: 0,
    fareSpot: 0,
    /** studio route demo connected to the fare calculator */
    fareDemo: 0,
    // use cases
    ucVisible: 0,
    ucBoard: 0,
    // driver earnings
    earnBars: 0,
    earnPanels: 0,
    // day in the life: 0 none, 1 office riders, 2 shopping riders
    daySet: 0,
    dayProg: 0,
    daySummary: 0,
    // smart city network
    network: 0,
    netAerial: 0,
    comfortHotspots: 0,
    // effects
    dof: 0,
    streaks: 0,
  }
}

export type AnimState = ReturnType<typeof createDefaultState>

export const anim: AnimState = createDefaultState()
if (import.meta.env.DEV) (window as unknown as { __anim: AnimState }).__anim = anim

/** Intro (time-based, plays once after loading). Multiplies the scroll-driven light values. */
export const intro = { reveal: 0, particles: 0, silhouette: 0, head: 0, ground: 0, cam: 1 }

/**
 * Extra vehicle offset written by interactive (non-scroll) 3D such as the fare-calculator route demo.
 * Kept outside `anim` so the scroll timeline never records or reverses it.
 */
export const vehicleOffset = { x: 0, z: 0, odo: 0 }
/** Same, for the conventional comparison auto. */
export const convOffset = { x: 0, z: 0, odo: 0 }

/** Pointer for parallax (-1..1) */
export const pointer = { x: 0, y: 0 }

/** User orbit in the showroom */
export const orbit = { yaw: 0.6, pitch: 0.18, dist: 6.2, dragging: false, lastInteract: 0 }

export function resetAnimState() {
  const d = createDefaultState()
  Object.keys(d).forEach((k) => {
    const key = k as keyof AnimState
    if (key === 'time') return
    const v = d[key]
    if (typeof v === 'object') Object.assign(anim[key] as object, v)
    else (anim as Record<string, unknown>)[key] = v
  })
}
