import { CinematicSection, SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import Counter from '../ui/Counter'
import { specs, specsVerified } from '../../config/vehicleConfig'
import { Info } from 'lucide-react'

const list = [specs.range, specs.motorPower, specs.battery, specs.chargeTime, specs.topSpeed, specs.warranty]

export default function BatteryScene() {
  return (
    <CinematicSection id="technology" label="Battery and motor technology">
      <div className="mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-12">
        <div className="max-w-xl">
          <SceneIndex id="technology" />
          <Headline lines={['Powered by', 'intelligence.']} accent={[1]} className="text-[clamp(2.2rem,5.5vw,5rem)]" />
          <FadeIn delay={0.2}>
            <p className="mt-5 max-w-sm text-fg-2">Energy flows from a managed lithium pack through the controller to a compact electric motor. Select the glowing points to explore each system.</p>
          </FadeIn>
        </div>
        <FadeIn className="interactive">
          <div className="glass grid grid-cols-3 gap-x-4 gap-y-4 rounded-2xl p-4 md:ml-auto md:max-w-2xl md:grid-cols-6 md:p-5">
            {list.map((s) => (
              <div key={s.key}>
                <div className="font-display text-xl font-bold tabular-nums md:text-2xl">
                  <Counter value={s.value} decimals={s.decimals ?? 0} />
                  <span className="ml-1 text-xs font-medium text-fg-2">{s.unit}</span>
                </div>
                <div className="mt-2 h-[2px] w-full bg-white/10">
                  <div className="h-full bg-gradient-to-r from-energy to-volt" style={{ width: `${(s.value / s.max) * 100}%` }} />
                </div>
                <div className="mt-2 text-[11px] leading-tight text-fg-2">{s.label}</div>
              </div>
            ))}
          </div>
          {!specsVerified && (
            <p className="hide-short mt-3 flex items-center gap-2 text-xs text-fg-2 md:justify-end">
              <Info size={12} /> Demonstration values — placeholders until official product data is supplied.
            </p>
          )}
        </FadeIn>
      </div>
    </CinematicSection>
  )
}
