"""Suche, Munition, Anbauteile und Schiessstand im echten Spiel."""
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
    p.on("console",lambda e:fehler.append(e.text) if e.type=="error" and "Shader Error" in e.text else None)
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
        p.fill('#benchSearch','2.8')
        assert p.locator("#benchGun option").count()==8
        vorher=stand()
        for modell,licht,munition in [
            ("w1887","combo","bird"),("hs10","light","bird"),("mp40","combo","tracer"),
            ("stg44","combo","tracer"),("garand","on","match"),("mg34","light","tracer"),
            ("m1911","combo","subsonic"),("double","light","bird")]:
            p.select_option("#benchGun",modell)
            klick("#benchModern")
            assert p.input_value("#benchLoad")==munition,modell
            assert p.input_value("#benchParts [data-part=laser]")==licht,modell
            assert stand()==vorher
            if modell=="double":
                assert p.input_value("#benchParts [data-part=muzzle]")=="duplex"
                bild("Baikal")
                klick("#benchUebernehmen")
                assert "montiert" in p.text_content("#benchAuswahl")
                assert "Modernisiert" in p.text_content("#benchBelag")
                gespeichert=stand()
                klick("#benchVorschau")
                assert p.input_value("#benchParts [data-part=muzzle]")!="duplex"
                klick("#benchVorschau")
                assert p.input_value("#benchParts [data-part=muzzle]")=="duplex"
                assert stand()==gespeichert
            else:
                klick("#benchVorschau")
                assert stand()==vorher
        assert stand()!=vorher
        p.fill('#benchSearch','Neuzugang')
        assert p.locator("#benchGun option").count()==37
        for suche,n in [("Laser Leuchtspur",18),("Feinschrot",7),("Schalldämpfer",29),("Laser Unterschall",6)]:
            p.fill("#benchSearch",'Neuzugang '+suche)
            assert p.locator("#benchGun option").count()==n,suche
        p.select_option("#benchGun","m92")
        wahl={"magazine":"stick","laser":"combo","optic":"dot","muzzle":"suppressor","barrel":"long"}
        def teil(key):
            return f'#benchParts [data-part="{key}"]'
        for key,value in wahl.items():
            p.select_option(teil(key),value)
        p.select_option("#benchLoad","subsonic")
        assert "Verschluss" in p.text_content("#benchLadung")
        assert p.text_content("#benchSaved")=="Gespeichert"
        vorher=stand()
        klick("#benchClose")
        klick("#benchOpen")
        for key,value in wahl.items():
            assert p.input_value(teil(key))==value,key
        assert p.input_value("#benchLoad")=="subsonic"
        bild("Beretta")
        klick("#benchTry")
        p.wait_for_function("()=>ammo.textContent.includes('92FS')&&ammo.textContent.includes('Unterschall')")
        p.wait_for_function("()=>document.querySelector('#game')?.hidden===false")
        p.keyboard.press("u")
        p.wait_for_selector("#montage.bereit",timeout=20000)
        for key,value in {**wahl,"load":"subsonic"}.items():
            klick(f"#montage [data-part={key}]")
            assert p.get_attribute(f"#montage [data-value={value}]","aria-pressed")=="true",key
        klick("#montage [data-value=match]")
        assert "Matchpatrone" in p.inner_text("#montage .wahl p")
        klick("#montage [data-action=ok]")
        p.wait_for_function("()=>ammo.textContent.includes('Matchpatrone')&&!ammo.textContent.includes('Unterschall')")
        assert stand()==vorher and not fehler,fehler
        print(breite,"Suche, Teile, Profil, Schiessstand und Munitionswechsel bestanden",flush=True)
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
