/**
 * Passenger choreography (pure functions of scroll progress).
 *
 * Paths are keyframed in the VEHICLE frame (+Z forward, +X = vehicle left = kerb side, metres).
 * The cabin opening on the left is between the B-pillar (z ≈ −0.5) and the driver seat back
 * (z ≈ 0); passengers step up from the kerb (y 0.15) onto the floor (y 0.43) at z ≈ −0.22,
 * crouching so their head stays below the canopy (≈1.73 m at the sides), slide across, turn to face
 * forward and lower themselves onto the rear bench (top at y 0.86, backrest at z ≈ −1.05).
 *
 * Walking is driven by distance travelled along the path, so feet do not slide.
 */
import type { CharacterPose } from '../components/three/characters/Character'
import { lerp, smooth, clamp } from '../utils/math'

const STRIDE = 1.3
export const FLOOR_Y = 0.43
export const KERB_Y = 0.15
const SEAT_TOP = 0.86
const SEAT_Z = -0.86
const DOOR_Z = -0.22
const DOOR_IN_X = 0.62
const DOOR_OUT_X = 1.15
const CROUCH_SIT = 0.62

export interface Key {
  p: number
  x: number
  z: number
  y: number
  ry: number
  /** sit clip weight, time and crouch (duck) weight */
  sw: number
  st: number
  cr: number
  /** the segment ending at this key is a walk */
  walk?: boolean
}

const angleLerp = (a: number, b: number, t: number) => {
  let d = (b - a) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}

export class Path {
  keys: Key[]
  cum: number[]
  constructor(keys: Key[]) {
    this.keys = keys.sort((a, b) => a.p - b.p)
    this.cum = [0]
    for (let i = 1; i < this.keys.length; i++) {
      const a = this.keys[i - 1]
      const b = this.keys[i]
      this.cum.push(this.cum[i - 1] + (b.walk ? Math.hypot(b.x - a.x, b.z - a.z) : 0))
    }
  }
  sample(e: number, out: CharacterPose) {
    const k = this.keys
    let i = 0
    while (i < k.length - 2 && e >= k[i + 1].p) i++
    const a = k[i]
    const b = k[Math.min(i + 1, k.length - 1)]
    const raw = b.p > a.p ? clamp((e - a.p) / (b.p - a.p)) : 1
    const walking = !!b.walk && raw > 0 && raw < 1
    const t = b.walk ? raw : smooth(raw)
    out.x = lerp(a.x, b.x, t)
    out.z = lerp(a.z, b.z, t)
    out.y = lerp(a.y, b.y, t)
    // when walking, face the direction of travel almost immediately
    if (b.walk && Math.hypot(b.x - a.x, b.z - a.z) > 0.05) {
      const dir = Math.atan2(b.x - a.x, b.z - a.z)
      out.rotY = raw < 0.15 ? angleLerp(a.ry, dir, smooth(raw / 0.15)) : raw > 0.85 ? angleLerp(dir, b.ry, smooth((raw - 0.85) / 0.15)) : dir
    } else out.rotY = angleLerp(a.ry, b.ry, t)
    out.sitW = lerp(a.sw, b.sw, t)
    out.sitTime = lerp(a.st, b.st, t)
    out.crouch = lerp(a.cr, b.cr, t)
    out.walkW = walking ? Math.min(1, raw * 7, (1 - raw) * 7) : 0
    out.sitW = Math.min(out.sitW, 1 - out.walkW)
    const dist = this.cum[i] + (b.walk ? Math.hypot(b.x - a.x, b.z - a.z) * raw : 0)
    out.walkTime = dist / STRIDE
    return out
  }
}

/** Root height for a character of scale h sitting on the rear bench. */
export const seatedY = (h: number) => SEAT_TOP - 0.44 * h

const stand = (p: number, x: number, z: number, y: number, ry: number, walk = false): Key => ({ p, x, z, y, ry, sw: 0, st: 0, cr: 0, walk })
const crouch = (p: number, x: number, z: number, ry: number): Key => ({ p, x, z, y: FLOOR_Y, ry, sw: 1, st: CROUCH_SIT, cr: 1 })
const seated = (p: number, sx: number, h: number): Key => ({ p, x: sx, z: SEAT_Z, y: seatedY(h), ry: 0, sw: 1, st: 1, cr: 0 })

const FACE_IN = -Math.PI / 2 // facing −X (into the cabin from the left)
const FACE_OUT = Math.PI / 2
const FACE_WAIT = -2.25 // looking towards the road and approaching traffic

