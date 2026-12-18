export class AudioBus {
  constructor(prefs) {
    this.p = prefs
    this.beat = 0
    this.next = 0
  }
  unlock() {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return
    if (!this.ctx) {
      const a = (this.ctx = new C())
      this.noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate)
      const d = this.noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    this.ctx.resume().catch(() => {})
  }
  tone(f, end, dur, vol = 0.07, wait = 0, type = 'sine') {
    const a = this.ctx
    if (!a || a.state !== 'running') return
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
      n.connect(filter).connect(g)
    }
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(vol, start + 0.009)
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    g.connect(a.destination)
    n.start(start)
    n.stop(start + dur + 0.02)
  }
  play(key) {
    if (!this.p.sound && key !== 'victory') return
    const tone = this.tone.bind(this)
    if (key === 'victory') {
      if (this.p.music)
        [392, 494, 587, 784, 659, 784, 988, 1175].forEach((n, i) =>
          tone(n, n, 0.6, 0.095, i * 0.134, 'triangle'),
        )
      return
    }
    if (key === 'cheer' || key === 'miss') {
      for (let i = 0; i < 12; i++) {
        tone(0, (key === 'cheer' ? 1450 : 480) + i * 26, 0.83, 0.055, i * 0.04)
        if (key === 'cheer') tone(0, 2800, 0.11, 0.095, i * 0.067)
      }
      tone(key === 'cheer' ? 340 : 260, key === 'cheer' ? 600 : 130, 0.66, 0.028)
      return
    }
    const [f, e, d, h] = {
      click: [580, 850, 0.12],
      select: [490, 365, 0.09],
      bell: [931, 926, 1.4, 2700],
      tennis: [302, 89, 0.21, 980],
      baseball: [720, 121, 0.19, 3300],
      golf: [1220, 410, 0.14, 5400],
      roll: [96, 61, 1.85, 245],
      pin: [1650, 350, 0.21, 2500],
      punch: [151, 44, 0.21, 640],
      block: [240, 70, 0.14, 1160],
    }[key] || [660, 880, 0.12]
    tone(f, e, d, 0.113, 0, 'triangle')
    if (h) tone(0, h, d, 0.16)
    if (key === 'bell') tone(1438, 1438, 1.1, 0.062)
  }
  step(menu) {
    const a = this.ctx
    if (!a || !menu || !this.p.music || a.currentTime < this.next) return
    this.next = a.currentTime + 0.206
    const i = this.beat++ % 32
    const melody = [
      76, 0, 79, 81, 0, 79, 72, 0, 74, 76, 0, 72, 67, 0, 0, 0, 69, 72, 76, 0, 74, 72, 69, 0, 71, 0, 74,
      79, 0, 74, 0, 0,
    ][i]
    const note = (n) => 440 * 2 ** ((n - 69) / 12)
    if (melody) this.tone(note(melody), note(melody), 0.41, 0.043, 0, 'triangle')
    if (i % 4 === 0) {
      const bass = note([48, 55, 53, 52, 50, 57, 43, 47][i / 4])
      this.tone(bass, bass, 0.57, 0.05)
    }
    if (i % 4 === 2) this.tone(0, 3400, 0.08, 0.04)
  }
}
