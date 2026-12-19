import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  gold,
  colors,
  box,
  disc,
  oval,
  line,
  local,
  txt,
  badge,
  backdrop,
} from '../../core/paint.js'

import { smooth } from '../../characters/motion.js'
import L from './levels.js'
export function fleet(random = Math.random) {
  const near = (a, b) =>
    Math.abs((a % 7) - (b % 7)) <= 1 && Math.abs(Math.floor(a / 7) - Math.floor(b / 7)) <= 1
  function place(arr) {
    if (arr.length === 4) return arr
    const n = L.ships[arr.length],
      free = []
    for (let i = 0; i < 49; i++)
      for (const step of [1, 7]) {
        if ((step === 1 ? i % 7 : Math.floor(i / 7)) + n > 7) continue
        const ship = Array.from({ length: n }, (_, j) => i + step * j)
        if (arr.every((s) => s.every((a) => ship.every((b) => !near(a, b))))) free.push(ship)
      }
    while (free.length) {
      const [s] = free.splice(Math.floor(random() * free.length), 1)
      const team = place([...arr, s])
      if (team) return team
    }
  }
  return place([])
}
export default class Ships extends Duel {
  init() {
    this.fleets = [fleet(), fleet()]
    this.shots = [new Map(), new Map()]
    this.pick = -1
    this.event = ''
    this.count = 0
  }
  sub(p) {
    return 4 - this.score[1 - p] + ' Schiffe'
  }
  hint(p) {
    if (this.shot) return this.event || 'Funkspruch …'
    return p === this.turn ? this.meta.hint : 'Gegner zielt'
  }
  input(k, p, x, y) {
    if (!this.confirmTap(k, p, x, y)) return
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    const a = Math.floor((x - L.x) / L.size),
      b = Math.floor((y - L.y) / L.size),
      shots = this.shots[p]
    if (a >= 0 && a < 7 && b >= 0 && b < 7) {
      const i = 7 * b + a
      if (!shots.has(i)) {
        this.pick = i
      } else {
        this.pick = -1
        this.sound('fail', 0.4)
      }
    } else if (Math.abs(y - L.fire[1]) <= 33 && Math.abs(x - 200) < 98 && this.pick >= 0) {
      const i = this.pick
      this.pick = -1
      this.count++
      const u = L.x + (0.5 + (i % 7)) * L.size,
        v = L.y + (0.5 + Math.floor(i / 7)) * L.size
      // Vor Ankunft des Funkspruchs werden weder Flotte noch Trefferstatus abgefragt.
      this.shot = { i, u, v, start: this.t }
      this.contactFX(p, 'radio', p ? 296 : 104, p ? 141 : 579, 0.58, 'radio')
      this.mood(p, 'action', 0.25)
      this.wait(0.25, () => this.arrive(p))
    }
  }
  arrive(p) {
    const { i, u, v } = this.shot,
      shots = this.shots[p]
    const ship = this.fleets[1 - p].find((s) => s.includes(i))
    shots.set(i, ship ? 'hit' : 'miss')
    const sunk = ship && ship.every((j) => shots.has(j))
    if (sunk) {
      for (const j of ship) shots.set(j, 'sunk')
      this.shot.ship = ship
      this.score[p]++
    }
    this.shot.at = this.t
    this.event = sunk ? 'Versenkt!' : ship ? 'Treffer!' : 'Wasser'
    this.contactFX(
      p,
      shots.get(i),
      p ? 400 - u : u,
      p ? 720 - v : v,
      1,
      sunk ? 'goal' : ship ? 'fire' : 'water',
    )
    this.mood(p, ship ? 'success' : 'fail', 0.6)
    this.mood(1 - p, ship ? 'surprise' : 'idle')
    this.wait(0.63, () => {
      this.shot = null
      if (this.score[p] === 4) this.finish(p, this.count + ' Schüsse')
      else {
        this.turn = 1 - p
        this.event = ''
      }
    })
  }
  transmission(c, p) {
    const { u, v, start, at, ship } = this.shot
    // Alle Effekte bleiben im gedrehten Koordinatensystem der aktiven Karte.
    if (at === undefined) {
      const q = this.reduced ? 1 : smooth(0, 0.25, this.t - start)
      line(c, [104, 579, u, v], '#a2fbec80', 1.5)
      disc(c, 104 + (u - 104) * q, 579 + (v - 579) * q, 6, cream, colors[p], 3)
      disc(c, u, v, 17, null, gold, 2)
      return
    }
    const t = this.t - at
    if (ship) {
      const horizontal = ship[1] - ship[0] === 1
      const half = (ship.length - 1) / 2
      const cx = 44 + ((ship[0] % 7) + (horizontal ? half : 0)) * 52
      const cy = 204 + (Math.floor(ship[0] / 7) + (horizontal ? 0 : half)) * 52
      const sink = this.reduced ? 1 : smooth(0.12, 0.57, t)
      local(c, cx, cy + sink * 15, (horizontal ? 0 : Math.PI / 2) + 0.09 * sink, () => {
        c.globalAlpha *= 1 - sink
        const w = ship.length * 52 - 12
        box(c, -w / 2, -13, w, 26, 13, '#264260', cream, 2)
        box(c, -13, -17, 26, 26, 5, '#819da9', ink)
        for (let j = -1; j <= 1; j++) disc(c, j * 7, -7, 2, gold)
      })
    }
    if (this.reduced) return
    const water = this.shots[p].get(this.shot.i) === 'miss'
    const col = water ? '#a1efff' : gold,
      rise = smooth(0, 0.1, t) * (1 - smooth(0.11, 0.47, t))
    local(c, u, v, 0, () => {
      c.globalAlpha *= 1 - smooth(0.32, 0.59, t)
      oval(c, 0, 5, 9 + 52 * t, 5 + 22 * t, null, col, 2.5)
      for (let j = -3; j <= 3; j++) {
        const h = (water ? 53 : 39) - Math.abs(j) * 8
        line(c, [j * 2, 3, j * 6 * rise, -h * rise], j % 2 ? cream : col, 4)
        disc(c, j * 13 * t, -h * 4 * t + 255 * t * t, 2.5, col)
      }
    })
  }
  reveal() {
    return (
      '<div class="fleets">' +
      this.fleets
        .map(
          (fleet, p) =>
            '<div aria-label="Flotte ' +
            (p + 1) +
            '">' +
            Array.from(
              { length: 49 },
              (_, i) =>
                '<i style="background:' +
                (fleet.flat().includes(i) ? (this.shots[1 - p].has(i) ? gold : colors[p]) : '#19334b') +
                '"></i>',
            ).join('') +
            '</div>',
        )
        .join('') +
      '</div>'
    )
  }
  draw(c) {
    this.back(c, (d) => {
      backdrop(d, 'rooms', 3)
      box(d, 0, 0, 400, 720, 0, '#06132944')
    })
    const p = this.turn
    local(c, p ? 400 : 0, p ? 720 : 0, p * Math.PI, () => {
      const shots = this.shots[p]
      for (let i = 0; i < 2; i++)
        this.person(
          c,
          p ^ i,
          i ? 318 : 75,
          i ? 111 : 608,
          0.7,
          i ? 'idle' : this.shot ? 'ready' : this.t % 4 < 1.2 ? 'focus' : 'ready',
          {
            angle: i * Math.PI,
            look: this.shot ? (i ? 318 - this.shot.u : this.shot.u - 75) / 185 : i ? 0.65 : 0.3,
            hands: !i && this.shot ? [null, [35, 5]] : null,
          },
        )
      box(c, 11, 170, 378, 380, 12, '#082c42ee', gold, 3)
      for (let i = 0; i < 49; i++) {
        const x = 44 + (i % 7) * 52,
          y = 204 + Math.floor(i / 7) * 52,
          m = shots.get(i)
        box(
          c,
          x - 25,
          y - 25,
          50,
          50,
          4,
          i === this.pick ? '#fff2a244' : '#2158726e',
          i === this.pick ? gold : '#6fb6be80',
          i === this.pick ? 3 : 1,
        )
        if (m === 'miss') disc(c, x, y, 6, cream)
        else if (m) {
          if (m === 'sunk') box(c, x - 19, y - 19, 38, 38, 6, '#b95130', gold)
          for (let j of [-1, 1])
            line(c, [x - 10, y - j * 10, x + 10, y + j * 10], m === 'hit' ? colors[1] : cream, 5)
        } else if (i === this.pick) {
          disc(c, x, y, 17, null, gold, 2)
          line(c, [x - 20, y, x + 20, y], gold)
          line(c, [x, y - 20, x, y + 20], gold)
        } else if (i % 7 === 0 || i < 7)
          txt(c, String.fromCharCode(65 + (i % 7)) + (1 + Math.floor(i / 7)), x, y, 13, '#80bfcd')
      }
      if (this.shot) {
        box(c, 101, 591, 15, 27, 4, ink, gold, 1)
        line(c, [104, 592, 104, 579], ink, 3)
        disc(c, 108, 598, 3, colors[p])
        for (let j = 0; j < 3; j++) line(c, [104, 604 + 3 * j, 113, 604 + 3 * j], cream, 1)
      }
      if (this.shot) this.transmission(c, p)
      const a = this.reduced ? 0 : this.t * 2
      disc(c, 68, 118, 35, '#0c382d', gold)
      for (let r of [10, 21, 31]) disc(c, 68, 118, r, null, '#55db724f', 1)
      line(c, [68, 118, 68 + 32 * Math.cos(a), 118 + 32 * Math.sin(a)], colors[0], 2)
      badge(c, 'ZIELKARTE', 191, 118, 135)
      badge(
        c,
        this.event ||
          (this.shot && 'Funkspruch …') ||
          (this.pick >= 0
            ? 'FEUER · ' + String.fromCharCode(65 + (this.pick % 7)) + (1 + Math.floor(this.pick / 7))
            : 'Feld wählen'),
        ...L.fire,
        170,
        this.pick >= 0 ? gold : cream,
        56,
        23,
      )
    })
  }
}
