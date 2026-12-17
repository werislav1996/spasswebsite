"""Local Chrome integration check. Run with python tests/ted-defense.browser.py."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page, origin):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_default_timeout(7000)
    page.goto(origin + "/index.html", wait_until="domcontentloaded")
    assert page.locator('[data-game="ted-defense"] a.project').first.get_attribute("href") == "ted-defense.html"
    # Fixtures are in an isolated browser profile, under a temporary local origin.
    old = [dict(stars=3 + i % 3, score=1000 + i, cleared=True) for i in range(8)]
    page.evaluate("""old => {
      localStorage.setItem('tedDefense.progress.v1', JSON.stringify(old));
      localStorage.setItem('tedDefense.muted', 'true');
      localStorage.setItem('tedDefense.helper', '"martin"');
    }""", old)
    # Drive the real frame loop without waiting a minute for each result screen.
    page.add_init_script("""(() => {
      window.framesToRun = [];
      window.requestAnimationFrame = cb => window.framesToRun.push(cb);
      let ms = 0;
      window.tick = n => {
        for (let i=0; i<n; i++){
          ms+=100;
          const pending=window.framesToRun.splice(0);
          for (const cb of pending) cb(ms);
        }
      };
    })()""")
    page.goto(origin + "/ted-defense.html")
    ev = page.evaluate

    def ready():
        page.wait_for_function("window.TedDefenseGame?.getState().ready", polling=50)
        ev("tick(2)")

    def click(selector):
        page.locator(selector).first.evaluate("el => {if (el.disabled || !el.getClientRects().length) throw Error(el.id); el.click()}")

    def state():
        return ev("TedDefenseGame.getState()")

    ready()
    assert state()["progress"][:8] == old
    assert state()["selectedHelper"] == "martin"
    assert page.locator("#soundBtn").get_attribute("aria-pressed") == "true"
    click("#startBtn")
    assert state()["pendingLevel"] == 8  # first new mission after both old living room levels
    click("#briefBackBtn")
    for i in range(8):
        click(f'[data-area="{i}"]')
        assert page.locator("#levelGrid .level-card").count() == 5
        assert page.locator("#levelGrid .finale").count() == 1
    click('[data-level="39"]')
    click('[data-pick="box"]')
    click('[data-pick="feeder"]')
    click('#beginBtn')
    assert "feeder" in state()["model"]["deck"]
    assert "box" not in state()["model"]["deck"]
    for width, height in [(1366, 768), (390, 844), (360, 800), (844, 390), (740, 360)]:
        page.set_viewport_size(dict(width=width, height=height))
        ev("window.dispatchEvent(new Event('resize'));tick(2)")
        assert ev("""() => {
          const board=document.querySelector('#gameCanvas').getBoundingClientRect();
          const shelf=document.querySelector('#seedBank').getBoundingClientRect();
          return board.width>240 && board.height>120 &&
            [...document.querySelectorAll('.seed-card')].every(b=>{
              const r=b.getBoundingClientRect();
              return r.width>40 && r.top>=shelf.top-1 && r.bottom<=shelf.bottom+1;
            });
        }"""), (width, height)
    page.set_viewport_size(dict(width=1280, height=720))
    ev("window.dispatchEvent(new Event('resize'));tick(2)")
    # Exercise every campaign briefing, every board and the actual wave plan UI.
    ev("""() => {
      for (const id of TedDefenseModel.CAMPAIGN){
        TedDefenseGame.openBrief(id);
        document.getElementById('beginBtn').click();
        tick(2);
        const {model}=TedDefenseGame.getState();
        if(model.level!==id || !model.deck.length) throw Error(id);
        TedDefenseGame.startWave();tick(4);
        TedDefenseGame.openWavePlan();
        const before=model.time;tick(2);
        if(before!==model.time || document.querySelectorAll('.plan-lane').length!==3) throw Error('plan '+id);
        TedDefenseGame.closeWavePlan(true);
      }
    }""")
    ev("TedDefenseGame.pause()")
    click("#pauseMenuBtn")
    for key in ["cats", "bots", "shop", "stats", "mini", "puzzles"]:
        click(f'[data-page="{key}"]')
        assert page.locator("#libraryItems .entry").count() > 0
        click("#closeLibrary")
    for key in ["bowling", "snooze", "conveyor", "lottery", "limited", "mirror", "endless", "puzzle2", "puzzle3"]:
        section = "puzzles" if key.startswith("puzzle") else "endless" if key == "endless" else "mini"
        click(f'[data-page="{section}"]')
        if key != "endless":
            click(f'[data-mode="{key}"]')
        if key == "lottery":
            click("#reroll")
            assert page.locator("#briefThreats strong").count() > 0
        click("#beginBtn")
        assert state()["model"]["mode"] == key
        if key == "conveyor":
            assert page.locator(".belt-queue img").count() == 2
            assert len(state()["model"]["belt"]) == 2
        if key == "mirror":
            page.keyboard.press("ArrowLeft")
            page.keyboard.press("Enter")
            assert state()["model"]["units"][0]["col"] == 1
            rect = page.locator("#gameCanvas").bounding_box()
            page.mouse.click(rect["x"] + rect["width"] * .72, rect["y"] + rect["height"] * .26)
            assert any(unit["col"] == 0 for unit in state()["model"]["units"])
        click("#startWaveBtn")
        ev("tick(48)")
        click("#pauseBtn")
        click("#pauseMenuBtn")
    click('[data-page="puzzles"]')
    click('[data-mode="puzzle1"]')
    click("#beginBtn")
    for key in ["Enter", "ArrowUp", "Enter", "ArrowDown", "ArrowDown", "Enter", "Space"]:
        page.keyboard.press(key)
    ev("tick(280)")
    assert state()["screen"] == "result" and state()["model"]["phase"] == "won"
    assert state()["progress"][:8] == old
    click("#resultMenuBtn")
    click('[data-page="shop"]')
    click('[data-item="bow"]')
    click("#closeLibrary")
    ev("TedDefenseGame.startLevel(0)")
    assert state()["model"]["accessory"] == "bow"
    ev("""() => {
      for(let row=0;row<3;row++)TedDefenseGame.place('mouse',row,0);
      TedDefenseGame.startWave();tick(660);
    }""")
    result = state()
    assert result["screen"] == "result" and result["model"]["phase"] == "won"
    assert result["progress"][0]["stars"] == 5
    assert result["progress"][1:8] == old[1:]
    click("#retrySetupBtn")
    assert len(state()["model"]["units"]) == 3
    page.reload()
    ready()
    assert state()["progress"] == result["progress"]
    saved = ev("JSON.parse(localStorage.getItem('tedDefense.profile.v4'))")
    assert saved["wear"] == "bow" and saved["coins"] == 3
    assert saved["medals"] == ["puzzle1"] and saved["runs"] == 2
    assert not errors, errors[:5]
    print("Chrome: catalog, 40 briefings and boards, 5 viewports, modes, results, shop and legacy saves passed.")


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(channel="chrome", headless=True)
                check(browser.new_page(), f"http://127.0.0.1:{server.server_port}")
                browser.close()
        finally:
            server.shutdown()

