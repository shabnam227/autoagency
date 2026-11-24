/**
 * Procedural NOVA E3 electric auto-rickshaw.
 *
 * Built entirely from Three.js geometry as a stand-in until a production Blender GLB is supplied.
 * It is a stylised, physically-shaded model — not a photorealistic production asset.
 *
 * Coordinate system (matches the GLB contract in README):
 *   +Z forward, +Y up, +X = vehicle left. Units: metres. Origin: ground, centred under the vehicle.
 *   One front wheel at (0, 0.25, 1.05); rear wheels at (±0.62, 0.25, -0.95).
 * Every component is a named group whose transform in the assembled state is identity
 * (wheels: positioned at hub with the pivot on the axle), so exploded offsets are simple translations.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { VehicleMaterials } from './materials'

export const WHEEL_RADIUS = 0.25
export const HUBS = {
  wheel_front: new THREE.Vector3(0, 0.25, 1.05),
  wheel_rear_left: new THREE.Vector3(0.62, 0.25, -0.95),
  wheel_rear_right: new THREE.Vector3(-0.62, 0.25, -0.95),
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, name?: string) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = true
  m.receiveShadow = true
  if (name) m.name = name
  return m
}

function box(w: number, h: number, d: number, mat: THREE.Material, pos: THREE.Vector3, r = 0) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d)
  const m = mesh(g, mat)
  m.position.copy(pos)
  return m
}

/** Extrude a profile drawn in (z, y) across the X axis, centred on x = 0. */
function profileX(shape: THREE.Shape, width: number, bevel = 0.02, curveSegments = 24) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments,
  })
  g.translate(0, 0, -width / 2)
  g.rotateY(-Math.PI / 2)
  return g
}

function tube(points: THREE.Vector3[], radius: number, mat: THREE.Material, segs = 32) {
  const curve = new THREE.CatmullRomCurve3(points)
  return mesh(new THREE.TubeGeometry(curve, segs, radius, 10, false), mat)
}

function rod(a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material) {
  const len = a.distanceTo(b)
  const g = new THREE.CylinderGeometry(radius, radius, len, 14)
  const m = mesh(g, mat)
  m.position.copy(a).add(b).multiplyScalar(0.5)
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return m
}

function spring(a: THREE.Vector3, b: THREE.Vector3, radius: number, turns: number, mat: THREE.Material) {
  const len = a.distanceTo(b)
  const pts: THREE.Vector3[] = []
  const steps = turns * 16
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const ang = t * turns * Math.PI * 2
    pts.push(V(Math.cos(ang) * radius, t * len, Math.sin(ang) * radius))
  }
  const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps * 2, 0.008, 6, false), mat)
  const g = new THREE.Group()
  g.add(m)
  g.position.copy(a)
  g.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return g
}

function addEdges(target: THREE.Mesh, mat: THREE.LineBasicMaterial, threshold = 28) {
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(target.geometry, threshold), mat)
  e.position.copy(target.position)
  e.rotation.copy(target.rotation)
  e.scale.copy(target.scale)
  e.renderOrder = 5
  target.parent?.add(e)
}

function part(name: string) {
  const g = new THREE.Group()
  g.name = name
  return g
}

