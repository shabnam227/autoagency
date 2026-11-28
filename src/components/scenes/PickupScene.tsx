import { Check, MapPin } from 'lucide-react'
import { CinematicSection, SceneIndex, useSceneStep } from './Section'
import Headline, { FadeIn } from '../ui/Headline'

const steps = ['Finding an auto', 'Auto arriving', 'Passenger pickup', 'Ready to ride', 'Trip started']
const stops = [0, 0.14, 0.44, 0.86, 0.93]

/** 07 — passenger pickup with an animated trip-status tracker. */
export default function PickupScene() {
  const step = useSceneStep('pickup', stops)
  return (
    <CinematicSection id="pickup" label="Passenger pickup">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-ink/70 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-14">
        <div className="max-w-2xl">
          <SceneIndex id="pickup" />
          <Headline lines={['Every journey begins', 'with a better ride.']} accent={[1]} className="text-[clamp(2.1rem,5.2vw,4.8rem)]" />
          <FadeIn delay={0.15}>
            <p className="hide-short mt-5 max-w-md text-fg-2 md:text-lg">Smart, comfortable and affordable electric transportation for everyday journeys.</p>
          </FadeIn>
        </div>
        <div className="short-scale glass interactive w-full max-w-sm rounded-2xl p-5" role="status" aria-live="polite" aria-label="Trip status">
          <div className="flex items-center justify-between">
            <span className="eyebrow !text-[10px]">Trip status · demo</span>
            <span className="flex items-center gap-1.5 text-[11px] text-fg-2">
              <MapPin size={12} className="text-volt" /> Bus stop, Main Avenue
            </span>
          </div>
          <ol className="mt-4 space-y-2.5">
            {steps.map((s, i) => {
              const done = step > i
              const now = step === i
              return (
                <li key={s} className={`flex items-center gap-3 text-sm transition-colors duration-500 ${now ? 'text-fg' : done ? 'text-fg-2' : 'text-fg-2/50'}`}>
                  <span className={`relative grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all duration-500 ${done ? 'border-volt bg-volt text-ink' : now ? 'border-volt' : 'border-white/20'}`}>
                    {done ? <Check size={12} /> : now ? <span className="h-2 w-2 animate-pulse rounded-full bg-volt" /> : null}
                  </span>
                  {s}
                </li>
              )
            })}
          </ol>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full bg-gradient-to-r from-energy to-volt transition-[width] duration-700" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
          </div>
        </div>
      </div>
    </CinematicSection>
  )
}
