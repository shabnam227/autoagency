import * as THREE from 'three'
import { paintColors, type PaintId } from '../../config/vehicleConfig'

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number]) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d')!, size)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = 4
  return t
}

/** Quilted seat upholstery (bump only, so it works with any seat colour). */
const quiltBump = () =>
  canvasTexture(
    128,
    (g, s) => {
      g.fillStyle = '#808080'
      g.fillRect(0, 0, s, s)
      for (let i = 0; i < 3000; i++) {
        const v = 110 + Math.random() * 40
        g.fillStyle = `rgb(${v},${v},${v})`
        g.fillRect(Math.random() * s, Math.random() * s, 1, 1)
      }
      g.strokeStyle = '#3a3a3a'
      g.lineWidth = 3
      for (let x = 0; x <= s; x += s / 4) {
        g.beginPath()
        g.moveTo(x, 0)
        g.lineTo(x, s)
        g.stroke()
      }
    },
    [6, 3],
  )

/** Tyre sipes and shoulder blocks (bump), mapped around the lathed tyre. */
const tyreBump = () =>
  canvasTexture(
    64,
    (g, s) => {
      g.fillStyle = '#9a9a9a'
      g.fillRect(0, 0, s, s)
      g.fillStyle = '#3c3c3c'
      for (let i = 0; i < 4; i++) {
        g.fillRect(i * (s / 4), s * 0.36, 3, s * 0.28)
        g.fillRect(i * (s / 4) + s / 8, s * 0.12, 4, s * 0.12)
        g.fillRect(i * (s / 4) + s / 8, s * 0.76, 4, s * 0.12)
      }
    },
    [18, 1],
  )

/** PBR material set for the vehicle. One instance per vehicle; disposed with it. */
export function createVehicleMaterials() {
  const paint = new THREE.MeshPhysicalMaterial({
    color: '#00C27A',
    metalness: 0.55,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.2,
    name: 'painted_metal',
  })
  const roof = new THREE.MeshPhysicalMaterial({
    color: '#161B22',
    metalness: 0.3,
    roughness: 0.42,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    name: 'roof_composite',
  })
  const graphite = new THREE.MeshStandardMaterial({ color: '#232a35', metalness: 0.7, roughness: 0.38, name: 'chassis_steel' })
  const plastic = new THREE.MeshStandardMaterial({ color: '#12161c', metalness: 0.1, roughness: 0.55, name: 'plastic' })
  const rubber = new THREE.MeshStandardMaterial({ color: '#0c0d0f', metalness: 0, roughness: 0.92, name: 'rubber' })
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8edf2', metalness: 1, roughness: 0.1, name: 'chrome' })
  const alloy = new THREE.MeshStandardMaterial({ color: '#aab3bd', metalness: 0.92, roughness: 0.26, name: 'alloy' })
  const fabric = new THREE.MeshStandardMaterial({ color: '#1b2029', metalness: 0, roughness: 0.92, bumpMap: quiltBump(), bumpScale: 1.2, name: 'fabric' })
  const tyre = new THREE.MeshStandardMaterial({ color: '#111214', metalness: 0, roughness: 0.88, bumpMap: tyreBump(), bumpScale: 2, name: 'tyre' })
  const fabricAccent = new THREE.MeshStandardMaterial({ color: '#2b3340', metalness: 0, roughness: 0.85, name: 'fabric_accent' })
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#9fc9e8',
    metalness: 0.1,
    roughness: 0.04,
    transparent: true,
    opacity: 0.22,
    envMapIntensity: 2,
    side: THREE.DoubleSide,
    depthWrite: false,
    name: 'glass',
  })
  const mirrorGlass = new THREE.MeshStandardMaterial({ color: '#cfd8e3', metalness: 1, roughness: 0.02, name: 'mirror' })
  const led = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e8f6ff', emissiveIntensity: 0, toneMapped: false, name: 'led_white' })
  const ledAccent = new THREE.MeshStandardMaterial({ color: '#0a2a1d', emissive: '#00E890', emissiveIntensity: 2, toneMapped: false, name: 'led_accent' })
  const indL = new THREE.MeshStandardMaterial({ color: '#4a2a05', emissive: '#ff9a1a', emissiveIntensity: 0, toneMapped: false, name: 'indicator_left' })
  const indR = new THREE.MeshStandardMaterial({ color: '#4a2a05', emissive: '#ff9a1a', emissiveIntensity: 0, toneMapped: false, name: 'indicator_right' })
  const tail = new THREE.MeshStandardMaterial({ color: '#3a0608', emissive: '#ff1d2e', emissiveIntensity: 0, toneMapped: false, name: 'led_tail' })
  const cabin = new THREE.MeshStandardMaterial({ color: '#0c1a22', emissive: '#7fd8ff', emissiveIntensity: 0, toneMapped: false, name: 'led_cabin' })
  const port = new THREE.MeshStandardMaterial({ color: '#042016', emissive: '#00E890', emissiveIntensity: 0.4, toneMapped: false, name: 'led_port' })
  const battery = new THREE.MeshStandardMaterial({ color: '#2a3442', metalness: 0.8, roughness: 0.35, transparent: true, opacity: 1, name: 'battery_casing' })
  const cell = new THREE.MeshStandardMaterial({ color: '#0d6f9f', metalness: 0.5, roughness: 0.3, emissive: '#00BFFF', emissiveIntensity: 0, name: 'cell' })
  const copper = new THREE.MeshStandardMaterial({ color: '#b8733a', metalness: 1, roughness: 0.3, name: 'copper' })
  const pcb = new THREE.MeshStandardMaterial({ color: '#0b3d2a', metalness: 0.2, roughness: 0.5, emissive: '#00E890', emissiveIntensity: 0, name: 'pcb' })
  const hv = new THREE.MeshStandardMaterial({ color: '#ff7a1a', metalness: 0.1, roughness: 0.5, name: 'hv_cable' })
  const edge = new THREE.LineBasicMaterial({ color: '#00BFFF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })

  return { paint, roof, graphite, plastic, rubber, tyre, chrome, alloy, fabric, fabricAccent, glass, mirrorGlass, led, ledAccent, indL, indR, tail, cabin, port, battery, cell, copper, pcb, hv, edge }
}

export type VehicleMaterials = ReturnType<typeof createVehicleMaterials>

const tmpColor = new THREE.Color()
export function applyPaint(m: VehicleMaterials, id: PaintId, t = 1) {
  const p = paintColors.find((c) => c.id === id) ?? paintColors[0]
  tmpColor.set(p.hex)
  m.paint.color.lerp(tmpColor, t)
  m.paint.metalness += (p.metalness - m.paint.metalness) * t
  m.paint.roughness += (p.roughness - m.paint.roughness) * t
}

/** X-ray: fades opaque body materials so internals (battery, motor) become visible. */
export function setXray(m: VehicleMaterials, v: number) {
  const list = [m.paint, m.roof, m.plastic, m.fabric, m.fabricAccent]
  for (const mat of list) {
    const transparent = v > 0.001
    if (mat.transparent !== transparent) {
      mat.transparent = transparent
      mat.depthWrite = !transparent
      mat.needsUpdate = true
    }
    mat.opacity = 1 - v * 0.88
  }
  m.glass.opacity = 0.22 * (1 - v * 0.7)
  m.edge.opacity = v * 0.55
}

export function disposeMaterials(m: VehicleMaterials) {
  m.fabric.bumpMap?.dispose()
  m.tyre.bumpMap?.dispose()
  Object.values(m).forEach((mat) => mat.dispose())
}
