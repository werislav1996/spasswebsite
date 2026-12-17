"""Run with Python, Playwright and a locally installed Chrome. No game-side test hooks."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Site(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        # Navigation cancels lazy-loaded catalog thumbnails.
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass

    def log_message(self, *args):
        pass


def touch_test(browser, base, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True, is_mobile=True)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(base + "zoomies/")
    print("Touch", width, height, flush=True)
    page.set_default_timeout(5500)
    page.evaluate("""async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }""")
    page.tap("#modes")
    page.tap("#training")
    page.wait_for_selector("#hud")
    session = page.context.new_cdp_session(page)
    points = {}
    for name in ["right", "left", "jump", "down", "dash", "zoom"]:
        button = page.locator(f'[data-key="{name}"]')
        box = button.bounding_box()
        assert box and box["x"] >= 0 and box["x"] + box["width"] <= width + 1
        assert box["y"] >= 0 and box["y"] + box["height"] <= height + 1
        points[name] = dict(x=box["x"] + box["width"]/2, y=box["y"] + box["height"]/2,
                            id=len(points) + 1)
    def touch(*names):
        session.send("Input.dispatchTouchEvent",
                     dict(type="touchStart" if names else "touchEnd",
                          touchPoints=[points[n] for n in names]))
    touch("down")
    touch("down", "jump")
    page.wait_for_timeout(510)
    assert page.locator("#controls .held").count() == 2
    touch()
    page.wait_for_function("parseInt(document.querySelector('#speed').textContent)>75")
    touch("right")
    touch("right", "dash")
    page.wait_for_timeout(100)
    assert page.locator("[data-key=dash]").evaluate("el => el.classList.contains('held')")
    touch()
    page.tap("#pause")
    page.tap("#retry")
    page.wait_for_function("document.querySelector('#speed').textContent==='0 km/h'")
    page.tap("#pause")
    page.tap("#quit")
    assert page.locator("#home").is_visible()
    page.tap("#levels")
    assert page.locator(".atlas button").count() == 8
    page.tap("#world7")
    assert page.locator("#go31").is_disabled()
    page.tap("#world0")
    page.tap("#go0")
    assert page.locator("#dialog").evaluate("el=>el.scrollWidth <= el.clientWidth+1")
    page.close()


# Drive the normal animation-frame callback. Advance only its timestamp.
# Observe each real tick to choose the next key combination. Never change a rider or race.
DRIVER = """
() => {
 const Z=Zoomies, tick=Z.Race.prototype.tick;
 Z.Race.prototype.tick=function(k){window.observed=this;return tick.call(this,k)};
 let now=0;
 window.advance=ms=>{
  now+=ms;
  const callbacks=window.framesDue.splice(0);
  for(const cb of callbacks)cb(now);
 };
 const held=new Set();
 window.steer=k=>{
  for(const [code,active] of Object.entries({KeyA:k.dir===-1,KeyD:k.dir===1,KeyS:k.down,Space:k.jump,ShiftLeft:k.dash,KeyE:k.zoom})){
   if(held.has(code)===!!active)continue;
   if(active)held.add(code);else held.delete(code);
   window.dispatchEvent(new KeyboardEvent(active?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  }
 };
 window.driveGame=(id,fps,style=1)=>{
  const dt=1000/fps;
  if(!document.querySelector('#skip').hidden)document.querySelector('#skip').click();
  advance(dt);
  if(!observed||observed.level.id!==id)throw Error('level '+id);
  const m=observed;
  let count=0;
  while(!m.done&&count++<fps*57){
   steer(Z.steering(m,style));
   advance(dt);
  }
  steer({});
  if(!m.done)throw Error('stuck '+id+' at '+m.p.x+' '+m.p.y);
  for(let i=0;i<15;i++)advance(100);
  return [m.level.id,m.time,m.stats.loops,m.stats.hits,m.stats.respawns];
 };
}
"""


def campaign(browser, base):
    page = browser.new_page(viewport=dict(width=850, height=480))
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script("window.framesDue=[];window.requestAnimationFrame=f=>framesDue.push(f)")
    page.goto(base+"zoomies/")
    page.evaluate("async()=>{await document.fonts.ready;await Promise.all(Object.values(Zoomies.pictures).map(i=>i.decode()))}")
    for js in ["zoomies/lab.js", "tests/zoomies-route.js", "tests/zoomies-checks.js"]:
        page.add_script_tag(url=base+js)
    print("Chrome physics", page.evaluate("Zoomies.checks()"), flush=True)
    page.evaluate(DRIVER)
    def click(name):
        page.evaluate("""id=>{const b=document.getElementById(id);if(!b||b.disabled||!b.getClientRects().length)
                         throw Error('button '+id);b.click()}""", name)
    click("start")
    page.evaluate("for(let j=0;j<61;j++)advance(100)")
    for i in range(32):
        if i:
            click("next")
            click("go")
        result = page.evaluate("([i,fps])=>driveGame(i,fps)", [i, [24, 30, 40][i % 3]])
        assert result[0] == i
        assert page.evaluate("i=>JSON.parse(localStorage['zoomies.save.v1']).entries[i].campaign>0", i)
        if i % 4 == 3:
            print("Campaign world", i//4+1, result, flush=True)
    page.evaluate("for(let j=0;j<80;j++)advance(100)")
    assert "03:24" in page.locator("#heading").inner_text()
    assert "Sachschaden" in page.locator(".receipt").inner_text()
    click("back")
    click("closet")
    click("skin4")
    assert page.evaluate("JSON.parse(localStorage['zoomies.save.v1']).skin===4")
    click("back")
    click("modes")
    click("damage")
    click("world0")
    click("go0")
    click("go")
    page.evaluate("driveGame(0,40,0)")
    assert page.evaluate("JSON.parse(localStorage['zoomies.save.v1']).entries[0].chaosMedal===1")
    assert "Bronze" in page.locator(".medal").inner_text()
    click("retry")
    page.evaluate("driveGame(0,40,2)")
    assert page.evaluate("JSON.parse(localStorage['zoomies.save.v1']).entries[0].chaosMedal===3")
    assert "Martin informiert" in page.locator(".receipt").inner_text()
    assert "Gold" in page.locator(".medal").inner_text()
    click("back")
    click("modes")
    click("rush")
    for i in range(3, 32, 4):
        page.evaluate("id=>driveGame(id,30)", i)
    assert "erwischt" in page.locator("#heading").inner_text()
    click("back")
    click("modes")
    click("trial")
    click("next")
    click("go0")
    click("go")
    page.evaluate("driveGame(0,30)")
    assert page.evaluate("JSON.parse(localStorage['zoomies.ghost.0']).path.length > 200")
    click("retry")
    page.evaluate("advance(50);steer({dir:1});for(let j=0;j<60;j++)advance(50);steer({})")
    assert page.evaluate("observed.p.x>1900")
    click("pause")
    click("quit")
    click("modes")
    click("endless")
    page.evaluate("""()=>{advance(50);for(let j=0;j<510;j++){
        steer(Zoomies.steering(observed,1)); advance(50)
    }steer({})}""")
    click("pause")
    assert page.evaluate("JSON.parse(localStorage['zoomies.save.v1']).endless>1500")
    page.close()


if __name__ == "__main__":
    errors = []
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=ROOT))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel="chrome")
            page = browser.new_page(viewport=dict(width=1366, height=768))
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(base)
            page.locator('[data-category="arcade"] [data-game="zoomies"] a').click()
            page.wait_for_url(base+"zoomies/index.html")
            page.click("#start")
            page.click("#skip")
            page.keyboard.down("d")
            page.wait_for_function("parseInt(document.querySelector('#speed').textContent)>55")
            page.keyboard.press("Space")
            page.keyboard.up("d")
            page.keyboard.press("Escape")
            page.click("#retry")
            assert page.is_visible("#skip")
            page.close()
            campaign(browser, base)
            for size in [(390,844), (844,390), (360,740), (1024,768)]:
                touch_test(browser, base, *size)
            browser.close()
            assert not errors, errors
    finally:
        server.shutdown()
    print("ZOOMIES browser checks passed.")
