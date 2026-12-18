import { Duel } from '../../core/duel.js'
import {
  ink,
  cream,
  gold,
  colors,
  dark,
  box,
  disc,
  path,
  line,
  local,
  txt,
  ball,
  wood,
  backdrop,
} from '../../core/paint.js'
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
    if (k !== 'down' || p !== this.turn || this.after) return
    const L = this.L,
      col = Math.floor((x - L.x) / L.size)
    if (col < 0 || col >= L.cols || y < 61 || y > 659) return
    let row = Math.floor((y - L.y) / L.size)
    if (this.four) {
      row = 5
      while (row >= 0 && this.board[row * 7 + col] !== -1) row--
    }
    const i = row * L.cols + col
    if (this.board[i] !== -1) {
      this.sound('fail', 0.4)
      return
    }
    const duration = this.four ? 0.2 + 0.048 * row : 0.31
    this.anim = { i, p, start: this.t, duration }
    this.mood(p, 'action', duration)
    this.wait(duration, () => {
      this.anim = null
      this.board[i] = p
      this.moves++
      this.sound('hit', 0.45 + row * 0.1, p)
      this.winning = lineOf(this.board, L, i)
      if (this.winning || this.moves === this.board.length) {
        const winner = this.winning ? p : -1
        if (winner >= 0) {
          this.score[p] = 1
          this.celebrate(p)
        }
        this.highlight = this.t
        this.wait(1.12, () =>
          this.finish(
            winner,
            this.moves + ' Züge · ' + (winner < 0 ? 'Brett voll' : L.need + ' in einer Reihe'),
          ),
        )
      } else {
        this.turn = 1 - p
        for (let j = 0; j < this.board.length; j++)
          if (this.board[j] < 0) {
            this.board[j] = p
            const danger = lineOf(this.board, L, j)
            this.board[j] = -1
            if (danger) {
              this.mood(this.turn, 'nerves', 0.9)
              break
            }
          }
      }
    })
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
    const a = this.anim,
      u = a ? (this.t - a.start) / a.duration : 0
    for (let p = 0; p < 2; p++) {
      const x = p ? 275 : 125,
        y = p ? 120 : 604
      this.person(c, p, x, y, 0.83, p === this.turn ? 'focus' : 'idle', {
        angle: p * Math.PI,
        look: a ? ((a.i % this.L.cols) - this.L.cols / 2) * 0.32 : 0,
      })
    }
    if (f) {
      line(c, [380, 510, 381 - (this.replayData ? 28 : 0), 548], gold, 7)
      ball(c, this.replayData ? 353 : 381, 548, 10, '#f65c54')
    }
    const board = this.replayData && f ? this.replayData : this.board
    board.forEach((p, i) => {
      if (p < 0) return
      const [x, y] = this.pos(i),
        win = this.winning?.includes(i)
      const offset = this.replayData && f ? this.t ** 2 * 1400 : 0
      if (win) disc(c, x, y, (f ? 23 : 48) + Math.sin(this.t * 14) * 2, gold, cream)
      token(c, this.ids[p], p, x, y + offset, f ? 20 : 41, f ? '' : 'ttt', p * Math.PI)
    })
    if (a) {
      const [x, y] = this.pos(a.i),
        start = a.p ? 130 : 590
      const cy = f ? 166 + (y - 166) * u * u : start + (y - start) * u
      token(c, this.ids[a.p], a.p, x, cy, f ? 20 : 41, f ? '' : 'ttt', a.p * Math.PI)
      if (!f || u < 0.32) {
        const side = a.p ? -1 : 1,
          py = cy + (f ? -1 : side) * 17
        local(c, x + 13, py, f ? Math.PI : 0, () => {
          line(c, [5, 6, 19, 34], ink, 24)
          line(c, [5, 6, 19, 34], dark[a.p], 20)
          line(c, [9, 13, 14, 23], colors[a.p], 20)
          paw(c, this.ids[a.p], 0, 0, 18)
        })
      }
    }
    if (this.winning) {
      const [x, y] = this.pos(this.winning[0]),
        [x2, y2] = this.pos(this.winning.at(-1)),
        v = Math.min(1, (this.t - this.highlight) * 3)
      line(c, [x, y, x + (x2 - x) * v, y + (y2 - y) * v], gold, 5)
    }
  }
}
