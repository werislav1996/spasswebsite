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
  clamp,
} from '../../core/paint.js'
import { paw, token } from '../../characters/actors.js'
import { Discs } from '../shared/discs.js'
import { body, posts, cap } from '../../core/physics.js'
import { smooth } from '../../characters/motion.js'
import levels from './levels.js'
// Zwei Pole und zehn Felder auf einem mitrollenden Ball.
const patches = [
  [0, 0, 1],
  [0, 0, -1],
]
for (let i = 0; i < 10; i++) {
  const a = (i * tau) / 10
  patches.push([Math.cos(a) * 0.89, Math.sin(a) * 0.89, (i % 2 ? -1 : 1) * 0.456])
}
const identity = [1, 0, 0, 0, 1, 0, 0, 0, 1]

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
        players.map(([x, y], i) =>
          body(p ? 400 - x : x, p ? 720 - y : y, 23, { p, flat: true, n: [1, 7, 9, 11][i] }),
        ),
      ),
    ]
    this.moving = false
    this.pick = this.flick = this.net = this.bounce = null
  }
  hint(p) {
    if (this.net) return p === this.net.p ? 'Tor!' : 'Gegentor'
    return this.moving ? 'Ball läuft …' : p === this.turn ? 'Stein zurückziehen' : 'Gegner am Zug'
  }
  input(k, p, x, y) {
    if (k === 'cancel') {
      this.pick = null
      return
    }
    if (this.moving || this.after || p !== this.turn) return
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
      this.flick = this.contactFX(p, 'flick', b.x, b.y, len(b.vx, b.vy) / 920, 'fire')
      this.mood(p, 'action', 0.26)
    }
  }
  contact(a, b, speed) {
    if (a !== this.b || speed < 12) return
    this.mood(b.p, 'success', 0.32)
    // Der schwere Stein dreht nach, selbst wenn der Ball nahezu mittig getroffen wurde.
    const side = (a.x - b.x) * b.vy - (a.y - b.y) * b.vx
    b.spin = clamp(b.spin + ((Math.sign(side) || (b.p ? -1 : 1)) * speed) / 650, -2.2, 2.2)
  }
  boundaries(b, h) {
    const { x, y, goal, cut } = this.L,
      r = b.r
    h.plane(b, 1, 0, x + r)
    h.plane(b, -1, 0, x + r - 400)
    for (let sy = -1; sy <= 1; sy += 2) {
      const edge = y - (sy < 0 ? 720 : 0)
      if (b === this.b) {
        h.plane(b, 0, sy, edge + r, 0, 200 - goal)
        h.plane(b, 0, sy, edge + r, 200 + goal, 400)
        h.plane(b, 0, sy, edge - r, 200 - goal, 200 + goal, 'goal')
      } else h.plane(b, 0, sy, edge + r)
      if (cut)
        for (let sx = -1; sx <= 1; sx += 2) {
          const corner = x + edge + cut - (sx < 0 ? 400 : 0)
          h.plane(b, sx * Math.SQRT1_2, sy * Math.SQRT1_2, corner * Math.SQRT1_2 + r, 0, 400, 'wall', 0.82)
        }
    }
  }
  rebound(a, event, vx, vy) {
    if (a !== this.b) return
    const before = len(vx, vy),
      after = len(a.vx, a.vy) || 1
    this.bounce = { ...event, dx: vx / before, dy: vy / before, ux: a.vx / after, uy: a.vy / after }
    const miss = Math.abs(Math.abs(a.x - 200) - this.L.goal)
    if (event.kind === 'peg' || (Math.abs(a.y - 360) > 193 && miss < 35)) {
      this.react(this.turn, 'near')
      this.react(1 - this.turn, 'save')
    } else if (before > 480) this.react(this.turn, 'rebound')
  }
  exit(b) {
    const p = Number(b.y > 360)
    this.net = this.contactFX(p, 'goal', b.x, b.y, Math.min(1, len(b.vx, b.vy) / 640), 'whistle')
    if (this.turn !== p) this.react(this.turn, 'fumble')
    this.burst(b.x, b.y, colors[p])
    this.moving = false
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
  rest() {
    this.turn = 1 - this.turn
  }
  drawNet(c, p) {
    const { goal, y } = this.L
    const active = this.net && this.net.p === 1 - p
    const age = active ? this.t - this.net.t : 0
    const lift = active && !this.reduced ? 19 * Math.sin(Math.min(1, age / 0.4) * Math.PI) : 0
    const target = active ? clamp((this.net.x - 200) * (p ? -1 : 1), 1 - goal, goal - 1) : 0
    local(c, 200, p ? y : 720 - y, p * Math.PI, () => {
      for (let i = -goal; i <= goal; i += 8) {
        const bend = lift * (i < target ? (i + goal) / (target + goal) : (goal - i) / (goal - target))
        line(c, [i, 0, i, 32 + bend], '#fff9', 1)
      }
      for (let i = 0; i <= 32; i += 8) line(c, [-goal, i, target, i + (lift * i) / 32, goal, i], '#fff9', 1)
      line(c, [-goal, 0, -goal, 32, target, 32 + lift, goal, 32, goal, 0], cream, 2)
    })
  }
  drawFlick(c, p) {
    const origin = this.pick || this.flick
    const age = this.pick ? 0 : this.t - origin.t
    const load = Math.min(1, (len(this.dx, this.dy) * 6) / 920)
    const angle = load ? Math.atan2(this.dy, this.dx) : p ? Math.PI / 2 : -Math.PI / 2
    const push = this.reduced ? 0 : smooth(0, 0.055, age)
    const retreat = this.reduced ? 0 : smooth(0.085, 0.22, age)
    const id = this.ids[p],
      bend = (1 - push) * load * 7
    local(c, origin.x, origin.y, angle, () => {
      // Nahaufnahme von Ärmel, Handgelenk und Schnippfinger.
      c.globalAlpha *= 1 - retreat
      const x = -34 - bend + push * 19 - retreat * 25
      line(c, [x - 25, 10, x - 11, 5, x, 0], ink, 17)
      line(c, [x - 25, 10, x - 11, 5, x, 0], dark[p], 13)
      line(c, [x - 16, 0, x - 12, 11], colors[p], 5)
      if (id !== 3) {
        const finger = [x + 3, -5, x + 9, -5 - bend * 0.45, x + 14 + bend, 0]
        line(c, finger, ink, 8)
        line(c, finger, '#ffbb8b', 5)
      }
      paw(c, id, x + (id === 3 ? 4 + bend : 0), 0, 11, -bend * 0.08)
    })
  }
  draw(c) {
    const { x, y, cut } = this.L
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
    const flicking = this.pick || (this.flick && this.t - this.flick.t < 0.22)
    const shooter = this.pick ? this.turn : this.flick?.p
    const target = this.pick || this.b
    for (let p = 0; p < 2; p++) {
      this.drawNet(c, p)
      const active = p === shooter && flicking
      this.person(c, p, p ? 329 : 71, p ? 98 : 622, 0.57, active && this.pick ? 'ready' : 'focus', {
        angle: p * Math.PI,
        look: clamp(((target.x - (p ? 329 : 71)) * (p ? -1 : 1)) / 145, -1, 1),
        hideHands: active ? [false, true] : null,
        lean: active && this.pick ? Math.min(7, len(this.dx, this.dy) / 20) : 0,
      })
    }
    const bank = this.bounce
    if (bank && this.t - bank.t < 0.26) {
      local(c, bank.x, bank.y, 0, () => {
        c.globalAlpha *= 1 - (this.t - bank.t) / 0.26
        line(c, [-bank.dx * 24, -bank.dy * 24, 0, 0, bank.ux * 32, bank.uy * 32], gold, 3)
        disc(c, 0, 0, 4 + bank.intensity * 3, cream)
      })
    }
    for (let i = 1; i < this.items.length; i++) {
      const a = this.items[i],
        rotation = a.p * Math.PI + a.a
      if (!this.moving && !this.after && this.turn === a.p)
        disc(c, a.x, a.y, 26 + (this.reduced ? 0 : Math.sin(this.t * 5) * 1.5), null, cream)
      token(c, this.ids[a.p], a.p, a.x, a.y, 23, '', rotation)
      local(c, a.x, a.y, rotation, () => {
        disc(c, 17, 14, 9, ink, colors[a.p], 1.3)
        txt(c, a.n, 17, 15, 12)
      })
    }
    const b = this.b,
      m = b.axes || identity
    ball(c, b.x, b.y, b.r, cream)
    local(c, b.x, b.y, 0, () => {
      disc(c, 0, 0, b.r - 0.5)
      c.clip()
      for (const [u, v, w] of patches) {
        const z = u * m[2] + v * m[5] + w * m[8]
        if (z <= 0) continue
        const x = u * m[0] + v * m[3] + w * m[6],
          y = u * m[1] + v * m[4] + w * m[7]
        c.beginPath()
        c.ellipse(x * b.r, y * b.r, 4.1 * z, 4.1, Math.atan2(y, x), 0, tau)
        c.fillStyle = ink
        c.fill()
      }
    })
    if (this.pick) {
      const d = Math.max(1, len(this.dx, this.dy) / 130)
      disc(c, this.pick.x, this.pick.y, 25, null, gold, 2 + Math.min(1, len(this.dx, this.dy) / 153) * 4)
      arrow(c, this.pick.x, this.pick.y, this.dx / d, this.dy / d, gold)
    }
    if (flicking) this.drawFlick(c, shooter)
  }
}
