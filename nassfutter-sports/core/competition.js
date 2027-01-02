export const places = (values) => values.map((v) => values.filter((x) => x > v).length)
export function award(values) {
  const r = places(values)
  return r.map((rank) => {
    const n = r.filter((x) => x === rank).length
    return [5, 3, 2, 1].slice(rank, rank + n).reduce((s, x) => s + x, 0) / n
  })
}
export function bracket(n, sport, doubles) {
  const all = Array.from({ length: n }, (_, i) => i)
  if (n === 1 || ['golf', 'bowling'].includes(sport) || doubles) return [all]
  if (n === 4 && sport === 'boxing')
    return [
      [0, 1],
      [2, 3],
    ]
  return all.flatMap((i) => all.slice(i + 1).map((j) => [i, j]))
}
export function totals(points, wins) {
  return points.map((v, i) => Math.round(v * 60) * 10 + wins[i])
}
export function load(key) {
  try {
    const d = JSON.parse(localStorage.getItem('nfs.1.' + key))
    if (d && typeof d === 'object' && !Array.isArray(d)) return d
  } catch {}
  return {}
}
export function save(key, value) {
  try {
    localStorage.setItem('nfs.1.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
// Only a scored golf match consumes a course. Keep rotating in memory if
// storage is blocked, and never advance twice on a repeated result.
export function cupGolfRotation(length) {
  const { nextGolf } = load('cup')
  let next = Number.isInteger(nextGolf) && nextGolf >= 0 && nextGolf < length ? nextGolf : 0
  return {
    get next() {
      return next
    },
    complete(index) {
      if (index !== next) return
      next = (index + 1) % length
      save('cup', { nextGolf: next })
    },
  }
}
export const labels = {
  played: 'Matches',
  wins: 'Siege',
  losses: 'Niederlagen',
  best: 'Bowlingrekord',
  strikes: 'Strikes',
  spares: 'Spares',
  home: 'Home Runs',
  golf: 'Bestes Loch (Schläge)',
  tennis: 'Tennissiege',
  boxing: 'Boxsiege',
  cups: 'Meisterschaften',
}
