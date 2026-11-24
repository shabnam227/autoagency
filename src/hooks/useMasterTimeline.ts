import { useEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { buildMasterTimeline } from '../animations/masterTimeline'
import { timelineRegistry } from '../animations/registry'
import { useAppStore } from '../store/useAppStore'

/** Builds (and rebuilds on meaningful resizes) the master scroll timeline once content is ready. */
export function useMasterTimeline(container: React.RefObject<HTMLElement | null>, ready: boolean) {
  const reduced = useAppStore((s) => s.reducedMotion)
  useEffect(() => {
    const el = container.current
    if (!ready || !el) return
    ScrollTrigger.config({ ignoreMobileResize: true })
    const build = () =>
      buildMasterTimeline({
        container: el,
        smooth: reduced ? true : 0.9,
        onScene: (id) => {
          const st = useAppStore.getState()
          if (st.activeScene !== id) st.set({ activeScene: id, hotspot: null })
        },
      })
    let master = build()
    timelineRegistry.windows = master.windows
    const cinematic = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top+=1',
      onToggle: (self) => useAppStore.getState().set({ inCinematic: self.isActive }),
    })
    useAppStore.getState().set({ inCinematic: cinematic.isActive || window.scrollY < el.offsetHeight })

    let w = window.innerWidth
    let h = window.innerHeight
    let timer = 0
    const onResize = () => {
      if (Math.abs(window.innerWidth - w) < 2 && Math.abs(window.innerHeight - h) < 150) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        w = window.innerWidth
        h = window.innerHeight
        master.kill()
        ScrollTrigger.refresh()
        master = build()
        timelineRegistry.windows = master.windows
      }, 250)
    }
    window.addEventListener('resize', onResize)
    // content-height sections (calculator, specs) may change height (accordions, fonts): rebuild when it does
    let lastHeight = el.offsetHeight
    const heightWatch = () => {
      if (Math.abs(el.offsetHeight - lastHeight) > 40) {
        lastHeight = el.offsetHeight
        h = -999
        onResize()
      }
    }
    const interval = window.setInterval(heightWatch, 1000)
    return () => {
      window.removeEventListener('resize', onResize)
      window.clearInterval(interval)
      window.clearTimeout(timer)
      cinematic.kill()
      master.kill()
    }
  }, [container, ready, reduced])
}
