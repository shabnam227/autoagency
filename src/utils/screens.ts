/** 2D canvas renderers for in-scene digital displays (dashboard + charging station). */
import * as THREE from 'three'

export function createScreen(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return { canvas, ctx, texture }
}

const GREEN = '#00E890'
const BLUE = '#00BFFF'

export interface DashData {
  on: number
  speed: number
  battery: number
  range: number
  t: number
  charging?: number
}

export function drawDashboard(ctx: CanvasRenderingContext2D, d: DashData) {
  const { width: W, height: H } = ctx.canvas
  ctx.fillStyle = '#020407'
  ctx.fillRect(0, 0, W, H)
  if (d.on <= 0.01) return
  ctx.save()
  ctx.globalAlpha = Math.min(1, d.on * 1.4)
  // boot sweep
  const boot = Math.min(1, d.on)
  const grad = ctx.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, '#04131a')
  grad.addColorStop(1, '#03080d')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // speed arc
  const cx = W * 0.5
  const cy = H * 0.78
  const r = H * 0.62
  const start = Math.PI * 1.1
  const end = Math.PI * 1.9
  ctx.lineCap = 'round'
  ctx.lineWidth = 10
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.beginPath()
  ctx.arc(cx, cy, r, start, end)
  ctx.stroke()
  const sp = Math.min(1, d.speed / 60) * boot
  const ag = ctx.createLinearGradient(cx - r, 0, cx + r, 0)
  ag.addColorStop(0, BLUE)
  ag.addColorStop(1, GREEN)
  ctx.strokeStyle = ag
  ctx.beginPath()
  ctx.arc(cx, cy, r, start, start + (end - start) * Math.max(0.001, sp))
  ctx.stroke()

  ctx.fillStyle = '#F5F7FA'
  ctx.textAlign = 'center'
  ctx.font = `700 ${H * 0.36}px "Space Grotesk Variable", system-ui, sans-serif`
  ctx.fillText(String(Math.round(d.speed)), cx, cy - H * 0.06)
  ctx.font = `500 ${H * 0.08}px "Inter Variable", system-ui, sans-serif`
  ctx.fillStyle = '#A0A8B5'
  ctx.fillText('KM/H', cx, cy + H * 0.05)

  // battery (left)
  const bx = W * 0.06
  const by = H * 0.3
  ctx.textAlign = 'left'
  ctx.fillStyle = '#A0A8B5'
  ctx.font = `500 ${H * 0.07}px "Inter Variable", system-ui, sans-serif`
  ctx.fillText('BATTERY', bx, by)
  ctx.fillStyle = GREEN
  ctx.font = `700 ${H * 0.15}px "Space Grotesk Variable", system-ui, sans-serif`
  ctx.fillText(`${Math.round(d.battery)}%`, bx, by + H * 0.17)
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'
  ctx.lineWidth = 2
  ctx.strokeRect(bx, by + H * 0.24, W * 0.18, H * 0.1)
  ctx.fillStyle = d.charging ? BLUE : GREEN
  ctx.fillRect(bx + 3, by + H * 0.24 + 3, (W * 0.18 - 6) * (d.battery / 100), H * 0.1 - 6)

  // range (right)
  const rx = W * 0.94
  ctx.textAlign = 'right'
  ctx.fillStyle = '#A0A8B5'
  ctx.font = `500 ${H * 0.07}px "Inter Variable", system-ui, sans-serif`
  ctx.fillText('RANGE', rx, by)
  ctx.fillStyle = BLUE
  ctx.font = `700 ${H * 0.15}px "Space Grotesk Variable", system-ui, sans-serif`
  ctx.fillText(`${Math.round(d.range)}`, rx, by + H * 0.17)
  ctx.fillStyle = '#A0A8B5'
  ctx.font = `500 ${H * 0.07}px "Inter Variable", system-ui, sans-serif`
  ctx.fillText('KM (DEMO)', rx, by + H * 0.27)

  // mode
  ctx.textAlign = 'center'
  ctx.fillStyle = GREEN
  ctx.font = `600 ${H * 0.07}px "Inter Variable", system-ui, sans-serif`
  ctx.fillText(d.charging ? '⚡ CHARGING' : 'ECO ● READY', cx, H * 0.95)

  // boot scanline
  if (boot < 1) {
    ctx.fillStyle = `rgba(0,232,144,${0.5 * (1 - boot)})`
    ctx.fillRect(0, H * boot, W, 3)
  }
  ctx.restore()
}

export function drawStation(ctx: CanvasRenderingContext2D, pct: number, active: number, t: number) {
  const { width: W, height: H } = ctx.canvas
  ctx.fillStyle = '#03070b'
  ctx.fillRect(0, 0, W, H)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#A0A8B5'
  ctx.font = `600 ${W * 0.07}px "Inter Variable", system-ui, sans-serif`
  ctx.fillText(active > 0.5 ? 'CHARGING' : 'READY', W / 2, H * 0.16)
  const cx = W / 2
  const cy = H * 0.5
  const r = W * 0.32
  ctx.lineWidth = W * 0.05
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.stroke()
  const g = ctx.createLinearGradient(0, cy - r, 0, cy + r)
  g.addColorStop(0, GREEN)
  g.addColorStop(1, BLUE)
  ctx.strokeStyle = g
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct)
  ctx.stroke()
  ctx.fillStyle = '#F5F7FA'
  ctx.font = `700 ${W * 0.2}px "Space Grotesk Variable", system-ui, sans-serif`
  ctx.fillText(`${Math.round(pct * 100)}%`, cx, cy + W * 0.07)
  ctx.fillStyle = GREEN
  ctx.font = `500 ${W * 0.055}px "Inter Variable", system-ui, sans-serif`
  const pulse = 0.5 + 0.5 * Math.sin(t * 4)
  ctx.globalAlpha = active > 0.5 ? 0.6 + 0.4 * pulse : 1
  ctx.fillText(pct >= 0.995 ? 'FULLY CHARGED' : 'ILLUSTRATIVE STATUS', cx, H * 0.9)
  ctx.globalAlpha = 1
}
