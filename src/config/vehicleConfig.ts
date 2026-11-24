/**
 * Central vehicle configuration.
 *
 * IMPORTANT: All numeric specifications below are DEMONSTRATION PLACEHOLDERS.
 * They are not final commercial specifications. Set `specsVerified: true` only once
 * every value has been replaced with officially homologated product data.
 */
export const specsVerified = false

export interface Spec {
  key: string
  label: string
  value: number
  unit: string
  /** maximum used for radial / bar indicators */
  max: number
  decimals?: number
  note?: string
}

const specsData = {
  range: { key: 'range', label: 'Driving range', value: 160, unit: 'km', max: 250, note: 'per charge, test-cycle placeholder' },
  topSpeed: { key: 'topSpeed', label: 'Maximum speed', value: 50, unit: 'km/h', max: 80 },
  motorPower: { key: 'motorPower', label: 'Motor power (peak)', value: 9.5, unit: 'kW', max: 15, decimals: 1 },
  battery: { key: 'battery', label: 'Battery capacity', value: 10.2, unit: 'kWh', max: 15, decimals: 1 },
  chargeTime: { key: 'chargeTime', label: 'Charging duration (0–100%)', value: 4.5, unit: 'h', max: 8, decimals: 1 },
  fastCharge: { key: 'fastCharge', label: 'Fast charge (20–80%)', value: 60, unit: 'min', max: 120 },
  seating: { key: 'seating', label: 'Seating capacity', value: 3, unit: '+ driver', max: 4 },
  payload: { key: 'payload', label: 'Maximum payload', value: 400, unit: 'kg', max: 600 },
  clearance: { key: 'clearance', label: 'Ground clearance', value: 200, unit: 'mm', max: 300 },
  warranty: { key: 'warranty', label: 'Battery warranty', value: 5, unit: 'years', max: 8 },
  torque: { key: 'torque', label: 'Peak torque', value: 42, unit: 'Nm', max: 80 },
  efficiency: { key: 'efficiency', label: 'Energy use', value: 64, unit: 'Wh/km', max: 120 },
} satisfies Record<string, Spec>
export const specs: Record<keyof typeof specsData, Spec> = specsData

export const dimensions = {
  lengthMm: 2900,
  widthMm: 1350,
  heightMm: 1850,
  wheelbaseMm: 2000,
  trackMm: 1240,
  clearanceMm: 200,
}

export const chargingInfo = {
  standardDuration: '≈ 4.5 h (0–100%) on a 15 A home socket — placeholder',
  fastCharging: 'Supported via DC fast charging (placeholder — confirm with production specs)',
  chargingCost: '≈ ₹70–₹90 per full charge at ₹8/kWh — illustrative',
  compatibility: 'Placeholder connector (e.g. Type 6 / LECCS / swappable) — set to match production vehicle',
  protection: ['Overcharge & deep-discharge protection', 'Cell balancing via BMS', 'Thermal monitoring', 'IP67-rated pack (placeholder)'],
}

export const warrantyInfo = {
  vehicle: '3 years / 80,000 km (placeholder)',
  battery: '5 years / 1,50,000 km (placeholder)',
  motor: '3 years (placeholder)',
}

/** Paint colours offered in the customizer. Changing a colour updates the 3D material in real time. */
export const paintColors = [
  { id: 'green', name: 'Electric Green', hex: '#00C27A', metalness: 0.55, roughness: 0.28 },
  { id: 'black', name: 'Midnight Black', hex: '#0E1117', metalness: 0.6, roughness: 0.22 },
  { id: 'white', name: 'Pearl White', hex: '#E9ECEF', metalness: 0.35, roughness: 0.25 },
  { id: 'blue', name: 'Ocean Blue', hex: '#0B5FA8', metalness: 0.55, roughness: 0.26 },
  { id: 'silver', name: 'Metallic Silver', hex: '#9AA3AE', metalness: 0.85, roughness: 0.25 },
  { id: 'red', name: 'Ruby Red', hex: '#9E1027', metalness: 0.55, roughness: 0.25 },
] as const
export type PaintId = (typeof paintColors)[number]['id']

/**
 * Component metadata. `name` matches the mesh/group naming convention a production GLB must follow
 * (see README → "Replacing the procedural model").
 * `explode` is the offset (metres, vehicle space) applied in exploded view;
 * `order` is the assembly order (lower = installed first).
 */
export interface PartMeta {
  name: string
  label: string
  explode: [number, number, number]
  spin?: [number, number, number]
  order: number
  showLabel?: boolean
}

