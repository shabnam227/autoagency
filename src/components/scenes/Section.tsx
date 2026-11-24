import { useRef, useState } from 'react'
import { scenes } from '../../config/sceneConfig'
import { sceneProgress } from '../../animations/registry'
import { useTicker } from '../../hooks/useTicker'

/** Sticky full-screen section whose scroll length drives its part of the master timeline. */
export function CinematicSection({ id, label, children, className = '' }: { id: string; label: string; children: React.ReactNode; className?: string }) {
  const def = scenes.find((s) => s.id === id)
  return (
    <section id={id} aria-label={label} className={`cinematic-section ${className}`} style={{ height: `${(def?.length ?? 2) * 100}vh` }}>
      <div className="pin">{children}</div>
    </section>
  )
}

export function SceneIndex({ id }: { id: string }) {
  const def = scenes.find((s) => s.id === id)
  return (
    <div className="eyebrow mb-5 flex items-center gap-3">
      <span className="tabular-nums">{def?.index}</span>
      <span className="h-px w-10 bg-volt/60" />
      <span>{def?.title}</span>
    </div>
  )
}

/** Re-renders only when the active step index changes. */
export function useSceneStep(id: string, stops: number[]) {
  const [step, setStep] = useState(-1)
  const cur = useRef(-1)
  useTicker(() => {
    const p = sceneProgress(id)
    let s = -1
    stops.forEach((v, i) => {
      if (p >= v) s = i
    })
    if (s !== cur.current) {
      cur.current = s
      setStep(s)
    }
  })
  return step
}
