import { useRef } from 'react'
import { CinematicSection } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import { LogoMark } from '../ui/Logo'
import { useAppStore } from '../../store/useAppStore'
import { brandConfig } from '../../config/brandConfig'
import { scrollToId } from '../../utils/scroll'
import { anim } from '../../animations/animState'
import { useTicker } from '../../hooks/useTicker'

export default function FinalScene() {
  const set = useAppStore((s) => s.set)
  const logo = useRef<HTMLDivElement>(null)
  useTicker(() => {
    if (logo.current) {
      logo.current.style.opacity = String(anim.finale)
      logo.current.style.transform = `translateY(${(1 - anim.finale) * 20}px)`
    }
  })
  return (
    <CinematicSection id="final" label="Get started">
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/90 via-ink/50 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col items-center justify-end px-5 pb-24 text-center md:pb-16">
        <div ref={logo} className="mb-8 flex items-center gap-3" style={{ opacity: 0 }}>
          <LogoMark size={40} animate />
          <span className="font-display text-lg font-bold tracking-[0.3em]">{brandConfig.company.toUpperCase()}</span>
        </div>
        <Headline lines={['The next generation', 'of electric mobility.']} accent={[1]} className="text-[clamp(2rem,5.4vw,5.2rem)]" />
        <FadeIn delay={0.15}>
          <p className="hide-short mt-5 text-fg-2 md:text-lg">Your journey towards smarter mobility starts here.</p>
        </FadeIn>
        <FadeIn delay={0.25} className="final-ctas interactive mt-8 flex max-w-4xl flex-wrap justify-center gap-3">
          <button className="btn btn-primary" onClick={() => set({ modal: 'booking' })}>
            Book a Test Drive
          </button>
          <button className="btn btn-ghost" onClick={() => set({ modal: 'reservation' })}>
            Become an Auto Owner
          </button>
          <button className="btn btn-ghost" onClick={() => scrollToId('pickup')}>
            Explore Passenger Experience
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              set({ calcTab: 'fare' })
              scrollToId('savings')
            }}
          >
            Calculate Your Savings
          </button>
          <button className="btn btn-ghost" onClick={() => scrollToId('earnings')}>
            Explore Driver Benefits
          </button>
          <button className="btn btn-ghost" onClick={() => scrollToId('dealers')}>
            Become a Dealer
          </button>
          <a className="btn btn-ghost" href={brandConfig.brochureUrl} download>
            Download Brochure
          </a>
          <button className="btn btn-ghost" onClick={() => scrollToId('contact')}>
            Contact Us
          </button>
        </FadeIn>
      </div>
    </CinematicSection>
  )
}
