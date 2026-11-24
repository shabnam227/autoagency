import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LogoMark } from './Logo'
import { brandConfig } from '../../config/brandConfig'

/** Premium loader: real readiness (fonts + 3D engine) blended with a minimum cinematic duration. */
export default function LoadingScreen({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)
  const start = useRef(performance.now())
  const done = useRef(false)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const elapsed = (performance.now() - start.current) / 1000
      const timeP = Math.min(1, elapsed / 1.8)
      const target = ready ? timeP : Math.min(0.85, timeP)
      setPct((p) => Math.max(p, p + (target - p) * 0.12))
      if (ready && timeP >= 1 && !done.current) {
        done.current = true
        setPct(1)
        window.setTimeout(() => {
          setGone(true)
          onDone()
        }, 350)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ready, onDone])

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          role="status"
          aria-live="polite"
          aria-label={`Loading ${Math.round(pct * 100)} percent`}
        >
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
            <LogoMark size={64} animate />
          </motion.div>
          <div className="mt-8 font-display text-xs tracking-[0.5em] text-fg-2">{brandConfig.model}</div>
          <div className="mt-10 h-px w-56 overflow-hidden bg-white/10">
            <div className="h-full bg-gradient-to-r from-volt to-energy" style={{ width: `${pct * 100}%` }} />
          </div>
          <div className="mt-4 font-display text-sm tabular-nums text-fg-2">{String(Math.round(pct * 100)).padStart(3, '0')}</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
