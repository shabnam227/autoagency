import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setLenis } from '../utils/scroll'

gsap.registerPlugin(ScrollTrigger)

/** Lenis smooth scrolling wired into GSAP's ticker; disabled in reduced-motion mode. */
export function useLenis(enabled: boolean) {
  useEffect(() => {
    if (!enabled) {
      setLenis(null)
      return
    }
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.2 })
    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      setLenis(null)
    }
  }, [enabled])
}
