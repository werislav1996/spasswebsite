import { Dialogue } from './speech.js'
import { Foley } from './foley.js'

// Material, Grundton, Rauschanteil und Abklingzeit pro Spiel.
const voices = [
  ['sine', 540, 0.18, 0.12],
  ['square', 392, 0, 0.11],
  ['triangle', 275, 0.61, 0.08],
  ['triangle', 172, 0.35, 0.13],
  ['sawtooth', 105, 0.8, 0.55],
  ['sine', 1230, 0.09, 0.4],
  ['sawtooth', 102, 0.47, 0.14],
  ['triangle', 790, 0.12, 0.61],
  ['sine', 680, 0.35, 0.31],
  ['triangle', 330, 0.24, 0.1],
  ['sine', 920, 0.22, 0.085],
  ['triangle', 385, 0.5, 0.27],
  ['square', 155, 0.49, 0.085],
]
const notes = [
  0, 4, 7, 9, 7, 4, 2, -3, 0, 2, 4, 7, 11, 9, 7, 2, 5, 9, 12, 14, 12, 9, 7, 5, 4, 0, 2, 4, 7, 2, -1, -5,
]
const roots = [0, 0, 5, 7, 0, -3, 2, 7, 5, 5, 0, -3, 2, 7, 0, 7]
export class AudioBus {
  constructor(settings) {
    this.settings = settings
    this.sources = new Set()
    this.dialogue = new Dialogue(this)
    this.foley = new Foley(this)
    this.scene = -1
    this.paused = false
  }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC || this.dialogue.mediaOnly) return this.dialogue.useMediaPlayer()
      try {
        this.ctx = new AC()
      } catch {
        return this.dialogue.useMediaPlayer()
      }
      const a = this.ctx
      this.bus = {}
      const master = (this.bus.master = a.createGain()),
        comp = a.createDynamicsCompressor()
      master.connect(comp)
      comp.connect(a.destination)
      for (const k of ['music', 'fx', 'voice']) {
        const g = (this.bus[k] = a.createGain())
        g.connect(master)
      }
      this.noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      this.mix()
      this.change(this.scene)
      this.tune([0, 7, 12, 16])
    }
    if (!this.paused && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
  }
  mix() {
    if (!this.dialogue.enabled) this.dialogue.stop()
    if (!this.ctx) {
      if (this.dialogue.source)
        this.dialogue.source.volume = (this.settings.voice * this.settings.master) / 10000
      return
    }
    const speaking = Boolean(this.dialogue.source)
    for (const [k, g] of Object.entries(this.bus)) {
      const duck = speaking ? (k === 'music' ? 0.28 : k === 'fx' ? 0.47 : 1) : 1
      g.gain.setTargetAtTime(
        this.settings.mute ? 0 : (this.settings[k] * duck) / 100,
        this.ctx.currentTime,
        speaking ? 0.024 : 0.045,
      )
    }
  }
  change(scene) {
    this.dialogue.stop()
    this.scene = scene
    this.foley.prepare(scene)
    if (!this.ctx) return
    const a = this.ctx
    for (const src of this.sources) {
      src.env.gain.cancelScheduledValues(a.currentTime)
      src.env.gain.setTargetAtTime(0.0001, a.currentTime, 0.012)
      src.stop(a.currentTime + 0.05)
    }
    this.step = 0
    this.next = a.currentTime + 0.08
    this.ambient = this.next
  }
  pause(b) {
    if (b) this.dialogue.stop()
    this.paused = b
    if (this.ctx) (b ? this.ctx.suspend() : this.ctx.resume()).catch(() => {})
  }
  sample(buffer, rate, volume, pan, maxLength, channel) {
    const a = this.ctx
    if (this.paused || this.sources.size >= 34 || this.settings.mute || !this.settings[channel]) return false
    const t = a.currentTime,
      d = Math.min(maxLength, buffer.duration / rate)
    const src = a.createBufferSource(),
      g = a.createGain(),
      stereo = a.createStereoPanner()
    src.buffer = buffer
    src.playbackRate.value = rate
    stereo.pan.value = pan
    src.connect(g).connect(stereo).connect(this.bus[channel])
    g.gain.setValueAtTime(volume, t)
    g.gain.setValueAtTime(volume, t + d * 0.73)
    g.gain.linearRampToValueAtTime(0, t + d)
    src.env = g
    src.onended = () => {
      this.sources.delete(src)
      src.disconnect()
      g.disconnect()
      stereo.disconnect()
    }
    this.sources.add(src)
    src.start(t)
    src.stop(t + d)
    return true
  }
  play(f, end, d, v, type = 'sine', bus = 'fx', pan = 0, delay = 0) {
    const a = this.ctx
    if (!a || this.paused || this.sources.size >= 34 || this.settings.mute || !this.settings[bus]) return
    const t = a.currentTime + delay,
      src = type === 'noise' ? a.createBufferSource() : a.createOscillator(),
      g = a.createGain()
    let output = src
    if (type === 'noise') {
      src.buffer = this.noise
      src.loop = true
      const filter = a.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = f
      filter.Q.value = 0.68
      src.connect(filter)
      output = filter
    } else {
      src.type = type
      src.frequency.setValueAtTime(f, t)
      src.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + d)
    }
    const p = a.createStereoPanner()
    p.pan.value = pan
    output.connect(g)
    g.connect(p)
    p.connect(this.bus[bus])
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, v), t + Math.min(0.018, d * 0.12))
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    src.env = g
    src.onended = () => {
      this.sources.delete(src)
      src.disconnect()
      if (output !== src) output.disconnect()
      g.disconnect()
      p.disconnect()
    }
    this.sources.add(src)
    src.start(t)
    src.stop(t + d + 0.01)
  }
  tune(sequence, bus = 'fx', base = 330, type = 'triangle') {
    sequence.forEach((n, i) =>
      this.play(base * 2 ** (n / 12), base * 2 ** (n / 12), 0.32, 0.19, type, bus, 0, i * 0.095),
    )
  }
  voice(id, happy = true) {
    const seq = [
      [0, 4, 7, 12],
      [12, 7, 14],
      [0, 7, 11],
      [3, 11, 7],
    ][id]
    this.tune(
      happy ? seq : seq.map((v) => -v),
      'voice',
      [210, 375, 314, 468][id],
      id === 3 ? 'sine' : 'triangle',
    )
  }
  fx(kind = 'hit', power = 1, p = 0) {
    if (!this.ctx || this.paused || this.settings.mute) return
    const signal = this.scene === 7 && kind === 'go'
    const pan = this.scene === -1 || signal ? 0 : p ? 0.28 : -0.28
    // Echte Gegenkontakte dürfen im selben Frame erklingen. Die Physik filtert ruhende Kontakte.
    power = Math.min(1, Math.max(0, power))
    if (!power) return
    const sampled = this.foley.strike(kind, power, pan)
    if (kind.startsWith('cat') || kind === 'breeze' || (sampled && kind === 'menu')) return
    if (sampled) power *= 0.42
    const note = (hz, to, d, v, type = 'sine', delay = 0) =>
      this.play(hz, to, d, v * power, type, 'fx', pan, delay)
    switch (kind) {
      case 'whistle':
        note(1750, 2220, 0.34, 0.16)
        note(1850, 2260, 0.3, 0.05)
        note(5300, 0, 0.3, 0.1, 'noise')
        return
      case 'snip':
        note(5800, 0, 0.09, 0.38, 'noise')
        note(1635, 912, 0.095, 0.14, 'triangle', 0.06)
        note(4800, 0, 0.12, 0.31, 'noise', 0.065)
        return
      case 'spring':
        for (let i = 0; i < 5; i++) note(130 + i * 75, 605 - i * 27, 0.16, 0.18, 'triangle', i * 0.066)
        note(4800, 0, 0.67, 0.35, 'noise', 0.22)
        return
      case 'radio':
        note(3150, 0, 0.18, 0.25, 'noise')
        note(950, 950, 0.1, 0.08, 'square', 0.08)
        return
      case 'step':
        note(170, 70, 0.14, 0.2)
        note(3500, 0, 0.22, 0.17, 'noise')
        return
      case 'roll':
        note(this.scene === 5 ? 2100 : 390, 0, 0.48, 0.15, 'noise')
        note(this.scene === 10 ? 120 : 165, 62, 0.34, 0.07)
        return
    }
    if (this.scene === 4 && kind === 'fire') {
      note(88, 25, 0.8, 0.41)
      note(320, 0, 0.88, 0.54, 'noise')
      note(167, 0, 1, 0.16, 'noise', 0.17)
    }
    if (this.scene === 8 && kind === 'water') {
      note(460, 0, 0.48, 0.25, 'noise')
      note(215, 820, 0.16, 0.16, 'sine', 0.15)
    }
    if (this.scene === 11 && kind === 'fire') {
      note(750, 180, 0.17, 0.31)
      note(2350, 0, 0.52, 0.15, 'noise', 0.09)
    }
    if (this.scene === 7 && kind === 'go') {
      for (const h of [623, 1247, 1887]) note(h, h * 0.99, 0.87, 0.105)
    }
    if (this.scene === 9 && kind === 'drop') {
      for (let i = 0; i < 6; i++) note(470 - i * 33, 150, 0.17, 0.16, 'triangle', 0.07 * i)
    }
    if (this.scene === 2 && kind === 'hit') {
      note(4600, 0, 0.21, 0.19, 'noise')
      note(1160, 0, 0.17, 0.17, 'noise', 0.04)
    }
    if (this.scene === 6 && kind === 'hit') {
      note(185, 307, 0.22, 0.09, 'triangle')
      note(1390, 0, 0.15, 0.14, 'noise')
    }
    if (kind === 'win' || kind === 'draw' || kind === 'lose' || kind === 'start' || kind === 'menu') {
      this.tune(
        {
          win: [0, 4, 7, 12, 16, 19],
          draw: [7, 5, 7, 5],
          lose: [7, 4, 0, -5],
          start: [0, 7, 12],
          menu: [7, 12],
        }[kind],
      )
      return
    }
    const [type, base, noise, d] = voices[this.scene] || ['sine', 440, 0, 0.18]
    const mult =
      {
        wall: 0.6,
        goal: 1.6,
        fail: 0.37,
        aim: 0.8,
        drop: 0.5,
        tick: 1.8,
        go: 2,
        slide: 0.28,
        water: 0.22,
        fire: 1.25,
        hit: 1,
      }[kind] || 1
    const f = base * mult * (signal ? 1 : (p ? 1.1 : 1) * (0.97 + 0.06 * Math.random())),
      vol = 0.22 * Math.min(1, Math.max(0.1, power))
    this.play(
      f,
      f * (kind === 'fail' ? 0.23 : kind === 'fire' ? 0.18 : 0.82),
      d,
      vol * (1 - noise * 0.6),
      type,
      'fx',
      pan,
    )
    this.play(f * 3, 0, d * 1.4, vol * noise, 'noise', 'fx', pan)
    if (['wall', 'drop', 'hit', 'fire'].includes(kind))
      this.play(f * 2.72, f * 2, d * 0.65, vol * 0.34, 'sine', 'fx', pan)
    if (kind === 'water' || kind === 'goal' || kind === 'slide')
      this.play(kind === 'goal' ? 880 : 1800, 0, 0.8, vol * 1.4, 'noise', 'fx', pan)
    if (kind === 'goal' || kind === 'go') this.tune(kind === 'go' ? [7, 19] : [0, 4, 7], 'fx', 440, 'sine')
  }
  update() {
    if (this.paused) return
    if (this.dialogue.mediaOnly) return this.dialogue.updateMedia()
    if (!this.ctx) return
    const t = this.ctx.currentTime
    if (this.next < t - 0.2) this.next = t
    if (this.scene === -1 || this.scene === 12) {
      while (this.next < t + 0.12) {
        const k = this.step,
          bar = Math.floor(k / 8) % 16,
          delay = Math.max(0, this.next - t),
          root = roots[bar],
          bomb = this.scene === 12
        const f =
          (bomb ? 110 : 294) * 2 ** (((bomb ? [0, 1, 0, 7][k % 4] : notes[(k + bar * 3) % 32]) + root) / 12)
        if (k % 8 !== 5)
          this.play(
            f,
            f * 0.999,
            0.35,
            k % 2 ? 0.048 : 0.088,
            'triangle',
            'music',
            k % 2 ? -0.15 : 0.15,
            delay,
          )
        if (k % 4 === 0)
          this.play(73.5 * 2 ** (root / 12), 73.5 * 2 ** (root / 12), 0.62, 0.14, 'sine', 'music', 0, delay)
        if (k % 4 === 2) this.play(4800, 0, 0.09, 0.034, 'noise', 'music', 0, delay)
        this.step = (k + 1) % 128
        this.next += bomb ? 0.24 : 0.3125
      }
    }
    if (this.scene >= 0 && t >= this.ambient) {
      const i = this.scene
      this.play(
        [1350, 330, 2600, 780, 440, 220, 920, 630, 1150, 370, 260, 1650, 420][i],
        0,
        3,
        0.052,
        'noise',
      )
      if (i === 11 && t >= (this.birdsAt ?? 0)) {
        this.fx('breeze', 0.8)
        this.birdsAt = t + 6 + 4 * Math.random()
      }
      if ([4, 7, 8].includes(i))
        this.play(
          [0, 0, 0, 0, 92, 0, 0, 196, 970, 0, 0, 2000][i],
          i === 11 ? 3000 : i === 8 ? 970 : 100,
          0.39,
          0.037,
          'sine',
          'fx',
          0.25,
        )
      if (i === 12) this.fx('tick', 0.5)
      this.ambient = t + (i === 12 ? 0.72 : 1.65)
    }
  }
}
