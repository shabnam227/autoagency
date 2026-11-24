/** Drag-to-rotate in the showroom without hijacking page scroll (touch-action: pan-y keeps vertical scrolling). */
import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { anim, orbit } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'

export default function ShowroomInput() {
  const el = useThree((s) => s.gl.domElement)
  useEffect(() => {
    let lx = 0
    let ly = 0
    let id: number | null = null
    const down = (e: PointerEvent) => {
      if (anim.showroom < 0.5) return
      id = e.pointerId
      lx = e.clientX
      ly = e.clientY
      orbit.dragging = true
      orbit.lastInteract = performance.now()
      const st = useAppStore.getState()
      if (st.view !== 'free' && st.view !== 'interior') st.set({ view: 'free' })
    }
    const move = (e: PointerEvent) => {
      if (!orbit.dragging || e.pointerId !== id) return
      const dx = e.clientX - lx
      const dy = e.clientY - ly
      lx = e.clientX
      ly = e.clientY
      orbit.yaw -= dx * 0.008
      if (e.pointerType === 'mouse') orbit.pitch = Math.min(0.9, Math.max(-0.05, orbit.pitch + dy * 0.004))
      orbit.lastInteract = performance.now()
    }
    const up = () => {
      orbit.dragging = false
      id = null
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [el])
  return null
}
