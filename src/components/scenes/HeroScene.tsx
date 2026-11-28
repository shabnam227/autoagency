import { motion } from 'framer-motion'
import { ArrowRight, ChevronsDown, FastForward } from 'lucide-react'
import { CinematicSection } from './Section'
import { useAppStore } from '../../store/useAppStore'
import { scrollToId } from '../../utils/scroll'
import { brandConfig } from '../../config/brandConfig'

const ease = [0.16, 1, 0.3, 1] as const

export default function HeroScene() {
  const loaded = useAppStore((s) => s.loaded)
  const set = useAppStore((s) => s.set)
  const show = loaded ? 'show' : 'hidden'
  const line = { hidden: { y: '110%' }, show: { y: '0%' } }
  return (
    <CinematicSection id="hero" label="Introduction">
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/10 to-transparent md:from-ink/60" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-end px-5 pb-28 md:justify-center md:px-10 md:pb-0">
        <motion.div initial="hidden" animate={show} transition={{ staggerChildren: 0.12, delayChildren: 2.2 }} className="max-w-3xl">
          <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} transition={{ duration: 1 }} className="eyebrow mb-6">
            {brandConfig.model} · Electric three-wheeler
          </motion.div>
          <h1 className="display text-[clamp(2.7rem,6.4vw,6.6rem)]">
            <span className="block overflow-hidden">
              <motion.span className="block" variants={line} transition={{ duration: 1.2, ease }}>
                The future of
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <motion.span className="text-gradient block" variants={line} transition={{ duration: 1.2, ease }}>
                electric mobility
              </motion.span>
            </span>
          </h1>
          <motion.p variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 1, ease }} className="mt-7 max-w-md text-base text-fg-2 md:text-lg">
            Engineered for tomorrow. Built for every journey.
          </motion.p>
          <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 1, ease }} className="mt-9 flex flex-wrap gap-3">
            <button className="btn btn-primary" onClick={() => scrollToId('assembly')}>
              Explore the Vehicle <ArrowRight size={16} />
            </button>
            <button className="btn btn-ghost" onClick={() => scrollToId('pickup')}>
              Explore Passenger Experience
            </button>
            <button className="btn btn-ghost hidden sm:inline-flex" onClick={() => set({ modal: 'booking' })}>
              Book a Test Drive
            </button>
          </motion.div>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0 }} transition={{ delay: 3.2, duration: 1 }} className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
        <span className="font-display text-[10px] tracking-[0.4em] text-fg-2 uppercase">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-white/15">
          <span className="scroll-cue absolute left-0 top-0 h-4 w-px bg-volt" />
        </span>
        <ChevronsDown size={14} className="text-fg-2" aria-hidden="true" />
      </motion.div>
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: loaded ? 1 : 0 }}
        transition={{ delay: 3.4, duration: 1 }}
        onClick={() => scrollToId('customize', { immediate: true })}
        className="absolute bottom-[5.5rem] left-5 flex md:left-auto items-center gap-2 font-display text-xs tracking-[0.2em] text-fg-2 uppercase hover:text-fg md:bottom-10 md:right-28 focus-ring"
      >
        Skip cinematic <FastForward size={14} />
      </motion.button>
    </CinematicSection>
  )
}
