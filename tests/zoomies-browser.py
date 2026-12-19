"""Run with Python, Playwright and Chrome. Pass --motion for the timed route replays."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class LocalServer(ThreadingHTTPServer):
    # Chrome opens concurrent connections for scripts, sprites and panoramas.
    request_queue_size = 32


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
   if(m.p.rail?.kind==='loop' && !document.querySelector('#notice').hidden)
     throw Error('notice overlaps loop in '+id);
  }
  steer({});
  if(!m.done)throw Error('stuck '+id+' at '+m.p.x+' '+m.p.y);
  for(let i=0;i<15;i++)advance(100);
  return [m.level.id,m.time,m.stats.loops,m.stats.hits,m.stats.respawns];
 };
}
"""


def roll_gate(browser, base, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True, is_mobile=True)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script("""window.framesDue=[];window.requestAnimationFrame=f=>framesDue.push(f);
        localStorage['zoomies.save.v1']=JSON.stringify({version:1,layout:2,unlocked:1,outfit:4,entries:[]})""")
    page.goto(base + "zoomies/")
    page.add_script_tag(url=base+"tests/zoomies-route.js")
    page.evaluate(DRIVER)
    page.evaluate("""async()=>{
        await Promise.all(Object.values(Zoomies.pictures).map(i=>i.decode()));
        const draw=Zoomies.ted;
        window.sizes=new Set();
        Zoomies.ted=(b,p,t,scale,...args)=>{
            if(p.prev) sizes.add(scale);
            return draw(b,p,t,scale,...args);
        };
        document.querySelector('#start').click();
        advance(50);
        window.gate=observed.map.boxes.find(b=>b.kind==='gate');
        for(let i=0;i<800;i++){
            const p=observed.p;
            if(p.x>gate.x-80 && !p.v)break;
            steer(p.x<gate.x-460 ? Zoomies.steering(observed,1) : {dir:1});
            advance(1000/30);
        }
        steer({});
    }""")
    assert page.evaluate("observed.level.id===1 && observed.p.x<gate.x && !observed.p.v")
    roll = page.locator('[data-key="down"]')
    assert roll.evaluate("e=>e.classList.contains('prompt') && getComputedStyle(e).color==='rgb(255, 212, 75)'")
    roll.tap()
    assert page.evaluate("""()=>{
        let inside=0;
        const frames = Math.ceil((gate.w + 340) * 60 / 1100) + 4;
        for(let i=0;i<frames;i++){
            advance(1000/60);
            const p=observed.p;
            if(p.x>=gate.x && p.x<=gate.x+gate.w){
                if(p.curl!==1 || !p.passage)return false;
                inside++;
            }
        }
        return inside>5 && !observed.p.passage && observed.p.x>gate.x+gate.w &&
          sizes.size===1 && sizes.has(innerWidth<innerHeight ? 1.71 : 1.62);
    }""")
    page.close()
    print("One-tap roll gate, constant scale", width, height, flush=True)


def touch_junction(browser, base):
    page = browser.new_page(viewport=dict(width=844, height=390), has_touch=True, is_mobile=True)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script("""window.framesDue=[];window.requestAnimationFrame=f=>framesDue.push(f);
        localStorage['zoomies.save.v1']=JSON.stringify({version:1,layout:3,unlocked:4,entries:[]})""")
    page.goto(base + "zoomies/")
    page.evaluate(DRIVER)
    page.evaluate("""async()=>{document.querySelector('#start').click();advance(40);steer({dir:1});
        await Promise.all(Object.values(Zoomies.pictures).map(i=>i.decode()));}""")
    for gate, action in [('x', 'down'), ('turn', 'jump')]:
        page.evaluate("""key=>{const g=observed.map.branch;
            for(let n=0;n<200 && observed.p.x<g[key]-470;n++)advance(1000/30);
            if(!g.choosing)throw Error('No turn available')}""",gate)
        button = page.locator(f'[data-key="{action}"]')
        assert button.evaluate("el=>el.classList.contains('prompt')")
        button.tap()
    assert page.evaluate("""()=>{for(let n=0;n<200;n++)advance(1000/30);
        const b=observed.map.branch;
        return b.i===2&&b.j===1&&observed.p.x>b.join&&!observed.stats.respawns}""")
    page.close()
    print("Touch junction, Limmatsteg to Tramplatz", flush=True)


