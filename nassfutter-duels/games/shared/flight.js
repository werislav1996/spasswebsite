import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  gold,
  colors,
  box,
  disc,
  path,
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

export const gravity = 430
export function advance(b, dt, wind) {
  b.x += b.vx * dt + (wind * dt * dt) / 2
  b.y += b.vy * dt + (gravity * dt * dt) / 2
  b.vx += wind * dt
  b.vy += gravity * dt
}
export class Flight extends Duel {
  init() {
    this.shots = 0
    // Im Hochformat braucht die zweite Figur auf der Zielfläche ihren eigenen Posenwechsel.
    this.panelTracks = [{}, {}]
    this.aims = [
      [0.55, 510],
      [0.55, 510],
    ]
    this.trail = []
    this.wind = 0
    this.setup()
    this.newPair()
  }
  newPair() {
    this.wind = this.archer && this.level !== 2 ? 0 : Math.round(Math.random() * 54 - 27)
  }
  get aim() {
    return this.aims[this.turn]
  }
  input(k, p, x, y) {
    if (k === 'cancel') {
      this.held = null
      return
    }
    if (this.flight || this.after) return
    if (p) {
      x = this.w - x
      y = this.h - y
    }
    if (k === 'down') {
      this.held = [x, y]
      this.strength = 0
      this.sound('aim')
      this.mood(p, 'ready', 0.25)
    }
    if (!this.held) return
    const sign = this.archer ? -1 : 1,
      dx = sign * (x - this.held[0]),
      dy = sign * (this.held[1] - y)
    const dist = len(dx, dy)
    this.strength = clamp(dist / 155, 0, 1)
    if (dist > 5) this.aims[p] = [clamp(Math.atan2(dy, dx), 0.03, 1.47), 195 + this.strength * 525]
    if (k === 'up') {
      this.held = null
      if (dist < 14 || dx < 0) return
      this.flight = this.projectile()
      this.trail = []
      this.shots++
      this.launched = this.t
      this.mood(p, 'action', 0.32)
      this.sound('fire')
      this.sound('slide', 0.45)
    }
  }
  projectile() {
    const [x, y] = this.source(),
      [a, v] = this.aim,
      d = this.archer ? 1 : this.turn ? -1 : 1
    return { x, y, vx: d * v * Math.cos(a), vy: -v * Math.sin(a) }
  }
  step(dt) {
    if (!this.flight) return
    const b = this.flight
    for (let n = 0; n < 3; n++) {
      advance(b, dt / 3, this.wind)
      if (this.impact(b)) {
        this.flight = null
        return
      }
    }
    if (!this.trail.length || len(b.x - this.trail.at(-1).x, b.y - this.trail.at(-1).y) > 12)
      this.trail.push({ x: b.x, y: b.y })
  }
  next() {
    this.turn = 1 - this.turn
    this.trail = []
    this.mark = null
    this.moods = [null, null]
    if (this.shots % 2 === 0) this.newPair()
  }
  sub(p) {
    return this.archer
      ? this.shots >= 10
        ? 'Stechen'
        : 'Pfeil ' + Math.min(5, 1 + Math.floor(this.shots / 2)) + '/5'
      : 'Struktur'
  }
  hint(p) {
    return this.turn !== p
      ? 'Warten'
      : this.flight
        ? 'Im Flug'
        : this.held
          ? this.reading()
          : this.archer
            ? 'Links unten ziehen'
            : 'Rechts hoch ziehen'
  }
  reading() {
    return Math.round((this.aim[0] * 180) / Math.PI) + '° · ' + Math.round((this.aim[1] - 195) / 5.25) + ' %'
  }
  pointX(x) {
    return !this.archer && this.turn ? 720 - x : x
  }
  draw(c) {
    const p = this.turn,
      wide = this.w === 720
    local(c, p ? this.w : 0, p ? this.h : 0, p * Math.PI, () => {
      const scale = this.w / 720,
        off = wide ? 18 : 204
      const sky = this.flight ? Math.min(0, this.flight.y - 64) : 0
      const z = 360 / (360 - sky)
      this.back(c, (d) => {
        backdrop(d, 'land', this.level + (this.archer ? 3 : 0), this.w, this.h)
        if (!wide) box(d, 0, 0, 400, 720, 0, '#071524a6')
      })
      c.save()
      c.translate(0, off)
      c.scale(scale, scale)
      c.beginPath()
      c.rect(0, 0, 720, 360)
      c.clip()
      backdrop(c, 'land', this.level + (this.archer ? 3 : 0), 720, 360)
      c.translate(360, 360)
      c.scale(z, z)
      c.translate(-360, -360)
      this.scene(c)
      for (const q of this.trail) disc(c, this.pointX(q.x), q.y, 2.4, '#fff6cabb', ink, 0.75)
      if (this.flight) {
        const b = this.flight
        local(c, this.pointX(b.x), b.y, Math.atan2(b.vy, Math.abs(b.vx)), () => {
          if (this.archer) {
            line(c, [-40, 0, 0, 0], ink, 4)
            line(c, [-39, 0, 0, 0], gold, 2)
            path(c, [2, 0, -9, -4, -9, 4], ink)
            line(c, [-37, -4, -32, 0, -37, 4], colors[p], 4)
          } else ball(c, 0, 0, 7, ink)
        })
      } else if (!this.after) {
        const b = this.projectile()
        for (let i = 0; i < 10; i++) {
          advance(b, 0.027, this.wind)
          disc(c, this.pointX(b.x), b.y, 3.6, cream, ink, 1)
        }
      }
      if (this.mark) {
        const [x, y] = this.mark
        for (let i = 0; i < 3; i++)
          disc(
            c,
            this.pointX(x),
            y,
            6 + i * 5 + (this.t - this.hitTime) * 18,
            null,
            i === 1 ? '#fff' : '#ffaf36',
            2,
          )
      }
      c.restore()
      const wind = this.wind * (p && !this.archer ? -1 : 1)
      const wx = wide ? 360 : 200,
        wy = wide ? 86 : 172
      badge(
        c,
        'WIND  ' + (wind === 0 ? '–' : wind > 0 ? '→ ' + wind : '← ' + -wind),
        wx,
        wy,
        125,
        cream,
        34,
        18,
      )
      if (!wide) {
        badge(c, this.meta.levels[this.level], 200, 111, 245, gold, 44, 24)
        box(c, 16, 428, 368, 211, 20, '#091b30e6', '#a77d4e', 2)
        this.person(c, p, 84, 545, 1.16, this.held ? 'focus' : 'ready', {
          stance: 4,
          track: this.panelTracks[p],
        })
        badge(c, this.reading(), 249, 472, 180, colors[p], 42, 23)
        const dir = this.archer ? -1 : 1
        if (!this.held) arrow(c, 240 - dir * 48, 550 + dir * 25, dir * 96, -dir * 50, colors[p])
        txt(c, this.archer ? 'Sehne zurückziehen' : 'Nach rechts oben ziehen', 244, 609, 19, cream, 212)
      } else badge(c, this.reading(), 360, 313, 155, colors[p])
      if (this.held) {
        const sign = this.archer ? -1 : 1,
          [a] = this.aim,
          k = 155 * this.strength
        arrow(c, ...this.held, k * sign * Math.cos(a), -k * sign * Math.sin(a), gold)
      }
      if (this.mark) this.feedback(c, wide)
    })
  }
}
