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
    def do_GET(self):
        if not self.path.startswith("/spasswebsite/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/spasswebsite")
        try:
            return super().do_GET()
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            # Chrome cancels pending catalogue thumbnails when it follows the game link.
            return

    def log_message(self, *args):
        pass


def shot(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".jpg"), quality=88)


def click(page, name):
    page.locator(f'[data-cmd="{name}"]:visible').first.click()


def ready(page, screen):
    page.wait_for_function("s => window.seriousTed?.screen === s", arg=screen)


def open_game(browser, mobile=False, reduced=False):
    page = browser.new_page(viewport={"width": 844 if mobile else 1280, "height": 390 if mobile else 720},
                            has_touch=mobile, is_mobile=mobile,
                            reduced_motion="reduce" if reduced else "no-preference")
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
    p.locator("#menu a").click()
    p.locator('[data-game="serious-ted"] a.project').first.click()
    p.wait_for_selector("#menu")
    p.goto(url)
    ready(p,"home")
    assert p.locator("#menu > *").count() == 11
    for tab in [2,3,4]:
        click(p,f"archive-{tab}")
        ready(p,"net")
        if tab != 4:
            click(p,"next")
            p.wait_for_selector("#preview")
        click(p,"back")
        ready(p,"home")
    click(p, "options")
    p.locator('[data-opt="auto"]').check()
    click(p, "back")
    click(p, "scores")
    for mode in ["survival","rush","campaign"]:
        click(p,"ranking-"+mode)
    click(p,"back")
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
    paused_at = p.evaluate("seriousTed.g.time")
    p.wait_for_timeout(240)
    assert p.evaluate("seriousTed.g.time")==paused_at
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
    assert p.evaluate("seriousTed.settings.auto")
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
    for i in range(26):
        p.keyboard.press(str((i+1) % 10) if i < 10 else f"Shift+Digit{(i-9)%10}" if i<20 else f"Alt+Digit{i-19}")
        p.wait_for_function("i => seriousTed.g.p.weapon === i && !seriousTed.g.p.cool", arg=i)
        shots = p.evaluate("seriousTed.g.shots")
        p.mouse.click(610, 330)
        p.wait_for_function("n=>seriousTed.g.shots>n", arg=shots)
        shot(p, f"gun-{i}")
        if i == 20:
            p.mouse.click(620,345,button="right")
            p.wait_for_selector("#scope:visible")
            shot(p,"scope")
            p.mouse.click(620,345,button="right")
            p.wait_for_selector("#scope",state="hidden")
        p.wait_for_function("!seriousTed.g.p.select || seriousTed.g.p.select < 0.82")
        if SHOTS:
            p.wait_for_timeout(220)
            shot(p, f"rest-{i}")
    for i in range(29):
        p.keyboard.press("e")
        p.wait_for_function("n=>seriousTed.g.enemies[0]?.id===n", arg=(i+1) % 29)
        p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
    assert not errors, errors
    p.close()