/** Keys for boarding over [t0, t1] (group time) from a waiting spot on the kerb. */
export function boardKeys(sx: number, wait: [number, number], h: number, t0: number, t1: number): Key[] {
  const at = (f: number) => t0 + (t1 - t0) * f
  return [
    stand(0, wait[0], wait[1], KERB_Y, FACE_WAIT),
    stand(at(0), wait[0], wait[1], KERB_Y, FACE_WAIT),
    stand(at(0.4), DOOR_OUT_X, DOOR_Z, KERB_Y, FACE_IN, true),
    crouch(at(0.55), DOOR_IN_X, DOOR_Z, FACE_IN),
    crouch(at(0.74), sx, DOOR_Z - 0.02, FACE_IN),
    crouch(at(0.82), sx, DOOR_Z - 0.04, 0),
    seated(at(1), sx, h),
  ]
}

/** Keys for leaving the bench over [t0, t1] and stepping onto the kerb; extra waypoints follow. */
export function exitKeys(sx: number, h: number, t0: number, t1: number, after: Key[]): Key[] {
  const at = (f: number) => t0 + (t1 - t0) * f
  return [
    seated(0, sx, h),
    seated(at(0), sx, h),
    crouch(at(0.3), sx, DOOR_Z - 0.04, 0),
    crouch(at(0.42), sx, DOOR_Z - 0.02, FACE_OUT),
    crouch(at(0.72), DOOR_IN_X, DOOR_Z, FACE_OUT),
    stand(at(1), DOOR_OUT_X, DOOR_Z, KERB_Y, FACE_OUT),
    ...after,
  ]
}

export { stand as standKey }

/** Seats on the rear bench for n passengers (tallest in the middle when there are three). */
export function seatsFor(n: number) {
  if (n <= 1) return [0]
  if (n === 2) return [-0.3, 0.3]
  return [-0.36, 0, 0.36]
}

// ---------------------------------------------------------------- the story passengers
/**
 * Two passengers: [0] hails the auto, boards first (far seat) and pays at the end;
 * [1] boards second (near seat) and leaves first.
 */
export function storyPaths(heights: [number, number]) {
  const [s0, s1] = seatsFor(2)
  const board = [new Path(boardKeys(s0, [2.25, 0.7], heights[0], 0, 0.6)), new Path(boardKeys(s1, [2.8, -0.35], heights[1], 0.42, 1))]
  const exit = [
    new Path(
      exitKeys(s0, heights[0], 0.3, 0.55, [
        stand(0.6, 1.3, 0.45, KERB_Y, FACE_IN, true),
        stand(0.63, 1.3, 0.45, KERB_Y, FACE_IN),
        stand(0.84, 1.3, 0.45, KERB_Y, FACE_IN),
        stand(1, 2.5, 6.5, KERB_Y, 0, true),
      ]),
    ),
    new Path(
      exitKeys(s1, heights[1], 0, 0.28, [
        stand(0.36, 2.5, -1.5, KERB_Y, FACE_IN, true),
        stand(0.4, 2.5, -1.5, KERB_Y, -0.6),
        stand(0.84, 2.5, -1.5, KERB_Y, -0.6),
        stand(1, 3.0, 7.2, KERB_Y, 0, true),
      ]),
    ),
  ]
  return { board, exit, seats: [s0, s1] }
}

/** Boarding paths for a use-case group of n passengers waiting on the kerb. */
export function groupBoardPaths(heights: number[]) {
  const n = heights.length
  const seats = seatsFor(n)
  // give the tallest passenger the middle seat (highest canopy clearance) when there are three
  const assigned: number[] = new Array(n)
  if (n === 3) {
    const tallest = heights.indexOf(Math.max(...heights))
    const rest = [0, 1, 2].filter((i) => i !== tallest)
    assigned[rest[0]] = seats[0]
    assigned[tallest] = seats[1]
    assigned[rest[1]] = seats[2]
  } else heights.forEach((_, i) => (assigned[i] = seats[i]))
  const len = 1 / (1 + 0.55 * (n - 1))
  const waits: [number, number][] = [
    [2.2, 0.8],
    [2.7, -0.2],
    [3.1, 0.6],
  ]
  // board in seat order (most negative x first)
  const byEntry = [...heights.keys()].sort((a, b) => assigned[a] - assigned[b])
  return heights.map((h, i) => {
    const slot = byEntry.indexOf(i)
    const t0 = slot * 0.55 * len
    return new Path(boardKeys(assigned[i], waits[slot], h, t0, t0 + len))
  })
}

/** A static seated pose on the rear bench, with sway when the vehicle moves. */
export function seatedPose(out: CharacterPose, sx: number, h: number, sway: number) {
  out.x = sx
  out.z = SEAT_Z
  out.y = seatedY(h)
  out.rotY = 0
  out.sitW = 1
  out.sitTime = 1
  out.sway = sway
  return out
}
