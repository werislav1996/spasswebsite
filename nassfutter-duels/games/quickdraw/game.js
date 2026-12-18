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
  }
  pause() {
    super.pause()
    this.sleepAt = performance.now()
  }
  resume() {
    const dt = performance.now() - this.sleepAt
    for (const field of ['waitFor', 'signal', 'firstTap']) if (this[field] !== null) this[field] += dt
    super.resume()
  }
  hint(p) {
    if (this.verdict) return this.verdict[p]
    return this.signal ? 'JETZT!' : this.ready[p] ? 'Warten …' : 'Bereit antippen'
  }
  input(k, p, x, y, ms) {
    if (k !== 'down' || this.after || this.times[p] !== null) return
    if (!this.waitFor) {
      this.ready[p] = true
      this.sound('tick', 0.5, p)
      if (this.ready.every(Boolean)) {
        this.waitFor = performance.now() + L.min + Math.random() * (L.max - L.min)
        this.sound('aim')
      }
      return
    }
    if (!this.signal || ms < this.signal) {
      this.early = true
      this.sound('fail', 1, p)
      this.resolve(1 - p)
      return
    }
    this.times[p] = ms - this.signal
    this.best[p] = Math.min(this.times[p], this.best[p])
    this.mood(p, 'action', 0.48)
    this.sound('fire', 1, p)
    if (this.firstTap === null) this.firstTap = ms
    else
      this.resolve(
        Math.abs(this.times[0] - this.times[1]) < L.tie ? -1 : Number(this.times[1] < this.times[0]),
      )
  }
  resolve(p) {
    this.verdict = this.times.map((v, i) =>
      this.early ? (i === p ? 'Punkt!' : 'Frühstart!') : v === null ? 'Zu spät' : Math.round(v) + ' ms',
    )
    if (p >= 0) this.burst(...L.centres[1 - p], colors, 26)
    this.point(
      p,
      3,
      () => this.reset(),
      'Bestzeiten · ' + this.best.map((t) => (Number.isFinite(t) ? Math.round(t) + ' ms' : '–')).join(' / '),
      1.75,
    )
  }
  step() {
    if (this.firstTap !== null && performance.now() - this.firstTap > 145)
      this.resolve(this.times[0] === null ? 1 : 0)
  }
  draw(c) {
    this.back(c, (d) => backdrop(d, 'rooms', 2))
    if (!this.after && this.waitFor && !this.signal && performance.now() >= this.waitFor) {
      this.signal = performance.now()
      this.sound('go')
    }
    const swing = Math.cos(this.t * 2.5) * 3
    for (let s of [-1, 1]) {
      const w = 11 + swing
      box(c, 200 + (s === 1 ? 14 - w : -14), 272, w, 28, 2, '#89451b', '#482616', 1)
      for (let i = 0; i < 4; i++)
        line(c, [200 + 14 * s, 276 + i * 6, 200 + (14 - w) * s, 276 + i * 6], '#efad56', 1)
    }
    const x = 430 - ((this.t * 56) % 480)
    local(c, x, 391, this.t * 3, () => {
      for (let i = 0; i < 7; i++) local(c, 0, 0, i, () => oval(c, 0, 1, 15, 6, null, '#975124', 1.5))
    })
    for (let p = 0; p < 2; p++) {
      const [x, y] = L.centres[p]
      local(c, x, y, p * Math.PI, () => {
        this.person(c, p, 0, 0, 1.35, this.ready[p] ? 'nerves' : this.t % 3 < 1 ? 'ready' : 'focus', {
          look: 0.75,
          stance: 5,
          angle: this.verdict && this.pose(p) === 'roundLoss' ? 0.67 : 0,
        })
      })
      local(c, 200, L.panels[p], p * Math.PI, () => {
        const msg = this.verdict
          ? (this.times.every((v) => v !== null) && Math.abs(this.times[0] - this.times[1]) < L.tie
              ? 'ZU KNAPP · '
              : '') + this.verdict[p]
          : this.signal
            ? 'LOS!'
            : this.ready[p]
              ? 'WARTEN …'
              : 'BEREIT'
        box(c, -152, -36, 304, 72, 17, this.signal && !this.verdict ? '#ffdb65' : '#241522e6', colors[p], 4)
        txt(c, msg, 0, 2, 38, this.signal && !this.verdict ? ink : colors[p], 280)
      })
    }
  }
}
