"""Kein sicht- oder hörbarer Unterschied vor der Auflösung. Aktive Geräte sind emuliert."""
from scenes import setup, sync_playwright

PROBE = """async ([i, p, secret]) => {
    duelsData.first = p
    await chooseGame(duelsGames[i], 0)
    const g = matchGame.game, cv = document.createElement('canvas')
    cv.width = g.w
    cv.height = g.h
    // Identisches Raster bei allen Vergleichen trotz mehrmaligem getImageData.
    const c = cv.getContext('2d', {alpha:false, willReadFrequently:true})
    const sounds = [], frames = []
    const press = (x, y) => {
      for (const k of ['down','up']) g.input(k, p, p ? 400-x : x, p ? 720-y : y)
    }
    const frame = n => {
      for (let j=0; j<n; j++) g.update(1/120)
      g.render(c)
      const a = c.getImageData(0, 0, cv.width, cv.height).data
      let h = 0
      for (let k=0; k<a.length; k++) h = Math.imul(31, h) + a[k] | 0
      frames.push(h)
    }
    g.audio = {voice(){},fx(...args){sounds.push(args)}}
    if (i===8) g.fleets[1-p] = [[35,36,37,38],[14,15,16],[25,26,27],secret ? [0,1] : [4,5]]
    else g.secret = secret ? 0 : 5
    frame(1)
    if (i===8) press(44,204)
    else press(46,355)
    frame(17)
    press(200,i===8 ? 597 : 577)
    frame(9)
    frame(19)
    const before = {frames:frames.slice(),sounds:sounds.slice(),score:g.score.slice()}
    frame(24)
    const after = frames.at(-1)
    exitGame()
    return {before,after}
}"""

with sync_playwright() as pw:
    # Auch die zwischengespeicherten Hintergrundebenen auf der CPU rastern.
    # Im GPU-Pfad schwanken einzelne Pixel selbst bei zwei identischen Flotten.
    browser = pw.chromium.launch(channel='chrome', args=['--disable-accelerated-2d-canvas'])
    page, errors = setup(browser)
    for reduced in ('reduce', 'no-preference'):
        page.emulate_media(reduced_motion=reduced)
        for game in (8, 12):
            for p in (0, 1):
                a, b = [page.evaluate(PROBE, [game, p, secret]) for secret in (False, True)]
                assert a['before'] == b['before'], (game, p, a, b)
                assert a['after'] != b['after'], (game, p)
    assert not errors, errors
    print('Flotten und Auslöser auf beiden Plätzen, je mit und ohne reduzierte Bewegung geprüft')
    browser.close()
