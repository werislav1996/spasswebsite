"""Run with Python Playwright and Chrome. Pass --frames DIR for PNG evidence."""
from argparse import ArgumentParser
from base64 import b64decode
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "tedoodle-jump" / "index.html").as_uri()
CLOCK = """
const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=fn=>fn.name==='loop'?(window.tickJump=fn,0):raf(fn);
"""
HOOK = """
stars => {
  const drain=JumpGame.Game.prototype.drain;
  JumpGame.Game.prototype.drain=function(){window.run=this;return drain.call(this)};
  window.rows=[];
  window.steer=()=>{
    const {center,dx,gravity}=JumpGame;
    const apex=run.from+run.force**2/(2*gravity);
    const target=run.pads.filter(p=>p.y>run.from&&p.y<=apex+.001&&
      (!p.fork?!p.bonus:p.bonus===stars)).at(-1);
    const delta=dx(center(target,run.time+.1),run.x);
    return Math.abs(delta)<12?0:Math.sign(delta);
  };
  window.advance=()=>{
    window.jumpClock=(window.jumpClock||performance.now())+1000/20;
    tickJump(jumpClock);
    if(run.trail && rows.at(-1)?.[0]!==run.trail.pad)
      rows.push([run.trail.pad, document.querySelector('#hint').textContent]);
    return run.gone||run.highestPad>=19;
  };
}
"""


def pilot(browser, width, height, touch, stars):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch, is_mobile=touch)
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.set_default_timeout(5000)
    page.add_init_script(CLOCK)
    page.goto(PAGE)
    ev = page.evaluate
    ev(HOOK, stars)
    click = page.tap if touch else page.click
    click("[data-do=daily]")
    assert ev("""() => ['canvas','stop','meow','knots','balance'].every(id=>{
      const b=document.getElementById(id).getBoundingClientRect();
      return b.width && b.height && b.x>=-1 && b.y>=-1 && b.right<=innerWidth+1 && b.bottom<=innerHeight+1;
    })""")
    click("#meow")
    assert ev("run.meowWait>0")
    cdp = page.context.new_cdp_session(page)
    points = {}
    for side in [-1, 1]:
        b = page.locator(f'[data-move="{side}"]').bounding_box()
        points[side] = dict(x=b["x"]+b["width"]/2, y=b["y"]+b["height"]/2)

    def press(side, held):
        if touch:
            cdp.send("Input.dispatchTouchEvent", dict(type="touchStart" if held else "touchEnd",
                                                     touchPoints=[points[side]] if held else []))
        else:
            key = "ArrowLeft" if side < 0 else "ArrowRight"
            (page.keyboard.down if held else page.keyboard.up)(key)

    held = 0
    for _ in range(420):
        direction = ev("steer()")
        if held != direction:
            if held:
                press(held, False)
            if direction:
                press(direction, True)
            held = direction
        if ev("advance()"):
            break
    if held:
        press(held, False)
    assert ev("!run.gone && run.highestPad===19 && !run.trail"), ev("[rows,run.height,run.highestPad]")
    assert ev("run.trailsFinished") == int(stars)
    log = ev("rows")
    assert [row[0] for row in log] == ([-16, -17, -18] if stars else [16, 17, 18]), log
    assert all(("★" if stars else "Herzweg") in row[1] for row in log), log
    if stars:
        assert ev("document.querySelector('#toast').textContent.includes('Sternweg geschafft')")
    before = ev("[run.height,run.fish]")
    click("#stop")
    click("#panel [data-do=help]")
    assert page.locator("#content").inner_text().count("Sternweg") >= 1
    click("#closeBtn")
    click("[data-do=resume]")
    assert ev("[run.height,run.fish]") == before
    click("#stop")
    click("[data-do=home]")
    page.reload()
    save = ev("JSON.parse(localStorage.getItem('tedoodle-jump.save.v1'))")
    assert save["runs"] == 1 and save["daily"] == before[0] and save["bank"] >= before[1]
    assert not errors, errors[:2]
    print(width, height, "Touch" if touch else "Keyboard", [row[0] for row in log], before)
    page.close()


