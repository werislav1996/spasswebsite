export function match(target = 1) {
  return { points: [0, 0], games: [0, 0], target, server: 0, faults: 0, winner: null }
}
export function point(s, i) {
  const a = s.points
  s.faults = 0
  if (++a[i] >= 4 && a[i] - a[1 - i] >= 2) {
    s.games[i]++
    s.server = 1 - s.server
    s.points = [0, 0]
    if (s.games[i] === s.target) s.winner = i
    return 'Spiel'
  }
  return 'Punkt'
}
export function fault(s) {
  if (++s.faults === 1) return 'Erster Fehler'
  point(s, 1 - s.server)
  return 'Doppelfehler'
}
export function count(s) {
  const [a, b] = s.points
  if (Math.min(a, b) >= 3) return a === b ? 'Einstand' : a > b ? 'Vorteil links' : 'Vorteil rechts'
  return [0, 15, 30, 40][a] + ' : ' + [0, 15, 30, 40][b]
}
