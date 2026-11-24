import { scenes } from '../../config/sceneConfig'
import { useAppStore } from '../../store/useAppStore'
import { scrollToId } from '../../utils/scroll'

export default function SceneNavigation() {
  const active = useAppStore((s) => s.activeScene)
  const inCinematic = useAppStore((s) => s.inCinematic)
  const loaded = useAppStore((s) => s.loaded)
  return (
    <nav
      aria-label="Scene navigation"
      className={`fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 transition-opacity duration-500 lg:flex ${inCinematic && loaded ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      {scenes.map((s) => {
        const on = s.id === active
        return (
          <button key={s.id} onClick={() => scrollToId(s.id)} className="group flex items-center justify-end gap-3 focus-ring" aria-label={`Go to scene ${s.index}: ${s.title}`} aria-current={on ? 'step' : undefined} data-cursor="hover">
            <span className={`font-display text-[10px] tracking-[0.2em] uppercase transition-all duration-300 ${on ? 'text-fg' : 'text-fg-2'} translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100`}>
              {s.index} {s.title}
            </span>
            <span className={`block h-[2px] rounded-full transition-all duration-500 ${on ? 'w-6 bg-volt' : 'w-3 bg-white/30 group-hover:w-5 group-hover:bg-white/70'}`} />
          </button>
        )
      })}
    </nav>
  )
}
