import { SceneIndex } from './Section'
import Headline from '../ui/Headline'
import SavingsCalculator from '../ui/SavingsCalculator'
import FareCalculator from '../ui/FareCalculator'
import EarningsCalculator from '../ui/EarningsCalculator'
import { useAppStore } from '../../store/useAppStore'

const tabs = [
  { id: 'fare', label: 'Passenger fare' },
  { id: 'running', label: 'Vehicle running cost' },
  { id: 'earnings', label: 'Driver earnings' },
] as const

const copy = {
  fare: 'Compare what a passenger might pay for the same journey. Every fare assumption is editable.',
  running: 'Compare the running costs of a petrol, CNG and electric auto with your own numbers. Every assumption is editable.',
  earnings: 'Estimate daily, monthly and annual net operating earnings for a conventional and an electric auto.',
}

/** 17 — passenger fare + vehicle running-cost + driver earnings calculators. */
export default function SavingsScene() {
  const tab = useAppStore((s) => s.calcTab)
  const set = useAppStore((s) => s.set)
  return (
    <section id="savings" aria-label="Calculators" className="relative z-10 px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <SceneIndex id="savings" />
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Headline lines={['Ride more.', 'Spend less.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
          <p className="max-w-sm text-fg-2">{copy[tab]}</p>
        </div>
        <div className="interactive mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Calculators">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => set({ calcTab: t.id })}
              className={`rounded-full border px-5 py-2.5 font-display text-sm font-semibold transition focus-ring ${tab === t.id ? 'border-volt bg-volt text-ink' : 'border-white/15 text-fg-2 hover:border-white/40 hover:text-fg'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-8" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'fare' && <FareCalculator />}
          {tab === 'running' && <SavingsCalculator />}
          {tab === 'earnings' && <EarningsCalculator />}
        </div>
      </div>
    </section>
  )
}
