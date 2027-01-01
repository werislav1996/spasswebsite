"""Beschleunigter Integrationstest im Browser mit echten Huttwil-Daten.

python3 fehldruck/tests/huttwil-einsatz.py [--optik-bilder ORDNER]
Mit --spielprobe ORDNER die Missionen 01 bis 09 über Touch mit regulärem Schaden prüfen.
Mit --pc-spielprobe dieselben Missionen mit Maus und Tastatur ohne Bilder prüfen.
Mit --welt-bilder ORDNER die dynamische Welt per Touch prüfen.
Mit --pc-welt-bilder ORDNER die dynamische Welt am Desktop prüfen.
Mit --kapitel-bilder ORDNER die sechs neuen Missionen über das Tablet prüfen.
Mit --nah-bilder ORDNER Minikarte, Touch und den Sturz an der Brocki prüfen.
Mit --last DATEI die sieben Stationen, 50 Zoomwechsel und eine erzwungene
WebGL-Wiederherstellung mit fortlaufender Ausgabe prüfen.
Mit --flug-bilder ORDNER die sechs zusätzlichen Stationen auf dem Handy prüfen.
Mit --optik-bilder nur die mobile AC-130 mit WebGL auf den Dachposten richten.
Nur der lokale Testserver ersetzt die Bildschleife. Bewegungen, Absetzen,
Gegner und Speicherung verwenden denselben Code wie das Spiel. Im Basistest
wird Schaden direkt eingespielt. Die beiden Spielproben verwenden den normalen
Waffenablauf. Keine Messung der Bildrate.
"""
import argparse
from base64 import b64encode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

parser = argparse.ArgumentParser(description=__doc__)
aufnahmen = parser.add_mutually_exclusive_group()
aufnahmen.add_argument('--optik-bilder', type=Path)
aufnahmen.add_argument('--flug-bilder', type=Path)
aufnahmen.add_argument('--nah-bilder', type=Path)
aufnahmen.add_argument('--kapitel-bilder', type=Path)
aufnahmen.add_argument('--welt-bilder', type=Path)
aufnahmen.add_argument('--pc-welt-bilder', type=Path)
aufnahmen.add_argument('--spielprobe', type=Path)
aufnahmen.add_argument('--pc-spielprobe', action='store_true')
aufnahmen.add_argument('--last', type=Path)
args = parser.parse_args()
welt = args.welt_bilder or args.pc_welt_bilder
bilder = welt or args.optik_bilder or args.flug_bilder or args.nah_bilder or args.kapitel_bilder or args.spielprobe

source = (GAME / 'huttwil/einsatz/spiel.js').read_text(encoding='utf-8')
hook = '  function frame(now) {'
assert source.count(hook) == 1
instrumented = source.replace(hook, """
  const render3D = renderer.render.bind(renderer)
  renderer.render = () => camera.updateMatrixWorld()
  let breite = 0, hoehe = 0
  window.pruefbild = () => {
    const alt = renderer.render
    renderer.render = render3D
    try {
      draw(0)
      breite = ctx.canvas.width
      hoehe = ctx.canvas.height
      const gl = renderer.getContext()
      const pixel = new Uint8Array(4)
      gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1,
                    gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      return {...renderer.info.render, error:gl.getError(), lost:gl.isContextLost(), rgb:[...pixel.slice(0,3)]}
    } finally {
      renderer.render = alt
    }
  }
  window.huttwilTest = ctx
  window.advance = (n=1, delta=.1) => {
    for(let i=0;i<n && !ctx.paused;i++)step(delta, performance.now() + 150)
    draw(0)
    return ctx.phase
  }
  draw(0)
  function frame(now) {
    // Die adaptive Auflösung bleibt aktiv. Nach einer Grössenänderung
    // wie im Spiel sofort neu zeichnen, ohne die Testuhr weiterzudrehen.
    if (breite && (ctx.canvas.width !== breite || ctx.canvas.height !== hoehe)) window.pruefbild()
    return
""")

if args.spielprobe or args.pc_spielprobe:
    instrumented = instrumented.replace('  window.huttwilTest = ctx', """
  window.huttwilTest = ctx
  window.stepper = dt => step(dt, performance.now() + 150)
  window.draw0 = () => draw(0)
""")

