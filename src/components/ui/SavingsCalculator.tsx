import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useCalcStore, computeCosts } from '../../store/useCalcStore'
import { calculatorDefaults } from '../../config/calculatorConfig'

const cur = calculatorDefaults.currency
const money = (v: number) => `${cur}${Math.round(v).toLocaleString('en-IN')}`

type Key = 'dailyKm' | 'workingDays' | 'petrolPrice' | 'petrolMileage' | 'cngPrice' | 'cngMileage' | 'electricityPrice' | 'evConsumption' | 'priceDifference'
const inputs: { k: Key; label: string; unit: string; min: number; max: number; step: number }[] = [
  { k: 'dailyKm', label: 'Daily driving distance', unit: 'km', min: 10, max: 300, step: 5 },
  { k: 'workingDays', label: 'Working days per month', unit: 'days', min: 1, max: 31, step: 1 },
  { k: 'petrolPrice', label: 'Petrol price', unit: `${cur}/L`, min: 50, max: 200, step: 1 },
  { k: 'petrolMileage', label: 'Petrol auto mileage', unit: 'km/L', min: 10, max: 60, step: 1 },
  { k: 'cngPrice', label: 'CNG price', unit: `${cur}/kg`, min: 40, max: 150, step: 1 },
  { k: 'cngMileage', label: 'CNG auto mileage', unit: 'km/kg', min: 10, max: 60, step: 1 },
  { k: 'electricityPrice', label: 'Electricity price', unit: `${cur}/kWh`, min: 2, max: 25, step: 0.5 },
  { k: 'evConsumption', label: 'EV energy consumption', unit: 'Wh/km', min: 30, max: 150, step: 1 },
  { k: 'priceDifference', label: 'Purchase price difference (optional)', unit: cur, min: 0, max: 300000, step: 5000 },
]

