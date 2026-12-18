import {
  V,
  ball,
  box,
  group,
  tube,
  bar,
  hoop,
  shadow,
  white,
  blue,
  ink,
  clamp,
  PI,
  batch,
  resort,
  stands,
  tree,
} from '../core/world.js'
import { athlete } from '../characters/athlete.js'
import { match, point, fault, count } from './tennis-rules.js'
function court(w) {
  resort(w)
  const p = group(w.scene)
  box(p, 0x179c8e, 0, -0.155, 0, 48, 0.29, 32)
  box(p, 0x1682cb, 0, -0.045, 0, 23.77, 0.09, 10.97)
  for (const d of [-1, 1]) {
    for (const y of [4.115, 5.485]) box(p, white, 0, 0.009, y * d, 23.81, 0.018, 0.075)
    box(p, white, 11.885 * d, 0.01, 0, 0.09, 0.02, 11)
    box(p, white, 6.4 * d, 0.01, 0, 0.078, 0.02, 8.23)
    box(p, white, 11.77 * d, 0.011, 0, 0.22, 0.02, 0.07)
    tube(p, ink, 0, 0.56, 6 * d, 0.11, 1.12)
    for (let j = 0; j < 10; j++) tree(p, (j - 4.5) * 4, 0, d * 14.2, 1 + (j % 4) * 0.44, j % 2 === 0)
    stands(w, 17.5 * d, 0, 17, (-PI * d) / 2)
  }
  box(p, white, 0, 0.011, 0, 12.8, 0.019, 0.078)
  for (let j = -45; j <= 45; j++) box(p, ink, 0, 0.47, j * 0.13, 0.019, 0.92, 0.019)
  for (let j = 1; j < 9; j++) box(p, ink, 0, j * 0.11, 0, 0.02, 0.02, 12)
  box(p, white, 0, 0.965, 0, 0.063, 0.095, 12)
  for (let j = 0; j < 6; j++) box(p, white, 0, j * 0.36, -6.8, 0.97, 0.06, 0.12)
  for (const d of [-1, 1]) box(p, white, d * 0.48, 1, -6.8, 0.08, 2.3, 0.1)
  box(p, blue, 0, 2.16, -6.8, 1.14, 0.23, 1)
  box(p, blue, 0, 2.55, -7.27, 1.14, 0.78, 0.1)
  batch(p)
  stands(w, 0, -10.1, 32)
}
export function create({ w, P, option, cup, training, score, flash, sound, say, done }) {
  court(w)
  const doubles = P.length === 4,
    s = match(option + 1),
    width = doubles ? 5.485 : 4.115
  const players = P.map((p, i) => {
    const a = athlete(w, p.id, 'tennis')
    a.root.rotation.y = ((i % 2 ? -1 : 1) * PI) / 2
    return Object.assign(a, { side: i % 2, swing: 0, run: 0, hand: 1, contact: new V() })
  })
  const orb = ball(w.scene, 0xe0ff17, 0, 0, 0, 0.405),
    mark = shadow(w.scene, 0, 0, 0.92, 0.61, 0.03)
  const target = hoop(w.scene, 0xffdf27, 7, 0.045, 0, 3.3, 3.3, 0.4)
  target.rotation.x = PI / 2
  target.visible = training
  const trail = Array.from({ length: 7 }, (_, i) => ball(w.scene, 0xf9ff96, 0, 0, 0, 0.23 - i * 0.028))
  const v = new V(),
    b = orb.position
  let t = 0,
    mode = '',
    timer = 0,
    server = 0,
    receiver = 0,
    bounces = 0,
    serve = false,
    spin = 0,
    cross = 0,
    armed = null,
    tries = 0,
    hits = 0,
    shot = 0
  const dir = (i) => (i % 2 ? -1 : 1)
  function hud(hint) {
    score(
      training
        ? ['Ballmaschine', hits + ' / ' + tries]
        : ['Spiele ' + s.games.join(' : '), count(s), P[server].name + ' serviert'],
      hint,
      P.map((_, i) => i),
    )
  }
  function setup() {
    shot = 0
    const diagonal = (s.points[0] + s.points[1]) % 2 ? 1 : -1
    server = s.server + (doubles && Math.floor((s.games[0] + s.games[1]) / 2) % 2 ? 2 : 0)
    players.forEach((a, i) => {
      const d = dir(i),
        side = i === server ? -1 : 1
      a.root.position.set(
        -d * (i === server ? 11.99 : doubles && i >= 2 ? 7.6 : 10.1),
        0,
        doubles ? (i >= 2 ? 2.45 : -2.45) : d * diagonal * side * 1.67,
      )
      a.run = 0
      a.swing = 0
    })
    armed = null
    mode = 'serve'
    serve = true
    bounces = 0
    const pos = players[server].root.position
    b.set(pos.x + dir(server) * 0.66, 1.42, pos.z - dir(server) * 0.63)
    receiver = 1 - s.server
    hud(s.faults ? 'Zweiter Aufschlag' : 'Zum Aufschlag wischen')
    if (training) {
      mode = 'flight'
      serve = false
      receiver = 0
      b.set(9, 1.31, 0)
      const z = Math.sin(tries * 2.37) * 3.5
      v.set(-14, 4.43, z * 0.8)
      spin = 0
      cross = -1
      target.position.z = Math.cos(tries * 1.8) * 2.49
      hud('In den gelben Kreis spielen')
    }
  }
  function stop(i, msg, badServe = false) {
    players.forEach((a, index) => {
      a.run = 0
      const scored = training ? msg === 'Zieltreffer!' : index % 2 === i
      if (!badServe || s.faults > 0) a.react(scored ? 'win' : 'loss', t + 0.045)
    })
    if (training) {
      tries++
      if (msg === 'Zieltreffer!') say('target')
      else if (msg === 'Netz') say('net')
      flash(msg, 0.8)
    } else {
      const result = badServe ? fault(s) : point(s, i)
      flash(badServe ? result : msg + ' · ' + result + ' ' + P[i].name, 1.14)
      const standing = count(s)
      let cue = 'point'
      if (result === 'Doppelfehler') cue = 'double'
      else if (badServe) cue = 'fault'
      else if (result === 'Spiel') cue = 'game'
      else if (standing === 'Einstand') cue = 'deuce'
      else if (standing.startsWith('Vorteil')) cue = 'advantage'
      else if (shot >= 7) cue = 'rally'
      else if (msg === 'Netz') cue = 'net'
      else if (msg === 'Aus') cue = 'out'
      else if (shot === 1 && i === server % 2) cue = 'ace'
      else if (msg === 'Zweimal auf') cue = 'late'
      else if (msg === 'Verpasst') cue = 'miss'
      say(cue, { priority: result === 'Spiel' || result === 'Doppelfehler' ? 2 : 1 })
      sound(badServe ? 'miss' : 'cheer')
      hud('')
    }
    mode = 'break'
    timer = 1.3
    armed = null
  }
  function swing(i, g) {
    const a = players[i],
      d = dir(i),
      pos = a.root.position
    const side = (b.z - pos.z) * -d >= 0 ? 1 : -1
    a.swing = 0.36
    a.hand = side
    a.height = b.y
    a.contact.set((b.z - pos.z) * -d, b.y - 0.76, (b.x - pos.x) * d)
    const error = (b.x - pos.x) * d - 0.71
    if (!serve && (Math.abs(error) > 1.62 || Math.abs(b.z - pos.z) > 1.59 || b.y > 2.72 || b.y < 0.03))
      return
    if (serve) {
      b.y = 2.13
      a.height = b.y
      a.contact.y = b.y - 0.76
    }
    const lob = g.dy > 0.48,
      cut = g.dy < -0.065
    spin = lob ? 0 : cut ? -1 : g.dy > 0.13 ? 1 : 0
    const force = clamp(g.dist / (0.19 + g.age), 0, 1.7)
    const depth = serve ? 4.52 + force * 0.93 : 6.73 + force * 2.56
    const goalZ = serve
      ? -Math.sign(pos.z || 1) * 1.76 + g.dx * 8
      : clamp(g.dx * 13 + error * 1.48, -6.4, 6.4)
    const duration = (Math.abs(b.x) + depth) / (lob ? 10.3 : 12.9 + force * 3.8)
    const gravity = 9.81 + spin * 1.62
    v.set(
      (depth * d - b.x) / duration,
      (0.18 - b.y) / duration + 0.5 * gravity * duration,
      (goalZ - b.z) / duration,
    )
    if (serve && Math.sign(goalZ) === Math.sign(pos.z)) v.z = (pos.z - b.z) / duration
    bounces = 0
    receiver = 1 - (i % 2)
    mode = 'flight'
    cross = d
    shot++
    sound('tennis', -d * 0.53)
    hud(
      (cut ? 'Slice' : lob ? 'Lob' : spin ? 'Topspin' : 'Gerade') +
        ' · ' +
        (receiver ? 'Rechts' : 'Links') +
        ' am Ball',
    )
  }
  function input(type, g) {
    if (type !== 'up' || mode === 'break' || armed) return
    const i = training ? 0 : (g.key?.player ?? (g.u < 0.5 ? 0 : 1) + (doubles && g.v > 0.5 ? 2 : 0))
    if (!players[i] || players[i].swing > 0.08 || g.dist < 0.024) return
    if (mode === 'serve' ? i !== server : i % 2 !== receiver || b.x * dir(i) > -2) return
    if (mode === 'flight' && serve && bounces === 0) return
    armed = { i, g, delay: 0.047 }
  }
  setup()
  return {
    input,
    step(dt) {
      t += dt
      for (const a of players) a.swing = Math.max(0, a.swing - dt)
      if (mode === 'break') {
        if ((timer -= dt) <= 0) {
          if (s.winner !== null)
            return done(
              P.map((_, i) => s.games[i % 2]),
              'Tennis',
            )
          setup()
        }
        return
      }
      if (armed && (armed.delay -= dt) <= 0) {
        swing(armed.i, armed.g)
        armed = null
      }
      if (mode === 'serve') return
      const old = b.x
      v.y -= (9.81 + spin * 1.62) * dt
      b.addScaledVector(v, dt)
      orb.rotation.z -= dt * cross * (12 + spin * 15)
      for (const [i, a] of players.entries()) {
        a.run = 0
        if (i % 2 !== receiver) continue
        const pos = a.root.position,
          time = clamp((pos.x - b.x) / v.x, 0, 1.9)
        let z = b.z + v.z * time + dir(i) * 0.67
        if (doubles) z = i < 2 ? Math.min(z, -0.32) : Math.max(z, 0.32)
        const dz = clamp(z - pos.z, -4.8 * dt, 4.8 * dt)
        pos.z += dz
        a.run = (Math.abs(dz) / dt) * 0.18
        a.slide = ((-dir(i) * dz) / dt) * 0.19
      }
      if (old * b.x <= 0 && b.y < 1.105) {
        sound('net')
        return stop(receiver, 'Netz', serve)
      }
      if (b.y < 0.18 && v.y < 0) {
        sound('bounce', clamp(b.x / 18, -0.67, 0.67))
        bounces++
        if (bounces === 1) {
          if (training && receiver === 1) {
            const yes = Math.hypot(b.x - 7, b.z - target.position.z) < 1.59
            if (yes) hits++
            return stop(0, yes ? 'Zieltreffer!' : 'Weiter üben')
          }
          if (
            b.x * cross <= 0 ||
            Math.abs(b.x) > (serve ? 6.4 : 11.885) ||
            Math.abs(b.z) > (serve ? 4.115 : width) ||
            (serve && Math.sign(b.z) === Math.sign(players[server].root.position.z))
          )
            return stop(receiver, 'Aus', serve)
          serve = false
          v.y *= -0.72
          v.x *= 0.82 + spin * 0.1
          b.y = 0.18
        } else return stop(1 - receiver, 'Zweimal auf')
      }
      if (Math.abs(b.x) > 14.2 || Math.abs(b.z) > 8)
        return stop(bounces ? 1 - receiver : receiver, bounces ? 'Verpasst' : 'Aus', serve)
    },
    draw() {
      w.view(5.6, 13.6, Math.max(17.7, 34 / w.cam.aspect), b.x * 0.058, 0.3, 0, 44)
      mark.position.set(b.x, 0.026, b.z)
      trail.forEach((o, i) => {
        o.visible = mode === 'flight'
        o.position.copy(b).addScaledVector(v, -0.014 * (i + 1))
      })
      players.forEach((a, i) => {
        const f = a.swing / 0.36,
          ready = mode === 'serve' && i === server
        const h = f ? clamp(a.height - 0.76, 0.02, 1.19) : 0.35
        const through = Math.min(1, (1 - f) * 1.1)
        const hand = new V(a.hand * 0.36, h, 0.38)
        const rot = [ready ? 0.3 : 0.64, PI / 2, -0.46]
        if (f) {
          const vector = a.contact.clone().sub(hand)
          if (vector.length() < 0.2) vector.set(0.35, 0.25, 0.45)
          vector.normalize()
          hand.copy(a.contact).addScaledVector(vector, -0.85)
          hand.lerp(new V(a.hand * 0.37, 0.42, 0.31), through)
          rot.splice(0, 3, Math.atan2(vector.z, vector.y), 0, -Math.asin(vector.x) + through * a.hand)
        }
        a.pose(t, {
          run: a.run,
          lateral: true,
          shift: f ? a.hand * Math.sin(PI * f) * 0.82 : (a.slide || 0) * a.run,
          step: f ? 0.62 * Math.sin(PI * f) : 0.25,
          twist: f ? Math.sin((1 - f) * PI) * a.hand * 0.89 : ready ? -0.27 : 0,
          bend: 0.13 + 0.12 * a.run + 0.06 * Math.sin(PI * f),
          look: clamp(-(b.z - a.root.position.z) * dir(i) * 0.15, -0.46, 0.46),
          hands: [[-0.31, 0.25, 0.28], hand.toArray()],
          tool: rot,
        })
      })
    },
  }
}
