"""Beschleunigter Integrationstest im Browser mit echten Huttwil-Daten.

python3 fehldruck/tests/huttwil-einsatz.py
Nur der lokale Testserver ersetzt die Bildschleife. Bewegungen, Absetzen,
Gegner und Speicherung verwenden denselben Code wie das Spiel. Für die
Einnahme wird Schaden direkt eingespielt. Keine Messung der Bildrate.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

source = (GAME / 'huttwil/einsatz/spiel.js').read_text(encoding='utf-8')
hook = 'frame(performance.now())'
assert source.count(hook) == 1
instrumented = source.replace(hook, """
  renderer.render = () => camera.updateMatrixWorld()
  window.game = ctx
  window.advance = (n=1) => {
    for(let i=0;i<n && !ctx.paused;i++)step(.1)
    draw(0)
    return ctx.phase
  }
  draw(0)
""")

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width': 810, 'height': 392})
    page.set_default_timeout(360000)
    page.route('**/einsatz/spiel.js', lambda route: route.fulfill(
        body=instrumented, content_type='text/javascript'))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    check = page.evaluate

    def start():
        page.wait_for_function('window.game && document.querySelector("#load").hidden')
        page.click('#op_begin')
        return check('advance()')

    def clear_zone():
        check("""() => {
          const {missions,infantry,vehicles,clearGround}=game, post=missions.objective()
          clearGround(post)
          advance(8)
          for(const u of infantry.enemies(post))infantry.damage(u,u.maxHp)
          advance()
          if(post.captured || !vehicles.threats(post))throw Error('Verstärkung muss die Einnahme sperren')
          for(const v of vehicles.list)if(v.hostile)vehicles.damage(v,v.maxHp)
          advance(3)
          if(!post.captured || !game.paused)throw Error('Einnahme fehlt')
        }""")

    menu = f'http://127.0.0.1:{server.server_port}/fehldruck/'
    page.goto(menu + 'index.html', wait_until='domcontentloaded')
    page.tap('#swissman + button#huttwil')
    page.wait_for_url(menu + 'huttwil/?einsatz=1')
    assert start() == 'ac130'
    assert check('game.missions.choices().length') == 0
    for key in ['ac', 'predator', 'apache', 'a10', 'reaper', 'blackhawk', 'littlebird'] * 2:
        page.keyboard.press('t')
        page.click('#op_' + key)
        assert check('advance();game.flight.active') == key
    page.tap('#opHud [data-page="map"]')
    page.tap('#op_dismiss')
    page.tap('.air[data-key="KeyQ"]')
    assert check('game.flight.index') == 1
    page.tap('#opAction button')
    assert check('advance()') == 'ride'
    page.tap('#opAction button')
    assert check('advance(16)') == 'fall'
    page.tap('#opAction button')
    assert check('advance()') == 'chute'
    assert check('advance(239)') == 'foot'
    assert check("game.vehicles.list.some(v=>v.kind==='Apache' && v.hostile)")
    assert check("game.vehicles.list.some(v=>v.kind==='Mi8' && v.hostile)")
    before = check('game.arsenal.status.ammo')
    page.tap('.opFire')
    check('advance()')
    assert check('game.arsenal.status.ammo') < before
    clear_zone()
    page.click('#op_free')
    assert check('game.missions.bases().length') == 1
    assert check('game.missions.choices().length') == 5
    page.keyboard.press('j')
    page.click('#op_job0')
    assert check('game.missions.current.kind') == 'capture'
    check('game.save(true)')
    page.reload(wait_until='domcontentloaded')
    assert start() == 'foot'
    assert check('game.missions.current.kind') == 'capture'
    clear_zone()
    assert check('game.missions.bases().length') == 2
    assert check('game.missions.completed') == 1
    page.click('#op_free')
    page.keyboard.press('j')
    page.click('#op_job4')
    assert check('game.missions.current.kind') == 'defend'
    assert check('game.vehicles.threats(game.missions.base())') >= 2
    check("game.shieldUntil=0;game.hitPlayer(500,'Test')")
    assert check('game.phase') == 'dead'
    page.click('#op_again')
    assert check('advance()') == 'foot'
    assert check('game.missions.base().captured && game.player.hp===100')
    assert not errors, errors[:3]
    browser.close()
    print('OK · 14 Aufrufe, Absprung, 2 Posten, Folgeauftrag, Laden, Gegenangriff und Wiedereinstieg')
