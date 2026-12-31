"""Touch und WebGL der Huttwiler Fernstationen. Start über huttwil-einsatz.py --flug-bilder."""
from math import isclose, radians, tan

# Unabhängig von der Konfiguration im Spiel.
systeme = {
    'predator': (48, 35),
    'reaper': (42, 35),
    'apache': (54, 20),
    'a10': (60, 12),
    'blackhawk': (57, 8),
    'littlebird': (66, 8),
}


def pruefe_zoom(page, touch, art):
    weit, faktor = systeme[art]
    taste = page.locator('#touch [data-key="aim"]')
    assert page.evaluate('huttwilTest.camera.fov') == weit
    assert taste.get_attribute('aria-label') == f'{faktor}×'
    touch('aim')
    assert taste.get_attribute('aria-label') == '1×'
    nah = page.evaluate('huttwilTest.camera.fov')
    assert isclose(tan(radians(weit / 2)) / tan(radians(nah / 2)), faktor), (art, nah)


def pruefen(page, touch, ausrichtung, aufnahme):
    check = page.evaluate
    taste = page.locator('#touch [data-key="aim"]')
    check("""() => {
      const c = window.welt = huttwilTest
      window.wache = c.infantry.units.find(u => u.hp > 0 && u.kind === 'sniper' && u.layer === 'roof')
    }""")
    for w, h in [(810, 392), (392, 810)]:
        ausrichtung(w, h)
        quer = w > h
        for art, (weit, faktor) in systeme.items():
            print('Flugpult', art, w, h, flush=True)
            page.tap('#tabletTaste10')
            page.tap('#opModal [data-page="air"]')
            page.tap(f'#opFlugkarte88 [data-flug="{art}"]')
            page.tap('#hofZu')
            assert check('advance();welt.flight.active') == art
            if check('welt.flight.infrared') != quer:
                touch('reload')
            assert check('welt.flight.infrared') == quer
            # Vorhandenen Dachposten knapp neben die Mittelachse legen.
            check("""() => {
              const a = welt.flight.active, u = wache
              const x = a === 'predator' || a === 'a10' ? 0 : a === 'reaper' ? 0.25 : 0.6
              const z = a === 'a10' ? 0.65 : a === 'predator' ? 0.22 : 0
              welt.flight.focus({x:u.x+x, y:u.y+1, z:u.z+z})
              advance(2)
            }""")
            pruefe_zoom(page, touch, art)
            if art == 'predator' and not quer:
                zeile = page.locator('#hofSystem').bounding_box()
                assert zeile['y'] >= 55 and zeile['x'] + zeile['width'] < w * .6, zeile
            daten = check("""() => {
              const c = welt, u = wache, p = {x:u.x,y:u.y+1.28,z:u.z}
              const v = c.camera.position.clone().copy(p).project(c.camera)
              return [u.rig?.key, !!u.rig?.node.userData.ir, c.visible(c.camera.position,p), v.x, v.y]
            }""")
            assert daten[:3] == ['sniper/nah', quer, True] and max(map(abs, daten[3:])) < 1, (art, daten)
            name = f'Huttwil-{art}-{faktor}x-' + ('Quer-IR' if quer else 'Hoch-Tag')
            aufnahme(name)
            touch('aim')
            assert check('welt.camera.fov') == weit
            assert taste.get_attribute('aria-label') == f'{faktor}×'
            # Die zuvor geflogenen Helis bleiben in der Welt. Den nächsten
            # Durchgang nicht durch ein über demselben Dach geparktes Modell filmen.
            check('welt.flight.focus({x:wache.x+180,z:wache.z+110});advance()')
