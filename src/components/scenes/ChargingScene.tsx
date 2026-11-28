import { CinematicSection, SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import LiveValue, { LiveVar } from '../ui/LiveValue'
import { anim } from '../../animations/animState'
import { chargingInfo } from '../../config/vehicleConfig'

export default function ChargingScene() {
  const C = 2 * Math.PI * 52
  return (
    <CinematicSection id="charging" label="Smart charging">
      <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/75 via-ink/30 to-transparent md:w-2/3" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:flex-row md:items-center md:px-10 md:pb-0 md:pt-0">
        <div className="max-w-lg">
          <SceneIndex id="charging" />
          <Headline lines={['Charge smart.', 'Drive further.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
          <FadeIn delay={0.2}>
            <dl className="hide-short mt-8 hidden max-w-md space-y-3 text-sm md:block">
              {[
                ['Standard charging', chargingInfo.standardDuration],
                ['Fast charging', chargingInfo.fastCharging],
                ['Charging cost', chargingInfo.chargingCost],
                ['Compatibility', chargingInfo.compatibility],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-4 border-t hairline pt-3">
                  <dt className="text-fg-2">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[130px_1fr] gap-4 border-t hairline pt-3">
                <dt className="text-fg-2">Battery protection</dt>
                <dd>{chargingInfo.protection.join(' · ')}</dd>
              </div>
            </dl>
          </FadeIn>
        </div>
        <LiveVar get={() => anim.charge} name="--c" className="short-scale interactive self-end md:absolute md:bottom-14 md:right-20">
          <div className="glass relative grid h-44 w-44 place-items-center rounded-full md:h-56 md:w-56">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="url(#cg)" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} style={{ strokeDashoffset: `calc(${C} * (1 - var(--c)))` }} />
              <defs>
                <linearGradient id="cg">
                  <stop offset="0" stopColor="#00BFFF" />
                  <stop offset="1" stopColor="#00E890" />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-center">
              <div className="font-display text-5xl font-bold tabular-nums">
                <LiveValue get={() => anim.charge * 100} />
                <span className="text-xl text-fg-2">%</span>
              </div>
              <div className="eyebrow mt-1 !text-[9px]">Illustrative</div>
            </div>
          </div>
        </LiveVar>
      </div>
    </CinematicSection>
  )
}
