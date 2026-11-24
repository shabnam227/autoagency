/**
 * Optional synthesized sound design (no audio files required). Disabled by default;
 * only starts after an explicit user gesture on the sound toggle.
 */
import { anim } from '../animations/animState'

class SoundEngine {
  ctx: AudioContext | null = null
  master: GainNode | null = null
  hum: OscillatorNode | null = null
  hum2: OscillatorNode | null = null
  humGain: GainNode | null = null
  filter: BiquadFilterNode | null = null
  pad: GainNode | null = null
  raf = 0

  enable() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctx()
      const ctx = this.ctx
      this.master = ctx.createGain()
      this.master.gain.value = 0
      this.master.connect(ctx.destination)
      this.filter = ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 600
      this.filter.connect(this.master)
      this.humGain = ctx.createGain()
      this.humGain.gain.value = 0
      this.humGain.connect(this.filter)
      this.hum = ctx.createOscillator()
      this.hum.type = 'sawtooth'
      this.hum.frequency.value = 80
      this.hum.connect(this.humGain)
      this.hum.start()
      this.hum2 = ctx.createOscillator()
      this.hum2.type = 'sine'
      this.hum2.frequency.value = 160
      this.hum2.connect(this.humGain)
      this.hum2.start()
      // ambient pad
      this.pad = ctx.createGain()
      this.pad.gain.value = 0.03
      this.pad.connect(this.master)
      ;[55, 82.4, 110].forEach((f) => {
        const o = ctx.createOscillator()
        o.type = 'sine'
        o.frequency.value = f
        o.connect(this.pad!)
        o.start()
      })
    }
    this.ctx.resume()
    this.master!.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.3)
    const loop = () => {
      if (!this.ctx || !this.hum || !this.humGain || !this.filter) return
      const t = this.ctx.currentTime
      const drive = Math.max(anim.motorOn * 0.4, Math.min(1, anim.speed / 45)) + anim.motorSpin * 0.5
      this.hum.frequency.setTargetAtTime(70 + anim.speed * 9 + anim.motorSpin * 120, t, 0.1)
      this.hum2?.frequency.setTargetAtTime(140 + anim.speed * 18 + anim.motorSpin * 240, t, 0.1)
      this.humGain.gain.setTargetAtTime(drive * 0.06 + anim.chargeFlow * 0.02, t, 0.15)
      this.filter.frequency.setTargetAtTime(400 + anim.speed * 30, t, 0.2)
      this.raf = requestAnimationFrame(loop)
    }
    cancelAnimationFrame(this.raf)
    loop()
  }

  disable() {
    cancelAnimationFrame(this.raf)
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15)
      const ctx = this.ctx
      window.setTimeout(() => ctx.state === 'running' && ctx.suspend(), 400)
    }
  }

  click() {
    if (!this.ctx || this.ctx.state !== 'running' || !this.master) return
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.frequency.value = 1400
    o.type = 'triangle'
    g.gain.value = 0.05
    g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08)
    o.connect(g)
    g.connect(this.master)
    o.start()
    o.stop(this.ctx.currentTime + 0.09)
  }
}

export const sound = new SoundEngine()
