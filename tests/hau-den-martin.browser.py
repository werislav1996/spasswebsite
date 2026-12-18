"""Run with python tests/hau-den-martin.browser.py (Playwright + Chrome)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import statistics
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("HAMMER_SHOTS")


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        self.path = self.path.removeprefix("/spasswebsite")
        super().do_GET()

    def log_message(self, *args):
        pass


def shot(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".png"))


def monitor(page):
    page.set_default_timeout(6000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)


def ready(page, local=False):
    path = "hau-den-martin/index.html"
    page.goto((ROOT / path).as_uri() if local else base + path)
    page.wait_for_function("!document.querySelector('#start').disabled")
    page.wait_for_timeout(80)


def step(page, seconds=0):
    page.evaluate("dt=>window.drawNext(previous+1000*dt)", seconds)


def controlled(page, local=False):
    # Drive only the game's frame callback. Events, image decoding and Canvas remain native.
    page.add_init_script("""const raf = requestAnimationFrame.bind(window);
        window.requestAnimationFrame=callback=>{
          if(callback.name==='frame'){window.drawNext=callback; return 1}
          return raf(callback);
        }""")
    ready(page, local)
    step(page, .1)


def setup_actor(page, kind="martin", age=.4, act=1, trick=False, slot=4):
    page.evaluate("""([kind,age,act,trick,i])=>{
        const r=game.round;
        r.holes.fill(null);r.next=r.time+10;
        r.holes[i]={kind,i,act,trick,born:r.time-age,until:r.time+1,hit:null};
    }""", [kind, age, act, trick, slot])
    step(page)
    return page.evaluate("""i=>{
      const pos=stage.location(i,game.arena,game.round.time);
      const box=stage.canvas.getBoundingClientRect(), k=box.width/1000;
      const y=pos.y-60*pos.size*Math.min(1.35,stage.h/437);
      return [box.x+pos.x*k,box.y+y*k,box.y+(pos.y+34*pos.size)*k];
    }""", slot)


def begin(page, selector="#start"):
    page.click(selector)
    assert page.evaluate("game.phase==='count'")
    for sec, number in [(.6, "3"), (.78, "2"), (.78, "1")]:
        step(page, sec)
        assert page.locator("#count").inner_text() == number
    step(page, .8)
    step(page, .39)
    assert page.evaluate("game.phase==='play'")


def check_modes(page):
    for i in range(8):
        page.click("#arena")
        page.click(f'[data-choice="{i}"]')
        page.click("#mode")
        mode = i % 7
        page.click(f'[data-choice="{mode}"]')
        step(page, .2)
        assert page.evaluate("[game.mode,stage.cached.arena]") == [mode, i]
        shot(page, f"arena-{i}")
        begin(page, "#slot" if i == 7 else "#start")
        x, y, rim = setup_actor(page)
        if i == 3:
            assert page.evaluate('''() => {
              const b=stage.actors[0], original=b.lane;
              for (const t of [.25,1.25]) {
                const lane=Arcade.laneWindow(b.i,t);
                const sign=lane.right < -lane.left ? 1 : -1;
                const edge=b.x+b.size*(sign===1 ? lane.right : lane.left);
                const y=b.y-54*b.size;
                b.lane=null;
                if(!stage.pick(edge+sign,y))return false;
                b.lane=lane;
                if(stage.pick(edge+sign,y) || stage.pick(edge-sign,y)!==b.a)return false;
              }
              b.lane=original;
              return true;
            }''')
        page.mouse.click(x, rim)
        assert page.evaluate("game.round.score") == 0
        page.mouse.click(x, y)
        page.mouse.click(x, y)
        assert page.evaluate("[game.round.score,game.round.counts.martin]") == [100, 1]
        step(page, .08)
        assert page.evaluate("stage.actors[0].p.hit>0 && stage.fx.length>0")
        step(page, .4)
        assert page.evaluate("stage.actors.length===0")
        if i == 3:
            assert page.evaluate("stage.location(1,3,0).x!==stage.location(1,3,1).x")
        if i == 2:
            for lives in [2, 1, 0]:
                x, y, _ = setup_actor(page, "ted")
                page.mouse.click(x, y)
                assert page.evaluate("game.round.lives") == lives
        else:
            step(page, 8)
            assert page.evaluate("game.round.eventIndex>=1")
            step(page, 65)
        assert page.evaluate("game.phase==='finish'")
        step(page, 1)
        assert page.evaluate("stage.actors.every(b=>b.p.height===0)")
        step(page, 1.1)
        assert page.evaluate("game.phase==='result'")
        assert page.evaluate("stage.actors.length===0")
        assert page.locator(".stats span").count() == 6
        if i == 6:
            seed = page.evaluate("game.seed")
            begin(page, "#again")
            assert page.evaluate("[game.player,game.round.seed]") == [2, seed]
            step(page, 55)
            step(page, 2)
            assert "Spieler 1 gewinnt" in page.locator("#panelBody").inner_text()
        if i == 0:
            page.fill("#initials", "abc")
            page.click("#entry button")
            assert page.evaluate("results()[0].name") == "ABC"
            shot(page, "result")
        page.click("#home")
        step(page)
    page.reload()
    page.wait_for_function("!document.querySelector('#start').disabled")
    step(page)
    page.click("#scores")
    assert "ABC" in page.locator("#ranking").inner_text()
    page.select_option("#byMode", "1")
    assert "ABC" not in page.locator("#ranking").inner_text()
    page.click("#return")


def check_hits(page):
    begin(page)
    assert page.evaluate("new Set(Object.values(Lines).flat()).size>=60")
    for key in range(7):
        page.evaluate("""key=>{
          const r=game.round;r.seed=key;r.bonusIndex=0;r.power=-1;
          r.grant();cues()
        }""", key)
        step(page, .04)
        assert page.evaluate("game.round.power") == (-1 if key == 5 else key)
    page.evaluate("game.round.power=-1")
    # An opaque torso lies behind this lip. With the real mask it cannot be hit.
    x, y, rim = setup_actor(page, age=.7)
    assert page.evaluate("""()=>{
      const b=stage.actors[0];
      return !stage.pick(b.x,b.y+30*b.size) && stage.pick(b.x,b.y-42*b.size)===b.a
    }""")
    x, y, _ = setup_actor(page, age=-.3)
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score===0 && stage.actors.length===0")
    x, y, _ = setup_actor(page, "lara", trick=True)
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score===0 && stage.actors[0].p.shield")
    step(page, .32)
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score") == 150
    for kind in ["martin", "diana", "lara", "ted"]:
        for act in range(16):
            setup_actor(page, kind, act=act)
            assert page.evaluate("stage.actors.length===1")
    x, y, _ = setup_actor(page, "ted")
    page.mouse.click(x, y)
    assert page.evaluate("[game.round.score,game.round.combo]") == [-250, 0]
    page.click("#pause")
    before = page.evaluate("game.round.remaining")
    step(page, 5)
    assert page.evaluate("game.round.remaining") == before
    page.click("#resume")
    step(page, .1)
    assert page.evaluate("game.round.remaining") < before
    page.keyboard.press("p")
    page.click("#leave")
    step(page)
    page.click("#options")
    page.locator("#mute").check()
    page.click("#return")
    assert page.evaluate("settings.mute && sound.ctx.state==='running'")
    page.click("#audio")
    begin(page, "#duel")
    assert page.evaluate("game.mode===6 && game.player===1")
    step(page, 36)
    assert page.locator(".clock").evaluate("e=>e.classList.contains('urgent')")


def no_storage(browser):
    page = browser.new_page()
    monitor(page)
    page.add_init_script("""Object.defineProperty(window, "localStorage", {
        get(){throw new Error('blocked')}
    })""")
    controlled(page)
    begin(page)
    x, y, _ = setup_actor(page, "gold")
    page.mouse.click(x, y)
    step(page, 61)
    step(page, 2)
    page.fill("#initials", "XYZ")
    page.click("#entry button")
    page.click("#home")
    page.click("#scores")
    assert "XYZ" in page.locator("#ranking").inner_text()
    page.close()


def local_file(browser):
    page = browser.new_page()
    monitor(page)
    controlled(page, local=True)
    begin(page)
    for kind in ["martin", "diana", "lara", "ted"]:
        x, y, rim = setup_actor(page, kind)
        page.mouse.click(x, rim)
        assert page.evaluate("game.round.holes[4].hit===null")
        page.mouse.click(x, y)
        assert page.evaluate("game.round.holes[4].hit!==null")
    assert page.evaluate("game.round.score") == 50
    page.close()


def phone(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                            device_scale_factor=2, has_touch=True)
    monitor(page)
    controlled(page)
    for w, h in [(390, 844), (844, 390), (320, 568), (360, 800)]:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(100)
        step(page, .2)
        check_layout(page, w, h)
        page.tap("#start")
        step(page, 3)
        step(page, .4)
        x, y, rim = setup_actor(page, "diana")
        page.touchscreen.tap(x, rim)
        assert page.evaluate("game.round.score===0")
        page.touchscreen.tap(x, y)
        page.touchscreen.tap(x, y)
        assert page.evaluate("game.round.score===200 && game.round.counts.diana===1")
        step(page, .08)
        shot(page, f"touch-{w}")
        page.tap("#pause")
        page.tap("#leave")
    page.close()


def check_layout(page, w, h):
    assert page.evaluate("""()=>{
      const box=id=>document.querySelector(id).getBoundingClientRect();
      return document.documentElement.scrollWidth<=innerWidth &&
        box('.clock').bottom<=box('#meters').top+1 &&
        box('#meters').bottom<=box('#field').top+1 &&
        [...document.querySelectorAll('.key,#slot,#meters')].every(el=>{
          const b=el.getBoundingClientRect();
          return b.bottom<=innerHeight+1 && b.top>=0 && el.scrollWidth<=el.clientWidth+1;
        })
    }"""), (w, h)
    shot(page, f"menu-{w}")


def real_time(browser):
    page = browser.new_page()
    monitor(page)
    page.goto(base)
    page.keyboard.press("/")
    page.fill("#search-input", "Hau den Martin")
    card = page.locator('.projects [data-category=arcade][data-game=hau-den-martin]')
    card.locator("img").evaluate("img=>img.decode()")
    card.locator("a").click()
    page.wait_for_url("**/hau-den-martin/index.html")
    page.wait_for_function("stage.actors.length===4")
    for w, h in [(1920, 1080), (1366, 768), (1024, 768), (768, 1024), (600, 800)]:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(150)
        check_layout(page, w, h)
    page.set_viewport_size({"width": 1366, "height": 768})
    page.click("#start")
    page.wait_for_function("game.phase==='play' && stage.actors.some(b=>b.p.height>.9 && !b.p.shield)")
    x, y = page.evaluate("""()=>{
      const b=stage.actors.find(b=>b.p.height>.9&&!b.p.shield),box=stage.canvas.getBoundingClientRect();
      return [box.x+b.x*box.width/1000,box.y+(b.y-46)*box.width/1000];
    }""")
    page.mouse.click(x, y)
    assert page.evaluate("game.round.score!==0")
    values = page.evaluate("""()=>new Promise(resolve=>{
      const frames=[];
      function read(t){frames.push(t);if(frames.length<91)requestAnimationFrame(read);
        else resolve(frames.slice(1).map((v,i)=>v-frames[i]))}
      requestAnimationFrame(read);
    })""")
    print(f"Chrome 1366x768, 90 frames: {1000/statistics.mean(values):.1f} fps, "
          f"median {statistics.median(values):.1f} ms, p95 {sorted(values)[85]:.1f} ms")
    shot(page, "game")
    page.close()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/spasswebsite/"
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome")
        real_time(browser)
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        monitor(page)
        controlled(page)
        check_modes(page)
        check_hits(page)
        page.close()
        phone(browser)
        no_storage(browser)
        local_file(browser)
        browser.close()
    server.shutdown()
    assert not errors, errors
    print("OK: Katalog, HTTP, file://, 9 Layouts, Maus, Touch, Masken, Modi, Arenen, Duell, Rekorde, Animationen, Pause, Ton.")
