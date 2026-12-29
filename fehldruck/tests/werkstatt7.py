"""Drehbare Werkstatt und fünf neue Schiessstandplätze im echten WebGL testen."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler, Run


def workshop(browser, origin, mobile, shots):
    r = Run(browser, origin, mobile, shots)
    p = r.page
    p.set_default_timeout(90000)
    p.add_init_script("""window.touchTrail=[]
      for(const key of ['pointerdown','pointerup','pointercancel','click'])
       addEventListener(key,e=>touchTrail.push([key,e.target.id,e.clientX,e.clientY]),true)
    """)
    try:
        p.goto(origin + "/fehldruck/index.html", wait_until="domcontentloaded")
        r.menu()
        r.click("#archiveButton")
        r.click("#benchOpen")
        r.visible("#benchCanvas")
        r.wait("document.querySelector('#benchAngle').textContent.includes('100 %')")
        # Die angebotenen Mündungen und Kit-Sperren jeder Serienwaffe gegen
        # die tatsächlichen Einträge im Auswahlmenü prüfen.
        muendungen = p.evaluate('''async()=>{
          const {alle142}=await import('./tests/arsenal142-liste.mjs')
          const {groups,config}=await import('./ausruestung.js')
          return Object.fromEntries(alle142.map(id=>{
            const r=groups({id,...config({id})}).find(r=>r.key==='muzzle')
            return [id,r?.options.map(o=>[o.value,!!o.disabled])??[]]
          }))
        }''')
        r.shot("Werkstatt")
        before = p.locator("#benchAngle").text_content()
        # Im Querformat kann die Mitte der Leinwand unter dem sichtbaren
        # Ausschnitt liegen. Vor der Drehgeste dorthin scrollen.
        p.locator("#benchCanvas").evaluate("c=>c.scrollIntoView({block:'center',behavior:'instant'})")
        x, y = r.center("#benchCanvas")
        assert p.evaluate("([x,y])=>document.elementFromPoint(x,y)===benchCanvas", [x,y]), (x,y)
        if mobile:
            r.fingers("Start", (x, y))
            r.fingers("Move", (x + 81, y + 21))
            r.fingers("End")
        else:
            p.mouse.move(x, y)
            p.mouse.down()
            p.mouse.move(x + 81, y + 21, steps=5)
            p.mouse.up()
        r.wait(f"document.querySelector('#benchAngle').textContent!=={before!r}")
        r.click("#benchHome")
        r.wait(f"document.querySelector('#benchAngle').textContent==={before!r}")
        ids = p.locator("#benchGun option").evaluate_all("opts=>opts.map(o=>o.value)")
        werkzeuge = ["flare", "rivet", "shield", "flamer", "fern"]
        assert set(werkzeuge + ["mp5", "uzi", "sg550", "akm", "gl", "rocket", "m82", "taser", "eagle", "sechser", "rotation", "quad", "gatling"]).issubset(ids)
        assert sorted(ids) == sorted(muendungen) and "dual" not in ids
        def teil(name):
            return p.locator(f'#benchParts select[data-part="{name}"]')

        def modell(name):
            p.select_option("#benchGun", name)
            if name == "shield":
                r.click('#benchViews [data-view="pistol"]')

        daempfbar = set()
        for name in ids:
            modell(name)
            r.wait(f"document.querySelector('#benchCanvas').dataset.model==='{name}'")
            p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
            assert p.locator("#benchStats dd").count() >= 3
            assert teil("daempfer").count() == 0
            assert not teil("silencer").count()
            werte = teil("muzzle").locator("option").evaluate_all("os=>os.map(o=>[o.value,o.disabled])")
            assert werte == muendungen[name], (name, werte)
            if any(wert == "suppressor" for wert, _ in werte):
                daempfbar.add(name)
            if name in ("vss", "vp9"):
                assert not teil("muzzle").count() and "Schalldämpfer integriert" in p.locator("#benchAction").text_content()
            if name in ("rivet", "shield"):
                r.shot("Modell-" + name)
            r.check()
        # Dämpferwechsel, zwei unabhängige Stützpunkte und die Sperre
        # für den Tankwechsel in beiden Auswahlrichtungen.
        neu = ["double", "lever", "m60", "mg42", "shield"]
        assert len(daempfbar) == 100 and set(neu + ["mag58", "benelli", "vz61"]).issubset(daempfbar)
        for name in neu + ["revolver"]:
            modell(name)
            teil("muzzle").select_option("suppressor")
            assert teil("muzzle").input_value() == "suppressor" and teil("daempfer").count() == 0
        p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        r.shot("Model29-mit-Daempfer")
        teil("muzzle").select_option("standard")
        assert teil("muzzle").input_value() == "standard"
        p.select_option("#benchGun", "rifle")
        teil("schaft").select_option("precision")
        teil("support").select_option("bipod")
        assert teil("schaft").input_value() == "precision"
        p.select_option("#benchGun", "carbine")
        teil("support").select_option("flamme")
        assert teil("magazine").locator('option[value="drum"]').evaluate("o=>o.disabled && o.matches(':disabled')")
        assert "Tankwechsel" in p.locator("#benchParts .teilSperre").text_content()
        p.locator("#benchParts .teilSperre").scroll_into_view_if_needed()
        p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        r.shot("Tank-Sperre")
        teil("support").select_option("none")
        teil("magazine").select_option("drum")
        assert teil("support").locator('option[value="flamme"]').evaluate("o=>o.disabled && o.matches(':disabled')")
        p.select_option("#benchGun", "mp7")
        teil("geklappt").select_option("true")
        teil("support").select_option("fold")
        teil("akimbo").select_option("true")
        teil("akimbo").select_option("false")
        assert teil("geklappt").input_value() == "true" and teil("support").input_value() == "fold"
        teil("schaft").select_option("none")
        assert teil("geklappt").count() == 0
        storage = "JSON.parse(localStorage.getItem('nassfutter.fehldruck.werkstatt.v1'))"
        assert p.evaluate(storage)["version"] == 8
        profile = {
            "sg553": {"optic": "variable", "support": "bridge", "vorderschaft": "sport",
                      "barrel": "sleeve", "muzzle": "linear"},
            "w1897": {"vorderschaft": "holz"},
        }
        for name, auswahl in profile.items():
            modell(name)
            for feld, wert in auswahl.items():
                teil(feld).select_option(wert)
            p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
            r.shot("Umbau-" + name)
        p.select_option("#benchGun", "pistol")
        p.select_option("#benchGrip", "rush")
        p.select_option("#benchLoad", "soft")
        modell("shield")
        p.select_option("#benchGrip", "weight")
        p.select_option("#benchLoad", "hard")
        assert p.locator("#benchSaved").text_content() == "Gespeichert"
        if mobile:
            p.set_viewport_size({"width": 390, "height": 844})
            p.locator("#benchGun").scroll_into_view_if_needed()
            p.evaluate("document.getElementById('bench').scrollTop=0")
            assert p.evaluate("bench.scrollWidth<=bench.clientWidth")
            if shots:
                p.screenshot(path=shots / "Werkstatt-Hochformat.png")
            r.click("#benchClose")
            p.set_viewport_size(r.viewport())
        else:
            p.keyboard.press("Escape")
        r.visible("#archive")
        r.click("#benchOpen")
        p.select_option("#benchGun", "pistol")
        assert p.locator("#benchGrip").input_value() == "rush"
        assert p.locator("#benchLoad").input_value() == "soft"
        r.click("#benchReset")
        modell("shield")
        assert p.locator("#benchGrip").input_value() == "weight"
        assert p.locator("#benchLoad").input_value() == "hard"
        p.select_option("#benchGun", "rifle")
        assert teil("schaft").input_value() == "precision" and teil("support").input_value() == "bipod"
        p.select_option("#benchGun", "revolver")
        assert teil("daempfer").count() == 0 and teil("muzzle").input_value() == "standard"
        for name in neu:
            modell(name)
            assert teil("muzzle").input_value() == "suppressor"
        profil = p.evaluate(storage)
        assert profil["version"] == 9
        for name, auswahl in profile.items():
            modell(name)
            for feld, wert in auswahl.items():
                assert profil["mods"][name]["config"][feld] == teil(feld).input_value() == wert
            r.click("#benchReset")
            assert teil("vorderschaft").input_value() == "standard"
            if name == "sg553":
                assert teil("optic").input_value() == "iron" and teil("support").input_value() == "none"
                assert teil("barrel").input_value() == teil("muzzle").input_value() == "standard"
        assert all(not {"daempfer", "silencer"}.intersection(q.get("config", {})) for q in profil["mods"].values())
        r.click("#benchClose")
        r.click("#archiveClose")
        r.click("#practice")
        r.enter()
        for name, label, key in zip(werkzeuge, ("Signalpistole", "Schweres Nagelgewehr", "Ballistikschild", "Flammenwerfer", "Accuracy International AWM"),
                                    ("Shift+Digit8", "Digit9", "Digit0", "Shift+Digit9", "Shift+Digit5")):
            if mobile:
                r.fingers("Start", r.center('[data-key="swap"]'))
                r.visible("#weaponWheel")
                r.fingers("End")
                seiten = int(p.locator('#waffengruppen small').text_content().split('/')[-1])
                for _ in range(seiten):
                    if p.locator(f'#sectors [data-weapon="{name}"]').count():
                        break
                    r.click('[data-page="1"]')
                else:
                    raise AssertionError(f"{name} fehlt im Waffenrad auf {seiten} Seiten")
                r.fingers("Start", r.center(f'#sectors [data-weapon="{name}"] text:first-of-type'))
                if name == "shield":
                    r.shot("Waffenrad")
                r.fingers("End")
            else:
                p.keyboard.press(key)
            r.wait(f"document.querySelector('#ammo small').textContent.includes('{label}')")
            r.frames(3)
            r.check()
        print("Werkstatt mit", len(ids), "Grundmodellen, Einzelprofilen und neuer Direktwahl geprüft", r.viewport(), flush=True)
    except Exception:
        print("Fehler", r.errors, p.evaluate("window.touchTrail.slice(-12)"), p.locator("body").inner_text()[:300], flush=True)
        r.shot("Fehler-Werkstatt")
        raise
    finally:
        r.context.close()


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--gpu", action="store_true")
    args.add_argument("--shots", type=Path)
    options = args.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(GAME.parent))) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("google-chrome") or which("chromium"), headless=True,
            args=["--enable-gpu", "--use-angle=d3d11"] if options.gpu else ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        try:
            for mobile in [False, True]:
                workshop(browser, f"http://127.0.0.1:{host.server_port}", mobile, options.shots)
        finally:
            browser.close()
            host.shutdown()


if __name__ == "__main__":
    main()
