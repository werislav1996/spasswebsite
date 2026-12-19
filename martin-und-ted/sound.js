;(() => {
  const songs = [
    [114, 60, [0, 2, 4, 7, 6, 4, 2, -1, 3, 5, 4, 2, 1, 0, 2, -1]],
    [128, 62, [0, 0, 2, 4, 7, 4, 5, 4, 2, 0, -1, 2, 1, 3, 2, 0]],
    [106, 57, [0, 4, 5, 7, 6, 4, 2, 1, 0, 2, 3, 4, 2, 1, 0, -1]],
    [98, 63, [7, 4, 2, 0, 2, 4, 7, -1, 6, 3, 1, 3, 5, 3, 1, -1]],
    [139, 58, [0, 2, 1, 2, 4, 6, 4, 2, 1, 3, 2, 3, 5, 7, 5, 3]],
    [142, 60, [0, 2, 3, 5, 4, 3, 2, 0, 7, 5, 4, 3, 2, 0, 1, 2]],
    [102, 55, [0, 4, 6, 7, 9, 7, 6, 4, 2, 3, 2, 0, 1, 4, 1, 0]],
    [122, 59, [0, 0, 4, 2, 0, 5, 3, 1, 0, 0, 6, 4, 3, 2, 1, 0]],
    [91, 61, [0, 4, 7, 9, 11, 9, 7, 4, 5, 7, 9, 6, 4, 1, 2, -1]],
  ]
  const tones = {
    portrait: [523, 784, 1046],
    pack: [392, 523, 784, 1046],
    heart: [330, 392, 523, 659],
    post: [784, 659, 988, 1046],
    step: [119],
    roll: [174, 130, 97],
    hurt: [231, 174, 96],
    light: [523, 659, 784],
    hit: [294, 102],
    boom: [111, 64],
    mew: [612, 855],
    fish: [968, 1330],
    cat: [659, 830, 988],
    relic: [440, 659, 880, 1320],
    secret: [664, 440, 998],
    can: [392, 494, 587, 784, 988, 1175, 1568],
    paper: [333, 247],
    button: [659, 880],
  }
  // One contact, one voice. The short pitch sweeps belong to the yarn and the paw holds.
  const contacts = {
    wood: ['wood2', 0.42, 0.86],
    metal: ['clunk', 0.39, 1.18],
    splash: ['water', 0.47, 0.87],
    water: ['water', 0.24, 1.25],
  }
  const gestures = {
    tension: [197, 525, 0.19, 0.105],
    release: [714, 205, 0.098, 0.095],
    grip: [203, 87, 0.071, 0.125],
    land: [142, 56, 0.13, 0.17],
  }
  class Score {
    constructor(prefs) {
      this.prefs = prefs
      this.beat = 0
      this.next = 0
      this.speech = new Set()
    }
    start() {
      if (!window.AudioContext) return
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext())
        this.out = c.createGain()
        this.out.gain.value = 0.48
        this.out.connect(c.destination)
        this.low = c.createBiquadFilter()
        this.low.frequency.value = 12000
        this.low.connect(this.out)
        this.mixer = new TedScene(c, this.out)
      }
      if (this.ctx.state === 'suspended') this.ctx.resume()
      this.out.gain.value = this.prefs.mute ? 0 : 0.48
    }
    note(hz, duration, level, kind, when, music = false, to = 0) {
      const c = this.ctx,
        osc = c.createOscillator(),
        amp = c.createGain()
      osc.type = kind
      osc.frequency.setValueAtTime(hz, when)
      if (to) osc.frequency.exponentialRampToValueAtTime(to, when + duration)
      amp.gain.setValueAtTime(0.0001, when)
      amp.gain.exponentialRampToValueAtTime(level, when + 0.012)
      amp.gain.exponentialRampToValueAtTime(0.0001, when + duration)
      osc.connect(amp)
      amp.connect(music ? this.low : this.out)
      osc.start(when)
      osc.stop(when + duration + 0.02)
      osc.onended = () => {
        osc.disconnect()
        amp.disconnect()
        this.speech.delete(osc)
      }
      return osc
    }
    stopSpeech() {
      for (const voice of this.speech) voice.stop()
      this.speech.clear()
    }
    play(k) {
      if (!this.ctx || this.prefs.mute) return
      if (contacts[k]) {
        const [clip, volume, rate] = contacts[k]
        this.mixer.play(clip, volume, { rate })
        return
      }
      if (gestures[k]) {
        const [from, to, duration, volume] = gestures[k]
        this.note(from, duration, volume, 'triangle', this.ctx.currentTime, false, to)
        return
      }
      if (['mew', 'paper'].includes(k)) this.mixer.play(k, 0.31)
      const skill = k.startsWith('skill') ? +k.slice(5) : -1
      const f = 235 + skill * 53,
        seq =
          skill >= 0
            ? [f, f * (1.16 + skill * 0.046), f * (skill % 2 ? 0.86 : 1.64)]
            : tones[k] || tones.button
      seq.forEach((n, i) =>
        this.note(
          n,
          k === 'can' ? 0.48 : 0.177,
          k === 'step' ? 0.061 : 0.158,
          k === 'fish' || skill % 2 === 0 ? 'sine' : 'triangle',
          this.ctx.currentTime + i * (k === 'can' ? 0.115 : 0.06),
          false,
          skill >= 0 ? n * 1.29 : 0,
        ),
      )
    }
    speak(name, line) {
      this.stopSpeech()
      if (!this.ctx || this.prefs.mute) return
      const hash = [...name].reduce((n, k) => n + k.charCodeAt(0), 0),
        base = 135 + (hash % 234)
      for (let i = 0; i < Math.min(line.length / 4, 9); i++) {
        const n = base * (1 + (line.charCodeAt(i * 3) % 9) * 0.062)
        const voice = this.note(
          n,
          0.122,
          0.083,
          ['triangle', 'sine', 'square'][hash % 3],
          this.ctx.currentTime + i * 0.094,
          false,
          n * (i % 2 ? 0.78 : 1.31),
        )
        this.speech.add(voice)
      }
    }
    tick(a, quiet) {
      if (!this.ctx || !this.prefs.music || this.prefs.mute) return
      const c = this.ctx,
        id = a?.id || 0,
        [tempo, base, melody] = songs[id],
        indoor = a?.map.room === 'house' || a?.map.room === 'fridge',
        cave =
          a?.map.vault || a?.map.stops?.some((q) => (q.i === 0 || q.i === 4) && MT.distance(q, a.p) < 5),
        water = a?.p.swim || a?.map.room === 'reef',
        boss = a?.boss
      this.low.frequency.setTargetAtTime(water ? 430 : cave ? 950 : 11000, c.currentTime, 0.1)
      this.next = Math.max(this.next, c.currentTime)
      while (this.next < c.currentTime + 0.12) {
        const i = this.beat++ % 64,
          t = this.next,
          scale = [5, 6, 7, 8].includes(id) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11],
          root = [0, 3, 5, 4][i >> 4],
          v = quiet ? 0.023 : cave ? 0.035 : 0.074
        const freq = (n) => 440 * 2 ** ((base + scale[(n + 70) % 7] + 12 * Math.floor(n / 7) - 69) / 12)
        const note = (n, d, k, l = 1) => this.note(freq(n), d, v * l, k, t, true)
        const j = melody[i % 16]
        if (j >= 0) {
          const lead = [
            'triangle',
            'square',
            'triangle',
            'sine',
            'square',
            'triangle',
            'sine',
            'sawtooth',
            'sine',
          ][id]
          if (water) {
            note(j + root - 7, 0.68, 'sine', 1.3)
            if (i % 2 === 0)
              this.note(freq(j + root + 7), 0.39, v * 0.6, 'sine', t, true, freq(j + root + 9))
          } else if (cave) {
            note(j + root, 0.65, 'triangle', 0.8)
            this.note(freq(j + root), 0.56, v * 0.35, 'sine', t + 0.19, true)
          } else if (indoor) {
            note(j + root, 0.19, 'triangle', 0.94)
            note(j + root + 7, 0.12, 'sine', 0.45)
            note(root + [0, 2, 4, 7][i % 4], 0.26, 'sine', 0.62)
          } else {
            note(j + root, 0.31, lead, ['square', 'sawtooth'].includes(lead) ? 0.32 : 0.88)
            note(j + root + 7, 0.174, 'triangle', 0.239)
          }
        }
        if (i % 2 === 0) note(root - 7 + (i % 4 ? 4 : 0), 0.378, water ? 'sine' : 'triangle', 1.12)
        else if (!cave && !water && !indoor) {
          note(root + 2, 0.117, 'triangle', 0.49)
          note(root + 4, 0.228, 'sine', 0.71)
        }
        if (!water && !cave && !indoor) {
          if ([2, 3, 5].includes(id) && i % 4 === 2) {
            note(root, 0.28, 'sawtooth', 0.19)
            note(root + 4, 0.27, 'square', 0.085)
          }
          if (boss || i % 4 === 0) this.note(139, 0.17, v * 1.36, 'sine', t, true, 47)
          if (id === 5 || boss) note(root + 7 + (i % 2 ? 2 : 0), 0.175, 'triangle', 0.51)
        }
        this.next += (30 / (tempo * (boss ? 1.295 : 1))) * (i % 2 ? 0.91 : 1.09)
      }
    }
  }
  MT.Score = Score
})()
