import {
  ink,
  cream,
  gold,
  box,
  disc,
  grad,
  path,
  line,
  local,
  clamp,
  len,
  wood,
  badge,
} from '../../core/paint.js'
import { paw } from '../../characters/actors.js'
import { Flight } from '../shared/flight.js'
import levels from './levels.js'
export function rings(distance) {
  return Math.max(0, 10 - 2 * Math.floor(distance / 10))
}
export default class Archery extends Flight {
  setup() {
    this.archer = true
    this.L = levels[this.level]
    this.dist = []
    this.hits = [0, 0]
    this.aims = [
      [0.36, 545],
      [0.36, 545],
    ]
    this.origin = 0
  }
  source() {
    return this.L.start
  }
  target() {
    return this.L.target[1] + this.L.amplitude * Math.sin(1.65 * (this.t - this.origin))
  }
  impact({ x, y }) {
    const wall = this.L.blocks.some(([u, v, w, h]) => x >= u && x <= u + w && y >= v && y <= v + h)
    const crossed = x >= this.L.target[0]
    if (!wall && !crossed && y < 345) return false
    const p = this.turn,
      target = this.target(),
      d = crossed ? Math.abs(y - target) : 1000 + len(x - this.L.target[0], y - target)
    this.mark = [x, y]
    this.hitTime = this.t
    this.frozen = target
    this.dist[p] = d
    this.points = rings(d)
    this.score[p] += this.points
    this.mood(p, this.points ? 'success' : 'fail', 1.1)
    this.sound(wall ? 'wall' : this.points ? 'hit' : this.level === 2 ? 'water' : 'drop')
    if (this.points) this.hits[p]++
    this.wait(1.18, () => {
      if (this.shots >= 10 && this.shots % 2 === 0) {
        const delta = this.shots === 10 ? this.score[0] - this.score[1] : this.dist[1] - this.dist[0]
        if (Math.abs(delta) > 0.00001) {
          const winner = Number(delta < 0)
          this.finish(
            winner,
            this.hits.join(' · ') +
              ' Treffer' +
              (this.shots > 10
                ? ' · Stechen ' + this.dist.map((d) => (d < 1000 ? d.toFixed(1) : '–')).join(' / ')
                : ''),
          )
          return
        }
      }
      this.origin = this.t
      this.next()
    })
    return true
  }
  feedback(c, wide) {
    const x = wide ? 368 : 200,
      y = wide ? 196 : 309
    disc(c, x, y, 68, ink, gold)
    this.targetArt(c, x, y)
    if (this.dist[this.turn] <= 50) disc(c, x, y + this.mark[1] - this.frozen, 4, ink, cream)
    badge(c, '+' + this.points + ' Punkte', x, y + 83, 128)
  }
  targetArt(c, x, y) {
    for (let r = 5; r > 0; r--)
      disc(c, x, y, r * 10, ['#ffcf44', '#eb5643', '#4bb6de', '#293642', cream][r - 1], ink, 1.5)
  }
  scene(c) {
    const [x, y] = this.source(),
      [tx] = this.L.target,
      ty = this.mark ? this.frozen : this.target(),
      p = this.turn
    if (this.level === 2)
      for (let i = 0; i < 18; i++) {
        const u = 170 + ((i * 43) % 364) + Math.sin(this.t * 2 + i) * 13,
          v = 290 + ((i * 11) % 68)
        line(c, [u, v, u + 35, v], '#fff9', 3)
      }
    wood(c, 0, 306, 153, 54)
    wood(c, 556, 306, 164, 54)
    for (const [u, v, w, h] of this.L.blocks) {
      box(c, u, v, w, h, 2, grad(c, u, v, u + w, v, '#544353', '#cfac84', '#755953'), ink)
      for (let j = 18; j < h; j += 18) line(c, [u, v + j, u + w, v + j], ink, 1)
    }
    line(c, [tx, ty, tx - 22, 304], ink, 8)
    line(c, [tx, ty, tx + 22, 304], '#834829', 9)
    this.targetArt(c, tx, ty)
    const wind = this.wind
    line(c, [480, 186, 480, 88], ink, 3)
    path(
      c,
      [480, 89, 480 + (wind ? wind * 1.45 : 8), wind ? 99 + Math.sin(this.t * 5) * 4 : 117, 480, 110],
      '#f54d3c',
      cream,
      1,
    )
    const draw = this.held ? this.strength : this.flight ? 0 : 0.2,
      ang = this.aim[0],
      r = this.ids[p] === 3 ? 37 : 46
    this.person(c, 1 - p, 680, 257, 0.7, 'idle', { look: -1 })
    const nock = 16 + draw * 30,
      pulling = [(x - 62 - nock * Math.cos(ang)) / 1.03, (y - 243 + nock * Math.sin(ang)) / 1.03]
    const load = !this.held && !this.flight && !this.mark ? clamp((this.t - this.origin) * 3, 0, 1) : 1
    const wrist = [-33 + (pulling[0] + 33) * load, -20 + (pulling[1] + 20) * load]
    this.person(c, p, 62, 243, 1.03, this.flight ? 'focus' : this.held ? 'ready' : 'idle', {
      look: 1,
      stance: 5,
      hands: [this.flight ? [-18, 0] : wrist, [(x - 62) / 1.03, (y - 243) / 1.03]],
    })
    local(c, x, y, -ang, () => {
      c.beginPath()
      c.moveTo(-14, -r)
      c.quadraticCurveTo(23, 0, -14, r)
      c.strokeStyle = ink
      c.lineWidth = 9
      c.stroke()
      c.strokeStyle = gold
      c.lineWidth = 5
      c.stroke()
      line(c, [-14, -r, -16 - draw * 30, 0, -14, r], cream, 2)
      if (load === 1 && !this.flight && !this.after) {
        line(c, [-18 - draw * 30, 0, 32 - draw * 19, 0], ink, 3)
        paw(c, this.ids[p], -16 - draw * 30, 0, 8)
      }
    })
  }
}
