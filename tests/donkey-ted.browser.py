"""Chrome smoke test. DONKEY_SHOTS optionally names a screenshot directory."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.environ.get("DONKEY_SHOTS")
errors = []


class Site(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # Chrome can cancel a resource when a test navigates away.

    def log_message(self, *args):
        pass


def capture(page, name):
    if SHOTS:
        Path(SHOTS).mkdir(exist_ok=True, parents=True)
        page.screenshot(path=Path(SHOTS) / (name+".jpg"), quality=90)


def instrument(route):
    # Observe the actual session without a production debug API.
    source = (ROOT / "donkey-ted" / "engine.js").read_text(encoding="utf8")
    route.fulfill(content_type="text/javascript", body=source+"""
    { const original = DT.create;
      DT.create = (...args) => (window.run = original(...args)); }
    """)


def open_game(browser, width, height, mobile=False):
    page = browser.new_page(viewport=dict(width=width,height=height), has_touch=mobile, is_mobile=mobile)
    page.set_default_timeout(10000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)
    page.route("**/engine.js", instrument)
    page.goto(base)
    page.evaluate("async () => {await document.fonts.ready; await Promise.all(Object.values(DT.images).map(i=>i.decode()))}")
    assert page.evaluate("""() => [...document.querySelectorAll('.choices button')].every(b=>{
        const r=b.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth
    })""")
    capture(page, f"home-{width}")
    return page


def desktop(browser):
    p = open_game(browser,1366,768)
    p.keyboard.press("ArrowDown")
    assert p.locator(".choices .active").get_attribute("data-mode")=="arcade"
    p.keyboard.press("ArrowUp")
    p.keyboard.press("Enter")
    p.locator("[data-act=level-0]").wait_for()
    p.keyboard.press("ArrowRight")
    p.locator("[data-act=level-5]").wait_for()
    p.keyboard.press("Escape")
    p.locator('[data-mode="rush"]').click()
    assert "0 / 30" in p.locator("#panel").inner_text()
    p.keyboard.press("Escape")
    p.locator('[data-mode="campaign"]').click()
    p.wait_for_timeout(210)
    capture(p,"select")
    p.locator('[data-act=level-0]').click()
    p.wait_for_function("run.time>.25")
    capture(p,"level-1")
    p.keyboard.down("d")
    p.wait_for_function("run.p.x>110")
    p.keyboard.down("Space")
    p.wait_for_function("run.p.y>40")
    p.keyboard.up("Space")
    p.keyboard.up("d")
    p.keyboard.press("Escape")
    p.locator("#panel[open]").wait_for()
    frozen = p.evaluate("run.time")
    p.wait_for_timeout(180)
    assert p.evaluate("run.time") == frozen
    p.locator("[data-act=resume]").click()
    p.wait_for_function(f"run.time>{frozen}")
    p.locator("#pause").click()
    p.locator("[data-act=home]").click()
    p.locator("[data-panel=settings]").click()
    p.locator("[data-act=toggle-music]").click()
    p.reload()
    assert p.evaluate("JSON.parse(localStorage['donkey-ted.v1']).music===false")
    for mode in ["arcade","endless"]:
        p.locator(f"[data-mode={mode}]").click()
        p.locator("[data-act=begin]").click()
        p.wait_for_function(f"run.mode==='{mode}' && run.time>0")
        p.locator("#pause").click()
        p.locator("[data-act=home]").click()
    for level in [9,14,19,24,29]:
        p.locator("[data-mode=time]").click()
        for _ in range(level//5):
            p.locator("[data-act=more]").click()
        p.locator(f"[data-act=level-{level}]").click()
        p.wait_for_function(f"run.L.id==={level} && run.time>.35")
        capture(p,f"level-{level+1}")
        p.keyboard.press("Escape")
        p.locator("[data-act=home]").click()
    # Play the first level with a real keyboard event stream and verify persistence.
    p.locator('[data-mode=campaign]').click()
    p.locator('[data-act=level-0]').click()
    p.evaluate("""() => {
      const route=[224,504,282,451,658];
      let last='', row=0;
      function pilot(){
        const p=run.p;
        if(p.floor)row=Math.max(row,p.floor.row);
        const dx=route[row]-p.x;
        const key=run.state!=='play'?'':row<4&&(p.ladder||Math.abs(dx)<17)?'KeyW':dx>0?'KeyD':'KeyA';
        if(key!==last){
          if(last)dispatchEvent(new KeyboardEvent('keyup',{code:last}));
          if(key)dispatchEvent(new KeyboardEvent('keydown',{code:key}));
          last=key;
        }
        if(key)requestAnimationFrame(pilot);
      }
      pilot();
    }""")
    p.wait_for_function("run.state==='won'",timeout=24000)
    p.locator('[data-act=next]').wait_for()
    p.wait_for_timeout(210)
    assert p.locator(".rating .off").count() == 3-p.evaluate("run.rating")
    capture(p,"won")
    p.locator('[data-act=next]').click()
    p.wait_for_function("run.L.id===1")
    p.reload()
    assert p.evaluate("JSON.parse(localStorage['donkey-ted.v1']).best[0]>0")
    assert int(p.locator("#record").inner_text())>=int(p.locator("#lastGame").inner_text())>0
    p.locator("[data-mode=campaign]").click()
    assert p.locator("[data-act=level-1]").is_enabled()
    # Seed completed progress separately to exercise the locked menu transition.
    p.evaluate("""() => {
      const s=JSON.parse(localStorage['donkey-ted.v1']);
      s.stars=Object.fromEntries(DT.levels.map(l=>[l.id,1]));
      localStorage['donkey-ted.v1']=JSON.stringify(s);
    }""")
    p.reload()
    p.locator("[data-mode=rush]").click()
    p.locator("[data-act=begin]").click()
    p.wait_for_function("run.mode==='rush' && run.L.id===4 && run.lives===3")
    p.evaluate("""() => {
      // Render every machine, environment and actor from the real level data.
      for (const level of DT.levels) {
        const s=DT.create(level.id);
        DT.render(s,0);
        for(let i=0; i<430; i++) {
          DT.tick(s);
          if(i%100===0)DT.render(s,1/60);
        }
      }
    }""")
    p.close()


def touch(browser,width,height):
    p=open_game(browser,width,height,True)
    p.locator("[data-mode=campaign]").tap()
    p.locator("[data-act=level-0]").tap()
    p.wait_for_function("run.time>0.15")
    assert p.evaluate("document.querySelector('#pause').getBoundingClientRect().right<=innerWidth")
    capture(p,f"play-{width}")
    session=p.context.new_cdp_session(p)
    points=[]
    for i,key in enumerate(["right","jump"]):
        box=p.locator(f"[data-key={key}]").bounding_box()
        points.append(dict(id=i+1,x=box["x"]+box["width"]/2,y=box["y"]+box["height"]/2))
        session.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=points))
    p.wait_for_function("run.p.x>95 && run.p.y>35")
    session.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
    p.wait_for_function("run.p.floor && run.p.vx===0")
    assert p.locator(".pressed").count()==0
    p.locator("#pause").tap()
    p.locator("[data-act=home]").tap()
    p.close()


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 64
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Site,directory=ROOT)) as server, sync_playwright() as api:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f"http://127.0.0.1:{server.server_port}/donkey-ted/"
        browser=api.chromium.launch(channel="chrome")
        desktop(browser)
        touch(browser,390,844)
        touch(browser,844,390)
        browser.close()
        server.shutdown()
    assert not errors,errors
    print("Chrome OK: desktop, all six worlds, settings, pause and simultaneous touch in both orientations.")
