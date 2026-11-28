import { CinematicSection, SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import { useCalcStore } from '../../store/useCalcStore'
import { emissionFactors } from '../../config/calculatorConfig'

export default function SustainabilityScene() {
  const s = useCalcStore()
  const km = s.dailyKm * s.workingDays * 12
  const petrol = (km / s.petrolMileage) * emissionFactors.petrolKgCo2PerLitre
  const cng = (km / s.cngMileage) * emissionFactors.cngKgCo2PerKg
  const evGrid = km * (s.evConsumption / 1000) * emissionFactors.gridKgCo2PerKwh
  const max = Math.max(petrol, cng, evGrid, 1)
  const rows = [
    { l: 'Petrol auto — tailpipe', v: petrol, c: '#7d8796' },
    { l: 'CNG auto — tailpipe', v: cng, c: '#4d6f8f' },
    { l: 'Electric auto — tailpipe', v: 0, c: '#00E890' },
    { l: 'Electric auto — grid electricity (indirect)', v: evGrid, c: '#00BFFF' },
  ]
  const t = (v: number) => `${(v / 1000).toFixed(1)} t`
  return (
    <CinematicSection id="sustainability" label="Sustainability">
      <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/70 via-ink/30 to-transparent md:w-3/5" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body short-row flex-col justify-between px-5 pb-20 pt-24 md:justify-center md:gap-10 md:px-10 md:pb-0">
        <div className="max-w-xl">
          <SceneIndex id="sustainability" />
          <Headline lines={['A better drive.', 'A better tomorrow.']} accent={[1]} className="text-[clamp(2.2rem,5.4vw,5rem)]" />
          <FadeIn delay={0.15}>
            <p className="hide-short mt-5 hidden max-w-md text-fg-2 md:block">Zero tailpipe emissions and near-silent operation make streets cleaner and quieter. Total lifecycle emissions still depend on how electricity is generated and how the vehicle is built.</p>
          </FadeIn>
        </div>
        <FadeIn className="interactive">
          <div className="short-scale glass max-w-md rounded-2xl p-5">
            <div className="flex items-baseline justify-between">
              <h3 className="eyebrow">Est. annual CO₂</h3>
              <span className="text-[11px] text-fg-2">{km.toLocaleString('en-IN')} km/yr</span>
            </div>
            <div className="mt-4 space-y-3">
              {rows.map((r) => (
                <div key={r.l}>
                  <div className="flex justify-between text-xs">
                    <span className="text-fg-2">{r.l}</span>
                    <span className="font-display tabular-nums">{t(r.v)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-white/5">
                    <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(r.v / max) * 100}%`, background: r.c }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-fg-2">Based on your calculator inputs and configurable assumptions. {emissionFactors.sources} Excludes manufacturing and battery production emissions.</p>
          </div>
        </FadeIn>
      </div>
    </CinematicSection>
  )
}
