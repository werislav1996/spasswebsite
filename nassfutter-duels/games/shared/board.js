import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  gold,
  colors,
  dark,
  box,
  disc,
  oval,
  clamp,
  path,
  line,
  local,
  txt,
  ball,
  wood,
  backdrop,
} from '../../core/paint.js'
import { smooth } from '../../characters/motion.js'
import { paw, token } from '../../characters/actors.js'
export function lineOf(board, L, i) {
  const { cols, rows, need } = L,
    p = board[i]
  if (p < 0) return
  for (const [x, y] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ]) {
    const list = [i]
    for (const s of [-1, 1]) {
      let a = i % cols,
        b = Math.floor(i / cols)
      while (true) {
        a += s * x
        b += s * y
        if (a < 0 || b < 0 || a >= cols || b >= rows || board[b * cols + a] !== p) break
        if (s > 0) list.push(b * cols + a)
        else list.unshift(b * cols + a)
      }
    }
    if (list.length >= need) return list.slice(0, need)
  }
}
export class Board extends Duel {
  init() {
    this.four = this.L.need === 4
    this.board = Array(this.L.cols * this.L.rows).fill(-1)
    this.moveOrder = new Uint8Array(this.board.length)
    this.moves = 0
    if (this.replayData && this.four) {
      this.sound('drop')
      this.wait(0.72, () => {
        this.replayData = null
        this.sound('hit')
      })
    }
    if (this.replayData && !this.four) this.sound('slide')
  }
  replay() {
    return this.board.slice()
  }
  input(k, p, x, y) {
    if (!this.confirmTap(k, p, x, y)) return
    const L = this.L,
      col = Math.floor((x - L.x) / L.size)
    if (col < 0 || col >= L.cols || y < 61 || y > 659) return
    let row = Math.floor((y - L.y) / L.size)
    if (!this.four && (row < 0 || row >= L.rows)) return
    if (this.four) {
      row = L.rows - 1
      while (row >= 0 && this.board[row * L.cols + col] !== -1) row--
    }
    const i = row * L.cols + col
    if (this.board[i] !== -1) {
      this.reject = { i: this.four ? col : i, at: this.t }
      this.react(p, 'reject')
      this.sound('fail', 0.4)
      return
    }
    this.reject = null
    this.reactions[p] = null
    const [tx, ty] = this.pos(i)
    // Erste 100 ms am Einwurf, danach gleicher Fallbeschleunigungswert für jede Spalte.
    const duration = this.four ? 0.1 + Math.sqrt((ty - 166) / 2150) : 0.31
    this.anim = { i, p, start: this.t, duration, tx, ty }
    this.mood(p, 'action', duration + 0.12)
    this.wait(duration, () => {
      this.landing = this.anim
      this.anim = null
      this.board[i] = p
      this.moveOrder[i] = ++this.moves
      const strength = this.four ? 0.32 + 0.65 * Math.sqrt((ty - 166) / 319) : 0.54
      this.landing.at = this.contactFX(p, 'place', tx, ty, strength, 'hit').t
      this.winning = lineOf(this.board, L, i)
      if (this.winning) {
        // Bei der Gegendiagonale kann der zuerst gesetzte Endstein rechts oben liegen.
        if (this.moveOrder[this.winning[0]] > this.moveOrder[this.winning.at(-1)]) this.winning.reverse()
        this.score[p] = 1
      }
      this.wait(this.four ? 0.17 : 0.13, () => this.release(p))
    })
  }
  release(p) {
    this.landing = null
    if (this.winning || this.moves === this.board.length) {
      const winner = this.winning ? p : -1
      this.highlight = this.t
      if (winner >= 0) {
        if (this.moves >= this.board.length - 2) this.react(p, 'close')
        this.celebration = { p, at: this.t + 0.34 }
      }
      this.wait(1.12, () =>
        this.finish(
          winner,
          this.moves + ' Züge · ' + (winner < 0 ? 'Brett voll' : this.L.need + ' in einer Reihe'),
        ),
      )
      return
    }
    this.turn = 1 - p
    for (let j = 0; j < this.board.length; j++) {
      if (this.board[j] >= 0 || (this.four && this.board[j + this.L.cols] === -1)) continue
      this.board[j] = p
      const danger = lineOf(this.board, this.L, j)
      this.board[j] = -1
      if (danger) {
        this.mood(this.turn, 'nerves', 0.9)
        break
      }
    }
  }
  hint(p) {
    if (this.replayData && this.four) return 'Brett leeren …'
    if (this.after) return this.winning ? 'Reihe!' : this.four ? 'Einwurf …' : 'Ablegen …'
    if (p !== this.turn) return 'Du bist gleich dran'
    if (this.reject && this.t - this.reject.at < 0.38) return this.four ? 'Spalte voll' : 'Feld besetzt'
    return this.meta.hint
  }
  placement(a, u) {
    const { tx, ty, p } = a
    if (this.four) {
      const age = u * a.duration
      const hand = smooth(0, 0.1, age)
      const fall = clamp((age - 0.1) / (a.duration - 0.1), 0, 1)
      return { x: tx, y: 166 - 23 * (1 - hand) + (ty - 166) * fall * fall, lift: 0 }
    }
    const dir = p ? -1 : 1,
      start = p ? 133 : 587
    const v = smooth(0, 1, u),
      lift = 4 * v * (1 - v)
    return {
      x: tx + (200 - tx) * (1 - v) * 0.32 + (tx < 200 ? 1 : -1) * lift * 18,
      y: start + (ty - start) * v - dir * 17 * lift,
      lift,
    }
  }
  ejection(i) {
    const delay = 0.095 + (i % 7) * 0.018 + (5 - Math.floor(i / 7)) * 0.016
    return 3800 * Math.max(0, this.t - delay) ** 2
  }
  pos(i) {
    const L = this.L
    return [L.x + ((i % L.cols) + 0.5) * L.size, L.y + (Math.floor(i / L.cols) + 0.5) * L.size]
  }
  draw(c) {
    const f = this.four
    this.back(c, (d) => {
      backdrop(d, 'tables', f ? 1 : 0)
      if (f) {
        wood(d, 10, 190, 380, 340)
        for (let i = 0; i < 42; i++) {
          const [x, y] = this.pos(i)
          disc(d, x, y, 22, '#2b1b1a', '#fbc179')
          disc(d, x, y + 3, 18, '#0d433e')
        }
        for (let p = 0; p < 2; p++)
          for (let i = 0; i < 7; i++) {
            const x = 50 + i * 50,
              y = p ? 177 : 543,
              s = p ? -1 : 1
            path(d, [x - 7, y - 4 * s, x + 7, y - 4 * s, x, y + 4 * s], colors[p], ink)
          }
      } else {
        box(d, 20, 182, 364, 364, 3, '#170d1266')
        box(d, 17, 177, 364, 364, 3, '#fff3d9')
        for (let i = 27; i < 380; i += 15) {
          line(d, [i, 178, i, 540], '#7ea4cf52', 1)
          line(d, [18, i + 150, 380, i + 150], '#7ea4cf52', 1)
        }
        for (const j of [146, 254]) {
          line(d, [j + 1, 198, j - 2, 520], '#3d4e62', 5)
          line(d, [38, j + 160, 361, j + 162], '#3d4e62', 5)
        }
        txt(d, 'WG  ·  3 × 3', 300, 190, 15, '#995144')
      }
    })
    const a = this.anim ?? this.landing
    const age = a ? this.t - a.start : 0
    const release = this.landing ? this.t - a.at : 0
    const showHand = a && (!f || (this.reduced ? this.anim : age < 0.21))
    const replay = this.replayData && f
    for (let p = 0; p < 2; p++) {
      const x = p ? 275 : 125,
        y = p ? 120 : 604
      this.person(c, p, x, y, 0.83, p === this.turn ? 'focus' : 'idle', {
        angle: p * Math.PI,
        look: a ? ((p ? -1 : 1) * (a.tx - x)) / 165 : 0,
        hideHands: showHand && a.p === p ? [false, true] : null,
      })
    }
    if (f) {
      const pull = replay ? (this.reduced ? 1 : smooth(0, 0.12, this.t) - smooth(0.42, 0.68, this.t)) : 0
      const hx = 380 - 36 * Math.sin(pull * 1.18),
        hy = 510 + 38 * Math.cos(pull * 1.18)
      line(c, [380, 510, hx, hy], ink, 10)
      line(c, [380, 510, hx, hy], gold, 6)
      ball(c, hx, hy, 10, '#f65c54')
    }
    const board = replay ? this.replayData : this.board
    const progress =
      this.highlight === undefined ? 0 : this.reduced ? 1 : smooth(0, 0.33, this.t - this.highlight)
    board.forEach((p, i) => {
      if (p < 0) return
      const [x, y] = this.pos(i)
      const offset = replay ? (this.reduced ? (this.t >= 0.15 ? 760 : 0) : this.ejection(i)) : 0
      if (y + offset > 692) return
      let compression = 0
      if (f && this.landing && !this.reduced && i >= a.i && (i - a.i) % 7 === 0) {
        const depth = (i - a.i) / 7
        const v = clamp((release - depth * 0.009) / 0.12, 0, 1)
        compression = depth
          ? (2.5 / depth) * Math.sin(Math.PI * v)
          : ((-10 * (a.ty - 166)) / 319) * Math.abs(Math.sin(v * Math.PI * 2)) * (1 - v) ** 2
      }
      const j = this.winning?.indexOf(i) ?? -1
      if (j >= 0 && progress > 0 && progress >= j / (this.L.need - 1))
        disc(c, x, y, (f ? 23 : 48) + (this.reduced ? 0 : Math.sin(this.t * 14) * 2), gold, cream)
      token(c, this.ids[p], p, x, y + offset + compression, f ? 20 : 41, f ? '' : 'ttt', p * Math.PI)
    })
    if (this.reject && this.t - this.reject.at < 0.38 && this.reject.i >= 0) {
      const [x, y] = this.pos(this.reject.i)
      const cy = f ? 174 : y
      disc(c, x, cy, 14, ink, colors[1], 3)
      line(c, [x - 7, cy, x + 7, cy], cream, 4)
    }
    if (a) {
      // Bei reduzierter Bewegung bis zum Aufsetzton die Marke ruhig am Einwurf halten.
      const phase = this.reduced ? (f && this.anim ? 0.1 / a.duration : 1) : Math.min(1, age / a.duration)
      const { x, y, lift } = this.placement(a, phase)
      if (this.anim) {
        if (!f) oval(c, x + 3, y + 14 + lift * 12, 31 + 12 * lift, 18 + lift * 6, '#25162640')
        token(c, this.ids[a.p], a.p, x, y, f ? 20 : 41 + 4 * lift, f ? '' : 'ttt', a.p * Math.PI)
      }
      if (showHand) {
        const side = a.p ? -1 : 1
        const retreat = this.reduced ? 0 : f ? smooth(0.1, 0.21, age) : smooth(0, 0.13, release)
        const py = f ? Math.min(y, 166) - 15 - 31 * retreat : y + side * (28 + 57 * retreat)
        local(c, x + (f ? -10 : side * 12), py, f ? Math.PI : a.p * Math.PI, () => {
          c.globalAlpha *= 1 - retreat
          line(c, [4, 4, 15, 28, 21, 43], ink, 24)
          line(c, [4, 4, 15, 28, 21, 43], dark[a.p], 20)
          line(c, [9, 13, 14, 23], colors[a.p], 20)
          paw(c, this.ids[a.p], 0, 0, f ? 14 : 18, (this.ids[a.p] === 1 ? 0.75 : 0.3) * retreat)
        })
      }
    }
    if (progress) {
      const [x, y] = this.pos(this.winning[0]),
        [x2, y2] = this.pos(this.winning.at(-1)),
        v = progress
      line(c, [x, y, x + (x2 - x) * v, y + (y2 - y) * v], gold, 5)
    }
  }
}
