"""SD-Umbau mit Maus und auf kleinem Touchscreen im laufenden Spiel."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def pruefen(browser, url, mobil):
    ctx = browser.new_context(viewport=dict(width=760, height=510),
                              is_mobile=mobil, has_touch=mobil)
    p = ctx.new_page()
    p.set_default_timeout(90000)
    fehler = []
    p.on('pageerror', lambda e: fehler.append(str(e)))
    p.on('response', lambda r: fehler.append(r.url) if r.status >= 400 else None)
    klick = p.tap if mobil else p.click

    def teil(k):
        return '#benchParts [data-part=' + k + ']'

    def profil():
        return p.evaluate("""JSON.parse(localStorage.getItem(
         'nassfutter.fehldruck.werkstatt.v1')).mods.mp5.config""")

    try:
        p.goto(url, wait_until='domcontentloaded')
        klick('#archiveButton')
        klick('#benchOpen')
        p.set_viewport_size(dict(width=360, height=740) if mobil else dict(width=1280, height=800))
        modelle = p.locator('#benchGun option')
        katalog = p.evaluate("async()=> (await import('./tests/arsenal142-liste.mjs')).alle142")
        assert sorted(modelle.evaluate_all('os=>os.map(o=>o.value)')) == sorted(katalog)
        p.fill('#benchSearch', 'XM25 Trommelmagazin')
        assert modelle.count() == 1 and p.input_value('#benchGun') == 'xm25'
        assert '8' in p.locator(teil('magazine')+' option[value=drum]').inner_text()
        p.fill('#benchSearch', 'SD-Lauf')
        sd = p.evaluate("async()=>Object.keys((await import('./werkstatt-sd.js')).sdModelle)")
        assert len(sd) == 78 and sorted(modelle.evaluate_all('os=>os.map(o=>o.value)')) == sorted(sd)
        p.select_option('#benchGun', 'mp5')
        for k, v in [('optic', 'reflex'), ('magazine', 'drum'), ('muzzle', 'brake')]:
            p.select_option(teil(k), v)
        vorher = profil()
        assert vorher['muzzle'] == 'brake'
        for verwerfen in (True, False):
            p.select_option(teil('barrel'), 'sd')
            assert p.is_disabled(teil('muzzle')) and p.input_value(teil('muzzle')) == 'standard'
            assert 'Im Lauf integriert' in p.locator(teil('muzzle')).inner_text()
            assert p.is_visible('#benchUebernehmen') and profil() == vorher
            assert 'Mündungsbremse' in p.inner_text('#benchGrund')
            assert p.evaluate('bench.scrollWidth<=bench.clientWidth+1')
            if verwerfen:
                klick('#benchVorschau')
                assert p.input_value(teil('muzzle')) == 'brake'
                assert p.input_value(teil('barrel')) == 'standard'
                continue
            assert p.locator('#benchProben button').count() == 3
            for button in p.locator('#benchProben button').all():
                button.tap() if mobil else button.click()
                assert p.is_visible('#benchTransport')
            klick('#benchUebernehmen')
        nachher = profil()
        assert nachher == {**vorher, 'barrel': 'sd', 'muzzle': 'standard'}
        p.select_option(teil('barrel'), 'standard')
        assert p.is_enabled(teil('muzzle')) and profil()['muzzle'] == 'standard'
        p.fill('#benchSearch', '')
        # Die 3.2c-Nahaufnahme und die drei 3.3-Hörproben teilen sich die Leiste.
        p.fill('#benchSearch', '3.2c SD')
        p.select_option('#benchGun', 'mp5')
        klick('[data-kit=kittaktik]')
        assert p.input_value(teil('detail')) == 'plus'
        p.select_option(teil('barrel'), 'sd')
        assert p.locator('#benchProben button').count() == 4
        assert 'HK-Slap' in p.text_content('#benchProben')
        klick('#benchProben button:first-child')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'detail'
        klick('#benchProben button:last-child')
        assert p.get_attribute('#benchCanvas', 'data-kamera') == 'hand'
        klick('[data-clip=model]')
        klick('#benchVorschau')
        assert profil() == {**vorher, 'barrel': 'standard', 'muzzle': 'standard'}
        p.fill('#benchSearch', '')
        p.select_option('#benchGun', 'cop357')
        option = p.locator(teil('muzzle')+' option[value=suppressor]')
        assert option.evaluate('o=>o.disabled'), option.evaluate('o=>o.parentElement.outerHTML')
        p.select_option(teil('gehaeuse'), 'kittaktik')
        assert not option.evaluate('o=>o.disabled')
        p.select_option(teil('muzzle'), 'suppressor')
        p.select_option(teil('gehaeuse'), 'none')
        assert p.is_visible('#benchUebernehmen') and 'Schalldämpfer' in p.inner_text('#benchGrund')
        assert p.input_value(teil('muzzle')) == 'standard'
        klick('#benchVorschau')
        assert p.input_value(teil('muzzle')) == 'suppressor'
        assert p.input_value(teil('gehaeuse')) == 'kittaktik'
        # Auch die Auswahllisten, Sperren und Vorschau aller Grundmodelle aufbauen.
        anzahl = p.evaluate("""async () => {
          const {teile33}=await import('./werkstatt-zubehoer.js')
          const {sdModelle}=await import('./werkstatt-sd.js')
          const ids=Array.from(benchGun.options,o=>o.value)
          let laeufe=0
          for(const id of ids){
            benchGun.value=id
            benchGun.dispatchEvent(new Event('change'))
            if(id==='shield')document.querySelector('[data-view=shield]').click()
            const liste=k=>benchParts.querySelector('[data-part='+k+']')
            for(const k of ['zubehoer','beschlag']){
              const teil=teile33[id][k].value
              if(!liste(k)?.querySelector('option[value='+teil+']'))throw Error(id+' '+k)
            }
            for(const k of sdModelle[id]??[]){
              if(!liste('barrel')?.querySelector('optgroup option[value='+k+']'))throw Error(id+' '+k)
              laeufe++
            }
            if(bench.scrollWidth>bench.clientWidth+1)throw Error(id+' Breite')
          }
          return [ids.length,laeufe]
        }""")
        assert anzahl == [len(katalog), 166], anzahl
        assert not fehler, fehler
        print('Touch' if mobil else 'Desktop', len(katalog), 'Modelle, 166 SD-Läufe, Hörprobe, Rückbau, Kit-Sperre OK', flush=True)
    except Exception:
        print(fehler, flush=True)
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
