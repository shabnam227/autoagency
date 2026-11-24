import type { SceneWindow } from './types'
import { anim } from './animState'

/** Read-only access to the measured scene windows for UI components. */
export const timelineRegistry: { windows: SceneWindow[] } = { windows: [] }

/** Local progress (0..1) of a scene, derived from the master timeline time. */
export function sceneProgress(id: string) {
  const w = timelineRegistry.windows.find((x) => x.id === id)
  if (!w) return 0
  return Math.min(1, Math.max(0, (anim.time - w.s) / w.d))
}

if (import.meta.env.DEV) (window as unknown as { __tl: typeof timelineRegistry }).__tl = timelineRegistry
