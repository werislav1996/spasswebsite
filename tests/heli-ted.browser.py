"""python tests/heli-ted.browser.py — local Chrome, Playwright, no external server."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("HELI_TED_SHOTS")
ERRORS = []


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def copyfile(self, source, target):
        try:
            super().copyfile(source, target)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # Browser stopped a voice clip on navigation.

    def log_message(self, *args):
        pass


def snap(page, name):
    if SHOTS:
        Path(SHOTS).mkdir(exist_ok=True, parents=True)
        page.screenshot(path=str(Path(SHOTS) / (name + ".jpg")), quality=92)


def watch(page):
    page.set_default_timeout(6000)
    page.on("pageerror", lambda e: ERRORS.append(str(e)))
    page.on("response", lambda r: ERRORS.append(r.url) if r.status >= 400 else None)
    page.goto(base + "heli-ted/index.html")
    # Observe normal game objects from the test harness only.
    page.evaluate("""async () => {
      const step = HeliSim.HeliGame.prototype.step;
      HeliSim.HeliGame.prototype.step = function (dt, input) {
        window.run = this; window.controls = {...input}; return step.call(this,dt,input);
      };
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }""")


def action(page, name, tap=False):
    button = page.locator('[data-do="' + name + '"]:visible').first
    (button.tap if tap else button.click)()


def fits(page, selector):
    errors = page.locator(selector).evaluate_all("""els => els.filter(el => {
      const r=el.getBoundingClientRect();
      return r.left<-.6 || r.right>innerWidth+.6 || r.top<-.6 || r.bottom>innerHeight+.6 ||
             el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+3;
    }).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])""")
    assert not errors, (page.viewport_size, errors)


def layout(page, width, height, mobile):
    print("HUD",width,height,flush=True)
    page.set_viewport_size(dict(width=width, height=height))
    watch(page)
    fits(page, "#menu button, #brand, #utilities")
    snap(page, f"{width}-menu")
    action(page, "start", mobile)
    assert page.evaluate("panel.scrollWidth <= innerWidth+1")
    fits(page, ".window h2, .window header button")
    snap(page, f"{width}-brief")
    action(page, "launch", mobile)
    page.wait_for_function("window.run && run.real > .45")
    assert page.locator("#touch").is_visible() == mobile
    fits(page, "#hud .plate:visible, #pause, #touch .stick:visible, #touch button:visible")
    assert page.evaluate("""() => {
      const els=[...document.querySelectorAll('#hud .plate,#pause,#touch button,.stick')].filter(el=>el.offsetWidth);
      return els.every((el,i)=>els.slice(i+1).every(o=>{
        const a=el.getBoundingClientRect(), b=o.getBoundingClientRect();
        return a.right<=b.left+1||a.left>=b.right-1||a.bottom<=b.top+1||a.top>=b.bottom-1;
      }));
    }"""), (width, height)
    snap(page, f"{width}-play")


def mobile_controls(page):
    session = page.context.new_cdp_session(page)
    points = {}

    def touch(event, selector, idx, dx=0, dy=0):
        box = page.locator(selector).bounding_box()
        if event == "touchEnd":
            points.pop(idx)
        else:
            points[idx] = dict(id=idx, x=box["x"] + box["width"]*(.5+dx),
                               y=box["y"] + box["height"]*(.5+dy))
        session.send("Input.dispatchTouchEvent", dict(type=event, touchPoints=list(points.values())))

    start = page.evaluate("run.player.x")
    touch("touchStart", "#move", 1, -.35)
    touch("touchStart", "#aim", 2, .28, -.28)
    page.wait_for_function("run.player.vx<0 && run.player.face===1 && run.stats.shots>=1")
    assert page.evaluate("run.player.x") < start
    touch("touchStart", "[data-key=slow]", 3)
    page.wait_for_function("run.scale<1")
    touch("touchStart", "[data-key=jump]", 4)
    page.wait_for_function("run.player.y<607")
    touch("touchEnd", "[data-key=jump]", 4)
    touch("touchEnd", "[data-key=slow]", 3)
    touch("touchMove", "#aim", 2, -.3, -.12)
    page.wait_for_function("run.scale===1 && run.player.face===-1")
    touch("touchEnd", "#aim", 2)
    touch("touchEnd", "#move", 1)
    page.wait_for_function("!controls.fire && !controls.move")
    page.locator("[data-key=reload]").tap()
    page.wait_for_function("run.player.reload>0")
    page.locator("[data-key=roll]").tap()
    page.wait_for_function("run.player.evade>0")
    page.locator("[data-key=grenade]").tap()
    page.wait_for_function("run.player.grenades===3")
    page.evaluate("run.equip(2)")
    page.locator("[data-key=switch]").tap()
    page.wait_for_function("run.player.gun===0")
    action(page, "pause", True)
    assert page.locator("#shell").get_attribute("data-screen") == "pause"
    action(page, "resume", True)
    session.detach()


def render_assets(page):
    # Use an offscreen canvas, with the same renderer and decoded images as the game.
    result = page.evaluate("""async () => {
      const canvas=document.createElement('canvas');
      canvas.width=1280; canvas.height=720;
      const r=new HeliRenderer(canvas);
      for(const m of HeliData.maps)r.load(m.id,'art/sector-'+(m.id+1)+'.webp');
      await Promise.all(Object.values(r.images).map(i=>i.decode()));
      const frames=new Set();
      for(const m of HeliData.maps) {
        const g=new HeliSim.HeliGame({level:m.id,weapon:m.id,unlocked:12});
        g.step(1/120,{x:679,y:115,fire:true});
        g.eventLeft=2;
        r.world(g,{},{});frames.add(canvas.toDataURL('image/jpeg',.4).length);
      }
      for(const f of HeliData.fleet){
        const g=new HeliSim.HeliGame({weapon:f.id});
        const e=g.spawn(f.id,600,260);e.hp*=.3;e.target={x:260,y:540};
        g.attack(e);g.step(1/120,{x:400,y:120,fire:true,slow:true});
        r.world(g,{},{});
      }
      const ctx=new AudioContext();
      for(const n of HeliData.lines.keys()) {
        const response=await fetch('audio/'+n+'.mp3');
        const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
        if(buffer.duration<.25)throw Error('Empty voice '+n);
      }
      await ctx.close();
      return frames.size;
    }""")
    assert result >= 11


def mouse_controls(page):
    page.mouse.move(1040, 220)
    page.keyboard.down("a")
    page.mouse.down()
    page.wait_for_function("run.player.vx<0&&run.player.face===1&&run.stats.shots>=2")
    page.mouse.move(130, 100)
    page.keyboard.up("a")
    page.keyboard.down("d")
    page.wait_for_function("run.player.vx>0&&run.player.face===-1")
    page.mouse.up()
    page.keyboard.up("d")
    page.mouse.click(800, 150, button="right")
    page.wait_for_function("run.player.grenades===3")
    page.keyboard.down("Shift")
    page.wait_for_function("run.scale<1 && run.player.energy<99")
    page.keyboard.up("Shift")
    page.keyboard.press("Space")
    page.wait_for_function("run.player.y<600")
    page.keyboard.press("Escape")
    before = page.evaluate("run.real")
    page.wait_for_timeout(130)
    assert page.evaluate("run.real") == before
    action(page, "options")
    page.locator('[data-setting=assist]').click()
    action(page, "pause")
    action(page, "resume")
    page.evaluate("run.equip(3)")
    page.keyboard.press("1")
    page.wait_for_function("run.player.gun===0")
    page.mouse.wheel(0, 300)
    page.wait_for_function("run.player.gun===3")
    page.keyboard.press("q")
    page.wait_for_function("run.player.gun===0")
    page.keyboard.press("Escape")
    action(page, "quit")


def modes(page):
    action(page, "lab")
    assert page.locator("#pick option").count() == 20
    for gun in range(20):
        page.locator("#pick").select_option(str(gun))
        assert page.evaluate("document.querySelector('#model').toDataURL().length > 6000")
    snap(page, "lab")
    action(page, "train")
    page.wait_for_function("run.training && run.player.gun===19")
    page.mouse.click(700, 230)
    page.keyboard.press("Escape")
    action(page, "quit")
    action(page, "menu")
    action(page, "rush")
    action(page, "launch")
    page.wait_for_function("run.boss?.def.id===12 && run.real>.4")
    snap(page, "boss")
    for boss in range(12,16):
        page.wait_for_function(f"run.boss?.def.id==={boss}")
        page.evaluate("run.damage(run.boss,10000,{kind:'test'})")
    page.wait_for_selector("#shell[data-screen=report]")
    snap(page, "report")
    action(page, "menu")
    action(page, "scores")
    assert "Boss-Rush" in page.locator("#panel").inner_text()
    action(page, "menu")
    action(page, "survival")
    action(page, "launch")
    page.wait_for_function("run.mode==='survival'")
    page.keyboard.press("Escape")
    action(page, "quit")
    action(page, "campaign")
    assert page.locator("[data-level]:disabled").count()==11
    action(page, "mission")
    action(page, "launch")
    page.wait_for_function("run.mode==='campaign'")
    page.evaluate("run.progress=3")
    page.wait_for_function("!!run.checkpoint")
    watch(page)
    action(page, "start")
    action(page, "checkpoint")
    page.wait_for_function("run.progress===3")
    page.evaluate("run.progress=6")
    page.wait_for_selector("#shell[data-screen=report]")
    watch(page)
    action(page, "campaign")
    assert page.locator("[data-level]:disabled").count()==10
    action(page, "menu")
    action(page, "exit")
    page.wait_for_url("**/index.html#spiele")
    target=page.locator('[data-category="action"] [data-game="heli-ted"]')
    assert target.count()==1
    assert target.locator("img").evaluate("async i=>{i.loading='eager';await i.decode();const bitmap=await createImageBitmap(i);return bitmap.width/bitmap.height===16/9}")
    assert target.locator("a").get_attribute("href")=="heli-ted/index.html"


if __name__ == "__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),Site)
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as api:
        browser=api.chromium.launch(channel="chrome")
        desktop=browser.new_page()
        for size in [(1920,1080),(1024,768),(1366,768)]:
            layout(desktop,*size,False)
        mouse_controls(desktop)
        render_assets(desktop)
        modes(desktop)
        phone=browser.new_page(has_touch=True,is_mobile=True)
        for size in [(360,800),(390,844),(768,1024),(667,375),(844,390)]:
            layout(phone,*size,True)
            if size in [(390,844),(844,390)]:
                mobile_controls(phone)
        browser.close()
    server.shutdown()
    assert not ERRORS,ERRORS
    print("HELI TED: 8 layouts, mouse, keyboard, multitouch, modes, storage and catalog OK")

