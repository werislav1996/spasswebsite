"""Startansicht für alle Originale, Zoom, Drehung und Wiederherstellen."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def pruefen(browser, url):
    p = browser.new_page(viewport=dict(width=1280, height=800))
    p.set_default_timeout(90000)
    fehler = []
    p.on('pageerror', lambda e: fehler.append(e.stack or str(e)))
    p.goto(url, wait_until='domcontentloaded')
    p.wait_for_selector('#menu:not([hidden]), #fail:not([hidden])', timeout=300000)
    assert not p.is_visible('#fail'), p.inner_text('#fail')
    p.click('#archiveButton')
    p.click('#benchOpen')
    p.wait_for_selector('#benchCanvas')
    # Zwei Frames warten, damit der über requestAnimationFrame geplante
    # Modellwechsel wirklich gezeichnet und die Winkelanzeige aktualisiert ist.
    def bild():
        return p.evaluate("""async () => {
            for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)
            const c=document.getElementById('benchCanvas')
            return [c.dataset.model,document.getElementById('benchAngle').textContent]
        }""")

    winkel = p.evaluate("""async () => {
        const {modellwinkel}=await import('./werkstatt-winkel.js')
        const {startwinkel}=await import('./werkstatt-kamera.js')
        const {modelle}=await import('./werkstatt-suche.js')
        const a={}
        for(const id of modelle){
            const {pitch,yaw}=modellwinkel(id)
            if(!Number.isFinite(pitch+yaw)||Math.abs(pitch)>1.5)throw Error(id)
            if(yaw!==1.31){
                const b=startwinkel(id,false,'reload')
                if(b.pitch!==pitch||b.yaw!==-yaw)throw Error('Rundumansicht '+id)
            }
            a[id]=Math.round(yaw*180/Math.PI)
        }
        if(startwinkel('s18',true,'reload').pitch!==.66)throw Error('Nahaufnahme')
        return a
    }""")
    auswahl = p.locator('#benchGun option').evaluate_all('os=>os.map(o=>o.value)')
    assert len(winkel) == 142 and sorted(winkel) == sorted(auswahl)
    for kennung in ['snake', 'double', 'nitro', 'af2011', 'quad', 'cop357', 'tkb059']:
        assert 120 < winkel[kennung] < 155, kennung
    for kennung, grad in winkel.items():
        p.select_option('#benchGun', kennung)
        assert bild() == [kennung, f'{grad}°  /  100 %'], kennung
    p.select_option('#benchGun', 'snake')
    original = bild()
    p.press('#benchCanvas', 'ArrowRight')
    p.locator('#benchZoom').evaluate("""s=>{
        s.value=120
        s.dispatchEvent(new Event('input',{bubbles:true}))
    }""")
    gedreht = bild()
    assert gedreht != original and gedreht[1].endswith('120 %')
    magazin = p.locator('#benchParts [data-part=magazine]')
    neu = magazin.evaluate("e=>[...e.options].find(o=>!o.disabled&&!o.selected).value")
    magazin.select_option(neu)
    assert bild() == gedreht
    p.click('#benchHome')
    assert bild() == original
    p.press('#benchCanvas', 'ArrowLeft')
    p.press('#benchCanvas', 'Home')
    assert bild() == original
    p.set_viewport_size(dict(width=360, height=740))
    for kennung in ['fg42', 'bow', 's18', 'tomahawk', 'pistol']:
        p.select_option('#benchGun', kennung)
        assert bild() == [kennung, f'{winkel[kennung]}°  /  100 %']
    assert not fehler, fehler
    print(len(winkel), 'Startansichten, Zubehörwechsel, Zoom, Zentrieren und schmale Ansicht fehlerfrei.')
    p.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                     args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            pruefen(browser, f'http://127.0.0.1:{host.server_port}/fehldruck/')
        finally:
            browser.close()
            host.shutdown()
