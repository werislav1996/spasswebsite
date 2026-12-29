"""Archiv mit Maus und unter gedrosselter Touch-Emulation in Chromium prüfen."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def paket87(p, klick, fehler):
    for wort, n in [('8.3', 8), ('8.4', 5), ('8.5', 12), ('8.6', 98), ('8.7', 142),
                    ('Sonderprobe Rücklauf über der geschlossenen Vollschale', 1),
                    ('Sonderprobe Zweite Ladehilfe über dem Rippenkasten', 1),
                    ('Spiraltrommel', 1), ('', 142)]:
        p.fill('#benchSearch', wort)
        assert p.locator('#benchGun option').count() == n, (wort, fehler)

    def teil(k, wert):
        feld = f'#benchParts [data-part={k}]'
        p.select_option(feld, wert)
        assert p.input_value(feld) == wert, (k, wert, fehler)

    p.select_option('#benchGun', 'sw500')
    teil('gehaeuse', 'frei29')
    teil('akimbo', 'true')
    assert not fehler, fehler
    klick('#benchClips [data-clip=reload]')
    klick('#benchPaar')
    p.locator('#benchTime').press('Home')
    klick('#benchNachher')
    assert p.get_attribute('#benchCanvas', 'data-kamera') == 'paar'
    klick('#benchClips [data-clip=model]')
    teil('akimbo', 'false')
    print('Kammerbrücke und Paarwechsel OK', flush=True)
    for id, key, wert in [('m92', 'gehaeuse', 'schale84'), ('m95', 'gehaeuse', 'gitter80'),
                          ('w1887', 'gehaeuse', 'bogen85'), ('k31', 'magazine', 'rippe85'),
                          ('rpd', 'magazine', 'spiral85'), ('mp5', 'magazine', 'twin')]:
        p.select_option('#benchGun', id)
        teil(key, wert)
        if id == 'm92':
            teil('schaft', 'klapp84')
            teil('geklappt', 'true')
        if id == 'w1887':
            teil('vorderschaft', 'tulpe85')
        klick(f'#benchProben [data-probe86={wert}]')
        p.locator('#benchTime').press('Home')
        klick('#benchNachher')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail', (id, fehler)
        assert p.is_visible('#benchHaende')
        zeit = p.input_value('#benchTime')
        for _ in range(2):
            klick('#benchHaende')
            assert p.input_value('#benchTime') == zeit
        klick('#benchClips [data-clip=model]')
        assert p.input_value(f'#benchParts [data-part={key}]') == wert, (id, fehler)
        assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1'), id
        assert not fehler, fehler
        print(id, wert, 'OK', flush=True)


def neue_proben(p, klick, fehler, aktuell=False):
    for wort, n in [('8.8', 5), ('8.9', 4), ('9.0', 14), ('9.1', 136), ('9.2', 142),
                    ('Sonderprobe Schlitten zwischen den Querspanten', 1),
                    ('Sonderprobe P226 im Rücklauf', 1),
                    ('Sonderprobe Beide Spantenschalen', 1), ('', 142)]:
        p.fill('#benchSearch', wort)
        assert p.locator('#benchGun option').count() == n, (wort, fehler)

    def zeige(id, teile, probe, kamera):
        p.select_option('#benchGun', id)
        if id == 'shield':
            klick('#benchViews [data-view=pistol]')
        for k, wert in teile.items():
            feld = f'#benchParts [data-part={k}]'
            p.select_option(feld, wert)
            assert p.input_value(feld) == wert, (id, k, wert, fehler)
        if id == 'shield':
            klick('#benchViews [data-view=all]')
        klick(f'#benchProben [data-probe{probe}]')
        p.locator('#benchTime').press('Home')
        klick('#benchNachher')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == kamera, (id, probe, fehler)
        assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1'), (id, probe)
        klick('#benchClips [data-clip=model]')
        if id == 'shield':
            klick('#benchViews [data-view=pistol]')
        for k, wert in teile.items():
            assert p.input_value(f'#benchParts [data-part={k}]') == wert, (id, k, wert, fehler)
        assert not fehler, fehler
        print(id, probe, kamera, 'OK', flush=True)

    if aktuell:
        for wort, n in [('9.3', 4), ('9.4', 27), ('9.5', 43), ('9.6', 6), ('9.7', 142), ('9.8', 79), ('9.9', 13), ('10.0', 5), ('10.1', 9), ('10.2', 142),
                        ('10.3', 3), ('10.4', 102), ('10.5', 8), ('10.6', 46), ('10.7', 142),
                        ('10.8', 3), ('10.9', 21), ('11.0', 8), ('11.1', 142), ('11.2', 142),
                        ('Sonderprobe Vom flachen zum hohen Bogen', 1),
                        ('Sonderprobe Schienenwiege', 1), ('Sonderprobe Die lange Sichtkassette von oben einschieben', 1),
                        ('', 142)]:
            p.fill('#benchSearch', wort)
            assert p.locator('#benchGun option').count() == n, (wort, fehler)
        zeige('mortar', {'gehaeuse': 'offen110'}, '112=bogen-hoch', 'detail')
        zeige('af2011', {'gehaeuse': 'zwilling110'}, '110=zwilling110', 'detail')
        zeige('gm94', {'vorderschaft': 'kufe110'}, '110=kufe110', 'detail')
        zeige('pistol', {'optic': 'dot', 'grip': 'rubber'}, '112=optic-dot', 'detail')
        zeige('pistol', {'grip': 'rubber'}, '112=grip-rubber', 'detail')
        if '--112' in argv:
            return
        zeige('fg42', {'gehaeuse': 'fachwerk105', 'barrel': 'fenster106'}, '105=fachwerk105', 'detail')
        zeige('gotthard', {'schaft': 'raute106'}, '106=raute106', 'detail')
        zeige('gl', {'vorderschaft': 'kehle106'}, '106=kehle106', 'detail')
        zeige('billard', {'vorderschaft': 'mulden106'}, '106=mulden106', 'detail')
        zeige('tkb059', {'barrel': 'absatz106'}, '106=absatz106', 'detail')
        zeige('calico', {'gehaeuse': 'spule105', 'akimbo': 'true'}, '95=spule105', 'paar')
        zeige('mac10', {'gehaeuse': 'block80'}, '99=block80', 'detail')
        zeige('striker', {'gehaeuse': 'kranz100'}, '100=kranz100', 'detail')
        zeige('fern', {'gehaeuse': 'leiter100', 'barrel': 'steg101', 'magazine': 'rad101'}, '101=rad101', 'detail')
        zeige('xm25', {'gehaeuse': 'sattel100', 'magazine': 'glas101'}, '101=glas101', 'detail')
        zeige('g28', {'schaft': 'strebe101'}, '101=strebe101', 'detail')
        zeige('mp5', {'magazine': 'clear'}, '94=clear', 'detail')
        zeige('mp5', {'akimbo': 'true', 'magazine': 'twin'}, '95=twin', 'paar')
        zeige('flamer', {'gehaeuse': 'kurz96', 'grip': 'bogen96'}, '96=kurz96', 'detail')
        zeige('shield', {'gehaeuse': 'aufnahme96', 'grip': 'steggriff96'}, '96=aufnahme96', 'detail')
        zeige('judge', {'gehaeuse': 'strebe96', 'schaft': 'gitter96'}, '96=strebe96', 'detail')
        zeige('judge', {'gehaeuse': 'strebe96', 'akimbo': 'true'}, '95=strebe96', 'paar')
        return

    zeige('pistol', {}, '91=serie', 'detail')
    zeige('pump', {'magazine': 'fenster90'}, '91=fenster90', 'detail')
    zeige('ppsh', {'gehaeuse': 'heck90'}, '90=heck90', 'detail')
    zeige('compact', {'gehaeuse': 'spant90', 'akimbo': 'true'}, '92=spant90', 'paar')
    zeige('compact', {'gehaeuse': 'none', 'akimbo': 'true'}, '92=none', 'paar')
    zeige('compact', {'gehaeuse': 'kittaktik', 'akimbo': 'true'}, '92=kittaktik', 'paar')


def pruefen(browser, url, mobil):
    geraet = 'Touch' if mobil else 'Desktop'
    ctx = browser.new_context(viewport=dict(width=760, height=510),
                              is_mobile=mobil, has_touch=mobil, device_scale_factor=2 if mobil else 1)
    p = ctx.new_page()
    p.set_default_timeout(90000)
    fehler = []
    p.on('pageerror', lambda e: fehler.append(e.stack or str(e)))
    p.on('response', lambda r: fehler.append(r.url) if r.status >= 400 else None)
    klick = p.tap if mobil else p.click
    try:
        if mobil:
            # Reale Werkstatt im Sparmodus, ohne den Levelaufbau mitzumessen.
            p.goto(url+'tests/')
            html = (GAME / 'index.html').read_text(encoding='utf-8')
            arsenal = html[html.index('<dialog id="arsenal"'):]
            arsenal = arsenal[:arsenal.index('</dialog>') + len('</dialog>')]
            p.set_content('<!doctype html><html lang="de-CH"><meta name="viewport" '
                          'content="width=device-width, initial-scale=1"><link href="/fehldruck/style.css" '
                          'rel="stylesheet"><body><canvas id="view" hidden></canvas><p id="variantInfo"></p>'
                          '<button id="arsenalOpen">Arsenal</button>' + arsenal + '</body></html>')
            p.add_script_tag(url='/assets/cast/three.min.js')
            p.evaluate("""async()=>{
              const {attachBench}=await import('/fehldruck/werkstatt.js')
              const {createArms}=await import('/fehldruck/arms.js')
              window.stat={frames:0,calls:0,triangles:0,pixel:0,starr:0}
              const T=window.THREE
              T.WebGLRenderer=class extends T.WebGLRenderer {
                constructor(opts){
                  super(opts)
                  const draw=this.render.bind(this)
                  this.render=(...args)=>{
                    draw(...args)
                    if(opts?.canvas?.id!=='benchCanvas')return
                    stat.frames++
                    for(const k of ['calls','triangles'])stat[k]=Math.max(stat[k],this.info.render[k])
                    stat.pixel=Math.max(stat.pixel,this.domElement.width,this.domElement.height)
                    if(opts.canvas.dataset.clip==='model'&&args[0].isScene){
                      let fest=0
                      args[0].traverseVisible(n=>{if(n.isMesh&&!n.matrixAutoUpdate)fest++})
                      stat.starr=Math.max(stat.starr,fest)
                    }
                  }
                }
              }
              attachBench(null,null,{arms:createArms({vorladen:false}),options:{low:true,mobile:true},
                          audio:{unlock(){},reset(){},pause(){},play(){},waffenton(){}}})
            }""")
            p.set_viewport_size(dict(width=360, height=740))
        else:
            p.goto(url, wait_until='domcontentloaded')
            p.wait_for_selector('#menu:not([hidden]), #fail:not([hidden])', timeout=300000)
            assert not p.is_visible('#fail'), (p.inner_text('#fail'), fehler)
            klick('#archiveButton')
        klick('#benchOpen')
        if mobil:
            ctx.new_cdp_session(p).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        else:
            p.set_viewport_size(dict(width=1280, height=840))
        if '--aktuell' in argv or '--112' in argv:
            neue_proben(p, klick, fehler, aktuell=True)
            assert not fehler, fehler
            print(geraet, 'Werkstatt 10.8 bis 11.2 OK' if '--112' in argv else 'Werkstatt 9.3 bis 11.2 OK', flush=True)
            return
        for wort, anzahl in [('4.4', 19), ('4.5', 21), ('4.6', 10), ('Sonderprobe 4.7', 118),
                             ('4.8', 142), ('4.9', 4), ('5.0', 6), ('5.1', 4), ('5.2', 42),
                             ('5.3', 74), ('5.4', 82), ('Sonderprobe 5.5', 142), ('5.6', 71),
                             ('5.7', 142), ('5.8', 71), ('5.9', 68), ('Sonderprobe 6.0', 101),
                             ('6.1', 10), ('6.2', 142), ('6.3', 14), ('6.4', 63), ('6.5', 88),
                             ('6.6', 5), ('6.7', 43), ('6.8', 6), ('6.9', 141), ('7.0', 7),
                             ('7.1', 5), ('7.2', 142), ('7.3', 58), ('7.4', 10), ('7.5', 9),
                             ('7.6', 17), ('7.7', 142), ('7.8', 43), ('7.9', 12), ('8.0', 12),
                             ('8.1', 142), ('8.2', 142), ('Sonderprobe Magazinwechsel am neuen Schacht', 33),
                             ('Sonderprobe Gehäuse lösen und wieder einsetzen', 142),
                             ('Sonderprobe Pfeilschaft auf die Auflage setzen', 1),
                             ('Fächermagazin', 1), ('Faltkäfig', 1),
                             ('Sonderprobe Einzelkasten einsetzen', 1), ('Feldteile', 71), ('Kantenstütze', 56),
                             ('Sonderprobe Drucknadel', 1), ('', 142)]:
            p.fill('#benchSearch', wort)
            treffer = p.locator('#benchGun option').count()
            assert treffer == anzahl, (wort, treffer, fehler)
        print(geraet, 'Suche OK', flush=True)
        p.select_option('#benchGun', 'mp9')
        p.select_option('#benchParts [data-part=akimbo]', 'true')
        klick('#benchClips [data-clip=reload]')
        klick('#benchPaar')
        p.locator('#benchTime').press('Home')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'paar'
        assert p.get_attribute('#benchPaar', 'aria-pressed') == 'true'
        assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1')
        klick('#benchNachher')
        klick('#benchDetail')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail'
        klick('#benchClips [data-clip=model]')
        p.select_option('#benchParts [data-part=akimbo]', 'false')
        klick('#benchClips [data-clip=reload]')
        assert p.is_hidden('#benchPaar')
        klick('#benchDetail')
        p.locator('#benchTime').press('Home')
        klick('#benchNachher')
        zeit = p.input_value('#benchTime')
        assert p.get_attribute('#benchHaende', 'aria-pressed') == 'true'
        for wert in ('false', 'true'):
            klick('#benchHaende')
            assert p.get_attribute('#benchHaende', 'aria-pressed') == wert
            assert p.input_value('#benchTime') == zeit
            assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1')
        klick('#benchClips [data-clip=model]')
        assert p.is_hidden('#benchHaende')
        p.select_option('#benchGun', 'bren')
        for feld, wert in [('gehaeuse', 'sattel70'), ('magazine', 'curve'), ('vorderschaft', 'leiter70'), ('barrel', 'band70')]:
            sel = f'#benchParts [data-part={feld}]'
            p.select_option(sel, wert)
            assert p.input_value(sel) == wert
        for wahl in ['#benchProben button:first-child', '#benchProben [data-probe76=bren]']:
            klick(wahl)
            p.locator('#benchTime').press('Home')
            assert p.is_visible('#benchHaende')
            klick('#benchClips [data-clip=model]')
            assert p.input_value('#benchParts [data-part=magazine]') == 'curve'
        p.select_option('#benchGun', 'garand')
        klick('#benchProben [data-probe76=garand]')
        p.locator('#benchTime').press('Home')
        klick('#benchNachher')
        zeit = p.input_value('#benchTime')
        for wert in ('false', 'true'):
            klick('#benchHaende')
            assert p.get_attribute('#benchHaende', 'aria-pressed') == wert
            assert p.input_value('#benchTime') == zeit
        klick('#benchClips [data-clip=model]')
        p.select_option('#benchGun', 'striker')
        for feld, wert in [('magazine', 'fenster75'), ('vorderschaft', 'keil74'), ('schaft', 'bogen75')]:
            sel = f'#benchParts [data-part={feld}]'
            p.select_option(sel, wert)
            assert p.input_value(sel) == wert
        print(geraet, 'Garand und Striker OK', flush=True)
        print(geraet, 'Hände und Bren OK', flush=True)
        print(geraet, 'Paarkamera OK', flush=True)
        assert 'Fenstertrommel' in p.text_content('#benchProben [data-probe81=striker]')
        klick('#benchProben [data-probe81=striker]')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail'
        klick('#benchClips [data-clip=model]')
        p.select_option('#benchParts [data-part=magazine]', 'korb80')
        assert 'offenen Korb' in p.text_content('#benchProben [data-probe81=striker]')
        klick('#benchProben [data-probe81=striker]')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail'
        klick('#benchClips [data-clip=model]')
        p.select_option('#benchGun', 'm95')
        for feld, wert in [('gehaeuse', 'gitter80'), ('barrel', 'bund79'), ('schaft', 'sporn79')]:
            p.select_option(f'#benchParts [data-part={feld}]', wert)
        for art in ('gehaeuse', 'barrel'):
            klick(f'#benchProben [data-probe81={art}]')
            p.locator('#benchTime').press('Home')
            klick('#benchNachher')
            assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail'
            assert p.is_visible('#benchHaende')
            klick('#benchClips [data-clip=model]')
            assert p.input_value('#benchParts [data-part=gehaeuse]') == 'gitter80'
            assert p.input_value('#benchParts [data-part=barrel]') == 'bund79'
            assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1')
        print(geraet, 'Korbtrommel und M95-Montage OK', flush=True)
        p.select_option('#benchGun', 'sg550')
        klick('#benchFeld summary')
        for teil in ('bauStativ', 'bauMess'):
            feld = f'#benchFeldWahl [data-feld={teil}]'
            klick(feld)
            assert p.get_attribute(feld, 'aria-pressed') == 'true', (teil, fehler)
        klick('#benchProben button:has-text("Kantenstütze ausfahren")')
        assert 'Aufgelegt' in p.text_content('#benchMarken')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail'
        klick('#benchClips [data-clip=model]')
        p.select_option('#benchGun', 'metalstorm')
        p.select_option('#benchParts [data-part=gehaeuse]', 'skelett61')
        p.select_option('#benchParts [data-part=barrel]', 'compact61')
        p.select_option('#benchParts [data-part=magazine]', 'clear')
        vorher = p.evaluate('JSON.stringify(localStorage)')
        klick('#benchFeldWahl [data-feld=bauRohr0]')
        assert p.is_visible('#benchFeldWahl [data-feld=bauSerie]'), (p.text_content('#benchFeldInfo'), fehler)
        assert p.evaluate('JSON.stringify(localStorage)') == vorher
        assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1')
        klick('#benchClips [data-clip=install]')
        p.locator('#benchTime').press('End')
        klick('#benchClips [data-clip=model]')
        assert p.is_visible('#benchFeldWahl [data-feld=bauSerie]')
        assert p.input_value('#benchParts [data-part=barrel]') == 'compact61'
        assert p.evaluate('JSON.stringify(localStorage)') == vorher
        klick('#benchClips [data-clip=shot]')
        assert p.is_visible('#benchTransport')
        klick('#benchClips [data-clip=model]')
        klick('#benchFeldWahl [data-feld=reset]')
        assert not p.is_visible('#benchFeldWahl [data-feld=bauSerie]')
        p.select_option('#benchGun', 'sg550')
        assert p.get_attribute('#benchFeldWahl [data-feld=bauStativ]', 'aria-pressed') == 'true'
        klick('#benchFeld summary')
        p.select_option('#benchGun', 'vss')
        p.select_option('#benchParts [data-part=gehaeuse]', 'heck56')
        p.select_option('#benchParts [data-part=magazine]', 'twin')
        assert p.input_value('#benchParts [data-part=gehaeuse]') == 'heck56'
        print(geraet, 'Feldteile und Bullpup OK', flush=True)
        for id, teil, wert, klassik, modern in [
                ('steinwaechter', 'magazine', 'beltDrum', 'Gurt', 'Stativ'),
                ('gletscher', 'zubehoer', 'spalt50', 'Tank', 'Drucknadel'),
                ('metalstorm', 'barrel', 'short', 'Kassette', 'Sechsersalve'),
                ('alpenblick', 'magazine', 'long', 'Kartensatz', 'scharfstellen')]:
            p.select_option('#benchGun', id)
            for form, titel in [('klassik112', klassik), ('modern112', modern)]:
                p.select_option('#benchParts [data-part=gehaeuse]', form)
                feld = f'#benchParts [data-part={teil}]'
                p.select_option(feld, wert)
                assert titel in p.text_content('#benchProben'), (id, form, p.input_value('#benchParts [data-part=gehaeuse]'), p.text_content('#benchProben'), fehler)
                klick('#benchProben button:first-child')
                assert p.is_visible('#benchTransport'), (id, form, fehler)
                p.locator('#benchTime').press('Home')
                klick('#benchNachher')
                assert float(p.input_value('#benchTime')) > 0
                assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1'), id
                klick('#benchClips [data-clip=model]')
                assert p.input_value(feld) == wert, (id, form)
            print(geraet, id, klassik, modern, 'OK', flush=True)
        for id in ['mp5', 'murmeltier', 'gotthard']:
            p.select_option('#benchGun', id)
            klick('#benchFrei')
            assert p.is_visible('#benchClips [data-clip=install]'), id
            klick('#benchProben button:first-child')
            assert p.is_visible('#benchTransport')
            p.locator('#benchTime').press('Home')
            klick('#benchNachher')
            assert float(p.input_value('#benchTime')) > 0
            assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1'), id
            print(geraet, id, p.inner_text('#benchProben'), flush=True)
            klick('#benchClips [data-clip=model]')
            klick('#benchClips [data-clip=install]')
            assert p.is_visible('#benchTransport')
            klick('#benchClips [data-clip=model]')
        for id, k in [('striker', 'freilauf46'), ('striker', 'panzer46'), ('xm25', 'gitter46'), ('svd', 'heck46'),
                      ('rifle', 'heck61'), ('mp9', 'karabinerrahmen'), ('double', 'skelett61')]:
            p.select_option('#benchGun', id)
            feld = '#benchParts [data-part=gehaeuse]'
            p.select_option(feld, k)
            assert p.input_value(feld) == k
            assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1'), id
        p.select_option('#benchGun', 'scar')
        p.select_option('#benchParts [data-part=schaft]', 'draht')
        schalter = '#benchClips [data-clip=schaft]'
        assert p.text_content(schalter) == 'Schaft schieben', (p.text_content(schalter), fehler)
        klick(schalter)
        assert p.is_visible('#benchTransport')
        p.locator('#benchTime').press('End')
        klick('#benchClips [data-clip=model]')
        assert p.input_value('#benchParts [data-part=schaft]') == 'draht'
        if mobil:
            s = p.evaluate('stat')
            assert s['frames'] > 10 and s['calls'] > 0 and s['triangles'] > 0, s
            assert 0 < s['pixel'] <= 1024 and s['starr'] > 0, s
            print(geraet, 'WebGL', s, flush=True)
        paket87(p, klick, fehler)
        neue_proben(p, klick, fehler)
        neue_proben(p, klick, fehler, aktuell=True)
        assert not fehler, fehler
        print(geraet, 'OK', flush=True)
    finally:
        ctx.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
        Thread(target=srv.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                     args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            for mode in [a for a in argv[1:] if a not in ('--aktuell', '--112')] or ['desktop', 'touch']:
                assert mode in ('desktop', 'touch')
                pruefen(browser, f'http://127.0.0.1:{srv.server_port}/fehldruck/', mode == 'touch')
        finally:
            browser.close()
            srv.shutdown()
