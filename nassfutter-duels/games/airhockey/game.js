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
  arrow,
  backdrop,
  tau,
} from '../../core/paint.js'
import { body, sweep, cap, collide, posts } from '../../core/physics.js'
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
    this.centre = body(200, 360, 13)
    this.guards = [...this.pegs, this.centre]
    this.nextRelease = this.first ? -1 : 1
    this.hits = 0
    this.serve(this.first)
  }
  serve(p) {
    this.bats = [548, 172].map((y) => body(200, y, 25, { tx: 200, ty: y, m: Infinity }))
    this.solids = [...this.bats, ...this.pegs]
    this.puck = body(200, 360, 13, { vx: p ? 53 : -53, vy: p ? -185 : 185 })
    this.go = this.t + 0.85
    this.glow = -1
    this.idle = this.release = 0
    this.flash = null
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
  hint() {
    if (this.after) return 'Tor!'
    if (this.t < this.go) return this.release ? 'Freigabe' : 'Anstoss'
    return this.meta.hint
  }
  // Auch im Countdown bleibt die Kelle auf der zugänglichen Seite der
  // Tangente. Die Hand kann am Hindernis entlanggleiten, ohne es zu kreuzen.
  steer(a, dt, live) {
    a.vx = (a.tx - a.x) / dt
    a.vy = (a.ty - a.y) / dt
    cap(a, 1260)
    for (const q of live ? this.pegs : this.guards) {
      const x = a.x - q.x,
        y = a.y - q.y,
        r = a.r + q.r
      if (Math.abs(x) > r + 11 || Math.abs(y) > r + 11) continue
      const d = len(x, y) || 1,
        nx = x / d,
        ny = y / d
      if (d < r) {
        a.x += nx * (r - d)
        a.y += ny * (r - d)
      }
      const speed = a.vx * nx + a.vy * ny + Math.max(0, d - r) / dt
      if (speed < 0) {
        a.vx -= speed * nx
        a.vy -= speed * ny
        // Kein gespeicherter Vorstoss beim Wegfall der Anstosssperre.
        if (q === this.centre) {
          a.tx = a.x + a.vx * dt
          a.ty = a.y + a.vy * dt
        }
      }
    }
    const speed = len(a.vx, a.vy)
    a.brake = Math.max((a.brake || 0) * Math.exp(-dt * 15), ((a.speed || 0) - speed) / 1260)
    a.speed = speed
  }
  impact(hit, remaining) {
    const b = this.puck,
      t = this.t - remaining,
      p = this.bats.indexOf(hit),
      blocked = hit.touch !== undefined && t - hit.touch < 0.035
    // Bei eingeklemmtem Puck die Kelle anhalten und die Normalkomponente
    // abbauen. Dieselbe Berührung erzeugt weder weitere Schläge noch Geräusche.
    if (blocked && p >= 0) hit.vx = hit.vy = 0
    const strength = collide(b, hit, blocked ? 0 : 0.96)
    cap(b, 945)
    if (p >= 0 && (b.vx - hit.vx) * (b.x - hit.x) + (b.vy - hit.vy) * (b.y - hit.y) < 0) hit.vx = hit.vy = 0
    if (strength < 0.001) return
    hit.touch = t
    if (blocked) return
    this.hits++
    const k = b.r / (b.r + hit.r),
      x = b.x + (hit.x - b.x) * k,
      y = b.y + (hit.y - b.y) * k,
      intensity = Math.min(1, strength / 760)
    if (p < 0) {
      this.bank(x, y, intensity, t)
      if (this.bumpers.includes(hit) && intensity > 0.58) this.react(Number(b.vy < 0), 'rebound')
    } else {
      const strike = this.contactFX(p, 'hockey', x, y, intensity, 'hit')
      strike.t = t
      this.flash = hit.strike = strike
      this.mood(p, 'action', 0.24)
    }
  }
  bank(x, y, intensity, t) {
    const p = Number(y < 360)
    this.flash = { x, y, p, t, intensity }
    this.sound('wall', intensity, p)
  }
  step(dt) {
    const b = this.puck,
      { edge, end, goal } = this.L,
      live = this.t >= this.go
    for (const a of this.bats) this.steer(a, dt, live)
    if (!live) {
      for (const a of this.bats) {
        a.x += a.vx * dt
        a.y += a.vy * dt
      }
      return
    }
    if (this.release) {
      b.vx = this.release * 155
      b.vy = this.release * 74
      this.release = 0
    }
    // Maximal 7,875 px pro Tick. Gerade Kanten, Torlinie, bewegte Kellen
    // und runde Hindernisse konkurrieren jeweils um den ersten Eintritt.
    let left = dt
    for (let i = 0; i < 10 && left > 1e-10; i++) {
      let soon = left,
        hit = null
      const side = b.vx < 0 ? -1 : 1,
        dir = b.vy < 0 ? -1 : 1,
        wallX = 200 + side * (200 - edge - b.r),
        wallY = 360 + dir * (360 - end - b.r),
        sideHit = b.vx ? Math.max(0, (wallX - b.x) / b.vx) : Infinity,
        endHit = b.vy ? Math.max(0, (wallY - b.y) / b.vy) : Infinity,
        across = b.vy ? Math.max(0, (wallY + dir * b.r * 2 - b.y) / b.vy) : Infinity
      if (sideHit <= soon) {
        soon = sideHit
        hit = 'x'
      }
      if (endHit <= soon && Math.abs(b.x + b.vx * endHit - 200) >= goal) {
        soon = endHit
        hit = 'y'
      }
      if (across < soon && Math.abs(b.x + b.vx * across - 200) < goal) {
        soon = across
        hit = 'goal'
      }
      for (const a of this.solids) {
        const dx = b.x - a.x,
          dy = b.y - a.y,
          r = a.r + b.r
        const distance2 = dx * dx + dy * dy
        if (distance2 > (r + 0.5) ** 2) a.touch = undefined
        const d = distance2 < r * r - 1e-7 ? 0 : sweep(b, a, soon)
        if (d <= soon) {
          soon = d
          hit = a
        }
      }
      for (const a of this.bats) {
        a.x += a.vx * soon
        a.y += a.vy * soon
      }
      b.x += b.vx * soon
      b.y += b.vy * soon
      left -= soon
      if (!hit) break
      if (hit === 'goal') {
        const p = Number(dir > 0)
        this.glow = p
        this.burst(b.x, b.y, colors[p])
        this.point(p, 5, () => this.serve(1 - p), this.hits + ' Kontakte')
        return
      }
      if (hit === 'x') {
        b.x = wallX
        this.bank(b.x + side * b.r, b.y, Math.min(1, Math.abs(b.vx) / 760), this.t - left)
        b.vx *= -0.99
      } else if (hit === 'y') {
        b.y = wallY
        this.bank(b.x, b.y + dir * b.r, Math.min(1, Math.abs(b.vy) / 760), this.t - left)
        b.vy *= -0.99
      } else this.impact(hit, left)
    }
    const speed = len(b.vx, b.vy)
    if (speed > 1e-7) {
      this.idle = 0
      const k = (speed < 100 ? 115 / speed : 1) * 0.99985
      b.vx *= k
      b.vy *= k
      return
    }
    b.vx = b.vy = 0
    this.idle += dt
    // Erst eine ankommende Kelle abwarten. Danach aus der Mitte auf die
    // Seitenbande freigeben. Richtung und Startplatz wechseln spiegelbildlich.
    if (this.idle >= 0.18) {
      this.idle = 0
      this.release = this.nextRelease
      this.nextRelease *= -1
      b.x = 200
      b.y = 360
      this.go = this.t + 0.65
      for (const a of this.bats) this.steer(a, dt, false)
      this.sound('tick', 0.7)
    }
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
      local(c, p ? 372 : 28, p ? 94 : 626, p * Math.PI, () => {
        box(c, -20, -22, 40, 44, 6, '#081326cc', gold, 1.5)
        txt(c, this.score[p], 0, 1, 32, colors[p])
        line(c, [-18, 0, 18, 0], '#000a', 1.5)
      })
    }
    for (const [p, a] of this.bats.entries()) {
      const dir = p ? -1 : 1,
        u = 0.63
      const reach = clamp((dir * (360 - a.y) + 188) / 162, 0, 1),
        brake = this.reduced ? 0 : a.brake || 0,
        age = a.strike ? this.t - a.strike.t : 1,
        give = this.reduced || age > 0.24 ? 0 : a.strike.intensity * Math.sin(age * 22) * Math.exp(-age * 9),
        x = clamp(a.x - dir * 45, p ? 48 : 81, p ? 319 : 352),
        y = 360 + dir * (260 - reach * 10 + brake * 4),
        handX = 27 + 8 * reach - 4 * give,
        handY = -13 - 13 * reach + 11 * give + 4 * brake,
        gripX = x + dir * handX,
        gripY = y + dir * handY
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
        lean: reach * 5 + (this.reduced ? 0 : dir * a.vx * 0.003),
        duck: -6 * reach + 8 * give + 6 * brake,
        hands: [null, [handX / u, handY / u]],
      })
      disc(c, a.x, a.y, 25, dark[p], ink, 2)
      disc(c, a.x, a.y - 2, 21, colors[p], cream)
      ball(c, a.x, a.y - 3, 14, dark[p])
      disc(c, a.x, a.y - 3, 8, colors[p], cream, 1)
      if (this.glow === p) box(c, 135, p ? 570 : 132, 130, 15, 5, cream, colors[p], 4)
    }
    ball(c, b.x, b.y, 13, '#101626')
    disc(c, b.x, b.y, 8, null, gold, 2)
    if (this.flash && this.t - this.flash.t < 0.15) {
      const { x, y, t, intensity } = this.flash
      const u = this.reduced ? 0.5 : (this.t - t) / 0.15
      disc(c, x, y, 2 + u * (5 + 12 * intensity), null, cream, 1 + (1 - u) * 4 * intensity)
      disc(c, b.x, b.y, 8, null, cream, 1 + (1 - u) * 3 * intensity)
    }
    if (this.t < this.go) {
      for (let p = 0; p < 2; p++) {
        const a = this.bats[p],
          y = p ? 304 : 416
        const covered = Math.abs(a.y - y) < 45 && Math.abs(a.x - 200) < 86
        const x = covered ? (a.x < 200 ? 312 : 88) : 200
        local(c, x, y, p * Math.PI, () => badge(c, this.release ? 'FREIGABE' : 'ANSTOSS', 0, 0, 110))
      }
      if (this.release) arrow(c, b.x, b.y, 49 * this.release, 49 * (74 / 155) * this.release, gold)
    }
  }
}