// ---------------------------------------------------------------- wheels
function buildWheel(m: VehicleMaterials, name: keyof typeof HUBS, outward: number) {
  const g = part(name)
  g.position.copy(HUBS[name])
  const spin = new THREE.Group()
  spin.name = `${name}_spin`
  g.add(spin)

  // lathed tyre: flat tread with two circumferential grooves, rounded shoulders, bulging sidewalls
  const prof: [number, number][] = [
    [0.132, -0.056], [0.165, -0.064], [0.205, -0.067], [0.232, -0.062], [0.245, -0.054], [0.25, -0.044],
    [0.25, -0.024], [0.243, -0.021], [0.243, -0.013], [0.25, -0.01], [0.25, 0.01], [0.243, 0.013], [0.243, 0.021], [0.25, 0.024],
    [0.25, 0.044], [0.245, 0.054], [0.232, 0.062], [0.205, 0.067], [0.165, 0.064], [0.132, 0.056],
  ]
  const tire = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 72)
  tire.rotateZ(-Math.PI / 2)
  spin.add(mesh(tire, m.tyre))
  const lip = new THREE.TorusGeometry(0.133, 0.006, 8, 48)
  lip.rotateY(Math.PI / 2)
  for (const f of outward === 0 ? [1, -1] : [outward]) {
    const l = mesh(lip, m.chrome)
    l.position.x = f * 0.05
    spin.add(l)
  }
  const rim = new THREE.CylinderGeometry(0.132, 0.132, 0.1, 40, 1, true)
  rim.rotateZ(Math.PI / 2)
  spin.add(mesh(rim, m.alloy))
  const dish = new THREE.CylinderGeometry(0.128, 0.128, 0.012, 40)
  dish.rotateZ(Math.PI / 2)
  const inner = mesh(dish, m.graphite)
  inner.position.x = -outward * 0.03
  spin.add(inner)

  const faces = outward === 0 ? [1, -1] : [outward]
  for (const f of faces) {
    // five split spokes + lug nuts
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      for (const o of [-0.09, 0.09]) {
        const spoke = box(0.016, 0.014, 0.1, m.alloy, V(f * 0.046, Math.cos(a + o) * 0.078, Math.sin(a + o) * 0.078), 0.004)
        spoke.rotation.x = -(a + o)
        spin.add(spoke)
      }
      const nut = new THREE.CylinderGeometry(0.007, 0.007, 0.012, 6)
      nut.rotateZ(Math.PI / 2)
      const n = mesh(nut, m.chrome)
      n.position.set(f * 0.068, Math.cos(a + 0.6) * 0.026, Math.sin(a + 0.6) * 0.026)
      spin.add(n)
    }
    const cap = new THREE.CylinderGeometry(0.036, 0.04, 0.03, 24)
    cap.rotateZ(Math.PI / 2)
    const capM = mesh(cap, m.chrome)
    capM.position.x = f * 0.055
    spin.add(capM)
    const ring = new THREE.TorusGeometry(0.052, 0.004, 8, 40)
    ring.rotateY(Math.PI / 2)
    const ringM = mesh(ring, m.ledAccent)
    ringM.position.x = f * 0.053
    spin.add(ringM)
  }
  const disc = new THREE.CylinderGeometry(0.1, 0.1, 0.008, 32)
  disc.rotateZ(Math.PI / 2)
  const discM = mesh(disc, m.chrome)
  discM.position.x = outward === 0 ? 0.035 : -outward * 0.045
  g.add(discM) // brake disc does not need to spin visually for readability
  return { group: g, spin }
}

// ---------------------------------------------------------------- body
function buildCowl() {
  const s = new THREE.Shape()
  s.moveTo(0.64, 0.56)
  s.lineTo(1.2, 0.58)
  s.quadraticCurveTo(1.42, 0.6, 1.43, 0.8)
  s.lineTo(1.37, 1.0)
  s.quadraticCurveTo(1.33, 1.13, 1.08, 1.14)
  s.lineTo(0.72, 1.12)
  s.quadraticCurveTo(0.64, 1.1, 0.64, 1.02)
  s.closePath()
  const g = profileX(s, 0.9, 0.06, 28)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    const y = pos.getY(i)
    let z = pos.getZ(i)
    const t = THREE.MathUtils.clamp((y - 0.56) / 0.58, 0, 1)
    x *= THREE.MathUtils.lerp(0.68, 1, t)
    const front = THREE.MathUtils.smoothstep(z, 0.7, 1.3)
    z -= 0.11 * (x / 0.55) ** 2 * front
    pos.setXYZ(i, x, y, z)
  }
  pos.needsUpdate = true
  g.computeBoundingSphere()
  return g
}