if args.last:
    from huttwil_last import lastprobe, belasten
    instrumented = source.replace(hook, lastprobe)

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
    mobil = not (args.pc_spielprobe or args.pc_welt_bilder)
    page = browser.new_page(has_touch=mobil, is_mobile=mobil, device_scale_factor=2 if mobil and bilder else 1,
                            viewport={'width': 810, 'height': 392} if mobil else {'width': 1440, 'height': 900})
    auswahl = page.tap if mobil else page.click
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
        auswahl('#swissman + button#huttwil')
        page.wait_for_function("""window.huttwilTest && document.querySelector('#loading').hidden ||
            !document.querySelector('#reloadGraphics').hidden""")
        assert check("!!window.huttwilTest"), (errors, page.locator('#loading').inner_text())
        assert check("window.bisher === huttwilTest.canvas && !!document.querySelector('#game #touch')")
        print('Huttwil geladen')
        auswahl('#op_begin')
        return check('advance()')

    def aufnahme(name):
        bild = check('pruefbild()')
        assert not bild['lost'] and bild['error'] == 0 and bild['triangles'] > 0, bild
        assert max(bild['rgb']) > 0, bild
        foto = page.screenshot(path=bilder / (name + '.jpg'), quality=96)
        # WebGL kann schon fertig sein, obwohl der Browser erst das
        # HUD zeigt. Auch die tatsächlich gespeicherte Aufnahme prüfen.
        assert check("""async src => {
          const img = new Image()
          img.src = 'data:image/jpeg;base64,' + src
          await img.decode()
          const c = new OffscreenCanvas(32,32).getContext('2d')
          c.drawImage(img,0,0,32,32)
          const p = c.getImageData(0,0,32,32).data
          let sichtbar = 0
          for (let j=0; j<p.length; j+=4) if(p[j]+p[j+1]+p[j+2]>60) sichtbar++
          return sichtbar > 512
        }""", b64encode(foto).decode('ascii')), name
        print(name, bild)

    def ausrichtung(w, h):
        page.set_viewport_size({'width': w, 'height': h})
        # Die normale Bildschleife zeichnet während einer Drehung weiter.
        # Im Einzelbildtest zuerst beide Resize-Handler abwarten.
        page.wait_for_function('Math.abs(huttwilTest.camera.aspect - innerWidth/innerHeight) < 1e-6')
        check('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))')
        check('advance(2)')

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
    if args.spielprobe or args.pc_spielprobe:
        from huttwil_spielprobe import pruefen
        if bilder:
            bilder.mkdir(parents=True, exist_ok=True)
        pruefen(page, cdp, touch, ausrichtung, aufnahme, mobil)
        browser.close()
        assert not errors, errors
        raise SystemExit(0)

    if welt:
        from huttwil_welt import pruefen
        bilder.mkdir(parents=True, exist_ok=True)
        pruefen(page, touch, ausrichtung, aufnahme, mobil, start)
        browser.close()
        assert not errors, errors
        raise SystemExit(0)

    zoom = page.locator('#touch [data-key="aim"]')
    def eine_lupe():
        assert zoom.is_visible() and page.locator('#touch [data-key="swap"]').is_hidden()
        assert page.locator('#touch [data-icon="zoom"]:visible').count() == 1

    eine_lupe()
    mini = page.locator('#opMinikarte')
    assert mini.count() == 1 and mini.is_hidden()
    if args.last:
        page.on('console', lambda msg: errors.append(msg.text[:180]) if 'INVALID_' in msg.text else None)
        belasten(page, touch, eine_lupe, args.last)
        browser.close()
        assert not errors, errors
        raise SystemExit(0)
    if bilder:
        bilder.mkdir(parents=True, exist_ok=True)
        if args.kapitel_bilder:
            from huttwil_kapitel import pruefen
            pruefen(page, cdp, touch, ausrichtung, aufnahme)
            browser.close()
            assert not errors, errors
            raise SystemExit(0)
        if args.nah_bilder:
            from huttwil_nahbereich import pruefen
            pruefen(page, cdp, touch, ausrichtung, aufnahme)
            browser.close()
            assert not errors, errors
            raise SystemExit(0)
        if args.flug_bilder:
            from huttwil_flugbilder import pruefen
            pruefen(page, touch, ausrichtung, aufnahme)
            browser.close()
            assert not errors, errors
            raise SystemExit(0)
        # Vorhandene Wache auf einem echten Dach wählen, neben das Fadenkreuz
        # setzen und bei beiden Seitenverhältnissen inklusive HUD rendern.
        check("""() => {
          const c = huttwilTest
          const u = window.wache = c.infantry.units.find(u => u.hp>0 && u.kind==='sniper' && u.layer==='roof')
          c.flight.focus({x:u.x+2, y:u.y+1, z:u.z})
          advance(3)
        }""")
        for fov in [15, 2]:
            assert zoom.get_attribute('aria-label') == f'{fov}°'
            touch('aim')
            assert check('advance(5);huttwilTest.camera.fov') == fov
        assert zoom.get_attribute('aria-label') == '53°'
        for w, h in [(810, 392), (392, 810)]:
            ausrichtung(w, h)
            for ir in [True, False]:
                if check('huttwilTest.flight.infrared') != ir:
                    touch('reload')
                assert check('huttwilTest.camera.fov') == 2
                assert check('wache.rig?.key') == 'sniper/nah'
                assert check('!!wache.rig.node.userData.ir') == ir
                assert check('''() => {
                  const c=huttwilTest, p={x:wache.x,y:wache.y+1.28,z:wache.z}
                  const v=c.camera.position.clone().copy(p).project(c.camera)
                  return Math.abs(v.x)<1 && Math.abs(v.y)<1 && c.visible(c.camera.position,p)
                }''')
                alarm = page.locator('#anflug').bounding_box()
                if alarm and w < h:
                    assert alarm['y'] > h * 0.29 and alarm['y'] + alarm['height'] < h * 0.45, alarm
                name = 'Huttwil-28x-' + ('Quer' if w > h else 'Hoch') + ('-IR' if ir else '-Tag')
                aufnahme(name)
                assert check('huttwilTest.flight.hof.kontaktstaerke(wache) > 0')
                if w > h:
                    # Dieselbe Wache im selben Bildausschnitt. Im Nebel
                    # dürfen weder Pfeil noch neue IR-Aufklärung entstehen.
                    check('huttwilTest.uhr.stellen("fest", 8.15, "nebel", true); advance(); wache.spotted = 0; advance()')
                    assert check('huttwilTest.flight.hof.kontaktstaerke(wache) === 0 && !wache.spotted && !wache.rig')
                    aufnahme(name + '-Nebel')
                    check('huttwilTest.uhr.stellen("fest", 8.15, "klar", true); advance(); advance(2)')
                    assert check('huttwilTest.flight.hof.kontaktstaerke(wache) > 0 && wache.rig?.node.visible')
        browser.close()
        assert not errors, errors
        raise SystemExit(0)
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
    for w, h in [(392, 810), (810, 392)]:
        page.set_viewport_size({'width': w, 'height': h})
        check('advance()')
        eine_lupe()
        for fov in [15, 2, 53]:
            assert zoom.get_attribute('aria-label') == f'{fov}°'
            touch('aim')
            assert check('advance(4);huttwilTest.camera.fov') == fov
            if fov == 2:
                touch('reload')
                assert not check('huttwilTest.flight.infrared')
                touch('reload')
                assert check('huttwilTest.flight.infrared')
                for index in (1, 2, 0):
                    touch('alt')
                    assert check('huttwilTest.flight.index') == index
                target = check('huttwilTest.flight.state.x')
                gesture('fire', -24)
                assert abs(check('advance();huttwilTest.flight.state.x') - target) > 0.01
                assert check('huttwilTest.camera.fov') == 2
        print('Touch', w, h, '· 53°/15°/2°/53°, Tag, IR, Kaliber, Ziehen auf Feuer')
    from huttwil_flugbilder import systeme, pruefe_zoom
    for system in ['predator', 'apache', 'a10', 'reaper', 'blackhawk', 'littlebird', 'ac'] * 2:
        print('Luft', system)
        key('o')
        page.tap(f'#opFlugkarte88 [data-flug="{system}"]')
        page.tap('#hofZu')
        assert check('advance();huttwilTest.flight.active') == system
        eine_lupe()
        if system in systeme:
            pruefe_zoom(page, touch, system)
            ir = check('huttwilTest.flight.infrared')
            touch('reload')
            assert check('huttwilTest.flight.infrared') != ir
            touch('reload')
            touch('aim')
            assert check('huttwilTest.camera.fov') == systeme[system][0]
    page.tap('#tabletTaste10')
    assert check('''() => {
        const c = document.querySelector('#hofShop[open] #kommando10 .opAtlas canvas')
        return c && c.clientWidth === c.parentElement.clientWidth && c.clientHeight === c.parentElement.clientHeight
    }''')
    page.tap('#hofZu')
    touch('alt')
    assert check('huttwilTest.flight.index') == 1
    assert touch('use') == 'ride'
    assert mini.is_hidden()
    assert touch('use') == 'fall'
    check('advance(15)')
    assert touch('use') == 'chute'
    assert mini.is_hidden()
    assert check('advance(239)') == 'foot'
    assert mini.is_visible()
    assert check("huttwilTest.vehicles.list.some(v=>v.kind==='Apache' && v.hostile)")
    assert check("huttwilTest.vehicles.list.some(v=>v.kind==='Mi8' && v.hostile)")
    gesture('swap')
    assert page.locator('#weaponWheel').is_visible()
    assert mini.is_hidden()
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
        assert mini.is_visible()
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
    assert mini.is_hidden()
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
    assert not page.locator('#opMinikarte, #opMiniWerkzeug').count()
    assert check("!document.querySelector('#op') && window.bisher === document.querySelector('#view')")
    # Die gemeinsame Touch-Oberfläche muss nach Huttwil wieder die
    # ursprüngliche Wechseltaste mit der 5°-Nahstufe des Werkhofs zeigen.
    assert check("""async () => {
      const {newGame} = await import('./mission.js')
      const {werkhofStart} = await import('./werkhof.js')
      const {startLuft} = await import('./werkhof-luft.js')
      const {tastenbild} = await import('./tastenbild.js')
      const s = werkhofStart(newGame(), 31)
      Object.assign(s.p, {x:5.33, z:4})
      if (!startLuft(s, 'ac', () => {})) return false
      s.hof.luft.stufe = 1
      tastenbild(s, null, true)
      const unten = document.querySelector('#touch [data-key="swap"]')
      return !unten.hidden && unten.getAttribute('aria-label') === '5°' &&
        !document.querySelector('#game.morgenrot, #game.opBord')
    }""")
    assert not errors, errors[:3]
    browser.close()
    print('OK · Hauptmenü, AC-130, 14 Stationswechsel, Absprung, Waffenrad, Panzer, Humvee, 2 Posten, Konvoi, Adlerauge, Laden, Gegenangriff und Rückkehr')
