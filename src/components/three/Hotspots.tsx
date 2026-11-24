import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { anim } from '../../animations/animState'
import { parts as partMeta, techHotspots, interiorHotspots, showroomHotspots, comfortHotspots } from '../../config/vehicleConfig'
import { useAppStore } from '../../store/useAppStore'

/** Floating engineering labels for the exploded view. */
export function AssemblyLabels({ parts }: { parts: Record<string, THREE.Object3D> }) {
  const labelled = partMeta.filter((p) => p.showLabel && parts[p.name])
  const groups = useRef<(THREE.Group | null)[]>([])
  const els = useRef<(HTMLDivElement | null)[]>([])
  const centers = useRef<THREE.Vector3[]>([])

  useFrame(() => {
    const show = anim.labels > 0.01
    labelled.forEach((p, i) => {
      const g = groups.current[i]
      const el = els.current[i]
      if (!g || !el) return
      el.style.display = show ? 'block' : 'none'
      if (!show) return
      const o = parts[p.name]
      if (!centers.current[i]) {
        const b = new THREE.Box3().setFromObject(o)
        const c = b.getCenter(new THREE.Vector3())
        // convert to the part's parent space at the assembled state
        o.parent?.worldToLocal(c)
        c.sub(o.position).add(o.userData.base as THREE.Vector3)
        centers.current[i] = c
      }
      g.position.copy(centers.current[i]).add(o.position).sub(o.userData.base as THREE.Vector3)
      el.style.opacity = String(anim.labels)
    })
  })

  return (
    <>
      {labelled.map((p, i) => (
        <group key={p.name} ref={(g) => void (groups.current[i] = g)}>
          <Html center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div ref={(el) => void (els.current[i] = el)} className="part-label" style={{ display: 'none' }}>
              <span className="part-label-dot" />
              <span>{p.label}</span>
            </div>
          </Html>
        </group>
      ))}
    </>
  )
}

type Spot = { id: string; title: string; pos: readonly number[] }

function SpotSet({ spots, visible, prefix }: { spots: readonly Spot[]; visible: () => boolean; prefix: string }) {
  const wrap = useRef<(HTMLButtonElement | null)[]>([])
  const active = useAppStore((s) => s.hotspot)
  const set = useAppStore((s) => s.set)
  useFrame(() => {
    const v = visible()
    wrap.current.forEach((el) => {
      if (!el) return
      el.style.opacity = v ? '1' : '0'
      el.style.pointerEvents = v ? 'auto' : 'none'
      el.tabIndex = v ? 0 : -1
    })
  })
  return (
    <>
      {spots.map((s, i) => (
        <group key={s.id} position={s.pos as unknown as [number, number, number]}>
          <Html center zIndexRange={[30, 0]}>
            <button
              ref={(el) => void (wrap.current[i] = el)}
              className={`hotspot ${active === `${prefix}:${s.id}` ? 'is-active' : ''}`}
              style={{ opacity: 0, pointerEvents: 'none' }}
              aria-label={`Show details: ${s.title}`}
              data-cursor="hover"
              onClick={() => set({ hotspot: active === `${prefix}:${s.id}` ? null : `${prefix}:${s.id}` })}
            >
              <span className="hotspot-ring" />
              <span className="hotspot-core" />
              <span className="hotspot-label">{s.title}</span>
            </button>
          </Html>
        </group>
      ))}
    </>
  )
}

export function VehicleHotspots() {
  return (
    <>
      <SpotSet prefix="tech" spots={techHotspots} visible={() => anim.techHotspots > 0.5} />
      <SpotSet prefix="int" spots={interiorHotspots} visible={() => anim.interiorHotspots > 0.5} />
      <SpotSet prefix="comfort" spots={comfortHotspots} visible={() => anim.comfortHotspots > 0.5} />
      <SpotSet
        prefix="show"
        spots={showroomHotspots as unknown as Spot[]}
        visible={() => anim.showroom > 0.9 && useAppStore.getState().view !== 'interior' && !useAppStore.getState().exploded}
      />
    </>
  )
}
