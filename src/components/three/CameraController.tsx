/**
 * Applies the scroll-driven camera from `anim`, plus:
 *  - the opening dolly (intro.cam), desktop mouse parallax,
 *  - the user-controlled orbit in the showroom (blended in by anim.showroom).
 */
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { anim, intro, orbit, pointer } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'
import { damp } from '../../utils/math'

/** Current look-at point (world space), shared with depth of field. */
export const cameraFocus = new THREE.Vector3()

const VIEW_YAW: Record<string, number> = { front: 0.35, rear: Math.PI - 0.35, side: Math.PI / 2 }

export default function CameraController() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const view = useRef({ shift: -1, w: 0, h: 0 })
  const tmp = useRef({
    pos: new THREE.Vector3(),
    tgt: new THREE.Vector3(),
    oPos: new THREE.Vector3(),
    oTgt: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    par: { x: 0, y: 0 },
    o: { yaw: orbit.yaw, pitch: orbit.pitch, dist: orbit.dist, interior: 0 },
    lastView: 'free',
    lastReset: 0,
  })

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const st = useAppStore.getState()
    const T = tmp.current
    const fx = anim.follow

    // base (scroll) camera; in follow mode offsets are vehicle-relative and (optionally) rotate with its heading
    const yaw = anim.vRot * anim.followYaw * fx
    const cy = Math.cos(yaw)
    const sy = Math.sin(yaw)
    const rx = (x: number, z: number) => x * cy + z * sy
    const rz = (x: number, z: number) => -x * sy + z * cy
    T.pos.set(anim.cam.x + fx * (anim.vx + rx(anim.cam.x, anim.cam.z) - anim.cam.x), anim.cam.y, anim.cam.z + fx * (anim.vz + rz(anim.cam.x, anim.cam.z) - anim.cam.z))
    T.tgt.set(anim.target.x + fx * (anim.vx + rx(anim.target.x, anim.target.z) - anim.target.x), anim.target.y, anim.target.z + fx * (anim.vz + rz(anim.target.x, anim.target.z) - anim.target.z))

    // intro dolly: start further back and higher
    if (intro.cam > 0.001) {
      T.dir.copy(T.pos).sub(T.tgt).normalize()
      T.pos.addScaledVector(T.dir, intro.cam * 5).add(new THREE.Vector3(0, intro.cam * 0.8, 0))
    }

    // parallax
    const allowPar = !st.reducedMotion && anim.showroom < 0.5
    T.par.x = damp(T.par.x, allowPar ? pointer.x : 0, 3, dt)
    T.par.y = damp(T.par.y, allowPar ? pointer.y : 0, 3, dt)
    const parAmt = anim.follow ? 0.35 : 0.22
    T.pos.x += T.par.x * parAmt
    T.pos.y += T.par.y * parAmt * 0.5

    // showroom orbit
    if (anim.showroom > 0.001) {
      if (st.resetToken !== T.lastReset) {
        T.lastReset = st.resetToken
        orbit.yaw = 0.6
        orbit.pitch = 0.18
      }
      if (st.view !== T.lastView) {
        T.lastView = st.view
        if (VIEW_YAW[st.view] !== undefined) {
          // shortest path to the preset yaw
          const target = VIEW_YAW[st.view]
          const cur = orbit.yaw
          orbit.yaw = cur + ((((target - cur) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI
          orbit.pitch = 0.12
        }
      }
      const idle = performance.now() - orbit.lastInteract > 2500
      if (st.autoRotate && st.view === 'free' && !orbit.dragging && idle && !st.reducedMotion) orbit.yaw += dt * 0.22
      T.o.yaw = damp(T.o.yaw, orbit.yaw, 6, dt)
      T.o.pitch = damp(T.o.pitch, orbit.pitch, 6, dt)
      T.o.dist = damp(T.o.dist, 6.2 / st.zoom, 5, dt)
      T.o.interior = damp(T.o.interior, st.view === 'interior' ? 1 : 0, 3.5, dt)
      const cp = Math.cos(T.o.pitch)
      T.oTgt.set(0, 0.85, 0)
      T.oPos.set(Math.sin(T.o.yaw) * cp * T.o.dist, 0.85 + Math.sin(T.o.pitch) * T.o.dist, Math.cos(T.o.yaw) * cp * T.o.dist)
      // interior view: driver eye looking through the windshield, yaw-adjustable
      const iy = (T.o.yaw - 0.6) * 0.5
      T.oPos.lerp(new THREE.Vector3(0, 1.5, 0.05), T.o.interior)
      T.oTgt.lerp(new THREE.Vector3(Math.sin(iy) * 1.5, 1.15 - T.o.pitch * 0.5, 0.05 + Math.cos(iy) * 1.5), T.o.interior)
      T.pos.lerp(T.oPos, anim.showroom)
      T.tgt.lerp(T.oTgt, anim.showroom)
    }

    camera.position.copy(T.pos)
    camera.lookAt(T.tgt)
    cameraFocus.copy(T.tgt)
    const fov = THREE.MathUtils.lerp(anim.fov, 40, Math.max(T.o.interior * anim.showroom, 0))
    const aspectFix = camera.aspect < 1 ? 1 + (1 - camera.aspect) * 0.9 : 1 // portrait screens: widen fov to frame the vehicle
    const finalFov = Math.min(80, fov * aspectFix)
    if (Math.abs(camera.fov - finalFov) > 0.01) {
      camera.fov = finalFov
      camera.updateProjectionMatrix()
    }
    // frame the subject beside the copy on wide screens; centred on portrait/mobile
    const wide = THREE.MathUtils.clamp((camera.aspect - 1) / 0.5, 0, 1)
    const shift = Math.round(anim.shiftX * wide * 1000) / 1000
    // portrait: lift the subject into the upper half, above the copy and controls
    const lift = Math.round((1 - wide) * 0.13 * (1 - T.o.interior * anim.showroom) * 1000) / 1000
    const key = shift * 10 + lift
    const V = view.current
    if (key !== V.shift || size.width !== V.w || size.height !== V.h) {
      V.shift = key
      V.w = size.width
      V.h = size.height
      if (shift === 0 && lift === 0) camera.clearViewOffset()
      else camera.setViewOffset(size.width, size.height, -shift * size.width, lift * size.height, size.width, size.height)
    }
  })
  return null
}
