import { useRef } from 'react'
import { useTicker } from '../../hooks/useTicker'

export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useTicker(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? window.scrollY / max : 0
    if (bar.current) bar.current.style.transform = `scaleX(${p})`
  })
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-white/5" aria-hidden="true">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-volt to-energy" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}
