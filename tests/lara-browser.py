"""Run with Python and Playwright. Chrome or LARA_BROWSER=firefox, isolated profiles."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIREFOX = os.getenv('LARA_BROWSER') == 'firefox'

class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # Navigating away cancels in-flight catalogue thumbnails.
            pass

    def log_message(self, *args):
        pass

# Chrome loads ES modules in parallel. The default Windows accept queue holds only five sockets.
ThreadingHTTPServer.request_queue_size = 64
server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
errors = []

def monitor(page):
    page.set_default_timeout(30000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)

def connect(page):
    page.wait_for_selector("#boot", state="hidden")
    page.evaluate("""async () => {
      window.runtime=await import('./game.js');
      window.g=runtime.game;
      window.routes=await import('../tests/lara-route.mjs');
      window.sim=await import('./simulation.js');
      window.newRoutes=await import('../tests/lara-sanctuaries.mjs');
    }""")

def click(page, act):
    page.locator('[data-act="'+act+'"]:visible').first.click()

def desktop(page):
    page.goto(base + '#spiele')
    card = page.locator('.projects [data-category="abenteuer"][data-game="lara-die-verlorene-dose"]')
    assert card.count() == 1
    card.locator("a").click()
    connect(page)
    ev = page.evaluate
    key = page.keyboard.press
    assert ev("g.mode==='menu' && runtime.renderer.getContext() instanceof WebGL2RenderingContext")
    key("ArrowRight")
    assert ev("g.index===1")
    key("ArrowLeft")
    key("Enter")
    assert ev("g.film==='intro'")
    click(page,"skip")
    page.mouse.move(560,360)
    page.mouse.down()
    page.mouse.move(670,320,steps=4)
    page.mouse.up()
    assert ev("g.s.yaw>.5")
    page.keyboard.down("w")
    page.wait_for_function("g.s.p.z>4")
    page.keyboard.up("w")
    key("Space")
    page.wait_for_function("g.s.p.y>.15")
    page.wait_for_function("g.s.p.ground")
    key("t")
    click(page,"order-wait")
    assert ev("g.s.ted.mode==='wait'")
    key("1")
    assert ev("g.s.ted.mode==='follow'")
    key("i")
    assert ev("g.mode==='inventory'")
    frozen=ev("g.s.time")
    key("ArrowRight")
    click(page,"inspect")
    click(page,"rotate")
    assert ev("g.inspect && g.spin>0 && g.s.time==="+str(frozen))
    click(page,"use")
    assert ev("g.s.p.light")
    key("Tab")
    click(page,"hint")
    key("ArrowRight")
    assert ev("g.s.used===1 && g.page===1")
    key("Escape")
    key("Escape")
    click(page,"save")
    click(page,"write1")
    saved=ev("JSON.stringify(g.read(1).p)")
    page.reload()
    connect(page)
    key("ArrowRight")
    key("Enter")
    click(page,"load1")
    assert ev("g.s.id===1 && g.s.used===1 && g.s.p.light")
    assert ev("JSON.stringify(g.read(1).p)") == saved
    # Drive the actual simulation at its fixed rate, bypassing only real-time waiting.
    # No level geometry changes, position writes or puzzle-state patches.
    for chapter in range(1,15):
        result=ev("""id=>{
          if(id===1)g.begin(1);else runtime.action(g,'continue');
          if(g.level.id!==id)throw Error('progression');
          runtime.draw(.016);
          const result=id>8?newRoutes.expedition(g,()=>{
            runtime.action(g,'inventory');runtime.action(g,'cat1');runtime.action(g,'combine');
            if(!g.s.locks.some(a=>a.seal))throw Error('combine crown');
            runtime.action(g,'resume');
          }):routes.play(g,kind=>{
            if(kind==='combine'){
              runtime.action(g,'inventory');runtime.action(g,'cat1');runtime.action(g,'combine');
              if(!g.s.locks.some(a=>a.seal))throw Error('combine');
              runtime.action(g,'resume');
            }else{
              if(g.film!=='final')throw Error('opening');
              runtime.draw(.016);g.skip();
            }
          });
          if(!g.film)throw Error('missing finale');
          runtime.draw(.016);g.skip();
          if(g.mode!=='report'||g.s.locks.some(a=>a.called&&!a.through))throw Error('chapter end or cat hatch');
          return result
        }""",chapter)
        assert result["areas"] == ev('g.level.areas.length') and result["finds"]==5 and result["solved"]==3, result
        print(result,flush=True)
    assert ev("g.profile.collection.length===70 && g.profile.unlocked===14")
    click(page,"villa")
    result=ev("routes.villa(g)")
    assert len(result[0])==12 and result[1]>0
    assert ev("JSON.parse(localStorage.getItem('lara.dose.v1.profile')).best>0")
    print("Villa, timed course and collection OK",flush=True)
    ev("""()=>{
      g.begin(4);
      const {go,run,hit}=routes.driver(g);
      go(0,10,{crouch:true});go(5,10,{crouch:true});go(5,12,{crouch:true});run(70,{crouch:true});
      hit('flood',{crouch:true});run(330);
      go(5,14.6);go(0,14.6);go(0,15.43);hit('climb');run(203,{y:1});
      go(0,17.2);go(-18,17.2);go(-18,25,{crouch:true});run(105,{crouch:true});
      go(-18,29.7,{crouch:true});
      if(!g.s.p.dive||g.s.p.air>=100)throw Error('no dive in overflow');
      const air=g.s.p.air;
      runtime.draw(.016);g.save(3);g.home();runtime.action(g,'load3');
      if(!g.s.p.dive||g.s.p.air!==air||!g.s.locks[0].done)throw Error('canal save');
      const d=routes.driver(g);
      d.hit('cog',{crouch:true});d.go(-18,32.45);d.hit('climb');
      for(let n=0;n<240&&(g.s.p.climb||g.s.p.pull);n++)d.run(1,{y:1});
      d.go(-18,36.5);d.go(-11,36.5);
      if(!g.s.locks[1].cog||g.s.p.y!==0)throw Error('canal return');
      runtime.draw(.016);
    }""")
    print("Chapter 4 underwater slot, cog and west return OK",flush=True)
    # Save in the middle of pushing, then load through the menu and finish the lock.
    ev("""()=>{
      const old=sim.start(1,null,1);delete old.layoutVersion;g.begin(1,null,old);const {go,hit,run}=routes.driver(g);
      go(-7,9.5);hit('lever');go(0,9.5);go(0,15);go(7,15);hit('lever2');
      go(0,15);go(0,24);go(4,30.4);hit('climb');run(125,{y:1});go(0,33);go(0,36.6);go(4,36.6);hit('block');
      g.save(2);g.home();runtime.action(g,'load2');
      if(g.s.locks[1].dial!==1||g.level.locks[1].solid.x!==5||!g.s.locks[0].done)throw Error('save');
      const d=routes.driver(g);d.go(5,36.6);d.hit('block');d.go(6,36.6);d.hit('block');
      if(!g.s.locks[1].done)throw Error('resume');
    }""")
    ev("""()=>{
      g.begin(7,null,sim.start(7,null,1));const {go,run,hit}=routes.driver(g);
      go(0,10,{crouch:true});go(-6,10,{crouch:true});go(-6,12,{crouch:true});run(70,{crouch:true});
      if(!g.s.p.dive)throw Error('dive');
      hit('drain',{crouch:true});run(99);
      const water=g.level.pools[0].y;g.save(3);g.home();runtime.action(g,'load3');
      if(Math.abs(g.level.pools[0].y-water)>.001)throw Error('water state');
      runtime.draw(.016)
    }""")
    print("Manual save, reload, gates, stone and changing water OK",flush=True)
    ev("""()=>{
      // A completed v1 slot from the first campaign leads into the continuation.
      const old=sim.start(8,null,1);delete old.layoutVersion;
      old.reported=true;old.escape=true;old.found=[35,36,37,38,39];
      old.locks.forEach(a=>a.done=true);
      localStorage.setItem('lara.dose.v1.3',JSON.stringify(old));
      runtime.action(g,'load3');
      if(g.mode!=='report'||!document.querySelector('[data-act=continue]'))throw Error('legacy report');
      runtime.action(g,'continue');
      if(g.s.id!==9||g.read(3).found.length!==5)throw Error('legacy slot overwritten');
    }""")
    ev("""()=>{
      g.begin(3,null,sim.start(3,null,1));
      const {go,run}=routes.driver(g);
      go(2,7.47);run(1,{jump:1,y:1});run(43,{grip:1,y:1});run(32,{x:1});
      if(!g.s.p.hang)throw Error('no grip');
      for(let i=0;i<12;i++)g.world.update(1,.06,runtime.camera);
      const palms=g.world.hero.limbs.map(l=>l.hand.getWorldPosition(new THREE.Vector3()));
      if(palms.some(h=>Math.abs(h.y-2.65)>.012||Math.abs(h.z+8)>.012))throw Error('hand positions');
      run(1,{drop:1});run(64);if(g.s.p.hang||!g.s.p.ground)throw Error('drop');
      g.begin(6,null,sim.start(6,null,1));
      const r=routes.driver(g);
      r.go(4,7.4);r.hit('climb');r.run(125,{y:1});r.go(0,10);r.go(0,14.4);r.run(54);r.go(-6,14);
      for(let i=0;i<3;i++)r.hit('rope');
      r.go(0,17);r.go(5,17);r.go(5,24);r.go(0,30.4);r.hit('climb');r.run(125,{y:1});r.go(0,33);
      r.go(0,37);r.go(4,37.6);r.hit('timer');r.run(1400);
      if(g.s.locks[1].done||g.level.gates.find(b=>b.k===1&&!b.side).base>0)throw Error('expired door');
      r.hit('timer');if(!g.s.locks[1].time)throw Error('retry');
    }""")
    print("Hand contacts, release and timer retry OK",flush=True)
    ev("""()=>{
      g.begin(1,null,sim.start(1,null,1));const {go,run}=routes.driver(g);
      run(490,{y:1,run:true});
      if(g.s.p.z>=22||g.s.p.z<20)throw Error('gate collision');
      g.s.yaw=Math.PI;
      for(let j=0;j<30;j++)g.world.camera(runtime.camera,1/60);
      if(-runtime.camera.position.z>21.7)throw Error('camera through door');
      g.home()
    }""")
    click(page,'select3')
    click(page,'choose')
    assert ev("g.items.length===70")
    click(page,'next')
    click(page,'inspect')
    click(page,'back')
    assert ev("g.mode==='menu'")
    ev("""()=>{
        window.mockPad={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
        Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[mockPad]});
        mockPad.buttons[15].pressed=true;
    }""")
    page.wait_for_function("g.index===1")
    ev("mockPad.buttons[15].pressed=false;mockPad.buttons[0].pressed=true")
    page.wait_for_function("g.mode==='load'")
    ev("mockPad.buttons[0].pressed=false;mockPad.buttons[1].pressed=true")
    page.wait_for_function("g.mode==='menu'")
    ev("mockPad.buttons[1].pressed=false;g.begin(3);mockPad.axes=[.8,-.2,.6,0]")
    page.wait_for_function("g.s.p.x>.35 && g.s.yaw>.09")
    print("Simulated gamepad selection and sticks OK",flush=True)

def mobile(page):
    page.goto(base+"lara-die-verlorene-dose/")
    connect(page)
    page.locator("#chosen").tap()
    page.locator('[data-act=skip]').tap()
    page.wait_for_selector('#stick', state='visible')
    page.locator('#shortcuts [data-act=ted]').tap()
    page.locator('[data-act=order-wait]').tap()
    assert page.evaluate("g.s.ted.mode==='wait'")
    page.locator('#pad [data-key=KeyR]').tap()
    page.wait_for_function('g.s.p.roll>0')
    page.wait_for_function('g.s.p.roll===0')
    cd=None if FIREFOX else page.context.new_cdp_session(page)
    def touch(kind,points):
        if cd is None:
            # Firefox has no CDP. Keep real touchscreen taps, use its pointer path for the two drags.
            if kind == "End":
                page.mouse.up()
            else:
                page.mouse.move(*points[0][:2])
                if kind == "Start":
                    page.mouse.down()
            return
        cd.send("Input.dispatchTouchEvent",{"type":"touch"+kind,"touchPoints":[{"x":x,"y":y,"id":i} for i,(x,y) in enumerate(points)]})
    b=page.locator("#stick").bounding_box()
    x,y=b["x"]+b["width"]/2,b["y"]+b["height"]/2
    touch("Start",[(x,y)])
    touch("Move",[(x,y-50)])
    page.wait_for_function("g.s.p.z>7")
    touch("End",[])
    touch("Start",[(270,305)])
    touch("Move",[(335,285)])
    touch("End",[])
    assert page.evaluate("g.s.yaw>.2")
    page.locator('[data-key=Space]').tap()
    page.wait_for_function("g.s.p.y>.12")
    page.locator('#shortcuts [data-act=inventory]').tap()
    page.locator('[data-act=cat4]').tap()
    page.locator('[data-act=use]').tap()
    assert page.evaluate("g.mode==='book'")
    click(page,'resume')
    page.evaluate("""()=>{
        g.begin(3,null,sim.start(3,null,1));const {go,hit,run}=routes.driver(g);
        go(0,7.45);hit('climb');run(125,{y:1});go(0,14.55);run(48);go(-6,14.5);
    }""")
    page.locator("#glyphPad [data-key=ArrowRight]").tap()
    page.wait_for_function("g.s.locks[0].dial===1")
    page.locator("#pad [data-key=KeyE]").tap()
    page.wait_for_function("g.s.locks[0].seq===1")
    page.set_viewport_size({"width":844,"height":390})
    page.locator('#shortcuts [data-act=pause]').tap()
    assert page.evaluate("g.mode==='pause' && document.documentElement.scrollWidth<=innerWidth")
    print("Touch controls, camera and portrait/landscape OK",flush=True)

try:
    with sync_playwright() as api:
        if FIREFOX:
            browser = api.firefox.launch(headless=True, firefox_user_prefs={
                'webgl.force-enabled': True, 'gfx.webrender.software': True})
        else:
            browser = api.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        page=browser.new_page(viewport={"width":1160,"height":680})
        monitor(page)
        desktop(page)
        page.close()
        phone=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=not FIREFOX)
        monitor(phone)
        mobile(phone)
        browser.close()
    assert not errors,errors
    print("Browser checks passed.")
finally:
    server.shutdown()
