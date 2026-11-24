/** Drifting electric particles around the vehicle (shader-animated, one draw call). */
import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { anim, intro } from '../../animations/animState'
import { useAppStore } from '../../store/useAppStore'

export default function Particles() {
  const tier = useAppStore((s) => s.tier)
  const reduced = useAppStore((s) => s.reducedMotion)
  const count = tier === 'high' ? 1600 : tier === 'medium' ? 900 : 350
  const { geo, mat, points } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const p = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = 1.5 + Math.random() * 9
      const a = Math.random() * Math.PI * 2
      p[i * 3] = Math.cos(a) * r
      p[i * 3 + 1] = Math.random() * 5
      p[i * 3 + 2] = Math.sin(a) * r
      seed[i] = Math.random()
    }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPixel: { value: Math.min(window.devicePixelRatio, 2) }, uGreen: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uPixel; attribute float aSeed; varying float vSeed; varying float vFade;
        void main(){
          vec3 p = position;
          float t = uTime * (0.15 + aSeed * 0.25);
          p.y = mod(p.y + t, 5.0);
          p.x += sin(t * 2.0 + aSeed * 30.0) * 0.3;
          p.z += cos(t * 1.7 + aSeed * 20.0) * 0.3;
          vFade = smoothstep(0.0, 0.8, p.y) * (1.0 - smoothstep(4.0, 5.0, p.y));
          vSeed = aSeed;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (4.0 + aSeed * 10.0) * uPixel / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity; uniform float uGreen; varying float vSeed; varying float vFade;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          vec3 c = mix(vec3(0.0, 0.75, 1.0), vec3(0.0, 0.91, 0.56), clamp(vSeed + uGreen, 0.0, 1.0));
          gl_FragColor = vec4(c * 1.6, a * vFade * uOpacity * (0.35 + vSeed * 0.65));
        }`,
    })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    return { geo, mat, points }
  }, [count])

  useEffect(() => () => {
    geo.dispose()
    mat.dispose()
  }, [geo, mat])

  useFrame((s) => {
    mat.uniforms.uTime.value = reduced ? 0 : s.clock.elapsedTime
    mat.uniforms.uOpacity.value = anim.particles * intro.particles
    mat.uniforms.uGreen.value = anim.envCity > 0.5 ? 1 : 0
    points.position.set(anim.vx, 0, anim.vz)
    points.visible = anim.particles * intro.particles > 0.01
  })

  return <primitive object={points} />
}
