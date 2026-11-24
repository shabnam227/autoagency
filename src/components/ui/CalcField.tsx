import { useEffect, useRef } from 'react'
import { animate } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'

/** Number input + range slider pair used by the calculators. */
export function SliderField({ id, label, unit, value, min, max, step, onChange, className = '' }: { id: string; label: string; unit: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; className?: string }) {
  const fill = ((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-fg-2">
          {label}
        </label>
        <span className="flex items-baseline gap-1">
          <input
            type="number"
            aria-label={`${label} value`}
            className="w-20 rounded-md border border-white/10 bg-transparent px-2 py-0.5 text-right font-display text-sm tabular-nums focus:border-volt focus:outline-none"
            value={value}
            min={min}
            step={step}
            onChange={(e) => {
              const n = parseFloat(e.target.value)
              if (!isNaN(n)) onChange(Math.max(0, n))
            }}
          />
          <span className="min-w-8 text-[11px] text-fg-2">{unit}</span>
        </span>
      </div>
      <input id={id} type="range" className="mt-3" min={min} max={max} step={step} value={Math.min(max, Math.max(min, value))} style={{ '--fill': `${fill}%` } as React.CSSProperties} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </div>
  )
}

/** Smoothly animates between values (instant in reduced-motion mode). */
export function AnimatedNumber({ value, format, className }: { value: number; format: (v: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const prev = useRef(value)
  const reduced = useAppStore((s) => s.reducedMotion)
  const fmt = useRef(format)
  fmt.current = format
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.textContent = fmt.current(value)
      prev.current = value
      return
    }
    const c = animate(prev.current, value, { duration: 0.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = fmt.current(v)) })
    prev.current = value
    return () => c.stop()
  }, [value, reduced])
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}
