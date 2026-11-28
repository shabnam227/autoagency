import { CinematicSection, SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import { LiveVar } from '../ui/LiveValue'
import { anim } from '../../animations/animState'

const legend = [
  { label: 'Electric autos on duty', swatch: 'bg-volt' },
  { label: 'Passenger routes', swatch: 'bg-gradient-to-r from-energy to-volt' },
  { label: 'Pickup & drop-off points', swatch: 'bg-volt rounded-full' },
  { label: 'Charging hubs', swatch: 'bg-energy/70' },
]

/** 18 — smart-city electric mobility network (visualisation, not live data). */
export default function NetworkScene() {
  return (
    <CinematicSection id="network" label="Smart city mobility network">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-ink/70 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-12">
        <div className="max-w-2xl">
          <SceneIndex id="network" />
          <Headline lines={['Connecting people.', 'Transforming cities.']} accent={[1]} className="text-[clamp(2.1rem,5.2vw,4.8rem)]" />
          <FadeIn delay={0.15}>
            <p className="hide-short mt-5 max-w-md text-fg-2 md:text-lg">A smarter electric mobility ecosystem for everyday urban transportation.</p>
          </FadeIn>
        </div>
        <LiveVar get={() => anim.netAerial} name="--a" style={{ opacity: 'var(--a, 0)' } as React.CSSProperties}>
          <ul className="short-scale glass w-fit space-y-2 rounded-2xl p-4 text-xs text-fg-2" aria-label="Map legend">
            {legend.map((l) => (
              <li key={l.label} className="flex items-center gap-2.5">
                <span className={`inline-block h-2 w-5 rounded-sm ${l.swatch}`} />
                {l.label}
              </li>
            ))}
            <li className="pt-1 text-[10px] text-fg-2/70">Illustrative visualisation — not live fleet data.</li>
          </ul>
        </LiveVar>
      </div>
    </CinematicSection>
  )
}