def gestures(browser):
    """Touch timestamps and RAF share the browser clock, including during a held tip."""
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.add_init_script(CLOCK)
    page.goto(PAGE)
    ev = page.evaluate
    ev(HOOK, False)
    ev("""() => {
      window.calls=[];
      const meow=JumpGame.Game.prototype.meow;
      JumpGame.Game.prototype.meow=function(...args){
        const accepted=meow.apply(this,args);
        calls.push({args,accepted});
        return accepted;
      };
      addEventListener('pointerdown',e=>{
        window.down=e.timeStamp; window.touchId=e.pointerId;
      },true);
      addEventListener('pointerup',e=>window.up=e.timeStamp,true);
      window.arrow=()=>Number(document.querySelector('[data-move].down')?.dataset.move||0);
      window.frames=ms=>{
        for(let i=10;i<ms;i+=10) tickJump(down+i);
        tickJump(down+ms);
        return [run.x,run.vx,arrow()];
      };
    }""")
    page.tap("[data-do=moon]")
    cdp = page.context.new_cdp_session(page)
    aim, left = dict(x=310, y=235, id=1), dict(x=70, y=720, id=2)

    def touch(kind, ms, *points):
        cdp.send("Input.dispatchTouchEvent", dict(type="touch" + kind, touchPoints=list(points),
                                                timestamp=(stamp + ms) / 1000))

    def restart():
        ev("""()=>{document.querySelector('#stop').click();
          document.querySelector('[data-do=again]').click(); calls.length=0;}""")
        return ev("Math.ceil(performance.timeOrigin+performance.now())")

    for ms in (80, 150, 184, 185, 230):
        stamp = restart()
        touch("Start", 0, aim)
        assert ev("arrow()") == 0
        before = ev("frames(" + str(ms) + ")")
        touch("End", ms)
        duration, calls, active = ev("[up-down,calls,arrow()]")
        assert abs(duration-ms) < .2 and not active, (ms, duration, before)
        if ms < 185:
            assert before == [200, 0, 0] and len(calls) == 1 and calls[0]["accepted"], (ms, before, calls)
        else:
            assert before[2] == 1 and not calls, (ms, before, calls)
            if ms > 185:
                assert before[0] > 200
        print("Touch", ms, before, len(calls))

    stamp = restart()
    touch("Start", 0, aim)
    touch("Move", 30, dict(aim, x=322))
    assert ev("arrow()") == 0
    touch("Move", 50, dict(aim, x=324))
    assert ev("arrow()") == 1
    touch("Move", 70, aim)
    assert ev("frames(80)[0]>200")
    touch("End", 80)
    assert ev("!calls.length && !arrow()")
    # The lower zone steers immediately, even while the second finger aims.
    stamp = restart()
    touch("Start", 0, left)
    assert ev("arrow()") == -1
    touch("Start", 10, left, aim)
    assert ev("frames(80)[0]<200 && arrow()===-1")
    touch("End", 90, aim)
    assert ev("calls.length===1 && calls[0].accepted && arrow()===-1"), ev("[calls,arrow(),down,up]")
    touch("End", 110)
    assert ev("!arrow()")
    touch("Start", 140, aim)
    assert ev("frames(80)[2]===0")
    touch("End", 220)
    assert ev("calls.length===2 && !calls[1].accepted && !arrow()")

    for abort in ("cancel", "capture", "pause", "tab", "rotate"):
        stamp = restart()
        touch("Start", 0, aim)
        if abort == "cancel":
            touch("Cancel", 80)
        else:
            if abort == "capture":
                touch("Move", 20, dict(aim, x=311))
                ev("document.querySelector('#playfield').releasePointerCapture(touchId)")
                touch("Move", 40, dict(aim, x=312))
            if abort == "pause":
                page.keyboard.press("p")
            if abort == "tab":
                ev("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});
                    document.dispatchEvent(new Event('visibilitychange')); delete document.hidden;}""")
            if abort == "rotate":
                page.set_viewport_size({"width": 844, "height": 390})
                page.wait_for_function("!document.querySelector('#playfield').hasPointerCapture(touchId)")
            touch("End", 80)
            if abort in ("pause", "tab"):
                page.click("[data-do=resume]")
            if abort == "rotate":
                page.set_viewport_size({"width": 390, "height": 844})
                page.wait_for_function("matchMedia('(orientation:portrait)').matches")
        assert ev("!calls.length && !arrow() && frames(250)[0]===200"), (abort, ev("[calls,arrow(),run.x]"))

    # Aim during the first camera scroll. Check against the original world point.
    stamp = restart()
    ev("""()=>{const t=performance.now();for(let i=1;i<=8;i++)tickJump(t+i*90)}""")
    stamp = ev("Math.ceil(performance.timeOrigin+performance.now()+740)")
    touch("Start", 0, aim)
    camera, x, y = ev("""()=>{const b=document.querySelector('#canvas').getBoundingClientRect();
        return [run.camera,400*(310-b.left)/b.width,run.camera+720*(b.bottom-235)/b.height]}""")
    ev("frames(150)")
    touch("End", 150)
    assert ev("run.camera") > camera
    assert ev("calls.length") == 1
    tx, ty = ev("calls[0].args")
    assert abs(tx-x)<.01 and abs(ty-y)<.01, (tx,ty,x,y)

    # Synthetic orientation readings use the real settings and permission path.
    page.click("#stop")
    page.click("#panel [data-do=options]")
    page.click("[data-do=toggle-tilt]")
    ev("""()=>{window.tiltTest=gamma=>dispatchEvent(Object.assign(new Event('deviceorientation'),{gamma,beta:0}));
      tiltTest(0);tiltTest(-18);}""")
    page.click("#closeBtn")
    page.click("[data-do=resume]")
    stamp = restart()
    ev("tiltTest(0);tiltTest(-18)")
    touch("Start", 0, aim)
    assert ev("frames(150)[0]<200 && arrow()===-1"), ev("[run.x,arrow(),screen.orientation.angle]")
    touch("End", 150)
    assert ev("calls.length===1 && calls[0].accepted")
    stamp = restart()
    ev("tiltTest(-18)")
    touch("Start", 0, aim)
    assert ev("frames(230)[2]===1")
    touch("End", 230)
    assert ev("!calls.length && arrow()===-1")
    assert not errors, errors[:2]
    print("Touch gestures, cooldown, multitouch, abort, camera scroll and simulated tilt OK")
    page.close()


# Record actual canvas pixels around the first landing, including a control
# render at the same world position without the new pose or preparation.
FILM = """
({hz, flat, motion, edge}) => {
  const {Game}=JumpGame, canvas=document.createElement('canvas');
  const three=window.THREE;
  if (flat) window.THREE=undefined;
  const painter=new JumpArt.Painter(canvas);
  window.THREE=three;
  const settings={motion,wear:[0,0,0]}, g=new Game(2);
  const sheet=document.createElement('canvas'), ctx=sheet.getContext('2d');
  sheet.width=7*160;
  sheet.height=174;
  const log=[];
  let drawn=0, frames=0, strong=0, prepared=0;
  const events=[];
  while(g.ticks<110){
    const n=hz===0 ? (g.ticks===75 ? 11 : 5) : 120/hz;
    for (let k=0;k<n;k++) g.step(1/120,edge && g.ticks>=43 ? 1 : 0);
    const batch=g.drain().map(e=>e.type);
    if (batch.includes('land') || batch.includes('jump')) events.push(batch);
    if(g.ticks<63 || g.ticks>96) continue;
    painter.render(g,n/120,settings);
    const {prepare,load,push}=painter.landing;
    const y=Math.round(720+g.camera-g.y), x=Math.round(g.x);
    if (drawn<7 && (hz===0 || g.ticks%4===0 || g.ticks===78)) {
      const left=drawn++*160;
      ctx.drawImage(canvas,x-80,y-116,160,151,left,0,160,151);
      ctx.fillStyle='#17344b';
      ctx.fillRect(left,151,160,23);
      ctx.fillStyle='white';
      ctx.font='13px sans-serif';
      ctx.fillText(g.ticks+' · '+(prepare>0?'Anflug':load>push?'Last':push>0?'Abstoss':'Flug'),left+7,167);
    }
    if(!prepare && !load && !push) continue;
    const read=()=>painter.ctx.getImageData(x-43,y-92,86,88).data;
    const pixels=read(), original=painter.landing;
    painter.landing=null;
    painter.render({...g,contact:null,approach:null},0,settings);
    painter.landing=original;
    const control=read();
    let different=0;
    for(let i=0;i<pixels.length;i+=4)
      if(Math.abs(pixels[i]-control[i])+Math.abs(pixels[i+1]-control[i+1])+
        Math.abs(pixels[i+2]-control[i+2])>60) different++;
    if (prepare>0) prepared=Math.max(prepared,different);
    if (Math.max(load,push)>.12 && different>70) { frames++; strong=Math.max(strong,different); }
    log.push([g.ticks,different]);
  }
  const webgl=!!painter.cat;
  painter.r?.dispose();
  return {webgl,frames,strong,prepared,log,events,score:[g.landings,g.combo,g.netCharge],png:sheet.toDataURL()};
}
"""


def filmstrips(browser, output=None):
    page = browser.new_page()
    # file: images taint the fallback canvas. Serve the same local files under
    # one test origin and a subdirectory. All game journeys still use file:.
    prefix = 'https://jump.test/arcade/'
    def serve(route):
        path = (ROOT / route.request.url.removeprefix(prefix).split('?')[0]).resolve()
        if path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()
    page.route(prefix + '**', serve)
    page.goto(prefix + 'tedoodle-jump/index.html')
    page.evaluate("document.fonts.ready")
    for flat, motion in [(False, True), (True, True), (False, False), (True, False)]:
        for hz in (30, 60, 120, 0):
            for edge in (False, True) if hz == 30 else (False,):
                row = page.evaluate(FILM, dict(hz=hz, flat=flat, motion=motion, edge=edge))
                png = row.pop("png")
                if output:
                    tag = f"{'2d' if flat else '3d'}-{'full' if motion else 'reduced'}-{hz or 'slow'}"
                    path = output / (tag + ("-edge" if edge else "") + ".png")
                    path.write_bytes(b64decode(png.split(",")[1]))
                assert row["webgl"] != flat, row
                assert row["score"] == ([1, 0, 0] if edge else [1, 1, 1]), row
                assert row["frames"] >= 1 and row["prepared"] > 40, row
                if hz in (0, 30):
                    assert any("land" in b and "jump" in b for b in row["events"]), row
                print("Film", "2D" if flat else "3D", "full" if motion else "reduced", hz or "slow",
                      "edge" if edge else "centre", row["score"], row["frames"], "frames", row["strong"], "pixels")
    page.close()


# Use the game's actual key handlers. The main route deliberately misses the
# first seams so the final postcard must be reachable with no stamps at all.
POST_FLIGHT = """
({bonus, fall})=>{
  const {dx,center}=JumpGame;
  const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
  let held=0, sent=false, now=performance.now();
  const rooms=[run.section];
  for(let i=0;i<1200 && !run.gone;i++){
    const main=run.pads.find(p=>!p.bonus && p.y>run.from+30);
    let aim=main;
    if(bonus){
      aim=run.pads.find(p=>p.id===-main.id && (p.mark||p.leg)) || main;
      if(run.from===3651 && run.force>800) aim=run.pads.find(p=>p.mark==='roof');
      if(run.from===4735){
        aim=run.foes[0];
        if(!sent){key('Space',true);key('Space',false);sent=true;}
      }
    }
    const x=aim.kind==='cream'?aim.x:center(aim,run.time+.1);
    const delta=dx(x+(!bonus && main.id<13?38:0),run.x);
    const direction=fall && run.section===1?-1:Math.abs(delta)<12?0:Math.sign(delta);
    if(held!==direction){
      if(held) key(held<0?'ArrowLeft':'ArrowRight',false);
      if(direction) key(direction<0?'ArrowLeft':'ArrowRight',true);
      held=direction;
    }
    tickJump(now+=50);
    if(run.section!==rooms.at(-1)){
      rooms.push(run.section);
      if(document.getElementById('room').textContent!==JumpGame.names[run.section]) throw Error('room');
    }
  }
  if(!run.gone) throw Error('Route stopped at '+run.from);
  if(held) key(held<0?'ArrowLeft':'ArrowRight',false);
  for(let i=0;i<26;i++) tickJump(now+=50);
  return [rooms,run.complete,run.stamps,run.lives,run.rescues,run.highestPad];
}
"""


def delivery(browser, bonus, output=None):
    w, h = (1280, 800) if bonus else (320, 568)
    page = browser.new_page(viewport={"width": w, "height": h}, has_touch=not bonus, is_mobile=not bonus)
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.on("requestfailed", lambda r: errors.append(r.url))
    page.add_init_script(CLOCK)
    page.goto(PAGE)
    ev = page.evaluate
    ev(HOOK, False)
    if not bonus:
        ev("window.THREE=undefined")
    before = ev("localStorage.getItem('tedoodle-jump.save.v1')")
    page.click("[data-do=moon]")
    assert page.locator("#envelope").is_visible()
    assert ev("run.moon && !run.stamps && !run.section")
    if not bonus:
        result = ev(POST_FLIGHT, dict(bonus=False, fall=True))
        assert result[:3] == [[0, 1], False, 0], result
        page.click("[data-do=retry]")
        assert ev("""run.section===1 && run.time===0 && run.vx===0 && !run.meowWait &&
          !document.querySelector('.down') && run.foes.every(f=>f.phase==='waiting')""")
    result = ev(POST_FLIGHT, dict(bonus=bonus, fall=False))
    assert result == [list(range(0 if bonus else 1, 6)), True, 63 if bonus else 0, 3, 0, 78], result
    assert page.locator(".postcard li.inked").count() == (6 if bonus else 0)
    if output:
        page.screenshot(path=output / f"postcard-{w}.png", animations="disabled")
    page.click("[data-do=again]")
    assert ev("run.time===0 && run.section===0 && !run.complete && !run.stamps && !run.gone")
    page.click("#stop")
    page.click("[data-do=home]")
    page.reload()
    assert ev("localStorage.getItem('tedoodle-jump.save.v1')") == before
    assert ev("JSON.parse(localStorage.getItem('tedoodle-jump.moon.v1'))") == {
        "version": 1, "stamps": 63 if bonus else 0, "complete": True}
    assert page.locator("#album").inner_text() == ("6/6 ✓" if bonus else "0/6 ✓")
    assert not errors, errors[:2]
    print("Postcard", w, h, result)
    page.close()


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--frames", type=Path, help="Save filmstrips and postcards in this directory")
    output = parser.parse_args().frames
    if output:
        output.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        print("Chrome", browser.version)
        gestures(browser)
        filmstrips(browser, output)
        delivery(browser, False, output)
        delivery(browser, True, output)
        pilot(browser, 1280, 800, False, False)
        pilot(browser, 390, 844, True, True)
        pilot(browser, 844, 390, True, True)
        browser.close()
