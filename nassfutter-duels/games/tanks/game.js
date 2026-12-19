import {
  ink,
  cream,
  gold,
  colors,
  dark,
  box,
  disc,
  oval,
  grad,
  path,
  line,
  local,
  txt,
  clamp,
  len,
  wood,
  badge,
} from '../../core/paint.js'
import { accent } from '../../characters/actors.js'
import { smooth } from '../../characters/motion.js'
import { Flight, crossing, gravity, rectangle } from '../shared/flight.js'
import levels from './levels.js'
export function damage(distance) {
  return Math.round(40 * clamp((80 - distance) / 54, 0, 1))
}
export function terrain(profile) {
  return Array.from({ length: 721 }, (_, x) => {
    const i = profile.findIndex((pt) => pt[0] >= x)
    if (!i) return profile[0][1]
    const [a, b] = profile[i - 1],
      [u, v] = profile[i]
    return b + ((x - a) / (u - a)) * (v - b)
  })
}
// Nächster Eintritt in die bisherige Trefferfläche, auch bei einem streifenden Schuss.
function tankTime(b, wind, dt, cx, cy) {
  const x = b.x - cx,
    y = b.y - cy
  if (x * x + y * y <= 26 ** 2) return 0
  if (
    !dt ||
    Math.abs(x) > 26 + (Math.abs(b.vx) + Math.abs(wind) * dt) * dt ||
    Math.abs(y) > 26 + (Math.abs(b.vy) + gravity * dt) * dt
  )
    return Infinity
  const distance = (t) =>
    (x + t * (b.vx + (wind * t) / 2)) ** 2 + (y + t * (b.vy + (gravity * t) / 2)) ** 2 - 26 ** 2
  let lo = 0,
    hi = dt
  if (distance(hi) > 0) {
    if (x * b.vx + y * b.vy >= 0) return Infinity
    // Bei zwei Aussenpunkten das Minimum im kurzen Teilstück einschliessen.
    for (let i = 0; i < 34; i++) {
      const a = (2 * lo + hi) / 3,
        z = (2 * hi + lo) / 3
      if (distance(a) < distance(z)) hi = z
      else lo = a
    }
    hi = (lo + hi) / 2
    if (distance(hi) > 1e-8) return Infinity
    lo = 0
  }
  for (let i = 0; i < 36; i++) {
    const mid = (lo + hi) / 2
    if (distance(mid) > 0) lo = mid
    else hi = mid
  }
  return hi
}

