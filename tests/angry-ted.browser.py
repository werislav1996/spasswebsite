"""Chrome integration test. Run python tests/angry-ted.browser.py with Playwright installed."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
ROUTES = json.loads((ROOT / "tests/angry-ted.routes.json").read_text("utf-8"))
# Control only the page's frame clock. Use the real UI, physics, canvas and audio.
CLOCK = """
const raf = requestAnimationFrame.bind(window);
let tick, ms = 0;
window.requestAnimationFrame = fn => fn.name === 'frame' ? (tick = fn, 1) : raf(fn);
window.stepFrames = (count = 1) => {
  for (let i=0; i<count; i++) tick(ms += 16);
};
window.game = () => AngryTedGame.getState();
window.until = predicate => {
  for (let i=0; i<1600; i++) {
    if (predicate()) return;
    stepFrames();
  }
  throw Error('Timeout at ' + game().level + ' / ' + game().model.phase);
};
"""


def open_game(browser, path, reduced=False):
    errors = []
    page = browser.new_page(viewport={"width": 1366, "height": 768}, has_touch=True,
                            reduced_motion="reduce" if reduced else "no-preference")
    page.set_default_timeout(8000)
    page.add_init_script(CLOCK)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("requestfailed", lambda r: errors.append(r.url[:100]))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.goto(path.as_uri())
    page.wait_for_function("window.AngryTedGame?.getState().ready")
    page.evaluate("""() => {
        const original = AngryTedRenderer.prototype.draw;
        AngryTedRenderer.prototype.draw = function(...args) {
          window.view = this;
          return original.apply(this, args);
        };
        const trace = AngryTedRenderer.prototype.traceMarks;
        window.markDraws = 0;
        AngryTedRenderer.prototype.traceMarks = function(g, shot) {
          ++window.markDraws;
          if (shot.contact) window.markScreen = new DOMPoint(shot.contact.x,shot.contact.y).matrixTransform(g.getTransform());
          return trace.call(this,g,shot);
        };
        const event = AngryTedAudio.prototype.event;
        AngryTedAudio.prototype.event = function(e) {
          window.sound = this;
          return event.call(this,e);
        };
        stepFrames(3);
    }""")
    return page, errors


def launch(page, shot):
    angle, power, trigger = shot
    page.locator("#fineAimBtn").click()
    page.evaluate("""([angle,power]) => {
        for(const [id,value] of [['aimAngle',angle],['aimPower',power/100]]) {
          const input=document.getElementById(id);
          input.value=value;
          input.dispatchEvent(new Event('input', {bubbles:true}));
        }
    }""", [angle, power])
    page.keyboard.press("Enter")
    assert page.evaluate("game().model.phase==='flying'")
    if trigger:
        page.evaluate("x=>until(()=>game().model.projectile?.position.x>=x || !game().model.abilityAvailable)", trigger)
        assert page.evaluate("game().model.abilityAvailable")
        page.keyboard.press("Space")
        assert not page.evaluate("game().model.abilityAvailable")


def fire(page, shot):
    launch(page,shot)
    page.evaluate("until(()=>['ready','won','lost'].includes(game().model.phase))")
    if page.evaluate("game().model.phase!=='ready'"):
        page.evaluate("until(()=>game().screen==='result')")


def check_layout(page):
    for width, height in [(320,568),(390,844),(568,320),(844,390),(800,600),(900,650),(1024,620),(1366,768)]:
        page.set_viewport_size({"width":width, "height":height})
        for n in [8,15,18,22,24]:
            page.evaluate("""n => {
                AngryTedGame.startLevel(n-1);
                window.dispatchEvent(new Event('resize'));
                stepFrames(3);
            }""", n)
            assert page.evaluate("""() => {
                const {x,y}=view.screenPoint(205,490);
                return document.elementFromPoint(x,y).id==='gameCanvas' && game().model.targets.every(t=>{
                  const p=view.screenPoint(t.position.x,t.position.y-54);
                  return p.x>=0 && p.x<innerWidth && p.y>=0 && p.y<innerHeight &&
                    document.elementFromPoint(p.x,p.y).id==='gameCanvas';
                });
            }"""), (width,height,n)
            if n != 18:
                page.locator("#switchTed").click()
                page.locator("#fineAimBtn").click()
                assert not page.locator("#toast").is_visible()
                assert page.locator("#aimAngle").is_visible()
                page.keyboard.press("Escape")


def check_touch(page):
    # Use Chrome's actual touch stream, including pointer capture and isPrimary.
    cdp = page.context.new_cdp_session(page)

    def touch(action, *points):
        cdp.send("Input.dispatchTouchEvent", {"type": "touch" + action, "touchPoints": list(points)})

    for width, height in [(390,844), (844,390)]:
        page.set_viewport_size({"width":width, "height":height})
        start = page.evaluate("""() => {
            AngryTedGame.startLevel(0);
            window.dispatchEvent(new Event('resize'));
            stepFrames(3);
            return {id:1,...view.screenPoint(205,490)};
        }""")
        pull = {"id":1, "x":start["x"]-44, "y":start["y"]+26}
        other = {"id":2, "x":width*.67, "y":height*.55}
        for end in ("Cancel", "End"):
            touch("Start", start)
            touch("Move", pull)
            aim = page.evaluate("[game().angle, game().power]")
            touch("Start", pull, other)
            touch("Move", pull, {**other,"x":other["x"]-67})
            assert page.evaluate("[game().angle, game().power]") == aim
            assert page.evaluate("game().aimVisible && !game().model.shotsUsed")
            touch(end)
            page.evaluate("stepFrames(2)")
            if end == "Cancel":
                assert page.evaluate("!game().aimVisible && !game().model.shotsUsed && !game().model.lastShot")
            else:
                assert page.evaluate("game().model.shotsUsed===1 && game().model.abilityAvailable")
                page.touchscreen.tap(int(other["x"]),int(other["y"]))
                assert page.evaluate("!!game().model.lastShot.ability && !game().model.abilityAvailable")
    cdp.detach()


def check_trace(page):
    page.evaluate("AngryTedGame.startLevel(12)")
    fire(page,[60,50,320])
    shot = page.evaluate("game().model.lastShot")
    assert shot["ability"]["y"] < shot["contact"]["y"] - 100
    assert shot["points"][0] == {"x":205,"y":490}
    assert 4 < len(shot["points"]) < 32
    assert page.evaluate("markDraws===0 && game().model.phase==='ready'")
    page.keyboard.press("ArrowUp")
    for width, height in [(390,844), (844,390)]:
        page.set_viewport_size({"width":width, "height":height})
        assert page.evaluate("""() => {
            const before=markDraws;
            window.dispatchEvent(new Event('resize'));
            stepFrames(3);
            const {x,y}=game().model.lastShot.contact, screen=view.screenPoint(x,y);
            return markDraws>before && Math.hypot(screen.x-markScreen.x/view.dpr,screen.y-markScreen.y/view.dpr)<.1;
        }""")
        assert page.evaluate("game().model.lastShot") == shot
    page.keyboard.press("Escape")
    page.locator("#showTrace").uncheck()
    page.locator("#resumeBtn").click()
    page.keyboard.press("f")
    assert page.evaluate("() => {const n=markDraws;stepFrames(3);return game().aimVisible && markDraws===n}")
    page.keyboard.press("Escape")
    page.keyboard.press("Escape")
    page.locator("#showTrace").check()
    page.locator("#resumeBtn").click()
    page.keyboard.press("f")
    assert page.evaluate("() => {const n=markDraws;stepFrames(3);return markDraws>n}")
    page.keyboard.press("Enter")
    assert page.evaluate("""() => {
        const n=markDraws; stepFrames(3);
        const shot=game().model.lastShot;
        return markDraws===n && game().model.shotsUsed===2 && !shot.contact && !shot.ability;
    }""")
    for _ in range(3):
        page.keyboard.press("r")
        assert page.evaluate("!game().model.lastShot && !game().model.shotsUsed")
    page.evaluate("AngryTedGame.startLevel(4)")
    fire(page,[75,20,0])
    assert page.evaluate("game().model.lastShot.ability.y<game().model.lastShot.contact.y")
    fire(page,[45,60,300])
    assert page.evaluate("!!game().model.lastShot.ability && !game().model.lastShot.contact")
    page.evaluate("AngryTedGame.startLevel(8)")
    assert page.evaluate("!game().model.lastShot")
    fire(page,[75,20,240])
    assert page.evaluate("""() => {
        const {ability,branches,contact}=game().model.lastShot;
        return branches.length===3 && branches.some(b=>b.contact===contact) &&
          branches.every(b=>b.points[0].x===ability.x && b.points.length<32 && b.contact);
    }""")


def check_cascade(page):
    page.locator("#pauseBtn").click()
    page.locator("#pauseSoundBtn").click()
    page.locator("#resumeBtn").click()
    page.evaluate("AngryTedGame.startLevel(23)")
    for interrupt in ("mute", "restart"):
        launch(page,ROUTES["24"]["win"][0])
        # Stop within the same task so the real 80 ms material timers are still pending.
        assert page.evaluate("""interrupt => {
            until(()=>sound.materials.size && [...view.fractures.values()].some(f=>f.type==='break'));
            if (!view.particles.some(p=>p.material) || view.shake<=0) return false;
            if (interrupt==='mute') sound.setMuted(true);
            else document.getElementById('restartBtn').click();
            return !sound.materials.size && (interrupt!=='mute' || (!sound.voices.size && !sound.timer));
        }""",interrupt)
        if interrupt == "mute":
            page.evaluate("sound.setMuted(false)")
            page.locator("#restartBtn").click()
        page.evaluate("stepFrames(3)")
        assert page.evaluate("!view.fractures.size && !view.particles.length && !game().model.lastShot")
    page.locator("#pauseBtn").click()
    page.locator("#pauseSoundBtn").click()
    page.locator("#resumeBtn").click()


def exercise(page):
    page.locator("#soundBtn").click()
    page.locator("#startBtn").click()
    page.evaluate("stepFrames(4)")
    assert page.evaluate("game().level===0")
    point = page.evaluate("view.screenPoint(205,490)")
    page.mouse.move(point["x"],point["y"])
    page.mouse.down()
    page.mouse.move(point["x"]-70,point["y"]+40)
    page.keyboard.press("Escape")
    page.mouse.up()
    assert page.evaluate("game().screen==='pause' && game().model.shotsUsed===0")
    page.locator("#resumeBtn").click()
    page.mouse.move(point["x"],point["y"])
    page.mouse.down()
    page.mouse.move(point["x"]-75,point["y"]+55)
    page.mouse.up()
    page.evaluate("stepFrames(12)")
    assert page.evaluate("game().model.shotsUsed===1 && game().model.abilityAvailable")
    page.touchscreen.tap(410,300)
    assert not page.evaluate("game().model.abilityAvailable")
    page.keyboard.press("Escape")
    paused = page.evaluate("game().model.time")
    page.evaluate("stepFrames(10)")
    assert page.evaluate("game().model.time")==paused
    page.locator("#pauseHelpBtn").click()
    assert page.locator(".help-ability img").count()==4
    assert page.evaluate("new Set([...document.querySelectorAll('.help-ability img')].map(i=>i.src)).size===4")
    page.locator("#closeHelpBtn").click()
    page.locator("#pauseRestartBtn").click()
    assert page.evaluate("game().model.shotsLeft===3")
    check_touch(page)
    check_trace(page)
    check_cascade(page)
    check_layout(page)
    for key in ["8","16","24","24b"]:
        page.set_viewport_size({"width":390, "height":844} if key=="24b" else {"width":1024,"height":620})
        page.evaluate("n=>{ AngryTedGame.startLevel(n-1);stepFrames(3); }", int(key.rstrip("b")))
        if key.endswith("b"):
            before = page.locator("#shotQueue").get_attribute("aria-label")
            page.locator("#switchTed").tap()
            assert page.locator("#shotQueue").get_attribute("aria-label")!=before
        assert page.evaluate("""[...document.querySelectorAll('.shot-token')].every((el,i)=>
            el.dataset.type===game().model.shotTypes[i] && el.querySelector('img').naturalWidth>0)""")
        for shot in ROUTES[key]["win"]:
            fire(page,shot)
        assert page.evaluate("game().screen==='result' && game().model.stars===5"), key
        assert page.locator("#resultStars .earned").count()==5
        assert page.locator("#story").is_visible()==key.startswith("24")
        page.locator("#retryBtn").click()
        assert page.evaluate("game().model.route")==int(key.endswith("b"))
    best = page.evaluate('game().progress[23].score')
    for _ in range(3):
        fire(page,[75,20,0])
    assert page.evaluate("game().model.phase==='lost' && game().progress[23].stars===5")
    page.locator("#resultMenuBtn").click()
    page.reload()
    page.wait_for_function("window.AngryTedGame?.getState().ready")
    assert page.evaluate("game().progress[23].stars===5 && JSON.parse(localStorage['angryTed.muted'])")
    assert page.evaluate("game().progress[23].score") == best
    page.locator("#levelSelectBtn").click()
    page.locator("#house button").last.click()
    assert page.locator(".level-population").all_text_contents()==["7 Laras","7 Laras","8 Laras","9 Laras"]
    page.locator("[data-level='23']").click()
    assert page.evaluate("game().model.targetsTotal===9")
    page.evaluate("""() => {
        localStorage.removeItem('angryTed.progress.v4');
        localStorage['angryTed.progress.v3']=JSON.stringify(Array(12).fill({stars:4,score:980,cleared:true}));
    }""")
    page.reload()
    page.locator("#startBtn").click()
    assert page.evaluate("game().level===12 && game().progress[0].score===980")
    archive = page.evaluate("localStorage['angryTed.progress.v3']")
    page.evaluate("AngryTedGame.startLevel(0)")
    fire(page, ROUTES["1"]["win"][0])
    page.reload()
    page.wait_for_function("window.AngryTedGame?.getState().ready")
    assert page.evaluate("localStorage['angryTed.progress.v3']") == archive
    assert page.evaluate("game().progress[0].stars===5 && game().progress[1].score===980")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel="chrome",headless=True)
        page, errors=open_game(browser, ROOT / "angry-ted.html")
        exercise(page)
        assert not errors, errors
        print("OK: Chrome",browser.version,"touch, trace, pause, audio, layouts, four five-star routes, loss, restart, v3/v4")
        page.close()
        with TemporaryDirectory() as tmp, ZipFile(ROOT / "angry-ted.zip") as archive:
            offline=Path(tmp) / "angry-ted.html"
            offline.write_bytes(archive.read("angry-ted.html"))
            assert archive.namelist() == ["angry-ted.html"]
            expected = (ROOT / "angry-ted.html").read_text("utf-8")
            for name in ("clips", "scene"):
                src = f"assets/audio/{name}.js"
                script = (ROOT / src).read_text("utf-8")
                expected = expected.replace(f'<script src="{src}"></script>', f"<script>\n{script}\n</script>")
            # The sole intentional difference is the offline link back to the hosted catalogue.
            actual = offline.read_text("utf-8")
            brand = next(line for line in expected.splitlines() if '<a class="brand"' in line)
            online = next(line for line in actual.splitlines() if '<a class="brand"' in line)
            assert 'https://werislav1996.github.io/spasswebsite/index.html#spiele' in online
            assert actual == expected.replace(brand, online)
            page, errors=open_game(browser,offline,reduced=True)
            page.locator("#startBtn").click()
            launch(page, ROUTES["1"]["win"][0])
            assert page.evaluate("""() => {
                until(()=>[...view.fractures.values()].some(f=>f.type==='break'));
                return view.reduced && !view.shake && !view.particles.length && !view.trail.length;
            }""")
            assert page.evaluate("""async () => {
                const clips = await Promise.all(['cup','crack','paper'].map(name=>sound.scene.decode(name)));
                return sound.ctx.state==='running' && clips.every(buffer=>buffer?.duration>0);
            }""")
            page.evaluate("until(()=>game().screen==='result')")
            assert page.evaluate("game().model.stars===5")
            assert not errors, errors
            print("OK: extracted single-file ZIP, decoded material audio and reduced motion")
        browser.close()
