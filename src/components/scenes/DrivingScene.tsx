import { Gauge, BatteryCharging, Route, Leaf } from 'lucide-react'
import { CinematicSection, SceneIndex } from './Section'
import Headline from '../ui/Headline'
import LiveValue, { LiveVar } from '../ui/LiveValue'
import { anim } from '../../animations/animState'

const hud = [
  { icon: Gauge, label: 'Speed', unit: 'km/h', get: () => anim.speed },
  { icon: BatteryCharging, label: 'Battery', unit: '%', get: () => anim.batteryPct },
  { icon: Route, label: 'Range', unit: 'km', get: () => anim.rangeKm },
  { icon: Leaf, label: 'Efficiency', unit: 'Wh/km', get: () => anim.efficiency },
]

export default function DrivingScene() {
  return (
    <CinematicSection id="driving" label="City driving">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-ink/60 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-12">
        <div className="max-w-2xl">
          <SceneIndex id="driving" />
          <Headline lines={['Built to move.', 'Engineered to go further.']} accent={[1]} className="text-[clamp(2rem,5vw,4.6rem)]" />
        </div>
        <LiveVar get={() => anim.hud} name="--hud" className="interactive" style={{ opacity: 'var(--hud)' } as React.CSSProperties}>
          <div className="grid grid-cols-2 gap-3 md:flex md:justify-end">
            {hud.map((h) => (
              <div key={h.label} className="glass min-w-[150px] rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-fg-2">
                  <h.icon size={13} className="text-volt" /> {h.label}
                </div>
                <div className="mt-2 font-display text-3xl font-bold tabular-nums">
                  <LiveValue get={h.get} />
                  <span className="ml-1 text-sm font-medium text-fg-2">{h.unit}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-right text-[11px] text-fg-2">Illustrative animation values — not live vehicle telemetry.</p>
        </LiveVar>
      </div>
    </CinematicSection>
  )
}
