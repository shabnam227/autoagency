import { Calculator, Info } from 'lucide-react'
import { CinematicSection, SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import { earningsExample, exampleDiff } from '../../config/earningsConfig'
import { defaultCurrency } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'
import { useAppStore } from '../../store/useAppStore'
import { scrollToId } from '../../utils/scroll'

/** 12 — driver earnings & profitability (illustrative, energy costs only). */
export default function EarningsScene() {
  const set = useAppStore((s) => s.set)
  const d = exampleDiff()
  const ex = earningsExample
  const c = defaultCurrency
  const rows = [
    { k: 'Daily gross earnings', a: ex.conventional.gross, b: ex.electric.gross },
    { k: `Daily ${ex.conventional.energyLabel.toLowerCase()} / ${ex.electric.energyLabel.toLowerCase()}`, a: -ex.conventional.energy, b: -ex.electric.energy },
    { k: 'After energy costs', a: d.conventionalNet, b: d.electricNet },
  ]
  return (
    <CinematicSection id="earnings" label="Driver earnings">
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body short-row flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-12">
        <div className="max-w-xl">
          <SceneIndex id="earnings" />
          <Headline lines={['Lower costs.', 'Greater opportunities.']} accent={[1]} className="text-[clamp(2.1rem,5.2vw,4.8rem)]" />
        </div>
        <FadeIn className="interactive">
          <div className="short-scale phone-scale glass max-w-2xl rounded-3xl p-5 md:p-6">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Illustrative daily earnings after energy costs</caption>
              <thead className="text-xs text-fg-2">
                <tr>
                  <th className="pb-2 font-normal">Illustrative example</th>
                  <th className="pb-2 text-right font-normal">Conventional</th>
                  <th className="pb-2 text-right font-normal text-volt">Electric</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {rows.map((r) => (
                  <tr key={r.k} className="border-t hairline">
                    <td className="py-2 text-fg-2">{r.k}</td>
                    <td className="py-2 text-right font-display">{formatMoney(r.a, c)}</td>
                    <td className="py-2 text-right font-display text-volt">{formatMoney(r.b, c)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-volt/10 p-3">
                <div className="text-[11px] text-fg-2">Additional per day, after energy costs</div>
                <div className="text-gradient font-display text-3xl font-bold">+{formatMoney(d.daily, c)}</div>
              </div>
              <div className="rounded-xl bg-volt/10 p-3">
                <div className="text-[11px] text-fg-2">Per month ({ex.workingDays} working days)</div>
                <div className="text-gradient font-display text-3xl font-bold">+{formatMoney(d.monthly, c)}</div>
              </div>
            </div>
            <p className="mt-3 flex gap-2 text-[11px] leading-relaxed text-fg-2">
              <Info size={13} className="mt-0.5 shrink-0 text-energy" />
              {ex.note}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  set({ calcTab: 'earnings' })
                  scrollToId('savings')
                }}
              >
                <Calculator size={14} /> Calculate your earnings
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => set({ modal: 'reservation' })}>
                Become an Auto Owner
              </button>
            </div>
          </div>
        </FadeIn>
      </div>
    </CinematicSection>
  )
}
