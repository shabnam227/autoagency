import { Lightbulb, LightbulbOff, RotateCcw, ZoomIn, ZoomOut, Boxes, Pause, Play, Car, Armchair, Hand } from 'lucide-react'
import { paintColors } from '../../config/vehicleConfig'
import { useAppStore, type ShowroomView } from '../../store/useAppStore'
import { orbit } from '../../animations/animState'
import { sound } from '../../utils/audio'

const views: { id: ShowroomView; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'rear', label: 'Rear' },
  { id: 'free', label: '360°' },
]

function Tool({ on, label, onClick, children }: { on?: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={() => {
        sound.click()
        onClick()
      }}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full border transition focus-ring ${on ? 'border-volt bg-volt/15 text-volt' : 'hairline text-fg-2 hover:border-white/40 hover:text-fg'}`}
    >
      {children}
    </button>
  )
}

export default function VehicleCustomizer({ webgl = true }: { webgl?: boolean }) {
  const s = useAppStore()
  const current = paintColors.find((c) => c.id === s.paint)!
  const interact = () => (orbit.lastInteract = performance.now())
  return (
    <div className="short-scale glass interactive w-full rounded-3xl p-4 md:w-[380px] md:p-6">
      <div className="flex items-baseline justify-between">
        <div className="eyebrow">Colour</div>
        <div className="font-display text-sm">{current.name}</div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3" role="radiogroup" aria-label="Body colour">
        {paintColors.map((c) => (
          <button
            key={c.id}
            role="radio"
            aria-checked={s.paint === c.id}
            aria-label={c.name}
            title={c.name}
            onClick={() => {
              sound.click()
              s.set({ paint: c.id })
            }}
            className={`relative h-10 w-10 rounded-full transition-transform focus-ring ${s.paint === c.id ? 'scale-110' : 'hover:scale-105'}`}
            style={{ background: `radial-gradient(circle at 30% 30%, #ffffff55, transparent 45%), ${c.hex}` }}
          >
            {s.paint === c.id && <span className="absolute -inset-1.5 rounded-full border border-volt" />}
          </button>
        ))}
      </div>

      {webgl && (
        <>
          <div className="eyebrow mt-6">View</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {views.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  interact()
                  s.set({ view: v.id })
                }}
                aria-pressed={s.view === v.id}
                className={`btn btn-sm !h-9 !px-4 ${s.view === v.id ? 'btn-primary' : 'btn-ghost'}`}
              >
                {v.label}
              </button>
            ))}
            <button onClick={() => s.set({ view: s.view === 'interior' ? 'free' : 'interior' })} aria-pressed={s.view === 'interior'} className={`btn btn-sm !h-9 !px-4 ${s.view === 'interior' ? 'btn-primary' : 'btn-ghost'}`}>
              {s.view === 'interior' ? <Car size={14} /> : <Armchair size={14} />} {s.view === 'interior' ? 'Exterior' : 'Interior'}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Tool on={s.headlightsUser} label={s.headlightsUser ? 'Turn headlights off' : 'Turn headlights on'} onClick={() => s.set({ headlightsUser: !s.headlightsUser })}>
              {s.headlightsUser ? <Lightbulb size={16} /> : <LightbulbOff size={16} />}
            </Tool>
            <Tool on={s.exploded} label={s.exploded ? 'Assemble vehicle' : 'Exploded view'} onClick={() => s.set({ exploded: !s.exploded, hotspot: null })}>
              <Boxes size={16} />
            </Tool>
            <Tool on={s.autoRotate} label={s.autoRotate ? 'Pause auto-rotation' : 'Start auto-rotation'} onClick={() => s.set({ autoRotate: !s.autoRotate })}>
              {s.autoRotate ? <Pause size={16} /> : <Play size={16} />}
            </Tool>
            <Tool label="Zoom in" onClick={() => s.set({ zoom: Math.min(1.8, +(s.zoom + 0.2).toFixed(2)) })}>
              <ZoomIn size={16} />
            </Tool>
            <Tool label="Zoom out" onClick={() => s.set({ zoom: Math.max(0.7, +(s.zoom - 0.2).toFixed(2)) })}>
              <ZoomOut size={16} />
            </Tool>
            <Tool label="Reset camera" onClick={() => s.set({ view: 'free', zoom: 1, exploded: false, resetToken: s.resetToken + 1 })}>
              <RotateCcw size={16} />
            </Tool>
          </div>
          <p className="mt-4 hidden items-center gap-2 text-xs text-fg-2 md:flex">
            <Hand size={12} /> Drag the vehicle to rotate · tap hotspots to explore
          </p>
        </>
      )}
      <div className="mt-6 hidden gap-2 md:flex">
        <button className="btn btn-primary flex-1" onClick={() => s.set({ modal: 'reservation' })}>
          Book Now
        </button>
        <button className="btn btn-ghost" onClick={() => s.set({ modal: 'booking' })}>
          Test drive
        </button>
      </div>
    </div>
  )
}
