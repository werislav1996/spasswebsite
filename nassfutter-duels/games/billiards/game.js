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
import { smooth } from '../../characters/motion.js'
import { Discs } from '../shared/discs.js'
import { body } from '../../core/physics.js'
import L from './levels.js'
const identity = [1, 0, 0, 0, 1, 0, 0, 0, 1]
const shades = [colors[0], colors[1], '#161a29', 'white']

// Die weissen Kappen der gestreiften Kugel sind Projektionen zweier Breitenkreise.
// Hinter der Silhouette verschwindet der abgewandte Teil des Kreises.
function cap(c, z) {
  const k = 0.44,
    r = Math.sqrt(1 - k * k),
    a = Math.sqrt(Math.max(0, 1 - z * z))
  if (a < k && z < 0) return
  c.beginPath()
  if (a <= k) c.ellipse(0, k * a, r, r * Math.abs(z), 0, 0, 2 * Math.PI)
  else {
    const end = Math.asin(k / a),
      t = Math.asin(clamp((k * z) / (r * a), -1, 1))
    c.arc(0, 0, 1, Math.PI - end, end, true)
    if (Math.abs(z) < 1e-6) c.lineTo(-r, k)
    else if (z > 0) c.ellipse(0, k * a, r, r * z, 0, t, -Math.PI - t, true)
    else c.ellipse(0, k * a, r, -r * z, 0, -t, Math.PI + t)
  }
  c.fillStyle = cream
  c.fill()
}

