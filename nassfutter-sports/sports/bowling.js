import {
  group,
  mesh,
  box,
  ball,
  tube,
  white,
  blue,
  ink,
  gold,
  paint,
  batch,
  panel,
  clamp,
  PI,
  shadow,
  stands,
  V,
} from '../core/world.js'
import { athlete, bowlingBall } from '../characters/athlete.js'
import { scorecard, record, rack, simulate, release } from './bowling-rules.js'
function hall(w) {
  const s = w.scene,
    p = group(s)
  s.fog = null
  s.background.set?.(ink)
  box(p, 0x203565, 0, -0.45, -7, 21, 0.6, 35)
  box(p, 0x133461, 0, 2.6, -20.3, 21, 6, 0.25)
  box(p, 0x102046, 0, 5, -7, 21, 0.3, 33)
  const wood = paint(256, 1024, (c, x, y) => {
    for (let i = 0; i < 22; i++) {
      c.fillStyle = ['#e7a057', '#ffc878', '#f5b769', '#f6c27c', '#efac62'][i % 5]
      c.fillRect(i * 12, 0, 12, y)
      c.fillStyle = '#6e37042b'
      c.fillRect(i * 12, 0, 1, y)
      c.fillRect(i * 12, (i * 137) % y, 12, 1)
      for (let j = 0; j < 8; j++)
        c.fillRect(i * 12 + ((j * 7) % 12), (i * 217 + j * 57) % 1024, 0.45, 103)
    }
  })
  wood.wrapT = THREE.RepeatWrapping
  wood.repeat.y = 6
  const lane = new THREE.MeshPhongMaterial({ map: wood, shininess: 35, specular: 0x6c5340 })
  const geo = new THREE.BoxGeometry(1.067, 0.16, 25)
  const pinGeo = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.029, 0],
      [0.046, 0.045],
      [0.061, 0.105],
      [0.059, 0.14],
      [0.045, 0.188],
      [0.025, 0.24],
      [0.024, 0.29],
      [0.033, 0.329],
      [0.031, 0.354],
      [0.018, 0.377],
      [0, 0.381],
    ].map((a) => new THREE.Vector2(...a)),
    16,
  )
  const pinMat = new THREE.MeshPhongMaterial({ color: white, shininess: 52 })
  function pin(parent, x, z) {
    const pin = group(parent, x, 0.005, z)
    mesh(pin, pinGeo, pinMat).castShadow = true
    for (const y of [0.236, 0.265]) tube(pin, 0xe62b3e, 0, y, 0, y < 0.25 ? 0.057 : 0.052, 0.018)
    return pin
  }
  for (let k = -5; k <= 5; k++) {
    const x = k * 1.67
    mesh(s, geo, lane, x, -0.08, -7.2).receiveShadow = true
    for (const d of [-1, 1]) {
      box(p, 0x263857, x + d * 0.661, -0.11, -7, 0.25, 0.08, 25)
      box(p, 0x09c8e7, x + d * 0.792, 0.012, -7, 0.024, 0.03, 25)
    }
    box(p, ink, x, 0.002, 0, 1.065, 0.006, 0.066)
    for (let i = -3; i <= 3; i++)
      ball(p, ink, x + 0.125 * i, 0.006, -4.5 + Math.abs(i) * 0.29, 0.045, 0.01, 0.102)
    if (k) for (const a of rack()) pin(p, x + a.x, a.z)
    panel(s, x, 1.32, -19.79, 1.55, 0.74, k ? '0' + (k + 6) : 'SPORTS', k ? '#215d91' : '#00aeac')
    box(p, 0x08e7f8, x, 1.85, -20, 1.68, 0.052, 0.11)
    for (let j = 0; j < 5; j++) box(p, white, x, 4.79, 1 - j * 4.5, 0.09, 0.07, 3.52)
    if (k % 2 === 0) {
      box(p, blue, x, 0.22, 4.42, 1.42, 0.41, 0.65)
      box(p, ink, x, 0.56, 4.67, 1.44, 0.65, 0.19)
      box(p, ink, x + 1.31, 0.21, 1.5, 0.4, 0.4, 1.35)
      for (let j = 0; j < 3; j++)
        ball(p, [blue, gold, 0xfc416e][j], x + 1.31, 0.46, 1 + j * 0.28, 0.241)
    }
  }
  for (const k of [-1, 1]) {
    box(p, 0x114f7b, k * 9.63, 2, -6, 0.2, 6, 30)
    for (let j = 0; j < 12; j++)
      box(p, 0x35e2dc, k * 9.48, 2, -20 + j * 2, 0.05, 4, 0.095).rotation.x = 0.46
  }
  batch(p)
  box(s, 0x123361, 0, 2.25, 6.18, 20, 5.5, 0.15)
  for (const d of [-1, 1]) {
    stands(w, d * 4.15, 4.06, 5, PI, 2)
    panel(
      s,
      d * 3.42,
      3.22,
      6.01,
      4,
      0.78,
      d < 0 ? 'SPORTS' : 'NASSFUTTER',
      d < 0 ? '#0e80b9' : '#00a490',
    ).rotation.y = PI
  }
  for (const y of [2.64, 3.8]) box(s, 0x4fe3fb, 0, y, 6, 19, 0.065, 0.07)
  return rack().map((a) => pin(s, a.x, a.z))
}
export function create({
  cpu = 0,
  w,
  P,
  option,
  training,
  cup,
  tie,
  flash,
  score,
  tools,
  sound,
  roll,
  say,
  stat,
  done,
}) {
  const streak = P.map(() => ({ strikes: 0, gutter: false }))
  const objects = hall(w),
    frames = P.map(() => [[]]),
    limit = cup || tie ? 1 : option ? 10 : 3
  const rigs = P.map((p) => athlete(w, p.id)),
    balls = P.map((p) => bowlingBall(w.scene, p.color, 0, 0, 0, 0.108))
  const dot = shadow(w.scene, 0, 0, 0.38, 0.31)
  let who = 0,
    pins,
    b,
    phase,
    age = 0,
    t = 0,
    start = 0,
    aim = 0,
    back = 0,
    trial = 0,
    held = null,
    end = false
  const trace = []
  const pathDots = training
    ? Array.from({ length: 30 }, () => ball(w.scene, 0xffcc32, 0, 0.032, 0, 0.072, 0.024, 0.135))
    : []
  const markers = Array.from({ length: 15 }, () =>
    ball(w.scene, 0x104177, 0, 0.02, 0, 0.045, 0.019, 0.084),
  )
  tools.innerHTML =
    '<button aria-label="Links" data-d="-1">◀</button><button aria-label="Rechts" data-d="1">▶</button>'
  const adjust = (e) => {
    if (!(cpu && who) && phase === 'ready' && held === null && e.target.dataset.d)
      start = clamp(start + Number(e.target.dataset.d) * 0.045, -0.47, 0.47)
  }
  tools.addEventListener('click', adjust)
  function prepare(fresh = true) {
    phase = 'ready'
    age = 0
    back = 0
    held = null
    if (fresh) {
      pins = rack()
      if (training && option) {
        const sets = [
          [6, 9],
          [0, 1, 3],
          [2, 4, 5, 8],
          [7, 8],
        ]
        pins.forEach((a, i) => (a.off = !sets[trial % 4].includes(i)))
      }
    }
    for (const [i, a] of rigs.entries()) {
      a.root.visible = i === who
      balls[i].visible = i === who
    }
    b = { x: start, z: 0, vx: 0, vz: 0, r: 0.108, m: 6.5, hook: 0, dir: 0 }
    const f = frames[who]
    flash(P[who].name + ' ist dran', 1)
    const card = f
      .filter((row) => row.length)
      .map((row) =>
        row
          .map((v, j) =>
            v === 10 ? 'X' : j && row[j - 1] !== 10 && row[j - 1] + v === 10 ? '/' : v || '–',
          )
          .join(''),
      )
      .join(' · ')
    const board = frames
      .map((row, i) => P[i].name.slice(0, 5) + ' ' + scorecard(row, limit).sum)
      .join(' · ')
    score(
      [
        P[who].name,
        training
          ? (option ? 'Spare ' : 'Training ') + (trial + 1)
          : tie
            ? 'Stechen'
            : 'Frame ' + f.length + '/' + limit,
        ...(training || tie ? [] : [board]),
        ...(card ? [card] : []),
      ],
      'Quer zielen · Dann vorwärts wischen',
    )
    tools.hidden = false
  }
  prepare()
  function settle() {
    let n = 0
    for (const a of pins)
      if (!a.off && a.angle > 0.26) {
        n++
        a.off = true
      }
    const r =
      training || tie
        ? {
            strike: n === 10,
            spare: training && option && pins.every((a) => a.off),
            over: true,
            done: tie,
            rack: true,
          }
        : record(frames[who], n, limit)
    if (tie) frames[who] = [[n]]
    if (r.strike) stat(who, 'strikes')
    if (r.spare) stat(who, 'spares')
    flash(
      r.strike
        ? 'Strike!'
        : r.spare
          ? 'Spare!'
          : b.gutter
            ? 'Rinne'
            : n + ' Pin' + (n === 1 ? '' : 's'),
      1.32,
    )
    const last = streak[who]
    last.strikes = r.strike ? last.strikes + 1 : 0
    let cue
    if (r.done && scorecard(frames[who], limit).sum === 300) cue = 'perfect'
    else if (r.strike) cue = { 2: 'double', 3: 'turkey' }[last.strikes] || 'strike'
    else if (r.spare) cue = 'spare'
    else if (b.gutter) cue = last.gutter ? 'again' : 'gutter'
    else if (n === 9) cue = 'nine'
    else if (n === 1) cue = 'one'
    else if (!n) cue = 'miss'
    else if (n >= 7) cue = 'close'
    last.gutter = b.gutter
    roll(0, 0)
    const finalThrow = r.done && who === P.length - 1
    if (finalThrow && r.strike && cue !== 'perfect') cue = 'lastStrike'
    if (cue) say(cue, { priority: r.strike || r.spare ? 2 : 1, budget: finalThrow ? 2.85 : 1.4 })
    rigs[who].react(r.spare ? 'relief' : n === 9 ? 'near' : n >= 7 ? 'win' : 'loss', t + 0.12)
    if (!finalThrow && (r.strike || r.spare)) sound('badge')
    sound(n >= 6 || r.spare ? 'cheer' : 'miss')
    phase = 'settled'
    age = 0
    trial++
    score(
      [
        P[who].name,
        n + ' Pins',
        ...(training
          ? [(b.angle || 0).toFixed(1) + '° · ' + pins.filter((p) => !p.off).length + ' übrig']
          : tie
            ? []
            : [scorecard(frames[who], limit).sum + ' Pkt.']),
      ],
      '',
    )
    end = finalThrow
    b.result = r
  }
  function input(type, s) {
    if (phase !== 'ready' || (cpu && who && s.id !== 'cpu')) return
    if (type === 'down' && held === null) {
      held = s.id
      s.initial = aim
      s.action = null
      return
    }
    if (held !== s.id) return
    if (type === 'cancel') {
      aim = s.initial
      held = null
      back = 0
      return
    }
    if (!s.action && Math.max(Math.abs(s.dx), Math.abs(s.dy), s.back) > 0.028) {
      s.action = !s.key && s.back < 0.04 && Math.abs(s.dx) > Math.abs(s.dy) * 1.6 ? 'aim' : 'roll'
    }
    if (s.action === 'aim') aim = clamp(s.initial + s.dx * 0.91, -0.71, 0.71)
    else back = clamp(s.back * 4, 0, 1)
    if (type !== 'up') return
    held = null
    if (s.action !== 'roll' || s.dy + s.back < 0.075) {
      back = 0
      return
    }
    b = release(s, start, aim)
    trace.length = 0
    phase = 'release'
    age = 0
    tools.hidden = true
    const curve =
      Math.abs(b.hook) < 0.018 ? 'Gerade' : b.hook < 0 ? '↶ Linksdrall' : '↷ Rechtsdrall'
    score([P[who].name, Math.round(-b.vz * 3.6) + ' km/h', curve], '')
  }
  return {
    input,
    dispose() {
      tools.removeEventListener('click', adjust)
    },
    step(dt) {
      t += dt
      age += dt
      if (cpu && who && phase === 'ready' && age > 1.25) {
        const pin = pins.find(p => !p.off && p.angle < 0.4)
        start = 0
        aim = clamp((pin?.x || 0) + (Math.random() - 0.5) * (0.8 - 0.13 * cpu), -0.5, 0.5)
        const move = { id: 'cpu', dx: 0, dy: 0.31, age: 0.41, back: 0.22,
          path: [[0, -0.22, 0.16], [0, 0.31, 0.41]] }
        input('down', move)
        input('up', move)
      }
      if (phase === 'release' && age > 0.22) {
        phase = 'roll'
        age = 0
        sound('roll', b.x, -b.vz / 10)
      }
      if (phase === 'roll') {
        const step =
          dt * (b.z < -17.55 && b.z > -20 && !b.gutter && Math.abs(b.x) < 0.28 ? 0.42 : 1)
        const inGutter = b.gutter
        if (simulate(b, pins, step)) {
          sound(b.contact ? 'pin' : 'firstPin', b.impactX, clamp(0.43 + b.impact / 15, 0.45, 1.2))
          b.contact = true
        }
        if (!b.contact && !b.gutter && b.z > -19.45) {
          b.angle = (Math.atan2(b.vx, -b.vz) * 180) / Math.PI
          roll(b.x, -b.vz, -b.z)
        } else roll(0, 0)
        if (training && trace.length < pathDots.length && -b.z >= (trace.length + 1) * 0.6)
          trace.push([b.x, b.z])
        if (b.gutter && !inGutter) sound('gutter', b.x)
        balls[who].rotation.x += (b.vz * step) / 0.108
        balls[who].rotation.z -= (b.vx / b.r + b.spin * 9) * step
        // Hinter der Rückwand darf die Kugel ausrollen. Auf der Bahn
        // warten wir noch, bis der letzte wackelnde Pin zum Stillstand kommt.
        if (b.z < -19.45) {
          const moving = pins.some(
            (p) =>
              !p.off &&
              p.angle < 1.5 &&
              (Math.abs(p.omega) > 0.12 || Math.hypot(p.vx, p.vz) > 0.09),
          )
          b.quiet = moving ? 0 : (b.quiet || 0) + dt
        }
        if (b.quiet > 0.24 || age > 6.5) settle()
      } else if (phase === 'settled' && age > 1.4) {
        if (end) {
          const totals = frames.map((f, i) => {
            const v = tie ? f[0][0] : scorecard(f, limit).sum
            if (!tie && !cup) stat(i, 'best', v)
            return v
          })
          return done(totals, 'Bowling')
        }
        if (b.result.over) {
          who = (who + 1) % P.length
          if (!training) start = aim = 0
        }
        prepare(b.result.rack)
      }
    },
    draw() {
      const rig = rigs[who],
        orb = balls[who],
        waiting = phase === 'ready' || phase === 'release'
      const swing = phase === 'release' ? age / 0.22 : waiting ? 0 : 1
      const lift = phase === 'roll' ? Math.min(1, age * 3.2) : phase === 'settled' ? 1 : 0
      const result = phase === 'settled'
      const recover = result ? 1 : phase === 'roll' ? clamp((age - 0.45) * 1.55, 0, 1) : 0
      const step = Math.sin(swing * PI * 0.5) ** 2 * (1 - recover)
      rig.root.position.set(start + 0.4, 0, 0.69 - 0.29 * step)
      rig.root.rotation.y = PI
      rig.pose(t, {
        shift: -0.86 * step,
        step: -step,
        nod: 0.14 * step * (1 - lift),
        bend: 0.12 + 0.09 * Math.sin(PI * swing) ** 2 + back * 0.24 * (1 - swing) + step * 0.49,
        twist: step * 0.31 - back * 0.22 * (1 - swing),
        lean: step * 0.11,
        look: result ? 0 : -0.09,
        hands: [
          [-0.44 - step * 0.44, 0.18 + step * 0.32, 0.22 - step * 0.31],
          [
            0.4,
            -0.24 - step * 0.23 + lift * (1 - recover) * 1.15,
            -back * 0.54 * (1 - swing) + step * 0.64 + 0.12 * recover,
          ],
        ],
      })
      if (waiting) {
        rig.arms[1].hand.getWorldPosition(orb.position)
        orb.position.y = Math.max(0.108, orb.position.y - 0.08)
        // Bei der Freigabe liegt die Kugel genau auf der gewählten Abwurflinie.
        orb.position.lerp(new V(start, 0.108, 0), swing ** 4)
        dot.position.set(orb.position.x, 0.01, orb.position.z)
        w.view(-0.34, 1.56, 3.82, 0, 0.61, -1.53, 45, age < 0.05 && phase === 'ready')
      } else {
        orb.position.set(b.x, b.gutter ? 0.025 : 0.108, b.z)
        dot.position.set(b.x, 0.01, b.z)
        const z = Math.max(-16.64, b.z + 2.4)
        if (result && training) {
          w.view(0, 3.8, -10.5, 0, 0, -15.9, 44, true)
        } else if (result && age > 0.16) {
          w.view(start + 0.37, 1.22, -2.68, start + 0.38, 1.06, 0.61, 43, true)
        } else
          w.view(
            b.x * 0.45,
            Math.min(1.34, 0.64 + (z + 16.64) * 0.081),
            z,
            0,
            0.15,
            Math.max(-18.81, b.z - 1.66),
            38,
          )
      }
      pathDots.forEach((m, i) => {
        m.visible = !!trace[i] && (result || phase === 'ready')
        if (m.visible) m.position.set(trace[i][0], 0.033, trace[i][1])
      })
      markers.forEach((m, i) => {
        m.visible = waiting || (result && training)
        m.position.set(start + ((aim - start) * (i + 1)) / 15, 0.015, -1.22 * (i + 1))
      })
      objects.forEach((o, i) => {
        const a = pins[i]
        o.visible = !a.off || (phase === 'settled' && a.angle > 0.26)
        o.position.set(a.x, 0.006 + 0.05 * Math.sin(a.angle), a.z)
        o.rotation.set(a.angle, a.dir, 0, 'YXZ')
      })
    },
  }
}
