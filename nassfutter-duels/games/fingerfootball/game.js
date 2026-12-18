import {
  ink,
  cream,
  gold,
  colors,
  dark,
  box,
  disc,
  path,
  line,
  local,
  txt,
  len,
  ball,
  backdrop,
  arrow,
  tau,
} from '../../core/paint.js'
import { token } from '../../characters/actors.js'
import { Discs } from '../shared/discs.js'
import { body, posts, rail, cap } from '../../core/physics.js'
import levels from './levels.js'
export default class Football extends Discs {
  init() {
    this.L = levels[this.level]
    this.drag = 242
    this.elastic = 0.87
    this.shots = 0
    this.reset()
  }
  reset() {
    const { goal, y, players } = this.L
    this.pegs = posts([200 - goal, 200 + goal], [y, 720 - y], 6)
    this.b = body(200, 360, 13, { m: 0.52 })
    this.items = [
      this.b,
      ...[0, 1].flatMap((p) =>
        players.map(([x, y], i) => body(p ? 400 - x : x, p ? 720 - y : y, 23, { p, n: [1, 7, 9, 11][i] })),
      ),
    ]
    this.moving = false
    this.pick = null
  }
  hint(p) {
    return this.moving ? 'Ball läuft …' : p === this.turn ? 'Stein zurückziehen' : 'Gegner am Zug'
  }
  input(k, p, x, y) {
    if (k === 'cancel') {
      this.pick = null
      return
    }
    if (this.moving) return
    if (k === 'down') {
      this.pick = this.items.find((a) => a.p === p && len(x - a.x, y - a.y) < 30)
      this.anchor = [x, y]
    }
    if (!this.pick) return
    this.dx = this.anchor[0] - x
    this.dy = this.anchor[1] - y
    if (k === 'up') {
      const b = this.pick
      this.pick = null
      if (len(this.dx, this.dy) < 5) return
      b.vx = this.dx * 6
      b.vy = this.dy * 6
      cap(b, 920)
      this.moving = true
      this.shots++
      this.mood(p, 'action')
      this.sound('fire')
    }
  }
  contact(a, b) {
    if (a === this.b) this.mood(b.p, 'success', 0.32)
  }
  bounds(b) {
    const { x, y, goal, cut } = this.L
    let v = rail(b, 'x', x, 400 - x)
    if (b !== this.b || Math.abs(b.x - 200) >= goal) v += rail(b, 'y', y, 720 - y)
    if (cut) {
      const sx = b.x < 200 ? 1 : -1,
        sy = b.y < 360 ? 1 : -1
      const overlap =
        cut + b.r * Math.SQRT2 - ((sx > 0 ? b.x : 400 - b.x) - x + (sy > 0 ? b.y : 720 - b.y) - y)
      if (overlap > 0) {
        b.x += sx * overlap * 0.5
        b.y += sy * overlap * 0.5
        const d = Math.min(0, b.vx * sx + b.vy * sy)
        b.vx -= sx * d * 0.91
        b.vy -= sy * d * 0.91
        v -= d
      }
    }
    if (v) this.sound('wall', v / 500)
    if (b === this.b && Math.abs(b.x - 200) < goal && (b.y + b.r < y || b.y - b.r > 720 - y)) {
      const p = Number(b.y > 360)
      this.burst(b.x, b.y, colors[p])
      this.moving = false
      this.sound('whistle')
      this.point(
        p,
        3,
        () => {
          this.turn = 1 - p
          this.reset()
        },
        this.shots + ' Schüsse',
      )
    }
  }
  rest() {
    this.turn = 1 - this.turn
  }
  draw(c) {
    const { x, y, goal, cut } = this.L
    this.back(c, (d) => {
      backdrop(d, 'courts', this.level)
      box(d, 0, 0, 400, 720, 0, '#15193435')
      for (let j = 62; j < 658; j += 15)
        for (const a of [0, 377]) {
          line(d, [a, j, a + 23, j + 15], '#ffffff42', 1)
          line(d, [a, j + 15, a + 23, j], '#ffffff42', 1)
        }
      for (let p = 0; p < 2; p++)
        local(d, 200, p ? y : 720 - y, p * Math.PI, () => {
          for (let i = -goal; i <= goal; i += 8) line(d, [i, 0, i, 32], '#fff9', 1)
          for (let i = 0; i <= 32; i += 8) line(d, [-goal, i, goal, i], '#fff9', 1)
          box(d, -goal, 0, 2 * goal, 32, 1, null, cream)
          path(d, [105, 18, 149, 18, 146, 44, 127, 59, 108, 44], dark[p], colors[p], 2)
          txt(d, ['M', 'D', 'L', 'T'][this.ids[p]], 127, 37, 22, colors[p])
        })
      const r = 400 - x,
        b = 720 - y
      path(
        d,
        [x + cut, y, r - cut, y, r, y + cut, r, b - cut, r - cut, b, x + cut, b, x, b - cut, x, y + cut],
        cut ? '#cf8e4858' : '#1e75448a',
        cream,
        5,
      )
      d.save()
      d.clip()
      if (cut) {
        for (let j = 0; j < 400; j += 17) {
          line(d, [j, y, j, b], '#8c532d66', 2)
          for (let k = y + (j % 91); k < b; k += 106) line(d, [j, k, j + 17, k], '#834a3366', 1)
        }
      } else {
        for (let j = y; j < b; j += 88) box(d, x, j, 354, 44, 0, '#a2e46b23')
        for (let j = 0; j < 450; j++)
          line(
            d,
            [
              x + ((j * 37) % 354),
              y + ((j * 117) % 441),
              x + ((j * 37) % 354) + 1,
              y + ((j * 117) % 441) - 3,
            ],
            '#fff2',
            1,
          )
      }
      line(d, [x, 360, r, 360], cream, 2)
      disc(d, 200, 360, 58, null, cream, 2)
      for (let j of [y, b]) box(d, 104, j === y ? y : b - 80, 192, 80, 0, null, cream, 2)
      d.restore()
      for (const q of this.pegs) ball(d, q.x, q.y, 6, cream)
    })
    for (let p = 0; p < 2; p++)
      this.person(c, p, p ? 329 : 71, p ? 98 : 622, 0.57, 'focus', {
        angle: p * Math.PI,
        look: (this.b.x - 200) / 155,
      })
    for (const a of this.items.slice(1)) {
      if (!this.moving && this.turn === a.p) disc(c, a.x, a.y, 26 + Math.sin(this.t * 5) * 1.5, null, cream)
      token(c, this.ids[a.p], a.p, a.x, a.y, 23, '', a.p * Math.PI)
      local(c, a.x, a.y, a.p * Math.PI, () => {
        disc(c, 17, 14, 9, ink, colors[a.p], 1.3)
        txt(c, a.n, 17, 15, 12)
      })
    }
    const b = this.b
    ball(c, b.x, b.y, 13, cream)
    local(c, b.x, b.y, b.a, () => {
      disc(c, 0, 0, 5, ink)
      for (let i = 0; i < 5; i++)
        disc(c, 11 * Math.cos((i * tau) / 5), 11 * Math.sin((i * tau) / 5), 2.7, ink)
    })
    if (this.pick) {
      const d = Math.max(1, len(this.dx, this.dy) / 130)
      arrow(c, this.pick.x, this.pick.y, this.dx / d, this.dy / d, gold)
    }
  }
}
