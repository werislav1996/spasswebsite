import { clamp } from '../core/paint.js'

export const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}
const mix = (a, b, t) => a + (b - a) * t
const pulse = (t, from, to) => {
  const x = clamp((t - from) / (to - from), 0, 1)
  return 4 * x * (1 - x)
}
const profiles = [
  // Atemtempo, Gewichtsverlagerung, Stand, Kopfneigung, Schulterhöhe
  [2.65, 2.2, 2, -0.033, 0],
  [3.6, 1.7, 3, 0.035, -1],
  [2.15, 1.7, -2, -0.075, -1.4],
  [2.35, 0.9, 1, 0.015, 3],
]
// Schulterweg, Absenken und Handgelenk nach dem Kontakt, in lokalen Figurenkoordinaten.
const follow = {
  airhockey: [-3, 4, 0.16],
  pong: [-1, 5, -0.2],
  tictactoe: [3, 3, 0.26],
  fingerfootball: [4, -2, 0.52],
  tanks: [-5, 4, -0.23],
  coins: [3, -2, 0.47],
  tugofwar: [-4, 3, -0.12],
  quickdraw: [-3, -2, -0.25],
  battleships: [1, 2, 0.23],
  connectfour: [2, -2, 0.32],
  billiards: [4, 1, 0.18],
  archery: [-2, -1, -0.28],
  bomb: [2, 4, 0.36],
}
const wins = new Set(['joy', 'success', 'roundWin', 'win'])
const losses = new Set(['anger', 'fail', 'roundLoss', 'loss'])

