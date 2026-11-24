import { useRef } from 'react'
import { anim } from '../../animations/animState'
import { useTicker } from '../../hooks/useTicker'

/** Fade-to-black for scene cuts + dimming behind content-heavy sections. */
export default function ScreenFX() {
  const fade = useRef<HTMLDivElement>(null)
  const dim = useRef<HTMLDivElement>(null)
  useTicker(() => {
    if (fade.current) fade.current.style.opacity = String(anim.fade)
    if (dim.current) dim.current.style.opacity = String(anim.dim)
  })
  return (
    <>
      <div ref={dim} className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-ink/70 via-ink/80 to-ink/90" style={{ opacity: 0 }} />
      <div ref={fade} className="pointer-events-none fixed inset-0 z-[3] bg-black" style={{ opacity: 0 }} />
    </>
  )
}
