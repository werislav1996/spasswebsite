"""Live-Eingaben auf beiden Sitzen. Chrome emuliert zwei Finger und ein Standardpad."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from subprocess import check_output
from threading import Thread
import json
import runpy
from playwright.sync_api import sync_playwright
from browser import GAME
from bedienung7 import PAD

Sitz = runpy.run_path(str(Path(__file__).with_name("swiss-fahrt-bedienung.py")))["Sitz"]
parser = ArgumentParser()
parser.add_argument("--shots", type=Path, required=True)
parser.add_argument("--erneut", action="store_true", help="Zuvor erspielten Sitzstand im Ausgabeordner benutzen")
args = parser.parse_args()
out = args.shots
out.mkdir(exist_ok=True, parents=True)
# Die Werkstatt wird im richtigen Kapitel durchlaufen. Vom ersten sicheren
# Sitz im Hof aus läuft in Chrome die normale Bildschleife mit allen Gegnern.
code = """
import {spielen} from './tests/swiss-weg.mjs'
import {newGame} from './mission.js'
const s=newGame(false,'swiss03'),start=newGame(false,'swiss03'),da=Symbol()
s.difficulty=start.difficulty='normal'
try{
 spielen(s,1,()=>{},{vorTakt(q){
  if(q.sw.seat==='car2'&&q.sw.ride.flotte[1].state==='fahrt')throw da
 }})
 throw Error('Werkhof nicht erreicht')
}catch(e){if(e!==da)throw e}
console.log(JSON.stringify([start,s]))
"""
wiederholung = out / "sitze.json"
if not args.erneut or not wiederholung.exists():
    wiederholung.write_bytes(check_output(["node", "--input-type=module", "-e", code], cwd=GAME))
staende = json.loads(wiederholung.read_text("utf8"))


def pruefen(browser, art, url):
    mobil = art == "touch"
    w, h = (740, 360) if mobil else (1366, 768)
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobil, is_mobile=mobil)
    if art == "pad":
        page.add_init_script(PAD)
    fehler = []
    page.on("pageerror", lambda e: fehler.append(str(e)))
    page.on("response", lambda r: fehler.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    page.wait_for_selector("#swissman:visible, #fail:visible", timeout=90000)
    assert page.locator("#swissman").is_visible(), fehler
    page.set_default_timeout(12000)
    cdp = page.context.new_cdp_session(page)

    def finger(art, *punkte):
        cdp.send("Input.dispatchTouchEvent", dict(type="touch"+art, touchPoints=[
            dict(x=x, y=y, id=j+1) for j, (x, y) in enumerate(punkte)]))

    def taste(key):
        b = page.locator('#touch button[data-key="'+key+'"]')
        assert b.is_visible(), (art, key)
        box = b.bounding_box()
        return box["x"]+box["width"]/2, box["y"]+box["height"]/2

    def pad(*buttons, axes=(0, 0, 0, 0), frames=4):
        page.evaluate("args=>samplePad(args)", dict(axes=axes, buttons=buttons, frames=frames))

    def warte(test):
        try:
            page.wait_for_function("()=>{const v=sitzstand();return "+test+"}")
        except Exception:
            print(art, key, test, page.evaluate("sitzstand()"), fehler, flush=True)
            raise

    def foto(label):
        page.screenshot(path=out/f"{key}-{art}-{label}.jpg", quality=91)

    for key, stand in zip(["car1", "car2"], staende):
        page.evaluate("fahrzeugStart", [3, key, stand])
        warte("v.state==='fahrt'&&v.t>"+str(stand["t"]+.24))
        if art == "pad":
            pad()
        start = page.evaluate("sitzstand()")
        if mobil:
            for k in ["fire", "alt", "jump", "aim", "use"]:
                x, y = taste(k)
                assert 0 < x < w and 0 < y < h
            for k in ["swap", "grenade", "umbau", "reload"]:
                assert not page.locator('#touch button[data-key="'+k+'"]').is_visible()
            page.touchscreen.tap(*taste("aim"))
            x, y = taste("fire")
            finger("Start", (90, 252))
            finger("Start", (90, 252), (x, y))
            finger("Move", (100, 210), (x-36, y-15))
        elif art == "pad":
            pad(6, 7, axes=(.38, -.95, -.5, -.22), frames=18)
        else:
            page.mouse.move(510, 283)
            page.mouse.down(button="right")
            page.mouse.down()
            page.keyboard.down("w")
            page.keyboard.down("d")
            page.mouse.move(556, 253, steps=5)
        warte("v.schuss>"+str(start["schuss"])+"&&v.speed>.2&&v.zoom")
        warte("Math.abs(v.yaw-"+str(start["yaw"])+")>.005")
        lauf = page.evaluate("sitzstand()")
        assert lauf["slot"] == start["slot"] and not lauf["ammo"]
        foto("feuer")
        if mobil:
            finger("Cancel")
        elif art == "pad":
            pad()
        else:
            page.keyboard.up("d")
            page.keyboard.up("w")
            page.mouse.up()
            page.mouse.up(button="right")
        warte("!v.zoom")
        nach = page.evaluate("sitzstand()")
        warte("v.t>"+str(nach["t"]+.37))
        ende = page.evaluate("sitzstand()")
        assert ende["schuss"] == nach["schuss"] and ende["speed"] <= nach["speed"]+.08
        if mobil:
            page.touchscreen.tap(*taste("jump"))
        elif art == "pad":
            pad(4)
            pad()
        else:
            page.keyboard.press("Space")
        warte("v.speed===0")
        for blick in [True, False]:
            if mobil:
                page.touchscreen.tap(*taste("alt"))
            elif art == "pad":
                pad(5)
                pad()
            else:
                page.keyboard.press("b")
            warte("v.blick==="+json.dumps(blick))
            if blick:
                foto("rueck")
        if mobil:
            finger("Start", (90, 252))
            finger("Start", (90, 252), taste("fire"))
            finger("Move", (88, 205), taste("fire"))
        elif art == "pad":
            pad(7, axes=(0, -.9, 0, 0))
        else:
            page.keyboard.down("w")
            page.mouse.down()
        warte("v.speed>.12")
        if key == "car1":
            page.keyboard.press("Escape")
        else:
            page.evaluate("window.dispatchEvent(new Event('blur'))")
        warte("v.mode==='paused'")
        pause = page.evaluate("sitzstand()")
        page.wait_for_timeout(160)
        assert pause == page.evaluate("sitzstand()")
        if mobil:
            finger("End")
        page.keyboard.press("Escape")
        warte("v.mode==='play'&&v.t>"+str(pause["t"]+.32))
        weiter = page.evaluate("sitzstand()")
        assert weiter["schuss"] == pause["schuss"] and weiter["speed"] <= pause["speed"]+.08
        if art == "pad":
            pad()
        if art == "maus":
            page.mouse.up()
            page.keyboard.up("w")
        print(key, art, "OK", round(lauf["speed"], 2), "m/s", lauf["schuss"]-start["schuss"], "Schüsse", flush=True)
        assert not fehler, fehler
    page.close()


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Sitz, directory=GAME.parent)) as web, sync_playwright() as pw:
    Thread(target=web.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu", "--use-angle=d3d11"])
    for art in ["touch", "pad", "maus"]:
        pruefen(browser, art, f"http://127.0.0.1:{web.server_port}/fehldruck/")
    browser.close()
    web.shutdown()
