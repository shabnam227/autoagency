import { useRef } from 'react'
import { Sun, Sunrise, Sunset, BatteryCharging } from 'lucide-react'
import { CinematicSection, SceneIndex, useSceneStep } from './Section'
import Headline from '../ui/Headline'
import LiveValue, { LiveVar } from '../ui/LiveValue'
import { anim } from '../../animations/animState'
import { dayInLifeTotals } from '../../config/earningsConfig'
import { defaultCurrency } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'
import { useTicker } from '../../hooks/useTicker'

const parts = [
  { label: 'Morning', note: 'Dashboard check · start of shift', icon: Sunrise },
  { label: 'Afternoon', note: 'Office workers · shoppers', icon: Sun },
  { label: 'Evening', note: 'Final trip · back to charge', icon: Sunset },
]

/** 13 — a complete day in the life of an electric auto driver (example figures). */
export default function DayInLifeScene() {
  const part = useSceneStep('dayinlife', [0, 0.3, 0.63])
  const T = dayInLifeTotals()
  const c = defaultCurrency
  const k = () => anim.dayProg
  const statsRef = useRef<HTMLDivElement>(null)
  // on phones the summary card replaces the running counters (same place, no overlap)
  useTicker(() => {
    const el = statsRef.current
    if (!el) return
    const o = window.innerWidth < 768 ? String(1 - anim.daySummary) : '1'
    if (el.style.opacity !== o) el.style.opacity = o
  })
  const stats = [
    { label: 'Journeys', get: () => T.journeys * k(), fmt: (v: number) => String(Math.round(v)) },
    { label: 'Passengers', get: () => T.passengers * k(), fmt: (v: number) => String(Math.round(v)) },
    { label: 'Distance', get: () => T.distanceKm * k(), fmt: (v: number) => `${Math.round(v)} km` },
    { label: 'Fares collected', get: () => T.fareCollected * k(), fmt: (v: number) => formatMoney(v, c) },
  ]
  return (
    <CinematicSection id="dayinlife" label="A day in the life of an electric auto driver">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-ink/70 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-12">
        <div className="flex flex-col justify-between gap-5 md:flex-row">
          <div className="max-w-xl">
            <SceneIndex id="dayinlife" />
            <Headline lines={['One auto.', 'Countless opportunities.']} accent={[1]} className="text-[clamp(2.1rem,5.2vw,4.8rem)]" />
          </div>
          <ol className="flex gap-2 self-start" aria-label="Time of day">
            {parts.map((p, i) => (
              <li key={p.label} className={`glass flex items-center gap-2 rounded-full px-3 py-1.5 text-xs transition-all duration-500 ${part === i ? 'text-fg !border-volt/60' : 'text-fg-2 opacity-60'}`} aria-current={part === i ? 'step' : undefined}>
                <p.icon size={13} className={part === i ? 'text-volt' : ''} />
                <span>{p.label}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="interactive relative flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div ref={statsRef} className="short-scale glass grid w-full max-w-xl grid-cols-2 gap-x-6 gap-y-3 rounded-2xl p-5 sm:grid-cols-4" aria-label="Running totals for the example day">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-[10px] uppercase tracking-wider text-fg-2">{s.label}</div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                  <LiveValue get={s.get} format={s.fmt} />
                </div>
              </div>
            ))}
            <p className="col-span-full text-[10px] text-fg-2/80">{parts[Math.max(0, part)].note} · example figures</p>
          </div>
          <LiveVar get={() => anim.daySummary} name="--s" className="absolute inset-x-0 bottom-0 w-full max-w-sm md:static" style={{ opacity: 'var(--s, 0)', transform: 'translateY(calc((1 - var(--s, 0)) * 20px))' } as React.CSSProperties}>
            <div className="short-scale glass rounded-2xl p-5" role="region" aria-label="Daily summary">
              <div className="flex items-center justify-between">
                <h3 className="eyebrow !text-[10px]">Daily summary · example</h3>
                <BatteryCharging size={16} className="text-volt" />
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                {[
                  ['Total journeys', String(T.journeys)],
                  ['Passengers transported', String(T.passengers)],
                  ['Distance', `${T.distanceKm} km`],
                  ['Fares collected', formatMoney(T.fareCollected, c)],
                  ['Energy consumed', `${T.energyKwh.toFixed(1)} kWh`],
                  ['Est. charging expense', formatMoney(T.chargingCost, c)],
                ].map(([a, b]) => (
                  <div key={a} className="flex justify-between gap-3">
                    <dt className="text-fg-2">{a}</dt>
                    <dd className="font-display tabular-nums">{b}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t hairline pt-2">
                  <dt>Est. earnings after charging</dt>
                  <dd className="text-gradient font-display font-bold tabular-nums">{formatMoney(T.earningsAfterCharging, c)}</dd>
                </div>
              </dl>
              <p className="mt-3 text-[10px] leading-relaxed text-fg-2/80">{T.note} Excludes maintenance, insurance, financing and other costs.</p>
            </div>
          </LiveVar>
        </div>
      </div>
    </CinematicSection>
  )
}
