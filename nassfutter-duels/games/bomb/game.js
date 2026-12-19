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
  wood,
  screw,
  badge,
  backdrop,
} from '../../core/paint.js'
import { paw, head } from '../../characters/actors.js'
import { smooth } from '../../characters/motion.js'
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
    this.cutAt = null
    this.selectedAt = null
  }
  aperture() {
    if (!this.snip) return this.sel >= 0 ? 1 : 0
    return 1 - smooth(0, 0.26, this.t - this.closing)
  }
  springHeight() {
    const t = this.t - this.at
    return this.reduced ? 1 : 1 - Math.exp(-7.8 * t) * (Math.cos(18 * t) + (7.8 / 18) * Math.sin(18 * t))
  }
  hint(p) {
    return this.pop
      ? 'Konfetti!'
      : this.after
        ? this.snip
          ? 'Schere schliesst'
          : 'Geschafft!'
        : p !== this.turn
          ? 'Abwarten'
          : this.sel < 0
            ? 'Kabel antippen'
            : 'Schnitt bestätigen'
  }
  input(k, p, x, y) {
    if (!this.confirmTap(k, p, x, y)) return
    if (p) {
      x = 400 - x
      y = 720 - y
    }
    if (y >= 204 && y <= 504) {
      const i = Math.round((x - L.x) / L.step)
      if (i >= 0 && i < 8 && !this.cut.has(i)) {
        this.selectedAt = this.t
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
    this.closing = this.t
    this.mood(p, 'action', 0.33)
    this.wait(0.26, () => {
      const x = L.x + i * L.step
      this.contactFX(p, 'snip', p ? 400 - x : x, p ? 365 : 355, 1, 'snip')
      this.cutAt = this.t
      this.sel = -1
      this.snip = false
      if (i === this.secret) {
        this.trigger(1 - p)
        return
      }
      this.cut.add(i)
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
    this.popFX = false
    this.mood(1 - winner, 'surprise', 0.38)
    this.sound('spring')
    this.sound('go')
    this.point(winner, 2, () => this.reset(), this.n + ' Schnitte · ' + this.round + ' Runden', 1.65)
  }
  animate() {
    if (this.pop && !this.popFX && this.t - this.at >= 0.075) {
      this.popFX = true
      const h = 432 - 140 * this.springHeight()
      this.burst(200, this.turn ? 720 - h : h, L.wires, 74)
    }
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
          gone = this.cut.has(i) || (i === this.last && this.cutAt !== null && this.pop),
          sel = this.sel === i
        const age = this.t - this.cutAt
        const curl = !gone
          ? 0
          : this.reduced || this.last !== i || age > 0.5
            ? 1
            : 1 - Math.exp(-11 * age) * Math.cos(23 * age)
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
        disc(c, x, 250, 5, gone ? ink : this.reduced || Math.sin(this.t * 5 + i) > 0 ? gold : colors[0], ink)
        if (!gone) badge(c, i + 1, x, 456, 28, sel ? gold : cream, 26, 16)
      }
      const retreat = this.cutAt === null ? 1 : smooth(0.035, 0.18, this.t - this.cutAt)
      const tool = this.sel >= 0 ? this.sel : retreat < 1 ? this.last : -1
      this.person(c, p, 58, 601, 0.85, this.snip ? 'action' : 'nerves', {
        hideHands: tool >= 0 ? [false, true] : null,
        look: tool < 0 ? 0.6 : (L.x + tool * L.step - 58) / 210,
      })
      this.person(c, 1 - p, 338, 110, 0.75, 'nerves', { angle: Math.PI })
      badge(c, 'RISIKO · 1 VON ' + (8 - this.cut.size), 178, 111, 172, gold, 41, 21)
      badge(
        c,
        this.pop
          ? 'Konfetti!'
          : this.snip
            ? 'Schnitt …'
            : this.after
              ? 'Geschafft!'
              : this.sel < 0
                ? 'Kabel wählen'
                : 'SCHNEIDEN',
        200,
        577,
        184,
        this.sel < 0 ? cream : gold,
        57,
        22,
      )
      if (tool >= 0) {
        const x = L.x + L.step * tool
        const approach = this.reduced
          ? 0
          : this.sel < 0
            ? retreat
            : 1 - smooth(0, 0.1, this.t - this.selectedAt)
        const open = this.aperture()
        // Drehpunkt seitlich des Kabels. Die beiden Schneiden schliessen genau bei (x, 355).
        const dir = x < 200 ? 1 : -1
        local(c, x + dir * (15 + 27 * approach), 355 + 16 * approach, dir > 0 ? Math.PI : 0, () => {
          c.globalAlpha *= 1 - approach
          line(c, [-56, -dir * 29, -33, 0], ink, 22)
          line(c, [-56, -dir * 29, -33, 0], dark[p], 17)
          line(c, [-45, -dir * 15, -42, -dir * 11], colors[p], 17)
          for (const d of [-1, 1]) {
            local(c, 0, 0, d * open * 0.41, () => {
              line(c, [-29, -d * 7, 0, 0, 30, 0], ink, 9)
              line(c, [-29, -d * 7, 0, 0, 30, 0], d > 0 ? cream : '#acccdb', 5)
              disc(c, -29, -d * 7, 7, null, '#f55633', 5)
            })
          }
          screw(c, 0, 0)
          paw(c, this.ids[p], -38, 0, 12, dir * (1 - open) * 0.35)
        })
      }
      if (this.pop) {
        const h = 432 - this.springHeight() * 140
        for (let i = 0; i < 8; i++) oval(c, 200, 436 - ((436 - h) * i) / 8, 32, 8, null, gold, 5)
        head(c, 3, 200, h, 145, 'surprise')
        if (this.cut.size === 7) badge(c, 'Nur das letzte Kabel blieb!', 200, 504, 261)
      }
    })
  }
}