// The timeline belongs to one visible actor, never to a character ID or a player's hitbox.
export function motion(id, state, t, o = {}) {
  const track = o.track ?? {}
  const changed = track.state !== state || t < track.time
  if (changed) {
    track.oldState = track.state ?? (o.ceremony ? 'idle' : state)
    track.from = track.frame
    track.state = state
    track.start = t
  }
  const dt = clamp(t - (track.time ?? t), 0, 0.1)
  track.time = t
  const reduced = !!o.reduced
  const age = reduced ? 2.3 : t - track.start
  const clock = reduced ? 1.2 : t
  const win = wins.has(state),
    loss = losses.has(state)
  const peak = state === 'win' || state === 'loss'
  const a = age * (peak ? 1 : 1.8)
  const [speed, drift, width, yaw, shoulder] = profiles[id]
  const breath = Math.sin(clock * speed + id * 1.39)
  const sway = Math.sin(clock * speed * 0.55 + id)
  const focused = state === 'ready' || state === 'focus'
  const talk = reduced ? 0 : (o.energy ?? 0)
  const lift = smooth(0.08, 0.36, a),
    settle = smooth(0.67, 1.34, a)
  let x = drift * sway,
    y = shoulder + 1.42 * breath
  let tilt = yaw + 0.03 * sway,
    hop = 0,
    stance = width,
    heel = 0,
    twist = 0,
    wrist = 0,
    reach = 0
  let tail = Math.sin(clock * 2.1),
    look = o.look ?? 0
  let left = [-26, 28],
    right = [26, 28],
    item = 0
  if (id === 0) {
    right = [24 + 2 * sway, 22 + 2 * breath]
    left = [-27, 29 + 3 * sway]
    if (focused) {
      left = [-19, 16]
      right = [23, 12]
      twist = 0.07
      y += 2
    }
    if (win) {
      // Zwei ungleich hohe Sprünge, dann den Imbiss auf der Hand auffangen.
      const first = pulse(a, 0.13, 0.57),
        second = pulse(a, 0.62, 1.03)
      hop = first * 12 + second * 7
      y += 5 * (pulse(a, 0, 0.14) + pulse(a, 0.56, 0.66) + 0.6 * pulse(a, 1, 1.13))
      tilt -= 0.15 * first - 0.11 * second
      left = [-39, 15 - lift * 33 - first * 14 + 4 * breath]
      right = [39, 15 - lift * 35 - second * 16 + 32 * settle]
      item = peak ? smooth(0.93, 1.25, a) : 0
      heel = -hop * 0.45
    } else if (loss) {
      const shrug = lift - 0.6 * settle
      y -= 4 * shrug
      tilt += 0.21 * Math.sin(a * 13) * (1 - smooth(0.25, 1.38, a)) + 0.12 * settle
      left = [-39, 17 - 20 * shrug]
      right = [37, 16 - 18 * shrug]
      item = peak ? smooth(0.7, 1.05, a) : 0
    }
  } else if (id === 1) {
    // Takt mit dem linken Fuss, dann rechte Faust hoch oder Arme vor der Brust kreuzen.
    heel = -3.4 * Math.max(0, Math.sin(clock * 8.6)) ** 4
    left = [-23, 23]
    right = [29, 14 + 2 * breath]
    twist = -0.055
    if (focused) {
      left = [-20, 17]
      right = [24, 10]
      x += 3
      tilt = 0.09
      stance += 2
    }
    if (win) {
      const punch = pulse(a, 0.14, 0.52) + 0.7 * pulse(a, 0.58, 0.94)
      x -= punch * 3
      y -= punch * 4
      right = [40 + 2 * punch, 13 - lift * 41 - 16 * punch + 4 * settle]
      left = [-21, 23]
      twist = -0.09 * lift
      tilt = -0.06 - punch * 0.11 + 0.13 * pulse(a, 1.02, 1.31)
      heel = -5 * punch
      item = peak ? smooth(0.35, 0.62, a) : 0
    } else if (loss) {
      const fold = smooth(0.22, 0.59, a)
      left = [mix(-34, 13, fold), 20 - fold * 8]
      right = [mix(34, -13, smooth(0.36, 0.73, a)), 21]
      tilt = -0.17 * lift + 0.14 * pulse(a, 0.58, 0.82)
      heel *= 1.9
      x -= 3 * fold
    }
  } else if (id === 2) {
    // Kleine Verbeugung aus der Hüfte, ein ausgestreckter Arm, versetzter Stand.
    left = [-29, 27]
    right = [21, 21]
    twist = 0.065
    if (focused) {
      left = [-24, 19]
      right = [14, 8]
      tilt -= 0.048
      look = o.look ?? 0.42 * sway
    }
    if (win) {
      const bow = pulse(a, 0.15, 0.85)
      x -= 4 * bow
      y += 6 * bow
      twist = -0.16 * bow + 0.04
      tilt = -0.15 * bow + 0.11 * lift + 0.024 * breath
      left = [-6, 10]
      right = [28 + 15 * lift, 22 - 25 * lift - 21 * pulse(a, 0.33, 1.28) + 2 * breath]
      heel = 6 * bow
      item = peak ? smooth(0.4, 0.79, a) : 0
    } else if (loss) {
      tilt = 0.16 * lift + 0.12 * Math.sin(9 * a) * (1 - settle)
      y += 4 * smooth(0.48, 1.28, a)
      left = [-36, 23 - 15 * lift + 8 * settle]
      right = [18, 16 + 10 * settle]
      twist = -0.09
    }
  } else {
    left = [-22, 25 + 1.5 * breath]
    right = [22, 25 - 1.5 * breath]
    if (focused) {
      y += 4
      tilt -= 0.06
      left = [-21, 16]
      right = [21, 16]
      tail = Math.sin(clock * 5)
    }
    if (win) {
      hop = 7 * pulse(a, 0.15, 0.52)
      const proud = smooth(0.46, 0.89, a)
      y -= 3 * proud
      left = [-40, 17 - 36 * lift - 9 * pulse(a, 0.22, 0.69) + 10 * settle]
      right = [40, 17 - 36 * lift - 10 * pulse(a, 0.55, 0.94) + 10 * settle]
      tilt = -0.14 * proud + breath * 0.025
      tail = Math.sin(clock * 4.9)
      item = peak ? smooth(0.56, 0.94, a) : 0
    } else if (loss) {
      const hiss = pulse(a, 0.16, 0.69)
      x += (1 - settle) * Math.sin(a * 31) * 2.3
      y += 5 * lift - 6 * hiss
      left = [-32 - 6 * hiss, 31 - 27 * hiss]
      right = [32 + 6 * hiss, 31 - 27 * hiss]
      tail = Math.sin(clock * 10.4)
      tilt = -0.09 * lift
      stance += 6
    }
    if (state === 'groom' || (state === 'idle' && clock % 8 > 6)) {
      right = [12, -1 + Math.sin(clock * 9) * 5]
      tilt = 0.13
    }
  }
  if (state === 'surprise') {
    const jump = pulse(age, 0, 0.36)
    hop += 6 * jump
    left = [-37, 10 - jump * 19]
    right = [37, 10 - jump * 19]
    tilt += 0.11 * (id % 2 ? 1 : -1)
  }
  if (state === 'nerves') {
    x += Math.sin(clock * 29) * 1.3
    look = o.look ?? Math.sin(clock * 8)
  }
  if (state === 'action') {
    const load = reduced ? 0 : pulse(age, 0, 0.1)
    const drive = reduced ? 1 : smooth(0.04, 0.14, age) - smooth(0.23, 0.47, age)
    right = [24 + 13 * drive - 4 * load, 15 - 15 * drive + 5 * load]
    twist += 0.11 * drive - 0.06 * load
    x += 2 * drive
  }
  if (focused && o.role && !reduced) {
    // Der Blick geht voran. Erst anschliessend verlagert sich das Gewicht.
    const brace = smooth(0.035, id === 1 ? 0.12 : 0.21, age)
    reach = brace * (id === 0 ? 4.5 : 3)
    x += clamp(look, -1, 1) * reach
    if (id === 2) tilt *= 1 - 0.5 * brace
    if (id === 3) {
      stance += 4 * brace
      tail -= 0.47 * look * brace
    }
  }
  const elapsed = o.contact ? t - o.contact.t : Infinity
  if (!reduced && elapsed >= 0 && elapsed < 0.48 && follow[o.role]) {
    const [dx, dy, flick] = follow[o.role]
    const impulse = o.contact.intensity
    const strike = impulse * pulse(elapsed, 0, id === 1 ? 0.19 : id === 2 ? 0.36 : 0.28)
    const recovery = impulse * pulse(elapsed, 0.12, 0.48)
    reach += 4 * strike - 2 * recovery
    x += dx * strike
    y += dy * strike
    wrist = flick * strike
    if (id === 0) {
      x += 4 * strike - 3 * recovery
      y += 3.5 * recovery
      stance += 4 * strike
    } else if (id === 1) {
      wrist += 0.52 * strike - 0.19 * recovery
      twist += 0.09 * strike
      heel -= 4 * strike
    } else if (id === 2) {
      x -= 1.8 * recovery
      tilt -= 0.08 * recovery
      wrist += 0.13 * recovery
    } else {
      stance += 5 * strike
      y += 3 * strike
      tail += 0.86 * (recovery - strike)
      heel -= 3 * recovery
    }
  }
  const r = o.reaction
  if (r && t >= r.t && t < r.t + r.duration) {
    const u = (t - r.t) / r.duration
    const k = reduced ? 0.45 : pulse(u, 0, 1)
    switch (r.kind) {
      case 'save':
        tilt += 0.21 * k
        x -= 5 * k
        break
      case 'near':
        tilt -= 0.23 * k
        y += 3 * k
        break
      case 'rebound':
        x += 6 * k
        tilt -= 0.1 * k
        break
      case 'fumble':
        y += 6 * k
        tilt += 0.16 * k
        break
      case 'close':
        y -= 3 * k
        tilt -= 0.13 * k
        break
      case 'reject':
        tilt += reduced ? -0.12 : 0.23 * k * Math.sin(4 * Math.PI * u)
        break
    }
  }
  if (o.heel !== undefined) heel = o.heel
  y -= hop
  y += o.duck || 0
  x += o.lean || 0
  stance += o.stance || 0
  const f = {
    x,
    y,
    tilt: tilt + talk * 0.045,
    twist,
    hop,
    stance,
    heel,
    tail,
    wrist,
    reach,
    look,
    item,
    talk,
    lx: left[0] + x,
    ly: left[1] + y,
    rx: right[0] + x,
    ry: right[1] + y,
  }
  const blend = smooth(0, state === 'action' ? 0.09 : 0.2, age)
  if (track.from && blend < 1) {
    for (const k of Object.keys(f)) {
      const weight = k === 'look' && o.role ? smooth(0, 0.045, age) : blend
      f[k] = mix(track.from[k], f[k], weight)
    }
  } else track.from = null
  if (track.frame && !reduced) {
    for (const k of ['look', 'talk']) f[k] = mix(track.frame[k], f[k], 1 - Math.exp(-dt * 29))
  }
  track.frame = f
  return { ...f, age, clock, win, loss, blend, old: track.oldState, reduced }
}
