import {
  ink,
  cream,
  gold,
  colors,
  dark,
  box,
  disc,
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
import { Flight } from '../shared/flight.js'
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
  }
  floor(x) {
    return this.ground[clamp(Math.round(x), 0, 720)]
  }
  source() {
    const x = this.x[this.turn],
      a = this.aim[0]
    return [x + (this.turn ? -1 : 1) * 42 * Math.cos(a), this.floor(x) - 26 - 42 * Math.sin(a)]
  }
  impact({ x, y }) {
    const water = this.L.water && y >= this.L.water && x >= 214 && x <= 506
    const crate = this.crates.findIndex(([u, v, w, h]) => x >= u && x <= u + w && y >= v && y <= v + h)
    const distances = this.x.map((u) => len(x - u, y - (this.floor(u) - 23)))
    const miss = x < 0 || x > 720 || y > 366
    if (!miss && !water && crate < 0 && y < this.floor(x) && distances.every((d) => d > 26)) return false
    this.mark = [x, y]
    this.hitTime = this.t
    if (water || miss) {
      this.msg = water ? 'Im Hafen gelandet' : 'Vorbei!'
      this.sound(water ? 'water' : 'fail')
      this.mood(this.turn, 'fail')
    } else {
      this.sound('fire')
      this.sound('drop')
      if (crate >= 0) this.crates.splice(crate, 1)
      const loss = distances.map(damage)
      for (let p = 0; p < 2; p++)
        if (loss[p]) {
          this.score[p] = Math.max(0, this.score[p] - loss[p])
          this.soot[p] = this.t + 2.6
          this.mood(p, 'surprise', 0.5)
          if (p !== this.turn) this.mood(this.turn, 'joy')
        }
      this.msg = loss[this.turn]
        ? 'Eigentreffer −' + loss[this.turn]
        : loss[1 - this.turn]
          ? 'Treffer −' + loss[1 - this.turn]
          : crate >= 0
            ? 'Deckung zerstört'
            : 'Krater!'
      for (let i = Math.max(0, Math.ceil(x - 36)); i <= Math.min(720, x + 36); i++) {
        const bottom = y + Math.sqrt(36 ** 2 - (i - x) ** 2)
        if (this.ground[i] < bottom) this.ground[i] = Math.min(335, bottom)
      }
    }
    this.burst(
      (this.w * this.pointX(x)) / 720,
      (this.w === 720 ? 18 : 204) + (y * this.w) / 720,
      water ? '#8ef2ff' : gold,
      24,
    )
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
    badge(c, this.msg, this.w / 2, wide ? 135 : 404, 209, gold)
  }
  scene(c) {
    if (this.level === 0) {
      line(c, [0, 88, 720, 28], ink, 2)
      const x = 360 + 320 * Math.sin(this.t * 0.25)
      box(c, x, 88 - x / 12, 33, 22, 5, '#dc4b30', ink)
      box(c, x + 4, 92 - x / 12, 25, 10, 2, '#b2eaf2', ink)
    } else if (this.level === 1) {
      line(c, [267, 257, 451, 215], ink, 10)
      for (let i = 0; i < 10; i++) {
        const dx = (i * 18 + this.t * 32) % 184
        disc(c, 267 + dx, 257 - dx * 0.228, 3, gold)
      }
    } else {
      box(c, 0, 302, 720, 80, 0, '#215979')
      for (let i = 0; i < 22; i++) {
        const x = 224 + ((i * 53) % 268) + 8 * Math.sin(this.t + i)
        line(c, [x, 307 + ((i * 3) % 44), x + 23, 307 + ((i * 3) % 44)], '#ffce8199', 2)
      }
    }
    const pts = [0, 380]
    for (let i = 0; i <= 720; i += 2) pts.push(i, this.floor(this.pointX(i)))
    pts.push(720, 380)
    path(c, pts, grad(c, 0, 160, 0, 360, ...this.L.color), ink, 3)
    line(c, pts.slice(2, -2), '#ffdba4', 4)
    for (const [u, v, w, h] of this.crates) {
      const x = this.pointX(u) - (this.turn ? w : 0)
      wood(c, x, v, w, h)
      line(c, [x + 4, v + 4, x + w - 4, v + h - 4], '#ffd491', 4)
    }
    for (let p = 0; p < 2; p++) {
      const x = this.pointX(this.x[p]),
        y = this.floor(this.x[p]),
        s = p === this.turn ? 1 : -1,
        id = this.ids[p]
      const recoil = p === this.turn ? clamp(1 - (this.t - this.launched) * 5, 0, 1) || 0 : 0
      local(c, x - s * recoil * 7, y, 0, () => {
        box(c, -44, -22, 88, 22, 11, ink, cream, 1)
        for (let j = -30; j <= 30; j += 15) disc(c, j, -11, 6, '#586478', gold, 1)
        this.person(c, p, 0, -47 + recoil * 10, 0.79, this.soot[p] > this.t ? 'soot' : 'focus', {
          bust: true,
          look: s,
        })
        box(c, -38, -39, 76, 22, 8, colors[p], ink, 3)
        box(c, -24, -44, 48, 22, 10, accent[id], ink)
        const a = this.aims[p][0]
        line(c, [0, -26, s * 42 * Math.cos(a), -26 - 42 * Math.sin(a)], ink, 14)
        line(c, [0, -26, s * 42 * Math.cos(a), -26 - 42 * Math.sin(a)], dark[p], 8)
        disc(c, 0, -26, 9, accent[id], ink)
        txt(c, ['M', 'D', 'L', 'T'][id], 0, -26, 12, ink)
        if (!this.score[p]) {
          line(c, [-18, -42, -18, -123], ink, 3)
          path(c, [-18, -123, 15, -123, 15, -101, -18, -101], cream, ink)
        }
      })
    }
  }
}
