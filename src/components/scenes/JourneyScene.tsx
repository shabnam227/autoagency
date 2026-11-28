import { Armchair, Footprints, Zap, VolumeX, DoorOpen, CloudRain, Building2 } from 'lucide-react'
import { CinematicSection, SceneIndex, useSceneStep } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import { comfortHotspots } from '../../config/vehicleConfig'
import { useAppStore } from '../../store/useAppStore'

const icons = { seating: Armchair, legroom: Footprints, smooth: Zap, quiet: VolumeX, entry: DoorOpen, weather: CloudRain, urban: Building2 } as const
const views = ['Rear view', 'Front view', 'Side tracking', 'Waiting at the signal', 'Passenger cabin', "Driver's perspective", 'Aerial view', 'Rear chase']
const viewStops = [0, 0.08, 0.19, 0.31, 0.53, 0.61, 0.73, 0.87]

/** 08 — passenger comfort & journey: camera-view indicator + comfort features (also clickable 3D hotspots). */
export default function JourneyScene() {
  const view = useSceneStep('journey', viewStops)
  const active = useAppStore((s) => s.hotspot)
  const set = useAppStore((s) => s.set)
  return (
    <CinematicSection id="journey" label="Passenger comfort and journey">
      <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/70 via-ink/25 to-transparent md:w-1/2" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-14">
        <div className="max-w-xl">
          <SceneIndex id="journey" />
          <Headline lines={['More comfort.', 'Every kilometre.']} accent={[1]} className="text-[clamp(2.3rem,5.6vw,5.2rem)]" />
          <FadeIn delay={0.15}>
            <p className="hide-short mt-5 hidden max-w-md text-fg-2 md:block">Smooth electric acceleration, a quiet cabin and a covered ride through the city. Tap a feature, or the glowing points on the vehicle while it waits at the signal.</p>
          </FadeIn>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <ul className="hide-short interactive hidden max-w-md grid-cols-2 gap-2 md:grid" aria-label="Passenger comfort features">
            {comfortHotspots.map((h) => {
              const Icon = icons[h.id]
              const on = active === `comfort:${h.id}`
              return (
                <li key={h.id}>
                  <button
                    onClick={() => set({ hotspot: on ? null : `comfort:${h.id}` })}
                    className={`glass flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition hover:border-volt/50 focus-ring ${on ? '!border-volt/70 text-fg' : 'text-fg-2'}`}
                    aria-pressed={on}
                  >
                    <Icon size={15} className="shrink-0 text-volt" />
                    {h.title}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="glass w-fit rounded-full px-4 py-2 text-xs text-fg-2" aria-live="polite">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-volt align-middle" />
            Camera: <span className="text-fg">{views[Math.max(0, view)]}</span>
          </div>
        </div>
        <p className="hide-short absolute bottom-3 left-5 hidden text-[11px] text-fg-2/70 md:left-10 md:block">Comfort features describe design intent; dimensions and capacities are to be confirmed with verified specifications.</p>
      </div>
    </CinematicSection>
  )
}
