// Deterministic match drivers. Position fixtures are used only in tests.
export function advance(g, seconds) {
  for (let i = 0; i < Math.ceil(seconds * 120) && !g.done; i++) g.update(1 / 120)
}
export function settle(g) {
  for (let i = 0; i < 2400 && (g.moving || g.after || g.flight) && !g.done; i++) g.update(1 / 120)
  if (g.moving || g.after || g.flight) throw Error(g.meta.id + ' not settled')
}
export function tap(g, x, y, p = g.turn) {
  g.input('down', p, x, y, performance.now())
  g.input('up', p, x, y, performance.now())
}
export function drag(g, x, y, u, v) {
  const p = g.turn
  for (const [k, a, b] of [
    ['down', x, y],
    ['move', u, v],
    ['up', u, v],
  ])
    g.input(k, p, p ? g.w - a : a, p ? g.h - b : b, performance.now())
}
export function match(g, frame = () => {}) {
  const id = g.meta.id
  for (let j = 0; !g.done && j < 110; j++) {
    const p = g.turn
    switch (id) {
      case 'airhockey':
        g.go = 0
        g.bats[1].x = g.bats[1].tx = 80
        Object.assign(g.puck, { x: 200, y: 209, vx: 0, vy: -720 })
        advance(g, 0.2)
        break
      case 'pong':
        g.go = 0
        Object.assign(g.b, { x: 85, y: 195, vx: 0, vy: -560 })
        advance(g, 0.2)
        break
      case 'connectfour':
        tap(g, 50 + 50 * (j % 2), 367)
        break
      case 'tictactoe':
        tap(g, ...g.pos([0, 3, 1, 4, 2][j]))
        break
      case 'fingerfootball':
        // Equal teams, ball lined up in front of goal and goalkeeper out of the way.
        g.items[1 + g.L.players.length].x = 90
        Object.assign(g.b, { x: 200, y: 205, vy: -640 })
        g.moving = true
        break
      case 'coins': {
        const a = g.coin
        drag(g, a.x, a.y, a.x, a.y - (p === 0 ? 129 : 181))
        break
      }
      case 'tugofwar':
        advance(g, 1.6)
        for (let k = 0; k < 25 && !g.after; k++) {
          tap(g, 100, 560, 0)
          advance(g, 0.11)
        }
        break
      case 'quickdraw':
        tap(g, 100, 560, 0)
        tap(g, 80, 100, 1)
        tap(g, 80, 100, 1)
        break
      case 'battleships': {
        // Choose a known occupied cell for the test player. The UI never has access to this helper.
        const i = (
          p === 0
            ? g.fleets[1].flat()
            : Array.from({ length: 49 }, (_, i) => i).filter((i) => !g.fleets[0].flat().includes(i))
        ).find((i) => !g.shots[p].has(i))
        const x = 44 + (i % 7) * 52,
          y = 204 + Math.floor(i / 7) * 52
        tap(g, p ? 400 - x : x, p ? 720 - y : y)
        tap(g, 200, p ? 123 : 597)
        break
      }
      case 'bomb':
        tap(g, p ? 354 - 44 * g.secret : 46 + 44 * g.secret, 360)
        tap(g, 200, p ? 143 : 577)
        break
      case 'billiards': {
        const target = g.items.find((b) => !b.out && b.type === (j === 4 ? 2 : p))
        Object.assign(g.cue, { x: 155, y: 360 })
        Object.assign(target, { x: 92, y: 360 })
        g.angle = Math.PI
        g.power = 0.42
        tap(g, p ? 70 : 330, p ? 90 : 630)
        break
      }
      case 'archery': {
        // Freeze pair conditions for a reproducible moving-target clock.
        g.wind = 0
        const a = p === 0 ? 0.34 : 0.07,
          v = 575,
          d = ((v - 195) * 155) / 525
        drag(g, 300, 240, 300 - d * Math.cos(a), 240 + d * Math.sin(a))
        break
      }
      case 'tanks': {
        g.wind = 0
        const a = 0.82,
          d = ((480 - 195) * 155) / 525
        drag(g, 100, 300, 100 + d * Math.cos(a), 300 - d * Math.sin(a))
        break
      }
    }
    frame(g)
    settle(g)
  }
  if (!g.done) throw Error(id + ' unfinished ' + g.score)
}
