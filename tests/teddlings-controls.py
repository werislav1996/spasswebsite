"""Teddlings in Chrome. Run with python tests/teddlings-controls.py (Playwright, Node).
Mouse and emulated touch operate the UI. Fast-forward to known puzzle timings
with Engine.step in planning pause. The danger pause uses the live frame loop.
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


def saved_game(browser, url):
    """Earn the campaign records once, then give each isolated profile a copy."""
    scripts = json.loads(subprocess.check_output(
        ["node", "-p", "JSON.stringify(require('./tests/teddlings-solutions.cjs'))"], cwd=ROOT))
    page = browser.new_page()
    page.goto(url)
    page.wait_for_function("!!window.teddlings")
    page.evaluate("""scripts => {
      const save = teddlings.campaign;
      for (const [i, level] of TD.LEVELS.slice(0,25).entries()) {
        if (!TD.Campaign.unlocked(save, level)) throw Error(level.id);
        const e = new TD.Engine(level).start();
        for (const [at,id,skill] of scripts[i+1]) {
          e.step(at-e.time);
          if (!(skill ? e.assign(id,skill) : e.interact(id)).ok) throw Error(level.id);
        }
        e.step(e.duration);
        if (e.saved !== e.total) throw Error(level.id);
        TD.Campaign.complete(save,level,e);
      }
      localStorage.setItem('teddlings.campaign',JSON.stringify(save));
    }""", scripts)
    state = page.context.storage_state()
    page.close()
    return state


def run(browser, url, state, width, height, touch=False):
    errors = []
    profile = f"{width}x{height}"
    page = browser.new_page(viewport={"width":width,"height":height}, storage_state=state,
                            has_touch=touch, is_mobile=touch,
                            reduced_motion="reduce" if width == 844 else "no-preference")
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(error.stack))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    page.wait_for_function("!!window.teddlings")
    cdp = page.context.new_cdp_session(page)

    def shot(name):
        if SHOTS:
            page.screenshot(path=Path(SHOTS) / f"{name}-{profile}.png")

    def click(selector):
        button = page.locator(selector)
        button.tap() if touch else button.click()

    def fingers(kind, *points):
        cdp.send("Input.dispatchTouchEvent", {
            "type":"touch"+kind, "touchPoints":[{"id":i,"x":x,"y":y} for i,(x,y) in enumerate(points)]
        })

    def start(n):
        started = page.evaluate("""n => {
            const a=teddlings;
            if(!a.start(n+2)) return false;
            a.pause(true);
            return true;
        }""", n)
        assert started
        click("#btn-plan")
        assert page.evaluate("teddlings.paused && !teddlings.overlay")

    def at(seconds):
        page.evaluate("""s => {
            const e=teddlings.engine;
            if (!teddlings.paused || s<e.time-1e-7) throw Error('Invalid timeline');
            e.step(s-e.time);
        }""", seconds)

    def head(cat_id):
        # Centre the camera for precise input at every scale. Never move a cat.
        return page.evaluate("""id => {
            const a=teddlings, c=a.engine.cats.find(c=>c.id===id), r=a.renderer;
            a.setFollow(false);
            r.setZoom(1.3);
            r.focusPoint(c.x,c.y-26,true);
            const p=r.worldToScreen(c.x,c.y-26), b=r.canvas.getBoundingClientRect();
            const x=p.x+b.x, y=p.y+b.y;
            if (document.elementFromPoint(x,y)!==r.canvas) throw Error('Target obscured '+id);
            return [x,y];
        }""", cat_id)

    def order(cat_id, skill, preview=False):
        click(f'[data-skill="{skill}"]')
        x,y = head(cat_id)
        if touch:
            fingers("Start", (x,y))
        else:
            page.mouse.move(x,y)
            page.mouse.down()
        assert page.evaluate("teddlings.aim?.catId") == cat_id
        if preview:
            assert page.evaluate("""() => {
                const a=teddlings,p=a.aim.preview,q=p.path.at(-1);
                return p.outcome==='land' && p.tick===956 && !p.unsafe && !!p.warning &&
                       Math.abs(q.x-417.73)<.01 && q.y===487 && a.engine._ticks===840;
            }""")
            page.wait_for_function("""() => {
                const a=teddlings,r=a.renderer,p=a.aim.preview;
                return [...p.path,...p.warning].every(q=>{
                    const u=r.worldToScreen(q.x,q.y);
                    return u.x>0 && u.x<r.width && u.y>0 && u.y<r.height;
                });
            }""")
            shot("forecast")
        if touch:
            fingers("End")
        else:
            page.mouse.up()

    def result(saved, lost, stars, challenge):
        page.evaluate("teddlings.engine.step(teddlings.engine.duration)")
        page.locator("#results").wait_for()
        assert page.evaluate("[teddlings.engine.saved,teddlings.engine.lost,teddlings.engine.stars]") == [saved,lost,stars]
        assert page.locator("#result-stars .lit").count() == stars
        assert page.evaluate("teddlings.engine.challenges") == ([challenge] if challenge else [])
        title = page.locator("#challenge-title").inner_text().lower()
        hint = page.locator("#challenge-hint").inner_text().lower()
        if challenge:
            assert challenge.lower() in title, title
        else:
            assert "geschafft" not in title and "alle neun über die ziellinie" in hint
        if challenge == "Ohne Brücke":
            assert "7 per feder" in hint
        if challenge == "Ein einziger Auftrag":
            assert "ohne brücke" in hint
        shot("result-"+(challenge or str(saved)).replace(" ","-"))

    # Pinch or wheel, then drag. Both gestures must release all pointers.
    start(26)
    bounds = page.locator("#game").bounding_box()
    x,y = (bounds[k]+bounds[dim]/2 for k,dim in (("x","width"),("y","height")))
    scale = page.evaluate("teddlings.renderer.scale")
    if touch:
        fingers("Start", (x-45,y),(x+45,y))
        fingers("Move", (x-85,y),(x+85,y))
        fingers("End")
    else:
        page.mouse.move(x,y)
        page.mouse.wheel(0,-190)
    page.wait_for_function("before=>teddlings.renderer.scale>before",arg=scale)
    before = page.evaluate("teddlings.renderer.camera.x")
    if touch:
        fingers("Start", (x,y))
        fingers("Move", (x-60,y))
        fingers("End")
    else:
        page.mouse.down()
        page.mouse.move(x-60,y,steps=4)
        page.mouse.up()
    assert page.evaluate("teddlings.renderer.camera.x") > before
    assert page.evaluate("!teddlings.gestureActive && !teddlings.aim && !teddlings.pointers.size")
    # Issue each order by pointing at the cat. Rewind to the stopped cat on the unbuilt crossing.
    at(6.5)
    order(2,"bridge")
    at(7)
    order(4,"jump",preview=True)
    assert page.evaluate("teddlings.engine.cats[3].state==='fall' && teddlings.engine.inventory.jump===1")
    at(8.4)
    order(4,"stop")
    if page.evaluate("!!teddlings.pending"):
        assert page.evaluate("teddlings.pending.catId===4")
        click("#btn-cycle")
        assert page.evaluate("teddlings.pending.catId===2")
        assert page.locator("#btn-confirm").is_disabled()
        click("#btn-cycle")
        click("#btn-confirm")
    assert page.evaluate("teddlings.engine.cats[3].state==='block' && teddlings.engine.blockers===1")
    at(12)
    order(4,"stop")
    assert page.evaluate("teddlings.engine.cats[3].state==='walk' && !teddlings.engine.blockers")
    at(13.4)
    click("#btn-rewind")
    assert page.evaluate("""() => {
        const {engine:e,renderer:r,paused,rewinds}=teddlings;
        return paused && rewinds===1 && e._ticks===1008 && e.cats[1].state==='build' &&
               e.cats[3].state==='block' && !r.poses.size && !r.particles.length && !e.events.length;
    }""")
    at(12)
    order(4,"stop")
    at(15)
    order(1,"dig")
    result(9,0,3,"Alle neun über die Ziellinie")

    start(22)
    at(16.5)
    order(1,"bridge")
    at(21.5)
    click("#btn-rewind")
    assert page.evaluate("""() => {
        const {engine:e,renderer:r,paused,rewinds}=teddlings;
        return paused && rewinds===1 && e._ticks===1980 && e.cats[1].state==='ride' &&
               e.cats[2].state==='ride' && !r.poses.size && !r.particles.length && !e.events.length;
    }""")
    result(7,0,3,"Ein einziger Auftrag")

    # Lift exit with three coincident cats. Cancelling is free. The second
    # selection starts in real time, so a frozen tick proves the dialog pauses play.
    start(22)
    for t,cat_id in [(12,1),(20,2),(20.3,3)]:
        at(t)
        order(cat_id,"jump")
        if page.evaluate("!!teddlings.pending"):
            click("#btn-confirm")
    at(28)
    order(4,"jump")
    assert page.evaluate("teddlings.candidates") == [4,5,6]
    click("#btn-cycle")
    click("#btn-cancel")
    assert page.evaluate("!teddlings.pending && teddlings.engine.inventory.jump===4")
    click("#btn-pause")
    order(4,"jump")
    ticks = page.evaluate("teddlings.engine._ticks")
    assert not page.evaluate("teddlings.paused")
    for chosen in [5,6,4,5]:
        click("#btn-cycle")
        assert page.evaluate("teddlings.pending.catId") == chosen
        assert page.evaluate("teddlings.pending.preview.catId") == chosen
        assert f"TED {chosen}" in page.locator("#command-title").inner_text().upper()
        current = page.locator("#command-current").inner_text().lower()
        assert "rechts" in current and "läuft" in current, current
        assert page.evaluate("teddlings.engine._ticks") == ticks
        assert page.evaluate("teddlings.engine.inventory.jump") == 4
    assert page.evaluate("""() => {
        const a=teddlings,p=a.pending.preview,r=a.renderer,b=r.canvas.getBoundingClientRect();
        return p.spring.length>1 && [p.path.at(-1),p.spring.at(-1)].every(q=>{
            const u=r.worldToScreen(q.x,q.y);
            return document.elementFromPoint(b.left+u.x,b.top+u.y)===r.canvas;
        });
    }""")
    shot("lift-group")
    click("#btn-confirm")
    assert page.evaluate("""() => {
        const e=teddlings.engine;
        return !teddlings.pending && e.inventory.jump===3 &&
            e.cats.slice(3,6).map(c=>c.state).join(',')==='walk,fall,walk';
    }""")

    # Test the other route all the way to the result at exact command times.
    start(22)
    for cat_id,t in enumerate([12,20,20.3,28,28.3,28.6,36],1):
        at(t)
        order(cat_id,"jump")
        if page.evaluate("!!teddlings.pending"):
            click("#btn-confirm")
    result(7,0,3,"Ohne Brücke")

    if not touch:
        # Track the expensive call itself. Hovering in real time only locates
        # the cat. Paused hover can reuse one prediction until the world changes.
        start(26)
        at(6.5)
        order(2,"bridge")
        at(7)
        click('[data-skill="jump"]')
        x,y = head(4)
        page.evaluate("""() => {
            const e=teddlings.engine, original=e.preview;
            window.projections=0;
            e.preview=function(...args){ projections++; return original.apply(this,args); };
        }""")
        page.mouse.move(x,y)
        page.wait_for_function("teddlings.hover?.preview.tick===956")
        page.wait_for_timeout(260)
        assert page.evaluate("projections===1")
        page.mouse.down()
        assert page.evaluate("projections===1 && teddlings.aim.preview.tick===956")
        page.mouse.move(x+50,y)
        page.mouse.up()
        assert page.evaluate("teddlings.engine.inventory.jump===2")
        page.mouse.move(*head(4))
        page.wait_for_function("projections===2")
        # Even at the same time and on the same cat, another order or a
        # restore invalidates the planning preview.
        assert page.evaluate("""() => {
            const e=teddlings.engine;
            window.beforeStop=e.snapshot();
            return e.assign(1,'stop').ok;
        }""")
        page.wait_for_function("projections===3 && teddlings.hover?.catId===4")
        assert page.evaluate("teddlings.engine.restore(beforeStop)")
        page.wait_for_function("projections===4 && teddlings.hover?.catId===4")
        click("#btn-pause")
        x,y = head(4)
        page.mouse.move(x,y)
        page.wait_for_function("teddlings.hover?.catId===4 && teddlings.engine.time>7.15")
        assert page.evaluate("projections===4 && !teddlings.hover.preview.path")
        page.mouse.down()
        assert page.evaluate("""() => {
            const a=teddlings, p=a.aim;
            return projections===5 && p.tick===a.engine._ticks &&
                   p.preview.tick===a.engine.preview(4,'jump').tick;
        }""")
        page.mouse.move(x+50,y)
        page.mouse.up()

        # All nine can also be saved without a landing on the growing bridge.
        for jump in (False, True):
            start(26)
            at(6.5)
            order(2,"bridge")
            if jump:
                at(7)
                order(4,"jump")
            at(15)
            order(1,"dig")
            result(8,1,2,None) if jump else result(9,0,3,None)

    start(1)
    click("#btn-pause")
    click("#btn-fast")
    assert page.evaluate("!!teddlings.advance")
    page.wait_for_function("teddlings.paused")
    assert page.evaluate("""!teddlings.advance && teddlings.engine.lost===0 &&
                            teddlings.engine.time>5.25 && teddlings.engine.time<5.32""")
    assert not errors, errors
    print(profile, "emulated touch" if touch else "mouse", "passed", flush=True)
    page.close()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT))) as httpd:
        threading.Thread(target=httpd.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                chrome = pw.chromium.launch(channel="chrome",headless=True)
                url = f"http://127.0.0.1:{httpd.server_port}/teddlings.html"
                state = saved_game(chrome,url)
                run(chrome,url,state,1366,768)
                run(chrome,url,state,390,844,True)
                run(chrome,url,state,844,390,True)
                chrome.close()
        finally:
            httpd.shutdown()
