/**
 * Master scroll controller.
 * Builds one paused GSAP timeline from the per-scene builders, positioned by the measured DOM
 * sections (1 timeline unit = 1 viewport height of scroll), then scrubs it with ScrollTrigger.
 * Because every scene tweens the shared `anim` state on one timeline, scrolling up reverses
 * everything deterministically.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { anim, resetAnimState } from './animState'
import type { SceneBuilder, SceneWindow } from './types'
import { assemblyScene } from './assemblyAnimation'
import { driverScene } from './driverAnimation'
import { drivingScene } from './drivingAnimation'
import { chargingScene } from './chargingAnimation'
import {
  heroScene,
  technologyScene,
  interiorScene,
  customizeScene,
  performanceScene,
  savingsScene,
  sustainabilityScene,
  finalScene,
} from './sceneAnimations'
import { pickupScene, journeyScene, fareScene, dropoffScene, usecaseScene, earningsScene, dayInLifeScene, networkScene } from './storyAnimation'
import { scenes } from '../config/sceneConfig'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scenes whose timeline spans only the pinned part of the section (height − 1 viewport), so every
 * beat — including overlays tied to late fractions — happens while the overlay is still on screen.
 * The final viewport of scroll then holds the end state while the section scrolls away.
 */
const PINNED_SPAN = new Set(['pickup', 'journey', 'fare', 'dropoff', 'usecases', 'earnings', 'dayinlife', 'network'])

const builders: Record<string, SceneBuilder> = {
  hero: heroScene,
  assembly: assemblyScene,
  technology: technologyScene,
  interior: interiorScene,
  driver: driverScene,
  driving: drivingScene,
  pickup: pickupScene,
  journey: journeyScene,
  fare: fareScene,
  dropoff: dropoffScene,
  usecases: usecaseScene,
  earnings: earningsScene,
  dayinlife: dayInLifeScene,
  charging: chargingScene,
  customize: customizeScene,
  performance: performanceScene,
  savings: savingsScene,
  network: networkScene,
  sustainability: sustainabilityScene,
  final: finalScene,
}

export interface MasterOptions {
  container: HTMLElement
  smooth: number | boolean
  onScene: (id: string, index: number) => void
}

export function buildMasterTimeline({ container, smooth, onScene }: MasterOptions) {
  const vh = window.innerHeight
  const total = Math.max(1, (container.offsetHeight - vh) / vh)
  const windows: SceneWindow[] = []
  const cTop = container.getBoundingClientRect().top + window.scrollY
  scenes.forEach((sc) => {
    const el = document.getElementById(sc.id)
    if (!el) return
    const r = el.getBoundingClientRect()
    const s = (r.top + window.scrollY - cTop) / vh
    // never extend past the end of the scrollable range (the last scene would otherwise force the
    // whole timeline to be time-scaled, drifting every scene slightly out of sync with its section)
    const d = Math.max(0.5, Math.min(r.height / vh - (PINNED_SPAN.has(sc.id) ? 1 : 0), total - s))
    windows.push({ id: sc.id, s, d, at: (f) => s + f * d, len: (f) => Math.max(0.0001, f * d) })
  })

  resetAnimState()
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
  windows.forEach((w) => builders[w.id]?.(tl, w))
  // pad timeline so its duration maps exactly to scroll distance (1 unit = 1 vh)
  tl.set({}, {}, total)
  if (tl.duration() > total) tl.duration(total) // never happens with well-formed builders

  let current = -1
  const st = ScrollTrigger.create({
    trigger: container,
    start: 'top top',
    end: 'bottom bottom',
    animation: tl,
    scrub: smooth,
    onUpdate: (self) => {
      anim.time = self.progress * total
      let idx = 0
      for (let i = 0; i < windows.length; i++) if (anim.time >= windows[i].s - 0.5) idx = i
      if (idx !== current) {
        current = idx
        onScene(windows[idx].id, idx)
      }
    },
  })
  return {
    tl,
    st,
    windows,
    kill() {
      st.kill()
      tl.kill()
    },
  }
}
