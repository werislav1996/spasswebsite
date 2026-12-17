"""Run with python tests/trials-browser.py, Playwright and local Chrome."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ROUTES = json.loads((ROOT / "tests/trials-routes.json").read_text(encoding="utf-8"))


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def setup(page):
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda resp: errors.append(resp.url) if resp.status >= 400 else None)
    page.set_default_timeout(10000)
    page.goto(url)
    page.wait_for_selector(".nav")
    page.evaluate("document.fonts.ready")


def press(page, action):
    page.locator(f'[data-act="{action}"]').first.click()


def ready(page):
    page.wait_for_selector("#hud:visible")
    page.wait_for_function("document.querySelector('#timer').textContent==='00:00.000'")


def test_desktop(page):
    setup(page)
    # Check visible catalogue copy, including punctuation and umlauts.
    catalog = page.context.request.get(url+"../index.html").text()
    assert 'id="trials-and-errors-title">TRIALS &amp; ERRORS</span>' in catalog
    assert 'id="trials-and-errors-description">Gas geben, Gleichgewicht halten und möglichst selten mit dem Gesicht bremsen.</span>' in catalog
    assert '1–4 Spieler' in catalog
    # Run the same inputs inside the browser JS engine and compare the exact finish ticks.
    failures = page.evaluate("""routes => routes.filter(r => {
      const s=TrialPhysics.create(TrialData.tracks[r.id], TrialData.bikes[r.bike]);
      for(const [n,...cmd] of r.seq) for(let i=0; i<n; i++) {
        if(s.finished || s.wreck) return true;
        TrialPhysics.step(s,...cmd);
      }
      return !s.finished || s.ticks!==r.ticks || s.faults;
    }).map(r=>r.id)""", ROUTES)
    assert failures == [], failures
    for width,height in [(390,844),(844,390),(1280,720)]:
        page.set_viewport_size({"width":width,"height":height})
        assert page.evaluate("""() => [...document.querySelectorAll('.nav button')].every(el=>{
          const r=el.getBoundingClientRect();
          return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth
        })""")
    press(page,"rider")
    for i in [3,1,2,0]:
        press(page,f"who:{i}")
        assert page.locator(".choice.on img").count()==1
    press(page,"home")
    press(page,"garage")
    for i in range(6):
        press(page,"bike:1")
        assert page.locator(".stat").count()==5
    press(page,"home")
    press(page,"career")
    assert page.locator(".tile").count()==6
    press(page,"track:1")
    assert page.locator('[data-act=start]').is_disabled()
    press(page,"track:0")
    press(page,"start")
    ready(page)
    page.keyboard.down("w")
    page.wait_for_function("document.getElementById('points').textContent==='1/2'")
    page.keyboard.up("w")
    page.keyboard.press("r")
    assert page.locator("#faults").inner_text()=="01"
    page.keyboard.press("Escape")
    press(page,"confirm")
    press(page,"restart")
    ready(page)
    page.keyboard.down("w")
    page.keyboard.down("a")
    page.wait_for_selector("#message.bad")
    page.keyboard.up("a")
    page.keyboard.up("w")
    page.keyboard.press("Backspace")
    assert page.locator("#faults").inner_text()=="01"
    page.keyboard.down("Space")
    page.wait_for_function("document.querySelector('#faults').textContent==='00'")
    page.keyboard.up("Space")
    page.keyboard.down("ArrowUp")
    page.wait_for_selector(".badge",timeout=30000)
    page.keyboard.up("ArrowUp")
    assert page.locator(".badge").inner_text().lower()=="platin"
    assert "00:08.862" in page.locator(".dialog").inner_text()
    press(page,"watch")
    page.wait_for_selector("#hud:visible")
    page.wait_for_selector(".badge",timeout=30000)
    press(page,"leave")
    press(page,"track:1")
    assert page.locator('[data-act=start]').is_enabled()
    page.reload()
    press(page,"quick")
    press(page,"mode:ghost")
    press(page,"start")
    ready(page)
    page.keyboard.down("w")
    page.wait_for_function("document.querySelector('#timer').textContent > '00:00.400'")
    page.keyboard.up("w")
    page.keyboard.press("Escape")
    press(page,"leave")
    press(page,"quick")
    press(page,"home")
    print("53 physics replays, menus, controls, checkpoint, crash, medal, unlock, replay and ghost OK")


def test_editor(page):
    press(page,"editor")
    def tool(name):
        page.locator(f'[data-ed="{name}"]').click()
    def save_as(name):
        page.locator("input.name").fill(name)
        tool("save")
        return page.evaluate("JSON.parse(localStorage.getItem('te.1.custom')).at(-1)")
    for k in ["w","t","k","v","p"]:
        tool("tool-"+k)
        page.locator("#editor").click(position={"x":450,"y":45})
    tool("undo")
    tool("save")
    assert page.evaluate("JSON.parse(localStorage.getItem(\'te.1.custom\'))[0].parts.length")==7
    tool("redo")
    page.locator("[data-field=amp]").fill("0.5")
    page.locator("[data-field=amp]").press("Tab")
    doc=save_as("Test")
    assert len(doc["parts"])==8 and doc["parts"][-1]["amp"]==0.5
    with page.expect_download() as download:
        tool("export")
    path=download.value.path()
    assert json.loads(path.read_text())==doc
    tool("remove")
    page.locator('input[type=file]').set_input_files({"name":"test.json","mimeType":"application/json","buffer":path.read_bytes()})
    page.wait_for_timeout(300)
    assert save_as("Test")==doc
    tool("test")
    ready(page)
    page.keyboard.down("w")
    page.wait_for_selector('[data-act=watch]',timeout=15000)
    page.keyboard.up("w")
    press(page,"leave")
    assert page.locator("input.name").input_value()=="Test"
    press(page,"home")
    press(page,"quick")
    press(page,"custom")
    assert page.locator('[data-act^="ride:"]').count()==2
    print("Editor, undo/redo, local persistence, Web JSON round trip and playable test route OK")


def test_modes(page):
    page.goto(url)
    press(page,"multi")
    press(page,"mode:local")
    press(page,"start")
    for driver in range(2):
        ready(page)
        page.keyboard.down("w")
        page.wait_for_selector(".dialog .badge",timeout=32000)
        page.keyboard.up("w")
        if not driver:
            press(page,"turn")
    assert "Spieler 2" in page.locator(".dialog").inner_text()
    press(page,"leave")
    press(page,"home")
    press(page,"quick")
    for i in range(6):
        press(page,f"skill:{i}")
        page.wait_for_selector("#hud:visible")
        page.wait_for_function("document.querySelector('#timer').textContent==='00:30.000'")
        page.keyboard.down("w")
        page.wait_for_function("document.querySelector('#timer').textContent<'00:29.750'")
        page.keyboard.up("w")
        page.keyboard.press("Escape")
        press(page,"leave")
    press(page,"mode:single")
    for i in range(8):
        press(page,f"world:{i}")
        press(page,"start")
        ready(page)
        assert f"art/{i}.webp" in page.locator("#backdrop").evaluate("el=>el.style.backgroundImage")
        page.keyboard.press("Escape")
        press(page,"leave")
    print("Local two-player results, six skill challenges and all eight rendered worlds OK")


def test_touch(page):
    setup(page)
    press(page,"career")
    press(page,"start")
    ready(page)
    cdp=page.context.new_cdp_session(page)
    def point(key,i):
        r=page.locator(f'#touch [data-key="{key}"]').bounding_box()
        return {"x":r["x"]+r["width"]/2,"y":r["y"]+r["height"]/2,"id":i}
    gas,left=point("gas",1),point("left",2)
    def touch(event,pts):
        cdp.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":pts})
    touch("touchStart",[gas])
    touch("touchStart",[gas,left])
    page.wait_for_selector("#touch .down")
    assert page.locator("#touch .down").count()==2
    page.wait_for_selector("#message.bad")
    touch("touchEnd",[])
    assert page.locator("#touch .down").count()==0
    page.locator("#touch [data-act=retry]").tap()
    assert page.locator("#faults").inner_text()=="01"
    assert page.locator("#message").inner_text().startswith("Checkpoint")
    # Emulated RT, stick and A button through the public Gamepad interface.
    page.evaluate("""()=>{
      window.pad={buttons:Array.from({length:17},()=>({value:0,pressed:false})),axes:[-.8,0]};
      window.pad.buttons[7].value=.78;
      Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})
    }""")
    page.wait_for_timeout(650)
    page.evaluate("pad.buttons[0].pressed=true")
    page.wait_for_function("document.querySelector('#faults').textContent==='02'")
    print("Two simultaneous Chrome touch contacts, touch retry and simulated gamepad OK")


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Site,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/trials-and-errors/"
    errors=[]
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
            desktop=browser.new_page()
            test_desktop(desktop)
            test_editor(desktop)
            test_modes(desktop)
            desktop.close()
            mobile=browser.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
            test_touch(mobile)
            browser.close()
            assert not errors,errors
    finally:
        server.shutdown()
