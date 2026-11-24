import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { techHotspots, interiorHotspots, showroomHotspots, comfortHotspots } from '../../config/vehicleConfig'
import { useAppStore } from '../../store/useAppStore'

const all: Record<string, { title: string; body: string }> = {}
techHotspots.forEach((h) => (all[`tech:${h.id}`] = h))
interiorHotspots.forEach((h) => (all[`int:${h.id}`] = h))
showroomHotspots.forEach((h) => (all[`show:${h.id}`] = h))
comfortHotspots.forEach((h) => (all[`comfort:${h.id}`] = h))

/** Detail card for the currently selected 3D hotspot. */
export default function InfoPanel() {
  const id = useAppStore((s) => s.hotspot)
  const set = useAppStore((s) => s.set)
  const item = id ? all[id] : null
  return (
    <AnimatePresence>
      {item && (
        <motion.aside
          key={id}
          role="dialog"
          aria-label={item.title}
          className="glass fixed bottom-24 left-1/2 z-50 w-[min(92vw,380px)] -translate-x-1/2 rounded-2xl p-6 md:bottom-10 md:left-10 md:translate-x-0"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <button className="absolute right-4 top-4 text-fg-2 hover:text-fg focus-ring" aria-label="Close details" onClick={() => set({ hotspot: null })}>
            <X size={18} />
          </button>
          <div className="eyebrow mb-3">{id?.startsWith('comfort:') ? 'Passenger comfort' : 'Component'}</div>
          <h3 className="font-display text-xl font-semibold">{item.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-fg-2">{item.body}</p>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
