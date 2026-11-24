import { useRef } from 'react'
import { useTicker } from '../../hooks/useTicker'

/** Writes a value from the animation state straight into the DOM every frame (no React re-render). */
export default function LiveValue({ get, format = (v) => String(Math.round(v)), className }: { get: () => number; format?: (v: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef('')
  useTicker(() => {
    const s = format(get())
    if (s !== last.current && ref.current) {
      ref.current.textContent = s
      last.current = s
    }
  })
  return <span ref={ref} className={className} />
}

/** Sets a CSS custom property (0..1) from the animation state every frame. */
export function LiveVar({ get, name, children, className, style }: { get: () => number; name: string; children?: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  useTicker(() => ref.current?.style.setProperty(name, String(get())))
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  )
}
