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
    page.goto(path.as_uri())
    page.wait_for_function("window.AngryTedGame?.getState().ready")
    page.evaluate("""() => {
        const original = AngryTedRenderer.prototype.draw;
        AngryTedRenderer.prototype.draw = function(...args) {
          window.view = this;
          return original.apply(this, args);
        };
        stepFrames(3);
    }""")
    return page, errors


def fire(page, shot):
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
    assert page.evaluate("game().model.shotsUsed===1")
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
    for _ in range(3):
        fire(page,[75,20,0])
    assert page.evaluate("game().model.phase==='lost' && game().progress[23].stars===5")
    page.locator("#resultMenuBtn").click()
    page.reload()
    page.wait_for_function("window.AngryTedGame?.getState().ready")
    assert page.evaluate("game().progress[23].stars===5 && JSON.parse(localStorage['angryTed.muted'])")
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


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel="chrome",headless=True)
        page, errors=open_game(browser, ROOT / "angry-ted.html")
        exercise(page)
        assert not errors, errors
        print("OK: controls, pause, screen sizes, four five-star routes, loss, restart, v3/v4")
        page.close()
        with TemporaryDirectory() as tmp, ZipFile(ROOT / "angry-ted.zip") as archive:
            offline=Path(tmp) / "angry-ted.html"
            offline.write_bytes(archive.read("angry-ted.html"))
            page, errors=open_game(browser,offline,reduced=True)
            page.locator("#startBtn").click()
            fire(page, ROUTES["1"]["win"][0])
            assert page.evaluate("game().model.stars===5")
            assert not errors, errors
            print("OK: extracted single-file ZIP and reduced motion")
        browser.close()
