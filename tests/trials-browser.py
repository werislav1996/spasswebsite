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
    assert "00:09.487" in page.locator(".dialog").inner_text()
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
    print("288 physics replays, menus, controls, checkpoint, crash, medal, unlock, replay and ghost OK")


def test_editor(page):
    press(page,"editor")
    def tool(name):
        page.locator(f'[data-ed="{name}"]').click()
    def save_as(name):
        page.locator("input.name").fill(name)
        tool("save")
        return page.evaluate("JSON.parse(localStorage.getItem('te.2.custom')).at(-1)")
    for k in ["w","t","k","v","p"]:
        tool("tool-"+k)
        page.locator("#editor").click(position={"x":450,"y":45})
    tool("undo")
    tool("save")
    assert page.evaluate("JSON.parse(localStorage.getItem(\'te.2.custom\'))[0].parts.length")==7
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


def test_tour(browser):
    # Fresh, isolated browser profiles. Never read a player's actual records.
    page=browser.new_page(viewport={"width":1366,"height":768})
    setup(page)
    old = json.loads((ROOT/"tests/trials-classic-routes.json").read_text(encoding="utf-8"))
    assert old[0]["ticks"]==2127
    legacy=page.evaluate("""routes=>{
      const failures=[];
      for (const r of routes) {
        const s=TrialPhysics.create({...ClassicTrialData.tracks[r.id],classic:true},ClassicTrialData.bikes[r.bike]);
        for (const [n,...cmd] of r.seq)for(let j=0;j<n;j++)TrialPhysics.step(s,...cmd);
        if(!s.finished||s.faults||s.ticks!==r.ticks)failures.push(r.id);
      }
      localStorage.removeItem('te.2.settings'); // setup() visited the new version in this isolated profile
      const doc=TrialEditor.create().doc;
      doc.version=1; doc.name='Alte Garage';
      const old={settings:{who:2,bike:0,paints:{0:'#ec2827'},sound:false},
        career:{0:true},custom:[doc],skills:{jump:14,'trick-0':4},
        times:{0:{who:0,bike:0,paint:'#ff690f',medal:3,faults:0,ticks:2127,time:2127/240,log:[[0,1,0,0]]}}};
      for(const [key,value] of Object.entries(old))localStorage.setItem('te.1.'+key,JSON.stringify(value));
      return {failures,old};
    }""",old)
    assert not legacy["failures"],legacy["failures"]
    page.reload()
    page.wait_for_selector(".nav")
    assert "LARA" in page.locator(".profile").inner_text().upper()
    assert page.evaluate("""()=>JSON.parse(localStorage['te.2.career'])[0]&&
      TrialEditor.compile(JSON.parse(localStorage['te.2.custom'])[0]).classic&&
      !TrialEditor.compile(TrialEditor.create().doc).classic""")
    press(page,"times")
    page.locator("summary").click()
    assert "00:08.862" in page.locator(".archive").inner_text()
    assert "4 Saltos" in page.locator(".archive").inner_text()
    press(page,"archive:0")
    page.wait_for_function("document.body.dataset.screen==='replay'")
    page.wait_for_selector("summary",timeout=30000)
    assert page.locator("#timer").text_content()=="00:08.862"
    assert page.evaluate("""old=>Object.keys(old).every(k=>JSON.stringify(JSON.parse(localStorage['te.1.'+k]))===JSON.stringify(old[k]))""",legacy["old"])
    assert not page.evaluate("localStorage['te.2.times']")
    # Earn star number three through the real result screen.
    page.evaluate("localStorage['te.2.times']=JSON.stringify({1:{star:true},2:{star:true}})")
    page.reload()
    press(page,"quick")
    press(page,"mode:single")
    press(page,"track:0")
    press(page,"start")
    ready(page)
    page.evaluate("""()=>{for(const code of ['KeyW','KeyS','KeyA','KeyD'])document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));}""")
    page.wait_for_timeout(320)
    assert page.locator("#timer").text_content()=="00:00.000"
    for key in ["a","d","s"]:
        page.keyboard.up(key)
    page.keyboard.down("w")
    page.wait_for_selector(".badge",timeout=30000)
    page.keyboard.up("w")
    r=page.evaluate("JSON.parse(localStorage['te.2.times'])[0]")
    assert r["physicsVersion"]==r["trackVersion"]==2 and r["trackId"]==0 and r["star"]
    assert "Werkstattschlüssel freigeschaltet" in page.locator(".dialog").inner_text()
    press(page,"challenge")
    ready(page)
    page.keyboard.press("Escape")
    press(page,"leave")
    press(page,"quick")
    press(page,"home")
    press(page,"garage")
    press(page,"gear:0")
    assert page.evaluate("JSON.parse(localStorage['te.2.settings']).gear")==0
    page.evaluate("""()=>{let data=JSON.parse(localStorage['te.2.times']);
        for(let i=3;i<6;i++)data[i]={star:true};localStorage['te.2.times']=JSON.stringify(data)}""")
    page.reload()
    press(page,"garage")
    assert page.locator(".swatch").count()==7
    page.close()
    # Storage failure must allow starting and riding.
    page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error("Blocked")}});""")
    setup(page)
    press(page,"career")
    press(page,"start")
    ready(page)
    assert page.locator("#contract").is_visible()
    page.keyboard.down("w")
    page.wait_for_function("document.getElementById('timer').textContent>'00:00.350'")
    page.keyboard.up("w")
    page.close()
    print("Classic replays, migration, legacy editor, opposed inputs, rewards, direct ghost and blocked storage OK")


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Site,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/trials-and-errors/"
    errors=[]
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
            test_tour(browser)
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
