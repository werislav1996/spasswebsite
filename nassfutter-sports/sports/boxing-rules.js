export function fighter() {
  return {
    health: 100,
    energy: 100,
    points: 0,
    blocks: 0,
    downs: 0,
    guard: false,
    dodge: 0,
    stun: 0,
    attack: null,
    combo: 0,
    last: -5,
    taps: 0,
    counter: -1,
  }
}
export function contact(a, b, zone, kind, time = Infinity) {
  if (b.dodge > 0.06) return 'Daneben'
  if (b.guard && b.energy > 6) {
    b.energy -= 6
    b.blocks++
    if (Number.isFinite(time)) b.counter = time + 0.45
    return 'Block'
  }
  const counter = a.counter > time || (b.attack && b.attack.age > 0.18)
  a.counter = b.counter = -1
  const power = kind === 'jab' ? 8 : kind === 'hook' ? 13 : 15
  b.health -= power + Math.min(3, a.combo) + (counter ? 4 : 0)
  if (zone === 'body') b.energy = Math.max(0, b.energy - 9)
  a.points += (zone === 'body' ? 1 : 2) + (counter ? 1 : 0)
  b.stun = 0.13
  b.combo = 0
  if (b.health <= 0) {
    b.downs++
    b.taps = 0
    a.points += 4
    return b.downs === 3 ? 'Technischer K. o.' : 'Niederschlag'
  }
  return counter ? 'Konter' : zone === 'body' ? 'Körpertreffer' : 'Kopftreffer'
}
export function countOut(b, elapsed) {
  if (elapsed >= 10) return 'K. o.'
  if (elapsed >= 2 && b.taps >= 4 + b.downs * 2) {
    b.health = 74
    b.energy = 68
    b.stun = 0
    b.guard = false
    return 'Weiter'
  }
  return 'Zählen'
}
export function bell(round, limit, boxers) {
  if (round >= limit) return 'Punktsieg'
  for (const f of boxers) {
    f.counter = -1
    f.energy = 100
    f.health = Math.min(100, f.health + 24)
    f.attack = null
    f.guard = false
  }
  return 'Pause'
}
