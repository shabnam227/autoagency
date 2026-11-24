import { create } from 'zustand'
import type { PaintId } from '../config/vehicleConfig'

export type Tier = 'high' | 'medium' | 'low'
export type ShowroomView = 'free' | 'front' | 'rear' | 'side' | 'interior'

interface AppState {
  loaded: boolean
  canvasReady: boolean
  introDone: boolean
  webgl: boolean
  tier: Tier
  reducedMotion: boolean
  soundOn: boolean
  menuOpen: boolean
  activeScene: string
  inCinematic: boolean
  // customizer
  paint: PaintId
  headlightsUser: boolean
  exploded: boolean
  autoRotate: boolean
  view: ShowroomView
  zoom: number
  resetToken: number
  // passenger use-case scenario (scene 11)
  scenario: string
  // calculators tab (scene 17)
  calcTab: 'fare' | 'running' | 'earnings'
  // hotspots / modals
  hotspot: string | null
  modal: null | 'booking' | 'reservation' | 'dealer' | 'enquiry'
  set: (p: Partial<AppState>) => void
}

const prefersReduced =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const useAppStore = create<AppState>((set) => ({
  loaded: false,
  canvasReady: false,
  introDone: false,
  webgl: true,
  tier: 'high',
  reducedMotion: !!prefersReduced,
  soundOn: false,
  menuOpen: false,
  activeScene: 'hero',
  inCinematic: true,
  paint: 'green',
  headlightsUser: true,
  exploded: false,
  autoRotate: true,
  view: 'free',
  zoom: 1,
  resetToken: 0,
  scenario: 'office',
  calcTab: 'fare',
  hotspot: null,
  modal: null,
  set: (p) => set(p),
}))
