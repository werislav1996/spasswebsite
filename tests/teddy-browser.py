"""python -X utf8 tests/teddy-browser.py · Playwright mit lokalem Chrome.

Die Zeit wird im isolierten Tab gesteuert. Der Pilot sendet synthetische
Eingaben und verwendet die Blickfunktionen der Spiele. Menüs und Einzelaktionen
laufen über Playwright. Depot rendert jeden Schritt, Terminal an Kapitelgrenzen.
"""
from pathlib import Path
from urllib.parse import urlparse
import mimetypes

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://teddy.test/spasswebsite/"
DEPOT = """
window.driver = {
  get game(){return game;},
  frame:()=>loop(lastTime*1000+40),
  face(a){
    const p=game.s.player, k=sensitivity*(touchDevice?.004:.0023)*(1-.28*focusMix);
    changeLook((a-p.a)/k,p.pitch/(k*.7));
  }
};
"""
TERMINAL = """
window.driver = {
  get player(){return player;}, get stage(){return stage;}, get mode(){return mode;},
  get search(){return search;}, captain, step, walkable, task:currentTask,
  frame:()=>draw(last+40),
  face(a,pitch){
    const k=(mobile?.0046:.00245)*(aim?.6:1);
    look((a-player.yaw)/k,(player.pitch-pitch)/k);
  },
  state:()=>({stage,mode,clock,quality,calm,search,checkpoint:checkpoint?.stage,
    hp:player.hp,stats,weapon:player.weapon,ammo:player.ammo,reload:player.reload,
    carrying:stage===8&&!caseMesh.visible&&bagView.visible,task:currentTask()[0]})
};
"""


def serve(route, *, extra=""):
    # Nur in dieser HTTP-Antwort die Spieluhr anhalten und den Piloten einhängen.
    url = route.request.url
    if not url.startswith(BASE):
        return route.abort()
    name = urlparse(url[len(BASE):]).path
    file = (ROOT / name).resolve()
    if not file.is_relative_to(ROOT) or not file.is_file():
        return route.fulfill(status=404, body="")
    if name in ("callofteddy.html", "assets/callofteddy/terminal.js"):
        source = file.read_text(encoding="utf8")
        marker, callback, probe = (
            ("window.TeddyGame={", "loop", DEPOT) if name == "callofteddy.html" else
            ("reset();checkpoint=readChapter();", "draw", TERMINAL)
        )
        assert source.count(marker) == 1 and f"requestAnimationFrame({callback});" in source
        source = source.replace(f"requestAnimationFrame({callback});", "")
        data = source.replace(marker, probe + extra + marker).encode()
    else:
        data = file.read_bytes()
    route.fulfill(body=data, content_type=mimetypes.guess_type(name)[0] or "application/octet-stream")


def terminal_fingers(page):
    # Chrome vergibt die Pointer-IDs. Nur der gezielte Abbruch eines einzelnen
    # Fingers wird als Event gesendet, CDP kann nur alle Kontakte abbrechen.
    session = page.context.new_cdp_session(page)
    page.evaluate("""window.ids={}; addEventListener("pointerdown", e=>{
        (ids[e.target.id]??=[]).push(e.pointerId);
    },true)""")

    def point(selector, index, offset=0):
        rect = page.locator(selector).bounding_box()
        return dict(id=index, x=rect["x"] + rect["width"] / 2 + offset, y=rect["y"] + rect["height"] / 2)

    def touches(*points):
        session.send("Input.dispatchTouchEvent", dict(type="touchStart" if points else "touchCancel",
                                                       touchPoints=list(points)))

    first = point("#fire", 1, -10)
    touches(first)
    touches()
    page.evaluate("driver.step(.02)")
    assert page.evaluate("driver.state().stats.shots===0")
    touches(first, point("#fire", 2, 10), point("#look", 3))
    page.evaluate("""() => {
        for (const id of [ids.look[0],ids.fire.at(-1)]) {
            for (const type of ["pointercancel","lostpointercapture"])
                window.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:"touch"}));
        }
        driver.step(.02);
    }""")
    assert page.locator("#fire.pressed").count() == 1
    touches()
    assert page.locator("#fire.pressed").count() == 0
    session.detach()