def encounters(browser):
    # Deliberately fast-forward to each scene with the simulation API. Exercise the actual renderer and UI there.
    p = open_game(browser)
    for mission, area, kind in [(0,0,"bait"),(3,1,"guard"),(4,1,"ride"),(6,1,"escape"),(7,1,"generator"),(2,2,"boss")]:
        click(p,"campaign")
        click(p,f"brief-{mission}")
        click(p,"launch")
        ready(p,"play")
        p.evaluate("""([area,kind])=>{
          const g=seriousTed.g;
          g.p.power[3]=60;
          const c=g.map.centres[area];
          g.p.x=c.x;g.p.z=c.z+40;
          g.enemies.length=0;ST.enter(g,area);
          for(let i=0;i<2000;i++){
            if(g.task?.kind===kind || (kind==='boss'&&g.enemies.some(e=>e.t.boss)))break;
            for(const e of [...g.enemies])ST.hit(g,e,1e5);
            if(g.task){
              if(g.task.kind==='generator')ST.damageCore(g,500);
              Object.assign(g.p,{x:g.task.x,z:g.task.z,y:g.map.height(g.task.x,g.task.z)+1.68});
            }
            ST.update(g,{use:true},.025);
          }
          const a=g.task||g.enemies.find(e=>e.t.boss);
          if(!a||kind!=='boss'&&a.kind!==kind)throw Error('Missing '+kind);
          g.p.x=a.x;g.p.z=a.z+(kind==='escape'?10:15);g.p.y=g.map.height(g.p.x,g.p.z)+1.68;
          g.p.pitch=Math.atan2(a.y-g.p.y,ST.dist(a,g.p));g.p.yaw=0;
        }""",[area,kind])
        p.wait_for_timeout(350)
        shot(p,f"task-{kind}")
        if kind == "bait":
            p.evaluate("""()=>{
              const g=seriousTed.g,r=g.map.rooms[0];
              r.open=true;g.p.x=r.x;g.p.z=r.z;
            }""")
            p.wait_for_function("seriousTed.g.map.rooms[0].found")
            p.keyboard.press("e")
            p.wait_for_function("seriousTed.g.map.rooms[1].open")
        if kind == "boss":
            p.evaluate("seriousTed.g.enemies.find(e=>e.t.boss).hp*=.25")
            p.wait_for_function("seriousTed.g.enemies.some(e=>e.phase===3)")
        p.evaluate("seriousTed.pause()")
        click(p,"home")
    p.reload()
    ready(p,"home")
    click(p,"archive-4")
    assert "Fischli im Heustock" in p.locator("#dialog").inner_text()
    click(p,"back")
    click(p,"single")
    click(p,"continue")
    ready(p,"play")
    p.evaluate("delete seriousTed.g.p.power[3]; ST.hurt(seriousTed.g,10000,seriousTed.g.p)")
    ready(p,"result")
    click(p,"retry")
    ready(p,"play")
    assert p.evaluate("seriousTed.g.p.hp>0")
    p.evaluate("""()=>{
      const g=seriousTed.g;
      g.enemies.length=0;g.cleared=3;g.area=2;g.p.x=g.map.exit.x;g.p.z=g.map.exit.z;
    }""")
    p.keyboard.press("e")
    ready(p,"result")
    assert "/5 Geheimnisse" in p.locator("#dialog").inner_text()
    assert p.evaluate("ST.storage.read('victories',[]).includes(2)")
    assert not errors, errors
    p.close()


