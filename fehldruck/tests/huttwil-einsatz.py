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
hook = '  function frame(now) {'
assert source.count(hook) == 1
instrumented = source.replace(hook, """
  renderer.render = () => camera.updateMatrixWorld()
  window.huttwilTest = ctx
  window.advance = (n=1) => {
    for(let i=0;i<n && !ctx.paused;i++)step(.1, performance.now() + 150)
    draw(0)
    return ctx.phase
  }
  draw(0)
  function frame(now) { return
""")

class Probe(Handler):
    def do_GET(self):
        if self.path.endswith('/main.js'):
            # Kein Vorwärmen der Druckerei auf der Software-GPU des Prüfrechners.
            host = (GAME / 'main.js').read_text(encoding='utf-8')
            host = host.replace('await prepareGraphics()', 'void 0')
            host = host.replace(' render(0)\n loading=false', ' loading=false')
            data = host.replace('s.t+=delta;render(delta)', 's.t+=delta').encode()
        elif self.path.endswith('/einsatz/spiel.js'):
            data = instrumented.encode()
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Probe, directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width': 810, 'height': 392})
    page.set_default_timeout(260000)
    errors = []
    page.on('pageerror', lambda e: (print(e.stack[:650]), errors.append(str(e))))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on('console', lambda msg: print(msg.text[:450]) if msg.type == 'error' else None)
    check = page.evaluate

    def key(name):
        page.keyboard.press(name)
        check('advance()')

    def touch(name):
        page.tap(f'#touch [data-key="{name}"]')
        return check('advance()')

    cdp = page.context.new_cdp_session(page)

    def gesture(button, dx=0):
        bounds = page.locator(f'#touch [data-key="{button}"]').bounding_box()
        point = {'x': bounds['x'] + bounds['width']/2, 'y': bounds['y'] + bounds['height']/2}
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [point]})
        if dx:
            point['x'] += dx
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [point]})
        else:
            page.wait_for_timeout(320)
        check('advance()')
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

    def start():
        check("window.bisher = document.querySelector('#view')")
        page.tap('#swissman + button#huttwil')
        page.wait_for_function("""window.huttwilTest && document.querySelector('#loading').hidden ||
            !document.querySelector('#reloadGraphics').hidden""")
        assert check("!!window.huttwilTest"), (errors, page.locator('#loading').inner_text())
        assert check("window.bisher === huttwilTest.canvas && !!document.querySelector('#game #touch')")
        print('Huttwil geladen')
        page.tap('#op_begin')
        return check('advance()')

    def clear_zone():
        check("""() => {
          const {missions,infantry,vehicles,clearGround}=huttwilTest, post=missions.objective()
          clearGround(post)
          advance(8)
          for(const u of infantry.enemies(post))infantry.damage(u,u.maxHp)
          advance()
          if(post.captured || !vehicles.threats(post))throw Error('Verstärkung muss die Einnahme sperren')
          for(const v of vehicles.list)if(v.hostile)vehicles.damage(v,v.maxHp)
          advance(3)
          if(!post.captured || !huttwilTest.paused)throw Error('Einnahme fehlt')
        }""")

    menu = f'http://127.0.0.1:{server.server_port}/fehldruck/'
    page.goto(menu + 'index.html', wait_until='domcontentloaded')
    assert start() == 'ac130'
    page.set_default_timeout(15000)
    assert page.url == menu + 'index.html'
    assert check('huttwilTest.missions.choices().length') == 0
    assert check('huttwilTest.camera.fov') == 53
    touch('reload')
    assert not check('huttwilTest.flight.infrared')
    touch('reload')
    assert check('huttwilTest.flight.infrared')
    target = check('huttwilTest.flight.state.x')
    gesture('fire', -40)
    assert abs(check('advance();huttwilTest.flight.state.x') - target) > 1
    page.set_viewport_size({'width': 392, 'height': 810})
    check('advance()')
    assert page.locator('#touch [data-key="swap"]').is_visible()
    for fov in [15, 5, 53]:
        touch('swap')
        assert check('advance(4);huttwilTest.camera.fov') == fov
    page.set_viewport_size({'width': 810, 'height': 392})
    check('advance()')
    for system in ['predator', 'apache', 'a10', 'reaper', 'blackhawk', 'littlebird', 'ac'] * 2:
        print('Luft', system)
        key('o')
        page.tap(f'#opFlugkarte88 [data-flug="{system}"]')
        page.tap('#hofZu')
        assert check('advance();huttwilTest.flight.active') == system
    page.tap('#tabletTaste10')
    assert check('''() => {
        const c = document.querySelector('#hofShop[open] #kommando10 .opAtlas canvas')
        return c && c.clientWidth === c.parentElement.clientWidth && c.clientHeight === c.parentElement.clientHeight
    }''')
    page.tap('#hofZu')
    touch('alt')
    assert check('huttwilTest.flight.index') == 1
    assert touch('use') == 'ride'
    assert touch('use') == 'fall'
    check('advance(15)')
    assert touch('use') == 'chute'
    assert check('advance(239)') == 'foot'
    assert check("huttwilTest.vehicles.list.some(v=>v.kind==='Apache' && v.hostile)")
    assert check("huttwilTest.vehicles.list.some(v=>v.kind==='Mi8' && v.hostile)")
    gesture('swap')
    assert page.locator('#weaponWheel').is_visible()
    page.tap('#radleiste [data-rad="ablegen"]', timeout=15000)
    check('advance(9)')
    assert check("!!huttwilTest.arsenal.ablage()")
    touch('use')
    assert check("!huttwilTest.arsenal.ablage()")
    check('advance(9)')
    print('Waffenrad und Aufnehmen')
    page.touchscreen.tap(304, 142)
    check('advance()')
    before = check('huttwilTest.arsenal.status.ammo')
    touch('fire')
    assert check('huttwilTest.arsenal.status.ammo') < before
    assert check('''huttwilTest.infantry.units.filter(u => u.rig?.key.endsWith('/nah'))
        .every(u => Number.isFinite(u.rig.muzzle().x))''')
    print('Einnahme')
    clear_zone()
    page.tap('#op_free')
    assert check('huttwilTest.missions.bases().length') == 1
    assert check('huttwilTest.missions.choices().length') == 5
    for model in ['Steinbock', 'Humvee']:
        check('''kind => {
          const g=huttwilTest, {x,z}=g.player, q=g.vehicles.supply(kind,x,z)
          if(!q) throw Error('Kein Parkplatz')
          g.clearGround(q)
          advance()
        }''', model)
        assert touch('use') == 'vehicle'
        touch('swap')
        assert check('huttwilTest.vehicles.current.role') == 'Schütze'
        if model == 'Steinbock':
            touch('reload')
            assert check('huttwilTest.vehicleIR')
        else:
            touch('fire')
            assert check('huttwilTest.vehicles.gunStatus().ammo < huttwilTest.vehicles.gunStatus().max')
        assert touch('use') == 'foot'
    check('huttwilTest.travel(huttwilTest.missions.spawn());advance()')
    # Kontrollpunkt, alle drei Turmwaffen und Abbruch über das Tablet.
    key('j')
    page.tap('#op_konvoi')
    assert check('advance(4)') == 'vehicle'
    for number in '231':
        page.keyboard.press(number)
        assert check('advance(4);huttwilTest.turret.status().index') == int(number)-1
    page.touchscreen.tap(284, 150)
    check('advance()')
    touch('alt')
    assert check('advance(4);huttwilTest.turret.status().index') == 1
    check("huttwilTest.die('Kontrollpunkt')")
    page.tap('#op_again')
    assert check('advance(); huttwilTest.missions.story.convoy().length') == 4
    key('j')
    page.tap('#op_cancel')
    assert check('!huttwilTest.vehicles.list.some(v=>v.convoy) && !huttwilTest.turret')
    page.tap('#hofZu')
    check('huttwilTest.travel(huttwilTest.missions.spawn());advance()')
    key('j')
    page.tap('#op_adlerauge')
    assert check("huttwilTest.missions.objective().name") == 'Soldatendenkmal'
    assert check('''() => {
      const m=huttwilTest.monument
      huttwilTest.clearGround({x:m.x+4,z:m.z-3})
      advance(2)
      return huttwilTest.missions.story.train().people
    }''') == 8
    key('j')
    page.tap('#op_cancel')
    assert check('!huttwilTest.infantry.units.some(u=>u.story) && !huttwilTest.vehicles.list.some(v=>v.story)')
    page.tap('#hofZu')
    check('huttwilTest.travel(huttwilTest.missions.spawn());advance()')
    key('u')
    assert check('huttwilTest.state.mode') == 'montage'
    page.keyboard.press('Escape')
    assert check('huttwilTest.state.mode') == 'play'
    page.keyboard.press('Escape')
    page.tap('#resume')
    page.tap('#tabletTaste10')
    page.tap('#opModal [data-page="pause"]')
    page.select_option('#opStripMode', 'compact')
    page.tap('#hofZu')
    assert check('huttwilTest.options.strip') == 'compact'
    key('j')
    page.tap('#op_job0')
    assert check('huttwilTest.missions.current.kind') == 'capture'
    check('huttwilTest.save(true)')
    page.set_default_timeout(260000)
    page.reload(wait_until='domcontentloaded')
    assert start() == 'foot'
    assert check('huttwilTest.options.strip') == 'compact'
    assert check('huttwilTest.missions.current.kind') == 'capture'
    clear_zone()
    assert check('huttwilTest.missions.bases().length') == 2
    assert check('huttwilTest.missions.completed') == 1
    page.tap('#op_free')
    key('j')
    page.tap('#op_job4')
    assert check('huttwilTest.missions.current.kind') == 'defend'
    assert check('huttwilTest.vehicles.threats(huttwilTest.missions.base())') >= 2
    check("huttwilTest.shieldUntil=0;huttwilTest.hitPlayer(500,'Test')")
    assert check('huttwilTest.phase') == 'dead'
    page.tap('#op_again')
    assert check('advance()') == 'foot'
    assert check('huttwilTest.missions.base().captured && huttwilTest.player.hp===100')
    page.tap('#pause')
    page.tap('#home')
    assert page.locator('#menu').is_visible()
    assert check("!document.querySelector('#op') && window.bisher === document.querySelector('#view')")
    assert not errors, errors[:3]
    browser.close()
    print('OK · Hauptmenü, AC-130, 14 Stationswechsel, Absprung, Waffenrad, Panzer, Humvee, 2 Posten, Konvoi, Adlerauge, Laden, Gegenangriff und Rückkehr')
