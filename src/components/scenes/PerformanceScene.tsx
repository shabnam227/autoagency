import { motion } from 'framer-motion'
import { Download, Info } from 'lucide-react'
import { SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import Counter from '../ui/Counter'
import { VehicleFront, VehicleSide } from '../ui/VehicleSVG'
import { specs, dimensions, specsVerified, warrantyInfo, type Spec } from '../../config/vehicleConfig'
import { brandConfig } from '../../config/brandConfig'

function Radial({ s }: { s: Spec }) {
  const r = 44
  const C = 2 * Math.PI * r
  const arc = 0.75
  return (
    <div className="glass flex flex-col items-center rounded-2xl p-5">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 100 100" className="absolute inset-0 rotate-[135deg]" aria-hidden="true">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" strokeDasharray={`${C * arc} ${C}`} strokeLinecap="round" />
          <motion.circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="url(#rg)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${C * arc} ${C}`}
            initial={{ strokeDashoffset: C * arc }}
            whileInView={{ strokeDashoffset: C * arc * (1 - s.value / s.max) }}
            viewport={{ amount: 0.6 }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          />
          <defs>
            <linearGradient id="rg">
              <stop offset="0" stopColor="#00BFFF" />
              <stop offset="1" stopColor="#00E890" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="font-display text-3xl font-bold tabular-nums">
            <Counter value={s.value} decimals={s.decimals ?? 0} />
          </div>
          <div className="text-xs text-fg-2">{s.unit}</div>
        </div>
      </div>
      <div className="mt-2 text-center text-sm text-fg-2">{s.label}</div>
    </div>
  )
}

function Bar({ s }: { s: Spec }) {
  return (
    <div className="border-t hairline py-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm text-fg-2">{s.label}</span>
        <span className="font-display text-xl font-semibold tabular-nums">
          <Counter value={s.value} decimals={s.decimals ?? 0} /> <span className="text-sm font-normal text-fg-2">{s.unit}</span>
        </span>
      </div>
      <div className="mt-3 h-[3px] bg-white/8">
        <motion.div className="h-full origin-left bg-gradient-to-r from-energy to-volt" initial={{ scaleX: 0 }} whileInView={{ scaleX: s.value / s.max }} viewport={{ amount: 0.8 }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  )
}

function Dim({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between border-t hairline py-2.5 text-sm">
      <span className="text-fg-2">{label}</span>
      <span className="font-display tabular-nums">{value.toLocaleString('en-IN')} mm</span>
    </div>
  )
}

export default function PerformanceScene() {
  return (
    <section id="performance" aria-label="Performance and specifications" className="relative z-10 px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <SceneIndex id="performance" />
            <Headline lines={['Performance,', 'measured.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
          </div>
          <FadeIn className="flex flex-col items-start gap-3 md:items-end">
            {!specsVerified && (
              <span className="chip chip-warn">
                <Info size={12} /> Placeholder specifications
              </span>
            )}
            <a href={brandConfig.brochureUrl} download className="btn btn-ghost">
              <Download size={16} /> Download brochure (PDF)
            </a>
          </FadeIn>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[specs.range, specs.topSpeed, specs.motorPower, specs.battery].map((s) => (
            <FadeIn key={s.key}>
              <Radial s={s} />
            </FadeIn>
          ))}
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <FadeIn>
            <h3 className="eyebrow mb-4">Technical data</h3>
            {[specs.chargeTime, specs.fastCharge, specs.seating, specs.payload, specs.clearance, specs.torque, specs.efficiency, specs.warranty].map((s) => (
              <Bar key={s.key} s={s} />
            ))}
            <div className="mt-6 grid grid-cols-1 gap-2 text-sm text-fg-2 sm:grid-cols-3">
              <div className="glass rounded-xl p-3">
                <div className="text-[11px] uppercase tracking-widest">Vehicle</div>
                <div className="mt-1 text-fg">{warrantyInfo.vehicle}</div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-[11px] uppercase tracking-widest">Battery</div>
                <div className="mt-1 text-fg">{warrantyInfo.battery}</div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-[11px] uppercase tracking-widest">Motor</div>
                <div className="mt-1 text-fg">{warrantyInfo.motor}</div>
              </div>
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            <h3 className="eyebrow mb-4">Dimensions</h3>
            <div className="glass rounded-2xl p-5">
              <div className="grid grid-cols-[1fr_2fr] items-end gap-4">
                <figure>
                  <div className="relative">
                    <VehicleFront className="w-full" />
                    <div className="absolute inset-x-[19%] -bottom-1 flex items-center gap-1 text-[10px] text-energy">
                      <span className="h-px flex-1 bg-energy/60" />
                      {dimensions.widthMm}
                      <span className="h-px flex-1 bg-energy/60" />
                    </div>
                  </div>
                  <figcaption className="mt-3 text-center text-[11px] uppercase tracking-widest text-fg-2">Front</figcaption>
                </figure>
                <figure>
                  <div className="relative">
                    <VehicleSide className="w-full" />
                    <div className="absolute inset-x-[6%] -bottom-1 flex items-center gap-1 text-[10px] text-energy">
                      <span className="h-px flex-1 bg-energy/60" />
                      {dimensions.lengthMm}
                      <span className="h-px flex-1 bg-energy/60" />
                    </div>
                    <div className="absolute -right-1 bottom-[8%] top-[10%] flex flex-col items-center gap-1 text-[10px] text-energy [writing-mode:vertical-rl]">
                      <span className="w-px flex-1 bg-energy/60" />
                      {dimensions.heightMm}
                      <span className="w-px flex-1 bg-energy/60" />
                    </div>
                  </div>
                  <figcaption className="mt-3 text-center text-[11px] uppercase tracking-widest text-fg-2">Side</figcaption>
                </figure>
              </div>
              <div className="mt-6">
                <Dim label="Length" value={dimensions.lengthMm} />
                <Dim label="Width" value={dimensions.widthMm} />
                <Dim label="Height" value={dimensions.heightMm} />
                <Dim label="Wheelbase" value={dimensions.wheelbaseMm} />
                <Dim label="Rear track" value={dimensions.trackMm} />
                <Dim label="Ground clearance" value={dimensions.clearanceMm} />
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
