"""Versorgung im echten Spielschrank mit Maus, Tastatur und Touch prüfen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def probe(route):
    # Nur der langsame Shaderdurchlauf entfällt. Der Hof samt allen
    # Spielobjekten und Aktualisierungen wird weiterhin aufgebaut.
    js = (GAME / 'main.js').read_text(encoding='utf8')
    js = js.replace('resize();menu();', 'renderer.render=()=>{};window.zustand=()=>s;resize();menu();')
    js = js.replace('await prepareGraphics()', 'await Promise.resolve()')
    route.fulfill(content_type='text/javascript', body=js)


def prüfe(p):
    fehler = []
    p.on("console", lambda m: print(m.text,m.location,flush=True) if m.type=="error" else None)
    p.on('pageerror', lambda e: (fehler.append(str(e)), print(e, flush=True)))
    p.route('**/fehldruck/main.js', probe)
    p.set_default_timeout(75000)
    p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/index.html',
           wait_until='domcontentloaded', timeout=90000)
    p.locator('#menu').wait_for(timeout=240000)
    p.click('#survival',timeout=240000)
    p.wait_for_function('()=>zustand().hof?.zeit>0')
    # Auch langsame Software-WebGL-Läufe brauchen für fünf Screenshots
    # eine Kaufpause. Die Kassen- und Ladezeiten laufen unverändert.
    p.evaluate('zustand().hof.bis=zustand().hof.zeit+600')
    p.keyboard.press('f')
    p.click('[data-fach=munition]')
    p.wait_for_selector('#hofBedarf')
    assert p.locator('#hofBedarf nav button').count() == 7

    def bild(name):
        if len(argv) > 1:
            pfad = Path(argv[1])
            pfad.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=pfad / f"{name}-{p.viewport_size['width']}.png", scale='css')

    def kauf(key):
        p.tap('[data-bedarf="' + key + '"]')
        p.wait_for_function('()=>!bedarfKauf.disabled')
        vorher = p.evaluate('zustand().hof.geld')
        p.tap('#bedarfKauf')
        assert p.evaluate('zustand().hof.geld') < vorher
        p.wait_for_function('()=>zustand().hof.zeit>=zustand().hof.kasse')

    for w,h in [(1280,720),(390,844),(844,390),(568,320),(320,568)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(120)
        bild('munition')
        for sel in ['#hofMehr','#hofZu','#bedarfKauf','.bedarfListe']:
            v = p.locator(sel).bounding_box()
            assert v and v['width'] > 0 and v['height'] >= 35, (w,sel,v)
            assert v['x'] >= 0 and v['x'] + v['width'] <= w + 1, (w,sel,v)
            assert v['y'] >= 0 and v['y'] + v['height'] <= h + 1, (w,sel,v)
    p.set_viewport_size(dict(width=390,height=844))
    assert p.locator('.bedarfListe button').count() == 1
    vor = p.evaluate('zustand().w.slots[0].reserve')
    p.tap('[data-bedarf=alle]')
    p.wait_for_function('(n)=>zustand().w.slots[0].reserve>n && bedarfKauf.disabled', arg=vor)
    p.wait_for_function('()=>zustand().hof.zeit>=zustand().hof.kasse')
    p.tap('[data-bereich=schutz]')
    kauf('helm')
    assert p.evaluate('zustand().hof.versorgung.helm') == 25
    p.tap('[data-bereich=abwehr]')
    p.select_option('#hofBedarf select', 'West')
    kauf('sperre')
    bild('sperre')
    assert p.evaluate('zustand().hof.versorgung.posten.West.halt') == 120
    p.tap('[data-bereich=sprengmittel]')
    kauf('mineNord')
    assert p.evaluate('zustand().hof.versorgung.posten.Nord.mine')
    p.tap('[data-bereich=ausbau]')
    p.tap('[data-bedarf=gehäuse]')
    assert p.locator('#bedarfKauf').is_disabled()
    p.tap('[data-bereich=luft]')
    assert 'Flares' in p.locator('#hofBedarf header').inner_text()
    p.tap('#hofMehr')
    assert p.locator('#sortiment').is_visible() and not p.locator('#hofBedarf').is_visible()
    # Direkt am Waffenschrank alle Reserven mit einem Klick nachkaufen.
    p.evaluate("zustand().w.slots[0].reserve-=3")
    p.wait_for_function('()=>!hofAmmo87.disabled')
    vorher=p.evaluate('zustand().hof.geld')
    p.tap('#hofAmmo87')
    p.wait_for_function('(n)=>zustand().hof.geld<n && hofAmmo87.disabled', arg=vorher)
    bild('Schnellkauf')
    p.keyboard.press('Escape')
    p.wait_for_function('()=>!hofShop.open')
    assert not fehler, fehler
    print('Versorgung · Formate, Sammelkauf, Schutz, Stellungen, Kasse und Rückkehr OK')


with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
                                 args=['--disable-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    prüfe(browser.new_page(has_touch=True,device_scale_factor=.5,viewport=dict(width=1280,height=720)))
    browser.close()
