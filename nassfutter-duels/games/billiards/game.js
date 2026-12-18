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
  wood,
  badge,
  backdrop,
} from '../../core/paint.js'
import { paw } from '../../characters/actors.js'
import { Discs } from '../shared/discs.js'
import { body, rail } from '../../core/physics.js'
import L from './levels.js'
export function judge(p, cleared, first, sunk) {
  const foul = first !== (cleared ? 2 : p) || sunk.includes(3)
  if (sunk.includes(2)) return { winner: cleared && !foul ? p : 1 - p, foul }
  return { next: !foul && sunk.includes(p) ? p : 1 - p, foul }
}
export default class Pool extends Discs {
  init() {
    this.elastic = 0.975
    this.drag = 138
    this.shots = 0
    this.fouls = 0
    this.pegs = []
    for (const [x, y] of L.pockets) {
      const a = x === 45 ? 1 : -1
      for (const s of [-1, 1]) {
        if (y === 360 || (y === 128 && s === 1) || (y === 592 && s === -1))
          this.pegs.push(body(x - 4 * a, y + s * 24, 6, { m: Infinity }))
      }
      if (y !== 360) this.pegs.push(body(x + a * 24, y === 128 ? 124 : 596, 6, { m: Infinity }))
    }
    this.cue = body(...L.cue, L.r, { type: 3 })
    this.items = [this.cue, ...L.rack.map(([x, y, type]) => body(x, y, L.r, { type }))]
    this.angle = -Math.PI / 2
    this.power = 0.68
    this.free = false
    this.notice = ''
  }
  valid(x, y) {
    return (
      x >= 57 &&
      x <= 343 &&
      y >= 140 &&
      y <= 580 &&
      L.pockets.every(([u, v]) => len(u - x, v - y) > 22) &&
      this.items.slice(1).every((b) => b.out || len(b.x - x, b.y - y) > 24.05)
    )
  }
  sub(p) {
    return p ? 'Gestreift' : 'Voll'
  }
  hint(p) {
    return p !== this.turn
      ? 'Warten'
      : this.notice ||
          (this.moving
            ? 'Kugeln rollen'
            : this.free
              ? 'Weisse platzieren'
              : this.score[p] === 4
                ? 'Auf Schwarz'
                : 'Ziel antippen')
  }
  input(k, p, x, y) {
    if (this.moving || this.after) return
    if (k === 'cancel' || k === 'up') {
      this.control = null
      return
    }
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    if (k === 'down') {
      if (y >= 604 && y < 661) {
        if (this.free) {
          if (this.valid(this.cue.x, this.cue.y) && !this.cue.out) {
            this.free = false
            this.notice = ''
          }
          return
        }
        if (x < 56 || (x >= 206 && x < 265)) {
          this.angle += ((x < 56 ? -1 : 1) * Math.PI) / 540
          this.sound('aim', 0.3)
          return
        }
        if (x >= 265) {
          this.shoot()
          return
        }
        this.control = 'power'
      } else if (y >= 110 && y < 604) this.control = this.free ? 'place' : 'aim'
    }
    if (this.control === 'place') {
      if (this.valid(x, y)) {
        Object.assign(this.cue, { x, y, out: false, vx: 0, vy: 0 })
        this.notice = 'Platz bestätigen'
      } else this.notice = 'Platz belegt'
    } else if (this.control === 'power') this.power = clamp((x - 69) / 122, 0.05, 1)
    else if (this.control === 'aim' && len(x - this.cue.x, y - this.cue.y) > 8)
      this.angle = Math.atan2(y - this.cue.y, x - this.cue.x)
  }
  shoot() {
    this.shots++
    this.sunk = []
    this.firstContact = null
    this.cleared = this.score[this.turn] === 4
    this.notice = ''
    this.control = null
    this.impact = this.t
    this.origin = [this.cue.x, this.cue.y]
    this.mood(this.turn, 'action', 0.4)
    this.sound('aim', 0.5)
    this.wait(0.2, () => {
      this.cue.vx = 920 * this.power * Math.cos(this.angle)
      this.cue.vy = 920 * this.power * Math.sin(this.angle)
      this.moving = true
      this.sound('fire', this.power)
    })
  }
  contact(a, b) {
    if (a === this.cue && this.firstContact === null) this.firstContact = b.type
  }
  bounds(b) {
    for (const [x, y] of L.pockets)
      if (len(x - b.x, y - b.y) < L.pocket) {
        b.out = true
        b.vx = b.vy = 0
        this.sunk.push(b.type)
        this.sound('drop')
        this.mood(this.turn, b.type === this.turn ? 'joy' : 'surprise')
        return
      }
    let v = 0
    if ([128, 360, 592].every((y) => Math.abs(b.y - y) > 20)) v += rail(b, 'x', 45, 355, 0.88)
    if (b.x > 65 && b.x < 335) v += rail(b, 'y', 128, 592, 0.88)
    if (b.x < 45 || b.x > 355 || b.y < 128 || b.y > 592) {
      v += rail(b, 'x', 45, 355, 0.78)
      v += rail(b, 'y', 128, 592, 0.78)
    }
    if (v) this.sound('wall', v / 500)
  }
  rest() {
    const p = this.turn,
      r = judge(p, this.cleared, this.firstContact, this.sunk)
    this.score = [0, 1].map((i) => this.items.filter((b) => b.type === i && b.out).length)
    if (r.foul) {
      this.fouls++
      this.sound('fail')
      this.mood(p, 'anger')
    }
    if (r.winner !== undefined) {
      this.celebrate(r.winner)
      this.wait(1, () =>
        this.finish(
          r.winner,
          (r.foul ? 'Schwarz mit Foul' : 'Schwarz versenkt') +
            ' · ' +
            this.shots +
            ' Stösse · ' +
            this.fouls +
            ' Fouls',
        ),
      )
      return
    }
    this.free = r.foul
    this.turn = r.next
    if (this.free) {
      this.cue.out = true
      this.notice = 'Foul · frei setzen'
    } else if (p !== this.turn) this.angle += Math.PI
  }
  draw(c) {
    const p = this.turn,
      a = this.cue
    local(c, p ? 400 : 0, p ? 720 : 0, p * Math.PI, () => {
      this.back(c, (d) => {
        backdrop(d, 'tables', 4)
        wood(d, 14, 98, 372, 502)
        box(d, 38, 121, 324, 478, 14, '#193a33', gold, 2)
        box(d, 45, 128, 310, 464, 6, grad(d, 45, 128, 355, 592, '#0b473c', '#238061', '#0d5545', '#0a3b38'))
        for (const [x, y] of L.pockets) disc(d, x, y, 21, '#070d15', '#694027', 5)
        for (const a of this.pegs) disc(d, a.x, a.y, 6, '#4c3122')
        for (let i = 1; i < 8; i++) for (let x of [29, 371]) if (i !== 4) disc(d, x, 128 + 58 * i, 3, cream)
      })
      const aiming = !this.moving && !this.free
      const side = this.cue.out ? 200 : clamp(a.x, 78, 320)
      this.person(c, 1 - p, side > 200 ? 310 : 90, 94, 0.5, 'idle', { angle: Math.PI })
      let stance = null
      if (aiming) {
        const u = Math.cos(this.angle),
          v = Math.sin(this.angle)
        let d = 0
        while (d < 565) {
          const x = a.x + d * u,
            y = a.y + d * v
          if (
            x < 55 ||
            x > 345 ||
            y < 138 ||
            y > 582 ||
            this.items.slice(1).some((b) => !b.out && len(x - b.x, y - b.y) < 24)
          )
            break
          d += 2
        }
        local(c, a.x, a.y, this.angle, () => {
          c.setLineDash([4, 6])
          line(c, [0, 0, d, 0], cream, 1.6)
          c.setLineDash([])
          disc(c, d, 0, 12, null, cream, 1)
          const off = 14 + this.power * 25 * (this.after ? clamp((this.until - this.t) * 5, 0, 1) : 1)
          const l = this.ids[p] === 3 ? 91 : 126
          const reach = off + l * 0.66
          stance = { x: a.x - u * reach, y: a.y - v * reach }
          line(c, [-off, 0, -off - l, 0], ink, 9)
          line(c, [-off, 0, -off - l, 0], gold, 6)
          line(c, [-off - l, 0, -off - l + 38, 0], '#904332', 6)
          paw(c, this.ids[p], -off - l * 0.66, 0, 9)
        })
      }
      const ex = stance?.x ?? a.x,
        ey = stance?.y ?? a.y
      const sideGap = Math.min(ex, 400 - ex),
        endGap = Math.min(ey - 110, 610 - ey)
      const x = sideGap < endGap ? (ex < 200 ? 21 : 379) : clamp(ex, 72, 328)
      const y = sideGap < endGap ? clamp(ey, 155, 565) : ey < 360 ? 99 : 583
      const s = 0.52
      const hands = stance ? [null, [(ex - x) / s, (ey - y) / s]] : null
      this.person(c, p, x, y, s, aiming ? 'ready' : 'focus', {
        hands,
        look: Math.sign(a.x - x),
        lean: aiming ? Math.sign(a.x - x) * 5 : 0,
        bust: true,
      })
      if (aiming && this.t % 6 < 0.7 && !this.after) {
        box(c, x - 17, y, 10, 10, 1, '#759ee1', cream, 1)
      }
      for (const b of this.items)
        if (!b.out) {
          ball(c, b.x, b.y, 12, [colors[0], cream, '#161a29', 'white'][b.type])
          local(c, b.x, b.y, b.a, () => {
            if (b.type === 1) box(c, -11, -5, 22, 10, 4, colors[1])
            if (b.type === 2) {
              disc(c, 0, 0, 7, cream)
              txt(c, 8, 0, 0, 12, ink)
            }
            if (b.type < 2) {
              disc(c, 0, 0, 4, cream)
              disc(c, 0, 0, 2, dark[b.type])
            }
          })
        }
      if (this.free)
        badge(c, a.out ? 'Weisse auf den Filz setzen' : 'PLATZ BESTÄTIGEN', 200, 631, 306, gold, 46, 21)
      else {
        for (const [x, s] of [
          [30, '−'],
          [235, '+'],
        ])
          badge(c, s, x, 630, 48, cream, 46, 27)
        box(c, 66, 614, 130, 33, 9, ink, cream)
        box(c, 70, 618, this.power * 122, 25, 5, colors[p])
        txt(c, Math.round(this.power * 100) + ' %', 131, 632, 18, cream, 105, 'Club', 3)
        badge(c, this.moving ? 'LÄUFT' : 'STOSS', 331, 630, 120, gold, 46, 22)
      }
    })
  }
}
