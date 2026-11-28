import { useRef } from 'react'
import { Check } from 'lucide-react'
import { CinematicSection, SceneIndex } from './Section'
import Headline from '../ui/Headline'
import { anim } from '../../animations/animState'
import { useTicker } from '../../hooks/useTicker'

const checks = [
  { label: 'Driver seated', get: () => anim.driverEnter >= 0.99 },
  { label: 'Hands on controls', get: () => anim.driverGrip > 0.95 },
  { label: 'Dashboard active', get: () => anim.dashboard > 0.9 },
  { label: 'Headlights on', get: () => anim.headlights > 0.9 && anim.driverGrip > 0.9 },
  { label: 'Motor ready', get: () => anim.motorOn > 0.9 },
]

export default function DriverScene() {
  const refs = useRef<(HTMLLIElement | null)[]>([])
  useTicker(() => {
    checks.forEach((c, i) => refs.current[i]?.classList.toggle('is-on', c.get()))
  })
  return (
    <CinematicSection id="driver" label="Driver enters the vehicle">
      <div className="mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-14">
        <div className="max-w-xl">
          <SceneIndex id="driver" />
          <Headline lines={['Ready for', 'every journey.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
        </div>
        <ul className="short-scale glass interactive w-fit rounded-2xl p-5 text-sm" aria-label="Vehicle start-up sequence">
          {checks.map((c, i) => (
            <li key={c.label} ref={(el) => void (refs.current[i] = el)} className="group flex items-center gap-3 py-1.5 text-fg-2 transition-colors [&.is-on]:text-fg">
              <span className="grid h-5 w-5 place-items-center rounded-full border border-white/20 transition group-[.is-on]:border-volt group-[.is-on]:bg-volt group-[.is-on]:text-ink">
                <Check size={12} className="opacity-0 transition group-[.is-on]:opacity-100" />
              </span>
              {c.label}
            </li>
          ))}
          <li className="mt-2 text-[11px] text-fg-2/70">Placeholder character — production rig pending.</li>
        </ul>
      </div>
    </CinematicSection>
  )
}
