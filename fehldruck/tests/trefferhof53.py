"""Echter Menüweg, Schuss, Wiederholung und Rückkehr zum Übungsdurchgang."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def durchgang(chrome, url, touch, ziel, glas=False, druck=False):
    modus = 'touch' if touch else 'desktop'
    w, h = (844, 390) if touch else (1200, 736)
    p = chrome.new_page(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch)
    p.set_default_timeout(120000)
    fehler = []
    def fehlerlog(error):
        print(str(error)[:480], flush=True)
        fehler.append(str(error))
    p.on('pageerror', fehlerlog)
    p.on('console', lambda msg: fehlerlog(msg.text) if msg.type == 'error' else None)
    def bild(name):
        if ziel:
            ziel.mkdir(parents=True, exist_ok=True)
            p.screenshot(path=ziel / (modus+'-'+name+'.png'))
    tip = p.tap if touch else p.click
    def pause():
        if touch:
            tip('#pause')
        else:
            p.keyboard.press('p')
        p.wait_for_selector('#escape:visible')
    try:
        p.goto(url)
        tip('#practice')
        print(modus, 'Übung gestartet', flush=True)
        pause()
        tip('#laborStart53')
        assert p.locator('#waffe53 option').count() == 142
        p.select_option('#klasse53', 'modul')
        assert p.locator('#waffe53 option').count() == 4
        p.select_option('#klasse53', 'alle')
        p.select_option('#waffe53', 'pistol')
        assert p.locator('#zweite53 option').count() == 147
        assert p.locator('#haltung53 option').count() == 7
        assert p.locator('#schutzwand55').is_hidden()
        p.select_option('#haltung53','deckung')
        assert p.locator('#material53 option').count() == 4
        p.select_option('#material53','glass')
        assert p.locator('#anzahl53 option[value="40"]').count() == 1
        bild('deckung')
        if glas:
            p.select_option('#anzahl53','3')
            tip('#laborLos53')
            p.wait_for_selector('#befund53')
            p.wait_for_timeout(750)
            bild('vor-glas')
            if touch:
                tip('[data-key="fire"]')
            else:
                p.mouse.click(w/2, h/2)
            p.wait_for_function("document.querySelector('#befund53').textContent.includes('LP')")
            hp = int(p.inner_text('#befund53').split()[-2])
            assert 48 < hp < 85, hp
            bild('nach-glas')
            pause()
            tip('#filmStart53')
            p.wait_for_selector('#marken53:visible')
            assert 'Glasbruch' in p.inner_text('#marken53')
            assert not fehler, fehler
            print(modus, 'Glasbruch, verringerter Schaden und Film geprüft.', hp, 'LP', flush=True)
            return
        p.select_option('#haltung53','stand')
        if druck:
            p.select_option('#waffe53','m82')
            p.select_option('#ladung53','explosive')
            p.select_option('#anzahl53','9')
            p.select_option('#ziel53','chest')
            tip('#laborLos53')
            p.wait_for_selector('#befund53')
            p.wait_for_timeout(750)
            if touch:
                tip('[data-key="fire"]')
            else:
                p.mouse.click(w/2,h/2)
            p.wait_for_function("document.querySelector('#befund53').textContent.includes('LP')")
            p.wait_for_timeout(1100)
            pause()
            tip('#filmStart53')
            p.wait_for_selector('#marken53:visible')
            assert p.locator('#folgen53 option').count()==10
            p.select_option('#filmGore53','uncut')
            for zielnr in [2,3]:
                el=p.locator('#marken53 option').filter(has_text=f'Ziel {zielnr} ·').first
                p.select_option('#marken53',value=el.get_attribute('value'))
                p.wait_for_function(f"document.querySelector('#treffer53').textContent.startsWith('Ziel {zielnr} ·')")
                assert p.input_value('#folgen53')==str(zielnr-1)
                assert p.text_content('#filmPlay53')=='Start'
                bild(f'ziel-{zielnr}')
                vorher=int(p.input_value('#zeit53'))
                tip('#nachher53')
                p.wait_for_function(f"+document.querySelector('#zeit53').value === {vorher+1}")
                assert p.text_content('#treffer53').startswith(f'Ziel {zielnr} ·')
            p.select_option('#folgen53','0')
            p.wait_for_function("document.querySelector('#treffer53').textContent.startsWith('Ziel 1 ·')")
            p.select_option('#folgen53','')
            assert p.locator('.filmKopf').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert not fehler,fehler
            print(modus,'Mehrfachtreffer, Einzelziel und Automatikkamera geprüft.',flush=True)
            return
        p.select_option('#zweite53', 'm1911')
        p.select_option('#munition53', 'normal')
        p.select_option('#ziel53', 'chest')
        p.select_option('#anzahl53', '3' if touch else '9')
        p.select_option('#tempo53','0.75')
        assert p.locator('#labor53').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        bild('auswahl')
        tip('#laborLos53')
        p.wait_for_selector('#befund53')
        print(modus, 'Labor geöffnet', flush=True)
        p.wait_for_timeout(750)
        if touch:
            tip('[data-key="fire"]')
        else:
            p.mouse.click(w/2, h/2)
        p.wait_for_function("document.querySelector('#befund53').textContent.includes('LP')")
        p.wait_for_timeout(900)
        text = p.inner_text('#befund53')
        print(modus, text, flush=True)
        bild('kontakt')
        pause()
        tip('#filmStart53')
        p.wait_for_function("document.querySelector('#treffer53').textContent.includes('LP')")
        tip('#kamera53')
        tip('#nah53')
        p.select_option('#filmTempo53', '0.25')
        for wert in ['off', 'reduced', 'full', 'extreme', 'uncut']:
            p.select_option('#filmGore53',wert)
            p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        bild('film')
        p.fill('#zeit53', '0')
        tip('#nachher53')
        p.wait_for_function("document.querySelector('#zeit53').value==='1'")
        tip('#vorher53')
        p.wait_for_function("document.querySelector('#zeit53').value==='0'")
        p.select_option('#filmTempo53', '0.1')
        tip('#filmNeu53')
        tip('#filmEnde53')
        tip('#resume')
        p.wait_for_selector('#befund53:visible')
        assert p.inner_text('#befund53') == text
        pause()
        tip('#wechsel53')
        p.wait_for_selector('#befund53')
        p.wait_for_timeout(750)
        if touch:
            tip('[data-key="fire"]')
        else:
            p.mouse.click(w/2, h/2)
        p.wait_for_function("document.querySelector('#befund53').textContent.startsWith('B ·')")
        pause()
        tip('#filmStart53')
        p.wait_for_function("document.querySelector('#werte53').textContent.includes('▸ B')")
        tip('#paar53')
        p.wait_for_function("document.querySelector('#werte53').textContent.includes('▸ A')")
        assert p.locator('.filmLeiste').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        assert p.locator('#werte53 span').count() == 2
        tip('#kurven53')
        p.wait_for_function("document.querySelector('#filmPlay53').textContent!=='Pause' && +document.querySelector('#zeit53').value>0")
        bild('vergleich')
        assert p.locator('#marken53 option').count() >= 3
        p.select_option('#marken53',index=2)
        p.wait_for_function("document.querySelector('#treffer53').textContent.includes('LP')")
        p.select_option('#filmGore53','uncut')
        bild('uncut')
        tip('#filmEnde53')
        tip('#checkpoint')
        p.wait_for_function("document.querySelector('#befund53').textContent.includes('75 %')")
        assert not fehler, fehler
        print(modus, 'Treffer, Film, Zeitlupe, Kamerafahrt, Vergleich, Rückkehr und Neustart bestanden.',flush=True)
    except Exception:
        bild('abbruch')
        raise
    finally:
        p.close()


if __name__ == '__main__':
    ap = ArgumentParser()
    ap.add_argument('--shots', type=Path)
    ap.add_argument('--druck', action='store_true', help='Einzelne Ziele bei zeitgleichen Explosionstreffern prüfen')
    ap.add_argument('--glas', action='store_true', help='Deckung mit drei Glasscheiben und Treffer durch die mittlere Scheibe')
    ap.add_argument('--mode', choices=['touch','desktop','beide'],default='beide')
    args = ap.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        chrome = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                     args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for touch in (False,True):
            if args.mode in ('beide', 'touch' if touch else 'desktop'):
                durchgang(chrome, f'http://127.0.0.1:{host.server_port}/fehldruck/',touch,args.shots,args.glas,args.druck)
        chrome.close()
        host.shutdown()
