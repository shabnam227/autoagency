import { Component, type ReactNode } from 'react'
import { VehicleSide } from './VehicleSVG'
import { useAppStore } from '../../store/useAppStore'
import { paintColors } from '../../config/vehicleConfig'

/** Static backdrop used when WebGL is unavailable: the full site keeps working without 3D. */
export function StaticBackdrop() {
  const paint = useAppStore((s) => s.paint)
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(ellipse_at_60%_70%,#10241c_0%,#080B10_60%)]" aria-hidden="true">
      <VehicleSide color={paintColors.find((c) => c.id === paint)!.hex} className="absolute bottom-[8%] right-[-5%] w-[90vw] max-w-[1100px] opacity-90 md:right-[4%] md:w-[60vw]" />
      <div className="absolute inset-x-0 bottom-[8%] h-px bg-gradient-to-r from-transparent via-volt/40 to-transparent" />
    </div>
  )
}

/** Falls back to the static site if the WebGL scene throws (e.g. context creation fails). */
export class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error('3D scene failed, switching to static fallback:', error)
    useAppStore.getState().set({ webgl: false, canvasReady: true })
  }
  render() {
    return this.state.failed ? <StaticBackdrop /> : this.props.children
  }
}
