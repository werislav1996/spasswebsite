"""Classic and Redemption, on a throwaway Chrome profile under the deployment prefix.

Run with python -B tests/federjagd.browser.py. The optional ?test hook is used
for deterministic targets, score thresholds and skipping idle seconds only.
"""
from http.server import ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright

Site = run_path(str(Path(__file__).with_name("catalog-browser.py")))["Site"]
URL = "http://127.0.0.1:8103/spasswebsite/federjagd/?test"
QA = "window.__FEDERJAGD_TEST__"


def check(page, expr):
    return page.evaluate(f"() => {{const q={QA}, g=q.engine;return ({expr})}}")


def wait(page, expr):
    page.wait_for_function(f"() => {{const q={QA}, g=q?.engine;return ({expr})}}")


def open_game(browser, width, height, errors, init=None):
    touch = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(12000)
    if init:
        page.add_init_script(init)
    page.goto(URL)
    wait(page, "q?.ready")
    layout(page, "#start-classic,#start,#howto,#menu-arsenal")
    assert page.locator("#start-classic").is_enabled() and page.locator("#start").is_enabled()
    return page


def layout(page, selector):
    assert page.locator(selector).evaluate_all("""els => els.length && els.every(el => {
      const b=el.getBoundingClientRect();
      return b.x>=-1 && b.y>=-1 && b.bottom<=innerHeight+1 && b.right<=innerWidth+1 &&
        el.clientWidth>0 && el.scrollWidth<=el.clientWidth+2;
    })"""), selector


def still_bird(page, distance="far"):
    # One real bird with a fixed flight, no changes to score, ammo or collision logic.
    return page.evaluate("""distance=>{
      const g=window.__FEDERJAGD_TEST__.engine;
      g.targets.length=0;g.spawnIn=20;
      const t=g.spawn(false,distance), y=Math.floor(g.height*.39);
      Object.assign(t,{x:g.width*.46,prevX:g.width*.46,y,prevY:y,baseY:y,
        vx:0,wave:0,flight:'cruise',lowY:0,highY:g.height});
      return [t.x,t.y];
    }""", distance)


def end_clock(page):
    # Wall-clock integration is also checked independently at three rates in Node.
    check(page, "g.update(g.remaining-.2)")
    page.locator("#summary").wait_for()
    assert check(page, "g.elapsed===90 && g.completed")
    assert page.locator("#final-time").inner_text() == "1:30"


