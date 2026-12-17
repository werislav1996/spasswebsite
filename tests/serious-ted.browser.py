"""Browser integration and renderer load test. Requires Python Playwright and Chrome."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("SERIOUS_TED_SHOTS")


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def shot(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".jpg"), quality=88)


def click(page, name):
    page.locator(f'[data-cmd="{name}"]:visible').first.click()


def ready(page, screen):
    page.wait_for_function("s => window.seriousTed?.screen === s", arg=screen)


def open_game(browser, mobile=False):
    page = browser.new_page(viewport={"width": 844 if mobile else 1280, "height": 390 if mobile else 720},
                            has_touch=mobile, is_mobile=mobile)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)
    page.set_default_timeout(15000)
    page.goto(url)
    ready(page, "home")
    page.evaluate("document.fonts.ready")
    return page


def desktop(browser):
    p = open_game(browser)
    shot(p, "menu")
    assert p.locator("#menu > *").count() == 8
    click(p, "options")
    p.locator('[data-opt="auto"]').check()
    click(p, "back")
    click(p, "single")
    click(p, "brief-0")
    click(p, "launch")
    ready(p, "play")
    p.keyboard.down("w")
    p.wait_for_function("seriousTed.g.p.z < 30")
    p.keyboard.up("w")
    p.keyboard.press("Space")
    p.wait_for_function("seriousTed.g.p.y > 2")
    p.mouse.down()
    p.wait_for_function("seriousTed.g.shots > 0")
    p.mouse.up()
    p.keyboard.press("f")
    p.wait_for_function("seriousTed.g.p.air > 0")
    p.keyboard.press("Tab")
    ready(p, "net")
    for n in [1, 4, 5, 6, 2, 3]:
        click(p, f"tab-{n}")
        if n in [2, 3]:
            click(p, "next")
            p.wait_for_function("""() => {
              const c = document.getElementById('preview');
              const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
              for (let i=0; i<d.length; i+=64) if (d[i]>60 || d[i+1]>80) return true;
              return false;
            }""")
            shot(p, f"net-{n}")
    click(p, "back")
    ready(p, "play")
    p.keyboard.press("Escape")
    ready(p, "pause")
    click(p, "home")
    p.reload()
    ready(p, "home")
    click(p, "single")
    click(p, "continue")
    ready(p, "play")
    assert p.evaluate("seriousTed.g.id===0 && seriousTed.g.area===0")
    for i in range(8):
        if i:
            p.evaluate("seriousTed.pause()")
            click(p, "home")
            click(p, "campaign")
            click(p, f"brief-{i}")
            click(p, "launch")
        p.wait_for_function("i => seriousTed.g.id === i && seriousTed.g.time > .23", arg=i)
        assert p.evaluate("seriousTed.g.enemies.length > 0 && document.querySelector('#weapon svg')!==null")
        shot(p, f"mission-{i}")
    p.evaluate("seriousTed.pause()")
    click(p, "home")
    click(p, "rush")
    p.wait_for_selector("#boss:visible")
    shot(p, "rush")
    p.evaluate("seriousTed.pause()")
    click(p, "home")
    click(p, "lab")
    for i in range(15):
        p.keyboard.press(str((i+1) % 10) if i < 10 else f"Shift+Digit{i-9}")
        p.wait_for_function("i => seriousTed.g.p.weapon === i && !seriousTed.g.p.cool", arg=i)
        shots = p.evaluate("seriousTed.g.shots")
        p.mouse.click(610, 330)
        p.wait_for_function("n=>seriousTed.g.shots>n", arg=shots)
        shot(p, f"gun-{i}")
    for i in range(22):
        p.keyboard.press("e")
        p.wait_for_function("n=>seriousTed.g.enemies[0]?.id===n", arg=(i+1) % 22)
        p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
    assert not errors, errors
    p.close()


def mobile_input(browser):
    p = open_game(browser, True)
    p.set_viewport_size({"width": 390, "height": 844})
    shot(p, "portrait")
    p.locator('#menu [data-cmd="lab"]').tap()
    ready(p, "play")
    shot(p, "portrait-hud")
    p.set_viewport_size({"width": 844, "height": 390})
    p.wait_for_timeout(300)
    assert p.locator("#touch").is_visible()
    for key in ["jump", "special", "alt", "fire", "use"]:
        p.locator(f'[data-key="{key}"]').tap()
        p.wait_for_timeout(250)
    assert p.evaluate("seriousTed.g.shots>=2 && seriousTed.g.target===2")
    p.locator('[data-key="wheel"]').tap()
    click(p, "equip-9")
    assert p.evaluate("seriousTed.g.p.weapon===9")
    s = p.context.new_cdp_session(p)
    rect = p.locator("#stick").bounding_box()
    x, y = rect["x"]+rect["width"]/2, rect["y"]+rect["height"]/2

    def touch(kind, points):
        s.send("Input.dispatchTouchEvent", {"type": "touch"+kind, "touchPoints": [
            {"x": x, "y": y, "id": i} for i, (x, y) in enumerate(points)]})

    touch("Start", [(x,y), (430,140)])
    touch("Move", [(x,y-40), (500,155)])
    p.wait_for_function("seriousTed.g.p.z < 31 && seriousTed.g.p.yaw > .1")
    touch("End", [])
    shot(p, "mobile")
    p.locator('[data-key="net"]').tap()
    ready(p, "net")
    click(p, "back")
    p.locator('[data-key="pause"]').tap()
    ready(p, "pause")
    assert not errors, errors
    p.close()


def idle_and_file(browser):
    p = open_game(browser)
    p.clock.install()
    p.clock.fast_forward(49000)
    p.wait_for_function("seriousTed.g?.demo && seriousTed.g.shots>0")
    assert p.evaluate("Object.keys(localStorage).every(k=>!k.endsWith('save')&&!k.endsWith('scores'))")
    p.keyboard.press("Enter")
    ready(p, "home")
    p.close()
    p = open_game(browser)
    p.goto((ROOT / "serious-ted" / "index.html").as_uri() + "?test")
    ready(p, "home")
    click(p, "lab")
    p.wait_for_function("seriousTed.g.time>0.15")
    assert not errors, errors
    p.close()


def load_test(browser):
    p = open_game(browser)
    click(p, "survival")
    click(p, "endless-2")
    ready(p, "play")
    p.evaluate("""() => {
      const g=seriousTed.g;
      g.p.power[3]=90;g.enemies.length=0;g.hazard=100;
      for(let i=0;i<128;i++) ST.spawn(g,i%18,(i%16-7.5)*2.55,-37+Math.floor(i/16)*4.8);
      g.enemies.forEach(e=>e.yaw=Math.PI);
    }""")
    p.wait_for_timeout(1300)
    shot(p, "crowd")
    data = p.evaluate("""async () => {
      const samples=[], start=performance.now(), draw=ST.hud;
      let last=start,min=128;
      ST.hud=(g,opt)=>{
        draw(g,opt);min=Math.min(min,g.enemies.length);
        const now=performance.now();samples.push(now-last);last=now;
      };
      await new Promise(resolve=>setTimeout(resolve,5000));
      ST.hud=draw; samples.sort((a,b)=>a-b);
      const c=document.getElementById('world'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {min,frames:samples.length, fps:+(1000*samples.length/(last-start)).toFixed(1),
        p95ms:+samples[Math.floor(.95*samples.length)].toFixed(1), resolution:[c.width,c.height],
        gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'};
    }""")
    print("1280 × 720 / 5 s", data, flush=True)
    assert data["min"] >= 100 and data["frames"] > 0
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 128
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/serious-ted/?test"
    errors = []
    try:
        with sync_playwright() as api:
            b = api.chromium.launch(channel="chrome", args=["--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
            desktop(b)
            mobile_input(b)
            idle_and_file(b)
            load_test(b)
            b.close()
    finally:
        server.shutdown()
    print("Desktop, HUD, NET, Kampagne, Labor, Touch und Lasttest bestanden.")