def new_routes(browser, mobile=False):
    p = open_game(browser, mobile)
    for mission in (5, 6):
        click(p, "campaign")
        click(p, f"brief-{mission}")
        click(p, "launch")
        ready(p, "play")
        p.evaluate("""() => {
          const g = seriousTed.g, c = g.map.centres[1];
          g.enemies.length = 0;
          g.p.power[3] = 90;
          Object.assign(g.p, {x:c.x,z:c.z+40,y:1.68});
          ST.enter(g,1);
          const target = g.map.stations[1] || g.task;
          Object.assign(g.p, {x:target.x,z:target.z+2});
        }""")
        if mobile:
            p.locator('[data-key="use"]').tap()
        else:
            p.keyboard.press("e")
        if mission == 5:
            p.wait_for_function("seriousTed.g.task.started && seriousTed.g.task.id === 1")
            p.wait_for_function("document.getElementById('mission').innerText.includes('LP')")
            shot(p, "sluice-"+str(mobile))
            p.evaluate("""() => {
              const g=seriousTed.g;
              for(let j=0;j<280&&!g.defended.length;j++){
                for(const e of [...g.enemies])ST.hit(g,e,1e5);
                ST.update(g,{},.025);
              }
            }""")
            label = "1/3 Schleusen"
        else:
            p.wait_for_function("seriousTed.g.task.kind === 'escape'")
            p.evaluate("""() => {
              const g=seriousTed.g;
              Object.assign(g.p,{x:g.task.x,z:g.task.z});
              ST.update(g,{},.025);
            }""")
            p.wait_for_function("seriousTed.g.flight")
            label = "Verladestege"
        p.reload()
        ready(p, "home")
        click(p, "single")
        assert label in p.locator("#dialog").text_content(), p.locator("#dialog").inner_text()
        click(p, "continue")
        ready(p, "play")
        if mission == 5:
            assert p.evaluate("seriousTed.g.defended.join() === '1' && !seriousTed.g.task.started")
            if mobile:
                p.locator('[data-key="net"]').tap()
            else:
                p.keyboard.press("Tab")
            ready(p, "net")
            click(p, "tab-1")
            assert p.locator('#map circle[fill="#51fa8c"]').count() == 1
            assert p.locator("#map").bounding_box()["height"] >= p.viewport_size["height"] * .4
            assert p.locator("#map text").count() == 3
            shot(p, "sluice-map-"+str(mobile))
            click(p, "back")
        else:
            assert p.evaluate("seriousTed.g.flight && seriousTed.g.task.leg===2")
            p.wait_for_function("document.getElementById('mission').textContent.includes('Steg')")
            shot(p, "runways-"+str(mobile))
            p.evaluate("seriousTed.g.task.deadline=seriousTed.g.time")
            ready(p, "result")
            assert "Fluchtzeit" in p.locator("#dialog").inner_text()
            click(p, "retry")
            ready(p, "play")
            assert p.evaluate("seriousTed.g.flight && seriousTed.g.task.deadline-seriousTed.g.time>9")
        if mobile:
            p.set_viewport_size({"width": 390, "height": 844})
            p.wait_for_timeout(240)
            shot(p, f"portrait-route-{mission}")
            p.set_viewport_size({"width": 844, "height": 390})
        assert p.evaluate("""() => {
          const r=document.getElementById('mission').getBoundingClientRect();
          return r.x>=0 && r.right<=innerWidth && r.bottom<=innerHeight;
        }""")
        p.evaluate("seriousTed.pause()")
        click(p, "home")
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


