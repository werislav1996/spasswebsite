"""python tests/tedris-jobs.browser.py · Playwright und Chrome, ohne Testcode im Spiel."""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from time import time

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ROUTES = json.loads((ROOT / "tests/tedris-routes.json").read_text(encoding="utf-8"))
SHOTS = os.getenv("TEDRIS_SHOTS")


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if not self.path.startswith("/spasswebsite/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/spasswebsite")
        return super().do_GET()

    def log_message(self, *args):
        pass


class Game:
    def __init__(self, browser, url, width, height, reduced=False):
        self.width = width
        self.mobile = width < 1000
        self.errors = []
        self.page = p = browser.new_page(
            viewport=dict(width=width, height=height), has_touch=self.mobile, is_mobile=self.mobile,
            reduced_motion="reduce" if reduced else "no-preference")
        p.set_default_timeout(14000)
        p.on("pageerror", lambda e: self.errors.append(str(e)))
        p.on("requestfailed", lambda r: self.errors.append((r.url[:100], r.failure)))
        self.cdp = p.context.new_cdp_session(p)
        p.goto(url)
        p.wait_for_selector('button[aria-label="Auftragsmodus"]')
        assert p.evaluate("reduced") == reduced

    def button(self, label):
        loc = self.page.get_by_role("button", name=label, exact=True)
        if self.mobile:
            loc.tap()
        else:
            loc.click()

    def point(self, dx=0, dy=0, finger=1):
        x, y, step = self.page.evaluate("""() => {
          const box=canvas.getBoundingClientRect(), s=box.width/VW;
          return [box.left+(bx+5*size)*s,box.top+(by+5*size)*s,size*s];
        }""")
        return dict(x=x+dx*step, y=y+dy*step, id=finger)

    def touch(self, phase, *points):
        self.cdp.send("Input.dispatchTouchEvent", dict(type="touch"+phase, touchPoints=points))

    def swipe(self, dx=0, dy=0):
        self.touch("Start", self.point())
        if dx or dy:
            self.touch("Move", self.point(dx, dy))
        self.touch("End")

    def command(self, label, key, n=1):
        # PC mit Tasten, hochkant mit Daumentasten, quer mit Gesten und Reserve.
        if self.width == 844 and key in ("ArrowLeft", "ArrowRight", "Space", "ArrowUp"):
            if key == "ArrowUp":
                for _ in range(n):
                    self.swipe()
            elif key == "Space":
                self.swipe(dy=3)
            else:
                self.swipe(dx=-n if key == "ArrowLeft" else n)
        else:
            for _ in range(n):
                if self.mobile:
                    self.button(label)
                    if self.width == 390:
                        # Auch bei normalem Spieltempo tickt die Schwerkraft weiter.
                        self.page.wait_for_timeout(210)
                else:
                    self.page.keyboard.press(key)

    def drop(self):
        self.command("Sofort ablegen", "Space")
        self.page.wait_for_function("!clear")

    def shot(self, tag):
        if SHOTS:
            self.page.screenshot(path=Path(SHOTS) / f"{self.width}-{tag}.png")

    def close(self):
        assert not self.errors, self.errors
        self.page.close()


