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
  grad,
  line,
  local,
  clamp,
  wood,
  screw,
  badge,
  backdrop,
} from '../../core/paint.js'
import { paw, head } from '../../characters/actors.js'
import L from './levels.js'
export default class Toy extends Duel {
  init() {
    this.round = 0
    this.n = 0
    this.reset()
  }
  reset() {
    this.turn = this.first ^ (this.round % 2)
    this.secret = Math.floor(Math.random() * 8)
    this.cut = new Set()
    this.sel = -1
    this.pop = false
    this.last = -1
    this.snip = false
  }
  hint(p) {
    return this.pop
      ? 'Konfetti!'
      : p !== this.turn
        ? 'Abwarten'
        : this.sel < 0
          ? 'Kabel antippen'
          : 'Schnitt bestätigen'
  }
  input(k, p, x, y) {
    if (k !== 'down' || this.after) return
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    if (y >= 204 && y <= 504) {
      const i = Math.round((x - L.x) / L.step)
      if (i >= 0 && i < 8 && !this.cut.has(i)) {
        this.sel = i
        this.sound('aim')
        this.mood(p, 'focus', 0.6)
      }
      return
    }
    if (this.sel < 0 || Math.abs(x - 200) > 93 || Math.abs(y - 577) > 36) return
    const i = this.sel
    this.last = i
    this.n++
    this.snip = true
    this.sound('snip')
    this.mood(p, 'blink', 0.28)
    this.wait(0.26, () => {
      this.sel = -1
      this.snip = false
      if (i === this.secret) {
        this.trigger(1 - p)
        return
      }
      this.cut.add(i)
      this.sound('drop')
      this.mood(p, 'success', 0.48)
      this.at = this.t
      this.wait(0.54, () => {
        if (this.cut.size === 7) this.trigger(p)
        else this.turn = 1 - p
      })
    })
  }
  trigger(winner) {
    this.pop = true
    this.at = this.t
    this.round++
    this.burst(200, 355, L.wires, 74)
    this.sound('spring')
    this.sound('go')
    this.point(winner, 2, () => this.reset(), this.n + ' Schnitte · ' + this.round + ' Runden', 1.65)
  }
  draw(c) {
    this.back(c, (d) => backdrop(d, 'tables', 5))
    const p = this.turn
    local(c, p ? 400 : 0, p ? 720 : 0, p * Math.PI, () => {
      wood(c, 10, 154, 380, 380)
      box(c, 21, 169, 358, 349, 14, grad(c, 0, 164, 0, 540, '#604545', '#191e33', '#413043'), gold, 2)
      for (let i = 0; i < 4; i++) head(c, i, 54 + i * 97, 185, 32)
      for (let i = 0; i < 8; i++) {
        const x = L.x + i * L.step,
          b = L.bend[i],
          gone = this.cut.has(i),
          sel = this.sel === i
        const curl = gone ? (this.last === i ? clamp((this.t - this.at) * 3, 0, 1) : 1) : 0
        for (let j of [-1, 1]) {
          const y = 355 + 135 * j
          box(c, x - 13, y - 10, 26, 20, 4, gold, ink)
          disc(c, x, y, 7, ink)
          c.beginPath()
          c.moveTo(x, y)
          c.bezierCurveTo(
            x + b,
            y - 60 * j,
            x - b,
            355 + j * (49 + curl * 80),
            x + curl * 9,
            355 + j * curl * 90,
          )
          for (const [col, w] of [
            [sel ? cream : ink, sel ? 22 : 16],
            [L.wires[i], 11],
            ['#ffffff55', 3],
          ]) {
            c.strokeStyle = col
            c.lineWidth = w
            c.stroke()
          }
        }
        disc(c, x, 250, 5, gone ? ink : Math.sin(this.t * 5 + i) > 0 ? gold : colors[0], ink)
        if (!gone) badge(c, i + 1, x, 456, 28, sel ? gold : cream, 26, 16)
      }
      this.person(c, p, 58, 601, 0.85, this.snip ? 'action' : 'nerves', {
        hands: this.sel >= 0 ? [null, [29, 1]] : null,
      })
      this.person(c, 1 - p, 338, 110, 0.75, 'nerves', { angle: Math.PI })
      badge(c, 'RISIKO · 1 VON ' + (8 - this.cut.size), 178, 111, 172, gold, 41, 21)
      badge(
        c,
        this.sel < 0 ? 'Kabel wählen' : 'SCHNEIDEN',
        200,
        577,
        184,
        this.sel < 0 ? cream : gold,
        57,
        22,
      )
      if (this.sel >= 0) {
        const x = L.x + L.step * this.sel
        local(c, x, 355, Math.PI / 2, () => {
          for (const d of [-1, 1]) {
            line(c, [-30, d * 10, 22, this.snip ? 0 : -10 * d], cream, 5)
            disc(c, -30, d * 10, 8, null, '#f55633', 5)
          }
          screw(c, 0, 0)
          line(c, [-58, 28, -39, 0], ink, 22)
          line(c, [-58, 28, -39, 0], dark[p], 17)
          paw(c, this.ids[p], -40, 0, 12)
        })
      }
      if (this.pop) {
        const v = Math.min(1, (this.t - this.at) * 4),
          h = 432 - v * 140 + Math.sin(this.t * 22) * 6
        for (let i = 0; i < 8; i++) oval(c, 200, 436 - ((436 - h) * i) / 8, 32, 8, null, gold, 5)
        head(c, 3, 200, h, 145, 'surprise')
        if (this.cut.size === 7) badge(c, 'Nur das letzte Kabel blieb!', 200, 504, 261)
      }
    })
  }
}
