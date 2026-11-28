import { Info } from 'lucide-react'
import { CinematicSection, SceneIndex, useSceneStep } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import LiveValue, { LiveVar } from '../ui/LiveValue'
import { anim } from '../../animations/animState'
import { fareDemo, fareFor } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'

/** 09 — conventional vs electric fare comparison (illustrative). */
export default function FareScene() {
  const p = fareDemo.preset
  const c = p.currency
  const conv = fareFor(fareDemo.distanceKm, p.conventional)
  const ev = fareFor(fareDemo.distanceKm, p.electric)
  const saving = conv - ev
  const pct = (saving / conv) * 100
  const step = useSceneStep('fare', [0.82])
  const done = step >= 0
  return (
    <CinematicSection id="fare" label="Fare comparison">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-ink/70 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="max-w-xl">
            <SceneIndex id="fare" />
            <Headline lines={['Same journey.', 'Lower fare.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
            <FadeIn delay={0.15}>
              <p className="hide-short mt-5 max-w-md text-fg-2 md:text-lg">Lower operating costs can make everyday mobility more affordable.</p>
            </FadeIn>
          </div>
          <div className="hide-short glass hidden w-72 rounded-2xl p-5 md:mt-[26vh] md:block" aria-label="Demonstration journey">
            <div className="eyebrow !text-[10px]">Demonstration journey</div>
            <div className="mt-3 font-display text-4xl font-bold tabular-nums">
              <LiveValue get={() => fareDemo.distanceKm * anim.fareProg} format={(v) => v.toFixed(1)} />
              <span className="ml-1 text-base font-medium text-fg-2">/ {fareDemo.distanceKm} km</span>
            </div>
            <LiveVar get={() => anim.fareProg} name="--p" className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
              <div className="h-full origin-left rounded-full bg-gradient-to-r from-energy to-volt" style={{ transform: 'scaleX(var(--p, 0))' }} />
            </LiveVar>
            <p className="mt-3 text-[11px] leading-relaxed text-fg-2">Both vehicles start together and cover the same route under the same demonstration conditions.</p>
          </div>
        </div>

        <div className={`interactive transition-all duration-700 ${done ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`} aria-live="polite">
          <div className="short-scale glass mx-auto max-w-3xl rounded-3xl p-5 md:p-7">
            <div className="grid grid-cols-3 items-end gap-4 text-center">
              <div>
                <div className="text-xs text-fg-2">Conventional auto</div>
                <div className="mt-1 font-display text-[clamp(1.6rem,3.6vw,2.6rem)] font-bold tabular-nums text-fg-2">{formatMoney(conv, c)}</div>
              </div>
              <div>
                <div className="text-xs text-volt">NOVA E3 electric</div>
                <div className="mt-1 font-display text-[clamp(1.6rem,3.6vw,2.6rem)] font-bold tabular-nums">{formatMoney(ev, c)}</div>
              </div>
              <div>
                <div className="text-xs text-fg-2">Passenger saves</div>
                <div className="text-gradient mt-1 font-display text-[clamp(1.6rem,3.6vw,2.6rem)] font-bold tabular-nums">
                  {formatMoney(saving, c)} <span className="text-[0.55em]">({pct.toFixed(0)}%)</span>
                </div>
              </div>
            </div>
            <p className="mt-4 flex gap-2 text-[11px] leading-relaxed text-fg-2">
              <Info size={13} className="mt-0.5 shrink-0 text-energy" />
              <span>
                {fareDemo.note} {fareDemo.explainer}
              </span>
            </p>
          </div>
        </div>
      </div>
    </CinematicSection>
  )
}
