import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { EnquiryForm, bookingFields, reservationFields, dealerFields, contactFields } from './Forms'
import { getLenis } from '../../utils/scroll'

const content = {
  booking: { title: 'Book a test drive', eyebrow: 'Experience it', kind: 'test-drive' as const, fields: bookingFields, cta: 'Request test drive' },
  reservation: { title: 'Book your electric auto', eyebrow: 'Reserve', kind: 'reservation' as const, fields: reservationFields, cta: 'Send reservation request' },
  dealer: { title: 'Become a dealer', eyebrow: 'Partner with us', kind: 'dealer' as const, fields: dealerFields, cta: 'Send dealer enquiry' },
  enquiry: { title: 'Contact us', eyebrow: 'Talk to us', kind: 'enquiry' as const, fields: contactFields, cta: 'Send message' },
}

export default function Modal() {
  const modal = useAppStore((s) => s.modal)
  const set = useAppStore((s) => s.set)
  const ref = useRef<HTMLDivElement>(null)
  const close = () => set({ modal: null })

  useEffect(() => {
    if (!modal) return
    const prev = document.activeElement as HTMLElement | null
    getLenis()?.stop()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    window.setTimeout(() => ref.current?.querySelector<HTMLElement>('input,select')?.focus(), 400)
    return () => {
      window.removeEventListener('keydown', onKey)
      getLenis()?.start()
      prev?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal])

  const c = modal ? content[modal] : null
  return (
    <AnimatePresence>
      {c && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            data-lenis-prevent
            className="glass max-h-[92svh] w-full overflow-y-auto rounded-t-3xl p-6 md:max-w-2xl md:rounded-3xl md:p-10"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-8 flex items-start justify-between gap-6">
              <div>
                <div className="eyebrow mb-3">{c.eyebrow}</div>
                <h2 id="modal-title" className="display text-4xl">
                  {c.title}
                </h2>
              </div>
              <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full border hairline focus-ring" aria-label="Close dialog" onClick={close}>
                <X size={18} />
              </button>
            </div>
            <EnquiryForm kind={c.kind} fields={c.fields} submitLabel={c.cta} onDone={close} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