def cannon_input(browser, mobile=False):
    p = open_game(browser, mobile, reduced=mobile)
    assert p.evaluate("seriousTed.settings.motion") == (not mobile)
    # Observe the actual camera, launched projectile and audio output. Never drive
    # the trigger or advance time from this probe.
    p.evaluate("""() => {
      seriousTed.settings.music=0;
      const create=AudioContext.prototype.createDynamicsCompressor;
      AudioContext.prototype.createDynamicsCompressor=function(){
        const node=create.call(this);
        if(!window.meter){
          const meter=this.createAnalyser(), samples=new Float32Array(meter.fftSize);
          node.connect(meter);
          window.meter=()=>{
            meter.getFloatTimeDomainData(samples);
            return Math.sqrt(samples.reduce((n,x)=>n+x*x,0)/samples.length);
          };
        }
        return node;
      };
      const effects=ST.effects, trigger=ST.trigger;
      window.probe={shots:[],kick:0};
      // A frame can contain several substeps and outlast the 66 ms flash.
      ST.trigger=(g,input,dt)=>{
        trigger(g,input,dt);
        if(probe.shots.length<g.shots) {
          const shot=g.actions[42];
          probe.shots.push({charge:shot.charge,radius:g.bullets.at(-1)?.radius,flash:g.p.flash});
        }
      };
      ST.effects=(...args)=>{
        const fx=effects(...args), tick=fx.tick;
        fx.tick=(g,dt,t,cam)=>{
          tick(g,dt,t,cam);
          if(!g || g.p.weapon!==21 || !g.shots)return;
          probe.kick=Math.max(probe.kick,Math.abs(cam.rotation.x-g.p.pitch));
        };
        return fx;
      };
    }""")
    if mobile:
        p.locator('#menu [data-cmd="lab"]').tap()
        p.locator('[data-key="wheel"]').tap()
        p.locator('[data-cmd="equip-21"]').tap()
        session = p.context.new_cdp_session(p)
        rect = p.locator('[data-key="fire"]').bounding_box()

        def finger(kind):
            points = []
            if kind in ("Start", "Move"):
                x = rect["x"] + rect["width"]/2 - (160 if kind == "Move" else 0)
                points = [{"x": x, "y": rect["y"] + rect["height"]/2, "id": 1}]
            session.send("Input.dispatchTouchEvent", {"type": "touch"+kind, "touchPoints": points})

        down, up = lambda: finger("Start"), lambda: finger("End")
    else:
        click(p, "lab")
        p.keyboard.press("Alt+Digit2")
        down, up = p.mouse.down, p.mouse.up
    p.wait_for_function("seriousTed.g.p.weapon===21 && !seriousTed.g.p.cool && seriousTed.g.time>.8")
    down()
    p.wait_for_function("seriousTed.g.p.charge>.3 && meter()>.002")
    if mobile:
        finger("Cancel")
    else:
        p.evaluate("window.dispatchEvent(new Event('blur'))")
        ready(p, "pause")
        up()
    p.wait_for_timeout(250)
    assert p.evaluate("!seriousTed.g.p.charge && !seriousTed.g.shots && meter()<.002")
    if not mobile:
        click(p, "resume")
        ready(p, "play")

    down()
    if mobile:
        # Manual release has priority even when automatic fire sees a target.
        assert p.evaluate("!!ST.aim(seriousTed.g,.135)")
        p.evaluate("seriousTed.settings.auto=true")
        finger("Move")  # Slide off the button while held.
    p.wait_for_function("seriousTed.g.p.charge>.11")
    up()
    p.wait_for_function("probe.shots.length===1")
    p.evaluate("seriousTed.settings.auto=false")
    assert p.evaluate("probe.shots[0].charge>=.11 && probe.shots[0].charge<.6")
    p.wait_for_function("!seriousTed.g.p.cool")
    down()
    p.wait_for_function("seriousTed.g.p.charge===1")
    assert p.evaluate("seriousTed.g.shots===1 && !seriousTed.g.p.flash")
    shot(p, "cannon-held-"+str(mobile))
    up()
    p.wait_for_function("probe.shots.length===2 && meter()>.002")
    assert p.evaluate("""probe.shots[1].charge===1 && seriousTed.g.p.charge===0 &&
      probe.shots.every(s=>s.flash>0 && Math.abs(s.radius-(.53+.79*s.charge))<1e-6)"""), p.evaluate("probe")
    assert p.evaluate("probe.kick===0" if mobile else "probe.kick>0")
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


def motor_and_navigation(browser):
    p = open_game(browser)
    p.evaluate("""() => {
      const create=AudioContext.prototype.createOscillator;
      window.cranks=[];
      AudioContext.prototype.createOscillator=function(){
        const node=create.call(this);
        const setWave=node.setPeriodicWave.bind(node);
        node.setPeriodicWave=(wave)=>{
          cranks.push(node);
          node.addEventListener('ended',()=>{node.stopped=true});
          setWave(wave);
        };
        return node;
      };
      seriousTed.settings.music=0;
    }""")
    click(p, "lab")
    ready(p, "play")
    p.keyboard.press("Shift+Digit7")
    p.wait_for_function("seriousTed.g.p.weapon===16 && cranks.length===1")
    p.mouse.down()
    p.wait_for_function("seriousTed.g.p.sawRPM>.95 && seriousTed.g.shots>4")
    p.mouse.up()
    p.wait_for_function("seriousTed.g.p.sawRPM<.2")
    assert p.evaluate("cranks.length===1 && !cranks[0].stopped")
    p.keyboard.press("Shift+Digit8")
    p.wait_for_function("cranks[0].stopped && seriousTed.g.p.weapon===17")
    p.keyboard.press("Shift+Digit7")
    p.wait_for_function("cranks.length===2")
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    ready(p,"pause")
    p.wait_for_function("cranks[1].stopped")
    p.evaluate("""() => {
      seriousTed.settings.guide=0;
      seriousTed.start('campaign',2);
      const g=seriousTed.g;
      g.enemies.length=0;
      g.p.x=-42;g.p.z=-127;g.p.y=g.map.height(-42,-127)+1.68;
      ST.enter(g,1);
    }""")
    ready(p,"play")
    p.wait_for_function("seriousTed.g.task?.kind==='key' && document.getElementById('marker').textContent===''")
    p.keyboard.press("h")
    p.wait_for_function("document.getElementById('marker').textContent.includes('m')")
    p.keyboard.press("Tab")
    ready(p,"net")
    click(p, "tab-1")
    assert p.locator("#map").count()==1
    p.close()
    assert not errors, errors


