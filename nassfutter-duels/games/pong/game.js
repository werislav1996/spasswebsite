import { Duel } from '../../core/duel.js'
import { ink, cream, colors, box, disc, grad, line, clamp, len, backdrop } from '../../core/paint.js'

import levels from './levels.js'
import { body, rail } from '../../core/physics.js'
export default class Pong extends Duel {
  init() {
    this.L = levels[0]
    this.best = 0
    this.serve(this.first)
  }
  serve(p) {
    this.bats = [0, 1].map((p) => ({ x: 200, target: 200, y: p ? this.L.batY : 720 - this.L.batY }))
    this.b = body(200, 360, 9, { vx: (this.score[0] % 2 ? 1 : -1) * 137, vy: p ? -265 : 265 })
    this.go = this.t + 0.75
    this.streak = 0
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
      a.x += a.v * dt
    }
    if (this.t < this.go) return
    b.x += b.vx * dt
    b.y += b.vy * dt
    if (rail(b, 'x', edge, 400 - edge, 1)) this.sound('wall')
    const p = Number(b.vy < 0),
      a = this.bats[p],
      off = (b.x - a.x) / (half + b.r)
    if (Math.abs(off) <= 1 && Math.abs(b.y - a.y) < 16 && (b.y - a.y) * b.vy < 0) {
      const angle = clamp(off * 1.05 + a.v * 0.00036, -1.12, 1.12),
        v = Math.min(max, len(b.vx, b.vy) * 1.075 + 8)
      b.vx = v * Math.sin(angle)
      b.vy = (p ? 1 : -1) * v * Math.cos(angle)
      b.y = a.y + (p ? 16 : -16)
      this.best = Math.max(this.best, ++this.streak)
      this.sound('hit', 1, p)
      this.mood(p, Math.abs(off) > 0.8 ? 'surprise' : 'action', 0.3)
      this.burst(b.x, b.y, colors[p], 6)
    }
    if (b.y < end - 10 || b.y > 730 - end)
      this.point(1 - p, 7, () => this.serve(p), 'Längster Ballwechsel · ' + this.best + ' Treffer')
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
      const a = this.bats[p]
      for (let j = 0; j < 14; j++)
        box(c, p ? 383 : 4, 250 + j * 16, 7 + 5 * Math.sin(this.t * 7 + j), 10, 2, colors[p])
      this.person(c, p, a.x, p ? 101 : 619, 0.65, 'ready', {
        angle: p * Math.PI,
        bust: true,
        look: (this.b.x - a.x) / 100,
        hands: [
          [-43, -92],
          [43, -92],
        ],
      })
      c.shadowColor = colors[p]
      c.shadowBlur = 16
      box(c, a.x - 45, a.y - 7, 90, 14, 6, colors[p], cream)
      c.shadowBlur = 0
    }
    const b = this.b
    for (let i = 4; i >= 0; i--)
      box(c, b.x - 9 - b.vx * i * 0.009, b.y - 9 - b.vy * i * 0.009, 18, 18, 2, i ? '#ffd0fc42' : 'white')
  }
}