def mission(browser, touch):
    size = dict(width=844, height=390) if touch else dict(width=1366, height=768)
    context = browser.new_context(viewport=size, has_touch=touch, is_mobile=touch,
                                  reduced_motion="reduce" if touch else "no-preference")
    context.add_init_script(path=Path(__file__).with_suffix(".js"))
    context.route("**/*", serve)
    errors = []
    context.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)

    def ready(page):
        page.wait_for_function("""window.TeddyGame?.getState().ready ||
            document.querySelector('#startBtn')?.textContent.includes('nicht geladen')""")
        assert page.evaluate("TeddyGame.getState().ready"), errors

    def open_depot(catalogue=False):
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e) + str(e.stack)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        if catalogue:
            page.goto(BASE + "index.html?suche=Diana#spiele")
            click(page, ".projects [data-game=teddy][data-series=teddy] a.project")
            page.wait_for_url(BASE + "callofteddy.html")
        else:
            page.goto(BASE + "callofteddy.html")
        ready(page)
        return page

    def click(page, selector):
        target = page.locator(selector)
        if touch:
            target.tap()
        else:
            target.click()

    def action(selector, key):
        if touch:
            click(p, selector)
        else:
            p.keyboard.press(key)

    def frames(count=1):
        p.evaluate("n=>{for(let i=0;i<n;i++)driver.frame()}", count)

    try:
        p = open_depot(catalogue=True)
        js = p.evaluate
        print("Touch" if touch else "Desktop", size, flush=True)
        click(p, "#helpBtn")
        assert p.locator("#helpOverlay").is_visible()
        click(p, "#closeHelpBtn")
        p.select_option("#graphicsMenu", "low")
        click(p, "#menuSoundBtn")
        click(p, "#startBtn")
        action("#aimBtn", "c")
        frames(2)
        assert p.locator("#aimBtn").get_attribute("aria-pressed") == "true"
        action("#aimBtn", "c")
        click(p, "#fireBtn" if touch else "#gameCanvas")
        frames()
        assert js("TeddyGame.getState().shots") == 1
        action("#reloadBtn", "r")
        frames(4)
        click(p, "#pauseBtn")
        paused = js("TeddyGame.getState()")
        assert paused["reloading"] and paused["screen"] == "paused"
        frames(5)
        assert js("TeddyGame.getState()") == paused
        click(p, "#resumeBtn")
        frames(56)
        assert js("TeddyGame.getState().ammo===30 && TeddyGame.getState().shots===1")
        for expected in [1, 0]:
            action("#switchBtn", "q")
            frames()
            assert js("TeddyGame.getState().weaponIndex") == expected
        click(p, "#pauseBtn")
        click(p, "#restartBtn")
        start = js("pilot.collect()")
        assert start["phases"] == ["entry", "counterattack", "escape"], start
        assert start["carryingCase"] and start["kills"] == 10, start
        assert js("TeddyModel.validCase(JSON.parse(localStorage['callofteddy.case.v1']))")
        # Der zweite Tab liest exakt den eben erzeugten Spielstand vom selben Ursprung.
        saved = open_depot()
        click(saved, "#continueCase")
        restored = saved.evaluate("TeddyGame.getState()")
        for field in ["time", "shots", "hits", "difficulty", "weaponIndex", "ammo", "reserve", "carryingCase"]:
            assert restored[field] == start[field], (field, restored, start)
        for tab, route in [(saved, int(not touch)), (p, int(touch))]:
            result = tab.evaluate("route=>pilot.escape(route)", route)
            assert result["screen"] == "result" and result["hp"] > 0, result
            assert tab.locator("#report .pending").count() == 0
            assert tab.evaluate("JSON.parse(localStorage.getItem('callofteddy.case.v1')) === null")
            print("Depot", "Fortsetzung" if tab == saved else "direkt", route,
                  result["shots"], result["hits"], result["hp"], round(result["time"], 2), flush=True)
            if tab == saved:
                saved.close()
                p.bring_to_front()
                if js("TeddyGame.getState().screen === 'paused'"):
                    click(p, "#resumeBtn")
        click(p, "#resultMenuBtn")
        click(p, "#terminalLink")
        p.wait_for_url(BASE + "terminal-ted.html*")
        p.select_option("#quality", "0")
        click(p, "#audio")
        click(p, "#go")
        frames()
        action("#aim", "c")
        assert p.locator("#aim").get_attribute("aria-pressed") == "true"
        action("#aim", "c")
        if touch:
            terminal_fingers(p)
        else:
            click(p, "#look")
        frames()
        assert js("driver.state().stats.shots") == 1
        action("#load", "r")
        frames()
        click(p, "#pause")
        paused = js("driver.state()")
        assert paused["mode"] == "pause" and paused["reload"] > 0
        frames(2)
        assert js("driver.state()") == paused
        click(p, "#go")
        js("for(let i=0;i<125;i++)driver.step(.02)")
        assert js("driver.state().ammo===30 && driver.state().stats.shots===1")
        action("#switch", "q")
        action("#switch", "q")
        js("for(let i=0;i<25;i++)driver.step(.02)")
        assert js("driver.state().weapon===1 && driver.state().ammo===12")
        click(p, "#pause")
        click(p, "#restart")
        for stage in [1, 2, 5, 6, 7, 8]:
            state = js("n=>pilot.terminal(n)", stage)
            assert state["mode"] == "play" and state["stage"] == stage, state
            assert state["quality"] == 0 and state["calm"] == touch
            if stage != 7:
                assert state["checkpoint"] == stage
            print("Terminal", stage, state["task"], state["hp"], flush=True)
        assert state["carrying"] and state["stats"]["hits"] >= 8
        before = state['pickup']
        assert before and before['reload'] > 0 and not state['reload'], state
        assert before['ammo'] == state['ammo'] < 30 and before['weapon'] == state['weapon']
        for key in ['Space', 'c', 'q', 'r']:
            p.keyboard.press(key)
        frames(3)
        locked = js('driver.state()')
        assert p.locator('#aim').get_attribute('aria-pressed') == 'false'
        for field in ['weapon', 'ammo', 'reload', 'stats', 'carrying']:
            assert locked[field] == state[field], (field, locked, state)
        print('Aufnahme beim Laden', before, 'Restmunition', locked['ammo'], flush=True)
        p.reload()
        assert "Koffer" in p.locator("#go").text_content()
        assert p.input_value("#quality") == "0"
        click(p, "#go")
        frames()
        resumed = js("driver.state()")
        assert resumed["carrying"] and resumed["stats"]["shots"] == state["stats"]["shots"]
        p.keyboard.press("Space")
        p.keyboard.press("q")
        p.keyboard.press("r")
        frames(2)
        after = js("driver.state()")
        for field in ["weapon", "ammo", "reload", "stats", "carrying"]:
            assert resumed[field] == after[field], (field, resumed, after)
        won = js("pilot.terminal(9)")
        assert won["mode"] == "won" and js("!sessionStorage.getItem('ted.terminal.chapter.v1')"), won
        assert p.locator("#report").is_visible() and "KOFFER GESICHERT" in p.locator("#title").inner_text()
        click(p, "#exit")
        ready(p)
        assert p.url == BASE + "callofteddy.html" and p.locator("#continueCase").is_hidden()
        assert not errors, errors
        print("Rückgabe", won["stats"], "Rücklink OK", flush=True)
    finally:
        context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        print("Chrome", browser.version)
        for touch in (False, True):
            mission(browser, touch)
        browser.close()
