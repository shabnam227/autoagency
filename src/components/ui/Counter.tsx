import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'

/** Animated number counter that runs when scrolled into view. */
export default function Counter({ value, decimals = 0, duration = 1.6, className }: { value: number; decimals?: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { amount: 0.6 })
  const reduced = useAppStore((s) => s.reducedMotion)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fmt = (v: number) => v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    if (!inView) return
    if (reduced) {
      el.textContent = fmt(value)
      return
    }
    const c = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = fmt(v)) })
    return () => c.stop()
  }, [inView, value, decimals, duration, reduced])
  return (
    <span ref={ref} className={className}>
      0
    </span>
  )
}