def campaign(browser, base):
    page = browser.new_page(viewport=dict(width=850, height=480))
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script("window.framesDue=[];window.requestAnimationFrame=f=>framesDue.push(f)")
    page.goto(base+"zoomies/")
    page.evaluate("async()=>{await document.fonts.ready;await Promise.all(Object.values(Zoomies.pictures).map(i=>i.decode()))}")
    # All six atlas cells must have a textured muzzle. A wrong row index used
    # to leave a flat, blank face only while grooming and during a boss.
    assert page.evaluate("""() => {
      const Z = Zoomies, canvas = document.createElement('canvas');
      const c = canvas.getContext('2d'), b = Z.brush(c), draw = c.drawImage.bind(c);
      const faces = new Set();
      c.drawImage = (img, ...args) => {
        if (img.width === 192 && img.height === 192) faces.add(img);
        draw(img, ...args);
      };
      for (const pose of [{}, {idle:13}, {v:500}, {hurt:0.25}, {boss:true}, {idle:4.4}])
        Z.ted(b, {x:120,y:135,angle:0,rail:true,face:1,v:0,steps:0,...pose}, 2, 2, 0, pose);
      // Two ear pieces plus the six different faces.
      return faces.size === 8 && [...faces].slice(2).every(img => {
        const rgba = img.getContext('2d').getImageData(60,109,72,31).data;
        const values = rgba.filter((v,i) => i % 4 === 0);
        return Math.max(...values) - Math.min(...values) > 55;
      });
    }""")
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
    for outfit in [1, 2, 3, 4, 5, 6, 0]:
        click("nextOutfit")
        assert page.evaluate("n=>JSON.parse(localStorage['zoomies.save.v1']).outfit===n", outfit)
    click("prevOutfit")
    assert page.evaluate("JSON.parse(localStorage['zoomies.save.v1']).outfit===6")
    click("skin4")
    assert page.evaluate("""()=>{const s=JSON.parse(localStorage['zoomies.save.v1']);
        return s.skin===4 && s.outfit===6 && s.unlocked===31;}""")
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
    page.evaluate('''()=>{
        window.trialGhost=localStorage['zoomies.ghost.0'];
        window.ghostFrames=0;
        const draw=Zoomies.ted;
        Zoomies.ted=(b,p,...args)=>{
            if(Math.abs(b.c.globalAlpha-.36)<.001 && p.skin===2) ghostFrames++;
            return draw(b,p,...args);
        };
    }''')
    click("retry")
    page.evaluate("advance(50);steer({dir:1});for(let j=0;j<60;j++)advance(50);steer({})")
    assert page.evaluate("observed.p.x>1900 && ghostFrames>20")
    click("pause")
    click("quit")
    click("modes")
    click("endless")
    for charged, expected in [(False,"low"),(True,"high")]:
        route = page.evaluate('''charged=>{
            advance(50);
            const m=observed, h=m.map.sections.find(s=>s.type==='H');
            let landing, speed, hint=false;
            while(m.time<10 && m.p.x<h.end){
                steer(charged && m.time<.82 ? {down:true,jump:true} : {dir:1});
                advance(1000/40);
                const hud=document.querySelector('#boss');
                if(hud.textContent.includes(h.target+' km/h') && hud.getClientRects().length)hint=true;
                if(m.p.rail && m.p.x>h.x && m.p.x<h.lip)speed=Math.round(m.p.v/10);
                if(!landing && m.p.x>=h.lip && m.p.rail)landing=m.p.rail.kind;
            }
            steer({});
            return [landing,speed,hint,m.gold,m.cans,m.stats.jumps,m.stats.respawns];
        }''', charged)
        assert route[0]==expected and route[2:] == [True,int(charged),int(not charged),0,0],route
        if not charged:
            slow=route[1]
            click("pause")
            assert "Hochbahn" in page.locator("#dialog").inner_text() or "Goldfischli" in page.locator("#dialog").inner_text()
            click("retry")
        else:
            assert route[1]>slow
            print("Endless landing, km/h",slow,"low",route[1],"high",flush=True)
    page.evaluate("""()=>{advance(50);for(let j=0;j<510;j++){
        steer(Zoomies.steering(observed,1)); advance(50)
    }steer({})}""")
    click("pause")
    assert page.evaluate("JSON.parse(localStorage['zoomies.save.v1']).endless>1500")
    assert page.evaluate("trialGhost===localStorage['zoomies.ghost.0'] && !observed.record.length")
    page.close()


