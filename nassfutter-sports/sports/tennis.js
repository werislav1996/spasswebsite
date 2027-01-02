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
import { match, point, fault, count, placement } from './tennis-rules.js'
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
    for (let j = 0; j < 10; j++)
      tree(p, (j - 4.5) * 4, 0, d * 14.2, 1 + (j % 4) * 0.44, j % 2 === 0)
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
export function create({ cpu = 0, w, P, option, cup, training, tools, score, flash, sound, say, done }) {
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
  const trail = Array.from({ length: 7 }, (_, i) =>
    ball(w.scene, 0xf9ff96, 0, 0, 0, 0.23 - i * 0.028),
  )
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
  const ring = hoop(w.scene, 0x8affbd, 0, 0.045, 0, 1, 1, 0.45)
  ring.material = ring.material.clone()
  ring.rotation.x = PI / 2
  const serviceBox = group(w.scene)
  for (const d of [-1, 1]) {
    box(serviceBox, 0xffdf48, d * 3.12, 0.035, 0, 0.11, 0.025, 4)
    box(serviceBox, 0xffdf48, 0, 0.035, d * 1.98, 6.24, 0.025, 0.11)
  }
  let next = 0,
    serviceSide,
    landingX,
    landingZ,
    attempt = 0,
    feed = 0
  let cue = '',
    miss = '',
    repeat = false,
    wasReady = false
  if (training) {
    tools.innerHTML = '<button aria-pressed="false">Gleicher Ball</button>'
    const button = tools.querySelector('button')
    button.onclick = () => {
      repeat = !repeat
      button.setAttribute('aria-pressed', String(repeat))
      button.textContent = repeat ? 'Gleicher Ball ✓' : 'Gleicher Ball'
    }
  }
  function hud(hint) {
    if (cue === hint && hint) return
    cue = hint
    score(
      training
        ? ['Ballmaschine', hits + ' / ' + tries]
        : [
            'Spiele ' + s.games.join(' : '),
            count(s),
            mode === 'flight' ? P[next].name + ' am Ball' : P[server].name + ' serviert',
          ],
      hint,
      P.map((_, i) => i),
      hint ? next : -1,
    )
  }
  let cpuAt = 0, cpuMiss = false
  function setup() {
    cpuAt = t + 1
    shot = 0
    attempt++
    wasReady = false
    miss = cue = ''
    server = s.server + (doubles && Math.floor((s.games[0] + s.games[1]) / 2) % 2 ? 2 : 0)
    serviceSide = dir(server) * ((s.points[0] + s.points[1]) % 2 ? -1 : 1)
    players.forEach((a, i) => {
      const servingTeam = i % 2 === s.server
      const side = servingTeam
        ? i === server
          ? serviceSide
          : -serviceSide
        : doubles
          ? i < 2
            ? -1
            : 1
          : -serviceSide
      a.root.position.set(-dir(i) * (i === server ? 11.99 : 10.1), 0, side * 1.85)
      a.run = a.swing = a.slide = 0
    })
    armed = null
    mode = 'serve'
    serve = true
    bounces = 0
    next = server
    const pos = players[server].root.position
    b.set(pos.x + dir(server) * 0.66, 1.42, pos.z - dir(server) * 0.63)
    receiver = 1 - s.server
    serviceBox.position.set(dir(server) * 3.2, 0, -serviceSide * 2.06)
    if (!training) return hud(s.faults ? 'Zweiter Aufschlag' : 'Zum Gegner wischen')
    mode = 'flight'
    serve = false
    receiver = next = 0
    b.set(9, 1.31, 0)
    v.set(-14, 4.43, Math.sin(feed * 2.37) * 2.8)
    spin = 0
    cross = -1
    const flight = (v.y + Math.sqrt(v.y ** 2 + 2 * 9.81 * (b.y - 0.18))) / 9.81
    landingX = b.x + v.x * flight
    landingZ = b.z + v.z * flight
    target.position.z = Math.cos(feed * 1.8) * 2.49
    hud('In den gelben Kreis spielen')
  }
  function stop(i, msg, badServe = false) {
    players.forEach((a, index) => {
      a.run = 0
      const scored = training ? msg === 'Zieltreffer!' : index % 2 === i
      const tight = msg === 'Aus' && Math.abs(Math.abs(b.z) - width) < 0.35
      if (!badServe || s.faults > 0)
        a.react(
          scored
            ? shot >= 7
              ? 'relief'
              : 'win'
            : tight
              ? 'near'
              : shot === 1
                ? 'surprise'
                : 'loss',
          t + 0.045,
        )
      else if (index === server) a.react('near', t)
    })
    if (training) {
      tries++
      if (!repeat) feed++
      if (msg === 'Zieltreffer!') say('target')
      else if (msg === 'Netz') say('net')
      flash(msg, 0.8)
    } else {
      const result = badServe ? fault(s) : point(s, i)
      flash(badServe ? msg + ' · ' + result : msg + ' · ' + result + ' ' + P[i].name, 1.14)
      const standing = count(s)
      let cue = 'point'
      if (result === 'Doppelfehler') cue = 'double'
      else if (badServe) cue = 'fault'
      else if (result === 'Spiel') cue = 'game'
      else if (s.points[i] >= 3 && s.points[i] > s.points[1 - i] && s.games[i] === s.target - 1)
        cue = 'matchBall'
      else if (standing === 'Einstand') cue = 'deuce'
      else if (standing.startsWith('Vorteil')) cue = 'advantage'
      else if (shot >= 7) cue = 'rally'
      else if (msg === 'Netz') cue = 'net'
      else if (msg === 'Aus') cue = 'out'
      else if (shot === 1 && i === server % 2) cue = 'ace'
      else if (msg === 'Zweimal auf' || msg === 'Zu spät') cue = 'late'
      else if (msg === 'Verpasst') cue = 'miss'
      say(cue, {
        priority: result === 'Spiel' || result === 'Doppelfehler' ? 2 : 1,
        budget: s.winner !== null ? 3.2 : 1.3,
      })
      sound(
        badServe ? 'miss' : 'cheer',
        0,
        cue === 'matchBall' || result === 'Spiel' ? 1.3 : shot >= 7 ? 1.08 : 0.76,
      )
      hud('')
    }
    mode = 'break'
    timer = 1.3
    armed = null
  }
  function distanceToRacket(i) {
    return (b.x - players[i].root.position.x) * dir(i)
  }
  function inWindow(i) {
    const gap = distanceToRacket(i)
    return gap >= -1.35 && gap <= 1.65 + Math.abs(v.x) * 0.16
  }
  function swing(i, g) {
    const a = players[i],
      d = dir(i),
      pos = a.root.position
    const gap = distanceToRacket(i)
    if (
      mode !== 'serve' &&
      (serve || gap > 1.65 || gap < -1.35 || Math.abs(b.z - pos.z) > 1.6 || b.y > 2.75 || b.y < 0.1)
    )
      return false
    if (serve) b.y = 2.13
    a.swing = 0.36
    a.hand = (b.z - pos.z) * -d >= 0 ? 1 : -1
    a.height = b.y
    a.contact.set((b.z - pos.z) * -d, b.y - 0.76, gap)
    const stroke = placement(g, serve, serviceSide, gap, width, !armed.released)
    spin = stroke.spin
    const { depth, goalZ, speed } = stroke
    const duration = (Math.abs(b.x) + depth) / speed
    const gravity = 9.81 + spin * 1.62
    landingX = depth * d
    landingZ = goalZ
    v.set(
      (landingX - b.x) / duration,
      (0.18 - b.y) / duration + 0.5 * gravity * duration,
      (goalZ - b.z) / duration,
    )
    bounces = 0
    receiver = 1 - (i % 2)
    next = receiver + (doubles && goalZ > 0 ? 2 : 0)
    if (cpu && next === 1) cpuMiss = Math.random() < 0.37 - cpu * 0.066
    if (players[next]) players[next].split = t
    mode = 'flight'
    cross = d
    shot++
    attempt++
    wasReady = false
    miss = ''
    sound('tennis', -d * 0.53, speed / 17)
    if (spin === -1) sound('slice', -d * 0.53)
    hud(stroke.name)
    return true
  }
  function input(type, g) {
    if (type === 'cancel') {
      if (armed?.g === g) armed = null
      return
    }
    if (type === 'down') {
      g.rally = attempt
      return
    }
    if (type === 'up' && armed?.g === g) armed.released = true
    if (mode === 'break' || armed || g.rally !== attempt || g.dist < 0.035) return
    const i = training ? 0 : (g.key?.player ?? (g.u < 0.5 ? 0 : 1) + (doubles && g.v > 0.5 ? 2 : 0))
    if ((cpu && i === 1) || i !== next || !players[i]) return
    if (mode === 'serve') {
      if (type === 'up') armed = { i, g, released: true, until: t + 0.2 }
      return
    }
    if (!inWindow(i)) {
      if (type === 'up') {
        miss = distanceToRacket(i) < 0 ? 'Zu spät' : 'Zu früh'
        hud(miss)
      }
      return
    }
    // Der laufende Finger liefert bis zum Kontakt weiter Richtung und Tempo.
    // Die laufende Ballnummer verhindert einen zweiten Treffer beim Loslassen.
    armed = { i, g, released: type === 'up', sampleUntil: t + 0.095, until: t + 0.22 }
  }
  setup()
  return {
    input,
    pause() {
      armed = null
      attempt++
    },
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
      if (cpu && next === 1 && !armed && (mode === 'serve' ? t >= cpuAt :
          !serve && !cpuMiss && distanceToRacket(1) < 0.45 + cpu * 0.15 && inWindow(1))) {
        const dx = (Math.random() - 0.5) * (serve ? 0.24 : 0.19 + 0.07 * cpu)
        armed = { i: 1, g: { dx, dy: 0.3 + cpu * 0.03, age: 0.32 - 0.04 * cpu },
          released: true, until: t + 0.16 }
      }
      if (armed) {
        const commit = armed.released || t >= armed.sampleUntil || distanceToRacket(armed.i) < -0.35
        if (t > armed.until || (commit && swing(armed.i, armed.g))) armed = null
      }
      if (mode === 'serve') return
      const old = b.x
      v.y -= (9.81 + spin * 1.62) * dt
      b.addScaledVector(v, dt)
      orb.rotation.z -= dt * cross * (12 + spin * 15)
      for (const [i, a] of players.entries()) {
        a.run = 0
        if (i % 2 !== receiver) continue
        const pos = a.root.position
        const home = -dir(i) * 10.1
        const stepBack = clamp((home - b.x) * dir(i) + 0.6, 0, 0.9)
        pos.x += clamp(home - dir(i) * stepBack - pos.x, -dt * 5, dt * 5)
        const time = clamp((pos.x - b.x) / v.x, 0, 1.9)
        let z = b.z + v.z * time + dir(i) * 0.67
        if (doubles) z = i < 2 ? Math.min(z, -0.32) : Math.max(z, 0.32)
        const dz = clamp(z - pos.z, -4.8 * dt, 4.8 * dt)
        pos.z += dz
        a.run = (Math.abs(dz) / dt) * 0.18
        a.slide = ((-dir(i) * dz) / dt) * 0.19
      }
      if (players[next] && !serve) {
        const ready = inWindow(next)
        if (ready && !wasReady) hud(P[next].name + ' · jetzt wischen')
        if (!ready && wasReady) hud('Zu spät')
        wasReady = ready
      }
      if (old * b.x <= 0 && b.y < 1.105) {
        sound('net')
        return stop(receiver, 'Netz', serve)
      }
      if (b.y < 0.18 && v.y < 0) {
        sound('bounce', clamp(b.x / 18, -0.67, 0.67), clamp(-v.y / 6, 0.52, 1.2))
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
            (serve && Math.sign(b.z) === serviceSide)
          )
            return stop(
              receiver,
              serve && Math.sign(b.z) === serviceSide ? 'Falsches Feld' : 'Aus',
              serve,
            )
          serve = false
          v.y *= -0.72
          v.x *= 0.82 + spin * 0.1
          b.y = 0.18
        } else return stop(1 - receiver, miss || 'Zweimal auf')
      }
      if (Math.abs(b.x) > 14.2 || Math.abs(b.z) > 8)
        return stop(bounces ? 1 - receiver : receiver, bounces ? miss || 'Verpasst' : 'Aus', serve)
    },
    draw() {
      w.watch = clamp(b.x / 12, -1, 1)
      w.view(5.6, 13.6, Math.max(17.7, 34 / w.cam.aspect), b.x * 0.058, 0.3, 0, 44)
      mark.position.set(b.x, 0.026, b.z)
      serviceBox.visible = mode === 'serve'
      ring.visible = mode === 'flight' && !!players[next]
      if (ring.visible) {
        const pos = players[next].root.position
        const ready = inWindow(next) && !serve
        const u = clamp(distanceToRacket(next) / 5, 0, 1)
        ring.position.set(
          bounces || ready ? pos.x + dir(next) * 0.7 : landingX,
          0.056,
          bounces || ready ? pos.z - dir(next) * 0.67 : landingZ,
        )
        const size = ready ? 1.15 + u : 1.85
        ring.scale.set(size, size, 0.7)
        ring.material.color.setHex(ready ? 0x39ff8e : 0xf2fffb)
      }
      trail.forEach((o, i) => {
        o.visible = mode === 'flight'
        o.position.copy(b).addScaledVector(v, -0.014 * (i + 1))
      })
      players.forEach((a, i) => {
        const f = a.swing / 0.36,
          ready = mode === 'serve' && i === server,
          prep = mode === 'flight' && i === next ? clamp(1 - distanceToRacket(i) / 6, 0, 1) : 0
        const h = f ? clamp(a.height - 0.76, 0.02, 1.19) : 0.35
        const through = Math.min(1, (1 - f) * 1.1)
        const hand = new V(a.hand * (0.36 + prep * 0.18), h + prep * 0.13, 0.38 - prep * 0.45)
        const rot = [ready ? 0.3 : 0.64, PI / 2, -0.46]
        if (f) {
          const vector = a.contact.clone().sub(hand)
          if (vector.length() < 0.2) vector.set(0.35, 0.25, 0.45)
          vector.normalize()
          hand.copy(a.contact).addScaledVector(vector, -0.85)
          hand.lerp(new V(a.hand * 0.37, 0.42, 0.31), through)
          rot.splice(
            0,
            3,
            Math.atan2(vector.z, vector.y),
            0,
            -Math.asin(vector.x) + through * a.hand,
          )
        }
        const split =
          mode === 'flight' && i === next ? clamp((t - (a.split ?? -1)) / 0.33, 0, 1) : 1
        a.pose(t, {
          hop: 0.066 * Math.sin(PI * split) ** 2,
          nod: clamp((1.56 - b.y) * 0.095, -0.23, 0.17),
          run: a.run,
          lateral: true,
          shift: f ? a.hand * Math.sin(PI * f) * 0.82 : (a.slide || 0) * a.run,
          step: f ? 0.62 * Math.sin(PI * f) : 0.25,
          twist: f ? Math.sin((1 - f) * PI) * a.hand * 0.89 : ready ? -0.27 : -0.38 * prep * a.hand,
          bend:
            0.13 + 0.095 * Math.sin(PI * split * 2) ** 2 + 0.12 * a.run + 0.06 * Math.sin(PI * f),
          look: clamp(-(b.z - a.root.position.z) * dir(i) * 0.15, -0.46, 0.46),
          hands: [[-0.31, 0.25, 0.28], hand.toArray()],
          tool: rot,
        })
      })
    },
  }
}