function buildSideShape() {
  const s = new THREE.Shape()
  const cz = HUBS.wheel_rear_left.z
  const cy = HUBS.wheel_rear_left.y
  const r = 0.36
  const dy = 0.42 - cy
  const dx = Math.sqrt(r * r - dy * dy)
  s.moveTo(-1.46, 0.42)
  s.lineTo(cz - dx, 0.42)
  s.absarc(cz, cy, r, Math.atan2(dy, -dx), Math.atan2(dy, dx), true)
  s.lineTo(0.62, 0.42)
  s.lineTo(0.62, 0.52)
  s.lineTo(-0.36, 0.52)
  s.quadraticCurveTo(-0.5, 0.52, -0.52, 0.72)
  s.lineTo(-0.55, 0.98)
  s.quadraticCurveTo(-0.57, 1.02, -0.65, 1.02)
  s.lineTo(-1.4, 1.03)
  s.quadraticCurveTo(-1.46, 1.03, -1.46, 0.97)
  s.closePath()
  return s
}

export interface BuiltAuto {
  root: THREE.Group
  sprung: THREE.Group
  parts: Record<string, THREE.Object3D>
  spins: Record<string, THREE.Object3D>
  rotor: THREE.Object3D
  steer: THREE.Object3D
  dashScreen: THREE.Mesh
  cells: THREE.InstancedMesh
  headAnchors: { pos: THREE.Vector3; dir: THREE.Vector3 }[]
  /** world-space-ish (vehicle space) anchor points used by effects */
  anchors: Record<string, THREE.Vector3>
}