function drawBall(c, b) {
  ball(c, b.x, b.y, b.r, shades[b.type])
  const m = b.axes || identity
  if (b.type === 3 && !b.axes) return
  local(c, b.x, b.y, 0, () => {
    disc(c, 0, 0, b.r - 0.6)
    c.clip()
    if (b.type === 1) {
      local(
        c,
        0,
        0,
        Math.atan2(-m[3], m[4]),
        () => {
          cap(c, m[5])
          c.rotate(Math.PI)
          cap(c, -m[5])
        },
        b.r,
      )
    }
    const side = m[8] < 0 ? -1 : 1
    const angle = Math.atan2(m[7], m[6])
    c.translate(side * m[6] * b.r, side * m[7] * b.r)
    c.rotate(angle)
    c.scale(Math.max(0.08, Math.abs(m[8])), 1)
    c.rotate(Math.atan2(m[1], m[0]) - angle)
    if (b.type === 2) {
      disc(c, 0, 0, 7, cream)
      txt(c, 8, 0, 0, 12, ink)
    } else if (b.type === 3) disc(c, 0, 0, 1.6, '#789ba7')
    else {
      disc(c, 0, 0, 4, cream)
      disc(c, 0, 0, 2, dark[b.type])
    }
  })
}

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
    // Der Kugelmittelpunkt muss den Taschenradius erreichen.
    this.holes = L.pockets.map(([x, y]) => body(x, y, L.pocket - L.r, { m: Infinity }))
    this.probe = body(0, 0, L.r)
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
      this.pegs.every((a) => len(a.x - x, a.y - y) >= a.r + L.r) &&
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
          (this.after
            ? 'Stoss läuft'
            : this.moving
              ? 'Kugeln rollen'
              : this.free
                ? 'Weisse platzieren'
                : this.score[p] === 4
                  ? 'Auf Schwarz'
                  : 'Ziel antippen')
  }
  input(k, p, x, y) {
    if (this.moving || this.after || this.turn !== p || this.done) return
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    if (k === 'cancel' || k === 'up') {
      const action = this.control
      this.control = null
      if (k === 'up' && y >= 604 && y < 661) {
        if (action === 'shoot' && x >= 265) this.shoot()
        if (action === 'confirm' && !this.cue.out && this.valid(this.cue.x, this.cue.y)) {
          this.free = false
          this.notice = ''
        }
      }
      return
    }
    if (k === 'down') {
      if (y >= 604 && y < 661) {
        if (this.free) {
          this.control = 'confirm'
          return
        }
        if (x < 56 || (x >= 206 && x < 265)) {
          this.angle += ((x < 56 ? -1 : 1) * Math.PI) / 540
          this.sound('aim', 0.3)
          return
        }
        if (x >= 265) {
          this.control = 'shoot'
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
    if (this.moving || this.after || this.free || this.done) return
    this.shots++
    this.sunk = []
    this.firstContact = null
    this.cleared = this.score[this.turn] === 4
    this.notice = ''
    this.control = null
    this.impact = this.t
    this.origin = [this.cue.x, this.cue.y]
    this.mood(this.turn, 'ready', 0.2)
    this.sound('aim', 0.5)
    this.wait(0.2, () => {
      this.cue.vx = 920 * this.power * Math.cos(this.angle)
      this.cue.vy = 920 * this.power * Math.sin(this.angle)
      this.moving = true
      this.contactFX(this.turn, 'cue', ...this.origin, this.power, 'fire')
      this.mood(this.turn, 'action', 0.28)
    })
  }
  contact(a, b) {
    if (a === this.cue && this.firstContact === null) this.firstContact = b.type
  }
  boundaries(b, h) {
    for (const hole of this.holes) h.circle(b, hole, 0, 'drop')
    const { left, right, top, bottom, pocket } = L
    const middle = (top + bottom) / 2
    for (let s = -1; s <= 1; s += 2) {
      const x = (s > 0 ? left : -right) + b.r
      const y = (s > 0 ? top : -bottom) + b.r
      h.plane(b, s, 0, x, top + pocket, middle - pocket)
      h.plane(b, s, 0, x, middle + pocket, bottom - pocket)
      h.plane(b, 0, s, y, left + pocket, right - pocket)
    }
  }
  exit(b, hole) {
    this.remove(b, hole.x, hole.y)
    this.sunk.push(b.type)
    if (b === this.cue) this.react(this.turn, 'fumble')
    else this.mood(this.turn, b.type === this.turn ? 'joy' : 'surprise')
  }
  aimHit() {
    const probe = this.probe
    probe.x = this.cue.x
    probe.y = this.cue.y
    probe.vx = Math.cos(this.angle)
    probe.vy = Math.sin(this.angle)
    const h = this.crossing.reset(580)
    this.scan(probe, h, 1)
    return {
      kind: h.kind,
      other: h.other,
      distance: h.time,
      x: probe.x + h.time * probe.vx,
      y: probe.y + h.time * probe.vy,
    }
  }
  cuePose() {
    const shot = this.origin,
      age = this.t - this.impact
    if (this.free || (shot && age >= 0.55) || (!shot && (this.moving || this.after))) return null
    const x = shot ? shot[0] : this.cue.x,
      y = shot ? shot[1] : this.cue.y
    const u = Math.cos(this.angle),
      v = Math.sin(this.angle)
    const r = this.cue.r
    // Die Spitze berührt bei 0,2 s den Rand der Weissen. Der Durchstoss bleibt am Ursprung.
    let off = r + 3
    if (shot) {
      const back = this.reduced ? 0 : 7 + 21 * this.power
      const progress = smooth(0.11, 0.2, age)
      off = r + (3 + back * smooth(0, 0.11, age)) * (1 - progress)
      if (!this.reduced) off += 37 * smooth(0.29, 0.54, age) - (4 + 8 * this.power) * smooth(0.2, 0.28, age)
    }
    // Nahe einer Bande den Schaft optisch anheben, damit beide Griffe im Bild bleiben.
    const spaceX = u > 0 ? (x - 8) / u : u < 0 ? (x - 392) / u : Infinity
    const spaceY = v > 0 ? (y - 72) / v : v < 0 ? (y - 600) / v : Infinity
    const foreshortening = clamp((Math.min(spaceX, spaceY) - r) / 118, 0.1, 1)
    const length = (this.ids[this.turn] === 3 ? 91 : 126) * foreshortening
    const bridge = r + 35 * foreshortening
    off = r + (off - r) * foreshortening
    const fade = shot ? 1 - smooth(0.41, 0.55, age) : 1
    return { x, y, u, v, off, length, bridge, fade }
  }
  rest() {
    this.origin = null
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
          (r.foul ? 'Schwarz mit Foul' : !this.cleared ? 'Schwarz zu früh' : 'Schwarz versenkt') +
            ' · ' +
            this.shots +
            (this.shots === 1 ? ' Stoss · ' : ' Stösse · ') +
            this.fouls +
            (this.fouls === 1 ? ' Foul' : ' Fouls'),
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
  player(c, p, pose) {
    const a = this.cue
    if (!pose) {
      const x = (this.origin?.[0] ?? a.x) < 200 ? 72 : 328
      this.person(c, p, x, 579, 0.54, 'focus', { look: clamp((a.x - x) / 110, -1, 1), bust: true })
      return
    }
    const { x, y, u, v, off, length, bridge, fade } = pose
    const aiming = !this.origin
    if (aiming) {
      const hit = this.aimHit()
      c.setLineDash([4, 6])
      line(c, [x, y, hit.x, hit.y], cream, 1.6)
      c.setLineDash([])
      disc(c, hit.x, hit.y, L.r, null, cream, 1.3)
    }
    // Beide Hände greifen denselben Schaft. An der Stütze gleitet er beim Stoss durch.
    const grip = off + 0.68 * length
    const bx = x - u * bridge,
      by = y - v * bridge
    const gx = x - u * grip,
      gy = y - v * grip
    const side = (200 - gx) * v - (360 - gy) * u > 0 ? 1 : -1
    const cx = clamp((bx + gx) / 2 + side * v * 40, 27, 373) * fade + (x < 200 ? 72 : 328) * (1 - fade)
    const cy = clamp((by + gy) / 2 - side * u * 40, 99, 581) * fade + 579 * (1 - fade)
    const s = 0.62
    const support = [(bx - cx) / s, (by - cy) / s],
      palm = [(gx - cx) / s, (gy - cy) / s]
    local(c, x, y, this.angle, () => {
      c.globalAlpha *= fade
      c.lineCap = 'butt'
      line(c, [-off, 0, -off - length, 0], ink, 9)
      line(c, [-off, 0, -off - length, 0], gold, 6)
      line(c, [-off - length, 0, -off - length * 0.66, 0], '#904332', 6)
      line(c, [-off - 4, 0, -off, 0], '#9dd7ed', 6)
    })
    this.person(c, p, cx, cy, s, aiming ? 'ready' : 'focus', {
      hands: bx < gx ? [support, palm] : [palm, support],
      gripWeight: fade * fade,
      look: clamp((x - cx) / 46, -1, 1),
      lean: (x - cx) * 0.06,
      bust: true,
    })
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
      const side = a.out || a.x <= 200 ? 90 : 310
      this.person(c, 1 - p, side, 94, 0.5, 'focus', {
        angle: Math.PI,
        look: clamp((side - a.x) / 105, -1, 1),
      })
      this.player(c, p, this.cuePose())
      for (const q of this.falls) {
        const u = clamp((this.t - q.t) / 0.25, 0, 1)
        c.save()
        disc(c, q.tx, q.ty, 20.5)
        c.clip()
        c.globalAlpha *= 1 - u * u
        local(
          c,
          q.tx + (q.x - q.tx) * (1 - u),
          q.ty + (q.y - q.ty) * (1 - u) + u * u * 8,
          0,
          () => {
            c.translate(-q.x, -q.y)
            drawBall(c, q)
          },
          1 - u * 0.63,
        )
        c.restore()
      }
      for (const b of this.items) if (!b.out) drawBall(c, b)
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
        badge(c, this.moving || this.after ? 'LÄUFT' : 'STOSS', 331, 630, 120, gold, 46, 22)
      }
    })
  }
}
