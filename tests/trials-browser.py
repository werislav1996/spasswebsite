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
    assert page.locator("#timer").text_content()=="00:09.487"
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
    press(page,"ride:1")
    ready(page)
    page.keyboard.down("w")
    page.wait_for_selector('[data-act=watch]',timeout=15000)
    page.keyboard.up("w")
    assert "Test" in page.locator(".dialog .kicker").text_content()
    press(page,"leave")
    assert page.locator('[data-act^="ride:"]').count()==2
    print("Editor, undo/redo, JSON round trip, test ride and saved custom route to finish OK")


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
    assert ["1. Spieler 1", "2. Spieler 2"] == [
        row.split(" · ")[0] for row in page.locator(".dialog .spread b").all_text_contents()
    ]
    press(page,"leave")
    press(page,"home")
    press(page,"quick")
    for i in range(8):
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
    print("Local two-player results, eight skill challenges and all eight rendered worlds OK")


def touch_point(page,key,i):
    r=page.locator(f'#touch [data-key="{key}"]').bounding_box()
    return {"x":r["x"]+r["width"]/2,"y":r["y"]+r["height"]/2,"id":i}


def test_touch(page):
    setup(page)
    press(page,"career")
    press(page,"start")
    ready(page)
    cdp=page.context.new_cdp_session(page)
    gas,left=touch_point(page,"gas",1),touch_point(page,"left",2)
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


def test_skill_results(browser,control,hz,width,height):
    # Drive the real frame loop (including WebGL and audio) at controlled
    # timestamps, observing writes without modifying the saved values.
    touch=control=="touch"
    page=browser.new_page(viewport={"width":width,"height":height},is_mobile=touch,has_touch=touch)
    page.add_init_script("""
      localStorage['te.2.skills'] ??= JSON.stringify({jump:13.5});
      const save=Storage.prototype.setItem;
      window.skillWrites=0;
      Storage.prototype.setItem=function(key,value){
        if(key==='te.2.skills') window.skillWrites++;
        return save.call(this,key,value);
      };
      const pending=[];
      let now=0;
      window.requestAnimationFrame=fn=>pending.push(fn);
      window.advance=([ticks,hz])=>{
        for(let i=0;i<ticks;i+=240/hz){
          now+=1000/hz+1e-6; // stay just above the tick boundary despite float rounding
          for(const fn of pending.splice(0)) fn(now);
          if(document.body.dataset.screen==='result') break;
        }
      };
    """)
    setup(page)
    if touch:
        cdp=page.context.new_cdp_session(page)
    if control=="gamepad":
        page.evaluate("""()=>{
          window.pad={buttons:Array.from({length:17},()=>({value:0,pressed:false})),axes:[0,0]};
          Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
        }""")

    def advance(ticks):
        assert ticks%(240//hz)==0
        page.evaluate("args=>advance(args)",[ticks,hz])

    def drive(ticks,*buttons):
        if touch:
            pts=[touch_point(page,key,i+1) for i,key in enumerate(buttons)]
            if pts:
                cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":pts})
            assert page.locator("#touch .down").count()==len(pts)
            advance(ticks)
            if pts:
                cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        elif control=="gamepad":
            page.evaluate("""buttons=>{
              pad.buttons[7].value=+buttons.includes("gas");
              pad.buttons[6].value=+buttons.includes("brake");
              pad.axes[0]=buttons.includes("right")-buttons.includes("left");
            }""",buttons)
            advance(ticks)
            page.evaluate("pad.buttons[7].value=pad.buttons[6].value=pad.axes[0]=0")
        else:
            keys={"gas":"w","brake":"s","right":"d","left":"a"}
            for key in buttons:
                page.keyboard.down(keys[key])
            advance(ticks)
            for key in buttons:
                page.keyboard.up(keys[key])

    # Same inputs at each refresh rate. Round input edges to whole 30 Hz
    # frames (8 physics steps). The Node tests use the exact 240 Hz references.
    def approach(turbo,precision):
        if turbo:
            drive(128,"gas","right")
            drive(96,"right")
            drive(120,"gas","right")
        if precision:
            drive(80 if turbo else 544,"gas")
            advance(256 if turbo else 168)
            drive(40,"left")
            advance(240 if turbo else 208)
        else:
            drive(136 if turbo else 744,"gas")

    press(page,"quick")
    for turbo in [False,True]:
        if turbo:
            press(page,"home")
            press(page,"garage")
            press(page,"bike:-1")
            assert "Ted Turbo" in page.locator("h2").text_content()
            press(page,"home")
            press(page,"quick")
        for skill,expected in [(6,85 if turbo else 100),(7,86 if turbo else 92)]:
            press(page,f"skill:{skill}")
            advance(192)
            assert page.locator("#timer").text_content()=="00:30.000"
            assert page.locator("#metric").is_visible() and page.locator("#message").is_visible()
            before=page.evaluate("skillWrites")
            approach(turbo,skill==6)
            assert before==page.evaluate("skillWrites")
            assert page.locator("#points").text_content()=="0/100"
            if skill==6:
                assert page.locator("#timer").text_content()=="00:26.000"
                assert page.locator("#message").is_visible()
                advance(1200)
            else:
                drive(1360,"brake")
            headings=page.locator(".dialog h3").all_text_contents()
            best=100 if skill==6 else 92
            assert headings==["0 Fehler",f"{expected} Punkte · Rekord {best}"],(control,hz,skill,turbo,headings)
            assert page.evaluate("skillWrites")==before+1
            if control=="keyboard" and not turbo:
                timer=page.locator("#timer").text_content()
                press(page,"watch")
                advance(1920)
                assert page.locator(".dialog h3").all_text_contents()==headings
                assert page.locator("#timer").text_content()==timer
                assert page.evaluate("skillWrites")==before+1
                if skill==6:
                    press(page,"restart")
                    approach(False,True)
                    page.keyboard.press("r")
                    drive(7200,"brake")
                    assert "0 Punkte · Rekord 100" in page.locator(".dialog h3").all_text_contents()
                    assert page.locator("#timer").text_content()=="00:00.000"
                    assert page.evaluate("skillWrites")==before+2
                    # R in the result restarts the clock. R during play keeps it.
                    # This 1624-step exit reaches the finish exactly at tick 7200.
                    page.keyboard.press("r")
                    drive(5576,"brake")
                    page.keyboard.press("r")
                    drive(552,"gas")
                    advance(160)
                    drive(40,"left")
                    advance(872)
                    assert page.locator("#timer").text_content()=="00:00.000"
                    assert page.locator("#points").text_content()=="92/100"
                    advance(432)
                    assert "92 Punkte · Rekord 100" in page.locator(".dialog h3").all_text_contents()
                    assert page.evaluate("skillWrites")==before+3
            press(page,"leave")
    page.reload()
    press(page,"quick")
    assert page.evaluate("JSON.parse(localStorage['te.2.skills'])")=={"jump":13.5,"precision":100,"braking":92}
    assert not page.evaluate("localStorage['te.2.career'] || localStorage['te.2.times']")
    for i,record in [(6,100),(7,92)]:
        assert f"Rekord {record} Punkte" in page.locator(f'[data-act="skill:{i}"]').text_content()
    page.close()
    print(f"Both skills to result and reload on Starter 125 and Ted Turbo, {control}, {hz} Hz, {width}x{height} OK")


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
            mobile.close()
            test_skill_results(browser,"keyboard",30,1366,768)
            test_skill_results(browser,"touch",60,390,844)
            test_skill_results(browser,"gamepad",120,844,390)
            browser.close()
            assert not errors,errors
    finally:
        server.shutdown()