def jobs(game):
    p = game.page
    if game.width == 390:
        game.button("Klangeffekte")
        game.button("Musik")
    game.button("Auftragsmodus")
    for index, route in enumerate(ROUTES):
        if index:
            game.button("Nächster Auftrag")
        p.wait_for_function("!uiDirty")
        if index in (1, 7):
            p.reload()
            p.wait_for_selector('button[aria-label="Nächster Auftrag"]')
        assert p.evaluate("[mode,jobIndex,jobs.length]") == [2, index, 8]
        if index in (4, 7):
            game.shot(f"auftrag-{index+1}")
        if not game.mobile:
            game.button("Spielen")
            for _ in range(4):
                game.drop()
            p.wait_for_function("state==='end'")
            assert p.evaluate("finishText==='Steine verbraucht!' && !record && !best()")
            game.button("Neue Runde")
            assert p.evaluate("remaining===4 && points===0 && hold===null && swapOK && !clear")
            game.button("Pause")
            game.button("Hauptmenü")

        game.button("Spielen")
        p.wait_for_function("document.getElementById('live').textContent==='Runde läuft'")
        if game.width == 390:
            assert p.evaluate("!fx && !music && !track && !effectVoices.size")
        else:
            p.wait_for_function("fx && music && !!track && ac.state==='running'")
        if index == 7:
            game.shot("schacht")
        for step in route:
            if step == "H":
                game.command("Ted tauschen", "c")
                assert p.evaluate("!swapOK")
                continue
            rotation, x = step
            if rotation == 3 and game.width != 844:
                game.command("Links drehen", "z")
            elif rotation:
                game.command("Rechts drehen", "ArrowUp", rotation)
            delta = x - p.evaluate("active.x")
            if delta:
                game.command("Links" if delta < 0 else "Rechts",
                             "ArrowLeft" if delta < 0 else "ArrowRight", abs(delta))
            assert p.evaluate("[active.r,active.x]") == [rotation, x], (index, step)
            game.drop()
        p.wait_for_function("document.getElementById('live').textContent.includes('Auftrag erfüllt')")
        assert p.evaluate("fulfilled && !targets() && best()===points && points>0")
        game.button("Hauptmenü")

    p.reload()
    p.wait_for_selector('button[aria-label="Nächster Auftrag"]')
    assert p.evaluate("jobIndex===7 && mode===2 && high===best()")
    assert p.evaluate("jobs.every((_,i)=>Number(localStorage.getItem('tedris.high2.'+i))>0)")
    game.button("Nächster Auftrag")
    assert p.evaluate("jobIndex===0 && localStorage.getItem('tedris.job')==='0'")


def mouse_and_keyboard(game):
    p = game.page
    game.button("Spielen")
    start = game.point()

    def release_at(end):
        for event, pt in (("mousePressed", start), ("mouseReleased", end)):
            game.cdp.send("Input.dispatchMouseEvent", dict(type=event, button="left", clickCount=1,
                                                          x=pt["x"], y=pt["y"]))

    # Die Maus liefert die horizontale Strecke erst beim Loslassen.
    release_at(game.point(2))
    assert p.evaluate("[active.x,active.r]") == [6, 0]
    # Auch der Abwurf kommt ohne Move an. Rechts sind zwölf Reihen frei.
    release_at(game.point(dy=4))
    assert p.evaluate("[remaining,points,active.r]") == [3, 24, 0]
    p.mouse.move(start["x"], start["y"])
    # Bei verlorener Capture darf das spätere Loslassen kein Tipp sein.
    p.evaluate("""canvas.addEventListener('pointerdown', e=>window.contact=e.pointerId, {once:true})""")
    p.mouse.down()
    p.mouse.move(start["x"]+1, start["y"])
    p.evaluate("canvas.releasePointerCapture(window.contact)")
    p.mouse.up()
    assert p.evaluate("active.r===0")
    p.mouse.down()
    p.keyboard.down("ArrowLeft")
    p.wait_for_function("active.x<=2")
    p.keyboard.press("h")
    p.wait_for_function("help && state==='pause' && !track")
    frozen = p.evaluate("[gameTime,active]")
    p.keyboard.up("ArrowLeft")
    p.wait_for_timeout(210)
    assert p.evaluate("[gameTime,active]") == frozen
    p.keyboard.press("Escape")
    p.mouse.up()
    assert p.evaluate("state==='play' && active.r===0"), p.evaluate("[state,active,help]")
    game.button("Anleitung")
    game.button("Zurück")
    game.button("Pause")
    game.button("Hauptmenü")

    for mode, label in enumerate(("3 Minuten", "Endlos")):
        game.button(label)
        game.button("Spielen")
        assert p.evaluate("[mode,targets(),swapOK]") == [mode, 0, True]
        p.keyboard.press("Space")
        assert p.evaluate("points>0 && grid.flat().filter(Boolean).length===4")
        p.keyboard.press("Escape")
        game.button("Hauptmenü")


