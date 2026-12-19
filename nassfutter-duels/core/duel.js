import { colors, cream, ink, gold, local, txt, box, disc, layer } from './paint.js'
import { actor, head } from '../characters/actors.js'

const handActions = new Set([
  'hockey',
  'pong',
  'place',
  'flick',
  'tanks',
  'pull',
  'draw',
  'abort',
  'radio',
  'cue',
  'archery',
  'snip',
])
export class Duel {
  constructor(opts) {
    Object.assign(this, opts)
    this.t = 0
    this.score = [0, 0]
    this.turn = this.first
    this.moods = [null, null]
    this.contacts = [null, null]
    this.actions = [null, null]
    this.fingers = [null, null]
    this.reactions = [null, null]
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
    this.celebration = null
    this.contacts.fill(null)
    this.actions.fill(null)
    this.fingers.fill(null)
    this.reactions.fill(null)
    this.pressed = null
    this.destroyed = true
  }
  // Zugspiele bestätigen erst beim Loslassen. Abbruch, Drehung und verlorener Capture
  // verwerfen das vorgemerkte Ziel. Reaktionsspiele verarbeiten weiterhin pointerdown.
  confirmTap(k, p, x, y) {
    if (k === 'cancel') {
      this.pressed = null
      return false
    }
    if (this.after || this.paused || this.done || this.destroyed || p !== this.turn) return false
    if (k === 'down') this.pressed = { p, x, y }
    if (k !== 'up') return false
    const start = this.pressed
    this.pressed = null
    return start?.p === p && Math.hypot(x - start.x, y - start.y) < 18
  }
  sound(k, a = 1, p = this.turn) {
    this.audio.fx(k, a, p)
  }
  // Die Simulation setzt den Zeitpunkt. Zeichnen oder Auslassen eines Frames spielt keinen Ton ab.
  contactFX(p, kind, x, y, intensity = 1, sound = null) {
    const event = { p, kind, x, y, intensity: Math.max(0, Math.min(1, intensity)), t: this.t }
    this.contacts[p] = event
    // Ein Banden- oder Kugelkontakt verlängert die Stossbewegung der Hand nicht.
    if (handActions.has(kind)) this.actions[p] = event
    if (sound && event.intensity) this.sound(sound, event.intensity, p)
    return event
  }
  react(p, kind, duration = 0.38) {
    this.reactions[p] = { kind, t: this.t, duration }
  }
  mood(p, name, d = 0.55) {
    this.moods[p] = [name, this.t + d]
  }
  pose(p, defaultPose = 'idle') {
    const r = this.reactions[p]
    if (r && this.t < r.t + r.duration && defaultPose !== 'action' && defaultPose !== 'soot') {
      if (r.kind === 'save' || r.kind === 'rebound') return 'surprise'
      if (r.kind === 'fumble') return 'fail'
      if (r.kind === 'near') return 'nerves'
      if (r.kind === 'close') return 'joy'
    }
    const m = this.moods[p]
    return m && m[1] > this.t ? m[0] : defaultPose
  }
  person(c, p, x, y, s, state = 'idle', o = {}) {
    actor(c, this.ids[p], p, x, y, s, this.t, this.pose(p, state), this.meta.id, {
      ...o,
      contact: this.actions[p],
      reaction: this.reactions[p],
      track: o.track ?? this.tracks[p],
      reduced: this.reduced,
    })
  }
  burst(x, y, col = gold, n = 15) {
    if (this.reduced) return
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
    const pending = () => {
      if (this.after !== pending || this.destroyed || this.done) return
      this.after = null
      cb()
    }
    this.after = pending
  }
  finish(winner, stat) {
    if (this.done || this.destroyed) return
    this.done = true
    this.celebration = null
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
    this.reactions.fill(null)
    this.mood(p, 'roundWin', 2)
    this.mood(1 - p, 'roundLoss', 2)
    this.audio.voice(this.ids[p])
    this.audio.voice(this.ids[1 - p], false)
    this.sound('goal', 1, p)
  }
  point(p, max, reset, stat, delay = 1.2) {
    if (this.done || this.destroyed || this.after) return
    if (p >= 0) {
      this.score[p]++
      this.celebration = { p, at: this.t + Math.min(0.38, delay / 2) }
    } else this.sound('draw')
    this.wait(delay, () => {
      if (this.score[p] >= max) this.finish(p, stat)
      else {
        this.moods.fill(null)
        this.reactions.fill(null)
        reset()
      }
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
    this.animate?.(dt)
    if (this.celebration && this.t >= this.celebration.at) {
      const { p } = this.celebration
      this.celebration = null
      this.celebrate(p)
    }
    if (this.after) {
      if (this.t + 1e-10 >= this.until) this.after()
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
      locked = this.after || this.flight || this.moving,
      col = colors[p]
    local(c, p ? w : 0, p ? 0 : this.h, p * Math.PI, () => {
      box(c, 0, -59, w, 59, 0, '#0a192af7')
      box(c, 0, -60, w, 3, 0, active && !locked ? col : '#395062')
      if (active && this.fingers[p]) disc(c, 30, -30, 25, null, col, 2.5)
      head(c, this.ids[p], 30, -30, 52, this.pose(p), 0, this.reduced ? 1 : this.t, this.tracks[p].face)
      txt(c, this.labels[p], 99, -40, 18, col, 83)
      txt(
        c,
        this.sub?.(p) ??
          (this.meta.live ? this.meta.levels[this.level] : active ? (locked ? 'LÄUFT' : 'AM ZUG') : 'WARTET'),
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
      const hint = this.hint?.(p) ?? (active ? this.meta.hint : 'Du bist gleich dran')
      const label = this.after && hint === this.meta.hint ? 'Auswertung …' : hint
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
    // Der Ring behält beim Überqueren der Mitte die Farbe und Ausrichtung seines Platzes.
    if (this.meta.live && !this.after)
      for (let p = 0; p < 2; p++) {
        const finger = this.fingers[p]
        if (!finger) continue
        local(c, finger.x, finger.y, p * Math.PI, () => {
          disc(c, 0, 0, 21, null, '#07132088', 4)
          disc(c, 0, 0, 21, null, colors[p], 2)
          disc(c, 0, -23, 8, colors[p], ink, 1.5)
          txt(c, p + 1, 0, -22, 12, ink)
        })
      }
    this.hud(c, 0)
    this.hud(c, 1)
    if (this.cursor && this.cursor.player === this.turn)
      disc(c, this.cursor.x, this.cursor.y, 10, '#fff4', cream, 2)
    c.restore()
  }
}
