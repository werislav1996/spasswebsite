import {
  cream,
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
import { paw, token } from '../../characters/actors.js'
import { Discs } from '../shared/discs.js'
import { body, rail, cap } from '../../core/physics.js'
import levels from './levels.js'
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
    this.coin = body(free ?? 200, free ? y : y + 45, 20, { p: this.turn })
    this.items.push(this.coin)
    this.pull = null
  }
  sub(p) {
    return this.extra
      ? 'Stechen ' + this.extra
      : Math.max(0, 4 - Math.floor((this.n + (p === this.first ? 1 : 0)) / 2)) + ' Münzen'
  }
  hint(p) {
    return p === this.turn ? (this.moving ? 'Münze rollt' : 'Zur Kante ziehen') : 'Warten'
  }
  input(k, p, x, y) {
    if (k === 'cancel') {
      this.pull = null
      return
    }
    if (this.moving) return
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    const a = this.coin
    if (k === 'down' && len(x - a.x, y - a.y) < 46) this.pull = [x, y]
    if (!this.pull) return
    this.dx = x - this.pull[0]
    this.dy = Math.min(0, y - this.pull[1])
    if (k === 'up') {
      this.pull = null
      if (this.dy > -6) return
      a.vx = this.dx * 4
      a.vy = this.dy * 4
      cap(a, 730)
      this.moving = true
      this.n++
      this.flick = this.t
      this.sound('fire')
      this.mood(p, 'action')
    }
  }
  bounds(a) {
    if (a.y < this.L.zones[0] || a.y > 605) {
      a.out = true
      this.fallen++
      this.sound('drop')
      return
    }
    const v = rail(a, 'x', this.L.rail, 400 - this.L.rail, 0.87)
    if (v) this.sound('wall', v / 400)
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
      this.person(c, 1 - p, 76, 88, 0.412, 'idle', { angle: Math.PI })
      const hand = this.pull || this.t - this.flick < 0.12
      const px = clamp(this.coin.x + 57, 48, 355)
      this.person(c, p, hand ? px : 300, 614, 0.67, this.pull ? 'ready' : 'focus', {
        look: -0.8,
        hands: hand ? [[(this.coin.x - px) / 0.67, (this.coin.y + 22 - 614) / 0.67], null] : null,
      })
      for (const a of this.items)
        if (!a.out) {
          token(c, this.ids[a.p], a.p, a.x, a.y, a.r, 'coin', a.a)
          if (a === this.coin && !this.moving && !this.after)
            disc(c, a.x, a.y, 25 + Math.sin(this.t * 5) * 2, null, cream, 2)
        }
      const a = this.coin
      if (this.pull) {
        arrow(c, a.x, a.y, this.dx, this.dy, gold)
        badge(c, Math.min(100, Math.round(len(this.dx, this.dy) / 1.825)) + ' %', 198, 611, 80)
      }
      if (this.pull || this.t - this.flick < 0.15) paw(c, this.ids[p], a.x, a.y + 21, 15)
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
