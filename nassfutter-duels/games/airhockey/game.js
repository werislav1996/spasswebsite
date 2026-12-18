import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  gold,
  colors,
  dark,
  box,
  disc,
  grad,
  line,
  local,
  txt,
  clamp,
  len,
  ball,
  badge,
  backdrop,
  tau,
} from '../../core/paint.js'
import { paw } from '../../characters/actors.js'
import { body, sweep, cap, collide, rail, posts } from '../../core/physics.js'
import levels from './levels.js'
export default class Hockey extends Duel {
  init() {
    this.L = levels[this.level]
    const { goal, end, bumps } = this.L
    this.pegs = [
      ...posts([200 - goal, 200 + goal], [end, 720 - end], 6),
      ...bumps.map(([x, y]) => body(x, y, 25, { m: Infinity })),
    ]
    this.bumpers = this.pegs.slice(4)
    this.hits = 0
    this.serve(this.first)
  }
  serve(p) {
    this.bats = [548, 172].map((y) => body(200, y, 25, { tx: 200, ty: y, m: Infinity }))
    this.solids = [...this.bats, ...this.pegs]
    this.puck = body(200, 360, 13, { vx: p ? 53 : -53, vy: p ? -185 : 185 })
    this.go = this.t + 0.85
    this.glow = -1
  }
  keyboard(p, x, y, dt) {
    const b = this.bats[p]
    this.input('move', p, b.tx + x * dt * 510, b.ty + y * dt * 510)
  }
  input(k, p, x, y) {
    const b = this.bats[p]
    if (k === 'cancel') {
      b.tx = b.x
      b.ty = b.y
      return
    }
    b.tx = clamp(x, 48, 352)
    b.ty = clamp(y, p ? 169 : 386, p ? 334 : 551)
  }
  step(dt) {
    const b = this.puck,
      { edge, end, goal } = this.L
    for (const a of this.bats) {
      a.vx = (a.tx - a.x) / dt
      a.vy = (a.ty - a.y) / dt
      cap(a, 1260)
    }
    let left = dt
    const move = (d) => {
      for (const a of this.bats) {
        a.x += a.vx * d
        a.y += a.vy * d
      }
      if (this.t >= this.go) {
        b.x += b.vx * d
        b.y += b.vy * d
      }
    }
    const all = this.solids
    for (let iteration = 0; iteration < 6 && left > 1e-8; iteration++) {
      let soon = left,
        hit = null
      if (this.t >= this.go)
        for (const a of all) {
          const d = sweep(b, a, soon)
          if (d <= soon) {
            soon = d
            hit = a
          }
        }
      move(soon)
      left -= soon
      if (hit) {
        const v = collide(b, hit, 0.96)
        cap(b, 945)
        if (v) {
          this.hits++
          const p = this.bats.indexOf(hit)
          if (p !== -1) this.mood(p, 'action', 0.24)
          this.sound(p === -1 ? 'wall' : 'hit', v / 520, Number(b.y < 360))
        }
      } else break
    }
    for (const a of this.bats)
      for (const q of this.bumpers) {
        const d = len(a.x - q.x, a.y - q.y)
        if (d < 50) {
          a.x = q.x + ((a.x - q.x) * 50) / (d || 1)
          a.y = q.y + ((a.y - q.y) * 50) / (d || 1)
          a.tx = a.x
          a.ty = a.y
        }
      }
    if (this.t < this.go) return
    const sideHit = rail(b, 'x', edge, 400 - edge, 0.99),
      endHit = Math.abs(b.x - 200) >= goal && rail(b, 'y', end, 720 - end, 0.99)
    if (sideHit || endHit) this.sound('wall', Math.max(sideHit, endHit) / 600)
    if (Math.abs(b.x - 200) < goal && (b.y + b.r < end || b.y - b.r > 720 - end)) {
      const p = Number(b.y > 360)
      this.glow = p
      this.burst(b.x, b.y, colors[p])
      this.point(p, 5, () => this.serve(1 - p), this.hits + ' Kontakte')
      return
    }
    if (len(b.vx, b.vy) < 100) {
      b.vy = b.vy < 0 ? -115 : 115
    }
    b.vx *= 0.99985
    b.vy *= 0.99985
  }
  draw(c) {
    const { edge, end, goal, metal } = this.L
    this.back(c, (d) => {
      backdrop(d, this.level ? 'courts' : 'rooms', this.level ? 2 : 0)
      box(d, 0, 0, 400, 720, 0, '#07101e44')
      box(
        d,
        6,
        end - 16,
        388,
        752 - end * 2,
        27,
        grad(d, 0, 0, 400, 0, '#3b5565', '#eee', '#748b9c', '#fff', '#425164'),
        ink,
        4,
      )
      box(d, edge, end, 400 - 2 * edge, 720 - end * 2, 12, grad(d, 0, 150, 400, 570, ...metal), ink, 3)
      for (let i = 31; i < 378; i += 10) for (let j = 153; j < 572; j += 10) disc(d, i, j, 0.95, '#102b4550')
      const col = this.level ? '#87f6ff99' : '#24537680'
      disc(d, 200, 360, 66, null, col, 4)
      disc(d, 200, 360, 52, null, col)
      line(d, [edge, 360, 400 - edge, 360], col, 4)
      for (const p of [0, 1])
        local(d, 200, p ? end : 720 - end, p * Math.PI, () => {
          d.beginPath()
          d.arc(0, 0, 90, Math.PI, tau)
          d.strokeStyle = col
          d.lineWidth = 4
          d.stroke()
          box(d, -goal, 0, goal * 2, 17, 4, ink, colors[p])
          for (const x of [-186, 186]) line(d, [x, -18, x, -205], colors[p], 4)
        })
      for (const a of this.pegs) {
        ball(d, a.x, a.y, a.r, gold)
        if (a.r > 10) disc(d, a.x, a.y, 15, ink, cream)
      }
    })
    const b = this.puck
    for (const p of [0, 1]) {
      local(c, p ? 350 : 50, p ? 94 : 626, p * Math.PI, () => {
        box(c, -20, -22, 40, 44, 6, '#081326cc', gold, 1.5)
        txt(c, this.score[p], 0, 1, 32, colors[p])
        line(c, [-18, 0, 18, 0], '#000a', 1.5)
      })
    }
    for (const [p, a] of this.bats.entries()) {
      const side = p ? 1 : -1
      const x = clamp(a.x + side * 45, p ? 48 : 81, p ? 319 : 352),
        y = p ? 100 : 620
      const u = 0.63,
        dir = p ? -1 : 1
      // A sliding handle keeps the grip attached without stretching the character's arm.
      const gripX = x + dir * 30,
        gripY = y - dir * 14
      const dist = len(a.x - gripX, a.y - gripY)
      local(c, gripX, gripY, Math.atan2(a.y - gripY, a.x - gripX), () => {
        line(c, [0, 0, dist, 0], ink, 8)
        line(c, [0, 0, dist, 0], '#9aafc1', 5)
        line(c, [0, -1, dist, -1], '#f5faff', 1)
        line(c, [0, 0, dist * 0.45, 0], dark[p], 8)
        for (let i = 0; i < 3; i++) line(c, [dist * 0.45 - i * 4, -3, dist * 0.45 - i * 4, 3], colors[p], 2)
      })
      this.person(c, p, x, y, u, 'focus', {
        bust: true,
        angle: p * Math.PI,
        look: (dir * (b.x - x)) / 140,
        hands: [null, [30 / u, -14 / u]],
      })
      disc(c, a.x, a.y, 25, dark[p], ink, 2)
      disc(c, a.x, a.y - 2, 21, colors[p], cream)
      ball(c, a.x, a.y - 3, 14, dark[p])
      paw(c, this.ids[p], a.x, a.y - 3, 10)
      if (this.glow === p) box(c, 135, p ? 570 : 132, 130, 15, 5, cream, colors[p], 4)
    }
    ball(c, b.x, b.y, 13, '#101626')
    disc(c, b.x, b.y, 8, null, gold, 2)
    if (this.t < this.go) badge(c, 'ANSTOSS', 200, 313, 110)
  }
}
