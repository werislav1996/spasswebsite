"""Optional UI integration test. Needs Python Playwright, Chrome and Node.
Run with python tests/teddlings-browser.py. Uses an ephemeral loopback server.
Set TEDDLINGS_TIMING=1 to measure real time from the last order in 24 and 30.
"""
import json
import os
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.environ.get("TEDDLINGS_SCREENSHOTS")


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def shot(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".png"))


def run(browser, url):
    errors = []
    page = browser.new_page(viewport={"width": 1366, "height": 840}, has_touch=True)
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(error.stack))
    cdp = page.context.new_cdp_session(page)

    def touch(kind, points):
        cdp.send("Input.dispatchTouchEvent", {
            "type":kind,"touchPoints":[{"id":i,"x":x,"y":y} for i,(x,y) in enumerate(points)]
        })

    page.goto(url)
    page.wait_for_function("!!window.teddlings")
    assert page.locator("#worlds button").count() == 7
    assert page.locator("#flat button").count() == 3
    page.locator("#btn-start").click()
    page.locator("#btn-confirm").wait_for()
    shot(page, "tutorial")
    page.locator("#btn-confirm").click()
    page.locator("#btn-pause").click()
    page.locator("#btn-pause-menu").click()
    page.locator('[data-world="6"]').click()
    assert page.locator("#btn-start").is_disabled()
    assert not page.evaluate("teddlings.start(32)")
    page.locator('[data-world="1"]').click()
    assert page.locator("#flat button").count() == 5
    page.set_viewport_size({"width": 390, "height": 844})
    shot(page, "portrait")
    page.locator("#btn-start").tap()
    page.locator("#btn-fast").tap()
    assert page.evaluate("!!teddlings.advance")
    page.keyboard.press("ArrowLeft")
    assert page.evaluate("!teddlings.advance && teddlings.speed===1")
    page.keyboard.press("v")
    page.wait_for_function("teddlings.paused")
    assert page.evaluate("!teddlings.advance && !teddlings.overlay && teddlings.engine.lost===0")
    assert page.evaluate("5.25 < teddlings.engine.time && teddlings.engine.time < 5.32")
    assert page.locator("#btn-fast").get_attribute("aria-pressed") == "false"
    shot(page, "forecast")
    page.wait_for_timeout(150)
    assert page.evaluate("teddlings.engine.time < 5.32")
    page.keyboard.press("r")
    page.locator("#btn-speed").tap()
    assert page.evaluate("teddlings.speed") == 2
    page.wait_for_function("teddlings.engine.time>5.25")
    page.locator("#btn-pause").tap()
    page.locator("#btn-plan").tap()
    page.locator('[data-skill="bridge"]').tap()
    # A real touch command in planning pause, targeting the on-screen head.
    def target():
        return page.evaluate("""() => {
          const a=teddlings,c=a.engine.cats[0],r=a.renderer,p=r.worldToScreen(c.x,c.y-26);
          const box=r.canvas.getBoundingClientRect();return [p.x+box.x,p.y+box.y];
        }""")
    frozen = page.evaluate("teddlings.engine.time")
    x,y=target()
    touch("touchStart",[(x,y)])
    assert page.evaluate("teddlings.aim?.preview?.segments.length===12")
    touch("touchMove",[(x-40,y)])
    touch("touchEnd",[])
    assert page.evaluate("teddlings.engine.inventory.bridge") == 1
    page.touchscreen.tap(*target())
    assert page.evaluate("teddlings.engine.cats[0].state") == "build"
    assert page.evaluate("teddlings.engine.time") == frozen
    page.locator("#btn-rewind").tap()
    assert page.evaluate("teddlings.engine.time") <= frozen - 4.99
    assert page.evaluate("teddlings.engine.inventory.bridge") == 1
    assert page.evaluate("teddlings.paused && teddlings.rewinds===1")
    prior=page.evaluate("teddlings.renderer.scale")
    touch("touchStart",[(140,410),(242,410)])
    touch("touchMove",[(94,410),(288,410)])
    touch("touchEnd",[])
    assert page.evaluate("teddlings.renderer.scale") > prior
    assert not page.evaluate("teddlings.gestureActive")
    page.locator("#btn-zoom-in").tap()
    assert page.locator("#minimap").is_visible()
    page.locator("#minimap").tap(position={"x": 78, "y": 35})
    assert page.evaluate("teddlings.renderer.camera.x>720")
    page.locator("#btn-fit").tap()
    assert page.evaluate("teddlings.renderer.zoomMode") == "fit"
    page.keyboard.press("r")
    assert page.evaluate("teddlings.rewinds===2 && teddlings.engine.time<1")
    # Let the same level fail naturally. Check warning and recovery.
    page.locator("#btn-speed").tap()
    page.locator("#failure-panel").wait_for(timeout=15000)
    page.locator("#btn-recover").tap()
    assert page.evaluate("teddlings.paused && !teddlings.overlay")
    page.set_viewport_size({"width": 1366, "height": 840})
    page.reload()
    page.wait_for_function("!!window.teddlings")
    assert page.evaluate("teddlings.campaign.last") == "sofakante"
    scripts = json.loads(subprocess.check_output(
        ["node", "-p", "JSON.stringify(require('./tests/teddlings-solutions.cjs'))"], cwd=ROOT))
    # Unlock each following stage by solving the previous one. Only advance
    # simulation time and issue orders, never edit positions, scores or unlocks.
    for number in range(1, 31):
        page.evaluate("""([index,orders])=>{
          const a=teddlings;
          if(!a.start(index))throw Error('Locked '+index);
          a.pause(true);document.getElementById('btn-plan').click();
          const e=a.engine, r=a.renderer;
          const paint=()=>r.draw(e,{mode:'play',paused:true,dt:1/60});
          r.fitWorld();
          for(const point of [...e.level.groups,e.goal,...e.devices,...e.terrain]){
            const p=r.worldToScreen(point.x,point.y);
            if(p.x<0||p.x>r.width||p.y<0||p.y>r.height)throw Error('Camera coverage');
            r.setZoom(1.3);r.focusPoint(point.x,point.y,true);
            const q=r.worldToScreen(point.x,point.y);
            if(q.x<0||q.x>r.width||q.y<0||q.y>r.height)throw Error('Zoom coverage');
            r.fitWorld();
          }
          for(const [at,id,skill] of orders){
            e.step(at-e.time);
            if(!skill){if(!a.interact(id))throw Error('Interaction '+id);continue;}
            a.selectCat(id,skill);
            if(!a.pending?.preview.valid)throw Error(index+' '+skill+' '+a.pending?.preview.reason);
            r.draw(e,{mode:'play',paused:true,candidateId:id,preview:a.pending.preview});
            a.confirm();paint();
          }
          r.fitWorld();paint();
        }""", [number+2, scripts[str(number)]])
        if number in (5, 6, 10, 12, 15, 18, 19, 22, 25, 30):
            shot(page, "stage-" + str(number))
        page.evaluate("""() => {
          const a=teddlings;
          a.engine.step(a.engine.duration);
          a.pause(false);
        }""")
        page.wait_for_function("teddlings.mode==='result'")
        assert page.evaluate("teddlings.engine.saved===teddlings.engine.total"), number
        assert page.locator("#result-stars .lit").count() == 3
    page.locator("#results").wait_for()
    shot(page, "result")
    page.locator("#btn-campaign-menu").click()
    assert page.locator("#journey").evaluate("el=>el.value") == 30
    page.reload()
    page.wait_for_function("!!window.teddlings")
    assert page.evaluate("teddlings.campaign.last") == "festmahl"
    assert "90 / 90" in page.locator("#campaign-intro").inner_text()
    # Exercise the optional paths through the same UI command previews.
    for n, orders in [
        (22, [[at, i, "jump"] for i, at in enumerate([12.15,20.25,20.75,28.25,28.5,28.75,36.25], 1)]),
        (24, [[2.5, 1, "dig"]]),
    ]:
        page.evaluate("""([n,orders])=>{
          const a=teddlings;
          if(!a.start(n+2))throw Error('Locked '+n);
          const e=a.engine;
          for(const [at,id,skill] of orders){
            e.step(at-e.time);
            a.selectCat(id,skill);
            if(!a.pending?.preview.valid)throw Error(n+' '+skill);
            a.confirm();
          }
          document.getElementById('btn-fast').click();
        }""", [n, orders])
        page.wait_for_timeout(350)
        shot(page, "detour-" + str(n))
        page.wait_for_function("teddlings.mode==='result'", timeout=12000)
        assert page.evaluate("teddlings.engine.stars===3 && teddlings.engine.bonusCollected===1")
    page.reload()
    page.wait_for_function("!!window.teddlings")
    # Use the real frame loop after the last command. Both runs start from
    # the same input script and include the normal renderer and HUD.
    if os.environ.get("TEDDLINGS_TIMING"):
        for n in (24, 30):
            results = []
            for fast in (False, True):
                result = page.evaluate("""async ([n,orders,fast])=>{
                  const a=teddlings;
                  if(!a.start(n+2))throw Error('Locked '+n);
                  const e=a.engine;
                  for(const [at,id,skill] of orders){
                    e.step(at-e.time);
                    if(!e.assign(id,skill).ok)throw Error('Order '+id);
                  }
                  const begin=performance.now();
                  a.lastTime=begin;
                  if(fast)document.getElementById('btn-fast').click();
                  while(a.mode==='play'){
                    await new Promise(requestAnimationFrame);
                    if(a.paused||performance.now()-begin>150000)throw Error('Stalled '+n);
                  }
                  return [(performance.now()-begin)/1000,e.saved,e.lost,e.stars,e.bonusCollected,e.time];
                }""", [n, scripts[str(n)], fast])
                results.append(result)
            normal, fast = results
            print(f"Stage {n} remaining wait in Chrome: {normal[0]:.2f}s at 1x, {fast[0]:.2f}s at 8x", flush=True)
            assert normal[1:] == fast[1:] and fast[2:5] == [0, 3, 1]
            assert fast[0] < normal[0] / 3
        page.reload()
        page.wait_for_function("!!window.teddlings")
    page.locator('[data-world="6"]').click()
    page.locator('[data-stage="32"]').click()
    for width, height in [(360,800),(390,844),(844,390),(320,640)]:
        page.set_viewport_size({"width":width, "height":height})
        page.wait_for_timeout(160)
        shot(page,"menu-"+str(width))
        page.locator("#btn-start").tap()
        advance = page.locator("#btn-fast")
        bounds = advance.bounding_box()
        assert bounds["width"]>=44 and bounds["height"]>=44
        assert advance.evaluate("el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el}")
        tempo = page.locator("#btn-speed")
        advance.tap()
        assert page.evaluate("!!teddlings.advance")
        tempo.tap()
        assert page.evaluate("!teddlings.advance && teddlings.speed===2")
        page.locator("#btn-pause").tap()
        page.locator("#btn-plan").tap()
        if width==390:
            rack=page.locator(".skill-rack")
            y=rack.bounding_box()["y"]+24
            touch("touchStart",[(340,y)])
            for x in [310,265,200,130,80,21]:
                touch("touchMove",[(x,y)])
                page.wait_for_timeout(22)
            touch("touchEnd",[])
            page.wait_for_function("document.querySelector('.skill-rack').scrollLeft>100")
        for skill in ("bridge","scratch","dig","lure","jump","glide","stop"):
            button=page.locator('[data-skill="'+skill+'"]')
            button.tap()
            assert page.evaluate("teddlings.selectedSkill") == skill
            bounds=button.bounding_box()
            assert bounds["width"]>=80 and bounds["height"]>=44
        shot(page,"final-"+str(width))
        page.evaluate("teddlings.engine.step(4)")
        page.locator("#btn-cycle-follow").tap()
        assert page.evaluate("teddlings.followId") == 2
        page.locator("#btn-pause").tap()
        page.locator("#btn-pause").tap()
        page.locator("#btn-pause-menu").tap()
    # Migrate the real apartment record through the old integer-based format.
    page.evaluate("""() => {
      localStorage.setItem('teddlings.best',JSON.stringify(teddlings.campaign.best.wohnung));
      localStorage.setItem('teddlings.campaign','3');
    }""")
    page.reload()
    page.wait_for_function("!!window.teddlings")
    assert page.evaluate("teddlings.campaign.learned===3 && teddlings.campaign.best.wohnung.saved===20")
    assert page.evaluate("teddlings.campaign.last==='sofakante'")
    assert page.evaluate("teddlings.start(12)")
    assert not errors, errors
    print("Passed Chrome campaign, progress, camera, pause, failure, rewind and touch checks.")


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1",0), partial(Handler,directory=str(ROOT))) as httpd:
        threading.Thread(target=httpd.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                chrome = pw.chromium.launch(channel="chrome",headless=True)
                run(chrome, "http://127.0.0.1:%d/teddlings.html" % httpd.server_port)
                chrome.close()
        finally:
            httpd.shutdown()