# Only the inputs are quantised to 30 Hz. Generate them from a separate race so
# the same button edges can be replayed at any multiple of 30 frames per second.
MOTION = """
([id, style, fps]) => {
  const Z=Zoomies, ref=new Z.Race(Z.levels[id]), plan=[], trace=[];
  const buttons=k=>[k.dir===1?'right':'left', ...['down','jump','dash','zoom'].filter(a=>k[a])];
  const state=m=>{
    const p=m.p;
    return JSON.stringify([m.frame,m.time,p.x,p.y,p.vx,p.vy,p.v,m.map.rails.indexOf(p.rail),
      p.steps,p.gait,p.spin,p.impact,p.taskStep,m.map.branch.i,m.map.branch.j,m.points,m.stats,m.taskDone,m.done]);
  };
  const lift=ref.map.sofa?.lift;
  let jumpUntil=0, paused=false, upper=false;
  while (!ref.done && ref.time<45) {
    const k=Z.steering(ref,style);
    const rail=ref.p.rail, sofa=rail===lift;
    if (lift && rail?.kind==='high' && rail.left<lift.left && rail.right>lift.right) upper=true;
    if (style===7 && sofa && !jumpUntil) jumpUntil=ref.frame+88;
    if (ref.frame<jumpUntil) k.jump=true;
    const keys=buttons(k);
    const pause=!paused && (id===4 ? ref.p.rail===ref.map.branch.lanes[2] : sofa);
    if (pause || keys.join()!==plan.at(-1)?.keys.join()) plan.push({keys,pause});
    paused ||= pause;
    for(let i=0;i<4 && !ref.done;i++){
      ref.tick(k);
      trace.push([buttons(k).join(),state(ref)]);
    }
    plan.at(-1).until=ref.frame;
  }
  if (!ref.done || ref.stats.respawns || ref.stats.hits) throw Error('Unplayable route '+style);
  const b=ref.map.branch;
  if (id===4 && String(b.i)+b.j!==style) throw Error('Wrong junction '+style);
  if (style===1 && !upper) throw Error('Missed the upper route over the sofa');
  const tick=Z.Race.prototype.tick;
  Z.Race.prototype.tick=function(k){
    const [keys, expected]=trace[this.frame];
    if (keys!==buttons(k).join() || !k.dir) throw Error('Wrong buttons at '+this.frame+': '+JSON.stringify(k));
    tick.call(this,k);
    if (state(this)!==expected) throw Error('Diverged on '+style+': '+state(this)+' vs '+expected);
  };
  window.runUntil=target=>{
    for(let i=window.observed?.frame || 0;i<target;i+=120/fps){
      advance(1000/fps);
      if(observed.frame!==Math.min(i+120/fps,target)) throw Error('Clock at '+observed.frame);
    }
  };
  for (const fn of ['_tone','_air']) Z.Sound.prototype[fn]=()=>{throw Error('Muted sound '+fn)};
  return plan;
}
"""