export default function SavingsCalculator() {
  const s = useCalcStore()
  const c = computeCosts(s)
  const base = s.baseline
  const monthlySaving = c.monthly[base] - c.monthly.ev
  const annualSaving = monthlySaving * 12
  const payback = s.priceDifference > 0 && monthlySaving > 0 ? s.priceDifference / monthlySaving : null
  const maxMonthly = Math.max(c.monthly.petrol, c.monthly.cng, c.monthly.ev, 1)
  const bars = [
    { k: 'petrol' as const, label: 'Petrol auto', color: '#7d8796' },
    { k: 'cng' as const, label: 'CNG auto', color: '#4d6f8f' },
    { k: 'ev' as const, label: 'Electric auto', color: '#00E890' },
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      <div className="glass interactive rounded-3xl p-6 md:p-8">
        <div className="flex items-center justify-between">
          <h3 className="eyebrow">Your assumptions</h3>
          <button onClick={s.reset} className="flex items-center gap-1.5 text-xs text-fg-2 hover:text-fg focus-ring">
            <RotateCcw size={12} /> Reset
          </button>
        </div>
        <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {inputs.map((i) => {
            const v = s[i.k]
            const fill = ((v - i.min) / (i.max - i.min)) * 100
            return (
              <div key={i.k} className={i.k === 'priceDifference' ? 'sm:col-span-2' : ''}>
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor={`calc-${i.k}`} className="text-sm text-fg-2">
                    {i.label}
                  </label>
                  <span className="flex items-baseline gap-1">
                    <input
                      type="number"
                      aria-label={`${i.label} value`}
                      className="w-20 rounded-md border border-white/10 bg-transparent px-2 py-0.5 text-right font-display text-sm tabular-nums focus:border-volt focus:outline-none"
                      value={v}
                      min={i.min}
                      max={i.max}
                      step={i.step}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value)
                        if (!isNaN(n)) s.setField(i.k, Math.max(0, n))
                      }}
                    />
                    <span className="text-[11px] text-fg-2">{i.unit}</span>
                  </span>
                </div>
                <input
                  id={`calc-${i.k}`}
                  type="range"
                  className="mt-3"
                  min={i.min}
                  max={i.max}
                  step={i.step}
                  value={Math.min(i.max, Math.max(i.min, v))}
                  style={{ '--fill': `${Math.min(100, Math.max(0, fill))}%` } as React.CSSProperties}
                  onChange={(e) => s.setField(i.k, parseFloat(e.target.value))}
                />
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="glass interactive rounded-3xl p-6 md:p-8" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="eyebrow">Estimated savings vs</h3>
            <div className="flex rounded-full border hairline p-1" role="radiogroup" aria-label="Compare against">
              {(['cng', 'petrol'] as const).map((b) => (
                <button key={b} role="radio" aria-checked={base === b} onClick={() => s.setBaseline(b)} className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${base === b ? 'bg-volt text-ink' : 'text-fg-2'}`}>
                  {b === 'cng' ? 'CNG' : 'Petrol'}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div>
              <div className="text-xs text-fg-2">Monthly</div>
              <div className={`mt-1 font-display text-[clamp(1.8rem,4vw,3rem)] font-bold tabular-nums ${monthlySaving >= 0 ? 'text-gradient' : 'text-red-300'}`}>{money(monthlySaving)}</div>
            </div>
            <div>
              <div className="text-xs text-fg-2">Annual</div>
              <div className={`mt-1 font-display text-[clamp(1.8rem,4vw,3rem)] font-bold tabular-nums ${annualSaving >= 0 ? 'text-gradient' : 'text-red-300'}`}>{money(annualSaving)}</div>
            </div>
          </div>
          <div className="mt-4 text-sm text-fg-2">
            {payback !== null ? (
              <>
                Estimated payback of the price difference: <strong className="text-fg">{payback < 1 ? '< 1 month' : `${payback.toFixed(1)} months`}</strong>
              </>
            ) : s.priceDifference > 0 ? (
              'No payback with these assumptions (running costs are not lower).'
            ) : (
              'Add a purchase price difference to estimate a payback period.'
            )}
          </div>
        </div>

        <div className="glass rounded-3xl p-6 md:p-8">
          <h3 className="eyebrow">Monthly running cost</h3>
          <div className="mt-6 space-y-5">
            {bars.map((b) => (
              <div key={b.k}>
                <div className="flex justify-between text-sm">
                  <span className="text-fg-2">{b.label}</span>
                  <span className="font-display tabular-nums">{money(c.monthly[b.k])}</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/5">
                  <motion.div className="h-full rounded-full" style={{ background: b.color }} animate={{ width: `${(c.monthly[b.k] / maxMonthly) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
                </div>
              </div>
            ))}
          </div>
          <table className="mt-6 w-full text-left text-xs">
            <caption className="sr-only">Running cost comparison</caption>
            <thead className="text-fg-2">
              <tr>
                <th className="py-2 font-normal">Cost</th>
                <th className="py-2 text-right font-normal">Petrol</th>
                <th className="py-2 text-right font-normal">CNG</th>
                <th className="py-2 text-right font-normal text-volt">Electric</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {(
                [
                  ['Per km', 'perKm'],
                  ['Daily', 'daily'],
                  ['Monthly', 'monthly'],
                  ['Annual', 'annual'],
                ] as const
              ).map(([l, k]) => (
                <tr key={k} className="border-t hairline">
                  <td className="py-2 text-fg-2">{l}</td>
                  <td className="py-2 text-right">{k === 'perKm' ? `${cur}${c[k].petrol.toFixed(2)}` : money(c[k].petrol)}</td>
                  <td className="py-2 text-right">{k === 'perKm' ? `${cur}${c[k].cng.toFixed(2)}` : money(c[k].cng)}</td>
                  <td className="py-2 text-right text-volt">{k === 'perKm' ? `${cur}${c[k].ev.toFixed(2)}` : money(c[k].ev)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <details className="mt-5 text-xs text-fg-2">
            <summary className="cursor-pointer text-fg">How this is calculated</summary>
            <ul className="mt-3 list-disc space-y-1 pl-4">
              <li>Petrol cost/km = petrol price ÷ mileage (km/L)</li>
              <li>CNG cost/km = CNG price ÷ mileage (km/kg)</li>
              <li>Electric cost/km = consumption (Wh/km) ÷ 1000 × electricity price</li>
              <li>Monthly = cost/km × daily km × working days; annual = monthly × 12</li>
              <li>Payback = purchase price difference ÷ monthly savings</li>
            </ul>
            <p className="mt-3">
              Estimates for illustration only. They exclude maintenance, insurance, financing, subsidies, tyre wear, battery ageing and charging losses. Actual costs depend on usage, tariffs and driving conditions. No savings are guaranteed.
            </p>
          </details>
        </div>
      </div>
    </div>
  )
}
