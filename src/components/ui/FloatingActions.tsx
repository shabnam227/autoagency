import { MessageCircle } from 'lucide-react'
import { brandConfig } from '../../config/brandConfig'
import { useAppStore } from '../../store/useAppStore'

export function WhatsAppButton() {
  const href = `https://wa.me/${brandConfig.contact.whatsapp}?text=${encodeURIComponent(`Hi, I'm interested in the ${brandConfig.model}.`)}`
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      className="fixed bottom-20 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-[#06210f] shadow-[0_10px_30px_-8px_rgba(37,211,102,0.6)] transition hover:scale-105 md:bottom-6 md:right-6 md:h-14 md:w-14 focus-ring"
    >
      <MessageCircle size={22} />
    </a>
  )
}

export function MobileBookBar() {
  const set = useAppStore((s) => s.set)
  const loaded = useAppStore((s) => s.loaded)
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-white/5 bg-ink/80 p-3 backdrop-blur-xl transition-transform duration-500 md:hidden ${loaded ? '' : 'translate-y-full'}`}>
      <button className="btn btn-primary btn-sm flex-1" onClick={() => set({ modal: 'booking' })}>
        Book a Test Drive
      </button>
      <a className="btn btn-ghost btn-sm" href={brandConfig.brochureUrl} download>
        Brochure
      </a>
    </div>
  )
}
