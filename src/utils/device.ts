import type { Tier } from '../store/useAppStore'

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl')
  } catch {
    return false
  }
}

export const isTouch = () =>
  typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window)

/** Cheap heuristic tiering; refined at runtime by drei's PerformanceMonitor. */
export function detectTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency || 4
  const mem = nav.deviceMemory || 8
  const small = window.innerWidth < 820
  if (isTouch() && small) return 'low'
  if (cores <= 4 || mem <= 4 || small) return 'medium'
  return 'high'
}