def desktop(browser, errors):
    p = open_game(browser, 1366, 768, errors)
    p.click("#howto")
    assert p.locator("#classic-help").is_visible() and p.locator("#redemption-help").is_visible()
    p.click("#close-help")
    p.click("#start-classic")
    assert check(p, "g.classic && g.weapon.ammo===8 && g.targets.length>=3")
    assert not p.locator("#progress").is_visible()
    assert not p.locator("#weapon-slots").is_visible()
    for k in ["q", "e", "1", "9", "w"]:
        p.keyboard.press(k)
    assert p.locator("#arsenal").is_hidden()
    p.keyboard.press("h")
    assert p.locator("#classic-help").is_visible() and p.locator("#redemption-help").is_hidden()
    paused = check(p, "g.remaining")
    p.wait_for_timeout(200)
    assert paused == check(p, "g.remaining")
    p.click("#close-help")
    p.mouse.move(1362, 390)
    wait(p, "g.camera>25")
    p.mouse.move(600, 340)
    p.mouse.click(*still_bird(p))
    assert check(p, "g.score===25 && g.shots===1 && g.ammo[0]===7")
    wait(p, "q.sound.unlocked && q.sound.context.state==='running'")
    p.evaluate("document.addEventListener('contextmenu',e=>window.prevented=e.defaultPrevented)")
    p.mouse.click(611, 360, button="right")
    assert p.evaluate("window.prevented")
    p.keyboard.press("p")
    frozen = check(p, "[g.reloadLeft,g.remaining]")
    assert frozen[0] > 0
    p.wait_for_timeout(280)
    assert check(p, "[g.reloadLeft,g.remaining]") == frozen
    p.click("#resume")
    wait(p, "!g.reloadLeft && g.ammo[0]===8")
    assert check(p, "q.sound.lastPlayed.reload>=0 && q.sound.lastPlayed.reloadDone>=0")
    p.keyboard.down("Space")
    p.wait_for_timeout(450)
    p.keyboard.up("Space")
    assert check(p, "g.shots===2")
    p.keyboard.press("r")
    wait(p, "g.ammo[0]===8")
    p.keyboard.press("m")
    assert check(p, "q.sound.muted")
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    wait(p, "g.mode==='paused'")
    p.check("#motion")
    p.click("#resume")
    end_clock(p)
    classic = check(p, "g.score")
    assert classic >= 25 and p.locator("#final-accuracy").inner_text() == "50 %"
    p.click("#restart")
    assert check(p, "g.classic && !g.shots && !g.hits && !g.score && g.ammo[0]===8")
    p.mouse.click(*still_bird(p, "gold"))
    p.click("#pause")
    p.click("#back-to-menu")
    assert int(p.locator("#classic-best").inner_text()) == classic
    p.click("#start")
    assert check(p, "!g.classic && g.weapon.id==='bow' && g.reducedMotion && q.sound.muted")
    p.keyboard.press("m")
    p.click("#open-arsenal")
    assert p.locator(".arsenal-card").count() == 22
    p.click("#close-arsenal")
    p.mouse.click(*still_bird(p, "normal"))
    wait(p, "g.hits===1")
    # Skip the grind, then defeat a boss through the unmodified engine hit method.
    check(p, "(g.score=300,g.checkUnlocks())")
    assert check(p, "g.unlocked===1 && g.weapon.id==='boomerang'")
    p.keyboard.press("q")
    assert check(p, "g.weapon.id==='bow'")
    p.keyboard.press("e")
    assert check(p, "g.weapon.id==='boomerang'")
    wait(p, "g.special?.preview && g.special.active && g.special.spawned===3")
    assert 'Vorschau' in p.locator('#event-hint').inner_text()
    assert check(p, "g.score===300 && g.eventDeck.length===0")
    p.evaluate("""()=>{
      const g=window.__FEDERJAGD_TEST__.engine;
      const t=g.spawn(false,'boss');
      for(let i=0;i<8;i++)g.hit(t,i+2,'pistol');
    }""")
    assert check(p, "g.stats.boss===1 && g.hits===2")
    p.click("#pause")
    p.click("#pause-help")
    assert p.locator("#redemption-help").is_visible() and p.locator("#classic-help").is_hidden()
    p.click("#close-help")
    p.click("#finish")
    p.locator("#summary").wait_for()
    endless = check(p, "g.score")
    assert endless > classic
    p.click("#restart")
    assert check(p, "!g.classic && !g.score && g.weapon.id==='bow'")
    p.click("#pause")
    p.click("#back-to-menu")
    p.reload()
    wait(p, "q?.ready")
    assert int(p.locator("#classic-best").inner_text()) == classic
    assert int(p.locator("#menu-best").inner_text()) == endless
    p.click("#start-classic")
    assert check(p, "g.classic && g.hits===0 && g.reducedMotion && !q.sound.muted")
    end_clock(p)
    assert p.locator("#final-accuracy").inner_text() == "0 %"
    p.click("#back-menu")
    assert int(p.locator("#classic-best").inner_text()) == classic
    print("Classic and Ted Redemption records after reload", classic, endless)
    p.close()


