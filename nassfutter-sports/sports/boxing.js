import {
  V,
  box,
  tube,
  bar,
  group,
  ball,
  hoop,
  shadow,
  ink,
  white,
  blue,
  gold,
  batch,
  panel,
  stands,
  clamp,
  PI,
} from '../core/world.js'
import { athlete } from '../characters/athlete.js'
import { fighter, contact, countOut, bell } from './boxing-rules.js'
function arena(w) {
  const s = w.scene,
    p = group(s)
  s.fog.color.set(0x172b5b)
  s.fog.density = 0.052
  box(p, 0x152449, 0, 7, 0, 52, 1, 46)
  box(p, 0x0c2550, 0, -0.81, 0, 36, 0.25, 36)
  box(p, blue, 0, -0.33, 0, 7, 0.64, 7)
  hoop(p, 0x77c9ea, 0, 0.003, 0, 4.1, 4.1, 0.045).rotation.x = PI / 2
  const floor = box(s, 0x368ecb, 0, -0.055, 0, 6.96, 0.103, 6.96)
  floor.receiveShadow = true
  for (const d of [-1, 1]) {
    for (const k of [-1, 1]) {
      tube(p, d === 1 ? blue : 0xd83341, d * 3.18, 0.91, k * 3.18, 0.31, 1.94)
      box(p, white, d * 3.09, 1.14, k * 3.09, 0.35, 1.19, 0.36)
      for (let i = 0; i < 5; i++) {
        const x = d * (3.9 + i * 0.57)
        tube(p, ink, x, 5.23, k * 4, 0.49, 0.41)
        ball(p, white, x, 5.01, k * 4, 0.49, 0.19, 0.49)
      }
    }
    for (let i = 0; i < 4; i++) {
      const c = [blue, white, white, 0xe93846][i],
        y = 0.43 + i * 0.36
      bar(p, c, [d * 3.18, y, -3.18], [d * 3.18, y, 3.18], 0.073)
      if (d < 0) bar(p, c, [-3.18, y, d * 3.18], [3.18, y, d * 3.18], 0.073)
    }
    stands(w, d * 8.6, 0, 14, (-d * PI) / 2, 5)
  }
  tube(p, gold, 2.64, 1.25, -3.41, 0.57, 0.17).rotation.x = PI / 2
  batch(p)
  stands(w, 0, -7.7, 19, 0, 6)
  panel(s, 0, 4.6, -8, 5.61, 1.11, 'NASSFUTTER', '#062c58')
}
export function create({
  w,
  P,
  elimination,
  cpu = 0,
  cup,
  training,
  option,
  score,
  flash,
  sound,
  say,
  done,
}) {
  arena(w)
  const rigs = P.map((p) => athlete(w, p.id, 'boxing')),
    fighters = [fighter(), fighter()],
    held = new Map()
  const bag = group(w.scene, 0.76, 2.82, 0)
  bag.visible = training
  tube(bag, ink, 0, -0.29, 0, 0.073, 0.74)
  tube(bag, 0xee4543, 0, -1.65, 0, 0.86, 1.9)
  for (const y of [-0.81, -2.48]) tube(bag, ink, 0, y, 0, 0.88, 0.21)
  const limit = cup ? 1 : 3,
    length = cup ? 30 : 60
  let round = 1,
    time = length,
    t = 0,
    phase = 'round',
    down = 0,
    age = 0,
    endLabel = '',
    winner = null,
    challenge = 0,
    targets = 0,
    success = 0,
    cueTime = 0,
    lastCount = 0,
    recovery = -2,
    bagHit = -2
  const glove = new V(),
    centre = new V()
  const cues = ['Gerade', 'Haken', 'Aufwärtshaken', 'Deckung', 'Ausweichen']
  function react(action) {
    if (!training || !option || cueTime < 0 || challenge !== action) return
    success++
    cueTime = -0.65
    flash('Richtig!', 0.5)
    sound('click')
  }
  function updateHUD() {
    if (training)
      return score(
        [
          option ? 'Reaktion' : 'Boxsack',
          option ? success + ' / ' + targets : fighters[0].points + ' Pkt.',
        ],
        option ? cues[challenge] : 'Tippen · Halten · Wischen',
      )
    const parts = fighters.map(
      (f, i) =>
        P[i].name +
        ' ' +
        Math.max(0, Math.round(f.health)) +
        ' ♥ · ' +
        Math.floor(f.energy) +
        ' % · ' +
        f.points +
        ' P' +
        '<i class="energy" style="--energy:' +
        Math.floor(f.energy) +
        '%;--fill:' +
        (f.energy < 20 ? '#e64834' : f.guard ? '#188bd3' : '#08ad8e') +
        '"></i>',
    )
    score(
      [parts[0], 'Runde ' + round + ' · ' + Math.ceil(time) + ' s', parts[1]],
      phase === 'count'
        ? 'Schnell tippen zum Aufstehen'
        : phase === 'pause'
          ? 'Durchatmen'
          : fighters.some((f) => f.counter > t)
            ? 'Kontern · ' + P[fighters.findIndex((f) => f.counter > t)].name
            : fighters.some((f) => f.energy < 15)
              ? 'Kurz erholen'
              : fighters.some((f) => f.guard)
                ? 'Deckung aktiv'
                : 'Halten deckt · Wischen schlägt',
      [0, 1],
    )
  }
  let decision = 0
  function cpuTurn() {
    if (phase === 'count' && down === 1) {
      fighters[1].taps = Math.floor(age * (0.88 + cpu * 0.34))
      return
    }
    if (phase !== 'round' || decision > t) return
    const me = fighters[1]
    held.delete('cpu')
    if (me.energy < 22) {
      decision = t + 0.85
      return
    }
    const defend = fighters[0].attack && Math.random() < cpu / 7
    const button = defend ? (Math.random() < 0.6 ? 0 : 4) : 1 + Math.floor(Math.random() * 3)
    const move = { id: 'cpu', key: { player: 1, button }, v: Math.random(), dx: 0, dy: 0 }
    input('down', move)
    if (button) input('up', move)
    decision = t + 1.28 - cpu * 0.165 + Math.random() * 0.33
  }
  function input(type, s) {
    const i = training ? 0 : (s.key?.player ?? (s.u < 0.5 ? 0 : 1)),
      a = fighters[i]
    if (!a || (cpu && i === 1 && s.id !== 'cpu')) return
    if (type === 'cancel') {
      held.delete(s.id)
      a.guard = false
      return
    }
    if (phase === 'count') {
      if (i === down && type === 'down') a.taps++
      return
    }
    if (phase !== 'round') return
    if (type === 'down') {
      held.set(s.id, { i, start: t, guarding: false, moved: false, key: s.key })
      return
    }
    const hold = held.get(s.id)
    if (!hold) return
    if (Math.hypot(s.dx, s.dy) > 0.05) hold.moved = true
    if (type !== 'up') return
    held.delete(s.id)
    a.guard = [...held.values()].some((o) => o.i === i && o.guarding)
    if (hold.guarding) return
    const key = s.key?.button,
      d = i ? -1 : 1
    if (key === 4 || (!s.key && s.dx * d < -0.082 && Math.abs(s.dx) > Math.abs(s.dy))) {
      if (a.energy >= 9) {
        a.dodge = 0.42
        a.energy -= 9
        react(4)
      }
      return
    }
    if (key === 0) return
    if (a.attack || a.stun > 0 || a.energy < 10) return
    const hand = s.key ? +(key !== 1) : +(s.u * 2 - i >= 0.5)
    const kind =
      key === 3 || (!s.key && s.dy > 0.1 && s.dy >= Math.abs(s.dx))
        ? 'upper'
        : key === 1 || (!s.key && s.dx * d > 0.07 && Math.abs(s.dx) > Math.abs(s.dy))
          ? 'hook'
          : 'jab'
    a.combo = t - a.last < 0.69 ? a.combo + 1 : 0
    a.last = t
    sound('swing', i ? 0.45 : -0.45)
    a.attack = { hand, kind, age: 0, body: s.v > 0.69 && kind !== 'upper', hit: false }
    a.energy = Math.max(0, a.energy - (kind === 'jab' ? 10 : 16))
    react(['jab', 'hook', 'upper'].indexOf(kind))
  }
  function stop(label, win = null) {
    phase = 'end'
    winner = win
    endLabel = label
    age = 0
    sound('bell')
    const victor =
      win ??
      (fighters[0].points === fighters[1].points ? -1 : +(fighters[1].points > fighters[0].points))
    if (victor >= 0) rigs[victor].react('win', t)
    sound('cheer')
    say(
      {
        'K. o.': 'knockout',
        'Technischer K. o.': 'technical',
        Punktsieg: 'points',
        Unentschieden: 'draw',
      }[label],
      { priority: 3, delay: 0.16 },
    )
    flash(label, 1.38)
  }
  function pose(i) {
    const a = fighters[i],
      r = rigs[i],
      d = i ? -1 : 1
    const attack = a.attack,
      k = attack ? Math.sin((PI * attack.age) / 0.34) : 0
    const slip = Math.sin((PI * a.dodge) / 0.42)
    r.root.position.set(
      -d * (0.771 + 0.035 * Math.sin(t * 3 + i) + slip * 0.32 - 0.124 * k),
      0,
      slip * 0.42,
    )
    r.root.rotation.y = (d * PI) / 2
    const dropped =
      i === down && (phase === 'count' || (phase === 'end' && endLabel.endsWith('K. o.')))
    const turn = dropped
      ? phase === 'end' && endLabel === 'K. o.'
        ? 1
        : Math.min(1, age / 0.43)
      : i === down
        ? Math.max(0, 1 - (t - recovery) / 0.44)
        : 0
    const fall = turn * turn * (3 - 2 * turn)
    r.root.rotation.order = 'ZXY'
    r.root.rotation.z = d * 1.53 * fall
    r.root.position.y = 0.265 * fall + 0.12 * Math.sin(PI * fall)
    r.root.position.x -= d * 0.19 * fall
    const hands = [-1, 1].map((sign, j) => {
      if (!attack || attack.hand !== j)
        return [sign * (a.guard ? 0.15 : 0.27), a.guard ? 0.89 : 0.61, 0.46]
      const hook = attack.kind === 'hook',
        upper = attack.kind === 'upper'
      return [
        sign * (0.255 * (1 - k) + (hook ? 0.34 * Math.sin((2 * attack.age * PI) / 0.34) : 0)),
        0.52 +
          k * (attack.body ? -0.13 : upper ? 0.55 : 0.43) -
          (upper ? 0.19 * Math.sin((attack.age * PI * 2) / 0.34) : 0),
        0.44 + k * (hook ? 0.55 : upper ? 0.51 : 0.63),
      ]
    })
    r.pose(t, {
      hands,
      shift: -0.34 + 0.62 * k + (1 - k) * 0.11 * Math.sin(5 * t + i),
      step: 0.69,
      bend: 0.09 + 0.14 * slip + 0.22 * Math.sin(PI * fall) + 0.031 * Math.sin(6 * t),
      lean: -a.stun * 1.6 + 0.16 * (1 - a.energy / 100),
      nod: 0.11 * (1 - a.energy / 100) - 0.09 * k,
      look: -d * 0.19,
      tilt: d * a.stun * 0.76,
      twist: k * (attack?.hand ? -0.26 : 0.26),
    })
  }
  function testHit(i) {
    const a = fighters[i],
      b = fighters[1 - i],
      p = a.attack
    if (!p || p.hit || p.age > 0.235 || p.age < 0.086) return
    rigs[i].arms[p.hand].hand.getWorldPosition(glove)
    if (training) centre.set(0.76, glove.y, 0)
    else {
      const target = rigs[1 - i]
      target.root.localToWorld(centre.set(0, p.body ? 1.16 : 1.73, 0.065))
    }
    if (centre.distanceTo(glove) > (p.body ? 0.46 : 0.52)) return
    p.hit = true
    bagHit = t
    const msg = contact(a, b, p.body ? 'body' : 'head', p.kind, t)
    if (training) {
      b.health = 100
      b.stun = 0
      sound('punch')
      return
    }
    if (msg === 'Daneben') return
    sound(
      msg === 'Block' ? 'block' : 'punch',
      i ? -0.26 : 0.26,
      msg === 'Block' ? 0.75 : msg === 'Konter' ? 1.24 : p.kind === 'jab' ? 0.82 : 1.08,
    )
    if (msg === 'Block') say('block', { priority: 0 })
    else if (msg === 'Konter') say('counter', { priority: 0 })
    else if (a.combo === 2 && msg !== 'Niederschlag') say('combo', { priority: 0 })
    else if (msg === 'Kopftreffer' && p.kind !== 'jab') say('clean', { priority: 0 })
    if (msg === 'Technischer K. o.') {
      down = 1 - i
      return stop(msg, i)
    }
    if (msg === 'Niederschlag') {
      phase = 'count'
      sound('cheer', 0, 0.5)
      lastCount = 0
      down = 1 - i
      age = 0
      held.clear()
      a.attack = b.attack = null
      flash(msg, 0.9)
    } else flash(msg, 0.45)
  }
  sound('bell')
  if (!training) say(cup ? 'final' : 'start', { priority: 3, delay: 0.2 })
  updateHUD()
  return {
    input,
    pause() {
      held.clear()
      fighters.forEach((f) => (f.guard = false))
    },
    step(dt) {
      age += dt
      t += dt
      if (cpu) cpuTurn()
      if (phase === 'end') {
        rigs.forEach((r, i) => pose(i))
        if (age > 1.5)
          done(
            fighters.map((f, i) => (winner === null ? f.points : +(winner === i))),
            endLabel,
          )
        return
      }
      if (phase === 'count') {
        const msg = countOut(fighters[down], age)
        if (msg === 'K. o.') stop(msg, 1 - down)
        else if (msg === 'Weiter') {
          phase = 'round'
          recovery = t
          say('up', { priority: 3 })
          flash('Weiter!', 0.6)
        } else if (age >= 1 && Math.floor(age) > lastCount) {
          lastCount = Math.floor(age)
          say(String(lastCount), { priority: 3, brief: true, delay: 0 })
          flash(P[down].name + ' · ' + lastCount + ' / 10', 1.02)
        }
      } else if (phase === 'pause') {
        if (age > 2) {
          phase = 'round'
          round++
          say(round === limit ? 'final' : 'second', { priority: 3, delay: 0.16 })
          time = length
          sound('bell')
        }
      } else {
        if (training && option) {
          cueTime += dt
          if (cueTime > 2.6 || (cueTime >= 0 && cueTime - dt < 0) || !targets) {
            challenge = (targets * 3) % 5
            targets++
            cueTime = 0
          }
        }
        if (!training && (time -= dt) <= 0) {
          time = 0
          const msg = bell(round, limit, fighters)
          held.clear()
          if (msg === 'Punktsieg') {
            if (fighters[0].points === fighters[1].points) {
              if (!elimination) return stop('Unentschieden')
              if (fighters[0].downs === fighters[1].downs) {
                time = 10
                say('extra', { priority: 3 })
                flash('Gleichstand · 10 s Verlängerung')
                return
              }
              return stop(msg, +(fighters[0].downs > fighters[1].downs))
            }
            return stop(msg)
          }
          phase = 'pause'
          age = 0
          sound('bell')
          say('rest', { priority: 3 })
          flash('Rundenpause', 1.85)
        }
        fighters.forEach((a, i) => {
          a.guard = false
          for (const hold of held.values()) {
            if (hold.i !== i || (hold.key && hold.key.button !== 0)) continue
            if (!hold.moved && t - hold.start >= 0.18) hold.guarding = true
            if (hold.guarding && a.energy > 2) a.guard = true
          }
          if (a.guard) react(3)
          a.dodge = Math.max(0, a.dodge - dt)
          a.stun = Math.max(0, a.stun - dt)
          if (a.attack) {
            if ((a.attack.age += dt) > 0.34) a.attack = null
          } else a.energy = clamp(a.energy + dt * (a.guard ? -2.8 : 15), 0, 100)
          if (!a.stun && !a.attack) a.health = Math.min(100, a.health + dt * 0.88)
        })
      }
      rigs.forEach((r, i) => pose(i))
      if (phase === 'round') for (let i = 0; i < rigs.length && phase === 'round'; i++) testHit(i)
      bag.rotation.z = Math.sin((t - bagHit) * 9) * 0.24 * Math.exp(-3 * (t - bagHit))
    },
    draw() {
      updateHUD()
      w.view(0.17, 1.54, Math.max(3.56, 4.9 / w.cam.aspect), 0, 1.11, 0, 46)
    },
  }
}
