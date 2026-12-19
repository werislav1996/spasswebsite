import { Duel } from '../../core/duel.js'
import { ink, colors, box, oval, line, local, txt, backdrop } from '../../core/paint.js'

import L from './levels.js'
export default class Draw extends Duel {
  init() {
    this.best = [Infinity, Infinity]
    this.reset()
  }
  reset() {
    this.ready = [false, false]
    this.waitFor = null
    this.signal = null
    this.times = [null, null]
    this.verdict = null
    this.early = false
    this.firstTap = null
    this.drawAt = [null, null]
    this.fired = [false, false]
    this.result = null
    this.reactionAt = null
    this.reacted = false
  }
  pause() {
    if (this.paused) return
    super.pause()
    this.sleepAt = performance.now()
  }
  resume() {
    if (!this.paused) return
    const dt = performance.now() - this.sleepAt
    for (const field of ['waitFor', 'signal', 'firstTap']) if (this[field] !== null) this[field] += dt
    super.resume()
  }
  hint(p) {
    if (this.verdict) return this.verdict[p]
    if (this.times[p] !== null) return 'Gezogen'
    return this.signal !== null ? 'JETZT!' : this.ready[p] ? 'Warten …' : 'Bereit antippen'
  }
  input(k, p, x, y, ms = performance.now()) {
    if (k !== 'down' || this.paused || this.after || this.times[p] !== null) return
    if (this.waitFor === null) {
      this.ready[p] = true
      this.sound('tick', 0.5, p)
      if (this.ready.every(Boolean)) {
        this.waitFor = performance.now() + L.min + Math.random() * (L.max - L.min)
        this.sound('aim')
      }
      return
    }
    this.drawAt[p] = this.t
    this.mood(p, 'action', 0.38)
    if (this.signal === null || ms < this.signal) {
      this.early = true
      this.resolve(1 - p)
      return
    }
    this.times[p] = ms - this.signal
    if (this.firstTap === null) {
      this.firstTap = ms
      return
    }
    // Ereigniszeit entscheidet auch bei umgekehrter Zustellung innerhalb eines Frames.
    const diff = (ms - this.firstTap) * (p ? -1 : 1),
      winner = Number(diff > 0)
    if (Math.abs(diff) > 145) {
      const late = 1 - winner
      this.times[late] = this.drawAt[late] = this.moods[late] = null
    }
    const tie = Math.max(ms, this.firstTap) < Math.min(ms, this.firstTap) + L.tie
    this.resolve(tie ? -1 : winner)
  }
  resolve(p) {
    if (this.verdict) return
    this.result = p
    this.reactionAt = this.t + 0.24
    for (let i = 0; i < 2; i++)
      if (this.times[i] !== null) this.best[i] = Math.min(this.times[i], this.best[i])
    this.verdict = this.times.map((v, i) =>
      this.early ? (i === p ? 'Punkt!' : 'Frühstart!') : v === null ? 'Zu spät' : Math.round(v) + ' ms',
    )
    this.point(
      p,
      3,
      () => this.reset(),
      'Bestzeiten · ' + this.best.map((t) => (Number.isFinite(t) ? Math.round(t) + ' ms' : '–')).join(' / '),
      1.75,
    )
  }
  animate() {
    // Diese Phasen laufen auch während der bereits gewerteten Auflösung.
    for (let p = 0; p < 2; p++) {
      if (this.drawAt[p] === null || this.fired[p] || this.t + 1e-10 < this.drawAt[p] + 0.1) continue
      this.fired[p] = true
      const [x, y] = L.centres[p],
        s = p ? -1.35 : 1.35
      if (this.early && this.times[p] === null)
        this.contactFX(p, 'abort', x + 22 * s, y + 24 * s, 0.8, 'fail')
      else this.contactFX(p, 'draw', x + 66 * s, y + 3 * s, 1, 'fire')
    }
    if (this.reacted || this.reactionAt === null || this.t < this.reactionAt) return
    this.reacted = true
    if (this.result === -1) {
      this.mood(0, 'surprise', 1.45)
      this.mood(1, 'surprise', 1.45)
      return
    }
    const p = 1 - this.result,
      [x, y] = L.centres[p]
    this.react(p, this.early ? 'fumble' : 'save')
    if (!this.early) {
      this.burst(x, y + (p ? 73 : -73), colors, 18)
      if (this.times[p] !== null && this.times[p] - this.times[this.result] < 55)
        this.react(this.result, 'close')
    }
  }
  step() {
    if (this.firstTap !== null && performance.now() - this.firstTap > 145)
      this.resolve(this.times[0] === null ? 1 : 0)
  }
  draw(c) {
    this.back(c, (d) => backdrop(d, 'rooms', 2))
    // Das erste tatsächlich gezeichnete LOS ist der Nullpunkt für beide Plätze.
    const now = performance.now()
    if (!this.paused && !this.after && this.waitFor !== null && this.signal === null && now >= this.waitFor) {
      this.signal = now
      this.sound('go')
    }
    const clock = this.reduced ? 1.3 : this.t
    const swing = Math.cos(clock * 2.5) * 3
    for (let s of [-1, 1]) {
      const w = 11 + swing
      box(c, 200 + (s === 1 ? 14 - w : -14), 272, w, 28, 2, '#89451b', '#482616', 1)
      for (let i = 0; i < 4; i++)
        line(c, [200 + 14 * s, 276 + i * 6, 200 + (14 - w) * s, 276 + i * 6], '#efad56', 1)
    }
    const x = 430 - ((clock * 56) % 480)
    local(c, x, 391, clock * 3, () => {
      for (let i = 0; i < 7; i++) local(c, 0, 0, i, () => oval(c, 0, 1, 15, 6, null, '#975124', 1.5))
    })
    for (let p = 0; p < 2; p++) {
      const [x, y] = L.centres[p]
      local(c, x, y, p * Math.PI, () => {
        this.person(c, p, 0, 0, 1.35, this.ready[p] ? 'nerves' : this.t % 3 < 1 ? 'ready' : 'focus', {
          look: 0.75,
          stance: 5,
          drawAge: this.drawAt[p] === null ? -1 : this.t - this.drawAt[p],
          abort: this.early && this.result === 1 - p,
          hatAge: !this.early && this.result === 1 - p && this.reacted ? this.t - this.reactionAt : -1,
        })
      })
      local(c, 200, L.panels[p], p * Math.PI, () => {
        const msg = this.verdict
          ? (this.result === -1 ? 'ZU KNAPP · ' : '') + this.verdict[p]
          : this.signal !== null
            ? 'LOS!'
            : this.ready[p]
              ? 'WARTEN …'
              : 'BEREIT'
        box(
          c,
          -152,
          -36,
          304,
          72,
          17,
          this.signal !== null && !this.verdict ? '#ffdb65' : '#241522e6',
          colors[p],
          4,
        )
        txt(c, msg, 0, 2, 38, this.signal !== null && !this.verdict ? ink : colors[p], 280)
      })
    }
  }
}
