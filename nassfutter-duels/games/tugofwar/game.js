import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  colors,
  box,
  disc,
  path,
  line,
  local,
  txt,
  clamp,
  badge,
  backdrop,
} from '../../core/paint.js'

import L from './levels.js'
export default class Tug extends Duel {
  init() {
    this.taps = [0, 0]
    this.reset()
  }
  reset() {
    this.go = this.t + 1.5
    this.v = this.pos = 0
    this.last = [-5, -5]
    this.result = null
    this.tick = 0
  }
  input(k, p) {
    if (k !== 'down' || this.t < this.go || this.after) return
    this.v += L.impulse * (p ? -1 : 1)
    this.last[p] = this.t
    this.taps[p]++
    this.sound('hit', 0.6, p)
    if (this.taps[p] % 3 === 0) this.sound('step', 0.4, p)
    this.burst(200, L.centres[p] + this.pos, cream, 3)
  }
  hint() {
    return this.t < this.go ? 'Gleich geht’s los' : this.result !== null ? 'Rundenende' : 'Schnell tippen!'
  }
  step(dt) {
    if (this.t < this.go) {
      const tick = Math.ceil((this.go - this.t) * 2)
      if (this.tick !== tick) {
        this.tick = tick
        this.sound('tick')
      }
      return
    }
    this.pos += this.v * dt
    this.v *= Math.exp(-L.damping * dt)
    if (Math.abs(this.pos) >= L.limit || this.t - this.go >= L.duration) {
      const p = Math.abs(this.pos) < 0.001 ? -1 : Number(this.pos < 0)
      this.result = p
      this.sound('whistle')
      this.point(p, 2, () => this.reset(), this.taps.join(' · ') + ' gültige Züge', 1.5)
    }
  }
  draw(c) {
    this.back(c, (d) => {
      backdrop(d, 'rooms', 1)
      for (const p of [0, 1])
        local(d, 200, 360, p * Math.PI, () => {
          line(d, [-195, L.limit, 195, L.limit], ink, 9)
          line(d, [-195, L.limit, 195, L.limit], colors[p], 5)
          box(d, -180, 210, 360, 72, 23, '#102035d9', colors[p], 3)
          txt(d, 'ZIEHEN', 0, 247, 32, colors[p])
        })
      line(d, [0, 360, 400, 360], '#fff5cf', 3)
    })
    const offset = clamp(this.pos, -L.limit, L.limit),
      cy = 360 + offset
    line(c, [200, cy - 137, 200, cy + 137], '#632f1b', 16)
    line(c, [200, cy - 134, 200, cy + 134], '#f7c066', 12)
    for (let i = -128; i <= 128; i += 7) line(c, [195, cy + i - 3, 205, cy + i + 3], '#a05424', 3)
    path(
      c,
      [196, cy - 8, 248, cy - 11 + 3 * Math.sin(9 * this.t), 238, cy, 248, cy + 13, 196, cy + 8],
      '#fe4237',
      ink,
    )
    for (let p = 0; p < 2; p++) {
      const pull = Math.max(0, 1 - 5 * (this.t - this.last[p])),
        s = p ? -1 : 1,
        lost = this.result === 1 - p
      local(c, 200, L.centres[p] + offset, p * Math.PI, () => {
        const slip = clamp((-offset * s) / 60, 0, 1)
        this.person(c, p, -43, 0, 1.14, pull ? 'action' : slip > 0.4 ? 'nerves' : 'focus', {
          duck: pull * 8 + slip * 5,
          lean: -7 * pull,
          stance: 5 + slip * 7,
          angle: lost ? -1.1 : 0,
          hands:
            this.result === null
              ? [
                  [38, -13],
                  [38, 9],
                ]
              : null,
        })
        if (pull) {
          line(c, [50, -18, 61, -27], cream, 4)
          disc(c, -76, -12 + pull * 5, 3, '#56d4ff', ink, 1)
        }
      })
      const time = this.go - this.t
      local(c, p ? 47 : 353, p ? 337 : 383, p * Math.PI, () =>
        badge(
          c,
          this.result === null
            ? time > 0
              ? Math.ceil(time * 2)
              : Math.max(0, L.duration + time).toFixed(1) + ' s'
            : this.result < 0
              ? 'Remis'
              : this.result === p
                ? 'Sieg!'
                : 'Verloren',
          0,
          0,
          84,
          colors[p],
          38,
          21,
        ),
      )
    }
  }
}
