import { colors, cream, ink, gold, local, txt, box, disc, layer } from './paint.js'
import { actor, head } from '../characters/actors.js'

export class Duel {
  constructor(opts) {
    Object.assign(this, opts)
    this.t = 0
    this.score = [0, 0]
    this.turn = this.first
    this.moods = [null, null]
    this.tracks = [{}, {}]
    this.reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this.w = 400
    this.h = 720
    this.particles = []
    this.previousScore = []
    this.scoredAt = [-1, -1]
    this.keys = new Set()
    this.stamp = 0
  }
  init() {
    this.reset?.()
  }
  start() {
    this.sound('start')
  }
  pause() {
    this.paused = true
    this.keys.clear()
  }
  resume() {
    this.paused = false
  }
  destroy() {
    this.keys.clear()
    this.bg = null
    this.particles.length = 0
    this.after = null
    this.destroyed = true
  }
  sound(k, a = 1, p = this.turn) {
    this.audio.fx(k, a, p)
  }
  mood(p, name, d = 0.55) {
    this.moods[p] = [name, this.t + d]
  }
  pose(p, defaultPose = 'idle') {
    const m = this.moods[p]
    return m && m[1] > this.t ? m[0] : defaultPose
  }
  person(c, p, x, y, s, state = 'idle', o = {}) {
    actor(c, this.ids[p], p, x, y, s, this.t, this.pose(p, state), this.meta.id, {
      ...o,
      track: o.track ?? this.tracks[p],
      reduced: this.reduced,
    })
  }
  burst(x, y, col = gold, n = 15) {
    for (let i = 0; i < n; i++) {
      let a = i * 2.4
      this.particles.push({
        x,
        y,
        v: Math.sin(a) * (45 + i * 3),
        u: -80 + Math.cos(a) * 120,
        life: 0.64 + (i % 4) * 0.12,
        col: Array.isArray(col) ? col[i % col.length] : col,
      })
    }
  }
  wait(delay, cb) {
    this.until = this.t + delay
    this.after = cb
  }
  finish(winner, stat) {
    if (this.done) return
    this.done = true
    this.after = null
    this.complete({
      winner,
      score: this.score.slice(),
      stat,
      replay: this.replay?.(),
      reveal: this.reveal?.(),
    })
  }
  celebrate(p) {
    if (p < 0) return
    this.mood(p, 'roundWin', 2)
    this.mood(1 - p, 'roundLoss', 2)
    this.audio.voice(this.ids[p])
    this.audio.voice(this.ids[1 - p], false)
    this.sound('goal', 1, p)
  }
  point(p, max, reset, stat, delay = 1.2) {
    if (p >= 0) {
      this.score[p]++
      this.celebrate(p)
    } else this.sound('draw')
    this.wait(delay, () => {
      if (this.score[p] >= max) this.finish(p, stat)
      else reset()
    })
  }
  update(dt) {
    if (this.paused || this.done || this.destroyed) return
    this.t += dt
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const q = this.particles[i]
      q.x += q.v * dt
      q.y += q.u * dt
      q.u += 320 * dt
      q.life -= dt
      if (q.life <= 0) this.particles.splice(i, 1)
    }
    if (this.after) {
      if (this.t >= this.until) {
        const f = this.after
        this.after = null
        f()
      }
      return
    }
    this.step?.(dt)
  }
  back(c, draw) {
    if (!this.bg) this.bg = layer(this.w, this.h, draw)
    c.drawImage(this.bg, 0, 0, this.w, this.h)
  }
  hud(c, p) {
    const w = this.w,
      active = this.meta.live || p === this.turn,
      col = colors[p]
    local(c, p ? w : 0, p ? 0 : this.h, p * Math.PI, () => {
      box(c, 0, -59, w, 59, 0, '#0a192af7')
      box(c, 0, -60, w, 3, 0, active ? col : '#395062')
      head(c, this.ids[p], 30, -30, 52, this.pose(p), 0, this.reduced ? 1 : this.t, this.tracks[p].face)
      txt(c, this.labels[p], 99, -40, 18, col, 83)
      txt(
        c,
        this.sub?.(p) ?? (this.meta.live ? this.meta.levels[this.level] : active ? 'AM ZUG' : 'WARTET'),
        99,
        -18,
        14,
        cream,
        83,
      )
      if (this.previousScore[p] !== this.score[p]) {
        if (this.previousScore[p] !== undefined) this.scoredAt[p] = this.t
        this.previousScore[p] = this.score[p]
      }
      const flash = this.reduced ? 0 : Math.max(0, 1 - (this.t - this.scoredAt[p]) / 0.52)
      const pop = Math.sin(flash * Math.PI) * flash
      box(c, 146, -50, 43, 42, 7, ink, flash > 0.22 ? gold : col, 1.5 + pop * 2)
      box(c, 148, -48, 39, 18, 5, '#ffffff0d')
      txt(c, this.score[p], 167, -28 - pop * 3, 29 + pop * 6, flash > 0.22 ? cream : col, 37)
      const label = this.hint?.(p) ?? (active ? this.meta.hint : 'Du bist gleich dran')
      txt(c, label, (w + 139) / 2, -28, 17, active ? cream : '#98b1c3', w - 258)
    })
  }
  render(c) {
    c.save()
    c.lineJoin = c.lineCap = 'round'
    this.draw(c)
    if (!this.reduced)
      for (const q of this.particles)
        local(c, q.x, q.y, q.life * 8, () => {
          c.globalAlpha *= Math.min(1, q.life * 4)
          c.scale(0.42 + 0.58 * Math.abs(Math.cos(q.life * 10 + q.v)), 1)
          box(c, -2, -4, 5, 9, 1, q.col)
          box(c, -2, -4, 1.4, 8, 1, '#ffffff80')
        })
    this.hud(c, 0)
    this.hud(c, 1)
    if (this.cursor && this.cursor.player === this.turn)
      disc(c, this.cursor.x, this.cursor.y, 10, '#fff4', cream, 2)
    c.restore()
  }
}
