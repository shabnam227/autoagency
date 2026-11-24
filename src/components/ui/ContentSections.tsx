/** Conventional (non-cinematic) content: comparison, gallery, booking, dealers, FAQ, contact. */
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Minus, Plus, Phone, Mail, MapPin, Clock, ArrowUpRight } from 'lucide-react'
import Headline, { FadeIn } from './Headline'
import { EnquiryForm, bookingFields, dealerFields, contactFields } from './Forms'
import { brandConfig } from '../../config/brandConfig'
import { specs } from '../../config/vehicleConfig'
import { calculatorDefaults as d } from '../../config/calculatorConfig'
import { computeCosts } from '../../store/useCalcStore'
import { scrollToId } from '../../utils/scroll'
import { VehicleSide } from './VehicleSVG'

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow mb-5">{children}</div>
}

export function Comparison() {
  const c = computeCosts(d)
  const rows: [string, string, string, string][] = [
    ['Running cost / km (default assumptions)', `${d.currency}${c.perKm.ev.toFixed(2)}`, `${d.currency}${c.perKm.cng.toFixed(2)}`, `${d.currency}${c.perKm.petrol.toFixed(2)}`],
    ['Tailpipe emissions', 'Zero', 'Yes', 'Yes'],
    ['Engine noise & vibration', 'Near-silent', 'Moderate', 'Moderate'],
    ['Drivetrain moving parts', 'Few', 'Many', 'Many'],
    ['Routine oil changes', 'Not required', 'Required', 'Required'],
    ['Refuel / recharge', `Home or public charging (${specs.chargeTime.value} h placeholder)`, 'CNG station', 'Fuel station'],
    ['Instant torque', 'Yes', 'No', 'No'],
  ]
  return (
    <section id="compare" aria-label="Product comparison" className="px-5 py-28 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1400px]">
        <Eyebrow>Compare</Eyebrow>
        <Headline lines={['Electric vs.', 'conventional.']} accent={[1]} className="text-[clamp(2.2rem,5vw,4.6rem)]" />
        <FadeIn className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Comparison of {brandConfig.model} with conventional CNG and petrol autos</caption>
            <thead>
              <tr className="text-fg-2">
                <th className="py-4 font-normal" />
                <th className="py-4 font-display text-base text-volt">{brandConfig.model}</th>
                <th className="py-4 font-display text-base font-medium">CNG auto</th>
                <th className="py-4 font-display text-base font-medium">Petrol auto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-t hairline">
                  <th scope="row" className="py-4 pr-6 font-normal text-fg-2">{r[0]}</th>
                  <td className="py-4 pr-6">
                    <span className="inline-flex items-center gap-2">
                      <Check size={14} className="text-volt" /> {r[1]}
                    </span>
                  </td>
                  <td className="py-4 pr-6 text-fg-2">{r[2]}</td>
                  <td className="py-4 text-fg-2">{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs text-fg-2">Typical characteristics for comparison; costs use the editable calculator defaults. Verify against your local conditions.</p>
        </FadeIn>
      </div>
    </section>
  )
}

const gallery = [
  { id: 'hero', title: 'Studio reveal', color: '#00C27A', tone: 'from-volt/20' },
  { id: 'assembly', title: 'Exploded engineering', color: '#9AA3AE', tone: 'from-energy/20' },
  { id: 'technology', title: 'Battery & motor', color: '#0B5FA8', tone: 'from-energy/25' },
  { id: 'driving', title: 'City at night', color: '#0E1117', tone: 'from-white/10' },
  { id: 'charging', title: 'Smart charging', color: '#E9ECEF', tone: 'from-volt/15' },
  { id: 'customize', title: 'Ruby Red edition', color: '#9E1027', tone: 'from-red-500/15' },
]

export function Gallery() {
  return (
    <section id="gallery" aria-label="Gallery" className="px-5 py-28 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>Gallery</Eyebrow>
            <Headline lines={['Every angle.']} className="text-[clamp(2.2rem,5vw,4.6rem)]" />
          </div>
          <p className="max-w-sm text-sm text-fg-2">Illustrations are placeholders until production photography is supplied. Select a frame to view it live in 3D.</p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g, i) => (
            <FadeIn key={g.id} delay={i * 0.05}>
              <button onClick={() => scrollToId(g.id)} className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border hairline bg-gradient-to-br ${g.tone} to-ink-2 text-left focus-ring`} aria-label={`View ${g.title} in 3D`}>
                <VehicleSide color={g.color} className="absolute inset-x-6 bottom-6 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105" />
                <div className="absolute left-5 top-5 flex w-[calc(100%-2.5rem)] items-center justify-between">
                  <span className="font-display text-sm">{g.title}</span>
                  <ArrowUpRight size={16} className="text-fg-2 transition group-hover:text-volt" />
                </div>
              </button>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

export function BookSection() {
  return (
    <section id="book" aria-label="Book a test drive" className="px-5 py-28 md:px-10 md:py-36">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <Eyebrow>Book now</Eyebrow>
          <Headline lines={['Feel the', 'difference.']} accent={[1]} className="text-[clamp(2.2rem,5vw,4.6rem)]" />
          <p className="mt-6 max-w-md text-fg-2">Book a free test drive at a dealer near you. Our team will confirm the time and location by phone.</p>
          <ul className="mt-8 space-y-3 text-sm text-fg-2">
            {['30-minute guided drive', 'Charging & running-cost walkthrough', 'Financing options explained'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <Check size={14} className="text-volt" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-3xl p-6 md:p-10">
          <EnquiryForm kind="test-drive" fields={bookingFields} submitLabel="Request test drive" />
        </div>
      </div>
    </section>
  )
}

export function DealersSection() {
  return (
    <section id="dealers" aria-label="Become a dealer" className="relative overflow-hidden px-5 py-28 md:px-10 md:py-36">
      <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-volt/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <Eyebrow>Dealers</Eyebrow>
          <Headline lines={['Grow with', 'electric.']} accent={[1]} className="text-[clamp(2.2rem,5vw,4.6rem)]" />
          <p className="mt-6 max-w-md text-fg-2">We're building a network of dealership partners. Tell us about your business and our partnerships team will be in touch.</p>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[
              ['Training', 'Sales & service'],
              ['Marketing', 'Launch support'],
              ['Parts', 'Supply network'],
            ].map(([a, b]) => (
              <div key={a} className="border-t hairline pt-3">
                <div className="font-display text-sm">{a}</div>
                <div className="text-xs text-fg-2">{b}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-3xl p-6 md:p-10">
          <EnquiryForm kind="dealer" fields={dealerFields} submitLabel="Send dealer enquiry" />
        </div>
      </div>
    </section>
  )
}

const faqs = [
  ['How far can it travel on a single charge?', `The current demonstration figure is ${specs.range.value} km per charge. This is a placeholder — the certified range will be published with official specifications and varies with load, speed and conditions.`],
  ['How long does charging take?', `Placeholder: about ${specs.chargeTime.value} hours from 0–100% on a standard socket. Fast-charging support and connector type will be confirmed for the production vehicle.`],
  ['Can I charge at home?', 'Yes — standard home charging is planned. A qualified electrician should check your socket and wiring before regular use.'],
  ['What does the battery warranty cover?', `Demonstration terms: ${specs.warranty.value} years. Final warranty terms will be published by the manufacturer.`],
  ['Is financing available?', 'Financing options will be offered through partner institutions. Ask your dealer during your test drive.'],
  ['How much maintenance does an electric auto need?', 'Electric drivetrains have fewer moving parts and no engine oil, which typically reduces routine maintenance. Brakes, tyres and suspension still need regular service.'],
  ['How do I book a test drive?', 'Use the Book Now form on this page or message us on WhatsApp. A team member will confirm the time and location.'],
]

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" aria-label="Frequently asked questions" className="px-5 py-28 md:px-10 md:py-36">
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <Headline lines={['Questions,', 'answered.']} accent={[1]} className="text-[clamp(2.2rem,5vw,4.6rem)]" />
        </div>
        <div>
          {faqs.map(([q, a], i) => (
            <div key={q} className="border-t hairline last:border-b">
              <h3>
                <button className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-lg focus-ring" aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  {q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border hairline">{open === i ? <Minus size={14} /> : <Plus size={14} />}</span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                    <p className="max-w-2xl pb-6 text-fg-2">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ContactSection() {
  const c = brandConfig.contact
  return (
    <section id="contact" aria-label="Contact" className="px-5 py-28 md:px-10 md:py-36">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <Eyebrow>Contact</Eyebrow>
          <Headline lines={["Let's talk."]} className="text-[clamp(2.2rem,5vw,4.6rem)]" />
          <address className="mt-10 space-y-5 not-italic">
            {[
              [Phone, c.phone, `tel:${c.phone.replace(/\s/g, '')}`],
              [Mail, c.email, `mailto:${c.email}`],
              [MapPin, c.address, undefined],
              [Clock, c.hours, undefined],
            ].map(([Icon, text, href]) => {
              const I = Icon as typeof Phone
              return (
                <div key={String(text)} className="flex items-start gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border hairline">
                    <I size={16} className="text-volt" />
                  </span>
                  {href ? (
                    <a href={String(href)} className="pt-2 hover:text-volt focus-ring">
                      {String(text)}
                    </a>
                  ) : (
                    <span className="pt-2 text-fg-2">{String(text)}</span>
                  )}
                </div>
              )
            })}
          </address>
          {brandConfig.isPlaceholder && <p className="mt-8 text-xs text-fg-2">Contact details are placeholders — update them in src/config/brandConfig.ts.</p>}
        </div>
        <div className="glass rounded-3xl p-6 md:p-10">
          <EnquiryForm kind="enquiry" fields={contactFields} submitLabel="Send message" />
        </div>
      </div>
    </section>
  )
}
