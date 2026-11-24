/**
 * PLACEHOLDER CHARACTER RIG
 * Procedural, rigid-skinned humanoids built on a real THREE.Bone hierarchy with Mixamo-style bone
 * names (Hips, Spine, Chest, Neck, Head, LeftArm, LeftForeArm, LeftHand, LeftUpLeg, LeftLeg, LeftFoot …).
 * Animation is skeletal: AnimationClips are played through an AnimationMixer whose clip times and
 * weights are bound to scroll progress. A production GLB with the same bone and clip names can
 * replace this rig (see README).
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { CharacterLook } from '../../../config/characterConfig'

export type Bones = Record<string, THREE.Bone>

function bone(name: string, x: number, y: number, z: number, parent?: THREE.Bone) {
  const b = new THREE.Bone()
  b.name = name
  b.position.set(x, y, z)
  parent?.add(b)
  return b
}

const geoCache = new Map<string, THREE.BufferGeometry>()
/** Geometries are shared between characters (keyed by parameters) and live for the app lifetime. */
function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = geoCache.get(key)
  if (!g) {
    g = make()
    geoCache.set(key, g)
  }
  return g
}
const rbox = (w: number, h: number, d: number, r: number) => cached(`rb${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r))
const cap = (r: number, len: number) => cached(`cap${r}|${len}`, () => new THREE.CapsuleGeometry(r, len, 6, 14))
const sph = (r: number, ws = 20, hs = 14, phiLen = Math.PI * 2, thetaLen = Math.PI) => cached(`sp${r}|${ws}|${hs}|${phiLen}|${thetaLen}`, () => new THREE.SphereGeometry(r, ws, hs, 0, phiLen, 0, thetaLen))
const cyl = (rt: number, rb: number, h: number, open = false) => cached(`cy${rt}|${rb}|${h}|${open}`, () => new THREE.CylinderGeometry(rt, rb, h, 18, 1, open))

export interface BuiltCharacter {
  root: THREE.Group
  bones: Bones
  mats: THREE.Material[]
  /** accessory variants toggled between standing and seated poses */
  standingOnly: THREE.Object3D[]
  seatedOnly: THREE.Object3D[]
  phone: THREE.Object3D
}

export function buildCharacter(look: CharacterLook): BuiltCharacter {
  const std = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra })
  const m = {
    top: std(look.top, 0.82),
    accent: std(look.accent, 0.6),
    bottom: std(look.bottom, 0.86),
    skin: std(look.skin, 0.55),
    shoe: std(look.shoe, 0.45),
    sole: std('#d9d4cc', 0.7),
    hair: std(look.hair, 0.9),
    eye: std('#0c0a09', 0.2),
    lip: std(new THREE.Color(look.skin).multiplyScalar(0.72).getStyle(), 0.6),
    bag: std(look.outfit === 'uniform' ? '#222' : new THREE.Color(look.accent).multiplyScalar(0.55).getStyle(), 0.7),
    metal: std('#9aa3ad', 0.3, { metalness: 0.9 }),
    phone: std('#0d1117', 0.3, { metalness: 0.4 }),
    screen: new THREE.MeshBasicMaterial({ color: '#7fe9c0', toneMapped: false }),
    glow: std('#0b3b2a', 0.5, { emissive: new THREE.Color(look.accent), emissiveIntensity: look.outfit === 'uniform' ? 0.7 : 0, toneMapped: look.outfit !== 'uniform' }),
  }
  const W = look.build

  const b: Bones = {}
  b.Hips = bone('Hips', 0, 0.95, 0)
  b.Spine = bone('Spine', 0, 0.1, 0, b.Hips)
  b.Chest = bone('Chest', 0, 0.2, 0, b.Spine)
  b.Neck = bone('Neck', 0, 0.2, 0, b.Chest)
  b.Head = bone('Head', 0, 0.08, 0, b.Neck)
  for (const [side, s] of [['Left', 1], ['Right', -1]] as const) {
    b[`${side}Arm`] = bone(`${side}Arm`, s * 0.19 * W, 0.17, 0, b.Chest)
    b[`${side}ForeArm`] = bone(`${side}ForeArm`, 0, -0.28, 0, b[`${side}Arm`])
    b[`${side}Hand`] = bone(`${side}Hand`, 0, -0.26, 0, b[`${side}ForeArm`])
    b[`${side}UpLeg`] = bone(`${side}UpLeg`, s * 0.095 * W, -0.04, 0, b.Hips)
    b[`${side}Leg`] = bone(`${side}Leg`, 0, -0.42, 0, b[`${side}UpLeg`])
    b[`${side}Foot`] = bone(`${side}Foot`, 0, -0.42, 0, b[`${side}Leg`])
  }
  // older characters: a gentle upper-back curve baked into the bind pose
  if (look.hunch) {
    b.Chest.rotation.x = look.hunch
    b.Neck.rotation.x = -look.hunch * 0.6
  }

  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.scale.set(sx, sy, sz)
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }

  // ---- torso
  add(b.Hips, rbox(0.32, 0.17, 0.21, 0.075), m.bottom, 0, -0.02, 0, W, 1, W)
  add(b.Hips, rbox(0.33, 0.035, 0.215, 0.012), look.outfit === 'kurta' ? m.top : m.shoe, 0, 0.06, 0, W, 1, W) // belt / waistband
  add(b.Spine, rbox(0.33, 0.25, 0.2, 0.085), m.top, 0, 0.1, 0, W, 1, W)
  add(b.Chest, rbox(0.4, 0.27, 0.225, 0.095), m.top, 0, 0.08, 0, W, 1, W)
  // shoulders
  for (const s of [1, -1]) add(b.Chest, sph(0.07), m.top, s * 0.17 * W, 0.17, 0, 1, 0.85, 1)
  // collar
  const collar = add(b.Chest, cached('collar', () => new THREE.TorusGeometry(0.062, 0.016, 8, 20, Math.PI * 1.3)), look.outfit === 'polo' || look.outfit === 'shirt' || look.outfit === 'uniform' ? m.accent : m.top, 0, 0.215, 0.012)
  collar.rotation.set(Math.PI / 2, 0, Math.PI * 0.85)
  if (look.outfit === 'kurta') {
    // long tunic: flared skirt piece hanging from the waist, plus a placket
    add(b.Spine, cyl(0.17 * W, 0.2 * W, 0.3, true), m.top, 0, -0.14, 0, 1, 1, 1.12 / 1)
    add(b.Chest, rbox(0.035, 0.2, 0.01, 0.004), m.accent, 0, 0.12, 0.114)
  }
  if (look.outfit === 'shirt' || look.outfit === 'uniform') {
    add(b.Chest, rbox(0.012, 0.26, 0.006, 0.002), m.accent, 0.005, 0.06, 0.115) // button placket
    add(b.Chest, rbox(0.07, 0.07, 0.008, 0.004), m.top, 0.09 * W, 0.1, 0.116) // pocket
  }
  if (look.outfit === 'uniform') add(b.Chest, rbox(0.022, 0.28, 0.006, 0.003), m.glow, -0.08 * W, 0.06, 0.116) // reflective stripe
  if (look.outfit === 'jacket') {
    for (const s of [1, -1]) add(b.Chest, rbox(0.1, 0.27, 0.012, 0.005), m.accent, s * 0.1 * W, 0.08, 0.112)
    add(b.Chest, rbox(0.08, 0.26, 0.006, 0.003), m.bottom, 0, 0.08, 0.116)
  }

  // ---- neck & head
  add(b.Neck, cap(0.047, 0.07), m.skin, 0, 0.03, 0)
  add(b.Head, sph(0.1, 28, 20), m.skin, 0, 0.095, 0.005, 0.88, 1.1, 0.98)
  add(b.Head, sph(0.07, 20, 14), m.skin, 0, 0.035, 0.03, 0.95, 0.7, 0.95) // jaw
  add(b.Head, rbox(0.024, 0.045, 0.03, 0.01), m.skin, 0, 0.075, 0.1) // nose
  for (const s of [1, -1]) {
    add(b.Head, sph(0.022, 10, 8), m.skin, s * 0.088, 0.085, 0.0, 0.5, 1, 0.8) // ears
    add(b.Head, sph(0.011, 10, 8), m.eye, s * 0.034, 0.105, 0.088) // eyes
    add(b.Head, rbox(0.035, 0.007, 0.01, 0.003), m.hair, s * 0.035, 0.128, 0.09) // brows
  }
  add(b.Head, rbox(0.04, 0.008, 0.01, 0.003), m.lip, 0, 0.038, 0.085)
  if (look.glasses) {
    for (const s of [1, -1]) {
      const lens = add(b.Head, cached('glass-ring', () => new THREE.TorusGeometry(0.02, 0.003, 6, 18)), m.metal, s * 0.035, 0.105, 0.098)
      lens.rotation.y = 0
    }
    add(b.Head, rbox(0.03, 0.004, 0.004, 0.001), m.metal, 0, 0.108, 0.1)
  }

  // ---- hair
  const hairCap = (scaleY = 1.08, cover = 0.55) =>
    add(b.Head, sph(0.106, 24, 12, Math.PI * 2, Math.PI * cover), m.hair, 0, 0.1, -0.006, 0.92, scaleY, 1.03)
  switch (look.hairStyle) {
    case 'short':
      hairCap()
      break
    case 'grey':
      hairCap(1.0, 0.48)
      break
    case 'long':
      hairCap(1.1, 0.6)
      add(b.Head, rbox(0.19, 0.26, 0.06, 0.03), m.hair, 0, -0.01, -0.07)
      break
    case 'ponytail':
      hairCap(1.1, 0.58)
      add(b.Head, cap(0.03, 0.12), m.hair, 0, 0.04, -0.115).rotation.x = 0.35
      break
    case 'bun':
      hairCap(1.1, 0.58)
      add(b.Head, sph(0.045), m.hair, 0, 0.15, -0.09)
      break
    case 'cap': {
      add(b.Head, sph(0.11, 24, 12, Math.PI * 2, Math.PI * 0.5), m.accent, 0, 0.11, -0.005, 0.95, 0.9, 1.02)
      const brim = add(b.Head, rbox(0.15, 0.012, 0.1, 0.005), m.accent, 0, 0.12, 0.1)
      brim.rotation.x = -0.12
      break
    }
  }

  // ---- limbs
  const shortSleeve = look.outfit === 'polo'
  for (const side of ['Left', 'Right']) {
    add(b[`${side}Arm`], cap(0.05 * W, 0.18), m.top, 0, -0.14, 0)
    if (shortSleeve) add(b[`${side}Arm`], cap(0.043, 0.1), m.skin, 0, -0.2, 0)
    add(b[`${side}ForeArm`], cap(0.042 * W, 0.17), shortSleeve ? m.skin : m.top, 0, -0.13, 0)
    add(b[`${side}ForeArm`], cyl(0.04, 0.04, 0.025), shortSleeve ? m.skin : m.accent, 0, -0.235, 0) // cuff
    // hand: palm + finger block + thumb
    add(b[`${side}Hand`], rbox(0.065, 0.075, 0.032, 0.014), m.skin, 0, -0.04, 0)
    add(b[`${side}Hand`], rbox(0.06, 0.06, 0.028, 0.012), m.skin, 0, -0.1, 0.006).rotation.x = -0.25
    add(b[`${side}Hand`], cap(0.012, 0.03), m.skin, (side === 'Left' ? -1 : 1) * -0.034, -0.045, 0.018).rotation.z = 0.6
    add(b[`${side}UpLeg`], cap(0.074 * W, 0.28), m.bottom, 0, -0.21, 0)
    add(b[`${side}Leg`], cap(0.057 * W, 0.3), m.bottom, 0, -0.21, 0)
    add(b[`${side}Foot`], rbox(0.1, 0.06, 0.25, 0.028), m.shoe, 0, -0.025, 0.05)
    add(b[`${side}Foot`], rbox(0.104, 0.018, 0.255, 0.008), m.sole, 0, -0.058, 0.05)
  }

  // ---- accessories
  const standingOnly: THREE.Object3D[] = []
  const seatedOnly: THREE.Object3D[] = []
  switch (look.accessory) {
    case 'backpack':
      add(b.Chest, rbox(0.3 * W, 0.36, 0.14, 0.04), m.bag, 0, 0.02, -0.18)
      for (const s of [1, -1]) add(b.Chest, rbox(0.035, 0.3, 0.02, 0.008), m.bag, s * 0.11 * W, 0.08, 0.115)
      break
    case 'laptopBag': {
      const strap = add(b.Chest, rbox(0.04, 0.5, 0.012, 0.005), m.bag, 0, 0.05, 0.118)
      strap.rotation.z = 0.75
      add(b.Hips, rbox(0.06, 0.26, 0.34, 0.02), m.bag, -0.2 * W, -0.05, 0)
      break
    }
    case 'tote':
      add(b.Chest, rbox(0.035, 0.24, 0.012, 0.005), m.bag, 0.17 * W, 0.12, 0.06)
      add(b.Chest, rbox(0.07, 0.24, 0.26, 0.02), m.bag, 0.22 * W, -0.15, 0.02)
      break
    case 'shopping': {
      for (const side of ['Left', 'Right']) {
        const bag = add(b[`${side}Hand`], rbox(0.08, 0.26, 0.22, 0.01), side === 'Left' ? m.accent : m.bag, 0, -0.24, 0)
        standingOnly.push(bag)
      }
      const lap = add(b.Hips, rbox(0.26, 0.2, 0.09, 0.012), m.accent, 0, 0.12, 0.27)
      seatedOnly.push(lap)
      break
    }
    case 'cane': {
      const cane = add(b.RightHand, cyl(0.011, 0.011, 0.86), m.bag, 0, -0.44, 0.02)
      standingOnly.push(cane)
      const caneSeated = add(b.Hips, cyl(0.011, 0.011, 0.86), m.bag, -0.24, -0.12, 0.3)
      caneSeated.rotation.x = 0.1
      seatedOnly.push(caneSeated)
      break
    }
  }
  seatedOnly.forEach((o) => (o.visible = false))

  // phone (payment), shown on demand
  const phone = new THREE.Group()
  add(phone, rbox(0.075, 0.15, 0.01, 0.006), m.phone, 0, 0, 0)
  add(phone, cached('phone-screen', () => new THREE.PlaneGeometry(0.064, 0.13)), m.screen, 0, 0, 0.006)
  phone.position.set(0, -0.11, 0.035)
  phone.rotation.x = -Math.PI / 2 + 0.3
  phone.visible = false
  b.RightHand.add(phone)

  const root = new THREE.Group()
  root.name = `character_${look.id}`
  const scaled = new THREE.Group()
  scaled.scale.setScalar(look.height)
  scaled.add(b.Hips)
  root.add(scaled)
  return { root, bones: b, mats: Object.values(m), standingOnly, seatedOnly, phone }
}

// ---------------------------------------------------------------- clips (shared by every character)
const q = (x: number, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)).toArray()
type E = [number, number?, number?]
function rotTrack(boneName: string, times: number[], eulers: E[]) {
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, eulers.flatMap(([x, y, z]) => q(x, y ?? 0, z ?? 0)))
}
/** Additive clip measured against the bind pose (identity rotations), not against its own first frame. */
function additive(name: string, tracks: THREE.QuaternionKeyframeTrack[]) {
  const clip = new THREE.AnimationClip(name, 1, tracks)
  const ref = new THREE.AnimationClip(`${name}_ref`, 1, tracks.map((t) => rotTrack(t.name.split('.')[0], [0], [[0]])))
  return THREE.AnimationUtils.makeClipAdditive(clip, 0, ref)
}

export const SEATED = { Hips: [0, 0.5, -0.04] as const, UpLeg: -1.35, Leg: 1.5, Foot: -0.1 }

function createClips() {
  const T = [0, 0.25, 0.5, 0.75, 1]
  const walk = new THREE.AnimationClip('Walk', 1, [
    new THREE.VectorKeyframeTrack('Hips.position', T, [0, 0.93, 0, 0, 0.96, 0, 0, 0.93, 0, 0, 0.96, 0, 0, 0.93, 0]),
    rotTrack('LeftUpLeg', T, [[-0.42], [0], [0.36], [-0.1], [-0.42]]),
    rotTrack('RightUpLeg', T, [[0.36], [-0.1], [-0.42], [0], [0.36]]),
    rotTrack('LeftLeg', T, [[0.06], [0.25], [0.15], [0.95], [0.06]]),
    rotTrack('RightLeg', T, [[0.15], [0.95], [0.06], [0.25], [0.15]]),
    rotTrack('LeftFoot', T, [[0.1], [-0.1], [-0.2], [0.25], [0.1]]),
    rotTrack('RightFoot', T, [[-0.2], [0.25], [0.1], [-0.1], [-0.2]]),
    rotTrack('LeftArm', T, [[0.32, 0, 0.08], [0, 0, 0.08], [-0.32, 0, 0.08], [0, 0, 0.08], [0.32, 0, 0.08]]),
    rotTrack('RightArm', T, [[-0.32, 0, -0.08], [0, 0, -0.08], [0.32, 0, -0.08], [0, 0, -0.08], [-0.32, 0, -0.08]]),
    rotTrack('LeftForeArm', T, [[-0.2], [-0.3], [-0.45], [-0.3], [-0.2]]),
    rotTrack('RightForeArm', T, [[-0.45], [-0.3], [-0.2], [-0.3], [-0.45]]),
    rotTrack('Spine', T, [[0.04, 0.06], [0.04, 0], [0.04, -0.06], [0.04, 0], [0.04, 0.06]]),
  ])

  const S = [0, 0.5, 1]
  const sit = new THREE.AnimationClip('SitDown', 1, [
    new THREE.VectorKeyframeTrack('Hips.position', S, [0, 0.95, 0, 0, 0.76, -0.02, ...SEATED.Hips]),
    rotTrack('LeftUpLeg', S, [[0], [-0.75], [SEATED.UpLeg, 0, 0.05]]),
    rotTrack('RightUpLeg', S, [[0], [-0.75], [SEATED.UpLeg, 0, -0.05]]),
    rotTrack('LeftLeg', S, [[0], [0.95], [SEATED.Leg]]),
    rotTrack('RightLeg', S, [[0], [0.95], [SEATED.Leg]]),
    rotTrack('LeftFoot', S, [[0], [-0.15], [SEATED.Foot]]),
    rotTrack('RightFoot', S, [[0], [-0.15], [SEATED.Foot]]),
    rotTrack('Spine', S, [[0], [0.35], [0.0]]),
    rotTrack('LeftArm', S, [[0, 0, 0.08], [-0.3, 0, 0.15], [-0.35, 0, 0.1]]),
    rotTrack('RightArm', S, [[0, 0, -0.08], [-0.3, 0, -0.15], [-0.35, 0, -0.1]]),
    rotTrack('LeftForeArm', S, [[-0.2], [-0.5], [-0.9]]),
    rotTrack('RightForeArm', S, [[-0.2], [-0.5], [-0.9]]),
  ])

  // seated + hands on the handlebar grips (solved for grips at ±0.32, 1.04, 0.48 in vehicle space)
  const G = [0, 1]
  const hold = (v: E): E[] => [v, v]
  const grip = new THREE.AnimationClip('GripHandles', 1, [
    new THREE.VectorKeyframeTrack('Hips.position', G, [...SEATED.Hips, ...SEATED.Hips]),
    rotTrack('LeftUpLeg', G, hold([SEATED.UpLeg, 0, 0.06])),
    rotTrack('RightUpLeg', G, hold([SEATED.UpLeg, 0, -0.06])),
    rotTrack('LeftLeg', G, hold([SEATED.Leg])),
    rotTrack('RightLeg', G, hold([SEATED.Leg])),
    rotTrack('LeftFoot', G, hold([SEATED.Foot])),
    rotTrack('RightFoot', G, hold([SEATED.Foot])),
    rotTrack('Spine', G, [[0.06], [0.1]]),
    rotTrack('Head', G, [[0], [-0.08]]),
    rotTrack('LeftArm', G, [[-0.1, 0, 0.12], [-0.15, 0, 0.26]]),
    rotTrack('RightArm', G, [[-0.1, 0, -0.12], [-0.15, 0, -0.26]]),
    rotTrack('LeftForeArm', G, [[-0.6], [-1.1, 0, -0.12]]),
    rotTrack('RightForeArm', G, [[-0.6], [-1.1, 0, 0.12]]),
    rotTrack('LeftHand', G, [[0], [0.25, 0, -0.1]]),
    rotTrack('RightHand', G, [[0], [0.25, 0, 0.1]]),
  ])

  // relaxed standing pose (instead of the rigid bind pose)
  const stand = new THREE.AnimationClip('Stand', 1, [
    new THREE.VectorKeyframeTrack('Hips.position', [0], [0, 0.945, 0]),
    rotTrack('LeftArm', [0], [[0.05, 0, 0.1]]),
    rotTrack('RightArm', [0], [[0.05, 0, -0.1]]),
    rotTrack('LeftForeArm', [0], [[-0.18]]),
    rotTrack('RightForeArm', [0], [[-0.18]]),
    rotTrack('LeftUpLeg', [0], [[0, 0, 0.03]]),
    rotTrack('RightUpLeg', [0], [[0, 0, -0.03]]),
  ])

  const duck = additive('Duck', [rotTrack('Spine', G, [[0], [0.55]]), rotTrack('Chest', G, [[0], [0.2]]), rotTrack('Neck', G, [[0], [0.35]])])
  // raise the right hand to request a ride, with a small wave (clip time is driven by the clock)
  const hail = additive('Hail', [
    rotTrack('RightArm', S, [[-2.5, 0, -0.35], [-2.6, 0, -0.2], [-2.5, 0, -0.35]]),
    rotTrack('RightForeArm', S, [[-0.35], [-0.15], [-0.35]]),
    rotTrack('RightHand', S, [[0, 0, 0.35], [0, 0, -0.35], [0, 0, 0.35]]),
    rotTrack('Head', S, [[-0.05, -0.1], [-0.05, -0.1], [-0.05, -0.1]]),
  ])
  // head turn towards the left (+X) side
  const lookLeft = additive('LookLeft', [rotTrack('Head', G, [[0], [0.05, 0.85]]), rotTrack('Neck', G, [[0], [0, 0.4]]), rotTrack('Chest', G, [[0], [0, 0.18]])])
  // subtle seated sway (looped by the clock while the vehicle is moving)
  const SW = [0, 0.25, 0.5, 0.75, 1]
  const sway = additive('Sway', [
    rotTrack('Spine', SW, [[0, 0, 0.03], [0.02, 0, 0], [0, 0, -0.03], [0.02, 0, 0], [0, 0, 0.03]]),
    rotTrack('Head', SW, [[0, 0.06], [0.03, 0.12], [0, -0.04], [0.02, -0.1], [0, 0.06]]),
  ])
  // look at a phone held in the right hand
  const phone = additive('Phone', [
    rotTrack('RightArm', G, [[0], [-0.55, 0, 0.15]]),
    rotTrack('RightForeArm', G, [[0], [-1.25, 0.2, 0]]),
    rotTrack('Head', G, [[0], [0.3, -0.05]]),
  ])
  return { walk, sit, grip, stand, duck, hail, lookLeft, sway, phone }
}

let clipsCache: ReturnType<typeof createClips> | null = null
export const characterClips = () => (clipsCache ??= createClips())