def motion_run(browser, base, route, display):
    level, title, style, success = route
    fps, width, height, touch = display
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                            is_mobile=touch)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("requestfailed", lambda r: errors.append((r.url, r.failure)))
    page.add_init_script("""window.framesDue=[];window.requestAnimationFrame=f=>framesDue.push(f);
        localStorage['zoomies.save.v1']=JSON.stringify({version:1, layout:3, unlocked:28,
            entries:[], music:false, effects:false})""")
    page.goto(base+"zoomies/")
    page.add_script_tag(url=base+"tests/zoomies-route.js")
    plan = page.evaluate(MOTION, [level, style, fps])
    assert any("jump" in step["keys"] and "right" in step["keys"] for step in plan)
    if success:
        assert sum(step["pause"] for step in plan) == 1
    page.evaluate(DRIVER)
    click = page.tap if touch else page.click
    for selector in ("#levels", f"#world{level // 4}", f"#go{level}"):
        click(selector)
    dialog = page.locator("#dialog")
    assert dialog.inner_text().count(title) == 1
    assert dialog.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    click("#go")
    page.evaluate("""async()=>{for(const img of Object.values(Zoomies.pictures)){
        try { await img.decode() } catch (e) { throw Error(img.src+' '+e.message) }
    }}""")
    if touch:
        session = page.context.new_cdp_session(page)
        points = page.locator("[data-key]").evaluate_all("""els=>Object.fromEntries(els.map((el,i)=>{
            const r=el.getBoundingClientRect();
            return [el.dataset.key,{x:r.x+r.width/2,y:r.y+r.height/2,id:i+1}];
        }))""")
    codes = dict(left="a", right="d", down="s", jump="Space", dash="Shift", zoom="e")
    for step in plan:
        if step["pause"]:
            if touch:
                click("#pause")
            else:
                page.keyboard.press("Escape")
            assert page.is_visible("#resume")
            assert page.evaluate("""()=>{const t=observed.frame;
                for(let i=0;i<10;i++)advance(100);
                return observed.frame===t && !document.querySelector('.held')}""")
            click("#resume")
        keys = step["keys"]
        if touch:
            session.send("Input.dispatchTouchEvent",
                         dict(type="touchStart", touchPoints=[points[k] for k in keys]))
            assert page.locator("#controls .held").count() == len(keys)
        else:
            for k in keys:
                page.keyboard.down(codes[k])
        page.evaluate("target=>runUntil(target)", step["until"])
        if touch:
            session.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
        else:
            for k in keys:
                page.keyboard.up(codes[k])
    assert page.evaluate("[observed.done, observed.taskDone]") == [True, success]
    page.evaluate("for(let i=0;i<15;i++)advance(100)")
    # The medal scales in from outside the receipt.
    dialog.evaluate("el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished))")
    assert page.is_visible(".receipt") and dialog.inner_text().count(title) == int(success)
    assert dialog.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    assert not errors, errors
    page.close()
    print(title, style, fps, "Hz", width, height, plan[-1]["until"], "ticks", flush=True)
    return plan


def motion_checks(browser, base):
    print("Chrome", browser.version, flush=True)
    displays = [(30, 1366, 768, False), (60, 390, 844, True), (120, 844, 390, True)]
    for level, title, main, alternative in [(4, "Fliegend umsteigen", "21", "22"), (28, "Im Takt", 7, 1)]:
        for style in (main, alternative):
            route = (level, title, style, style == main)
            plans = [motion_run(browser, base, route, display) for display in displays]
            assert plans[0] == plans[1] == plans[2], route


if __name__ == "__main__":
    errors = []
    server = LocalServer(("127.0.0.1", 0), partial(Site, directory=ROOT))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel="chrome")
            if "--motion" in sys.argv:
                motion_checks(browser, base)
            else:
                page = browser.new_page(viewport=dict(width=1366, height=768))
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.goto(base + '#spiele')
                page.locator('.projects [data-category="arcade"][data-game="zoomies"] a').click()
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
                touch_junction(browser, base)
                for size in [(390, 844), (844, 390)]:
                    roll_gate(browser, base, *size)
                for size in [(390,844), (844,390), (360,740), (1024,768)]:
                    touch_test(browser, base, *size)
            browser.close()
            assert not errors, errors
    finally:
        server.shutdown()
    print("ZOOMIES browser checks passed.")