export const parts: PartMeta[] = [
  { name: 'chassis', label: 'Main chassis', explode: [0, -0.35, 0], order: 0, showLabel: true },
  { name: 'motor', label: 'Electric motor', explode: [0.2, -0.9, -1.1], spin: [0, 0.6, 0], order: 1, showLabel: true },
  { name: 'battery_pack', label: 'Battery pack', explode: [0, -1.1, 0.5], spin: [0.2, 0, 0], order: 1.3, showLabel: true },
  { name: 'suspension_front', label: 'Front suspension', explode: [0, -0.2, 1.9], spin: [0.3, 0, 0], order: 2, showLabel: false },
  { name: 'suspension_rear', label: 'Rear suspension', explode: [0, -0.7, -1.9], order: 2.1 },
  { name: 'wheel_front', label: 'Front wheel', explode: [0, -0.4, 2.6], spin: [0, 0.8, 0], order: 2.5, showLabel: true },
  { name: 'wheel_rear_left', label: 'Rear wheel (L)', explode: [1.9, -0.2, -0.6], spin: [0, 0.8, 0], order: 2.6 },
  { name: 'wheel_rear_right', label: 'Rear wheel (R)', explode: [-1.9, -0.2, -0.6], spin: [0, -0.8, 0], order: 2.7 },
  { name: 'driver_seat', label: 'Driver seat', explode: [0, 1.6, 0.7], spin: [0, 0.5, 0], order: 3 },
  { name: 'passenger_seat', label: 'Passenger seats', explode: [0, 1.9, -0.9], spin: [0, -0.3, 0], order: 3.1, showLabel: true },
  { name: 'dashboard', label: 'Digital dashboard', explode: [0, 1.4, 1.9], spin: [0.4, 0, 0], order: 3.2, showLabel: true },
  { name: 'steering_handle', label: 'Steering handle', explode: [0, 2.0, 1.2], spin: [0, 0, 0.5], order: 3.3 },
  { name: 'body_front', label: 'Front body panel', explode: [0, 0.4, 2.4], order: 4, showLabel: true },
  { name: 'body_left', label: 'Side panel', explode: [2.2, 0.3, 0], spin: [0, 0, 0.15], order: 4.1 },
  { name: 'body_right', label: 'Side panel', explode: [-2.2, 0.3, 0], spin: [0, 0, -0.15], order: 4.2 },
  { name: 'body_rear', label: 'Rear body', explode: [0, 0.5, -2.4], order: 4.3 },
  { name: 'roof', label: 'Roof canopy', explode: [0, 2.6, -0.2], spin: [0, 0.25, 0], order: 5, showLabel: true },
  { name: 'windshield', label: 'Windshield', explode: [0, 1.6, 2.6], spin: [0.25, 0, 0], order: 5.2 },
  { name: 'headlight_left', label: 'LED headlights', explode: [0.9, 0.9, 2.9], order: 6, showLabel: true },
  { name: 'headlight_right', label: 'LED headlight', explode: [-0.9, 0.9, 2.9], order: 6 },
  { name: 'taillights', label: 'Tail lights', explode: [0, 0.9, -3.1], order: 6.1 },
  { name: 'mirror_left', label: 'Mirror', explode: [1.6, 1.2, 1.2], spin: [0, 1, 0], order: 6.2 },
  { name: 'mirror_right', label: 'Mirror', explode: [-1.6, 1.2, 1.2], spin: [0, -1, 0], order: 6.2 },
  { name: 'charging_port', label: 'Charging port', explode: [1.4, 0.3, -1.4], order: 6.3 },
]

/** Interactive technology hotspots (vehicle-space positions). */
export const techHotspots = [
  { id: 'battery', title: 'Lithium battery', pos: [0.3, 0.72, -0.85], body: 'High-density lithium-ion cells in a sealed, liquid-resistant pack. Capacity shown is a placeholder.' },
  { id: 'bms', title: 'Battery management system', pos: [-0.33, 0.72, -0.58], body: 'Monitors every cell for voltage, temperature and state of charge, balancing cells to extend life.' },
  { id: 'motor', title: 'Electric motor', pos: [0.2, 0.32, -1.0], body: 'Compact permanent-magnet motor with instant torque and near-silent operation.' },
  { id: 'controller', title: 'Motor controller', pos: [0.1, 0.36, -0.15], body: 'Converts battery DC into precisely controlled 3-phase power for smooth acceleration.' },
  { id: 'power', title: 'Power delivery', pos: [0.45, 0.3, -0.95], body: 'Direct drive to the rear axle with minimal mechanical losses.' },
  { id: 'thermal', title: 'Thermal management', pos: [-0.45, 0.5, -0.98], body: 'Passive airflow channels and sensors keep the pack within its optimal temperature window.' },
  { id: 'regen', title: 'Regenerative braking', pos: [-0.62, 0.25, -0.95], body: 'Where supported by the production vehicle, braking energy is recovered back into the battery. (Confirm availability.)' },
] as const

