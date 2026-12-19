import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  gold,
  colors,
  box,
  disc,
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
// Erster Schnitt mit einem endlichen Kantenstück. Beide Wurzeln prüfen, auch am Scheitel.
export function crossing(d, v, a, dt, u = 0, du = 0, au = 0, lo = -Infinity, hi = Infinity) {
  const valid = (t) => {
    if (!(t >= -1e-10 && t <= dt + 1e-10)) return Infinity
    const other = u + t * (du + 0.5 * au * t)
    return other >= lo - 1e-8 && other <= hi + 1e-8 ? clamp(t, 0, dt) : Infinity
  }
  if (a === 0) return v ? valid(-d / v) : d === 0 ? valid(0) : Infinity
  const discriminant = v * v - 2 * a * d
  if (discriminant < 0) return Infinity
  // Stabile Form für beinahe lineare Bahnen bei schwachem Wind.
  const q = -v - (v < 0 ? -1 : 1) * Math.sqrt(discriminant)
  return q === 0 ? valid(0) : Math.min(valid(q / a), valid((2 * d) / q))
}

export function rectangle(b, wind, dt, x, y, w, h) {
  if (b.x >= x && b.x <= x + w && b.y >= y && b.y <= y + h) return 0
  if (!dt) return Infinity
  const dx = (Math.abs(b.vx) + Math.abs(wind) * dt) * dt,
    dy = (Math.abs(b.vy) + gravity * dt) * dt
  if (b.x < x - dx || b.x > x + w + dx || b.y < y - dy || b.y > y + h + dy) return Infinity
  return Math.min(
    crossing(b.x - x, b.vx, wind, dt, b.y, b.vy, gravity, y, y + h),
    crossing(b.x - x - w, b.vx, wind, dt, b.y, b.vy, gravity, y, y + h),
    crossing(b.y - y, b.vy, gravity, dt, b.x, b.vx, wind, x, x + w),
    crossing(b.y - y - h, b.vy, gravity, dt, b.x, b.vx, wind, x, x + w),
  )
}

