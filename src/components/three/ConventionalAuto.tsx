/**
 * Generic conventional (fuel) auto-rickshaw used only in the fare comparisons.
 * It reuses the procedural body with a different material set (no EV light signature,
 * plain paint, an exhaust pipe) and is clearly labelled as an illustrative comparison vehicle.
 */
import { useEffect, useMemo, useRef } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { anim, convOffset } from '../../animations/animState'
import { createVehicleMaterials, disposeMaterials } from './materials'
import { buildProceduralAuto, disposeObject, WHEEL_RADIUS } from './AutoComponents'
import { contactShadowTexture } from './ElectricAuto'
import { looks } from '../../config/characterConfig'
import Character from './characters/Character'
import { fareDemo, fareFor } from '../../config/fareConfig'
import { formatMoney } from '../../store/useFareStore'
import LiveValue from '../ui/LiveValue'

/** Floating fare counter shown above a vehicle during the fare comparison. */
export function FareTag({ side }: { side: 'conventional' | 'electric' }) {
  const el = useRef<HTMLDivElement>(null)
  const p = fareDemo.preset
  const model = side === 'electric' ? p.electric : p.conventional
  useFrame(() => {
    if (!el.current) return
    const show = anim.fareShow > 0.01 && anim.envCity > 0.5 && anim.fareDemo < 0.5
    el.current.style.display = show ? 'block' : 'none'
    el.current.style.opacity = String(anim.fareShow)
  })
  return (
    <Html center position={[0, 2.55, 0]} zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
      <div ref={el} className={`fare-tag ${side === 'electric' ? 'is-ev' : ''}`} style={{ display: 'none' }}>
        <div className="fare-tag-label">{side === 'electric' ? 'NOVA E3 · electric' : 'Conventional auto'}</div>
        <div className="fare-tag-value">
          <LiveValue get={() => fareFor(fareDemo.distanceKm * anim.fareProg, model) * Math.min(1, anim.fareProg * 50)} format={(v) => formatMoney(v, p.currency)} />
        </div>
        <div className="fare-tag-sub">
          <LiveValue get={() => fareDemo.distanceKm * anim.fareProg} format={(v) => `${v.toFixed(1)} km`} />
        </div>
      </div>
    </Html>
  )
}

export default function ConventionalAuto() {
  const m = useMemo(() => {
    const mats = createVehicleMaterials()
    mats.paint.color.set('#c9a227')
    mats.paint.metalness = 0.15
    mats.paint.roughness = 0.5
    mats.paint.clearcoat = 0.2
    mats.roof.color.set('#1a2a1e')
    mats.ledAccent.emissiveIntensity = 0
    mats.ledAccent.color.set('#2a2d33')
    mats.edge.opacity = 0
    return mats
  }, [])
  const built = useMemo(() => {
    const b = buildProceduralAuto(m)
    // no EV-specific parts on the comparison vehicle
    ;['charging_port', 'battery_pack', 'motor'].forEach((n) => b.parts[n] && (b.parts[n].visible = false))
    // exhaust pipe + silencer under the rear
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 14), m.chrome)
    ex.rotation.x = Math.PI / 2
    ex.position.set(-0.35, 0.3, -1.4)
    b.root.add(ex)
    const sil = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 18), m.graphite)
    sil.rotation.x = Math.PI / 2
    sil.position.set(-0.35, 0.3, -1.05)
    b.root.add(sil)
    b.root.visible = false
    return b
  }, [m])
  const tex = useMemo(contactShadowTexture, [])
  useEffect(
    () => () => {
      disposeObject(built.root)
      disposeMaterials(m)
      tex.dispose()
    },
    [built, m, tex],
  )

  useFrame((s) => {
    const vis = anim.cvVisible > 0.5
    built.root.visible = vis
    if (!vis) return
    built.root.position.set(anim.cvx + convOffset.x, 0, anim.cvz + convOffset.z)
    const a = (anim.codo + convOffset.odo) / WHEEL_RADIUS
    Object.values(built.spins).forEach((w) => (w.rotation.x = a))
    const road = Math.min(1, anim.speed / 30)
    built.sprung.position.y = Math.sin(anim.codo * 5.3) * 0.008 * road + Math.sin(s.clock.elapsedTime * 30) * 0.0025 // engine idle shake
    m.led.emissiveIntensity = 2.2
    m.tail.emissiveIntensity = 1.5
  })

  return (
    <>
      <primitive object={built.root} />
      {createPortal(
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.15]} renderOrder={1}>
            <planeGeometry args={[1.9, 3.6]} />
            <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.85} />
          </mesh>
          <FareTag side="conventional" />
        </>,
        built.root,
      )}
      {createPortal(
        <Character
          look={looks.conventionalDriver}
          pose={(p) => {
            if (anim.cvVisible < 0.5) return false
            p.x = 0
            p.y = 0.43
            p.z = 0.17
            p.gripW = 1
            p.sitTime = 1
            p.sway = 0.3 * Math.min(1, anim.speed / 18)
            return true
          }}
        />,
        built.sprung,
      )}
    </>
  )
}
