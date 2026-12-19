import { Duel } from '../../core/duel.js'
import { ink, cream, colors, box, disc, grad, line, clamp, len, backdrop } from '../../core/paint.js'

import levels from './levels.js'
import { body } from '../../core/physics.js'
// Relativ zum Balken bewegter Ball. Nur die Vorderseite bis zur Mittellinie ist spielbar.
function entry(b, a, half, limit) {
  const dx = b.x - a.x,
    vx = b.vx - a.v,
    untilCentre = (a.y - b.y) / b.vy,
    front = (Math.abs(a.y - b.y) - 7 - b.r) / Math.abs(b.vy)
  let enter = Math.max(0, front),
    leave = Math.min(limit, untilCentre)
  if (vx) {
    const t1 = (-half - b.r - dx) / vx,
      t2 = (half + b.r - dx) / vx
    enter = Math.max(enter, Math.min(t1, t2))
    leave = Math.min(leave, Math.max(t1, t2))
  } else if (Math.abs(dx) > half + b.r) return Infinity
  return enter <= leave + 1e-12 && untilCentre > enter ? Math.min(enter, limit) : Infinity
}

export default class Pong extends Duel {
  init() {
    this.L = levels[0]
    this.best = 0
    this.serve(this.first)
  }
  serve(p) {
    this.bats = [0, 1].map((p) => ({ x: 200, target: 200, y: p ? this.L.batY : 720 - this.L.batY }))
    const lateral = (this.first ? 1 : -1) * (this.score[this.first] % 2 ? -137 : 137)
    this.b = body(200, 360, 9, { vx: lateral, vy: p ? -265 : 265 })
    this.go = this.t + 0.75
    this.streak = 0
    this.strike = null
    this.miss = null
  }
  hint() {
    if (this.after) return 'Punkt!'
    return this.t < this.go ? 'Anstoss' : this.meta.hint
  }
  keyboard(p, x, y, dt) {
    this.input('move', p, this.bats[p].target + x * dt * 580)
  }
  input(k, p, x) {
    const a = this.bats[p]
    a.target = k === 'cancel' ? a.x : clamp(x, 70, 330)
  }
  step(dt) {
    const b = this.b,
      { edge, end, half, max } = this.L
    for (const a of this.bats) {
      a.v = clamp((a.target - a.x) / dt, -1220, 1220)
      if (this.t < this.go) a.x += a.v * dt
    }
    if (this.t < this.go) return
    // Maximal 6,3 px Ballweg pro Tick. Treffen Bande und Balken zusammen,
    // entscheidet zuerst der Schlagwinkel, danach nur die auswärts gerichtete Komponente.
    let left = dt
    for (let i = 0; i < 5 && left > 1e-10; i++) {
      const p = Number(b.vy < 0),
        a = this.bats[p],
        wallX = b.vx < 0 ? edge + b.r : 400 - edge - b.r,
        wall = b.vx ? Math.max(0, (wallX - b.x) / b.vx) : Infinity,
        at = b.vy ? entry(b, a, half, left) : Infinity,
        d = Math.min(wall, at, left)
      const crossed = (a.y - b.y) / b.vy
      if (crossed >= 0 && crossed <= d && d !== at) {
        const gap = Math.abs(b.x - a.x + (b.vx - a.v) * crossed) - half - b.r
        if (gap > 0 && gap < 13) {
          this.react(p, 'near')
          this.miss = { p, x: b.x + b.vx * crossed, y: a.y, t: this.t - left + crossed }
        }
      }
      for (const bat of this.bats) bat.x += bat.v * d
      b.x += b.vx * d
      b.y += b.vy * d
      left -= d
      if (at <= d + 1e-12) {
        const off = clamp((b.x - a.x) / (half + b.r), -1, 1)
        const angle = clamp(off * 1.05 + a.v * 0.00036, -1.12, 1.12),
          v = Math.min(max, len(b.vx, b.vy) * 1.075 + 8)
        b.vx = v * Math.sin(angle)
        b.vy = (p ? 1 : -1) * v * Math.cos(angle)
        this.best = Math.max(this.best, ++this.streak)
        const x = clamp(b.x, a.x - half, a.x + half),
          y = clamp(b.y, a.y - 7, a.y + 7)
        this.strike = this.contactFX(p, 'pong', x, y, v / max, 'hit')
        this.strike.t = this.t - left
        if (Math.abs(off) > 0.8) this.react(p, 'save')
        else this.mood(p, 'action', 0.24)
        this.burst(x, y, colors[p], 6)
      }
      if (wall <= d + 1e-12 && (wallX - 200) * b.vx > 0) {
        b.x = wallX
        this.sound('wall', Math.abs(b.vx) / max, Number(b.y < 360))
        b.vx = -b.vx
      }
    }
    if (b.y < end - 10 || b.y > 730 - end) {
      const p = Number(b.y < 360)
      this.point(1 - p, 7, () => this.serve(p), 'Längster Ballwechsel · ' + this.best + ' Treffer')
    }
  }
  draw(c) {
    this.back(c, (d) => {
      backdrop(d, 'courts', 3)
      box(d, 0, 0, 400, 720, 0, '#1e0a3b33')
      box(d, 19, 126, 362, 468, 25, grad(d, 0, 130, 0, 600, '#161139', '#3d164e', '#100e2d'), '#b37bfe', 4)
      for (let y = 149; y < 584; y += 4) line(d, [26, y, 374, y], '#ffffff11', 1)
      for (let x = 42; x < 375; x += 30) line(d, [x, 133, x, 586], '#ce67ff1f')
      for (let x = 34; x < 370; x += 23) box(d, x, 357, 13, 5, 1, '#edc0ff')
      for (const x of [11, 389]) for (const y of [170, 200, 520, 550]) disc(d, x, y, 8, ink, '#a5aac2')
    })
    for (const p of [0, 1]) {
      const a = this.bats[p],
        dir = p ? -1 : 1,
        age = this.strike?.p === p ? this.t - this.strike.t : 1,
        kick = this.reduced || age >= 0.2 ? 0 : Math.sin(age * 5 * Math.PI) * this.strike.intensity,
        y = p ? 101 : 619,
        grip = ((a.y - y) * dir + 11) / 0.65
      for (let j = 0; j < 14; j++)
        box(
          c,
          p ? 383 : 4,
          250 + j * 16,
          7 + 5 * Math.sin((this.reduced ? 0 : this.t) * 7 + j),
          10,
          2,
          colors[p],
        )
      this.person(c, p, a.x, y, 0.65, 'ready', {
        angle: p * Math.PI,
        bust: true,
        look: (dir * (this.b.x - a.x)) / 100,
        lean: this.reduced ? 0 : dir * (a.v || 0) * 0.004,
        duck: kick * 9,
        hands: [
          [-43 + kick * 4, grip],
          [43 - kick * 4, grip],
        ],
      })
      c.shadowColor = colors[p]
      c.shadowBlur = 16
      box(c, a.x - this.L.half, a.y - 7, this.L.half * 2, 14, 5, colors[p], cream)
      c.shadowBlur = 0
      if (age < 0.16) {
        const { x, y } = this.strike
        const u = this.reduced ? 0.6 : age / 0.16
        disc(c, x, y, 4 + 14 * u, null, colors[p], 3 - 2 * u)
        disc(c, x, y, 5 - 3 * u, cream)
      }
    }
    if (this.miss && this.t - this.miss.t < 0.28) {
      const { x, y } = this.miss
      line(c, [x - 4, y - 4, x + 4, y + 4], cream, 2)
      line(c, [x - 4, y + 4, x + 4, y - 4], cream, 2)
    }
    const b = this.b
    for (let i = this.reduced ? 0 : 4; i >= 0; i--)
      box(c, b.x - 9 - b.vx * i * 0.009, b.y - 9 - b.vy * i * 0.009, 18, 18, 2, i ? '#ffd0fc42' : 'white')
  }
}
