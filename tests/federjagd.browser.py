"""Classic and Redemption, on a throwaway Chrome profile under the deployment prefix.

Run with python -B tests/federjagd.browser.py and Playwright with Chrome.
The ?test hook controls fixtures and inspects game state. Use browser events
for the actual inputs, including the shot just before time runs out.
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


def open_game(browser, width, height, errors, init=None, *, timed=False, touch=None):
    if touch is None:
        touch = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(12000)
    if init:
        page.add_init_script(init)
    if timed:
        page.clock.install(time=1_700_000_000)
    page.goto(URL)
    wait(page, "q?.ready")
    if timed:
        page.clock.pause_at(1_700_000_060)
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
    assert p.locator(".arsenal-card").count() == 45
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


def check_catch_pose(p):
    # Inspect a real draw, including the transforms from the hunter and arm.
    # The projectile is still airborne. No duplicate may be drawn in the paw.
    p.evaluate("""()=>{
      const {engine:g,renderer:r}=window.__FEDERJAGD_TEST__, p=g.projectiles[0];
      const paws=[], throws=[];
      for(const [name,list] of [['paw',paws],['boomerang',throws]]){
        const draw=r[name];
        r[name]=function(ctx,x,y,...args){
          const pt=ctx.getTransform().transformPoint({x,y});
          list.push([pt.x/r.dpr,pt.y/r.dpr]);
          return draw.call(this,ctx,x,y,...args);
        };
      }
      try{
        r.render(g.renderState());
        if(throws.length!==1 || Math.hypot(throws[0][0]-p.x,throws[0][1]-p.y)>.5)
          throw Error('Expected one flying boomerang at the simulated position');
        if(!paws.some(([x,y])=>Math.hypot(x-p.startX,y-p.startY)<16))
          throw Error('No paw at the throw origin just before the catch');
      }finally{delete r.paw;delete r.boomerang;}
    }""")


def timed_inputs(browser, errors):
    # Drive the browser clock, including syncClock in the input handlers.
    p = open_game(browser, 1366, 768, errors, timed=True)
    p.click("#start-classic")
    p.mouse.move(1, 300)
    p.clock.fast_forward(300)
    p.mouse.move(600, 300)
    assert check(p, "g.camera < -100")
    still_bird(p, "near")
    x, y = p.evaluate("""()=>{
      const g=window.__FEDERJAGD_TEST__.engine, t=g.targets[0];
      const mail=g.renderState().cover.find(c=>c.kind==='mail');
      t.x=t.prevX=mail.x+6;
      t.baseY=t.y=t.prevY=mail.y+mail.h/2;
      return [t.x,t.y];
    }""")
    p.clock.fast_forward(100)
    p.mouse.click(x, y)
    assert check(p, "g.renderState().mail && !g.hits && !g.score && g.shots===1")
    p.mouse.click(x-12, y)
    assert check(p, "g.score===5 && g.hits===1 && g.shots===2")
    for _ in range(5):
        p.mouse.click(420, 200)
    assert check(p, "g.ammo[0]===1")
    p.clock.fast_forward(89_500)
    p.mouse.click(*still_bird(p))
    assert check(p, "Math.abs(g.elapsed-89.9)<1e-6 && g.shots===8 && g.hits===2 && g.score===30")
    p.clock.fast_forward(120)
    assert check(p, "g.mode==='summary' && g.completed && g.elapsed===90")
    assert p.locator("#final-score").inner_text() == "30"
    assert p.locator("#final-accuracy").inner_text() == "25 %"
    p.click("#back-menu")
    assert p.locator("#classic-best").inner_text() == "30"

    p.click("#start")
    p.evaluate("""()=>{
      const {engine:g,sound}=window.__FEDERJAGD_TEST__, play=sound.play.bind(sound);
      window.catches=0;
      sound.play=(name,...args)=>{if(name==='boomReturn')window.catches++;return play(name,...args)};
      g.score=300;g.checkUnlocks();g.spawnIn=20;
    }""")

    def feedback(ready, text=None):
        status = p.locator("#feedback-status").text_content()
        meter = int(p.locator("#feedback-meter").get_attribute("aria-valuenow"))
        assert status == check(p, "g.feedback.status"), status
        assert (status == "Wurfbereit") == ready and (meter == 100) == ready, (status, meter)
        assert p.locator("#feedback-fill").evaluate("el=>parseInt(el.style.width)") == meter
        if text:
            assert status == text, status

    p.clock.fast_forward(100)
    feedback(False)
    p.clock.fast_forward(200)
    feedback(True)
    short, long = (1140, 482), (120, 150)
    p.mouse.click(*short)
    feedback(False)
    p.mouse.move(1340, 650)  # Turn across the shoulder while the throw is in flight.
    p.clock.fast_forward(300)
    assert check(p, "g.projectiles[0].returning && !window.catches")
    feedback(False)
    p.clock.fast_forward(195)
    check_catch_pose(p)
    p.clock.fast_forward(65)
    assert check(p, "!g.projectiles.length && window.catches===1 && g.nextShot>0")
    feedback(False, "Fängt auf …")
    p.mouse.click(*short)
    p.clock.fast_forward(280)
    assert check(p, "g.shots===1")
    feedback(True)
    p.mouse.click(*long)
    p.clock.fast_forward(480)
    p.clock.fast_forward(480)
    assert check(p, "g.shots===2 && g.projectiles[0].returning && g.nextShot<=0")
    feedback(False)
    p.keyboard.press("q")
    p.clock.fast_forward(400)
    p.clock.fast_forward(240)
    assert check(p, "g.weapon.id==='bow' && !g.projectiles.length && window.catches===2")
    p.keyboard.press("e")
    feedback(False)
    p.clock.fast_forward(260)
    feedback(True)
    p.mouse.move(*short)
    p.mouse.down()
    p.clock.fast_forward(480)
    p.clock.fast_forward(370)
    p.mouse.up()
    assert check(p, "g.shots===4 && g.projectiles.length===1 && window.catches===3")
    p.clock.fast_forward(450)
    p.clock.fast_forward(400)
    assert check(p, "g.shots===4 && !g.projectiles.length && window.catches===4")
    feedback(True)
    print("Panned mail cover, eighth shot at 89.9 s, boomerang HUD, switch and hold passed")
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
    # Rotate a live target, then keep it through repeated ResizeObserver-style
    # notifications. The next tap aims at the bird visible in the paused frame.
    target_id = check(p, """(() => {
      g.targets.length=0;g.spawnIn=20;
      const t=g.spawn(false,'middle');
      Object.assign(t,{x:g.width*.46,prevX:g.width*.46,vx:0,flight:'cruise'});
      return t.id;
    })()""")
    p.set_viewport_size(dict(width=height, height=width))
    wait(p, "g.mode==='paused' && g.width===innerWidth && g.height===innerHeight")
    snapshot = "[g.elapsed,g.camera,g.aim,g.targets,g.shots,g.score]"
    paused = check(p, snapshot)
    check(p, "Array.from({length:5},()=>q.resize())")
    assert check(p, snapshot) == paused
    bird = paused[3][0]
    assert bird["id"] == target_id and bird["prevY"] == bird["y"] and bird["prevX"] == bird["x"]
    p.tap("#resume")
    layout(p, "#reload,#pause,#time")
    p.touchscreen.tap(bird["x"], bird["y"])
    assert check(p, "g.shots===2 && g.hits===2 && g.score===35")
    p.tap("#pause")
    p.tap("#back-to-menu")
    assert p.locator("#classic-best").inner_text() == "0"
    p.tap("#start")
    aim = (height * .46, width * .39)  # The viewport has been rotated.
    touch("touchStart", aim)
    touch("touchCancel")
    assert check(p, "!g.shots && !g.firing && g.chargeWeapon===-1")
    p.touchscreen.tap(*still_bird(p, "normal"))
    wait(p, "g.hits===1")
    assert check(p, "g.shots===1 && q.sound.muted")
    check(p, "(g.score=300,g.checkUnlocks(),g.spawnIn=20,g.targets.length=0)")
    ready = "g.feedback.status==='Wurfbereit' && document.querySelector('#feedback-status').textContent==='Wurfbereit'"
    wait(p, ready)
    p.touchscreen.tap(*aim)
    assert check(p, "g.shots===2 && !g.firing")
    wait(p, ready)
    touch("touchStart", aim)
    wait(p, "g.shots===4")
    touch("touchCancel")
    wait(p, ready)
    assert check(p, "!g.firing && g.shots===4 && !g.projectiles.length")
    # Rotate during a real throw. Advance to the last 10 ms in one browser
    # task so sampling the paw is independent of the host's frame rate.
    p.evaluate("""()=>{
      const g=window.__FEDERJAGD_TEST__.engine;
      g.targets.length=0;g.spawnIn=20;
      g.aimAt(90,220);g.triggerDown();g.triggerUp();g.update(.2);g.pause();
    }""")
    p.set_viewport_size(dict(width=width, height=height))
    wait(p, "g.mode==='paused' && g.width===innerWidth && g.height===innerHeight")
    p.evaluate("""()=>{
      const g=window.__FEDERJAGD_TEST__.engine, b=g.projectiles[0];
      g.resume();g.aimAt(g.width-5,g.height-10);
      for(let i=0;i<4&&b.life>.01001;i++)g.update(Math.min(.4,b.life-.01));
      if(Math.abs(b.life-.01)>.0001)throw Error('Missed the catch frame');
      g.pause();
    }""")
    check_catch_pose(p)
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


def arsenal(browser, errors):
    # One kill missing from a permanent challenge. Reload without reseeding the save.
    p = open_game(browser, 390, 844, errors, """
      if (!localStorage.getItem('federjagd.v1.totals')) {
        localStorage.setItem('federjagd.v1.totals', JSON.stringify({kills:49}));
        localStorage.setItem('federjagd.v1.best','845');
      }
    """)
    p.tap("#start")
    still_bird(p, "normal")
    assert check(p, "g.hit(g.targets[0],1,'bow')")
    wait(p, "JSON.parse(localStorage.getItem('federjagd.v1.secrets')||'[]').includes('slipper_launcher')")
    p.reload()
    wait(p, "q?.ready")
    assert p.locator("#menu-best").inner_text() == "845"
    p.tap("#start")
    assert check(p, "g.weapon.id==='bow' && g.career.weapons.has('bow') && g.career.totals.kills===50")
    card = p.locator('.arsenal-card[data-weapon="35"]')
    for score in [2999, 3000]:
        check(p, f"g.score={score}, g.checkUnlocks(), q.syncUI()")
        p.tap("#open-arsenal")
        p.tap("#arsenal-nav button:last-child")
        assert p.locator(".challenge-meter").count() == 10
        assert card.locator("progress").evaluate("el => el.value===50 && el.max===50")
        assert p.locator(".arsenal-card").evaluate_all("""items => items.length===45 &&
          items.every(el=>el.scrollHeight<=el.clientHeight+2 && el.scrollWidth<=el.clientWidth+2)""")
        if score < 3000:
            assert card.is_disabled()
            p.tap("#close-arsenal")
        else:
            assert card.is_enabled()
            card.tap()
    assert check(p, "g.weapon.id==='slipper_launcher' && g.mode==='playing'")
    p.keyboard.press("e")
    assert check(p, "g.weapon.id==='bow'")
    p.keyboard.press("q")
    assert check(p, "g.weapon.id==='slipper_launcher'")
    # Keep the actual browser renderer and the compact HUD in the regression suite.
    p.set_viewport_size({"width": 320, "height": 640})
    wait(p, "g.width===320")
    p.evaluate("document.fonts.ready")
    assert p.evaluate("""() => {
      const q=window.__FEDERJAGD_TEST__,g=q.engine,r=q.renderer;
      const title=document.querySelector('#weapon-name'),symbol=document.querySelector('#weapon-symbol');
      const icons=new Set();
      q.sound.setMuted(true);
      for(const w of WEAPONS.slice(22)){
        g.start();g.spawnIn=1000;g.unlocked=REGULAR_COUNT-1;g.score=60000;
        if(w.secret)g.career.secrets.add(w.id);
        if(!g.selectWeapon(WEAPONS.indexOf(w)))throw Error('Auswahl '+w.id);
        g.update(.4);g.aimAt(85,230);g.aim.active=true;
        q.syncUI();r.render(g.renderState());
        if(title.textContent!==w.shortName||title.scrollWidth>title.clientWidth+1||!symbol.offsetWidth)
          throw Error('Anzeige '+w.id);
        icons.add(symbol.querySelector('img').src);
        g.triggerDown();g.update(.07);r.render(g.renderState());g.triggerUp();
        for(let i=0;i<14&&!g.shots;i++)g.update(.1);
        if(g.shots!==1)throw Error('Abzug '+w.id);
        for(const dt of [.035,.17,.48]){g.update(dt);r.render(g.renderState());}
        if(!g.reload())throw Error('Laden '+w.id);
        g.update(w.reload*.38);r.render(g.renderState());
      }
      return icons.size;
    }""") == 23
    p.close()
    print("Permanent unlock, round threshold, mobile Arsenal, cycling and 23 models passed")


def ultra_profiles(browser, errors):
    for width in [699, 700]:
        for touch in [False, True]:
            page = open_game(browser, width, 390, errors, touch=touch)
            for start, expected in [("#start-classic", False), ("#start", True), ("#start-classic", False)]:
                page.click(start)
                page.click("#pause")
                assert page.locator("#ultra").is_checked() == expected
                before = check(page, "[g.reducedMotion, g.shots, g.score, g.camera, g.remaining, g.ammo]")
                page.locator("#ultra").click()
                assert before == check(page, "[g.reducedMotion, g.shots, g.score, g.camera, g.remaining, g.ammo]")
                assert page.evaluate("JSON.parse(localStorage.getItem('federjagd.v1.ultra'))") != expected
                page.reload()
                wait(page, "q?.ready")
            page.close()
    print("Shared Ultra preference, reload, pause, 699/700 px, mouse and touch passed")


def main():
    errors = []
    with ThreadingHTTPServer(("127.0.0.1", 8103), Site) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel="chrome")
        try:
            ultra_profiles(browser, errors)
            timed_inputs(browser, errors)
            desktop(browser, errors)
            mobile(browser, 390, 844, errors)
            mobile(browser, 844, 390, errors)
            saves(browser, errors)
            arsenal(browser, errors)
        finally:
            browser.close()
            server.shutdown()
    assert not errors, errors
    print("No console, page or HTTP errors")


if __name__ == "__main__":
    main()
