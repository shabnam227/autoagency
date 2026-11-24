import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, Volume2, VolumeX, Accessibility } from 'lucide-react'
import Logo from './Logo'
import { brandConfig } from '../../config/brandConfig'
import { useAppStore } from '../../store/useAppStore'
import { scrollToId } from '../../utils/scroll'
import { sound } from '../../utils/audio'

export function SoundToggle({ className = '' }: { className?: string }) {
  const on = useAppStore((s) => s.soundOn)
  const set = useAppStore((s) => s.set)
  return (
    <button
      className={`grid h-10 w-10 place-items-center rounded-full border hairline transition hover:border-white/40 focus-ring ${className}`}
      aria-pressed={on}
      aria-label={on ? 'Disable sound' : 'Enable sound'}
      onClick={() => {
        if (on) sound.disable()
        else sound.enable()
        set({ soundOn: !on })
      }}
    >
      {on ? <Volume2 size={16} /> : <VolumeX size={16} className="text-fg-2" />}
    </button>
  )
}

export function MotionToggle({ className = '' }: { className?: string }) {
  const reduced = useAppStore((s) => s.reducedMotion)
  const set = useAppStore((s) => s.set)
  return (
    <button
      className={`grid h-10 w-10 place-items-center rounded-full border hairline transition hover:border-white/40 focus-ring ${reduced ? 'border-volt/60 text-volt' : 'text-fg-2'} ${className}`}
      aria-pressed={reduced}
      aria-label={reduced ? 'Turn reduced-motion mode off' : 'Turn reduced-motion mode on'}
      title="Reduced motion"
      onClick={() => set({ reducedMotion: !reduced })}
    >
      <Accessibility size={16} />
    </button>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const open = useAppStore((s) => s.menuOpen)
  const set = useAppStore((s) => s.set)
  const active = useAppStore((s) => s.activeScene)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      setHidden(y > last + 4 && y > 400)
      if (y < last - 4) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => {
    set({ menuOpen: false })
    scrollToId(id)
  }

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[80] rounded bg-volt px-4 py-2 text-ink">
        Skip to content
      </a>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${scrolled ? 'border-b border-white/5 bg-ink/55 backdrop-blur-xl' : 'border-b border-transparent'}`}
        animate={{ y: hidden && !open ? '-100%' : '0%' }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mx-auto flex h-[var(--nav-h)] max-w-[1600px] items-center justify-between px-5 md:px-10">
          <button onClick={() => go('hero')} aria-label={`${brandConfig.company} — back to top`} className="focus-ring">
            <Logo />
          </button>
          <nav aria-label="Primary" className="hidden items-center gap-5 2xl:gap-7 xl:flex">
            {brandConfig.nav.map((n) => (
              <button
                key={n.target}
                onClick={() => go(n.target)}
                className={`relative whitespace-nowrap font-display text-[12.5px] tracking-wide transition-colors hover:text-fg focus-ring ${active === n.target ? 'text-fg' : 'text-fg-2'}`}
              >
                {n.label}
                {active === n.target && <motion.span layoutId="nav-dot" className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-volt" />}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <MotionToggle className="hidden md:grid" />
            <SoundToggle className="hidden md:grid" />
            <button className="btn btn-primary btn-sm ml-1 hidden sm:inline-flex" onClick={() => go('book')}>
              Book Now
            </button>
            <button className="grid h-10 w-10 place-items-center rounded-full border hairline xl:hidden focus-ring" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => set({ menuOpen: !open })}>
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink/95 px-6 pt-[calc(var(--nav-h)+2rem)] backdrop-blur-2xl xl:hidden"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {[...brandConfig.nav, { label: 'Book Now', target: 'book' }].map((n, i) => (
                <motion.button
                  key={n.target}
                  onClick={() => go(n.target)}
                  className="display py-2 text-left text-[clamp(2.2rem,9vw,3.5rem)] text-fg focus-ring"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  {n.label}
                </motion.button>
              ))}
            </nav>
            <div className="mt-auto flex items-center gap-3 pb-10">
              <SoundToggle />
              <MotionToggle />
              <span className="text-sm text-fg-2">Sound · Reduced motion</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
