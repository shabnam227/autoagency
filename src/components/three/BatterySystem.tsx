/** Animated energy flow: battery → controller → motor → rear wheels, and charge port → battery while charging. */
import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { anim } from '../../animations/animState'

function flowMaterial(color: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uColor: { value: new THREE.Color(color) }, uDir: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uAmount; uniform vec3 uColor; uniform float uDir; varying vec2 vUv;
      void main(){
        float reveal = step(vUv.x, uAmount);
        float pulse = fract(vUv.x * 9.0 - uTime * 1.6 * uDir);
        float dash = smoothstep(0.0, 0.25, pulse) * (1.0 - smoothstep(0.35, 0.6, pulse));
        float core = 1.0 - abs(vUv.y - 0.5) * 2.0;
        float a = reveal * (0.25 + dash * 1.2) * core;
        gl_FragColor = vec4(uColor * (1.0 + dash * 2.0), a);
      }`,
  })
}

export default function BatterySystem({ anchors }: { anchors: Record<string, THREE.Vector3> }) {
  const { drive, charge, matDrive, matCharge } = useMemo(() => {
    const A = anchors
    const up = (v: THREE.Vector3, y: number) => v.clone().add(new THREE.Vector3(0, y, 0))
    const paths = [
      [up(A.battery, 0.15), up(A.battery, -0.1).add(new THREE.Vector3(0, 0, 0.35)), up(A.controller, 0.05)],
      [up(A.controller, 0.05), new THREE.Vector3(0.1, 0.32, -0.55), up(A.motor, 0.05)],
      [A.motor.clone(), new THREE.Vector3(0.4, 0.26, -0.95), A.wheelL.clone()],
      [A.motor.clone(), new THREE.Vector3(-0.3, 0.26, -0.95), A.wheelR.clone()],
    ]
    const matDrive = flowMaterial('#00E890')
    const matCharge = flowMaterial('#00BFFF')
    const tubes = (list: THREE.Vector3[][], mat: THREE.ShaderMaterial) =>
      list.map((pts) => {
        const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.011, 8, false), mat)
        m.renderOrder = 20
        return m
      })
    const chargePath = [[A.port.clone(), new THREE.Vector3(0.45, 0.7, -1.05), new THREE.Vector3(0.25, 0.68, -0.85), up(A.battery, 0.1)]]
    return { drive: tubes(paths, matDrive), charge: tubes(chargePath, matCharge), matDrive, matCharge }
  }, [anchors])

  useEffect(
    () => () => {
      ;[...drive, ...charge].forEach((m) => m.geometry.dispose())
      matDrive.dispose()
      matCharge.dispose()
    },
    [drive, charge, matDrive, matCharge],
  )

  useFrame((s) => {
    const t = s.clock.elapsedTime
    matDrive.uniforms.uTime.value = t
    matCharge.uniforms.uTime.value = t
    matDrive.uniforms.uAmount.value = anim.energy * 1.02
    matCharge.uniforms.uAmount.value = anim.chargeFlow * 1.02
    drive.forEach((m) => (m.visible = anim.energy > 0.01))
    charge.forEach((m) => (m.visible = anim.chargeFlow > 0.01))
  })

  return (
    <>
      {drive.map((m, i) => (
        <primitive key={`d${i}`} object={m} />
      ))}
      {charge.map((m, i) => (
        <primitive key={`c${i}`} object={m} />
      ))}
    </>
  )
}
