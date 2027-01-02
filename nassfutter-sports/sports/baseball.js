import { athlete } from '../characters/athlete.js'
import {
  V,
  group,
  ball,
  bar,
  box,
  hoop,
  tube,
  shadow,
  white,
  blue,
  ink,
  gold,
  resort,
  stands,
  tree,
  panel,
  clamp,
  PI,
  batch,
} from '../core/world.js'
import {
  battingAngle,
  inning,
  play,
  bases,
  positions,
  runTime,
  distanceTo,
  coverage,
  approach,
  throwTo,
  reception,
} from './baseball-rules.js'
const types = ['Fastball', 'Curveball', 'Slider', 'Changeup']
function stadium(w) {
  resort(w, false)
  for (const o of w.scene.children) if (o.isGroup) o.scale.set(2.25, 1.65, 2.25)
  const s = w.scene,
    p = group(s)
  tube(p, 0x4ab85a, 0, -0.27, -28, 144, 0.5)
  for (let j = 0; j < 9; j++) {
    const m = box(p, j % 2 ? 0x56bc5b : 0x62c963, 0, -0.051, -j * 7, 102, 0.086, 6.98)
  }
  box(p, 0xd69255, 0, 0.006, -12, 19, 0.025, 19).rotation.y = PI / 4
  box(p, 0x5cbd53, 0, 0.024, -12, 13, 0.025, 13).rotation.y = PI / 4
  for (const [x, z] of bases.slice(1)) {
    tube(p, 0xd69255, x, 0.022, -z, 3, 0.045)
    box(p, white, x, 0.066, -z, 0.67, 0.053, 0.67).rotation.y = PI / 4
  }
  ball(p, 0xd69255, 0, 0.041, -12, 3.9, 0.58, 3.9)
  box(p, white, 0, 0.34, -12, 1, 0.05, 0.27)
  for (const d of [-1, 1]) {
    bar(p, white, [0, 0.07, 0], [d * 45, 0.07, -45], 0.11)
    tube(p, gold, d * 43, 4.5, -43, 0.23, 9)
    for (let j = 0; j < 3; j++) {
      const x = d * (22 + j * 10),
        z = -60 + j * 8
      tube(p, ink, x, 9, z, 0.49, 18)
      box(p, ink, x, 18, z, 6, 3, 0.5)
      for (let i = 0; i < 10; i++)
        ball(p, white, x + (i % 5) * 1.12 - 2.2, 17.45 + Math.floor(i / 5) * 1.1, z + 0.34, 1)
    }
    stands(w, 38 * d, -43, 34, -d * 0.83, 7)
  }
  for (let j = 0; j < 36; j++) tree(p, (j - 18) * 3.6, 0, -67, 1 + (j % 3))
  for (let j = -11; j <= 11; j++) {
    const a = (j * PI) / 44
    box(p, blue, 60 * Math.sin(a), 1.39, -60 * Math.cos(a), 4.5, 2.9, 0.45).rotation.y = -a
  }
  batch(p)
  stands(w, 0, -64, 54, 0, 8)
  panel(s, 0, 10, -64, 21, 6, 'SPORTS  •  01', '#062d56', '#ffda39')
}
function runner(w, c, gloved = false) {
  const p = group(w.scene),
    body = group(p),
    limbs = []
  ball(body, c, 0, 1, 0, 0.63, 0.83, 0.49)
  ball(body, 0xffba89, 0, 1.61, 0, 0.56)
  ball(body, c, 0, 1.78, 0, 0.67, 0.34, 0.67)
  box(body, c, 0, 1.7, 0.28, 0.55, 0.08, 0.39)
  tube(body, white, 0, 0.78, 0, 0.54, 0.065)
  for (const d of [-1, 1]) {
    const leg = group(p, d * 0.15, 0.73, 0),
      arm = group(body, d * 0.322, 1.23, 0)
    ball(leg, white, 0, -0.3, 0, 0.26, 0.72, 0.26)
    ball(leg, ink, 0, -0.603, 0.074, 0.26, 0.18, 0.4)
    ball(arm, c, 0, -0.116, 0, 0.21, 0.34, 0.21)
    ball(arm, 0xffba89, 0, -0.34, 0.062, 0.16, 0.31, 0.18)
    if (gloved && d < 0) ball(arm, 0x7b3b18, 0, -0.49, 0.12, 0.32, 0.34, 0.21)
    limbs.push({ leg, arm, d })
  }
  shadow(p, 0, 0, 1.25, 0.86, 0.08)
  let lastX, lastZ
  return {
    p,
    move(x, z, t, run = true, reach = 0, look = null) {
      const xDir = look ? look[0] - x : x - lastX,
        zDir = look ? look[1] - z : z - lastZ
      if ((run || look) && Math.hypot(xDir, zDir) > 0.00001) p.rotation.y = Math.atan2(xDir, -zDir)
      if (!run && !look) p.rotation.y = gloved ? 0 : PI * 0.75
      lastX = x
      lastZ = z
      p.position.set(x, 0, -z)
      const stride = run ? Math.sin(t * 16 + x * 0.12) : 0
      body.position.y = 0.055 * Math.abs(stride) - Math.max(0, -reach) * 0.33
      body.rotation.x = (run ? 0.115 : 0) + Math.max(0, -reach) * 0.52
      limbs.forEach(({ leg, arm, d }) => {
        leg.rotation.x = stride * 0.68 * d
        arm.rotation.x = -stride * 0.57 * d - 0.32 - (d === -1 ? Math.max(0, reach) * 2.08 : 0)
      })
    },
  }
}
export function create({
  cpu = 0,
  w,
  P,
  option,
  training,
  cup,
  score,
  flash,
  tools,
  sound,
  say,
  quiet,
  stat,
  done,
}) {
  stadium(w)
  const s = inning(cup || !option ? 1 : 3)
  const batters = P.map((p) => athlete(w, p.id, 'baseball')),
    pitchers = P.map((p) => athlete(w, training ? (p.id + 1) % 4 : p.id))
  const defense = positions.map(([x, z]) => ({ x, z, ...runner(w, blue, true) }))
  const runners = bases.slice(0, 4).map(() => runner(w, 0xfb6b27))
  const orb = ball(w.scene, white, 0, 0, 0, 0.26),
    dot = shadow(w.scene, 0, 0, 0.61, 0.42, 0.096)
  const seam = hoop(orb, 0xee242e, 0, 0, 0, 1.012, 1.012, 0.44)
  seam.rotation.y = 0.53
  const streak = Array.from({ length: 8 }, (_, i) =>
    ball(w.scene, 0xffed85, 0, 0, 0, 0.17 - i * 0.019),
  )
  const aim = group(w.scene, 0, 1.16, 0)
  for (const d of [-1, 1]) {
    box(aim, 0xffde3c, d * 0.5, 0, 0, 0.033, 1.18, 0.032)
    box(aim, 0xffde3c, 0, d * 0.59, 0, 1, 0.032, 0.032)
  }
  const zonePaint = aim.children[0].material.clone()
  aim.children.forEach((edge) => {
    edge.material = zonePaint
  })
  const cross = ball(aim, 0xf3573c, 0, 0, 0, 0.15)
  let progressAtCatch = 0,
    covering,
    relay,
    secondOut = false,
    fieldTime = 0,
    catchPoint,
    side = 0,
    batter,
    pitcher,
    phase,
    t = 0,
    timer = 0,
    flight = 0.8,
    pitch = 0,
    tx = 0,
    ty = 0,
    gesture = null,
    swung = false,
    swing = -2,
    dx,
    dy,
    dz,
    bounced,
    history = [],
    outcome,
    previous,
    replay = false,
    tries = 0,
    hits = 0
  const b = orb.position
  tools.innerHTML = training
    ? ''
    : `<select aria-label="Wurfart">${types.map((k) => '<option>' + k + '</option>').join('')}</select>`
  const select = tools.querySelector('select')
  const show = (hint) =>
    score(
      training
        ? [option ? 'Home Runs' : 'Schlagtraining', hits + ' / ' + tries]
        : [
            'Inning ' + (1 + Math.floor(s.half / 2)) + '/' + s.limit,
            'Runs ' + s.score.join(' : '),
            'Balls ' + s.balls + ' · Strikes ' + s.strikes + ' · Aus ' + s.outs,
            s.bases.map((v) => (v ? '◆' : '◇')).join(' '),
          ],
      hint,
      training ? [] : [1 - side, side],
    )
  function prepare() {
    side = training ? 0 : s.half % 2
    batter = batters[side]
    pitcher = pitchers[training ? 0 : 1 - side]
    batters.forEach((a) => (a.root.visible = a === batter))
    pitchers.forEach((a) => (a.root.visible = a === pitcher))
    batter.tool.visible = true
    batter.root.position.set(-1.04, 0.08, 0)
    batter.root.rotation.y = PI / 2
    pitcher.root.position.set(0, 0.32, -12)
    defense.forEach((f, i) => {
      ;[f.x, f.z] = positions[i]
      f.move(f.x, f.z, t, false)
    })
    runners.forEach(({ p, move }, i) => {
      p.visible = i > 0 && s.bases[i - 1]
      move(...bases[i], t, false)
    })
    phase = 'ready'
    timer = 0
    gesture = null
    swung = false
    replay = false
    relay = null
    secondOut = false
    fieldTime = 0
    history = []
    aim.visible = true
    zonePaint.color.setHex(0xffde3c)
    cross.visible = !training
    tools.hidden = training || (cpu && !side)
    if (select) select.disabled = false
    b.set(0.35, 1.96, -11.7)
    show(training ? 'Rechts zum Schlag wischen' : cpu ? (side ? 'Links werfen' : 'Rechts schlagen') : 'Links werfen · Rechts schlagen')
  }
  let cpuSwing = 0
  function launch(strength) {
    cpuSwing = 1 + (Math.random() - 0.5) * (0.68 - 0.084 * cpu)
    phase = 'windup'
    timer = 0
    cross.visible = false
    tools.hidden = true
    pitch = training ? (option ? 0 : tries % 4) : select.selectedIndex
    if (training) {
      tx = option ? 0 : 0.26 * Math.sin(tries * 7)
      ty = 0.21 * Math.cos(tries)
    }
    flight = [0.78, 1.03, 0.89, 1.18][pitch] / strength
    show('Bei Grün wischen')
  }
  function result(kind) {
    aim.visible = false
    const before = s.half
    previous = s.bases.slice()
    progressAtCatch = fieldTime / runTime
    outcome = training ? kind : play(s, kind)
    if (training) {
      tries++
      if ((!option && ['Single', 'Double', 'Triple'].includes(kind)) || kind === 'Home Run') hits++
    }
    if (kind === 'Home Run') stat(side, 'home')
    if (kind === 'Strike' || kind === 'Ball') sound('mitt')
    const cue =
      {
        'Fly Out': 'out',
        'Ground Out': 'ground',
        'Force Out': 'force',
        'Double Play': 'doubleplay',
        'Home Run': previous.every(Boolean) ? 'slam' : 'home',
      }[outcome] || outcome.toLowerCase()
    const budget = s.over ? 3.7 : 1.48
    if (kind === 'Double Play' || kind === 'Force Out') say(cue, { priority: 2, budget })
    else if (before !== s.half && !s.over) say('change', { priority: 2 })
    else if (!replay) say(cue, { priority: cue === 'strikeout' ? 2 : 1, budget })
    const success = ['Single', 'Double', 'Triple', 'Home Run', 'Walk'].includes(outcome)
    if (!['Strike', 'Ball', 'Foul'].includes(outcome)) {
      batter.react(success ? 'win' : 'loss', t)
      pitcher.react(success ? 'loss' : 'win', t)
    }
    sound(success || outcome === 'Double Play' ? 'cheer' : 'miss')
    flash(outcome + (before !== s.half && !s.over ? ' · Seitenwechsel' : ''), 1.24)
    phase = 'rest'
    timer = 0
    if (!s.over) show('')
  }
  function input(type, g) {
    const batting = training || (g.key ? g.key.player === 1 : g.u >= 0.5)
    if (cpu && !g.cpu && phase !== 'replay' && batting === !!side) return
    if (type === 'cancel' && gesture === g) gesture = null
    if (phase === 'pitch' && batting && !swung && !gesture && type === 'down') {
      gesture = g
      g.started = timer
    }
    // Kontaktzeit und Ende des Schwungs trennen. Für die Flugrichtung
    // sammeln wir noch bis zu 150 ms Weg nach der ersten klaren Bewegung.
    if (type === 'move' && gesture === g && g.dist >= 0.095) g.crossing ??= timer
    if (type !== 'up') return
    if (phase === 'replay') {
      quiet()
      result(outcome)
      return
    }
    const left = g.key ? g.key.player === 0 : g.u < 0.5
    if (phase === 'ready' && left && !training) {
      if (g.dist < 0.05 && !g.key) {
        tx = (g.u - 0.25) * 3.2
        ty = (0.5 - g.v) * 2
        cross.position.set(tx, ty, 0)
        return
      }
      launch(clamp(0.84 + (g.dist / (g.age + 0.2)) * 0.16, 0.83, 1.3))
    } else if (phase === 'pitch' && !swung && (!left || training) && (!gesture || gesture === g)) {
      swung = true
      swing = t
      const moving = gesture === g && g.dist >= 0.035
      const open = flight - Math.min(0.26, 0.34 * flight)
      const crossing = moving ? Math.min(g.crossing ?? timer, g.started + 0.21) : timer
      const contactAt =
        crossing >= open ? Math.max(0.795 * flight, crossing + 0.055) : crossing + 0.055
      gesture = null
      const error = (contactAt - flight) / flight
      if (Math.abs(error) > 0.21 || Math.abs(tx) > 0.71 || Math.abs(ty) > 0.82) return
      const sweet = clamp(
        1 - Math.abs(error) * 3.6 - Math.abs(tx) * 0.42 - Math.abs(ty) * 0.41,
        0.1,
        1,
      )
      const a = battingAngle(g.dx, error)
      const loft = clamp(0.1 + g.dy * 0.99 - ty * 0.25, 0.04, 0.97)
      const speed = 13 + sweet * 16 + clamp(g.dist / (0.2 + g.age), 0, 2.5)
      dx = Math.sin(a) * speed * Math.cos(loft)
      dz = Math.cos(a) * speed * Math.cos(loft)
      dy = speed * Math.sin(loft)
      phase = 'hit'
      aim.visible = false
      timer = 0
      b.set(tx, 1.16 + ty, 0)
      bounced = false
      history = []
      sound('baseball', clamp(tx, -0.65, 0.65), 0.6 + sweet * 0.58)
      show('Ball im Spiel')
      const up = (dy + Math.sqrt(dy * dy + 19.62 * b.y)) / 9.81
      const landing = Math.min(up, 60 / Math.hypot(dx, dz))
      catchPoint = [b.x + dx * landing, dz * landing]
      covering = coverage(defense, catchPoint)
    }
  }
  function fielders(dt) {
    const { chase, backup, receivers } = covering
    const ballAt = [b.x, -b.z]
    for (const f of defense) {
      const base = receivers.indexOf(f)
      let to,
        speed = 6.3,
        reach = 0
      if (base > 0) to = bases[base]
      else if (f === chase && phase === 'hit') {
        to = bounced || (b.y < 2.4 && dy < 0) ? ballAt : catchPoint
        speed = 7.1
        if (distanceTo(f, ballAt) < 2.35) reach = b.y > 0.84 ? 0.85 : -1
      } else if (f === backup) to = [catchPoint[0] * 0.87, catchPoint[1] * 0.87]
      else continue
      const moving = approach(f, to, speed * dt)
      if (phase === 'throw' && f === receivers[relay.base]) reach = 0.76
      f.move(f.x, f.z, t, moving, reach, moving ? null : ballAt)
    }
  }
  function pass(carrier) {
    const base = throwTo(s, carrier, fieldTime, secondOut)
    const distance = distanceTo(carrier, bases[base])
    relay = { base, from: [carrier.x, carrier.z], duration: Math.max(0.11, distance / 26), age: 0 }
    phase = 'throw'
    timer = 0
    sound('fieldCatch', clamp(carrier.x / 30, -1, 1))
    carrier.move(carrier.x, carrier.z, t, false, 0.66, bases[base])
    show(
      (secondOut ? 'Doppelspiel · ' : '') +
        'Wurf zur ' +
        ['', 'ersten', 'zweiten', 'dritten'][base] +
        ' Base',
    )
  }
  function advanceThrow(dt) {
    const { base, from, duration } = relay
    const to = bases[base],
      receiver = covering.receivers[base]
    fieldTime += dt
    fielders(dt)
    const release = relay.age < 0.18
    relay.age += dt
    if (release && relay.age >= 0.18) sound('relay', clamp(to[0] / 18, -1, 1))
    const u = clamp((relay.age - 0.18) / duration, 0, 1)
    b.set(
      from[0] + (to[0] - from[0]) * u,
      1.34 + 4 * u * (1 - u) * duration * 1.28,
      -from[1] - (to[1] - from[1]) * u,
    )
    history.push([b.x, b.y, b.z])
    if (u < 1 || distanceTo(receiver, to) > 0.32) return
    const call = reception(base, fieldTime, s.bases[0] && s.outs < 2, secondOut)
    if (call === 'Relay') {
      secondOut = true
      flash('Aus an der zweiten!', 0.54)
      return pass(receiver)
    }
    sound('fieldCatch', clamp(to[0] / 18, -1, 1))
    finishHit(call)
  }
  function finishHit(kind) {
    if (['Home Run', 'Triple'].includes(kind)) {
      phase = 'replay'
      timer = 0
      outcome = kind
      replay = true
      say(kind === 'Triple' ? 'triple' : s.bases.every(Boolean) ? 'slam' : 'home', {
        priority: 2,
        budget: history.length / 66,
      })
      sound('badge')
      show('Wiederholung · Tippen zum Überspringen')
    } else result(kind)
  }
  prepare()
  return {
    input,
    step(dt) {
      t += dt
      timer += dt
      if (cpu && phase === 'ready' && !side && timer > 1.3) {
        tx = (Math.random() - 0.5) * (0.64 + 0.11 * cpu)
        ty = (Math.random() - 0.5) * (0.8 + 0.09 * cpu)
        select.selectedIndex = Math.floor(Math.random() * Math.min(cpu + 1, 4))
        launch(0.86 + cpu * 0.06)
      }
      if (cpu && side && phase === 'pitch' && !swung && timer >= flight * cpuSwing - 0.055 &&
          Math.abs(tx) < 0.72 - cpu * 0.035 && Math.abs(ty) < 0.83 - cpu * 0.04) {
        input('up', { cpu: true, u: 0.75, dx: (Math.random() - 0.5) * 0.36,
          dy: 0.23 + Math.random() * 0.46, age: 0.24, dist: 0.4 })
      }
      if (phase === 'ready' && training && timer > 1.05) launch(1)
      if (phase === 'windup' && timer > 0.34) {
        phase = 'pitch'
        sound('pitch', -0.28)
        timer = 0
      }
      if (phase === 'pitch') {
        const open = flight - Math.min(0.26, 0.34 * flight)
        if (timer >= open && timer - dt < open && !swung) {
          zonePaint.color.setHex(0x36ff91)
          show('Jetzt schlagen!')
        }
        if (swung || timer > flight * 1.21 - 0.055) {
          zonePaint.color.setHex(0xffde3c)
          if (timer - dt <= flight * 1.21 - 0.055 && timer > flight * 1.21 - 0.055) show('')
        }
        const u = timer / flight,
          arc = Math.sin(PI * u)
        b.set(
          0.35 * (1 - u) + tx * u + arc * [0, -0.72, 0.63, 0.11][pitch],
          1.96 * (1 - u) + (1.16 + ty) * u + arc * [0.19, 0.61, 0.14, 0.42][pitch],
          -11.7 + 11.7 * u,
        )
        if (gesture?.crossing != null && (timer - gesture.crossing >= 0.15 || u >= 1.16)) {
          input('up', gesture)
          if (phase !== 'pitch') return
        }
        const grace = gesture && timer - gesture.started < 0.21 && gesture.started <= flight * 1.1
        if (u > 1.16 && !grace)
          result(swung || (Math.abs(tx) <= 0.5 && Math.abs(ty) <= 0.59) ? 'Strike' : 'Ball')
      } else if (phase === 'hit') {
        const d = dt * 1.51
        fieldTime += d
        b.x += dx * d
        b.z -= dz * d
        dy -= 9.81 * d
        b.y += dy * d
        history.push([b.x, b.y, b.z])
        const dist = Math.hypot(b.x, b.z)
        if (Math.abs(b.x) > -b.z && dist > 4) return result('Foul')
        if (!bounced && dist >= 60 && b.y > 2.9) return finishHit('Home Run')
        if (b.y <= 0.15) {
          b.y = 0.15
          dy = Math.abs(dy) * 0.32
          bounced = true
        }
        if (bounced) {
          dx *= 1 - d * 0.66
          dz *= 1 - d * 0.66
        }
        if (dist >= 59.6 && b.y <= 2.9) {
          const factor = 59.5 / dist
          b.x *= factor
          b.z *= factor
          dx *= -0.33
          dz *= -0.33
          bounced = true
          sound('block')
        }
        fielders(d)
        const f = covering.chase
        if (Math.hypot(b.x - f.x, -b.z - f.z) < 1.21 && b.y < 2.18) {
          if (!bounced) {
            sound('fieldCatch')
            return finishHit('Fly Out')
          }
          return pass(f)
        }
      } else if (phase === 'throw') {
        advanceThrow(dt * 1.51)
      } else if (phase === 'replay') {
        const index = Math.floor(timer * 66)
        if (index >= history.length) return result(outcome)
        b.fromArray(history[index])
      } else if (phase === 'rest' && timer > 1.48) {
        if (s.over) return done(s.score, 'Baseball · Runs')
        prepare()
      }
    },
    draw() {
      const u = clamp((t - swing) / 0.27, 0, 1),
        hitting = u < 1
      const wind = phase === 'windup' ? Math.sin((timer / 0.34) * PI) : 0
      const follow = phase === 'pitch' ? Math.max(0, 1 - timer / 0.46) : 0
      pitcher.pose(t, {
        twist: wind * 0.95 - follow * 0.59,
        step: wind - 0.73 * follow,
        shift: wind - 0.72 * follow,
        bend: 0.22 * follow,
        hands: [
          [-0.29, 0.46, 0.23],
          [
            0.35 - 0.38 * follow,
            0.88 + wind * 0.35 - 0.48 * follow,
            0.31 - wind * 0.66 + 0.18 * follow,
          ],
        ],
      })
      batter.pose(t, {
        twist: hitting ? Math.sin(PI * u) * 1.19 : gesture ? -0.39 : -0.12,
        shift: hitting ? Math.sin(PI * (u - 0.21)) : 0,
        step: hitting ? 0.42 + 0.46 * Math.sin(PI * u) : 0.42,
        bend: gesture ? 0.22 : 0.12,
        nod: phase === 'pitch' ? clamp((1.54 - b.y) * 0.22, -0.21, 0.21) : 0,
        look: 0.65,
        hands: [
          [-0.09, 0.43, 0.38],
          [0, 0.45, 0.42],
        ],
        tool: hitting ? [1.55, 0, (u - 0.21) * 2.91] : [0.16, 0, -0.81],
      })
      if (phase === 'ready' || phase === 'windup') pitcher.arms[1].hand.getWorldPosition(b)
      orb.scale.setScalar(phase === 'hit' || phase === 'throw' || phase === 'replay' ? 0.49 : 0.26)
      orb.rotation.x = 6 * t
      streak.forEach((m, i) => {
        const frame = phase === 'replay' ? Math.floor(timer * 66) : history.length - 1
        const p = history[frame - i * 2 - 2]
        m.visible = !!p && (phase === 'hit' || phase === 'throw' || phase === 'replay')
        if (m.visible) m.position.fromArray(p)
      })
      dot.position.set(b.x, 0.09, b.z)
      if (
        phase === 'hit' ||
        phase === 'throw' ||
        replay ||
        (phase === 'rest' && (history.length || outcome === 'Walk'))
      ) {
        const goal =
          {
            Single: 1,
            Double: 2,
            Triple: 3,
            'Home Run': 4,
            Walk: 1,
            'Force Out': 1,
            'Double Play': 1,
          }[outcome] || 0
        let progress = fieldTime / runTime
        if (phase === 'replay') progress = (((timer * 66) / 120) * 1.51) / runTime
        if (phase === 'rest') {
          const at = Math.min(goal || 1, progressAtCatch)
          progress = at + ((goal || 1) - at) * Math.min(1, timer * 1.18)
        }
        runners.forEach((r, i) => {
          const settled = phase === 'rest'
          const out =
            (i === 1 && secondOut) ||
            (settled && !i && ['Fly Out', 'Ground Out', 'Double Play'].includes(outcome))
          r.p.visible = !out && (!i || !!(settled ? previous : s.bases)[i - 1]) && i + progress < 4
          const forced = outcome !== 'Walk' || !i || previous.slice(0, i).every(Boolean)
          const run = phase === 'rest' && (!forced || !goal) ? 0 : progress
          const j = Math.min(3, Math.floor(i + run)),
            u = clamp(i + run - j, 0, 1)
          const [x, z] = bases[j].map((x, k) => x + (bases[j + 1][k] - x) * u)
          const running = phase !== 'rest' || timer < 0.85
          if (i === 0) {
            batter.root.visible = r.p.visible
            r.p.visible = false
            if (!hitting || replay) {
              batter.tool.visible = false
              batter.root.position.set(x, 0.08, -z)
              batter.root.rotation.y = Math.atan2(
                bases[j + 1][0] - bases[j][0],
                bases[j][1] - bases[j + 1][1],
              )
              batter.pose(t, { run: running ? 1 : 0, lean: running ? 0.14 : 0 })
            }
          } else r.move(x, z, t, running)
        })
        if (phase === 'throw' || (phase === 'rest' && relay && !replay)) {
          const target = bases[relay.base]
          const x = (relay.from[0] + target[0]) / 2,
            z = -(relay.from[1] + target[1]) / 2
          const span = Math.max(
            17,
            Math.hypot(relay.from[0] - target[0], relay.from[1] - target[1]) * 0.96,
          )
          const near = clamp((relay.age - 0.18) / relay.duration, 0, 1)
          const zoom = near * near * (0.78 - 0.11 * clamp(1.55 - w.cam.aspect, 0, 1))
          const focusX = x + (target[0] - x) * zoom
          const focusZ = z + (-target[1] - z) * zoom
          const size = span * (1 - zoom * 0.58)
          w.view(focusX + 4, size * 0.94, focusZ + size * 0.86, focusX, 0.38, focusZ, 49)
        } else
          w.view(
            b.x * 0.84 + (replay ? 10 : 3),
            Math.max(6, b.y + 4),
            b.z + (replay ? 9 : 13),
            b.x,
            b.y,
            b.z,
            46,
          )
      } else w.view(0.36, 2.06, 4.45, 0, 1.16, -3.8, 42)
    },
  }
}
