import {
  cream,
  ink,
  gold,
  box,
  disc,
  line,
  local,
  txt,
  clamp,
  len,
  ball,
  badge,
  backdrop,
  arrow,
} from '../../core/paint.js'
import { token } from '../../characters/actors.js'
import { Discs } from '../shared/discs.js'
import { body } from '../../core/physics.js'
import { smooth } from '../../characters/motion.js'
import levels from './levels.js'
const speedLimit = 730
export function zone(y, L) {
  return y < L.zones[0] ? 0 : y < L.zones[1] ? 3 : y < L.zones[2] ? 2 : y < L.zones[3] ? 1 : 0
}
export default class Coins extends Discs {
  init() {
    this.L = levels[this.level]
    this.pegs = this.L.pins.map(([x, y]) => body(x, y, 15, { m: Infinity }))
    this.drag = 355
    this.elastic = 0.85
    this.extra = 0
    this.fallen = 0
    this.items = []
    this.n = 0
    this.launch()
  }
  launch() {
    const y = this.L.launch,
      free = [200, 153, 247, 106, 294, 59, 341].find((x) =>
        this.items.every((a) => a.out || len(x - a.x, y - a.y) > 41),
      )
    this.coin = body(free ?? 200, free ? y : y + 45, 20, { p: this.turn, flat: true })
    this.items.push(this.coin)
    this.flick = null
    this.pull = null
  }
  sub(p) {
    return this.extra
      ? 'Stechen ' + this.extra
      : Math.max(0, 4 - Math.floor((this.n + (p === this.first ? 1 : 0)) / 2)) + ' Münzen'
  }
  hint(p) {
    if (this.after) return this.t - this.lastDrop < 0.25 ? 'Münze fällt' : 'Auswertung …'
    return p === this.turn ? (this.moving ? 'Münze gleitet' : 'Zur Kante ziehen') : 'Warten'
  }
  input(k, p, x, y) {
    if (k === 'cancel') {
      this.pull = null
      return
    }
    if (this.moving || this.after || p !== this.turn) return
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    const a = this.coin
    if (k === 'down' && len(x - a.x, y - a.y) < 46) this.pull = [x, y]
    if (!this.pull) return
    const dx = x - this.pull[0],
      dy = Math.min(0, y - this.pull[1])
    const scale = Math.max(1, (len(dx, dy) * 4) / speedLimit)
    this.dx = dx / scale
    this.dy = dy / scale
    this.power = Math.min(1, (len(this.dx, this.dy) * 4) / speedLimit)
    if (k === 'up') {
      const [sx, sy] = this.pull
      this.pull = null
      if (dy > -6) return
      a.vx = this.dx * 4
      a.vy = this.dy * 4
      // Ein versetzter Finger und ein schräger Schub geben der Prägung Drall.
      const arm = clamp(sx - a.x, -a.r, a.r),
        base = clamp(sy - a.y + 9, 0, a.r)
      a.spin = clamp((arm * a.vy - base * a.vx) / 1450, -5, 5)
      this.moving = true
      this.n++
      this.flick = this.contactFX(p, 'flick', a.x, a.y, this.power, 'fire')
      this.mood(p, 'action', 0.28)
    }
  }
  boundaries(a, h) {
    const edge = this.L.rail + a.r
    h.plane(a, 1, 0, edge, 0, 720, 'wall', 0.87)
    h.plane(a, -1, 0, edge - 400, 0, 720, 'wall', 0.87)
    h.plane(a, 0, 1, this.L.zones[0], 0, 400, 'drop')
    h.plane(a, 0, -1, -605, 0, 400, 'drop')
  }
  exit(a) {
    this.remove(a, a.x, a.y + (a.y < 360 ? -27 : 27))
    this.fallen++
    this.react(a.p, 'fumble')
  }
  finger() {
    const origin = this.pull ? this.coin : this.flick
    if (!origin) return
    const age = this.pull ? 0 : this.t - origin.t
    if (age > 0.29) return
    const d = len(this.dx, this.dy)
    const push = this.reduced ? 0 : 14 * smooth(0, 0.062, age) - 29 * smooth(0.09, 0.23, age)
    const extension = this.reduced ? 0 : smooth(0, 0.062, age)
    const offset = 24 + 5 * this.power * (1 - extension) - push
    const ux = d ? this.dx / d : 0,
      uy = d ? this.dy / d : -1
    return {
      x: origin.x - ux * offset,
      y: origin.y - uy * offset,
      ux,
      uy,
      extension,
      weight: this.reduced ? 1 : 1 - smooth(0.14, 0.29, age),
    }
  }
  rest() {
    if (this.n < (this.extra ? 2 : 8)) {
      this.turn = 1 - this.turn
      this.launch()
      return
    }
    for (const a of this.items) if (!a.out) this.score[a.p] += zone(a.y, this.L)
    if (this.score[0] === this.score[1]) {
      this.extra++
      this.n = 0
      this.sound('draw')
      this.wait(1.1, () => {
        this.items = []
        this.turn = this.first ^ (this.extra % 2)
        this.launch()
      })
    } else {
      const p = Number(this.score[1] > this.score[0])
      this.celebrate(p)
      this.wait(1.1, () => this.finish(p, this.fallen + ' abgestürzt · ' + this.extra + ' Stechen'))
    }
  }
  draw(c) {
    const p = this.turn,
      { zones, rail } = this.L
    local(c, p ? 400 : 0, p ? 720 : 0, p * Math.PI, () => {
      this.back(c, (d) => {
        backdrop(d, 'tables', this.level + 2)
        box(d, rail, 114, 400 - 2 * rail, 491, 7, '#461e103d', gold, 5)
        for (let i = 0; i < 4; i++) {
          const y = zones[i]
          line(d, [rail, y, 400 - rail, y], cream, 3)
          for (const x of [54, 346]) txt(d, 3 - i, x, y + 21, 26, cream, 44, 'Club', 3)
        }
        box(d, 26, 88, 348, 23, 4, '#130d16a8')
        for (const a of this.pegs) ball(d, a.x, a.y, a.r, gold)
      })
      const a = this.coin,
        hand = this.finger()
      const weight = hand?.weight ?? 0
      const px = hand ? 300 + (clamp(hand.x + (hand.x < 304 ? 45 : -45), 43, 357) - 300) * weight : 300
      const py = hand ? 613 + (clamp(hand.y + 36, 571, 619) - 613) * weight : 613
      const side = hand && hand.x > px ? 1 : 0
      const hands = [null, null]
      if (hand) hands[side] = [(hand.x - px) / 0.7, (hand.y - py) / 0.7]
      this.person(c, 1 - p, 76, 88, 0.412, 'focus', { angle: Math.PI, look: clamp((76 - a.x) / 145, -1, 1) })
      this.person(c, p, px, py, 0.7, this.pull ? 'ready' : 'focus', {
        look: clamp((a.x - px) / 42, -1, 1),
        lean: hand ? (side ? 5 : -5) * this.power : 0,
        hands,
        gripWeight: weight * weight,
      })
      if (hand && this.ids[p] !== 3 && weight === 1) {
        local(c, hand.x, hand.y, Math.atan2(hand.uy, hand.ux), () => {
          const finger = [3, -3, 6, -4 + hand.extension * 3, 9 + hand.extension * 4, 0]
          line(c, finger, ink, 6)
          line(c, finger, '#ffbb8b', 3)
        })
      }
      for (const q of this.falls) {
        const u = clamp((this.t - q.t) / 0.25, 0, 1)
        local(c, q.x, q.y + (q.ty - q.y) * u * u, 0, () => {
          c.globalAlpha *= 1 - u * u
          c.scale(1 - 0.3 * u, Math.max(0.06, Math.abs(Math.cos(2.35 * u))))
          token(c, this.ids[q.p], q.p, 0, 0, q.r, 'coin', q.a + u * 0.42)
        })
      }
      for (const b of this.items)
        if (!b.out) {
          token(c, this.ids[b.p], b.p, b.x, b.y, b.r, 'coin', b.a)
          if (b === a && !this.moving && !this.after)
            disc(c, b.x, b.y, 25 + (this.reduced ? 0 : Math.sin(this.t * 5) * 2), null, cream, 2)
        }
      if (this.pull) {
        if (this.power > 0) arrow(c, a.x, a.y, this.dx, this.dy, gold)
        badge(c, Math.round(this.power * 100) + ' %', px > 200 ? 102 : 298, 614, 80)
      }
      badge(
        c,
        this.extra ? 'STECHEN ' + this.extra : 'WURF ' + Math.min(8, this.n + Number(!this.moving)) + ' / 8',
        213,
        91,
        150,
      )
    })
  }
}
