/** A scene's window on the master timeline (units: viewport heights of scroll). */
export interface SceneWindow {
  id: string
  s: number
  d: number
  /** absolute timeline position at fraction f of the scene */
  at: (f: number) => number
  /** duration of fraction f of the scene */
  len: (f: number) => number
}

export type Timeline = GSAPTimeline
export type SceneBuilder = (tl: Timeline, w: SceneWindow) => void
