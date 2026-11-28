import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Banknote, CheckCircle2, Clock, QrCode, Route, Smartphone, Wallet, Loader2 } from 'lucide-react'
import { CinematicSection, SceneIndex, useSceneStep } from './Section'
import Headline, { FadeIn } from '../ui/Headline'
import { fareDemo, fareFor } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'

const methods = [
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'qr', label: 'QR', icon: QrCode },
] as const

/**
 * 10 — drop-off & digital payment. The phone is a VISUAL DEMONSTRATION ONLY: it never initiates
 * a payment, contacts a payment provider or collects payment details.
 */
export default function DropoffScene() {
  const step = useSceneStep('dropoff', [0.62, 0.7, 0.77, 0.83])
  const [method, setMethod] = useState<(typeof methods)[number]['id']>('upi')
  const p = fareDemo.preset
  const ev = fareFor(fareDemo.distanceKm, p.electric)
  const conv = fareFor(fareDemo.distanceKm, p.conventional)
  const m = methods.find((x) => x.id === method)!
  const screens = ['summary', 'choose', 'processing', 'success'] as const
  const screen = step >= 0 ? screens[Math.min(step, 3)] : null
  return (
    <CinematicSection id="dropoff" label="Passenger drop-off and payment">
      <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/70 via-ink/25 to-transparent md:w-1/2" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between px-5 pb-24 pt-28 md:flex-row md:items-center md:px-10 md:pb-0 md:pt-0">
        <div className="max-w-lg">
          <SceneIndex id="dropoff" />
          <Headline lines={['Arrive happy.', 'Pay less.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
          <FadeIn delay={0.15}>
            <p className="hide-short mt-5 hidden max-w-md text-fg-2 md:block">A safe kerb-side stop, an easy step out and a quick digital or cash payment at the end of the trip.</p>
          </FadeIn>
        </div>

        <div className="interactive self-end md:self-center">
          <AnimatePresence>
            {screen && (
              <motion.div
                key="phone"
                initial={{ opacity: 0, y: 40, rotate: -4 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="phone"
                role="region"
                aria-label="Payment demonstration (no real payment)"
                aria-live="polite"
              >
                <div className="phone-notch" />
                <div className="flex items-center justify-between text-[10px] text-fg-2">
                  <span>NOVA Ride · demo</span>
                  <span className="chip chip-warn !px-1.5 !py-0 !text-[8px]">Demo only</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={screen} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.35 }} className="mt-4 flex flex-1 flex-col">
                    {screen === 'summary' && (
                      <>
                        <div className="flex items-center gap-2 text-volt">
                          <CheckCircle2 size={16} /> <span className="text-sm font-semibold">Trip completed</span>
                        </div>
                        <div className="mt-4 space-y-2.5 text-xs">
                          <Row icon={<Route size={13} />} k="Distance travelled" v={`${fareDemo.distanceKm.toFixed(1)} km`} />
                          <Row icon={<Clock size={13} />} k="Trip duration" v={`${fareDemo.tripDurationMin} min`} />
                        </div>
                        <div className="mt-auto rounded-xl bg-white/5 p-3">
                          <div className="text-[10px] text-fg-2">Total fare</div>
                          <div className="font-display text-3xl font-bold">{formatMoney(ev, p.currency)}</div>
                        </div>
                      </>
                    )}
                    {(screen === 'choose' || screen === 'processing') && (
                      <>
                        <div className="text-sm font-semibold">Payment method</div>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {methods.map((x) => (
                            <button key={x.id} onClick={() => setMethod(x.id)} className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-[11px] transition focus-ring ${method === x.id ? 'border-volt bg-volt/10 text-fg' : 'border-white/10 text-fg-2'}`} aria-pressed={method === x.id}>
                              <x.icon size={16} />
                              {x.label}
                            </button>
                          ))}
                        </div>
                        <div className={`mt-auto flex h-10 items-center justify-center gap-2 rounded-full text-xs font-semibold ${screen === 'processing' ? 'bg-white/10 text-fg' : 'bg-volt text-ink'}`}>
                          {screen === 'processing' ? (
                            <>
                              <Loader2 size={14} className="animate-spin" /> Simulating…
                            </>
                          ) : (
                            <>Pay {formatMoney(ev, p.currency)}</>
                          )}
                        </div>
                      </>
                    )}
                    {screen === 'success' && (
                      <>
                        <div className="mx-auto mt-2 grid h-14 w-14 place-items-center rounded-full bg-volt/15 text-volt">
                          <CheckCircle2 size={30} />
                        </div>
                        <div className="mt-3 text-center text-sm font-semibold">Payment successful</div>
                        <div className="text-center text-[10px] text-fg-2">(simulated · {m.label})</div>
                        <div className="mt-4 space-y-2 text-xs">
                          <Row k="Total fare" v={formatMoney(ev, p.currency)} />
                          <Row k="Payment method" v={m.label} />
                          <Row k="Est. saving vs conventional" v={formatMoney(conv - ev, p.currency)} accent />
                        </div>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
                <p className="mt-3 text-[9px] leading-snug text-fg-2/80">Visual demonstration only. No payment is initiated and no payment details are collected. Illustrative fares.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </CinematicSection>
  )
}

function Row({ k, v, icon, accent }: { k: string; v: string; icon?: React.ReactNode; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-2">
      <span className="flex items-center gap-1.5 text-fg-2">
        {icon}
        {k}
      </span>
      <span className={`font-display tabular-nums ${accent ? 'text-volt' : ''}`}>{v}</span>
    </div>
  )
}
