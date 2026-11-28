import { ArrowRight, Check, Users } from 'lucide-react'
import { CinematicSection, SceneIndex } from './Section'
import Headline from '../ui/Headline'
import { scenarios } from '../../config/scenarioConfig'
import { looks } from '../../config/characterConfig'
import { fareDemo, fareFor } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'
import { useAppStore } from '../../store/useAppStore'

/** 11 — selectable passenger use cases. Selecting one swaps the 3D passengers and pickup landmark. */
export default function UseCasesScene() {
  const id = useAppStore((s) => s.scenario)
  const set = useAppStore((s) => s.set)
  const sc = scenarios.find((s) => s.id === id) ?? scenarios[0]
  const p = fareDemo.preset
  const ev = fareFor(sc.distanceKm, p.electric)
  const conv = fareFor(sc.distanceKm, p.conventional)
  return (
    <CinematicSection id="usecases" label="Passenger use cases">
      <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/75 via-ink/35 to-transparent md:w-3/5" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body short-row flex-col justify-between gap-4 px-5 pb-24 pt-28 md:justify-center md:px-10 md:pb-0 md:pt-0">
        <div className="max-w-xl">
          <SceneIndex id="usecases" />
          <Headline lines={['One vehicle.', 'Every kind of trip.']} accent={[1]} className="text-[clamp(2.1rem,5vw,4.6rem)]" />
        </div>
        <div className="short-scale phone-scale interactive max-w-xl">
          <div className="chip-scroller flex flex-wrap gap-2" role="radiogroup" aria-label="Journey scenario">
            {scenarios.map((s) => (
              <button
                key={s.id}
                role="radio"
                aria-checked={s.id === sc.id}
                onClick={() => set({ scenario: s.id })}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-ring ${s.id === sc.id ? 'border-volt bg-volt text-ink' : 'border-white/15 text-fg-2 hover:border-white/40 hover:text-fg'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="glass mt-4 rounded-2xl p-5" aria-live="polite">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-lg font-semibold">
              {sc.pickup.label} <ArrowRight size={16} className="text-volt" /> {sc.destination.label}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-fg-2">
              <Users size={13} /> {sc.passengers.map((l) => looks[l].label).join(' · ')}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="text-[10px] text-fg-2">Distance</div>
                <div className="font-display text-xl font-bold tabular-nums">{sc.distanceKm} km</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="text-[10px] text-fg-2">Demo fare</div>
                <div className="font-display text-xl font-bold tabular-nums text-volt">{formatMoney(ev, p.currency)}</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="text-[10px] text-fg-2">Conventional</div>
                <div className="font-display text-xl font-bold tabular-nums text-fg-2">{formatMoney(conv, p.currency)}</div>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm">
              {sc.benefits.map((b) => (
                <li key={b} className="flex gap-2 text-fg-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-volt" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[10px] text-fg-2/70">Illustrative fares ({p.label}). Not actual pricing.</p>
          </div>
        </div>
      </div>
    </CinematicSection>
  )
}
