/**
 * Exploded view → step-by-step assembly. Every component tweens independently on the
 * master timeline (anim.parts[name]: 1 = exploded, 0 = installed).
 */
import { anim } from './animState'
import { shot, v } from './cameraAnimation'
import type { SceneBuilder } from './types'
import { parts } from '../config/vehicleConfig'

const maxOrder = Math.max(...parts.map((p) => p.order))

export const assemblyScene: SceneBuilder = (tl, w) => {
  tl.to(anim, { vRot: 0, duration: w.len(0.06) }, w.at(0))
  tl.to(anim, { headlights: 0, taillights: 0, drl: 0.3, duration: w.len(0.04) }, w.at(0.02))
  shot(tl, w, 0, 0.08, v(6.2, 3.0, 7.2), v(0, 0.9, 0))
  tl.to(anim, { shiftX: 0.1, duration: w.len(0.08) }, w.at(0))
  tl.to(anim, { shiftX: 0.15, duration: w.len(0.08) }, w.at(0.9))

  // 1. separate: outer components leave first
  parts.forEach((p) => {
    const delay = ((maxOrder - p.order) / maxOrder) * 0.08
    tl.to(anim.parts, { [p.name]: 1, duration: w.len(0.12), ease: 'power3.inOut' }, w.at(0.04 + delay))
  })

  // 2. float + labels while the camera circles the exploded vehicle
  tl.to(anim, { labels: 1, duration: w.len(0.04) }, w.at(0.22))
  shot(tl, w, 0.08, 0.17, v(0.4, 3.9, 9.0), v(0, 1.0, 0), 'sine.in')
  shot(tl, w, 0.17, 0.26, v(-6.0, 3.6, 6.4), v(0, 1.0, 0), 'sine.out')
  shot(tl, w, 0.26, 0.33, v(-8.4, 3.0, 0.4), v(0, 0.9, 0), 'sine.in')
  shot(tl, w, 0.33, 0.4, v(-6.4, 2.6, -5.6), v(0, 0.9, 0), 'sine.out')
  tl.to(anim, { labels: 0, duration: w.len(0.03) }, w.at(0.4))

  // 3. assemble in engineering order with join sparks
  tl.set(anim, { assembling: 1 }, w.at(0.41))
  parts.forEach((p) => {
    const start = 0.43 + (p.order / maxOrder) * 0.36
    tl.to(anim.parts, { [p.name]: 0, duration: w.len(0.07), ease: 'power2.inOut' }, w.at(start))
  })
  // orbit via waypoints so the camera circles the vehicle instead of cutting through it
  shot(tl, w, 0.4, 0.51, v(-1.0, 2.6, -8.0), v(0, 0.85, 0), 'sine.in')
  shot(tl, w, 0.51, 0.62, v(5.6, 2.4, -5.0), v(0, 0.85, 0), 'sine.out')
  shot(tl, w, 0.62, 0.74, v(7.4, 2.1, 0.6), v(0, 0.9, 0), 'sine.in')
  shot(tl, w, 0.74, 0.86, v(5.4, 1.9, 5.8), v(0, 0.9, 0), 'sine.out')

  // 4. lights on, reveal
  tl.to(anim, { headlights: 1, taillights: 1, drl: 1, duration: w.len(0.04) }, w.at(0.83))
  tl.set(anim, { assembling: 0 }, w.at(0.9))
  shot(tl, w, 0.86, 1, v(4.4, 1.35, 4.9), v(0, 0.85, 0.1))
}