export default class Tanks extends Flight {
  setup() {
    this.L = levels[this.level]
    this.score = [100, 100]
    this.ground = terrain(this.L.profile)
    this.crates = this.L.cover.map((r) => r.slice())
    this.x = [78, 642]
    this.aims = [
      [0.84, 510],
      [0.84, 510],
    ]
    this.soot = [0, 0]
    this.chassis = this.x.map((x) => this.support(x))
  }
  floor(x) {
    const u = clamp(x, 0, 720),
      i = Math.min(719, Math.floor(u))
    return this.ground[i] + (this.ground[i + 1] - this.ground[i]) * (u - i)
  }
  support(x) {
    // Tiefste zulässige Lage zwischen beiden Auflageflächen der Ketten.
    let lo = -0.48,
      hi = 0.48,
      slope,
      y
    for (let n = 0; n < 18; n++) {
      slope = (lo + hi) / 2
      let left = this.floor(x),
        right = left
      for (let d = 1; d <= 32; d++) {
        left = Math.min(left, this.floor(x - d) + slope * d)
        right = Math.min(right, this.floor(x + d) - slope * d)
      }
      y = Math.min(left, right)
      if (left === right) break
      if (left < right) lo = slope
      else hi = slope
    }
    const tilt = Math.atan(slope)
    return { x, y, tilt, cx: x + 23 * Math.sin(tilt), cy: y - 23 * Math.cos(tilt) }
  }
  source() {
    const { x, y, tilt } = this.chassis[this.turn],
      a = this.aim[0]
    return [
      x + 26 * Math.sin(tilt) + (this.turn ? -1 : 1) * 42 * Math.cos(a),
      y - 26 * Math.cos(tilt) - 42 * Math.sin(a),
    ]
  }
  groundTime(b, dt) {
    if (b.y >= this.floor(b.x)) return 0
    if (!dt) return Infinity
    const dx = (Math.abs(b.vx) + Math.abs(this.wind) * dt) * dt,
      bottom = b.y + (Math.abs(b.vy) + gravity * dt) * dt
    let time = Infinity
    // Die gezeichnete Oberfläche ist stückweise linear. Auch steile Kraterränder prüfen.
    for (let i = Math.max(0, Math.floor(b.x - dx)); i <= Math.min(719, b.x + dx); i++) {
      const y = this.ground[i],
        next = this.ground[i + 1]
      if (bottom < Math.min(y, next)) continue
      const slope = next - y
      time = Math.min(
        time,
        crossing(
          b.y - y - slope * (b.x - i),
          b.vy - slope * b.vx,
          gravity - slope * this.wind,
          dt,
          b.x,
          b.vx,
          this.wind,
          i,
          i + 1,
        ),
      )
    }
    return time
  }
  firstImpact(b, dt) {
    let time = this.groundTime(b, dt),
      kind = 'earth',
      crate = -1
    for (const { cx, cy } of this.chassis) {
      const t = tankTime(b, this.wind, dt, cx, cy)
      if (t < time) {
        time = t
        kind = 'tank'
      }
    }
    for (let i = 0; i < this.crates.length; i++) {
      const t = rectangle(b, this.wind, dt, ...this.crates[i])
      if (t < time || t === 0) {
        time = t
        kind = 'crate'
        crate = i
      }
    }
    if (this.L.water) {
      const t = rectangle(b, this.wind, dt, 214, this.L.water, 292, 90)
      if (t < time) {
        time = t
        kind = 'water'
      }
    }
    const miss =
      b.x < 0 || b.x > 720 || b.y > 366
        ? 0
        : Math.min(
            crossing(b.x, b.vx, this.wind, dt),
            crossing(b.x - 720, b.vx, this.wind, dt),
            crossing(b.y - 366, b.vy, gravity, dt),
          )
    if (miss < time) {
      time = miss
      kind = 'miss'
    }
    return time === Infinity ? null : { time, kind, crate }
  }
  impact(b, hit = this.firstImpact(b, 0), time = this.t) {
    if (!hit || this.after || this.done) return false
    const { x, y } = b,
      { kind, crate } = hit
    const sound = { water: 'water', miss: 'fail', tank: 'hit', crate: 'drop', earth: 'wall' }[kind]
    this.recordImpact(b, kind, time, sound)
    this.previous = this.chassis
    if (kind === 'water' || kind === 'miss') {
      this.msg = kind === 'water' ? 'Im Hafen gelandet' : 'Vorbei!'
      this.mood(this.turn, 'fail')
    } else {
      if (kind === 'crate') this.crates.splice(crate, 1)
      const loss = this.chassis.map(({ cx, cy }) => damage(len(x - cx, y - cy)))
      for (let p = 0; p < 2; p++)
        if (loss[p]) {
          this.score[p] = Math.max(0, this.score[p] - loss[p])
          this.soot[p] = this.t + 2.1
          this.mood(p, 'surprise', 0.38)
          if (p !== this.turn) this.mood(this.turn, 'joy')
          else this.react(p, 'fumble')
        }
      if (loss[0] || loss[1]) this.sound('fire', 0.64, Number(loss[1] > loss[0]))
      this.msg = loss[this.turn]
        ? 'Eigentreffer −' + loss[this.turn]
        : loss[1 - this.turn]
          ? 'Treffer −' + loss[1 - this.turn]
          : kind === 'crate'
            ? 'Deckung zerstört'
            : 'Krater!'
      for (let i = Math.max(0, Math.ceil(x - 36)); i <= Math.min(720, x + 36); i++) {
        const bottom = y + Math.sqrt(Math.max(0, 36 ** 2 - (i - x) ** 2))
        this.ground[i] = Math.max(this.ground[i], Math.min(335, bottom))
      }
      this.outline = null
      this.chassis = this.x.map((u) => this.support(u))
    }
    this.wait(1.25, () => {
      if (Math.min(...this.score) <= 0)
        this.finish(
          this.score[0] === this.score[1] ? -1 : Number(this.score[1] > this.score[0]),
          this.shots + ' Schüsse · ' + this.msg,
        )
      else this.next()
    })
    return true
  }
  feedback(c, wide) {
    badge(c, this.msg, this.w / 2, wide ? 104 : 404, 209, gold)
  }
  recoil(p) {
    const t = this.t - this.launched
    if (this.reduced || !this.release || p !== this.turn || t > 0.58) return { tube: 0, rock: 0, duck: 0 }
    const power = this.release.intensity,
      u = Math.max(0, t - 0.045)
    return {
      tube: 14 * power * smooth(0, 0.04, t) * (1 - smooth(0.055, 0.26, t)),
      rock: power * Math.sin(22 * u) * Math.exp(-7 * u),
      duck: 9 * power * smooth(0.03, 0.1, t) * (1 - smooth(0.12, 0.41, t)),
    }
  }
  panel(c, p) {
    const { rock, duck } = this.recoil(p)
    const a = this.aim[0],
      follow = this.release ? 1 - smooth(0.07, 0.26, this.t - this.launched) : 0,
      reach = 13 * (this.strength ?? 0) * (this.held ? 1 : this.reduced ? 0 : follow)
    const lever = [24 + reach * Math.cos(a) - 6 * rock, 13 - reach * Math.sin(a)]
    local(
      c,
      83,
      540,
      0,
      () => {
        this.person(c, p, 0, 0, 1, this.held ? 'focus' : 'ready', {
          stance: 4,
          look: 1,
          duck,
          hands: [[-23, 13], lever],
          track: this.panelTracks[p],
        })
        for (const [x, y, u] of [
          [-23, 13, -23],
          [...lever, 22],
        ]) {
          line(c, [x, y + 4, u, 38], ink, 7)
          line(c, [x, y + 4, u, 38], '#93aabb', 3)
          disc(c, x, y + 3, 4, colors[p], ink, 1)
        }
        box(c, -40, 32, 80, 13, 5, dark[p], ink)
      },
      1.16,
    )
  }
  impactArt(c, hit, age) {
    const { kind, intensity, y } = hit,
      x = this.pointX(hit.x),
      water = kind === 'water'
    if (water) {
      const r = this.reduced ? 19 : 8 + 52 * Math.min(age, 0.86)
      oval(c, x, y, r, r * 0.17, '#92e9ff69', '#dbfcff', 2)
    } else if (kind !== 'miss') disc(c, x, y, this.reduced ? 8 : 7 + Math.min(0.36, age) * 38, null, cream, 2)
    if (this.reduced || age > 0.7 || kind === 'miss') return
    const color = water ? '#abf2ff' : kind === 'crate' ? '#bb7548' : kind === 'tank' ? gold : this.L.color[1]
    c.save()
    c.globalAlpha *= 1 - smooth(0.28, 0.7, age)
    for (let i = 0; i < 17; i++) {
      const u = x + Math.sin(i * 2.4) * (46 + 6 * i) * age * intensity,
        v = y - (92 + ((i * 27) % 111)) * age * intensity + 222 * age * age
      if (water && v > y) continue
      if (kind === 'crate')
        line(c, [u, v, u + Math.cos(i + age * 9) * 10, v + Math.sin(i + age * 9) * 10], color, 4)
      else disc(c, u, v, 2 + (i % 4), i % 4 === 0 ? cream : color, ink, 0.6)
    }
    c.restore()
  }
  scene(c) {
    const clock = this.reduced ? 0 : this.t
    if (this.level === 0) {
      line(c, [0, 88, 720, 28], ink, 2)
      const x = 360 + 320 * Math.sin(clock * 0.25)
      box(c, x, 88 - x / 12, 33, 22, 5, '#dc4b30', ink)
      box(c, x + 4, 92 - x / 12, 25, 10, 2, '#b2eaf2', ink)
    } else if (this.level === 1) {
      line(c, [267, 257, 451, 215], ink, 10)
      for (let i = 0; i < 10; i++) {
        const dx = (i * 18 + clock * 32) % 184
        disc(c, 267 + dx, 257 - dx * 0.228, 3, gold)
      }
    } else {
      box(c, 0, 302, 720, 80, 0, '#215979')
      for (let i = 0; i < 22; i++) {
        const x = 224 + ((i * 53) % 268) + 8 * Math.sin(clock + i)
        line(c, [x, 307 + ((i * 3) % 44), x + 23, 307 + ((i * 3) % 44)], '#ffce8199', 2)
      }
    }
    if (this.outline?.turn !== this.turn) {
      const top = []
      for (let i = 0; i <= 720; i++) top.push(i, this.ground[this.pointX(i)])
      this.outline = { turn: this.turn, top, area: [0, 380, ...top, 720, 380] }
    }
    path(c, this.outline.area, grad(c, 0, 160, 0, 360, ...this.L.color), ink, 3)
    line(c, this.outline.top, '#ffdba4', 4)
    for (const [u, v, w, h] of this.crates) {
      const x = this.pointX(u) - (this.turn ? w : 0)
      wood(c, x, v, w, h)
      line(c, [x + 4, v + 4, x + w - 4, v + h - 4], '#ffd491', 4)
    }
    for (let p = 0; p < 2; p++) {
      const body = this.chassis[p],
        prev = this.previous?.[p] ?? body,
        settle = this.hit && !this.reduced ? smooth(0.03, 0.38, this.t - this.hitTime) : 1,
        flip = this.turn ? -1 : 1,
        x = this.pointX(body.x),
        y = prev.y + (body.y - prev.y) * settle,
        tilt = flip * (prev.tilt + (body.tilt - prev.tilt) * settle),
        s = p === this.turn ? 1 : -1,
        id = this.ids[p],
        { tube, rock, duck } = this.recoil(p)
      local(c, x, y, tilt - s * rock * 0.12, () => {
        box(c, -44, -22, 88, 22, 11, ink, cream, 1)
        for (let j = -30; j <= 30; j += 15) disc(c, j, -11, 6, '#586478', gold, 1)
        const look = this.flight ? clamp((this.pointX(this.flight.x) - x) / 95, -1, 1) : s
        this.person(c, p, 0, -49, 0.79, this.soot[p] > this.t ? 'soot' : 'focus', {
          bust: true,
          look,
          duck,
          lean: -s * 6 * rock,
          hands: [
            [-27, 5],
            [27, 5],
          ],
        })
        box(c, -38, -39, 76, 22, 8, colors[p], ink, 3)
        box(c, -24, -44, 48, 22, 10, accent[id], ink)
        // Die Richtachse ist absolut, nur die Aufhängung dreht mit den Ketten.
        const a = this.aims[p][0] + s * tilt,
          u = s * (42 - tube) * Math.cos(a),
          v = -26 - (42 - tube) * Math.sin(a)
        line(c, [0, -26, u, v], ink, 14)
        line(c, [0, -26, u, v], dark[p], 8)
        disc(c, 0, -26, 9, accent[id], ink)
        txt(c, ['M', 'D', 'L', 'T'][id], 0, -26, 12, ink)
        if (!this.score[p]) {
          const lift = this.reduced ? 1 : smooth(0.12, 0.52, this.t - this.hitTime)
          const h = -42 - 93 * lift
          line(c, [-34, -42, -34, h], ink, 3)
          path(c, [-34, h, -34 + 44 * lift, h + 3, -34 + 44 * lift, h + 26, -34, h + 23], cream, ink)
        }
      })
    }
  }
}
