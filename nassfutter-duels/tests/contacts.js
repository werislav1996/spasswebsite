// Wird von contacts.py nur im Testbrowser ausgewertet. Alle drei Bilder stammen vom Spiel-Canvas.
async ({ index, level, reference, gallery }) => {
  const m = duelsGames[index]
  const cv = document.querySelector('#field'),
    c = cv.getContext('2d')
  const { match, settle } = await import('./tests/play.js')
  const check = (ok, message) => {
    if (!ok) throw Error(m.id + '/' + level + ' ' + message)
  }
  let sheet,
    count = 0
  const different = new Set()
  for (let p = 0; p < 2; p++)
    for (let id = 0; id < 4; id++) {
      duelsData.first = p
      duelsData.chars = [0, 1].map((s) => (id + (s === p ? 0 : 1)) % 4)
      await chooseGame(m, level)
      const g = matchGame.game
      const paint = () => {
        c.setTransform(cv.width / g.w, 0, 0, cv.height / g.h, 0, 0)
        g.render(c)
      }
      const tick = (n) => {
        for (let i = 0; i < n; i++) {
          g.update(1 / 120)
          if (i % 5 === 4) paint()
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = g.w * 3
      canvas.height = g.h
      const row = canvas.getContext('2d')
      let col = 0
      const photo = () => {
        paint()
        row.drawImage(cv, col++ * g.w, 0, g.w, g.h)
        for (const track of g.tracks) {
          check(track.frame && Object.values(track.frame).every(Number.isFinite), 'ungültige Pose')
        }
      }
      const input = (kind, x, y) => g.input(kind, p, p ? g.w - x : x, p ? g.h - y : y, performance.now())
      const tap = (x, y) => {
        input('down', x, y)
        input('up', x, y)
      }
      const pull = (x, y, u, v) => {
        input('down', x, y)
        input('move', u, v)
        tick(19)
        photo()
        input('up', u, v)
      }
      const direction = p ? -1 : 1
      tick(37)
      switch (m.id) {
        case 'airhockey':
        case 'pong': {
          const ice = m.id === 'airhockey'
          g.go = 0
          const b = g.puck || g.b
          Object.assign(b, {
            x: ice ? 202 : 236,
            y: 360 + direction * (ice ? 86 : 112),
            vx: 0,
            vy: 640 * direction,
          })
          g.input('move', p, ice ? 213 : 205, ice ? 360 + 172 * direction : g.bats[p].y)
          photo()
          tick(ice ? 10 : 14)
          photo()
          check(b.vy * direction < 0, 'Abpraller')
          tick(19)
          photo()
          break
        }
        case 'tictactoe':
        case 'connectfour': {
          tap(200, 360)
          const n = Math.ceil(g.anim.duration * 120)
          const lead = g.four ? 11 : 22
          tick(lead)
          photo()
          tick(n - lead)
          photo()
          tick(g.four ? 4 : 12)
          photo()
          check(g.moves === 1 && g.board[g.four ? 38 : 4] === p, 'Marke')
          break
        }
        case 'fingerfootball': {
          const [x, y] = g.L.players[1]
          pull(x, y, x - 69, y + 59)
          tick(4)
          photo()
          tick(24)
          photo()
          check(g.shots === 1, 'Schnipppunkt')
          break
        }
        case 'coins':
          pull(207, 536, 245, 416)
          tick(3)
          photo()
          tick(22)
          photo()
          check(g.n === 1 && g.coin.y < 515, 'Schub')
          break
        case 'tanks':
        case 'archery': {
          g.wind = 0
          const bow = m.id === 'archery'
          const angle = bow ? [0.2, 0.34, 0.28][level] : [0.82, 0.54, 0.24][level]
          const speed = bow ? [695, 575, 630][level] : [480, 389, 302][level]
          const d = (((speed - 195) * 155) / 525) * (bow ? -1 : 1)
          const x = g.w / 2,
            y = g.w === 400 ? 516 : 248
          pull(x, y, x + d * Math.cos(angle), y - d * Math.sin(angle))
          tick(5)
          photo()
          while (g.flight && g.t < 6) tick(1)
          check(g.mark && g.shots === 1, 'Flug')
          tick(15)
          photo()
          break
        }
        case 'tugofwar':
          tick(160)
          photo()
          tap(200, 600)
          tick(7)
          photo()
          tick(22)
          photo()
          check(g.taps[p] === 1, 'Zug')
          break
        case 'quickdraw':
          for (const side of [0, 1]) g.input('down', side, 200, side ? 123 : 597, performance.now())
          g.waitFor = 1
          photo()
          g.input('down', p, 200, 0, g.signal + 184)
          g.input('down', 1 - p, 200, 0, g.signal + 225)
          tick(21)
          photo()
          tick(31)
          photo()
          check(g.score[p] === 1, 'Reaktionszeit')
          break
        case 'battleships':
          g.fleets[1 - p] = [
            [0, 1, 2, 3],
            [35, 36, 37],
            [13, 20, 27],
            [23, 24],
          ]
          g.shots[p].set(23, 'hit')
          tap(200, 360)
          tap(200, 597)
          tick(15)
          photo()
          tick(24)
          photo()
          tick(31)
          photo()
          check(g.score[p] === 1 && g.shots[1 - p].size === 0, 'Schuss')
          break
        case 'billiards':
          tap(200, 271)
          tap(162, 630)
          tap(330, 630)
          tick(13)
          photo()
          tick(11)
          photo()
          tick(16)
          photo()
          check(g.shots === 1 && g.cue.y < 460, 'Queue')
          break
        case 'bomb':
          g.secret = 3
          tap(178, 355)
          tick(16)
          photo()
          tap(200, 577)
          tick(32)
          photo()
          tick(26)
          photo()
          check(g.score[1 - p] === 1, 'Feder')
          break
      }
      check(col === 3, 'Bildfolge')
      const pixels = row.getImageData(0, 0, canvas.width, canvas.height).data
      let hash = 0
      for (let i = 0; i < pixels.length; i += 124) hash = (Math.imul(hash, 31) + pixels[i]) | 0
      different.add(hash)
      if (gallery && p === level % 2 && id === (index + level) % 4)
        sheet = canvas.toDataURL('image/webp', 0.91)
      count++
      const pending = g.after
      const score = duelsData.score.join()
      if (!reference && pending && id === 1) {
        // Dieselbe Instanzgrenze wie bei Revanche, gezielt noch während der gesperrten Auflösung.
        await chooseGame(m, level)
        pending()
        check(g.destroyed && !matchGame.game.done && !matchGame.game.after, 'alte Auflösung')
      }
      exitGame()
      check(!matchGame.game && g.destroyed && !g.after, 'Abbau')
      if (!reference) pending?.()
      check(duelsData.score.join() === score, 'Abbruch zählt')
    }
  check(different.size === 8, 'Figuren oder Sitzplätze fehlen')
  duelsData.first = 0
  await chooseGame(m, level)
  const g = matchGame.game,
    before = duelsData.score.reduce((a, b) => a + b)
  match(g, () => g.render(c))
  const after = () => duelsData.score.reduce((a, b) => a + b)
  check(g.done && after() === before + 1, 'Abrechnung')
  if (!reference) {
    g.complete(g.receipt)
    check(after() === before + 1, 'doppelte Abrechnung')
  }
  document.querySelector('dialog[open] .primary').click()
  for (let i = 0; i < 45 && !matchGame.game; i++) await new Promise(requestAnimationFrame)
  const fresh = matchGame.game
  check(g.destroyed && fresh && fresh !== g && fresh.level === level && fresh.first === 1, 'Revanche')
  if (!reference) {
    g.complete(g.receipt)
    check(after() === before + 1 && !fresh.receipt, 'veraltete Abrechnung aus voriger Partie')
  }
  settle(fresh)
  if (m.id === 'connectfour') check(!fresh.replayData && fresh.board.every((x) => x === -1), 'Auswurf')
  exitGame()
  return { sheet, count }
}