export class Flight extends Duel {
  init() {
    this.shots = 0
    this.launched = -Infinity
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
      if (this.held) {
        this.aims[this.turn] = this.previousAim
        this.strength = 0
      }
      this.held = null
      return
    }
    if (this.flight || this.after || this.turn !== p || this.paused || this.done || this.destroyed) return
    if (p) {
      x = this.w - x
      y = this.h - y
    }
    if (k === 'down') {
      this.previousAim = this.aim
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
    const angle = dist > 5 ? clamp(Math.atan2(dy, dx), 0.03, 1.47) : this.previousAim[0]
    this.aims[p] = [angle, 195 + this.strength * 525]
    if (k === 'up') {
      this.held = null
      if (dist < 14 || dx < 0) {
        this.aims[p] = this.previousAim
        return
      }
      this.flight = this.projectile()
      this.trail = []
      this.shots++
      this.launched = this.t
      this.mood(p, 'action', 0.32)
      const power = 0.45 + 0.55 * this.strength
      this.release = this.contactFX(p, this.meta.id, this.flight.x, this.flight.y, power, 'fire')
      this.sound('slide', 0.45 * power)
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
    // Maximal 2.5 Einheiten je Teilstück, auch beim Abstieg einer hohen Flugbahn.
    const n = Math.max(3, Math.ceil(((len(b.vx, b.vy) + (gravity + Math.abs(this.wind)) * dt) * dt) / 2.5)),
      h = dt / n
    for (let i = 0; i < n; i++) {
      const hit = this.firstImpact(b, h)
      advance(b, hit?.time ?? h, this.wind)
      if (hit) {
        this.impact(b, hit, this.t - dt + i * h + hit.time)
        this.flight = null
        return
      }
    }
    if (!this.trail.length || len(b.x - this.trail.at(-1).x, b.y - this.trail.at(-1).y) > 12)
      this.trail.push({ x: b.x, y: b.y })
  }
  recordImpact(b, kind, time, sound) {
    const { x, y, vx = 0, vy = 0 } = b
    this.mark = [x, y]
    this.hitTime = time
    const intensity = clamp(len(vx, vy) / 720, 0.38, 1)
    this.hit = { p: this.turn, x, y, t: time, kind, intensity, angle: Math.atan2(vy, vx) }
    this.sound(sound, intensity, this.turn)
  }
  next() {
    this.launched = -Infinity
    this.hit = this.release = null
    this.turn = 1 - this.turn
    this.trail = []
    this.mark = null
    this.moods = [null, null]
    if (this.shots % 2 === 0) this.newPair()
  }
  sub() {
    if (!this.archer) return 'Struktur'
    const round = Math.floor((this.shots - Number(!!(this.flight || this.mark))) / 2)
    return round >= 5 ? 'Stechen' : 'Pfeil ' + (round + 1) + '/5'
  }
  hint(p) {
    if (this.after) return 'Auswertung'
    if (this.flight && this.w === 720 && p === this.turn) return 'Im Flug · ' + this.windLabel()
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
  windLabel() {
    const wind = this.wind * (this.turn && !this.archer ? -1 : 1)
    return 'Wind ' + (wind === 0 ? '–' : wind > 0 ? '→ ' + wind : '← ' + -wind)
  }
  pointX(x) {
    return !this.archer && this.turn ? 720 - x : x
  }
  draw(c) {
    const p = this.turn,
      wide = this.w === 720
    local(c, p ? this.w : 0, p ? this.h : 0, p * Math.PI, () => {
      const scale = this.w / 720,
        off = wide ? 4 : 204
      // Beim Einschlag über dem sichtbaren Feld die Kamera bis zum Zugwechsel halten.
      const top = wide ? 70 : 28,
        y = this.flight?.y ?? this.hit?.y ?? 360,
        z = y < top ? (360 - top) / (360 - y) : 1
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
        if (this.archer) this.arrowArt(c, b.x, b.y, Math.atan2(b.vy, b.vx), undefined, 1 / Math.max(0.62, z))
        else ball(c, this.pointX(b.x), b.y, 7 / Math.max(0.62, z), ink)
      } else if (!this.after) {
        const b = this.projectile()
        for (let i = 0; i < 10; i++) {
          if (this.firstImpact(b, 0.027)) break
          advance(b, 0.027, this.wind)
          disc(c, this.pointX(b.x), b.y, 3.6, cream, ink, 1)
        }
      }
      // Partikel, Schaft und Wasserringe bleiben im selben Welt- und Kameraraum.
      if (this.hit) this.impactArt(c, this.hit, this.t - this.hitTime)
      c.restore()
      // Auf hohen Bahnen liegen die Werte im breiten Layout während des Flugs im HUD.
      if (!wide || (!this.flight && !this.mark))
        badge(c, this.windLabel().toUpperCase(), wide ? 355 : 200, wide ? 86 : 172, 125, cream, 34, 18)
      if (!wide) {
        badge(c, this.meta.levels[this.level], 200, 111, 245, gold, 44, 24)
        box(c, 16, 428, 368, 211, 20, '#091b30e6', '#a77d4e', 2)
        this.panel(c, p)
        badge(c, this.reading(), 249, 472, 180, colors[p], 42, 23)
        const dir = this.archer ? -1 : 1
        if (this.flight || this.mark) {
          const seconds = (this.hitTime && this.mark ? this.hitTime : this.t) - this.launched
          if (Number.isFinite(seconds))
            badge(c, 'Flugzeit ' + seconds.toFixed(2) + ' s', 249, 552, 154, cream)
        } else {
          if (!this.held) arrow(c, 240 - dir * 48, 550 + dir * 25, dir * 96, -dir * 50, colors[p])
          txt(c, this.archer ? 'Sehne zurückziehen' : 'Nach rechts oben ziehen', 244, 609, 19, cream, 212)
        }
      } else if (!this.flight && !this.mark) badge(c, this.reading(), 600, 86, 155, colors[p])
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
