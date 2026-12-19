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

import { smooth } from '../../characters/motion.js'
import L from './levels.js'
export default class Tug extends Duel {
  init() {
    this.taps = [0, 0]
    this.rope = new Array(78)
    this.reset()
  }
  reset() {
    this.go = this.t + 1.5
    this.v = this.pos = 0
    this.last = [-5, -5]
    this.result = null
    this.endedAt = null
    this.tick = 0
  }
  input(k, p) {
    if (k !== 'down' || this.t < this.go || this.after) return
    this.v += L.impulse * (p ? -1 : 1)
    this.last[p] = this.t
    this.taps[p]++
    this.contactFX(p, 'pull', 200, L.centres[p] + this.pos, 0.6, 'hit')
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
      this.pos = clamp(this.pos, -L.limit, L.limit)
      this.result = p
      this.endedAt = this.t
      if (p === -1) {
        this.mood(0, 'surprise')
        this.mood(1, 'surprise')
      } else if (Math.abs(this.pos) < 8) this.react(p, 'close')
      this.sound('whistle')
      this.point(p, 2, () => this.reset(), this.taps.join(' · ') + ' gültige Züge', 1.5)
    }
  }
  ropeX(offset) {
    if (this.reduced) return 200
    let shift = 0
    for (let p = 0; p < 2; p++) {
      const s = p ? -1 : 1,
        age = this.t - this.last[p] - Math.abs(offset - s * 102) / 920
      if (age >= 0 && age < 0.16) shift += s * 6 * Math.sin(age * 47) * Math.sin((age * Math.PI) / 0.16)
    }
    // Der Knoten der Fahne bleibt auf der gewerteten Achse.
    return 200 + shift * smooth(0, 18, Math.abs(offset))
  }
  draw(c) {
    this.back(c, (d) => {
      backdrop(d, 'rooms', 1)
      for (const p of [0, 1])
        local(d, 200, 360, p * Math.PI, () => {
          line(d, [-195, L.limit, 195, L.limit], ink, 9)
          line(d, [-195, L.limit, 195, L.limit], colors[p], 5)
          box(d, -180, 241, 360, 52, 18, '#102035d9', colors[p], 3)
        })
      line(d, [0, 360, 400, 360], '#fff5cf', 3)
    })
    const offset = this.pos,
      cy = 360 + offset,
      elapsed = this.endedAt === null ? 0 : this.t - this.endedAt
    for (let j = 0; j < 39; j++) {
      const dy = (j - 19) * 7
      this.rope[j * 2] = this.ropeX(dy)
      this.rope[j * 2 + 1] = cy + dy
    }
    line(c, this.rope, '#632f1b', 16)
    line(c, this.rope, '#f7c066', 12)
    for (let i = 2; i < this.rope.length - 2; i += 2) {
      const x = this.rope[i],
        y = this.rope[i + 1]
      line(c, [x - 5, y - 3, x + 5, y + 3], '#a05424', 3)
    }
    path(
      c,
      [
        196,
        cy - 8,
        248,
        cy - 11 + (this.reduced ? 0 : 3 * Math.sin(9 * this.t)),
        238,
        cy,
        248,
        cy + 13,
        196,
        cy + 8,
      ],
      '#fe4237',
      ink,
    )
    for (let p = 0; p < 2; p++) {
      const age = this.t - this.last[p],
        pull = this.reduced ? 0 : Math.max(0, 1 - 5 * age),
        s = p ? -1 : 1,
        lost = this.result === 1 - p,
        fall = !lost ? 0 : this.reduced ? 1 : elapsed,
        slide = smooth(0, 0.24, fall),
        collapse = smooth(0.16, 0.58, fall),
        landing = smooth(0.55, 0.92, fall)
      local(c, 200, L.centres[p] + offset, p * Math.PI, () => {
        const slip = clamp((-offset * s) / 60, 0, 1),
          load = this.reduced ? 0 : clamp(Math.abs(this.v) / 60 + slip, 0, 1),
          heel = (this.taps[p] % 2 ? 1 : -1) * 9 * Math.sin(Math.PI * pull),
          x = -43 - 5 * pull + 12 * slide,
          y = 6 * pull - 7 * slide + 13 * landing,
          gripWeight = lost ? 1 - smooth(0.4, 0.73, fall) : 1 - smooth(0.25, 0.48, elapsed)
        const grip = (dy) => [(s * (this.ropeX(s * (102 + dy)) - 200) - x) / 1.14, (dy - y) / 1.14]
        this.person(c, p, x, y, 1.14, pull ? 'action' : slip > 0.4 ? 'nerves' : 'focus', {
          look: 0.72,
          duck: pull * 6 + 5 * slip + collapse * 12 + landing * 5,
          lean: -9 * pull - 4 * load + slide * 7 - landing * 9,
          heel: this.reduced ? 0 : heel * (1 - slide) + 9 * (slide - collapse),
          collapse,
          stance: 5 + slip * 7 + load * 3 - landing * 6,
          hands: [grip(-15 + 7 * pull), grip(10 + 7 * pull)],
          gripWeight,
        })
        if (pull) {
          line(c, [50, -18, 61, -27], cream, 4)
          disc(c, -76, -12 + pull * 5, 3, '#56d4ff', ink, 1)
        }
      })
      const time = this.go - this.t
      local(c, 200, 360 + s * 267, p * Math.PI, () =>
        txt(c, this.result !== null ? 'RUNDENENDE' : time > 0 ? 'BEREIT' : 'ZIEHEN', 0, 1, 30, colors[p]),
      )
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
