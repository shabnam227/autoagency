import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/** Run a callback on GSAP's ticker (synchronised with Lenis + ScrollTrigger), without React re-renders. */
export function useTicker(cb: (time: number) => void, active = true) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => {
    if (!active) return
    const fn = (t: number) => ref.current(t)
    gsap.ticker.add(fn)
    return () => gsap.ticker.remove(fn)
  }, [active])
}
