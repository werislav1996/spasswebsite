"""Entwürfe, Profilwechsel und Griffkamera auf Desktop und Touchscreen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def pruefen(browser, url, mobil, pfad):
    breite, hoehe = (390, 844) if mobil else (1360, 960)
    ctx = browser.new_context(viewport={"width":min(breite,870),"height":min(hoehe,540)},is_mobile=mobil,has_touch=mobil)
    p = ctx.new_page()
    p.set_default_timeout(180000)
    fehler = []
    p.on("pageerror", lambda e:fehler.append(str(e)))
    p.on("response", lambda r:fehler.append(f"{r.status} {r.url}") if r.status>=400 else None)
    klick = p.tap if mobil else p.click
    def stand():
        return p.evaluate("localStorage.getItem('nassfutter.fehldruck.werkstatt.v1')")
    def bild(name):
        p.evaluate("bench.scrollTop=0")
        p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        assert p.evaluate("bench.scrollWidth<=bench.clientWidth")
        assert not fehler,fehler
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=pfad/f"{name}-{breite}.png")
    try:
        p.goto(url,wait_until="domcontentloaded")
        klick("#archiveButton")
        klick("#benchOpen")
        p.set_viewport_size({"width":breite,"height":hoehe})
        p.select_option("#benchGun","pistol")
        p.select_option("#benchGrip","rush")
        p.select_option("#benchLoad","soft")
        vorher = stand()
        assert vorher
        klick("#benchVorschau")
        assert p.input_value("#benchGrip")=="struktur"
        assert p.input_value("#benchLoad")=="soft"
        p.select_option("#benchGrip","factory")
        assert stand()==vorher
        klick("#benchVorschau")
        assert p.input_value("#benchGrip")=="rush"
        klick("#benchVorschau")
        p.select_option("#benchGun","w1887")
        assert p.is_hidden("#benchUebernehmen") and stand()==vorher
        klick("#benchVorschau")
        bild("Werkstatt")
        klick("#benchGriffblick")
        assert p.get_attribute("#benchGriffblick","aria-pressed")=="true"
        bild("Griff")
        p.eval_on_selector("#benchPatina","u=>{u.value=92;u.dispatchEvent(new Event('input'))}")
        assert p.inner_text("#benchAbrieb")=="92 %"
        bild("Abrieb")
        klick("#benchClips [data-clip=inspect]")
        assert p.is_hidden("#benchGriffblick")
        klick("#benchClips [data-clip=model]")
        klick("#benchHome")
        assert p.get_attribute("#benchGriffblick","aria-pressed")=="false"
        klick("#benchUebernehmen")
        nachher=stand()
        assert nachher!=vorher and p.text_content("#benchSaved")=="Gespeichert",p.text_content("#benchSaved")
        klick("#benchClose")
        klick("#benchOpen")
        assert p.input_value("#benchGrip")=="struktur"
        assert p.input_value("#benchParts [data-part=gehaeuse]")=="langrahmen"
        p.select_option("#benchGun","sg553")
        klick("#benchVorschau")
        bild("Optik")
        klick("#benchClose")
        klick("#benchOpen")
        assert p.input_value("#benchGrip")=="factory" and stand()==nachher
        p.select_option("#benchGun","hs10")
        klick("#benchVorschau")
        bild("Flinte")
        p.select_option("#benchParts [data-part=akimbo]","true")
        assert stand()==nachher
        klick("#benchTry")
        p.wait_for_function("()=>ammo.textContent.includes('High Standard')&&ammo.textContent.includes('L 4 | R 4')")
        assert stand()==nachher and not fehler,fehler
        print(breite, "Vorschau, Rückkehr, Übernahme, Griffkamera und Akimbo-Probelauf bestanden", flush=True)
    except Exception:
        print(fehler, p.locator("#ammo").text_content(),flush=True)
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=pfad/f'fehler-{breite}.png')
        raise
    finally:
        ctx.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--bilder',type=Path)
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            for mobil in (False,True):
                pruefen(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',mobil,args.bilder)
        finally:
            browser.close()
            host.shutdown()
