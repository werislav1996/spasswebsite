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
import { inning, play } from './baseball-rules.js'
const bases = [
  [0, 0],
  [12, 12],
  [0, 24],
  [-12, 12],
  [0, 0],
]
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
function runner(w, c) {
  const p = group(w.scene)
  ball(p, c, 0, 1, 0, 0.67, 0.93, 0.54)
  ball(p, 0xffba89, 0, 1.61, 0, 0.59)
  ball(p, c, 0, 1.78, 0, 0.67, 0.32, 0.67)
  box(p, c, 0, 1.7, 0.28, 0.55, 0.08, 0.39)
  const feet = [-1, 1].map((d) => ball(p, ink, 0.15 * d, 0.42, 0, 0.27, 0.8, 0.27))
  shadow(p, 0, 0, 1.25, 0.86, 0.08)
  return {
    p,
    move(x, z, t, run = true) {
      p.position.set(x, 0, -z)
      feet.forEach((leg, i) => (leg.rotation.x = run ? Math.sin(t * 19 + i * PI) * 0.8 : 0))
    },
  }
}
export function create({ w, P, option, training, cup, score, flash, tools, sound, say, stat, done }) {
  stadium(w)
  const s = inning(cup || !option ? 1 : 3)
  const batters = P.map((p) => athlete(w, p.id, 'baseball')),
    pitchers = P.map((p) => athlete(w, training ? (p.id + 1) % 4 : p.id))
  const defense = [
    [-13, 15],
    [14, 15],
    [6, 24],
    [-7, 23],
    [-26, 38],
    [0, 46],
    [28, 38],
  ].map(([x, z]) => ({ x, z, ...runner(w, blue) }))
  const runners = bases.slice(0, 4).map(() => runner(w, 0xfb6b27))
  const orb = ball(w.scene, white, 0, 0, 0, 0.26),
    dot = shadow(w.scene, 0, 0, 0.61, 0.42, 0.096)
  const seam = hoop(orb, 0xee242e, 0, 0, 0, 1.012, 1.012, 0.44)
  seam.rotation.y = 0.53
  const streak = Array.from({ length: 8 }, (_, i) => ball(w.scene, 0xffed85, 0, 0, 0, 0.17 - i * 0.019))
  const aim = group(w.scene, 0, 1.16, 0)
  for (const d of [-1, 1]) {
    box(aim, 0xffde3c, d * 0.5, 0, 0, 0.033, 1.18, 0.032)
    box(aim, 0xffde3c, 0, d * 0.59, 0, 1, 0.032, 0.032)
  }
  const cross = ball(aim, 0xf3573c, 0, 0, 0, 0.15)
  let progressAtCatch = 0,
    covering = [],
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
    batter.root.position.set(-1.04, 0.08, 0)
    batter.root.rotation.y = PI / 2
    pitcher.root.position.set(0, 0.32, -12)
    defense.forEach((f, i) => {
      ;[f.x, f.z] = [
        [-13, 15],
        [14, 15],
        [6, 24],
        [-7, 23],
        [-26, 38],
        [0, 46],
        [28, 38],
      ][i]
      f.move(f.x, f.z, t, false)
    })
    runners.forEach(({ p, move }, i) => {
      p.visible = i > 0 && s.bases[i - 1]
      move(...bases[i], t, false)
    })
    phase = 'ready'
    timer = 0
    swung = false
    replay = false
    history = []
    aim.visible = true
    cross.visible = !training
    tools.hidden = training
    if (select) select.disabled = false
    b.set(0.35, 1.96, -11.7)
    show(training ? 'Rechts zum Schlag wischen' : 'Links werfen · Rechts schlagen')
  }
  function launch(strength) {
    phase = 'windup'
    timer = 0
    aim.visible = false
    tools.hidden = true
    pitch = training ? (option ? 0 : tries % 4) : select.selectedIndex
    if (training) {
      tx = option ? 0 : 0.26 * Math.sin(tries * 7)
      ty = 0.21 * Math.cos(tries)
    }
    flight = [0.78, 1.03, 0.89, 1.18][pitch] / strength
    show('Schlag kurz vor der Platte')
  }
  function result(kind) {
    const before = s.half
    previous = s.bases.slice()
    progressAtCatch = phase === 'hit' ? timer * 0.52 : 0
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
        'Home Run': previous.every(Boolean) ? 'slam' : 'home',
      }[outcome] || outcome.toLowerCase()
    if (before !== s.half && !s.over) say('change', { priority: 2 })
    else if (!replay) say(cue, { priority: cue === 'strikeout' ? 2 : 1 })
    sound(['Single', 'Double', 'Triple', 'Home Run'].includes(kind) ? 'cheer' : 'miss')
    flash(outcome + (before !== s.half && !s.over ? ' · Seitenwechsel' : ''), 1.24)
    phase = 'rest'
    timer = 0
    if (!s.over) show('')
  }
  function input(type, g) {
    if (type !== 'up') return
    if (phase === 'replay') {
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
    } else if (phase === 'pitch' && !swung && (!left || training)) {
      swung = true
      swing = t
      const error = (timer + 0.055 - flight) / flight
      if (Math.abs(error) > 0.21 || Math.abs(tx) > 0.71 || Math.abs(ty) > 0.82) return
      const sweet = clamp(1 - Math.abs(error) * 3.6 - Math.abs(tx) * 0.42 - Math.abs(ty) * 0.41, 0.1, 1)
      const a = error * 5.6 + g.dx * 0.95
      const loft = clamp(0.1 + g.dy * 0.99 - ty * 0.25, 0.04, 0.97)
      const speed = 13 + sweet * 16 + clamp(g.dist / (0.2 + g.age), 0, 2.5)
      dx = Math.sin(a) * speed * Math.cos(loft)
      dz = Math.cos(a) * speed * Math.cos(loft)
      dy = speed * Math.sin(loft)
      phase = 'hit'
      timer = 0
      b.set(tx, 1.16 + ty, 0)
      bounced = false
      history = []
      sound('baseball')
      show('Ball im Spiel')
      const up = (dy + Math.sqrt(dy * dy + 19.62 * b.y)) / 9.81
      const landing = Math.min(up, 60 / Math.hypot(dx, dz))
      const range = (f) => Math.hypot(f.x - dx * landing, f.z - dz * landing)
      covering = [...defense].sort((a, b) => range(a) - range(b)).slice(0, 2)
    }
  }
  function finishHit(kind) {
    if (['Home Run', 'Triple'].includes(kind)) {
      phase = 'replay'
      timer = 0
      outcome = kind
      replay = true
      say(kind === 'Triple' ? 'triple' : s.bases.every(Boolean) ? 'slam' : 'home', { priority: 2 })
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
      if (phase === 'ready' && training && timer > 1.05) launch(1)
      if (phase === 'windup' && timer > 0.34) {
        phase = 'pitch'
        sound('pitch', -0.28)
        timer = 0
      }
      if (phase === 'pitch') {
        const u = timer / flight,
          arc = Math.sin(PI * u)
        b.set(
          0.35 * (1 - u) + tx * u + arc * [0, -0.72, 0.63, 0.11][pitch],
          1.96 * (1 - u) + (1.16 + ty) * u + arc * [0.19, 0.61, 0.14, 0.42][pitch],
          -11.7 + 11.7 * u,
        )
        if (u > 1.16) result(swung || (Math.abs(tx) <= 0.5 && Math.abs(ty) <= 0.59) ? 'Strike' : 'Ball')
      } else if (phase === 'hit') {
        const d = dt * 1.51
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
        for (const f of defense) {
          const x = b.x - f.x,
            z = -b.z - f.z,
            dist = Math.hypot(x, z) || 0.001
          const speed = Math.min(dist, (covering.includes(f) ? 4.9 : 1.14) * d)
          f.x += (x * speed) / dist
          f.z += (z * speed) / dist
          f.move(f.x, f.z, t)
          if (dist < 1.31 && b.y < 2.05) {
            if (!bounced) return finishHit('Fly Out')
            const travel = timer * 1.51 + Math.hypot(f.x - 12, f.z - 12) / 24
            return finishHit(
              travel < 2.92
                ? 'Ground Out'
                : travel < 5.8
                  ? 'Single'
                  : travel < 8.7
                    ? 'Double'
                    : 'Triple',
            )
          }
        }
        if (dist >= 60 || timer > 5.6)
          return finishHit(dist > 54 ? 'Triple' : dist > 34 ? 'Double' : 'Single')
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
      pitcher.pose(t, {
        twist: wind * 0.95,
        hands: [
          [-0.29, 0.46, 0.23],
          [0.35, 0.88 + wind * 0.35, 0.31 - wind * 0.66],
        ],
      })
      batter.pose(t, {
        twist: hitting ? (u - 0.24) * 1.68 : 0,
        look: 0.65,
        hands: [
          [-0.09, 0.43, 0.38],
          [0, 0.45, 0.42],
        ],
        tool: hitting ? [1.55, 0, (u - 0.21) * 2.91] : [0.16, 0, -0.81],
      })
      if (phase === 'ready' || phase === 'windup') pitcher.arms[1].hand.getWorldPosition(b)
      orb.scale.setScalar(phase === 'hit' || phase === 'replay' ? 0.49 : 0.26)
      orb.rotation.x = 6 * t
      streak.forEach((m, i) => {
        const frame = phase === 'replay' ? Math.floor(timer * 66) : history.length - 1
        const p = history[frame - i * 2 - 2]
        m.visible = !!p && (phase === 'hit' || phase === 'replay')
        if (m.visible) m.position.fromArray(p)
      })
      dot.position.set(b.x, 0.09, b.z)
      if (phase === 'hit' || replay || (phase === 'rest' && (history.length || outcome === 'Walk'))) {
        const goal = { Single: 1, Double: 2, Triple: 3, 'Home Run': 4, Walk: 1 }[outcome] || 0
        const progress =
          phase === 'rest'
            ? Math.min(goal, progressAtCatch) +
              (goal - Math.min(goal, progressAtCatch)) * Math.min(1, timer * 1.18)
            : timer * 0.52
        runners.forEach((r, i) => {
          r.p.visible = (!i || !!(phase === 'rest' ? previous : s.bases)[i - 1]) && i + progress < 4
          const forced = outcome !== 'Walk' || !i || previous.slice(0, i).every(Boolean)
          const run = phase === 'rest' && !forced ? 0 : progress
          const j = Math.min(3, Math.floor(i + run)),
            u = clamp(i + run - j, 0, 1)
          r.move(...bases[j].map((x, k) => x + (bases[j + 1][k] - x) * u), t)
        })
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
