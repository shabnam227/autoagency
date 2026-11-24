/**
 * 2D side/front illustrations generated from the same dimensions as the procedural 3D model.
 * Used for dimension diagrams and as the static fallback when WebGL is unavailable.
 */
const S = 90 // px per metre
const X = (z: number) => 20 + (z + 1.5) * S
const Y = (y: number) => 185 - y * S
const P = (pts: [number, number][]) => pts.map(([z, y], i) => `${i ? 'L' : 'M'}${X(z).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ')

export function VehicleSide({ color = '#00C27A', className = '', lights = true }: { color?: string; className?: string; lights?: boolean }) {
  const side = `${P([[-1.46, 0.42], [-1.267, 0.42]])} A ${0.36 * S} ${0.36 * S} 0 0 1 ${X(-0.633)} ${Y(0.42)} ${P([[0.62, 0.42], [0.62, 0.52], [-0.36, 0.52], [-0.52, 0.72], [-0.55, 0.98], [-1.46, 1.03]]).replace('M', 'L')} Z`
  const cowl = `${P([[0.64, 0.56], [1.2, 0.58]])} Q ${X(1.43)} ${Y(0.6)} ${X(1.43)} ${Y(0.8)} ${P([[1.37, 1.0]]).replace('M', 'L')} Q ${X(1.33)} ${Y(1.13)} ${X(1.08)} ${Y(1.14)} ${P([[0.72, 1.12], [0.64, 1.02]]).replace('M', 'L')} Z`
  const roof = `M${X(-1.5)} ${Y(1.64)} Q ${X(-0.3)} ${Y(1.86)} ${X(0.94)} ${Y(1.66)} L ${X(0.94)} ${Y(1.6)} L ${X(-1.5)} ${Y(1.6)} Z`
  return (
    <svg viewBox="0 0 300 200" className={className} role="img" aria-label="Side view illustration of the electric auto-rickshaw">
      <defs>
        <linearGradient id="paintG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="1" />
          <stop offset="1" stopColor={color} stopOpacity="0.65" />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="186" rx="135" ry="5" fill="#000" opacity="0.5" />
      {/* frame + rear canopy */}
      <path d={roof} fill="#161B22" stroke="#2b3542" />
      <rect x={X(-1.5)} y={Y(1.62)} width="6" height={0.64 * S} fill="#161B22" />
      <line x1={X(-0.5)} y1={Y(1.0)} x2={X(-0.5)} y2={Y(1.62)} stroke="#cfd6de" strokeWidth="2" />
      <line x1={X(0.98)} y1={Y(1.12)} x2={X(0.86)} y2={Y(1.63)} stroke="#9fc9e8" strokeWidth="3" opacity="0.8" />
      {/* seats */}
      <rect x={X(-1.0)} y={Y(1.36)} width={0.12 * S} height={0.5 * S} rx="4" fill="#1b2029" transform={`rotate(-9 ${X(-1.0)} ${Y(1.36)})`} />
      <rect x={X(-0.05)} y={Y(1.17)} width={0.08 * S} height={0.34 * S} rx="3" fill="#1b2029" />
      {/* body */}
      <path d={side} fill="url(#paintG)" stroke="rgba(255,255,255,0.25)" />
      <path d={cowl} fill="url(#paintG)" stroke="rgba(255,255,255,0.25)" />
      <line x1={X(-1.4)} y1={Y(0.64)} x2={X(-0.55)} y2={Y(0.64)} stroke="#00E890" strokeWidth="1.5" />
      {/* handlebar */}
      <path d={`M${X(0.66)} ${Y(0.9)} L${X(0.52)} ${Y(1.06)}`} stroke="#cfd6de" strokeWidth="3" strokeLinecap="round" />
      {/* lights */}
      <circle cx={X(1.4)} cy={Y(0.99)} r="5" fill={lights ? '#eaf6ff' : '#555'} />
      {lights && <path d={`M${X(1.42)} ${Y(0.99)} l 60 -8 l 0 22 Z`} fill="#cfeaff" opacity="0.12" />}
      <rect x={X(-1.52)} y={Y(0.93)} width="3" height={0.3 * S} fill="#ff1d2e" />
      {/* wheels */}
      {[-0.95, 1.05].map((z) => (
        <g key={z}>
          <circle cx={X(z)} cy={Y(0.25)} r={0.25 * S} fill="#0c0d0f" />
          <circle cx={X(z)} cy={Y(0.25)} r={0.135 * S} fill="#aab3bd" />
          <circle cx={X(z)} cy={Y(0.25)} r={0.05 * S} fill="#00E890" opacity="0.8" />
        </g>
      ))}
    </svg>
  )
}

export function VehicleFront({ color = '#00C27A', className = '' }: { color?: string; className?: string }) {
  const cx = 100
  const x = (v: number) => cx + v * S
  const y = (v: number) => 190 - v * S
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Front view illustration of the electric auto-rickshaw">
      <ellipse cx="100" cy="191" rx="70" ry="4" fill="#000" opacity="0.5" />
      <path d={`M${x(-0.72)} ${y(1.64)} Q ${cx} ${y(1.98)} ${x(0.72)} ${y(1.64)} L ${x(0.72)} ${y(1.6)} L ${x(-0.72)} ${y(1.6)} Z`} fill="#161B22" stroke="#2b3542" />
      <path d={`M${x(-0.54)} ${y(1.12)} L ${x(-0.6)} ${y(1.62)} L ${x(0.6)} ${y(1.62)} L ${x(0.54)} ${y(1.12)} Z`} fill="#9fc9e8" opacity="0.25" stroke="#2b3542" />
      <path d={`M${x(-0.66)} ${y(0.42)} L ${x(-0.66)} ${y(1.02)} L ${x(-0.5)} ${y(1.02)} L ${x(-0.5)} ${y(0.42)} Z M${x(0.5)} ${y(0.42)} L ${x(0.5)} ${y(1.02)} L ${x(0.66)} ${y(1.02)} L ${x(0.66)} ${y(0.42)} Z`} fill={color} opacity="0.55" />
      <path d={`M${x(-0.36)} ${y(0.56)} L ${x(-0.53)} ${y(1.12)} L ${x(0.53)} ${y(1.12)} L ${x(0.36)} ${y(0.56)} Z`} fill={color} stroke="rgba(255,255,255,0.25)" />
      <circle cx={x(-0.23)} cy={y(0.99)} r="6" fill="#eaf6ff" />
      <circle cx={x(0.23)} cy={y(0.99)} r="6" fill="#eaf6ff" />
      <line x1={x(-0.34)} y1={y(0.86)} x2={x(0.34)} y2={y(0.86)} stroke="#00E890" strokeWidth="2" />
      <rect x={x(-0.065)} y={y(0.5)} width={0.13 * S} height={0.5 * S} rx="5" fill="#0c0d0f" />
      {[-1, 1].map((s) => (
        <rect key={s} x={x(s * 0.62) - 0.065 * S} y={y(0.5)} width={0.13 * S} height={0.5 * S} rx="5" fill="#0c0d0f" opacity="0.8" />
      ))}
      <ellipse cx={x(-0.84)} cy={y(1.34)} rx="7" ry="5" fill="#12161c" />
      <ellipse cx={x(0.84)} cy={y(1.34)} rx="7" ry="5" fill="#12161c" />
    </svg>
  )
}
