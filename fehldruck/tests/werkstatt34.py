"""Suche und Vergleich im laufenden Archiv mit Maus und Touch bedienen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from sys import argv
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def pruefen(browser, url, mobil):
    typ = 'Touch' if mobil else 'Desktop'
    ctx = browser.new_context(viewport=dict(width=760, height=510),
                              is_mobile=mobil, has_touch=mobil)
    p = ctx.new_page()
    p.set_default_timeout(90000)
    fehler = []
    konsole = []
    p.on('console', lambda m: konsole.append(m.text) if m.type == 'error' else None)
    p.on('pageerror', lambda e: fehler.append(e.stack or str(e)))
    p.on('response', lambda r: fehler.append(r.url) if r.status >= 400 else None)
    klick = p.tap if mobil else p.click

    def wahl(feld, wert):
        p.select_option('#benchParts [data-part='+feld+']', wert)

    def profil():
        return p.evaluate("localStorage.getItem('nassfutter.fehldruck.werkstatt.v1')")

    def zeilen():
        return p.locator('#benchTable tbody tr').evaluate_all(
            'rows => Object.fromEntries(rows.map(r=>[r.cells[0].textContent,'
            '[r.cells[1].textContent,r.cells[2].textContent]]))')

    def breite():
        assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1 && '
                          'benchCompare.scrollWidth<=benchCompare.clientWidth+1')

    try:
        p.goto(url, wait_until='domcontentloaded')
        p.wait_for_selector('#menu:not([hidden]), #fail:not([hidden])', timeout=300000)
        assert not p.is_visible('#fail'), (p.inner_text('#fail'), konsole)
        klick('#archiveButton')
        klick('#benchOpen')
        p.set_viewport_size(dict(width=360, height=740) if mobil else dict(width=1280, height=800))
        for text, n in [('Kit II', 142), ('Kit 2', 142), ('Kit II SD Kurz', 40),
                        ('Schalldämpferlauf kurz', 40), ('Schalldämpferlauf lang', 31), ('SD-Kurzlauf', 40),
                        ('SD Kurz', 40), ('SD Lang', 31), ('benötigt Kit I', 6),
                        ('Benötigt Kit II', 2), ('MP5 SD Kurz', 1), ('Spezial 8', 8),
                        ('3.4', 8), ('3.5 Gabelschaft', 18), ('Sonderprobe 3.6', 57),
                        ('Spantgehäuse', 6), ('Sonderprobe', 142), ('Feldausrüstung', 4), ('Prototypen', 2), ('Einsatz 8', 8), ('Doppelspiel', 8),
                        ('3.8', 8), ('Sonderprobe 3.9', 8), ('', 142)]:
            p.fill('#benchSearch', text)
            assert p.locator('#benchGun option').count() == n, text
            assert p.locator('#benchFund').inner_text(), text
        p.select_option('#benchGun', 'mp5')
        wahl('barrel', 'sdShort')
        wahl('magazine', 'drum')
        alt = profil()
        klick('#benchCompare summary')
        p.select_option('#benchOther', 'g28')
        assert 'G28' in p.text_content('#benchTable thead')
        klick('#benchCompareBuilds')
        assert p.input_value('#benchBuild') == 'serie'
        assert zeilen()['Lauf'] == ['Standard', 'SD Kurz']
        for key in ['klassisch', 'modern', 'frei', 'kitmodern', 'kittaktik']:
            p.select_option('#benchBuild', key)
            breite()
        klick('#benchPin')
        assert p.input_value('#benchBuild') == 'gemerkt'
        assert 'identisch' in p.text_content('#benchDifference')
        klick('#benchKit [data-kit=serie]')
        wahl('barrel', 'sdLong')
        wahl('beschlag', 'kimme')
        daten = zeilen()
        assert daten['Lauf'] == ['SD Kurz', 'SD Lang']
        assert daten['Kapazität'] == ['50', '30']
        assert daten['Beschlag'][1] == 'Kontrastdiopter'
        assert daten['Reichweite'][0] != daten['Reichweite'][1]
        assert profil() == alt
        breite()
        if len(argv) > 1:
            p.locator('#benchCompare').screenshot(path=Path(argv[1]) / (typ+'.png'))
        klick('#benchVorschau')
        assert 'identisch' in p.text_content('#benchDifference')
        p.select_option('#benchGun', 'cop357')
        assert p.input_value('#benchBuild') == 'serie'
        assert p.is_hidden('#benchUnpin')
        p.select_option('#benchGun', 'mp5')
        assert p.input_value('#benchBuild') == 'gemerkt'
        wahl('barrel', 'sd')
        assert zeilen()['Lauf'] == ['SD Kurz', 'SD Universal']
        aktualisiert = profil()
        klick('#benchUnpin')
        assert zeilen()['Lauf'] == ['Standard', 'SD Universal']
        klick('#benchCompareModels')
        assert p.input_value('#benchOther') == 'g28'
        assert profil() == aktualisiert
        breite()
        # Kein SD-Lauf an der COP. Der Aufsatz verlangt die zweite Kit-Stufe.
        klick('#benchCompareBuilds')
        p.select_option('#benchGun', 'cop357')
        wahl('gehaeuse', 'kittaktik')
        wahl('muzzle', 'suppressor')
        daten = zeilen()
        assert daten['Front zur Serie'] == ['0 cm', '+8,4 cm'], daten
        assert daten['Knall · Hauptspiel'] == ['38 m', '3,7 m'], daten
        assert daten['Knall · Kampagne'] == ['53 m', '10 m'], daten
        assert '+8,4 cm' in p.text_content('#benchStats')
        breite()
        p.select_option('#benchGun', 'an94')
        wahl('fireMode', 'single')
        klick('#benchPin')
        wahl('fireMode', 'burst')
        assert zeilen()['Takt'] == ['100 ms', '33 ms']
        assert '33 ms' in p.text_content('#benchStats')
        breite()
        for id in ['s18', 'g28', 'sg550sn', 'thompson', 'm95']:
            p.select_option('#benchGun', id)
            assert not p.locator('#benchStats del').count(), id
        p.select_option('#benchGun', 'snake')
        wahl('links', 'subsonic')
        wahl('rechts', 'normal')
        klick('#benchPin')
        wahl('fireMode', 'both')
        daten = zeilen()
        assert daten['Direktschaden'] == ['30', '30 + 34 = 64'], daten
        assert daten['Knall · Hauptspiel'] == ['28,12 m', '38 m']
        assert daten['Knall · Kampagne'] == ['74,74 m', '101 m']
        assert '30 + 34 = 64' in p.text_content('#benchStats')
        breite()
        for id, schaden in [('double', '18 × 16 = 288'), ('nitro', '2 × 228 = 456'),
                            ('af2011', '2 × 39 = 78')]:
            p.select_option('#benchGun', id)
            if id != 'af2011':
                wahl('fireMode', 'both')
            assert zeilen()['Direktschaden'][1] == schaden, id
            assert schaden in p.text_content('#benchStats'), id
            breite()
        p.select_option('#benchGun', 'snake')
        wahl('gehaeuse', 'frei112')
        wahl('magazine', 'compactDrum')
        assert zeilen()['Kapazität'] == ['2 × 30', '2 × 40'], zeilen()
        assert 'Bullpup' in zeilen()['Gehäuse'][1]
        breite()
        assert p.is_visible('#benchClips [data-clip=install]')
        assert p.text_content('#benchProben button') == 'Bullpup von unten laden', p.inner_text('#benchProben')
        klick('#benchProben button')
        assert p.is_visible('#benchTransport')
        klick('#benchClips [data-clip=model]')
        p.select_option('#benchGun', 'af2011')
        wahl('magazine', 'twin')
        assert zeilen()['Kapazität'] == ['2 × 8', '2 × 24'], zeilen()
        breite()
        assert not fehler, fehler
        print(typ, 'Suche, Modellwechsel, Vorlagen, gemerkter Umbau, Vorschau, Aufsatz, Salventakt, Serienwerte, Doppelschüsse und Doppeltrommeln OK', flush=True)
    except Exception:
        if fehler:
            print(typ, fehler, flush=True)
        raise
    finally:
        ctx.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                     args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            for mobil in (False, True):
                pruefen(browser, f'http://127.0.0.1:{host.server_port}/fehldruck/', mobil)
        finally:
            browser.close()
            host.shutdown()