def interruptions(game):
    p = game.page
    game.button("Spielen")
    field = game.point()
    game.touch("Start", field)
    game.touch("Move", game.point(dy=2))
    p.wait_for_timeout(515)
    game.touch("Move", game.point(dy=4))
    game.touch("End")
    assert p.evaluate("[remaining,points,active.r]") == [4, 4, 0]
    game.swipe(dy=4)
    assert p.evaluate("[remaining,points]") == [3, 16]  # 4 manuell + 6 × 2 bis Reihe 10
    game.button("Pause")
    game.button("Hauptmenü")
    game.button("Spielen")
    game.swipe()
    assert p.evaluate("active.r===1")
    # Der zweite Finger tauscht O gegen O. Der erste darf das neue O nicht drehen.
    hold = p.get_by_role("button", name="Ted tauschen").bounding_box()
    second = dict(x=hold["x"]+hold["width"]/2, y=hold["y"]+hold["height"]/2, id=2)
    game.touch("Start", field)
    game.touch("Start", field, second)
    game.touch("End")
    assert p.evaluate("[hold,active.id,active.x,active.r,swapOK]") == [1, 1, 4, 0, False]

    game.touch("Start", field)
    game.touch("Move", game.point(-6))
    game.touch("Cancel")
    assert p.evaluate("[active.x,active.r,remaining]") == [0, 0, 4]
    game.swipe(-1)
    assert p.evaluate("[active.x,active.r]") == [0, 0]
    game.swipe(4)
    game.touch("Start", field)
    p.keyboard.down("ArrowDown")
    p.wait_for_function("!below(active)")
    p.keyboard.up("ArrowDown")
    p.wait_for_function("remaining===3")
    game.touch("End")
    assert p.evaluate("[active.id,active.x,active.r]") == [0, 3, 0]

    game.touch("Start", field)
    p.set_viewport_size(dict(width=844, height=390))
    p.wait_for_function("!portrait && !uiDirty")
    game.touch("End")
    assert p.evaluate("[active.x,active.r,remaining]") == [3, 0, 3]
    game.swipe(-2)
    assert p.evaluate("[active.x,active.r]") == [1, 0]


def swipe_scores(game):
    # Nur dieser isolierte Versuch läuft ohne automatische Schwerkraft.
    p = game.page
    p.add_init_script("window.requestAnimationFrame=()=>0")
    p.reload()
    p.wait_for_function("ready", polling=25)
    p.evaluate("""() => {
        window.samples=[];
        for(const type of ['pointerdown','pointermove','pointerup'])
            canvas.addEventListener(type,e=>samples.push([e.timeStamp,e.isTrusted]));
    }""")
    start, end = game.point(dy=-3), game.point(dy=1)
    for ms in (240, 600):
        for n in (0, 1, 4, 8, 24, 60):
            p.evaluate("mode=1; start(); spawn(1); queue[0]=2; fish=null; render(0); samples=[]")
            t0 = time()

            def send(event, fraction):
                game.cdp.send("Input.dispatchMouseEvent", dict(
                    type=event, button="left", buttons=int(event != "mouseReleased"), clickCount=1,
                    timestamp=t0+fraction*ms/1000, x=start["x"],
                    y=start["y"]+fraction*(end["y"]-start["y"])))

            send("mousePressed", 0)
            for i in range(1, n+1):
                send("mouseMoved", i/n)
            send("mouseReleased", 1)
            count, dt, trusted = p.evaluate(
                "[samples.length-2,samples.at(-1)[0]-samples[0][0],samples.every(s=>s[1])]")
            assert trusted and count == n and abs(dt-ms) < 1, (n, ms, count, dt)
            actual = p.evaluate("""[points,active.id,active.r,active.x,active.y,
                                     grid.flat().flatMap((cell,i)=>cell?[i]:[])]""")
            expected = [26, 2, 0, 3, 0, [134, 135, 144, 145]] if ms == 240 else [4, 1, 0, 4, 4, []]
            assert actual == expected, (ms, n, actual)


with ThreadingHTTPServer(("127.0.0.1", 0), Site) as server, sync_playwright() as api:
    Thread(target=server.serve_forever, daemon=True).start()
    static = f"http://127.0.0.1:{server.server_port}/spasswebsite/tedris.html"
    local = (ROOT / "tedris.html").as_uri()
    browser = api.chromium.launch(channel="chrome")
    print("Chrome", browser.version, flush=True)
    try:
        for w, h, url in ((1366, 768, static), (390, 844, local), (844, 390, static)):
            game = Game(browser, url, w, h, reduced=w == 390)
            jobs(game)
            if not game.mobile:
                mouse_and_keyboard(game)
            elif w == 390:
                interruptions(game)
                game.page.set_viewport_size(dict(width=w, height=h))
            swipe_scores(game)
            game.close()
            print(w, h, url.split(":")[0], "8 Aufträge, Wische 26/4 Punkte ok", flush=True)
    finally:
        browser.close()
        server.shutdown()
