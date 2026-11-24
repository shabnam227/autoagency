import { motion } from 'framer-motion'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useFareStore, computeFares, formatMoney } from '../../store/useFareStore'
import { currencies, regionPresets, type FareModel } from '../../config/fareConfig'
import { SliderField, AnimatedNumber } from './CalcField'

/**
 * Passenger fare calculator (estimate). Separate from the vehicle running-cost calculator.
 * The distance slider also drives the 3D route demonstration behind this section.
 */
export default function FareCalculator() {
  const s = useFareStore()
  const r = computeFares(s)
  const c = s.currency
  const m = (v: number, d = 0) => formatMoney(v, c, d)
  const max = Math.max(r.conv, r.ev, 1)
  const model = (side: 'conventional' | 'electric', title: string, accent: boolean) => {
    const f = s[side]
    const fields: { k: keyof FareModel; label: string; unit: string; min: number; max: number; step: number }[] = [
      { k: 'base', label: 'Base fare', unit: c.symbol, min: 0, max: 200, step: 1 },
      { k: 'perKm', label: 'Per-km rate', unit: `${c.symbol}/km`, min: 0, max: 60, step: 0.5 },
      { k: 'includedKm', label: 'Km included in base', unit: 'km', min: 0, max: 5, step: 0.5 },
      { k: 'minimum', label: 'Minimum fare (optional)', unit: c.symbol, min: 0, max: 200, step: 1 },
    ]
    return (
      <fieldset className="rounded-2xl border hairline p-4">
        <legend className={`px-2 text-xs font-semibold uppercase tracking-wider ${accent ? 'text-volt' : 'text-fg-2'}`}>{title}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((x) => (
            <SliderField key={x.k} id={`fare-${side}-${x.k}`} label={x.label} unit={x.unit} value={f[x.k]} min={x.min} max={x.max} step={x.step} onChange={(v) => s.setModel(side, x.k, v)} />
          ))}
        </div>
      </fieldset>
    )
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="glass interactive rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="eyebrow">Your journey</h3>
          <button onClick={s.reset} className="flex items-center gap-1.5 text-xs text-fg-2 hover:text-fg focus-ring">
            <RotateCcw size={12} /> Reset
          </button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="fare-pickup">Pickup location</label>
            <input id="fare-pickup" value={s.pickup} maxLength={40} onChange={(e) => s.set({ pickup: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="fare-dest">Destination</label>
            <input id="fare-dest" value={s.destination} maxLength={40} onChange={(e) => s.set({ destination: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="fare-preset">Regional pricing</label>
            <select id="fare-preset" value={s.presetId} onChange={(e) => s.applyPreset(e.target.value)}>
              {regionPresets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
              {s.presetId === 'custom' && <option value="custom">Custom (edited)</option>}
            </select>
          </div>
          <div className="field">
            <label htmlFor="fare-currency">Currency</label>
            <select id="fare-currency" value={c.code} onChange={(e) => s.set({ currency: currencies.find((x) => x.code === e.target.value) ?? c })}>
              {currencies.map((x) => (
                <option key={x.code} value={x.code}>
                  {x.code} ({x.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <SliderField id="fare-km" label="Journey distance" unit="km" value={s.distanceKm} min={0.5} max={25} step={0.5} onChange={(v) => s.set({ distanceKm: v })} />
          <SliderField id="fare-jpd" label="Journeys per day" unit="trips" value={s.journeysPerDay} min={1} max={10} step={1} onChange={(v) => s.set({ journeysPerDay: v })} />
          <SliderField id="fare-days" label="Travel days / month" unit="days" value={s.daysPerMonth} min={1} max={31} step={1} onChange={(v) => s.set({ daysPerMonth: v })} />
        </div>
        <div className="mt-6 grid gap-4">
          {model('conventional', 'Conventional auto fare', false)}
          {model('electric', 'Electric auto fare', true)}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="glass interactive rounded-3xl p-6 md:p-8" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2 font-display text-lg font-semibold">
            {s.pickup || 'Pickup'} <ArrowRight size={16} className="text-volt" /> {s.destination || 'Destination'}
            <span className="ml-auto chip chip-warn">Estimate</span>
          </div>
          <div className="mt-5 space-y-4">
            {[
              { label: 'Conventional auto', v: r.conv, color: '#7d8796' },
              { label: 'Electric auto', v: r.ev, color: '#00E890' },
            ].map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-sm">
                  <span className="text-fg-2">{b.label}</span>
                  <AnimatedNumber value={b.v} format={(v) => m(v)} className="font-display text-lg font-semibold tabular-nums" />
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/5">
                  <motion.div className="h-full rounded-full" style={{ background: b.color }} animate={{ width: `${(b.v / max) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ['Per journey', r.perJourney],
              ['Daily', r.daily],
              ['Monthly', r.monthly],
              ['Annual', r.annual],
            ].map(([k, v]) => (
              <div key={k as string}>
                <div className="text-xs text-fg-2">{k as string} savings</div>
                <AnimatedNumber value={v as number} format={(x) => m(x)} className={`mt-1 block font-display text-2xl font-bold tabular-nums ${(v as number) >= 0 ? 'text-gradient' : 'text-red-300'}`} />
              </div>
            ))}
            <div>
              <div className="text-xs text-fg-2">Difference</div>
              <AnimatedNumber value={r.pct} format={(x) => `${x.toFixed(0)}%`} className="mt-1 block font-display text-2xl font-bold tabular-nums" />
            </div>
          </div>
          <details className="mt-5 text-xs text-fg-2">
            <summary className="cursor-pointer text-fg">How this is calculated</summary>
            <ul className="mt-3 list-disc space-y-1 pl-4">
              <li>Fare = max(minimum fare, base fare + max(0, distance − km included) × per-km rate)</li>
              <li>Daily savings = (conventional fare − electric fare) × journeys per day</li>
              <li>Monthly = daily × travel days; annual = monthly × 12</li>
            </ul>
            <p className="mt-3">This is an estimate with illustrative default fares. Actual fares are set by operators and local regulation, and may include waiting time, night charges or surcharges. Lower running costs can enable lower fares but do not guarantee them.</p>
          </details>
        </div>
        <p className="px-2 text-xs text-fg-2">The 3D route behind this panel follows your journey distance: both autos drive the same route while their fares count up.</p>
      </div>
    </div>
  )
}
