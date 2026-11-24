// Generates a minimal, valid placeholder brochure PDF (no dependencies).
// Replace public/brochures/nova-e3-brochure-placeholder.pdf with the real brochure when available.
import { writeFileSync, mkdirSync } from 'node:fs'

const lines = [
  ['F2', 26, 'NOVA E3'],
  ['F1', 14, 'Electric Auto-Rickshaw - Product Brochure'],
  ['F1', 10, ''],
  ['F2', 12, 'PLACEHOLDER DOCUMENT'],
  ['F1', 10, 'All specifications below are demonstration values, not final commercial data.'],
  ['F1', 10, ''],
  ['F2', 12, 'Key specifications (placeholder)'],
  ['F1', 11, 'Driving range: 160 km per charge'],
  ['F1', 11, 'Maximum speed: 50 km/h'],
  ['F1', 11, 'Motor power (peak): 9.5 kW'],
  ['F1', 11, 'Battery capacity: 10.2 kWh'],
  ['F1', 11, 'Charging time (0-100%): 4.5 h'],
  ['F1', 11, 'Seating: 3 passengers + driver'],
  ['F1', 11, 'Payload: 400 kg'],
  ['F1', 11, 'Ground clearance: 200 mm'],
  ['F1', 11, 'Battery warranty: 5 years'],
  ['F1', 10, ''],
  ['F2', 12, 'Dimensions (placeholder)'],
  ['F1', 11, 'L x W x H: 2900 x 1350 x 1850 mm   Wheelbase: 2000 mm'],
  ['F1', 10, ''],
  ['F1', 10, 'Contact your nearest dealer to book a test drive.'],
]
let y = 780
let content = 'BT\n'
for (const [f, size, text] of lines) {
  content += `/${f} ${size} Tf 1 0 0 1 60 ${y} Tm (${text.replace(/[()\\]/g, '\\$&')}) Tj\n`
  y -= size + 12
}
content += 'ET\n0 0.91 0.56 RG 4 w 60 810 m 535 810 l S\n'

const objs = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}endstream`,
]
let pdf = '%PDF-1.4\n'
const offsets = []
objs.forEach((o, i) => {
  offsets.push(Buffer.byteLength(pdf))
  pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
})
const xref = Buffer.byteLength(pdf)
pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
offsets.forEach((o) => (pdf += `${String(o).padStart(10, '0')} 00000 n \n`))
pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
mkdirSync('public/brochures', { recursive: true })
writeFileSync('public/brochures/nova-e3-brochure-placeholder.pdf', pdf)
console.log('brochure written', Buffer.byteLength(pdf), 'bytes')
