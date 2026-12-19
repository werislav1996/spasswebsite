"""Chrome smoke test. DONKEY_SHOTS optionally names a screenshot directory."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.environ.get("DONKEY_SHOTS")
errors = []


class Site(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # Chrome can cancel a resource when a test navigates away.

    def log_message(self, *args):
        pass


def capture(page, name):
    if SHOTS:
        Path(SHOTS).mkdir(exist_ok=True, parents=True)
        page.screenshot(path=Path(SHOTS) / (name+".jpg"), quality=90)


def instrument(route):
    # Observe the actual session without a production debug API.
    source = (ROOT / "donkey-ted" / "engine.js").read_text(encoding="utf8")
    route.fulfill(content_type="text/javascript", body=source+"""
    { const original = DT.create;
      DT.create = (...args) => (window.run = original(...args)); }
    """)


def manual_frames(route):
    # Drive only the browser clock. Keep the original accumulator, input and physics.
    source = (ROOT / "donkey-ted" / "game.js").read_text(encoding="utf8")
    route.fulfill(content_type="text/javascript",
                  body=source.replace("requestAnimationFrame(frame)", "window.nextFrame=frame"))


def open_game(browser, width, height, mobile=False, manual=False):
    page = browser.new_page(viewport=dict(width=width,height=height), has_touch=mobile, is_mobile=mobile)
    page.set_default_timeout(30000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)
    page.route("**/engine.js", instrument)
    if manual:
        page.route("**/game.js", manual_frames)
    page.goto(base)
    page.evaluate("async () => {await document.fonts.ready; await Promise.all(Object.values(DT.images).map(i=>i.decode()))}")
    assert page.evaluate("""() => [...document.querySelectorAll('.choices button')].every(b=>{
        const r=b.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth
    })""")
    capture(page, f"home-{width}")
    return page


def desktop(browser):
    p = open_game(browser,1366,768)
    p.keyboard.press("ArrowDown")
    assert p.locator(".choices .active").get_attribute("data-mode")=="arcade"
    p.keyboard.press("ArrowUp")
    p.keyboard.press("Enter")
    p.locator("[data-act=level-0]").wait_for()
    p.keyboard.press("ArrowRight")
    p.locator("[data-act=level-5]").wait_for()
    p.keyboard.press("Escape")
    p.locator('[data-mode="rush"]').click()
    assert "0 / 30" in p.locator("#panel").inner_text()
    p.keyboard.press("Escape")
    p.locator('[data-mode="campaign"]').click()
    p.wait_for_timeout(210)
    capture(p,"select")
    p.locator('[data-act=level-0]').click()
    p.wait_for_function("run.time>.25")
    capture(p,"level-1")
    p.keyboard.down("d")
    p.wait_for_function("run.p.x>110")
    p.keyboard.down("Space")
    p.wait_for_function("run.p.y>40")
    p.keyboard.up("Space")
    p.keyboard.up("d")
    p.keyboard.press("Escape")
    p.locator("#panel[open]").wait_for()
    frozen = p.evaluate("run.time")
    p.wait_for_timeout(180)
    assert p.evaluate("run.time") == frozen
    p.locator("[data-act=resume]").click()
    p.wait_for_function(f"run.time>{frozen}")
    p.locator("#pause").click()
    p.locator("[data-act=home]").click()
    p.locator("[data-panel=settings]").click()
    p.locator("[data-act=toggle-music]").click()
    p.reload()
    assert p.evaluate("JSON.parse(localStorage['donkey-ted.v1']).music===false")
    for mode in ["arcade","endless"]:
        p.locator(f"[data-mode={mode}]").click()
        p.locator("[data-act=begin]").click()
        p.wait_for_function(f"run.mode==='{mode}' && run.time>0")
        p.locator("#pause").click()
        p.locator("[data-act=home]").click()
    for level in [9,14,19,24,29]:
        p.locator("[data-mode=time]").click()
        for _ in range(level//5):
            p.locator("[data-act=more]").click()
        p.locator(f"[data-act=level-{level}]").click()
        p.wait_for_function(f"run.L.id==={level} && run.time>.35")
        capture(p,f"level-{level+1}")
        p.keyboard.press("Escape")
        p.locator("[data-act=home]").click()
    # Play the first level with a real keyboard event stream and verify persistence.
    p.locator('[data-mode=campaign]').click()
    p.locator('[data-act=level-0]').click()
    p.evaluate("""() => {
      const route=[224,504,282,451,658];
      let last='', row=0;
      function pilot(){
        const p=run.p;
        if(p.floor)row=Math.max(row,p.floor.row);
        const dx=route[row]-p.x;
        const key=run.state!=='play'?'':row<4&&(p.ladder||Math.abs(dx)<17)?'KeyW':dx>0?'KeyD':'KeyA';
        if(key!==last){
          if(last)dispatchEvent(new KeyboardEvent('keyup',{code:last}));
          if(key)dispatchEvent(new KeyboardEvent('keydown',{code:key}));
          last=key;
        }
        if(key)requestAnimationFrame(pilot);
      }
      pilot();
    }""")
    p.wait_for_function("run.state==='won'",timeout=24000)
    p.locator('[data-act=next]').wait_for()
    p.wait_for_timeout(210)
    assert p.locator(".rating .off").count() == 3-p.evaluate("run.rating")
    capture(p,"won")
    p.locator('[data-act=next]').click()
    p.wait_for_function("run.L.id===1")
    p.reload()
    assert p.evaluate("JSON.parse(localStorage['donkey-ted.v1']).best[0]>0")
    assert int(p.locator("#record").inner_text())>=int(p.locator("#lastGame").inner_text())>0
    p.locator("[data-mode=campaign]").click()
    assert p.locator("[data-act=level-1]").is_enabled()
    # Keep an existing record and settings intact through a new save.
    p.evaluate("""() => {
      const s=JSON.parse(localStorage['donkey-ted.v1']);
      s.race[27]=9.125; s.best[26]=8.123; s.stars[26]=3; s.scores.arcade=55321;
      localStorage['donkey-ted.v1']=JSON.stringify(s);
    }""")
    p.reload()
    p.locator("#audio").click()
    p.reload()
    assert p.evaluate("""() => {
      const s=JSON.parse(localStorage['donkey-ted.v1']);
      return s.race[27]===9.125 && s.best[26]===8.123 && s.stars[26]===3 &&
             s.scores.arcade===55321 && s.music===false
    }""")
    # Seed completed progress separately to exercise the locked menu transition.
    p.evaluate("""() => {
      const s=JSON.parse(localStorage['donkey-ted.v1']);
      s.stars=Object.fromEntries(DT.levels.map(l=>[l.id,1]));
      localStorage['donkey-ted.v1']=JSON.stringify(s);
    }""")
    p.reload()
    p.locator("[data-mode=rush]").click()
    p.locator("[data-act=begin]").click()
    p.wait_for_function("run.mode==='rush' && run.L.id===4 && run.lives===3")
    p.evaluate("""() => {
      // Render every machine, environment and actor from the real level data.
      for (const level of DT.levels) {
        const s=DT.create(level.id);
        DT.render(s,0);
        for(let i=0; i<430; i++) {
          DT.tick(s);
          if(i%100===0)DT.render(s,1/60);
        }
      }
    }""")
    p.close()


def touch(browser,width,height):
    p=open_game(browser,width,height,True)
    p.locator("[data-mode=campaign]").tap()
    p.locator("[data-act=level-0]").tap()
    p.wait_for_function("run.time>0.15")
    assert p.evaluate("document.querySelector('#pause').getBoundingClientRect().right<=innerWidth")
    capture(p,f"play-{width}")
    session=p.context.new_cdp_session(p)
    points=[]
    for i,key in enumerate(["right","jump"]):
        box=p.locator(f"[data-key={key}]").bounding_box()
        points.append(dict(id=i+1,x=box["x"]+box["width"]/2,y=box["y"]+box["height"]/2))
        session.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=points))
    p.wait_for_function("run.p.x>95 && run.p.y>35")
    session.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
    p.wait_for_function("run.p.floor && run.p.vx===0")
    assert p.locator(".pressed").count()==0
    p.locator("#pause").tap()
    p.locator("[data-act=home]").tap()
    p.close()


def campaign(browser):
    streams = json.loads(subprocess.check_output(
        ["node", "tests/donkey-ted-routes.cjs"], cwd=ROOT))
    p = open_game(browser, 1366, 768, manual=True)
    p.locator("#audio").click()
    p.locator("[data-mode=campaign]").click()
    p.locator("[data-act=level-0]").click()
    for level, stream in enumerate(streams):
        result = p.evaluate("""({level, stream}) => {
          if(level) document.querySelector('[data-act=next]').click();
          nextFrame(0);
          let last=[], tick=0;
          for(const {keys,steps} of stream){
            for(const code of last) if(!keys.includes(code))
              dispatchEvent(new KeyboardEvent('keyup',{code}));
            for(const code of keys) if(!last.includes(code))
              dispatchEvent(new KeyboardEvent('keydown',{code}));
            let remaining=steps;
            while(remaining>0){
              const n=Math.min(12,remaining);
              remaining-=n;tick+=n;nextFrame((tick+.01)*1000/120);
            }
            last=keys;
          }
          for(const code of last)dispatchEvent(new KeyboardEvent('keyup',{code}));
          const result=[run.L.id,run.state,run.gold,run.hits,run.rating];
          nextFrame(tick*1000/120+2400);
          return result;
        }""", dict(level=level, stream=stream))
        assert result == [level, "won", 3, 0, 3], result
    assert "Lara gerettet" in p.locator("#heading").text_content()
    capture(p, "finale")
    p.reload()
    assert p.evaluate("""() => {
      const s=JSON.parse(localStorage['donkey-ted.v1']);
      return DT.levels.every(l=>s.stars[l.id]===3 && s.best[l.id]<=l.par)
    }""")
    p.locator("[data-mode=rush]").click()
    p.locator("[data-act=begin]").click()
    assert p.evaluate("run.L.id===4 && run.mode==='rush'")
    p.close()


def controls(p, mobile):
    session = p.context.new_cdp_session(p) if mobile else None
    points = []
    codes = {"left": "ArrowLeft", "right": "ArrowRight", "up": "ArrowUp",
             "down": "ArrowDown", "jump": "Space", "use": "KeyE"}

    def press(key):
        if not mobile:
            p.keyboard.down(codes[key])
            return
        box = p.locator(f"[data-key={key}]").bounding_box()
        points.append(dict(id=len(points)+1, x=box["x"]+box["width"]/2, y=box["y"]+box["height"]/2))
        session.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=points))

    def release():
        if mobile:
            session.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
            points.clear()
        else:
            for code in codes.values():
                p.keyboard.up(code)

    return press, release


def ring_grip(browser, mobile):
    width, height = (390, 844) if mobile else (1366, 768)
    p = open_game(browser, width, height, mobile, manual=True)
    p.locator("[data-mode=time]").click()
    p.locator("[data-act=level-3]").click()
    p.evaluate("""() => {
      nextFrame(0);
      let n=0;
      window.advanceTo = tick => {
        while(n<tick){n=Math.min(tick,n+10);nextFrame((n+.01)*1000/120)}
      };
    }""")
    press, release = controls(p, mobile)
    p.evaluate("advanceTo(96)")
    press("left")
    p.evaluate("advanceTo(167)")
    press("jump")
    press("use")
    p.evaluate("advanceTo(244)")
    assert p.evaluate("run.p.rope?.kind==='rope' && run.lives===1")
    capture(p, f"ring-{width}")
    release()
    p.evaluate("advanceTo(265)")
    press("jump")
    p.evaluate("advanceTo(268)")
    assert p.evaluate("!run.p.rope && run.p.vy>0")
    release()
    assert p.locator(".pressed").count()==0
    if not mobile:
        p.keyboard.press("r")
        assert p.evaluate("run.time===0 && run.L.id===3 && !run.p.rope && run.gold===0")
    p.close()


def ladder_and_jump(browser, mobile, hz):
    width, height = (390, 844) if mobile else (1366, 768)
    p = open_game(browser, width, height, mobile, manual=True)
    if mobile:
        p.locator("#audio").tap()
    p.locator("[data-mode=campaign]").click()
    p.locator("[data-act=level-0]").click()
    press, release = controls(p, mobile)
    p.evaluate("""hz => {
      const stride=120/hz, play=DT.audio.play;
      let tick=0, origin=0;
      window.trace=[];
      window.sounds=[];
      DT.audio.play=id=>{sounds.push(id);play(id)};
      window.resetClock=()=>{origin=tick;nextFrame(0)};
      resetClock();
      window.advance=steps=>{
        const end=tick+steps;
        while(tick<end){
          tick+=stride;
          nextFrame((tick-origin)*1000/120);
          if(Math.round(run.time*120)!==tick)throw Error(hz+" Hz at step "+tick+", time "+run.time);
          if(tick%4===0){
            const {p,ted,shots,time,hits,score}=run;
            trace.push([time,p.x,p.y,p.vx,p.vy,!!p.ladder,!!p.floor,p.landing,
                        ted.next,ted.pose,shots.map(b=>[b.x,b.y]),hits,score]);
          }
        }
      };
      // Read the two painted gloves after the actual canvas transforms, including scale.
      window.gloves=()=>{
        const c=document.querySelector("#stage").getContext("2d"), {ellipse,fill}=c, points=[];
        let centre;
        c.ellipse=function(x,y,...rest){
          centre=c.getTransform().transformPoint({x,y});
          ellipse.call(c,x,y,...rest);
        };
        c.fill=function(...args){
          if(centre && c.fillStyle==="#ffbc3e")points.push([centre.x,centre.y]);
          centre=null;
          fill.apply(c,args);
        };
        try{DT.render(run,0)}finally{delete c.ellipse;delete c.fill}
        if(points.length!==2 || run.events.length)throw Error("Missing gloves or render emitted events");
        return points;
      };
    }""", hz)

    def move(key, steps):
        press(key)
        p.evaluate("advance", steps)
        release()

    move("right", 96)
    move("up", 28)
    assert p.evaluate("run.p.ladder===run.ladders[0] && Math.abs(run.p.y-36.4)<1e-8")
    grips = p.evaluate("gloves()")
    clicks = p.evaluate("sounds.filter(id=>id==='climb').length")
    assert (clicks == 0 if mobile else clicks > 0)
    p.evaluate("advance(12)")
    assert p.evaluate("gloves()") == grips
    assert p.evaluate("sounds.filter(id=>id==='climb').length") == clicks
    frozen = p.evaluate("run.time")
    if mobile:
        p.locator("#pause").tap()
    else:
        p.keyboard.press("Escape")
    p.evaluate("nextFrame(2500)")
    assert p.evaluate("run.time") == frozen
    p.locator("[data-act=resume]").click()
    p.evaluate("resetClock()")
    move("down", 8)
    assert p.evaluate("run.p.ladder && Math.abs(run.p.y-26)<1e-8")
    move("up", 8)
    assert p.evaluate("gloves()") == grips
    move("down", 28)
    p.evaluate("advance(12); run.p.powers.speed=12")
    move("up", 20)  # 20 boosted steps cover the same 36.4 units as 28 normal steps.
    assert p.evaluate("run.p.ladder && Math.abs(run.p.y-36.4)<1e-8")
    assert p.evaluate("gloves()") == grips
    move("down", 20)
    assert p.evaluate("run.p.floor===run.floors[0] && !run.p.ladder")
    move("jump", 4)
    assert p.evaluate("run.p.y>0 && run.p.vy>400")
    p.evaluate("advance(20)")
    assert p.evaluate("run.p.y>29 && run.p.y<31 && run.p.vy<0")
    p.evaluate("advance(20)")
    assert p.evaluate("!run.p.floor && run.p.vy < -200")
    move("jump", 8)  # Six ticks until landing, then two ticks into the buffered jump.
    assert p.evaluate("run.p.y>7 && run.p.y<8 && run.p.vy>440 && run.p.landing===0")
    assert p.evaluate("!run.hits && !run.score")
    assert p.evaluate("sounds.length===0" if mobile else "sounds.filter(id=>id==='jump').length===2")
    assert p.locator(".pressed").count()==0
    trace = p.evaluate("trace")
    p.close()
    return trace


def poses(browser):
    p = open_game(browser, 1366, 768, manual=True)
    p.locator("[data-mode=campaign]").click()
    p.locator("[data-act=level-0]").click()
    p.evaluate("""() => {
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      const same=(a,b)=>Math.abs(a-b)<1e-7, scale=DT.martinScale;
      const draw=g=>{
        const before=JSON.stringify([g.p,g.events,g.score]);
        DT.render(g,0);
        check(before===JSON.stringify([g.p,g.events,g.score]),"Drawing changed play state");
        return DT.martinPose(g.p);
      };
      const g=run,l=g.ladders[0],p=g.p;
      p.x=l.x;
      const climb=y=>{
        while(p.y<y && g.time<1)DT.tick(g,{up:true});
        const {hands,feet}=draw(g);
        const world=a=>a.map(pt=>({x:p.x+pt.x*scale,y:p.y-pt.y*scale}));
        return {hands:world(hands),feet:world(feet)};
      };
      const a=climb(29),b=climb(36);
      const fixed=(a,b)=>same(a.x,b.x)&&same(a.y,b.y);
      check(fixed(a.hands[1],b.hands[1])&&fixed(a.feet[0],b.feet[0]),"Opposite contacts");
      check(same(a.hands[1].y,l.hi-5.5-24)&&b.hands[0].y>a.hands[0].y,"Rung alignment");
      const c=climb(52),d=climb(62);
      check(fixed(c.hands[1],d.hands[1])&&same(c.hands[1].y,l.hi-5.5),"Last grip");
      check(d.hands[0].x<c.hands[0].x&&Math.abs(d.hands[0].y-l.hi)<3,"Free arm onto deck");

      const ride=DT.create(11),rail=ride.ladders.find(l=>l.carrier);
      DT.tick(ride);
      Object.assign(ride.p,{floor:null,x:rail.x,y:rail.lo+32});
      DT.tick(ride,{up:true});
      const still=draw(ride),x=ride.p.x;
      for(let i=0;i<110;i++)DT.tick(ride);
      check(Math.abs(ride.p.x-x)>90&&JSON.stringify(draw(ride))===JSON.stringify(still),"Carried grip");

      const jump=DT.create(0);
      DT.tick(jump,{jumpPress:true,jump:true});
      const push=draw(jump);
      for(let i=0;i<44;i++)DT.tick(jump,{jump:true});
      const apex=draw(jump);
      for(let i=0;i<35;i++)DT.tick(jump);
      const fall=draw(jump);
      check(push.waist<apex.waist&&apex.bend>push.bend&&
        apex.feet.every((f,i)=>f.y<fall.feet[i].y-6),"Push, tuck and extension");
      const land=time=>{
        const game=DT.create(1),lift=game.floors.find(f=>f.kind==="lift");
        game.time=time;DT.tick(game);
        Object.assign(game.p,{floor:null,x:lift.origin,y:lift.y+.25,vy:-230});
        DT.tick(game);
        const pose=draw(game);
        check(game.p.floor===lift&&pose.feet.every(f=>f.y===0),"Landing feet");
        return pose.waist;
      };
      check(land(1)>land(3),"Deeper compression on rising lift");

      const swing=DT.create(2),r=swing.devices.find(d=>d.pendulum);
      Object.assign(swing.p,{x:r.bx-12,y:r.by-DT.hand,floor:null});
      DT.tick(swing,{use:true});
      const grip=draw(swing);
      for(let i=0;i<4;i++)DT.tick(swing);
      const pull=draw(swing);
      for(let i=0;i<18;i++)DT.tick(swing);
      const follow=draw(swing);
      check([grip,pull,follow].every(pose=>pose.hands.every(h=>
        same(h.y*scale,-DT.hand)&&same(Math.abs(h.x*scale),11))),"Ring contacts");
      check(pull.hip>grip.hip&&same(pull.feet[0].x,grip.feet[0].x)&&
        !same(follow.feet[0].x,grip.feet[0].x),"Hips precede feet");
      DT.tick(swing,{jumpPress:true,jump:true,left:true});
      check(draw(swing).tilt<0&&swing.p.vx<0&&!swing.p.rope,"Direction after release");
    }""")
    p.close()


def records(browser):
    # Isolate finish/save with controlled runs one tick from Lara in a fresh profile.
    p = open_game(browser, 1366, 768, manual=True)
    p.evaluate("""localStorage['donkey-ted.v1']=JSON.stringify({
      stars:{0:1},best:{0:7},race:{0:10},scores:{arcade:5000},highScore:6000,muted:true
    })""")
    p.reload()

    def finish(mode, seconds, gold, score):
        p.locator(f"[data-mode={mode}]").click()
        p.locator("[data-act=level-0]").click()
        p.evaluate("""({seconds,gold,score})=>{
          nextFrame(0);
          const floor=run.floors.find(f=>f.row===run.L.rows.length-1);
          Object.assign(run.p,run.goal,{floor});
          Object.assign(run,{time:seconds-DT.step,left:run.L.limit-seconds+DT.step,gold,score});
          nextFrame(10);nextFrame(1010);
        }""", dict(seconds=seconds, gold=gold, score=score))
        assert p.evaluate("run.state==='won'")
        result = p.evaluate("run.score")
        p.reload()
        saved = p.evaluate("JSON.parse(localStorage['donkey-ted.v1'])")
        assert saved["lastScore"] == result
        assert saved["scores"] == {"arcade": 5000} and saved["muted"]
        assert int(p.locator("#record").inner_text()) == saved["highScore"]
        return [saved[key]["0"] for key in ("stars", "best", "race")] + [saved["highScore"]]

    assert finish("campaign", 8, 3, 1500) == [3, 7, 10, 6000]
    assert finish("campaign", 6, 0, 0) == [3, 6, 10, 6000]
    assert finish("time", 9, 0, 6000) == [3, 6, 9, 7530]
    p.close()


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 64
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Site,directory=ROOT)) as server, sync_playwright() as api:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f"http://127.0.0.1:{server.server_port}/donkey-ted/"
        browser=api.chromium.launch(channel="chrome")
        reference = ladder_and_jump(browser, False, 120)
        for mobile, hz in [(False, 60), (False, 30), (True, 120), (True, 60), (True, 30)]:
            assert ladder_and_jump(browser, mobile, hz) == reference, (mobile, hz)
        poses(browser)
        records(browser)
        campaign(browser)
        ring_grip(browser, False)
        ring_grip(browser, True)
        desktop(browser)
        touch(browser,390,844)
        touch(browser,844,390)
        browser.close()
        server.shutdown()
    assert not errors,errors
    print("Chrome OK: 30 campaign levels, records, keyboard and touch at 30/60/120 Hz, "
          "ladder grips, buffered jumps, ring, settings, pause, simultaneous touch in both orientations.")