def load_test(browser, count, assault=False, crashes=False):
    p = open_game(browser)
    click(p, "survival")
    click(p, "endless-2")
    ready(p, "play")
    p.evaluate("""([count,assault]) => {
      const g=seriousTed.g;g.limit=count;
      g.p.power[3]=90;g.enemies.length=0;g.hazard=100;
      if(assault) {
        ST.enlist(g,count,[0,11,8,6,23,9,24,15,5,17,14,28]);
        if(g.enemies.length!==count)throw Error('Incomplete assault');
      } else {
        for(let i=0;i<count;i++) ST.spawn(g,i%18,(i%25-12)*2.55,-52+Math.floor(i/25)*4.3);
        g.enemies.forEach(e=>e.yaw=Math.PI);
      }
    }""",[count,assault])
    p.wait_for_timeout(1300)
    shot(p, f"assault-{count}" if assault else f"crowd-{count}")
    data = p.evaluate("""async crashes => {
      const samples=[], start=performance.now(), draw=ST.hud;
      let batch=0, down=0;
      let last=start,min=seriousTed.g.enemies.length;
      ST.hud=(g,opt)=>{
        draw(g,opt);min=Math.min(min,g.enemies.length);
        if(crashes && performance.now()-start>250+batch*810 && batch<6){
          batch++;
          // Refill the formation as soon as the simulation recycles the bodies.
          g.limit=300;
          const n=Math.min(12,g.enemies.length);
          const targets=g.enemies.filter(e=>e.hp>0).sort((a,b)=>
            Number(b.t.fly)-Number(a.t.fly)||ST.dist(g.p,a)-ST.dist(g.p,b)).slice(0,n);
          for(const e of targets) {
            ST.hit(g,e,1e6,false,false,7,-1,{blast:true,originX:g.p.x,originZ:g.p.z});
            down++;
          }
          g.emit('boom',targets[0],5);
        }
        if(crashes && g.enemies.length<300){
          g.limit=300;
          ST.enlist(g,300-g.enemies.length,[14,6,1,13,11,10]);
        }
        const now=performance.now();samples.push(now-last);last=now;
      };
      await new Promise(resolve=>setTimeout(resolve,5000));
      ST.hud=draw; samples.sort((a,b)=>a-b);
      const c=document.getElementById('world'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {min,down,frames:samples.length, fps:+(1000*samples.length/(last-start)).toFixed(1),
        p95ms:+samples[Math.floor(.95*samples.length)].toFixed(1), resolution:[c.width,c.height],
        gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'};
    }""",crashes)
    print("1280 × 720 / 5 s", "Abstürze" if crashes else "Anmarsch" if assault else "Raster", count, data, flush=True)
    if crashes:
        assert data["down"] == 72
    assert data["min"] >= count*.90 and data["frames"] > 0
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 128
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/spasswebsite/serious-ted/?test"
    errors = []
    try:
        with sync_playwright() as api:
            b = api.chromium.launch(channel="chrome", args=["--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
            new_routes(b)
            new_routes(b, True)
            desktop(b)
            encounters(b)
            mobile_input(b)
            cannon_input(b)
            cannon_input(b, True)
            idle_and_file(b)
            motor_and_navigation(b)
            load_test(b,64)
            load_test(b,128)
            load_test(b,300)
            load_test(b,300,assault=True)
            load_test(b,300,assault=True,crashes=True)
            b.close()
    finally:
        server.shutdown()
    print("Desktop, HUD, NET, Kampagne, Labor, Touch und Lasttest bestanden.")
