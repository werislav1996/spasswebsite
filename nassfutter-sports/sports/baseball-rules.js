export function inning(limit = 3) {
  return {
    score: [0, 0],
    bases: [false, false, false],
    half: 0,
    balls: 0,
    strikes: 0,
    outs: 0,
    limit,
    over: false,
  }
}
export function play(s, kind) {
  if (kind === 'Ball' && ++s.balls < 4) return kind
  if (kind === 'Strike' && ++s.strikes < 3) return kind
  if (kind === 'Foul') {
    s.strikes = Math.min(2, s.strikes + 1)
    return kind
  }
  if (kind === 'Ball') kind = 'Walk'
  if (kind === 'Strike') kind = 'Strikeout'
  const side = s.half % 2
  if (kind === 'Walk') {
    for (let i = 0; i <= 3; i++) {
      if (i === 3) s.score[side]++
      else if (!s.bases[i]) {
        s.bases[i] = true
        break
      }
    }
  } else if (kind === 'Force Out' || kind === 'Double Play') {
    // Der Läufer von der ersten Base ist aus. Bei drei Aus entfällt jeder Run.
    const double = kind === 'Double Play'
    s.outs += double ? 2 : 1
    if (s.outs < 3 && s.bases[2]) s.score[side]++
    s.bases = [!double, false, s.bases[1]]
  } else if (kind.endsWith('Out') || kind === 'Strikeout') s.outs++
  else {
    const n = { Single: 1, Double: 2, Triple: 3, 'Home Run': 4 }[kind]
    for (let i = 3; i >= 0; i--) {
      if (i && !s.bases[i - 1]) continue
      if (i) s.bases[i - 1] = false
      if (i + n > 3) s.score[side]++
      else s.bases[i + n - 1] = true
    }
  }
  s.balls = s.strikes = 0
  if (s.outs >= 3) {
    s.half++
    s.bases.fill(false)
    s.outs = 0
    s.over = s.half === s.limit * 2
  }
  return kind
}

export const bases = [
  [0, 0],
  [12, 12],
  [0, 24],
  [-12, 12],
  [0, 0],
]
export const positions = [
  [-13, 15],
  [14, 15],
  [6, 24],
  [-7, 23],
  [-26, 38],
  [0, 46],
  [28, 38],
]
export const runTime = 2.92
export const distanceTo = (f, target) => Math.hypot(target[0] - f.x, target[1] - f.z)

export function coverage(field, landing) {
  const available = field.slice()
  function assign(to) {
    const chosen = available.reduce((a, b) => (distanceTo(a, to) < distanceTo(b, to) ? a : b))
    available.splice(available.indexOf(chosen), 1)
    return chosen
  }
  const chase = assign(landing)
  const receivers = [null, assign(bases[1]), assign(bases[2]), assign(bases[3])]
  return { chase, receivers, backup: assign(landing) }
}
export function approach(f, target, step) {
  const distance = distanceTo(f, target)
  if (distance < 0.001) return false
  const k = Math.min(1, step / distance)
  f.x += (target[0] - f.x) * k
  f.z += (target[1] - f.z) * k
  return true
}
export function throwTo(s, carrier, elapsed, secondOut = false) {
  const arrival = (base) => elapsed + 0.18 + distanceTo(carrier, bases[base]) / 26
  if (secondOut) return 1
  if (s.bases[0] && s.outs < 2 && arrival(2) < runTime - 0.025) return 2
  if (arrival(1) < runTime + 0.12) return 1
  return arrival(2) < runTime * 2 + 0.12 ? 2 : 3
}
export function reception(base, elapsed, forced, secondOut) {
  if (secondOut) return elapsed < runTime ? 'Double Play' : 'Force Out'
  if (base === 2 && forced && elapsed < runTime) return 'Relay'
  if (base === 1 && elapsed < runTime) return 'Ground Out'
  if (base === 3 && elapsed >= runTime * 3) return 'Triple'
  return base >= 2 && elapsed >= runTime * 2 ? 'Double' : 'Single'
}

// Bei gut getimten Schlägen bestimmt vor allem der Wisch die Richtung.
// Am Rand des Treffbereichs bleiben verzogene Schläge und Fouls möglich.
export function battingAngle(dx, error) {
  const edge = Math.max(0, Math.abs(error) - 0.085) / 0.125
  return dx * 0.95 + error * 0.82 + Math.sign(error) * edge * edge * 0.98
}
