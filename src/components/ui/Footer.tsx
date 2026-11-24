import { motion } from 'framer-motion'
import { brandConfig } from '../../config/brandConfig'
import { specsVerified } from '../../config/vehicleConfig'
import { scrollToId } from '../../utils/scroll'
import { LogoMark } from './Logo'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t hairline px-5 pb-28 pt-20 md:px-10 md:pb-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark size={36} animate />
              <span className="font-display font-bold tracking-[0.25em]">{brandConfig.company.toUpperCase()}</span>
            </div>
            <p className="mt-5 max-w-xs text-sm text-fg-2">{brandConfig.tagline}</p>
          </div>
          <nav aria-label="Footer — explore">
            <div className="eyebrow mb-4 !text-fg-2">Explore</div>
            <ul className="space-y-2 text-sm">
              {brandConfig.nav.map((n) => (
                <li key={n.target}>
                  <button className="hover:text-volt focus-ring" onClick={() => scrollToId(n.target)}>
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer — get started">
            <div className="eyebrow mb-4 !text-fg-2">Get started</div>
            <ul className="space-y-2 text-sm">
              <li><button className="hover:text-volt focus-ring" onClick={() => scrollToId('book')}>Book a test drive</button></li>
              <li><button className="hover:text-volt focus-ring" onClick={() => scrollToId('dealers')}>Become a dealer</button></li>
              <li><a className="hover:text-volt focus-ring" href={brandConfig.brochureUrl} download>Download brochure</a></li>
              <li><button className="hover:text-volt focus-ring" onClick={() => scrollToId('faq')}>FAQ</button></li>
            </ul>
          </nav>
          <div>
            <div className="eyebrow mb-4 !text-fg-2">Follow</div>
            <ul className="space-y-2 text-sm">
              {brandConfig.social.map((s) => (
                <li key={s.label}>
                  <a className="hover:text-volt focus-ring" href={s.href}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <motion.div className="display mt-20 select-none text-center text-[clamp(4rem,17vw,16rem)] leading-none text-white/[0.04]" initial={{ y: 60, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} aria-hidden="true">
          {brandConfig.model}
        </motion.div>
        <div className="mt-8 flex flex-col justify-between gap-4 border-t hairline pt-6 text-xs text-fg-2 md:flex-row">
          <span>© {new Date().getFullYear()} {brandConfig.company}. All rights reserved.</span>
          <span>
            {!specsVerified && 'Specifications shown are demonstration placeholders. '}
            3D vehicle is a procedural stand-in, not a production render.
          </span>
        </div>
      </div>
    </footer>
  )
}
