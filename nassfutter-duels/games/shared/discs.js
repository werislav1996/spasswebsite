import { Duel } from '../../core/duel.js'
import { clamp, len } from '../../core/paint.js'
import { collide, roll, still, sweep } from '../../core/physics.js'

// Ein wiederverwendeter Treffer pro Tisch. Die Billardvorschau fragt dieselben Formen ab.
class Crossing {
  reset(limit) {
    this.time = limit
    this.a = null
    this.other = null
    this.kind = ''
    return this
  }
  circle(a, b, e, kind) {
    const x = a.x - b.x,
      y = a.y - b.y,
      r = a.r + b.r
    // Ferne Paare und unbewegte Hindernisse benötigen keine quadratische Lösung.
    if (
      Math.abs(x) > r + Math.abs(a.vx - b.vx) * this.time ||
      Math.abs(y) > r + Math.abs(a.vy - b.vy) * this.time
    )
      return
    const t = x * x + y * y < r * r - 1e-6 ? 0 : sweep(a, b, this.time)
    if (t > this.time || (this.a && t >= this.time)) return
    this.a = a
    this.other = b
    this.time = t
    this.kind = kind
    this.e = e
  }
  // Einheitsnormale ins Feld. Abschnitte werden am Eintritt, nicht am Schrittende geprüft.
  plane(a, nx, ny, edge, lo = -Infinity, hi = Infinity, kind = 'wall', e = 0.88) {
    const d = nx * a.x + ny * a.y - edge,
      speed = nx * a.vx + ny * a.vy
    if (speed >= -1e-9 && d >= -1e-8) return
    const t = d <= 0 ? 0 : -d / speed
    if (t > this.time || (this.a && t >= this.time)) return
    const along = ny ? a.x + t * a.vx : a.y + t * a.vy
    if (along < lo || along > hi) return
    this.a = a
    this.other = null
    this.time = t
    this.kind = kind
    this.nx = nx
    this.ny = ny
    this.depth = Math.max(0, -d)
    this.e = e
  }
}

export class Discs extends Duel {
  crossing = new Crossing()
  falls = []
  scan(a, h, first) {
    this.boundaries(a, h)
    for (const peg of this.pegs) h.circle(a, peg, 0.85, 'peg')
    for (let j = first; j < this.items.length; j++) {
      const b = this.items[j]
      if (!b.out) h.circle(a, b, this.elastic, 'pair')
    }
  }
  // Auch für direkt auf der Linie oder knapp dahinter eingesetzte Steine.
  bounds(a) {
    if (a.out || this.after) return
    const h = this.crossing.reset(0)
    this.boundaries(a, h)
    if (h.a) this.resolve(h)
  }
  remove(a, tx, ty) {
    a.out = true
    a.vx = a.vy = a.spin = 0
    this.contactFX(this.turn, 'drop', a.x, a.y, 0.82, 'drop')
    if (!this.reduced) this.falls.push({ ...a, tx, ty, t: this.t })
    this.lastDrop = this.t
  }
  animate() {
    while (this.falls.length && this.t - this.falls[0].t + 1e-10 >= 0.25) this.falls.shift()
  }
  resolve(h) {
    const { a, other, kind, nx, ny } = h
    if (kind === 'drop' || kind === 'goal') return this.exit(a, other)
    const vx = a.vx,
      vy = a.vy
    let speed, x, y
    if (other) {
      speed = collide(a, other, h.e)
      if (!speed) return
      x = a.x + ((other.x - a.x) * a.r) / (a.r + other.r)
      y = a.y + ((other.y - a.y) * a.r) / (a.r + other.r)
    } else {
      a.x += nx * h.depth
      a.y += ny * h.depth
      speed = -(vx * nx + vy * ny)
      if (speed <= 0) return
      a.vx += (1 + h.e) * speed * nx
      a.vy += (1 + h.e) * speed * ny
      if (a.flat)
        a.spin = clamp(a.spin + clamp((vy * nx - vx * ny) * 0.008, -speed * 0.01, speed * 0.01), -6, 6)
      x = a.x - nx * a.r
      y = a.y - ny * a.r
    }
    if (kind === 'pair') this.contact?.(a, other, speed)
    if (speed < 6) return
    const pair = kind === 'pair'
    const intensity = Math.min(1, speed / (pair ? 370 : 460))
    this.bank = this.contactFX(this.turn, kind, x, y, intensity, pair ? 'hit' : 'wall')
    if (!pair) this.rebound?.(a, this.bank, vx, vy)
  }
  step(dt) {
    if (!this.moving) return
    if (this.t >= (this.rollSound ?? 0)) {
      this.rollSound = this.t + 0.34
      let speed = 0
      for (const a of this.items) if (!a.out) speed = Math.max(speed, len(a.vx, a.vy))
      if (speed > 8) this.sound('roll', Math.min(1, speed / 600))
    }
    // Bei 920 Einheiten/s nur 1,92 Einheiten je Teilschritt (kleinster Ballradius 12).
    // Vier Reibungsschritte bleiben erhalten. Dazwischen den frühesten Kontakt aller Körper lösen.
    for (let s = 0; s < 4; s++) {
      let left = dt / 4
      for (let n = 0; n < 16 && left > 1e-10; n++) {
        const h = this.crossing.reset(left)
        for (let i = 0; i < this.items.length; i++) {
          const a = this.items[i]
          if (!a.out) this.scan(a, h, i + 1)
        }
        if (h.time > 0) {
          for (const b of this.items) if (!b.out && (b.vx || b.vy || b.spin)) roll(b, h.time, this.drag)
          left -= h.time
        }
        if (!h.a) break
        this.resolve(h)
        if (this.after) return
      }
    }
    if (still(this.items)) {
      this.moving = false
      for (const a of this.items) a.spin = 0
      // Die Tischdrehung wartet auf den Abgang, auch im Modus für reduzierte Bewegung.
      const remaining = (this.lastDrop ?? -1) + 0.25 - this.t
      if (remaining > 1e-10) this.wait(remaining, () => this.rest())
      else this.rest()
    }
  }
}