def mobile(browser, width, height, errors):
    p = open_game(browser, width, height, errors)
    p.tap("#start-classic")
    layout(p, "#reload,#pause,#time")
    cdp = p.context.new_cdp_session(p)

    def touch(kind, *points):
        cdp.send("Input.dispatchTouchEvent", {
            "type": kind, "touchPoints": [dict(x=x, y=y, id=i+1) for i, (x, y) in enumerate(points)]
        })

    start = (width * .65, height * .39)
    dest = (width * .31, height * .39)
    touch("touchStart", start)
    touch("touchMove", dest)
    touch("touchEnd")
    assert check(p, "g.camera>50 && !g.shots")
    touch("touchStart", start)
    touch("touchCancel")
    touch("touchStart", start)
    touch("touchStart", start, dest)
    touch("touchEnd")
    assert check(p, "!g.shots && g.ammo[0]===8")
    p.touchscreen.tap(*still_bird(p))
    assert check(p, "g.shots===1 && g.hits===1 && g.score===25")
    p.tap("#reload")
    assert check(p, "g.shots===1 && g.reloadLeft>0")
    p.tap("#pause")
    assert p.locator("#finish").is_hidden() and p.locator("#pause-arsenal").is_hidden()
    p.tap("#resume")
    wait(p, "!g.reloadLeft && g.ammo[0]===8")
    p.tap("#sound")
    assert check(p, "q.sound.muted")
    p.set_viewport_size(dict(width=height, height=width))
    wait(p, "g.mode==='paused' && g.width===innerWidth && g.height===innerHeight")
    p.tap("#resume")
    layout(p, "#reload,#pause,#time")
    p.touchscreen.tap(*still_bird(p, "middle"))
    assert check(p, "g.shots===2 && g.hits===2 && g.score===35")
    p.tap("#pause")
    p.tap("#back-to-menu")
    assert p.locator("#classic-best").inner_text() == "0"
    p.tap("#start")
    p.touchscreen.tap(*still_bird(p, "normal"))
    wait(p, "g.hits===1")
    assert check(p, "g.shots===1 && q.sound.muted")
    p.tap("#pause")
    p.tap("#finish")
    p.tap("#restart")
    assert check(p, "!g.classic && g.mode==='playing' && !g.shots")
    p.evaluate("""()=>{
      localStorage.setItem('federjagd.v1.best', '123456789');
      localStorage.setItem('federjagd.v1.classic.best', '2365');
    }""")
    p.reload()
    wait(p, "q?.ready")
    layout(p, "#start-classic,#start,#classic-best,#menu-best")
    assert p.locator("#menu-best").evaluate("""el =>
      el.innerText.replace(/[^0-9]/g,'') === '123456789' &&
      el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight))
    """)
    print("Touch, cancellation, multitouch, rotation and both hunts", width, height)
    p.close()


def saves(browser, errors):
    p = open_game(browser, 1366, 768, errors, """
      localStorage.setItem('federjagd.v1.best','765');
      localStorage.setItem('federjagd.v1.classic.best','broken');
    """)
    assert p.locator("#menu-best").inner_text() == "765"
    assert p.locator("#classic-best").inner_text() == "0"
    p.click("#start-classic")
    p.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
    }""")
    assert check(p, "g.mode==='paused'")
    p.click("#resume")
    p.mouse.click(*still_bird(p))
    check(p, "g.update(g.remaining-9)")
    wait(p, "document.querySelector('#time').classList.contains('urgent') && q.sound.lastPlayed.warning>=0")
    end_clock(p)
    assert p.evaluate("localStorage.getItem('federjagd.v1.best')") == "765"
    assert p.evaluate("localStorage.getItem('federjagd.v1.classic.best')") == "25"
    p.close()
    p = open_game(browser, 1366, 768, errors, """
      Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});
    """)
    p.click("#start-classic")
    p.mouse.click(*still_bird(p))
    end_clock(p)
    p.click("#back-menu")
    assert p.locator("#classic-best").inner_text() == "25"
    p.reload()
    wait(p, "q?.ready")
    assert p.locator("#classic-best").inner_text() == "0"
    p.close()
    print("Legacy, malformed, blocked storage and visibility change passed")


def main():
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 8103), Site) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel="chrome")
        try:
            desktop(browser, errors)
            mobile(browser, 390, 844, errors)
            mobile(browser, 844, 390, errors)
            saves(browser, errors)
        finally:
            browser.close()
            server.shutdown()
    assert not errors, errors
    print("No console, page or HTTP errors")


if __name__ == "__main__":
    main()
