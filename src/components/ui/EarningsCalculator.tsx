import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useEarningsStore } from '../../store/useEarningsStore'
import { computeEarnings, type VehicleSide } from '../../config/earningsConfig'
import { defaultCurrency } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'
import { SliderField, AnimatedNumber } from './CalcField'

const c = defaultCurrency
const m = (v: number) => formatMoney(v, c)

/** Driver earnings calculator: estimated net operating earnings, conventional vs electric. */
export default function EarningsCalculator() {
  const s = useEarningsStore()
  const r = computeEarnings(s)
  const side = (k: 'conventional' | 'electric', title: string, accent: boolean) => {
    const v = s[k]
    const fields: { f: keyof VehicleSide; label: string; unit: string; min: number; max: number; step: number }[] = [
      { f: 'ridesPerDay', label: 'Rides per day', unit: 'rides', min: 1, max: 60, step: 1 },
      { f: 'avgFare', label: 'Average fare', unit: c.symbol, min: 10, max: 300, step: 1 },
      { f: 'maintenancePerMonth', label: 'Maintenance / month', unit: c.symbol, min: 0, max: 10000, step: 100 },
      { f: 'insurancePerMonth', label: 'Insurance / month', unit: c.symbol, min: 0, max: 5000, step: 50 },
      { f: 'emiPerMonth', label: 'Financing / EMI / month', unit: c.symbol, min: 0, max: 20000, step: 250 },
      { f: 'otherPerMonth', label: 'Other expenses / month', unit: c.symbol, min: 0, max: 10000, step: 100 },
    ]
    return (
      <fieldset className="rounded-2xl border hairline p-4">
        <legend className={`px-2 text-xs font-semibold uppercase tracking-wider ${accent ? 'text-volt' : 'text-fg-2'}`}>{title}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((x) => (
            <SliderField key={x.f} id={`earn-${k}-${x.f}`} label={x.label} unit={x.unit} value={v[x.f]} min={x.min} max={x.max} step={x.step} onChange={(n) => s.setSide(k, x.f, n)} />
          ))}
        </div>
      </fieldset>
    )
  }
  const fuel = s.fuelType
  const bars = [
    { label: 'Conventional', d: r.conventional, color: '#8a9bb0' },
    { label: 'Electric', d: r.electric, color: '#00E890' },
  ]
  const maxGross = Math.max(r.conventional.gross, r.electric.gross, 1) * s.workingDays
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="glass interactive rounded-3xl p-6 md:p-8">
        <div className="flex items-center justify-between">
          <h3 className="eyebrow">Your assumptions</h3>
          <button onClick={s.reset} className="flex items-center gap-1.5 text-xs text-fg-2 hover:text-fg focus-ring">
            <RotateCcw size={12} /> Reset
          </button>
        </div>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <SliderField id="earn-km" label="Daily driving distance" unit="km" value={s.dailyKm} min={10} max={300} step={5} onChange={(v) => s.setField('dailyKm', v)} />
          <SliderField id="earn-days" label="Working days per month" unit="days" value={s.workingDays} min={1} max={31} step={1} onChange={(v) => s.setField('workingDays', v)} />
          <div className="sm:col-span-2">
            <div className="flex rounded-full border hairline p-1 w-fit" role="radiogroup" aria-label="Conventional fuel">
              {(['cng', 'petrol'] as const).map((f) => (
                <button key={f} role="radio" aria-checked={fuel === f} onClick={() => s.setField('fuelType', f)} className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${fuel === f ? 'bg-volt text-ink' : 'text-fg-2'}`}>
                  {f === 'cng' ? 'CNG auto' : 'Petrol auto'}
                </button>
              ))}
            </div>
          </div>
          {fuel === 'cng' ? (
            <>
              <SliderField id="earn-cng" label="CNG price" unit={`${c.symbol}/kg`} value={s.cngPrice} min={40} max={150} step={1} onChange={(v) => s.setField('cngPrice', v)} />
              <SliderField id="earn-cngm" label="CNG mileage" unit="km/kg" value={s.cngMileage} min={10} max={60} step={1} onChange={(v) => s.setField('cngMileage', v)} />
            </>
          ) : (
            <>
              <SliderField id="earn-pet" label="Petrol price" unit={`${c.symbol}/L`} value={s.petrolPrice} min={50} max={200} step={1} onChange={(v) => s.setField('petrolPrice', v)} />
              <SliderField id="earn-petm" label="Petrol mileage" unit="km/L" value={s.petrolMileage} min={10} max={60} step={1} onChange={(v) => s.setField('petrolMileage', v)} />
            </>
          )}
          <SliderField id="earn-elec" label="Electricity cost" unit={`${c.symbol}/kWh`} value={s.electricityPrice} min={2} max={30} step={0.5} onChange={(v) => s.setField('electricityPrice', v)} />
          <SliderField id="earn-cons" label="EV energy use" unit="Wh/km" value={s.evConsumption} min={30} max={150} step={1} onChange={(v) => s.setField('evConsumption', v)} />
        </div>
        <div className="mt-6 grid gap-4">
          {side('conventional', 'Conventional auto', false)}
          {side('electric', 'Electric auto', true)}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="glass interactive rounded-3xl p-6 md:p-8" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h3 className="eyebrow">Estimated net operating earnings</h3>
            <span className="chip chip-warn">Estimate</span>
          </div>
          <table className="mt-5 w-full text-left text-sm">
            <thead className="text-xs text-fg-2">
              <tr>
                <th className="pb-2 font-normal" />
                <th className="pb-2 text-right font-normal">Conventional</th>
                <th className="pb-2 text-right font-normal text-volt">Electric</th>
                <th className="pb-2 text-right font-normal">Difference</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {(
                [
                  ['Daily', 'netDaily', r.diffDaily],
                  ['Monthly', 'netMonthly', r.diffMonthly],
                  ['Annual', 'netAnnual', r.diffAnnual],
                ] as const
              ).map(([l, k, diff]) => (
                <tr key={l} className="border-t hairline">
                  <td className="py-2.5 text-fg-2">{l}</td>
                  <td className="py-2.5 text-right font-display">
                    <AnimatedNumber value={r.conventional[k]} format={m} />
                  </td>
                  <td className="py-2.5 text-right font-display text-volt">
                    <AnimatedNumber value={r.electric[k]} format={m} />
                  </td>
                  <td className={`py-2.5 text-right font-display font-bold ${diff >= 0 ? 'text-gradient' : 'text-red-300'}`}>
                    <AnimatedNumber value={diff} format={(v) => `${v >= 0 ? '+' : ''}${m(v)}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 space-y-4" aria-label="Monthly breakdown chart">
            {bars.map((b) => {
              const gross = b.d.gross * s.workingDays
              const energy = b.d.energy * s.workingDays
              const fixed = b.d.fixedMonthly
              const net = Math.max(0, gross - energy - fixed)
              const w = (v: number) => `${(Math.max(0, v) / maxGross) * 100}%`
              return (
                <div key={b.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-fg-2">{b.label} · monthly</span>
                    <span className="font-display">gross {m(gross)}</span>
                  </div>
                  <div className="mt-1.5 flex h-4 overflow-hidden rounded-full bg-white/5">
                    <motion.div className="h-full" style={{ background: b.color }} animate={{ width: w(net) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} title="Net" />
                    <motion.div className="h-full bg-[#c8553d]" animate={{ width: w(energy) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} title="Energy" />
                    <motion.div className="h-full bg-[#4d6f8f]" animate={{ width: w(fixed) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} title="Fixed costs" />
                  </div>
                </div>
              )
            })}
            <div className="flex flex-wrap gap-4 text-[11px] text-fg-2">
              <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-3 rounded-sm bg-volt" /> Net</span>
              <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-3 rounded-sm bg-[#c8553d]" /> Fuel / charging</span>
              <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-3 rounded-sm bg-[#4d6f8f]" /> Maintenance, insurance, EMI, other</span>
            </div>
          </div>
          <details className="mt-5 text-xs text-fg-2">
            <summary className="cursor-pointer text-fg">How this is calculated</summary>
            <ul className="mt-3 list-disc space-y-1 pl-4">
              <li>Gross per day = rides per day × average fare</li>
              <li>Fuel cost per km = {fuel === 'cng' ? 'CNG price ÷ km per kg' : 'petrol price ÷ km per litre'} ({m(r.fuelPerKm)}/km); electric = Wh/km ÷ 1000 × electricity cost ({formatMoney(r.evPerKm, c, 2)}/km)</li>
              <li>Net per day = gross − energy cost − (monthly fixed costs ÷ working days)</li>
              <li>Monthly = daily × working days; annual = monthly × 12</li>
            </ul>
            <p className="mt-3">Estimates only, not guaranteed income or profit. Excludes taxes, permits, fines, tyre and battery replacement and anything you do not enter. Results depend on demand, pricing, tariffs and driving conditions.</p>
          </details>
        </div>
      </div>
    </div>
  )
}
