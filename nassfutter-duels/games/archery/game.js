import {
  ink,
  cream,
  gold,
  colors,
  oval,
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
import { smooth } from '../../characters/motion.js'
import { Flight, crossing, rectangle } from '../shared/flight.js'
import levels from './levels.js'
const lake = 290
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
  target(t) {
    if (t === undefined && this.frozen != null) return this.frozen
    return this.L.target[1] + this.L.amplitude * Math.sin(1.65 * ((t ?? this.t) - this.origin))
  }
  firstImpact(b, dt) {
    const tx = this.L.target[0]
    let kind = 'target',
      time = b.x >= tx ? 0 : crossing(b.x - tx, b.vx, this.wind, dt)
    for (const block of this.L.blocks) {
      const t = rectangle(b, this.wind, dt, ...block)
      if (t < time) {
        kind = 'wall'
        time = t
      }
    }
    // Die beiden Stege beginnen auf Höhe 306. Dazwischen liegt am Bergsee Wasser.
    const platform = Math.min(
      rectangle(b, this.wind, dt, 0, 306, 153, 54),
      rectangle(b, this.wind, dt, 556, 306, 164, 54),
    )
    const surface = this.level === 2 ? lake : 345,
      ground = rectangle(b, this.wind, dt, 153, surface, 403, 360 - surface)
    if (platform < time) {
      kind = 'wood'
      time = platform
    }
    if (ground < time) {
      kind = this.level === 2 ? 'water' : 'ground'
      time = ground
    }
    return time === Infinity ? null : { time, kind }
  }
  impact(b, hit = this.firstImpact(b, 0), time = this.t) {
    if (!hit || this.after || this.done) return false
    const { x, y } = b,
      p = this.turn,
      target = this.target(time),
      d = hit.kind === 'target' ? Math.abs(y - target) : 1000 + len(x - this.L.target[0], y - target)
    this.frozen = target
    this.dist[p] = d
    this.points = rings(d)
    this.score[p] += this.points
    const kind = hit.kind === 'target' && !this.points ? 'miss' : hit.kind
    const sound = { wall: 'wall', target: 'hit', miss: 'fail', water: 'water' }[kind] ?? 'drop'
    this.recordImpact(b, kind, time, sound)
    this.mood(p, this.points ? 'success' : 'fail', 1.1)
    if (d >= 50 && d < 60) this.react(p, 'near')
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
      this.frozen = null
      this.origin = this.t
      this.next()
    })
    return true
  }
  feedback(c, wide) {
    const x = wide ? 368 : 200,
      y = wide ? 196 : 309
    // Bei Mauer oder Wasser bleibt der Einschlag sichtbar. Am Rand zeigt die Lupe auch knappe Fehlschüsse.
    if (this.dist[this.turn] < 60) {
      disc(c, x, y, 68, ink, gold)
      this.targetArt(c, x, y)
      disc(c, x, y + this.mark[1] - this.frozen, 4, ink, cream)
      badge(c, this.points ? '+' + this.points + ' Punkte' : 'Knapp vorbei', x, y + 83, 128)
    } else {
      const label = { wall: 'Mauer', water: 'Im See', wood: 'Steg', ground: 'Boden', miss: 'Vorbei' }
      badge(c, label[this.hit.kind] + ' · 0 Punkte', wide ? 205 : 96, wide ? 104 : 234, 156)
    }
  }
  targetArt(c, x, y) {
    for (let r = 5; r > 0; r--)
      disc(c, x, y, r * 10, ['#ffcf44', '#eb5643', '#4bb6de', '#293642', cream][r - 1], ink, 1.5)
  }
  scene(c) {
    const [tx] = this.L.target,
      ty = this.frozen ?? this.target(),
      p = this.turn
    if (this.level === 2) {
      box(c, 153, lake, 403, 360 - lake, 0, '#266b9bb5')
      line(c, [153, lake, 556, lake], '#acfcff', 2)
      for (let i = 0; i < 18; i++) {
        const u = 170 + ((i * 43) % 364) + Math.sin((this.reduced ? 0 : this.t * 2) + i) * 13,
          v = 290 + ((i * 11) % 68)
        line(c, [u, v, u + 35, v], '#fff9', 3)
      }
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
      [
        480,
        89,
        480 + (wind ? wind * 1.45 : 8),
        wind ? 99 + Math.sin(this.reduced ? 0 : this.t * 5) * 4 : 117,
        480,
        110,
      ],
      '#f54d3c',
      cream,
      1,
    )
    this.person(c, 1 - p, 679, 264, 0.68, 'idle', {
      look: clamp(((this.flight?.x ?? tx) - 679) / 130, -1, 1),
    })
    this.archerArt(c, p, false)
  }
  panel(c, p) {
    // Nahaufnahme mit denselben Handzielen, aber unabhängigem Posenverlauf.
    local(
      c,
      81,
      539,
      0,
      () => {
        c.translate(-62, -243)
        this.archerArt(c, p, true)
      },
      1.22,
    )
  }
  bowPose() {
    const [x, y] = this.source(),
      ang = this.aim[0],
      dx = Math.cos(ang),
      dy = -Math.sin(ang),
      age = this.release ? this.t - this.launched : 1,
      released = !!(this.flight || this.mark),
      draw = this.held || released ? (this.strength ?? 0) : 0.2
    const length = 29 + 23 * draw
    const t = this.reduced ? 1 : age
    const recover = released ? smooth(0.08, 0.39, t) : 0
    const snap = released && !this.reduced ? Math.sin(65 * t) * Math.exp(-12 * t) : 0
    const tension = released ? draw * (1 - smooth(0, 0.045, t)) : draw
    const string = released ? 12 + (length - 23) * (1 - smooth(0, 0.04, t)) - 8 * snap : length - 11
    const pull = released ? 12 * smooth(0, 0.065, t) : 0
    const load = this.reduced || this.held || released ? 1 : smooth(0, 0.28, this.t - this.origin)
    const handX = x - (length + pull) * dx,
      handY = y - (length + pull) * dy
    const restX = released ? 33 : 25,
      restY = released ? 262 : 228
    const reach = load * (1 - recover)
    return {
      x,
      y,
      ang,
      length,
      tension,
      string,
      released,
      load,
      grip: [x - 11 * dx, y - 11 * dy],
      wrist: [restX + (handX - restX) * reach, restY + (handY - restY) * reach],
    }
  }
  archerArt(c, p, panel) {
    const pose = this.bowPose(),
      { ang, length, tension, string, grip, wrist } = pose,
      r = (this.ids[p] === 3 ? 38 : 47) - 6 * tension,
      tip = -9 - 9 * tension,
      hand = ([u, v]) => [(u - 62) / 1.03, (v - 243) / 1.03]
    this.person(c, p, 62, 243, 1.03, this.flight ? 'focus' : panel ? 'ready' : this.held ? 'focus' : 'idle', {
      look: 1,
      stance: 5,
      lean: -3 * tension,
      hands: [hand(wrist), hand(grip)],
      track: panel ? this.panelTracks[p] : this.tracks[p],
    })
    local(c, ...grip, -ang, () => {
      line(c, [tip, -r, -string, 0, tip, r], ink, 3.8)
      line(c, [tip, -r, -string, 0, tip, r], cream, 1.9)
      c.beginPath()
      c.moveTo(tip, -r)
      c.quadraticCurveTo(3 + 7 * tension, -r * 0.61, 0, 0)
      c.quadraticCurveTo(3 + 7 * tension, r * 0.61, tip, r)
      c.strokeStyle = ink
      c.lineWidth = 9
      c.stroke()
      c.strokeStyle = gold
      c.lineWidth = 5
      c.stroke()
      box(c, -3, -7, 6, 14, 2, '#79462c', ink, 1)
    })
    if (!pose.released) {
      // Der Pfeil kommt aus dem Köcher. Erst am Ende des Bogens liegt die Nocke auf der Sehne.
      const a = -ang - (1 - pose.load) * 0.94
      this.arrowArt(c, wrist[0] + length * Math.cos(a), wrist[1] + length * Math.sin(a), a, length)
    }
  }
  arrowArt(c, x, y, angle, length = 29 + 23 * (this.strength ?? 0), scale = 1) {
    local(
      c,
      x,
      y,
      angle,
      () => {
        line(c, [-length, 0, -4, 0], ink, 4)
        line(c, [-length, 0, -5, 0], gold, 2)
        path(c, [0, 0, -9, -4, -9, 4], ink)
        line(c, [-length + 2, -4, -length + 8, 0, -length + 2, 4], colors[this.turn], 3)
      },
      scale,
    )
  }
  impactArt(c, { x, y, kind, angle }, age) {
    if (kind === 'water') {
      const r = this.reduced ? 16 : 5 + 38 * Math.min(0.8, age)
      oval(c, x, y, r, r / 4, '#72d7ff75', cream, 2)
    } else if (kind !== 'miss') {
      const vibration = this.reduced ? 0 : 0.18 * Math.sin(87 * age) * Math.exp(-10 * age)
      this.arrowArt(c, x, y, angle + vibration)
      disc(c, x, y, 3, ink, cream, 1)
    } else disc(c, x, y, 5, '#dc5454', cream, 2)
  }
}