export function buildProceduralAuto(m: VehicleMaterials): BuiltAuto {
  const root = new THREE.Group()
  root.name = 'nova_e3'
  const sprung = new THREE.Group()
  sprung.name = 'sprung'
  root.add(sprung)
  const parts: Record<string, THREE.Object3D> = {}
  const add = (g: THREE.Group, parent: THREE.Object3D = sprung) => {
    parent.add(g)
    parts[g.name] = g
    g.userData.base = g.position.clone()
    return g
  }

  // ---------------- chassis
  const chassis = part('chassis')
  chassis.add(box(1.22, 0.05, 2.12, m.graphite, V(0, 0.4, -0.38), 0.015))
  chassis.add(box(1.16, 0.012, 2.02, m.rubber, V(0, 0.43, -0.4)))
  chassis.add(box(0.6, 0.05, 0.56, m.graphite, V(0, 0.42, 0.88), 0.015))
  for (const x of [-0.48, 0.48]) chassis.add(box(0.06, 0.08, 2.5, m.graphite, V(x, 0.34, -0.3)))
  for (const z of [-1.3, -0.6, 0.2]) chassis.add(box(1.0, 0.05, 0.05, m.graphite, V(0, 0.34, z)))
  chassis.add(rod(V(-0.56, 0.25, -0.95), V(0.56, 0.25, -0.95), 0.035, m.graphite))
  for (const x of [-0.625, 0.625]) chassis.add(box(0.03, 0.012, 1.1, m.chrome, V(x, 0.432, 0.06)))
  add(chassis)

  // ---------------- battery pack (under passenger bench)
  const battery = part('battery_pack')
  const casing = box(1.0, 0.26, 0.48, m.battery, V(0, 0.58, -0.76), 0.02)
  casing.name = 'battery_casing'
  battery.add(casing)
  const cellGeo = new THREE.CylinderGeometry(0.021, 0.021, 0.2, 12)
  const cols = 18
  const rows = 8
  const cells = new THREE.InstancedMesh(cellGeo, m.cell, cols * rows)
  cells.name = 'battery_cells'
  const d = new THREE.Object3D()
  let k = 0
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      d.position.set(-0.44 + i * 0.052, 0.58, -0.96 + j * 0.054 + (i % 2) * 0.012)
      d.updateMatrix()
      cells.setMatrixAt(k++, d.matrix)
    }
  cells.visible = false
  battery.add(cells)
  for (let i = 0; i < 6; i++) battery.add(box(0.012, 0.006, 0.42, m.copper, V(-0.4 + i * 0.16, 0.69, -0.76)))
  const bms = box(0.2, 0.012, 0.14, m.pcb, V(-0.33, 0.7, -0.58))
  bms.name = 'bms'
  battery.add(bms)
  add(battery)

  // ---------------- motor + controller + HV cables
  const motor = part('motor')
  const mBody = new THREE.CylinderGeometry(0.13, 0.13, 0.24, 36)
  mBody.rotateZ(Math.PI / 2)
  const motorMesh = mesh(mBody, m.graphite)
  motorMesh.position.set(0.18, 0.27, -0.95)
  motor.add(motorMesh)
  for (let i = 0; i < 7; i++) {
    const fin = new THREE.TorusGeometry(0.132, 0.008, 6, 36)
    fin.rotateY(Math.PI / 2)
    const f = mesh(fin, m.alloy)
    f.position.set(0.08 + i * 0.033, 0.27, -0.95)
    motor.add(f)
  }
  const rotor = new THREE.Group()
  rotor.name = 'motor_rotor'
  rotor.position.set(0.305, 0.27, -0.95)
  const rotorDisc = new THREE.CylinderGeometry(0.1, 0.1, 0.012, 32)
  rotorDisc.rotateZ(Math.PI / 2)
  rotor.add(mesh(rotorDisc, m.copper))
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const sp = box(0.016, 0.018, 0.08, m.chrome, V(0.008, Math.cos(a) * 0.05, Math.sin(a) * 0.05))
    sp.rotation.x = -a
    rotor.add(sp)
  }
  motor.add(rotor)
  const controller = box(0.34, 0.08, 0.24, m.alloy, V(0, 0.32, -0.15), 0.012)
  controller.name = 'motor_controller'
  motor.add(controller)
  for (let i = 0; i < 6; i++) motor.add(box(0.3, 0.012, 0.006, m.graphite, V(0, 0.365, -0.24 + i * 0.035)))
  motor.add(tube([V(-0.2, 0.5, -0.52), V(-0.15, 0.4, -0.35), V(-0.1, 0.33, -0.27)], 0.014, m.hv, 20))
  motor.add(tube([V(0.08, 0.32, -0.27), V(0.15, 0.3, -0.6), V(0.18, 0.36, -0.85)], 0.014, m.hv, 20))
  add(motor)

  // ---------------- front suspension (fork, springs, mudguard)
  const susF = part('suspension_front')
  for (const x of [-0.085, 0.085]) {
    susF.add(rod(V(x, 0.25, 1.05), V(x, 0.52, 1.0), 0.018, m.chrome))
    susF.add(rod(V(x, 0.52, 1.0), V(x, 0.8, 0.95), 0.024, m.graphite))
    susF.add(spring(V(x, 0.55, 0.995), V(x, 0.78, 0.955), 0.034, 7, m.ledAccent))
  }
  susF.add(rod(V(-0.1, 0.8, 0.95), V(0.1, 0.8, 0.95), 0.03, m.graphite))
  susF.add(rod(V(-0.11, 0.25, 1.05), V(0.11, 0.25, 1.05), 0.016, m.chrome))
  const guard = new THREE.Shape()
  const fc = HUBS.wheel_front
  const a0 = THREE.MathUtils.degToRad(5)
  const a1 = THREE.MathUtils.degToRad(150)
  guard.absarc(fc.z, fc.y, 0.315, a0, a1, false)
  guard.absarc(fc.z, fc.y, 0.29, a1, a0, true)
  const guardM = mesh(profileX(guard, 0.15, 0.008, 32), m.paint)
  susF.add(guardM)
  add(susF, root)

  // ---------------- rear suspension
  const susR = part('suspension_rear')
  for (const s of [-1, 1]) {
    susR.add(rod(V(s * 0.5, 0.25, -1.0), V(s * 0.52, 0.62, -1.18), 0.016, m.chrome))
    susR.add(rod(V(s * 0.5, 0.25, -1.0), V(s * 0.51, 0.42, -1.08), 0.026, m.graphite))
    susR.add(spring(V(s * 0.505, 0.36, -1.06), V(s * 0.52, 0.6, -1.17), 0.04, 6, m.ledAccent))
    susR.add(box(0.05, 0.05, 0.6, m.graphite, V(s * 0.42, 0.28, -0.7)))
  }
  add(susR, root)

  // ---------------- wheels
  const spins: Record<string, THREE.Object3D> = {}
  ;(['wheel_front', 'wheel_rear_left', 'wheel_rear_right'] as const).forEach((n) => {
    const out = n === 'wheel_front' ? 0 : n === 'wheel_rear_left' ? 1 : -1
    const w = buildWheel(m, n, out)
    spins[n] = w.spin
    add(w.group, root)
  })

  // ---------------- front body (cowl)
  const bodyFront = part('body_front')
  const cowl = mesh(buildCowl(), m.paint, 'cowl')
  bodyFront.add(cowl)
  addEdges(cowl, m.edge)
  cowl.updateMatrixWorld(true)
  const ray = new THREE.Raycaster()
  const surface = (x: number, y: number) => {
    ray.set(V(x, y, 3), V(0, 0, -1))
    const hit = ray.intersectObject(cowl, false)[0]
    if (!hit) return { pos: V(x, y, 1.4), n: V(0, 0, 1) }
    return { pos: hit.point.clone(), n: hit.face ? hit.face.normal.clone() : V(0, 0, 1) }
  }
  const drl: THREE.Vector3[] = []
  for (let i = 0; i <= 12; i++) {
    const x = -0.36 + (i / 12) * 0.72
    const sp = surface(x, 0.86 - Math.abs(x) * 0.12)
    drl.push(sp.pos.add(sp.n.multiplyScalar(0.006)))
  }
  bodyFront.add(tube(drl, 0.009, m.ledAccent, 40))
  const badge = surface(0, 0.72)
  const badgeM = box(0.14, 0.03, 0.012, m.chrome, badge.pos.clone().add(badge.n.clone().multiplyScalar(0.006)), 0.004)
  badgeM.lookAt(badgeM.position.clone().add(badge.n))
  bodyFront.add(badgeM)
  add(bodyFront)

  // ---------------- headlights
  const headAnchors: BuiltAuto['headAnchors'] = []
  ;(['headlight_left', 'headlight_right'] as const).forEach((n, i) => {
    const x = i === 0 ? 0.23 : -0.23
    const sp = surface(x, 0.99)
    const g = part(n)
    const holder = new THREE.Group()
    holder.position.copy(sp.pos)
    holder.lookAt(sp.pos.clone().add(sp.n))
    // slim horizontal LED unit: dark housing, chrome reflector, a row of three LED projector cells,
    // a DRL strip along the top edge and a clear cover (reads as a lamp, not a round 'eye')
    const o = i === 0 ? 1 : -1 // towards the vehicle side
    holder.add(box(0.23, 0.075, 0.05, m.plastic, V(0, 0, -0.004), 0.018))
    holder.add(box(0.215, 0.062, 0.008, m.graphite, V(0, 0, 0.02), 0.014))
    for (let k = 0; k < 3; k++) {
      const cx = (k - 1) * 0.055 - o * 0.012
      holder.add(box(0.044, 0.03, 0.01, m.chrome, V(cx, -0.004, 0.024), 0.006))
      holder.add(box(0.034, 0.02, 0.008, m.led, V(cx, -0.004, 0.03), 0.005))
    }
    holder.add(box(0.2, 0.008, 0.008, m.ledAccent, V(0, 0.026, 0.03), 0.003))
    const cover = mesh(new RoundedBoxGeometry(0.235, 0.08, 0.01, 3, 0.02), m.glass)
    cover.position.z = 0.036
    cover.castShadow = false
    holder.add(cover)
    // turn indicator below the headlight
    holder.add(box(0.06, 0.02, 0.012, i === 0 ? m.indL : m.indR, V(o * 0.085, -0.058, 0.02), 0.006))
    g.add(holder)
    headAnchors.push({ pos: sp.pos.clone(), dir: V(0, -0.08, 1).normalize() })
    add(g)
  })

  // ---------------- side panels
  ;(['body_left', 'body_right'] as const).forEach((n, i) => {
    const s = i === 0 ? 1 : -1
    const g = part(n)
    const geo = profileX(buildSideShape(), 0.03, 0.012, 32)
    const panel = mesh(geo, m.paint)
    panel.position.x = s * 0.635
    g.add(panel)
    addEdges(panel, m.edge)
    g.add(box(0.008, 0.014, 0.86, m.ledAccent, V(s * 0.655, 0.64, -0.98)))
    g.add(box(0.012, 0.06, 0.36, m.graphite, V(s * 0.655, 0.47, 0.42), 0.005))
    add(g)
  })

  // ---------------- rear body
  const bodyRear = part('body_rear')
  const rearPanel = box(1.32, 0.6, 0.06, m.paint, V(0, 0.72, -1.48), 0.02)
  bodyRear.add(rearPanel)
  addEdges(rearPanel, m.edge)
  bodyRear.add(box(1.3, 0.08, 0.1, m.graphite, V(0, 0.45, -1.5), 0.02))
  bodyRear.add(box(0.34, 0.12, 0.012, m.plastic, V(0, 0.62, -1.515)))
  bodyRear.add(box(0.3, 0.09, 0.006, m.alloy, V(0, 0.62, -1.522)))
  add(bodyRear)

  // ---------------- taillights
  const tails = part('taillights')
  for (const x of [-0.56, 0.56]) tails.add(box(0.06, 0.3, 0.02, m.tail, V(x, 0.78, -1.515), 0.008))
  tails.add(box(0.96, 0.02, 0.015, m.tail, V(0, 0.98, -1.515)))
  tails.add(box(0.07, 0.045, 0.016, m.indL, V(0.6, 0.98, -1.516), 0.006))
  tails.add(box(0.07, 0.045, 0.016, m.indR, V(-0.6, 0.98, -1.516), 0.006))
  add(tails)

  // ---------------- roof canopy, pillars, rear canopy
  const roof = part('roof')
  const arch = new THREE.Shape()
  arch.moveTo(-0.72, 0)
  arch.quadraticCurveTo(0, 0.34, 0.72, 0)
  arch.lineTo(0.7, -0.035)
  arch.quadraticCurveTo(0, 0.3, -0.7, -0.035)
  arch.closePath()
  const canopyGeo = new THREE.ExtrudeGeometry(arch, { depth: 2.42, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 })
  canopyGeo.translate(0, 1.64, -1.5)
  const canopy = mesh(canopyGeo, m.roof)
  roof.add(canopy)
  addEdges(canopy, m.edge)
  const rearCanopy = box(1.36, 0.64, 0.04, m.roof, V(0, 1.33, -1.475), 0.012)
  roof.add(rearCanopy)
  const rearWin = mesh(new THREE.PlaneGeometry(0.82, 0.26), m.glass)
  rearWin.position.set(0, 1.4, -1.5)
  rearWin.rotation.y = Math.PI
  roof.add(rearWin)
  for (const s of [-1, 1]) {
    roof.add(tube([V(s * 0.52, 1.1, 0.96), V(s * 0.6, 1.38, 0.91), V(s * 0.665, 1.64, 0.86)], 0.022, m.roof, 16))
    roof.add(rod(V(s * 0.66, 1.0, -0.5), V(s * 0.68, 1.64, -0.5), 0.018, m.chrome))
    roof.add(box(0.05, 0.64, 0.06, m.roof, V(s * 0.665, 1.33, -1.45)))
    roof.add(rod(V(s * 0.6, 1.55, -1.38), V(s * 0.6, 1.55, -0.6), 0.012, m.chrome))
  }
  const frontStrip: THREE.Vector3[] = []
  for (let i = 0; i <= 16; i++) {
    const x = -0.68 + (i / 16) * 1.36
    const y = 1.64 + 0.17 * (1 - (x / 0.72) ** 2) + 0.012
    frontStrip.push(V(x, y, 0.945))
  }
  roof.add(tube(frontStrip, 0.008, m.ledAccent, 48))
  // drip rails along the canopy edges and passenger grab handles
  for (const s of [-1, 1]) {
    roof.add(rod(V(s * 0.735, 1.635, -1.5), V(s * 0.735, 1.635, 0.92), 0.012, m.graphite))
    roof.add(tube([V(s * 0.6, 1.62, -0.95), V(s * 0.58, 1.54, -0.85), V(s * 0.58, 1.54, -0.65), V(s * 0.6, 1.62, -0.55)], 0.011, m.plastic, 16))
  }
  const cabinStrip = box(0.6, 0.012, 0.05, m.cabin, V(0, 1.78, -0.35))
  cabinStrip.name = 'cabin_light'
  roof.add(cabinStrip)
  add(roof)

  // ---------------- windshield
  const wind = part('windshield')
  const wGeo = new THREE.PlaneGeometry(1.08, 0.56, 24, 6)
  const wp = wGeo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < wp.count; i++) wp.setZ(i, -0.07 * (wp.getX(i) / 0.54) ** 2)
  wGeo.computeVertexNormals()
  const glass = mesh(wGeo, m.glass)
  glass.castShadow = false
  glass.position.set(0, 1.385, 0.905)
  glass.rotation.x = -0.215
  glass.renderOrder = 2
  wind.add(glass)
  wind.add(box(1.1, 0.025, 0.03, m.rubber, V(0, 1.115, 0.97)))
  wind.add(box(1.1, 0.025, 0.03, m.rubber, V(0, 1.655, 0.85)))
  const wiper = box(0.48, 0.01, 0.012, m.graphite, V(0.12, 1.17, 0.975))
  wiper.rotation.z = 0.12
  wind.add(wiper)
  add(wind)

  // ---------------- seats
  const dSeat = part('driver_seat')
  dSeat.add(box(0.26, 0.3, 0.24, m.graphite, V(0, 0.59, 0.2), 0.02))
  dSeat.add(box(0.5, 0.11, 0.4, m.fabric, V(0, 0.79, 0.2), 0.045))
  const dBack = box(0.46, 0.34, 0.08, m.fabric, V(0, 1.01, -0.01), 0.035)
  dBack.rotation.x = -0.18
  dSeat.add(dBack)
  dSeat.add(box(0.06, 0.12, 0.41, m.fabricAccent, V(0, 0.80, 0.2), 0.02))
  add(dSeat)

  const pSeat = part('passenger_seat')
  pSeat.add(box(1.18, 0.12, 0.46, m.fabric, V(0, 0.8, -0.77), 0.05))
  const pBack = box(1.18, 0.5, 0.1, m.fabric, V(0, 1.12, -1.1), 0.045)
  pBack.rotation.x = -0.16
  pSeat.add(pBack)
  for (const x of [-0.39, 0, 0.39]) {
    const st = box(0.03, 0.42, 0.012, m.fabricAccent, V(x, 1.13, -1.045), 0.006)
    st.rotation.x = -0.16
    pSeat.add(st)
  }
  const storage = box(1.0, 0.1, 0.1, m.plastic, V(0, 0.52, -1.38), 0.02)
  storage.name = 'storage'
  pSeat.add(storage)
  add(pSeat)

  // ---------------- dashboard
  const dash = part('dashboard')
  const dashHolder = new THREE.Group()
  dashHolder.position.set(0, 1.29, 0.63)
  dashHolder.lookAt(V(0, 1.62, 0.12))
  dashHolder.add(box(0.5, 0.21, 0.05, m.plastic, V(0, 0, -0.03), 0.02))
  dashHolder.add(box(0.08, 0.16, 0.06, m.plastic, V(0, -0.14, -0.05), 0.02))
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false }))
  screen.name = 'dash_screen'
  screen.position.z = 0.002
  dashHolder.add(screen)
  dash.add(dashHolder)
  dash.add(box(0.7, 0.05, 0.18, m.plastic, V(0, 1.1, 0.66), 0.02))
  add(dash)

  // ---------------- steering handle
  const steering = part('steering_handle')
  const steer = new THREE.Group()
  steer.name = 'steering_pivot'
  steer.position.set(0, 0.9, 0.64)
  steering.add(steer)
  const local = (x: number, y: number, z: number) => V(x, y - 0.9, z - 0.64)
  steer.add(rod(local(0, 0.86, 0.66), local(0, 1.05, 0.56), 0.022, m.graphite))
  steer.add(tube([local(-0.34, 1.04, 0.48), local(-0.2, 1.07, 0.545), local(0, 1.075, 0.565), local(0.2, 1.07, 0.545), local(0.34, 1.04, 0.48)], 0.014, m.chrome, 40))
  for (const s of [-1, 1]) {
    const grip = rod(local(s * 0.27, 1.05, 0.5), local(s * 0.37, 1.035, 0.465), 0.02, m.rubber)
    steer.add(grip)
    steer.add(box(0.04, 0.035, 0.04, m.plastic, local(s * 0.24, 1.065, 0.515), 0.008))
  }
  steer.add(box(0.07, 0.04, 0.05, m.graphite, local(0, 1.07, 0.56), 0.01))
  add(steering)

  // ---------------- mirrors
  ;(['mirror_left', 'mirror_right'] as const).forEach((n, i) => {
    const s = i === 0 ? 1 : -1
    const g = part(n)
    g.add(tube([V(s * 0.6, 1.22, 0.9), V(s * 0.72, 1.3, 0.92), V(s * 0.8, 1.32, 0.9)], 0.008, m.graphite, 12))
    const head = mesh(new THREE.SphereGeometry(0.07, 24, 16), m.plastic)
    head.scale.set(1.2, 0.75, 0.4)
    head.position.set(s * 0.84, 1.34, 0.9)
    g.add(head)
    const face = mesh(new THREE.CircleGeometry(0.075, 28), m.mirrorGlass)
    face.scale.set(1.1, 0.7, 1)
    face.position.set(s * 0.84, 1.34, 0.87)
    face.rotation.y = Math.PI
    g.add(face)
    add(g)
  })

  // ---------------- charging port (left rear quarter)
  const portG = part('charging_port')
  portG.add(box(0.02, 0.13, 0.17, m.graphite, V(0.66, 0.82, -1.15), 0.01))
  const ring = new THREE.TorusGeometry(0.036, 0.006, 8, 32)
  ring.rotateY(Math.PI / 2)
  const ringM = mesh(ring, m.port)
  ringM.position.set(0.672, 0.82, -1.15)
  portG.add(ringM)
  const sock = new THREE.CylinderGeometry(0.025, 0.025, 0.01, 20)
  sock.rotateZ(Math.PI / 2)
  const sockM = mesh(sock, m.plastic)
  sockM.position.set(0.672, 0.82, -1.15)
  portG.add(sockM)
  add(portG)

  return {
    root,
    sprung,
    parts,
    spins,
    rotor,
    steer,
    dashScreen: screen,
    cells,
    headAnchors,
    anchors: {
      battery: V(0, 0.58, -0.76),
      controller: V(0, 0.32, -0.15),
      motor: V(0.18, 0.27, -0.95),
      port: V(0.68, 0.82, -1.15),
      wheelL: HUBS.wheel_rear_left.clone(),
      wheelR: HUBS.wheel_rear_right.clone(),
      seat: V(0, 0.85, 0.2),
    },
  }
}

export function disposeObject(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh
    if (m.geometry) m.geometry.dispose()
  })
}