export const interiorHotspots = [
  { id: 'dash', title: 'Digital dashboard', pos: [0, 1.4, 0.62], body: 'High-contrast display with speed, battery, range and ride mode — readable in direct sunlight.' },
  { id: 'steer', title: 'Steering handle', pos: [0.32, 1.08, 0.48], body: 'Ergonomic handlebar with integrated switchgear and throttle.' },
  { id: 'seat', title: 'Driver seat', pos: [0.15, 0.88, 0.2], body: 'Contoured, cushioned seat designed for long working days.' },
  { id: 'pass', title: 'Passenger seating', pos: [0, 0.95, -0.75], body: 'Wide bench seat for three adults with supportive backrest.' },
  { id: 'storage', title: 'Storage', pos: [0.4, 0.58, -1.38], body: 'Lockable storage behind the passenger bench.' },
  { id: 'safety', title: 'Safety', pos: [-0.67, 1.3, -0.5], body: 'Grab handles, reinforced canopy frame and wide-angle mirrors. Final safety features to be confirmed.' },
  { id: 'light', title: 'Interior lighting', pos: [0, 1.74, -0.35], body: 'Soft LED cabin lighting for night-time comfort.' },
] as const

/**
 * Passenger comfort hotspots (scene 08). Copy describes design intent and general electric-drive
 * characteristics; dimensions and comfort claims must be confirmed against verified specifications.
 */
export const comfortHotspots = [
  { id: 'seating', title: 'Spacious passenger seating', pos: [-0.3, 1.0, -0.8], body: 'Wide rear bench with a supportive backrest. Seating capacity and seat dimensions to be confirmed with final specifications.' },
  { id: 'legroom', title: 'Comfortable legroom', pos: [0.3, 0.6, -0.35], body: 'Open floor area between the bench and the driver seat. Exact legroom to be confirmed.' },
  { id: 'smooth', title: 'Smooth electric acceleration', pos: [0.2, 0.35, -0.95], body: 'Electric motors deliver torque progressively without gear changes, so starts and stops feel smoother than with a combustion engine.' },
  { id: 'quiet', title: 'Quiet cabin', pos: [-0.45, 1.3, -1.2], body: 'No engine idling or exhaust noise at stops. In-cabin noise levels to be measured on the production vehicle.' },
  { id: 'entry', title: 'Easy entry and exit', pos: [0.66, 0.75, -0.25], body: 'Wide side opening with grab handles. Step height to be confirmed with final specifications.' },
  { id: 'weather', title: 'Protection from weather', pos: [0, 1.85, -0.6], body: 'Full-length composite canopy over driver and passengers, with a rear panel and drip rails.' },
  { id: 'urban', title: 'Everyday urban convenience', pos: [0, 0.6, 1.3], body: 'A compact three-wheeler sized for congested streets and short urban trips.' },
] as const

export const showroomHotspots = [
  { id: 'head', title: 'LED headlights', pos: [0.25, 1.02, 1.45], body: 'Twin LED projector headlights with a signature light strip. Toggle them with the headlight control.' },
  { id: 'charge', title: 'Charging port', pos: [0.72, 0.82, -1.15], body: 'Rear-quarter charging inlet. Connector type will match the production vehicle (placeholder).' },
  { id: 'wheel', title: 'Alloy wheels', pos: [0.78, 0.28, -0.95], body: 'Five-spoke alloy wheels with disc brakes and independent rear suspension.' },
  { id: 'roof', title: 'Weather-proof canopy', pos: [0, 1.92, -0.3], body: 'Rigid composite roof canopy with integrated LED light signature and cabin lighting.' },
] as const

/**
 * 3D asset configuration.
 * Leave `glbUrl` empty to use the built-in procedural model.
 * To use a production model, export from Blender as GLB (Draco or Meshopt compressed) into
 * /public/models/ and set e.g. glbUrl: '/models/nova-e3.glb'. Node names must follow `parts[].name`.
 */
export const modelConfig = {
  glbUrl: '' as string,
  dracoDecoderPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/',
  /** Optional rigged driver GLB (Mixamo-style skeleton). Empty = procedural placeholder driver. */
  driverGlbUrl: '' as string,
}
