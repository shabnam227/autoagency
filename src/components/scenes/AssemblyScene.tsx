import { AnimatePresence, motion } from 'framer-motion'
import { CinematicSection, SceneIndex, useSceneStep } from './Section'
import Headline from '../ui/Headline'
import LiveValue from '../ui/LiveValue'
import { anim } from '../../animations/animState'
import { parts } from '../../config/vehicleConfig'

const steps = [
  { at: 0, t: 'Separating components', d: 'Twenty-four independently engineered parts.' },
  { at: 0.2, t: 'Exploded engineering view', d: 'Every component, mapped in three dimensions.' },
  { at: 0.43, t: 'Chassis in position', d: 'A rigid steel frame forms the foundation.' },
  { at: 0.5, t: 'Motor & battery installed', d: 'The electric heart sits low for stability.' },
  { at: 0.58, t: 'Wheels & suspension connect', d: 'One front, two rear — authentic three-wheel layout.' },
  { at: 0.64, t: 'Seats & dashboard', d: 'The cabin takes shape around the driver.' },
  { at: 0.7, t: 'Body panels assemble', d: 'Clear-coated panels close the structure.' },
  { at: 0.76, t: 'Roof & windshield', d: 'A rigid canopy and curved glass complete the form.' },
  { at: 0.83, t: 'Lights activate', d: 'LED signature lighting comes alive.' },
  { at: 0.9, t: 'Fully assembled', d: 'Precision in every connection.' },
]

export default function AssemblyScene() {
  const step = useSceneStep('assembly', steps.map((s) => s.at))
  const cur = steps[Math.max(0, step)]
  return (
    <CinematicSection id="assembly" label="Vehicle assembly">
      <div className="mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:px-10 md:pb-14">
        <div className="max-w-xl">
          <SceneIndex id="assembly" />
          <Headline lines={['Precision engineered.', 'Intelligently assembled.']} accent={[1]} className="text-[clamp(2rem,5vw,4.6rem)]" />
        </div>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="glass interactive max-w-sm rounded-2xl p-5" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
                <div className="font-display text-lg font-semibold">{cur.t}</div>
                <div className="mt-1 text-sm text-fg-2">{cur.d}</div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="text-right">
            <div className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-none tabular-nums">
              <LiveValue get={() => parts.filter((p) => (anim.parts[p.name] ?? 0) < 0.04).length} format={(v) => String(v).padStart(2, '0')} />
              <span className="text-fg-2">/{parts.length}</span>
            </div>
            <div className="eyebrow mt-2 !text-fg-2">Components in place</div>
          </div>
        </div>
      </div>
    </CinematicSection>
  )
}
