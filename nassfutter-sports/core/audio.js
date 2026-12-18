import { Announcer } from './announcer.js'

export class AudioBus {
  constructor(prefs, caption = () => {}) {
    this.p = prefs
    this.announcer = new Announcer(this, caption)
    this.beat = 0
    this.next = 0
    this.sources = new Set()
    this.pinAt = -1
  }
  unlock() {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return
    if (!this.ctx) {
      const a = (this.ctx = new C())
      this.master = a.createDynamicsCompressor()
      this.master.threshold.value = -9
      this.master.knee.value = 5
      this.master.ratio.value = 6
      this.master.attack.value = 0.004
      this.master.release.value = 0.125
      this.master.connect(a.destination)
      this.bed = a.createGain()
      this.bed.connect(this.master)
      for (const name of ['music', 'fx', 'voice']) {
        this[name] = a.createGain()
        if (name === 'voice') {
          const low = a.createBiquadFilter(),
            clarity = a.createBiquadFilter(),
            edge = a.createBiquadFilter()
          low.type = 'highpass'
          low.frequency.value = 82
          low.Q.value = 0.71
          clarity.type = 'peaking'
          clarity.frequency.value = 2450
          clarity.Q.value = 0.74
          clarity.gain.value = 1.35
          edge.type = 'highshelf'
          edge.frequency.value = 5900
          edge.gain.value = -2.4
          this.voice.connect(low).connect(clarity).connect(edge).connect(this.master)
        } else this[name].connect(this.bed)
      }
      this.update()
      this.noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate)
      const d = this.noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
  }
  update() {
    if (!this.ctx) return
    const p = this.p,
      t = this.ctx.currentTime
    this.music.gain.setTargetAtTime(!p.muted && p.music ? 0.79 : 0, t, 0.012)
    this.fx.gain.setTargetAtTime(!p.muted && p.sound ? 0.87 : 0, t, 0.012)
    this.voice.gain.setTargetAtTime(this.announcer.enabled ? (p.level / 100) * 1.36 : 0, t, 0.01)
    if (!this.announcer.enabled) this.announcer.stop()
  }
  duck(speaking) {
    if (!this.ctx) return
    const param = this.bed.gain,
      t = this.ctx.currentTime
    param.cancelScheduledValues(t)
    param.setTargetAtTime(speaking ? 0.36 : 1, t, speaking ? 0.018 : 0.24)
  }
  // Leave no scheduled chant, impact or voice from the previous arena.
  silence(keepVoice = false) {
    if (!keepVoice) this.announcer.stop()
    for (const node of this.sources) node.stop()
    this.sources.clear()
    this.arena = null
    this.pinAt = -1
  }
  enter(sport) {
    this.arena = sport
    this.ambienceAt = 0
    this.announcer.prepare(sport)
  }
  tone(f, end, dur, vol = 0.07, wait = 0, type = 'sine', channel = 'fx', pan = 0, attack = 0.006) {
    const a = this.ctx
    if (!a || this.p.muted || this.sources.size > 100) return
    const start = a.currentTime + wait,
      g = a.createGain(),
      n = f ? a.createOscillator() : a.createBufferSource()
    if (f) {
      n.type = type
      n.frequency.setValueAtTime(f, start)
      n.frequency.exponentialRampToValueAtTime(end, start + dur)
      n.connect(g)
    } else {
      n.buffer = this.noise
      const filter = a.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = end
      filter.Q.value = 0.84
      n.connect(filter).connect(g)
    }
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(vol, start + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    if (pan && a.createStereoPanner) {
      const stereo = a.createStereoPanner()
      stereo.pan.value = Math.max(-1, Math.min(1, pan))
      g.connect(stereo).connect(this[channel])
    } else g.connect(this[channel])
    this.sources.add(n)
    n.onended = () => {
      this.sources.delete(n)
      n.disconnect()
      g.disconnect()
    }
    n.start(start, f ? 0 : Math.random() * Math.max(0, 2.95 - dur))
    n.stop(start + dur + 0.012)
  }
  musicNote(f, duration, level, delay = 0) {
    this.tone(f, f, duration, level, delay, 'triangle', 'music')
    this.tone(f * 2, f * 2, duration * 0.48, level * 0.17, delay, 'sine', 'music')
  }
  play(key, side = 0) {
    if (!this.ctx || this.p.muted) return
    if (key === 'victory') {
      if (this.p.music) {
        const notes = [392, 494, 587, 784, 659, 784, 988, 1175]
        notes.forEach((n, i) => this.musicNote(n, i === 7 ? 1.3 : 0.55, 0.101, i * 0.134))
        ;[196, 247, 294, 392].forEach((n, i) => this.musicNote(n, 0.94, 0.074, 0.268 * i))
      }
      return
    }
    if (!this.p.sound) return
    const tone = (f, end, dur, vol, wait = 0, type = 'sine', pan = side, attack = 0.004) =>
      this.tone(f, end, dur, vol, wait, type, 'fx', pan, attack)
    if (key === 'relay') {
      tone(0, 920, 0.24, 0.14, 0, 'sine', side, 0.09)
      tone(255, 116, 0.14, 0.055, 0.015)
      return
    }
    if (key === 'fieldCatch') {
      tone(103, 51, 0.19, 0.17)
      tone(0, 1360, 0.12, 0.31, 0.004)
      tone(516, 286, 0.09, 0.084, 0.021, 'triangle')
      return
    }
    if (key === 'cheer' || key === 'miss') {
      if (this.arena === 'golf') {
        if (key === 'cheer')
          for (let i = 0; i < 21; i++)
            tone(
              0,
              1250 + ((i * 293) % 1730),
              0.08,
              0.095,
              0.14 + i * 0.052 + Math.random() * 0.04,
              'sine',
              Math.sin(i * 7),
            )
        return
      }
      const win = key === 'cheer'
      for (let i = 0; i < 6; i++) {
        const pan = i % 2 ? 0.8 : -0.8
        tone(0, (win ? 1120 : 520) + i * 63, 1.26, 0.068, 0.044 * i, 'sine', pan, 0.19)
        tone(
          224 + i * 13,
          win ? 528 + i * 9 : 147 + i * 4,
          0.87,
          0.009,
          0.038 * i,
          'triangle',
          pan,
          0.19,
        )
      }
      if (win)
        for (let i = 0; i < 20; i++)
          tone(
            0,
            1500 + Math.random() * 1640,
            0.089,
            0.11,
            i * 0.048 + Math.random() * 0.036,
            'sine',
            Math.sin(i * 7),
          )
      return
    }
    if (key === 'bell') {
      for (const [f, vol] of [
        [832, 0.13],
        [1326, 0.08],
        [1748, 0.059],
        [2598, 0.034],
      ]) {
        tone(f, f * 0.998, 1.74, vol)
        tone(f * 1.002, f, 1.18, vol * 0.4, 0.032)
      }
      tone(0, 3200, 0.094, 0.25)
      return
    }
    if (key === 'pin') {
      const at = this.ctx.currentTime
      if (at - this.pinAt < 0.042) return
      this.pinAt = at
      const wood = 510 + Math.random() * 340
      tone(wood, wood * 0.73, 0.14, 0.19)
      tone(wood * 2.3, wood * 1.9, 0.064, 0.075, 0.006)
      tone(0, 2200, 0.16, 0.18)
      tone(324, 248, 0.22, 0.055, 0.046)
      return
    }
    if (key === 'roll') {
      tone(122, 66, 0.21, 0.23)
      tone(0, 230, 2.1, 0.42, 0, 'sine', side, 0.65)
      for (let i = 0; i < 9; i++) tone(0, 338 + i * 12, 0.135, 0.094, 0.065 + i * 0.14)
      return
    }
    if (key === 'water') {
      for (let i = 0; i < 8; i++) {
        tone(0, 450 + i * 271, 0.67, 0.105, i * 0.036)
        tone(216 + i * 31, 700 + i * 36, 0.125, 0.044, i * 0.048)
      }
      return
    }
    if (key === 'cup') {
      tone(1250, 680, 0.095, 0.169)
      tone(612, 426, 0.135, 0.11, 0.087)
      tone(950, 880, 0.23, 0.067, 0.15)
      return
    }
    if (key === 'badge') {
      ;[659, 831, 988].forEach((f, i) => tone(f, f, 0.34, 0.078, i * 0.084, 'triangle'))
      return
    }
    const [f, e, d, h] = {
      click: [580, 850, 0.12],
      select: [490, 365, 0.09],
      tennis: [302, 89, 0.21, 980],
      bounce: [170, 90, 0.094, 620],
      baseball: [720, 121, 0.19, 3300],
      pitch: [0, 1140, 0.25],
      mitt: [182, 86, 0.118, 820],
      golf: [1220, 410, 0.14, 5400],
      putt: [810, 545, 0.11, 2400],
      sand: [0, 1740, 0.48],
      punch: [151, 44, 0.21, 640],
      block: [240, 70, 0.14, 1160],
      swing: [0, 860, 0.205],
      gutter: [198, 48, 0.55, 375],
      net: [129, 85, 0.19, 1510],
    }[key] || [660, 880, 0.12]
    tone(f, e, d, key === 'bounce' ? 0.072 : 0.128, 0, 'triangle')
    if (h) tone(0, h, d, 0.16)
    if (key === 'baseball') tone(1460, 760, 0.087, 0.131, 0.007)
    if (key === 'punch') tone(83, 43, 0.16, 0.14, 0.025)
  }
  step(menu) {
    const a = this.ctx
    if (!a || a.state !== 'running' || this.p.muted) return
    if (this.arena && this.p.sound && a.currentTime >= this.ambienceAt) {
      this.ambienceAt = a.currentTime + 1.48
      const course = this.arena === 'golf',
        hall = this.arena === 'bowling'
      for (const pan of [-0.86, 0.86])
        this.tone(
          0,
          course ? 275 : hall ? 451 : 689,
          2.91,
          course ? 0.035 : 0.055,
          0,
          'sine',
          'fx',
          pan,
          1.07,
        )
      // Einzelne Ränge antworten mit räumlichem und zeitlichem Versatz.
      if (hall && Math.random() < 0.32) {
        for (let i = 0; i < 4; i++)
          this.tone(0, 590 + i * 290, 0.19, 0.04, 0.26 + i * 0.092, 'sine', 'fx', -0.86)
      } else if (this.arena === 'baseball' && Math.random() < 0.27) {
        ;[392, 523, 659, 784].forEach((f, i) =>
          this.tone(f, f, 0.32, 0.013, 0.21 + i * 0.16, 'triangle', 'fx', 0.68),
        )
      } else if (this.arena === 'boxing' && Math.random() < 0.46) {
        for (let i = 0; i < 3; i++) this.tone(109, 63, 0.2, 0.036, 0.21 + i * 0.32, 'sine', 'fx', -0.7)
      }
      if (course && Math.random() < 0.33) {
        this.tone(2210, 2980, 0.152, 0.009, 0.44, 'sine', 'fx', 0.81)
        this.tone(2640, 2010, 0.18, 0.008, 0.624, 'sine', 'fx', 0.81)
      }
    }
    if (!menu || !this.p.music || a.currentTime < this.next) return
    this.next = a.currentTime + 0.206
    const i = this.beat++ % 32
    const melody = [
      76, 0, 79, 81, 0, 79, 72, 0, 74, 76, 0, 72, 67, 0, 0, 0, 69, 72, 76, 0, 74, 72, 69, 0, 71, 0, 74,
      79, 0, 74, 0, 0,
    ][i]
    const note = (n) => 440 * 2 ** ((n - 69) / 12)
    if (melody) this.musicNote(note(melody), 0.41, 0.043)
    if (i % 4 === 0) this.musicNote(note([48, 55, 53, 52, 50, 57, 43, 47][i / 4]), 0.57, 0.05)
    if (i % 4 === 2) this.tone(0, 3400, 0.08, 0.04, 0, 'sine', 'music')
  }
}
