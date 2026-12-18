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

// In der Seitenansicht ist ein Wisch über den Platz ein gerader Schlag.
// Bei vertikalem Schwung bleibt die bisherige horizontale Feinsteuerung erhalten.
export function placement(g, serve, serviceSide, gap, width, moving = false) {
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  // Die beiden Zielachsen treffen sich diagonal. Ein weicher Übergang
  // hält den Zielpunkt auch bei minimalem Zittern des Fingers stabil.
  const mix = g.key ? 0 : clamp(0.5 + (Math.abs(g.dx) - Math.abs(g.dy)) / 0.075, 0, 1)
  const across = mix * mix * (3 - 2 * mix)
  const length = Math.hypot(g.dx, g.dy)
  // Bei Kontakt während des Wischens die noch laufende Bewegung abschätzen.
  const scale = moving ? clamp(0.2 / Math.max(0.07, g.age), 1, 2.3) : 1
  const pace = clamp((length * scale) / (0.16 + g.age * scale), 0, 1.6)
  const tilt = (g.dx * (1 - across) - g.dy * across) * scale
  const aim = Math.sign(tilt) * Math.max(0, Math.abs(tilt) - 0.018)
  const lob = !serve && across < 0.1 && g.dy * scale > 0.48
  const slice = !serve && across < 0.1 && g.dy * scale < -0.065
  const spin = lob ? 0 : slice ? -1 : pace > 0.54 ? 1 : 0
  return {
    name: lob ? 'Lob' : slice ? 'Slice' : spin ? 'Topspin' : 'Gerade',
    spin,
    speed: lob ? 11.6 : (serve ? 12.1 : 13.6) + pace * 2.65,
    depth: serve ? 5.05 + pace * 0.56 : 7.25 + pace * 1.85,
    goalZ: serve
      ? -serviceSide * 2.02 + aim * 9.5
      : clamp(aim * 14 + clamp((gap - 0.65) * 0.29, -0.5, 0.5), -width - 1.5, width + 1.5),
  }
}
