"""Gezielte UI-Regressionen mit Chrome und Playwright. Aufruf mit python tests/game-ui.browser.py."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright

Site = run_path(str(Path(__file__).with_name("catalog-browser.py")))["Site"]


def menu(page, url):
    page.goto(url + "angry-ted.html")
    page.click("#startBtn")
    warn = "!window.dispatchEvent(new Event('beforeunload', {cancelable:true}))"
    assert not page.evaluate(warn)
    page.keyboard.press("Enter")
    assert page.evaluate(warn)
    page.keyboard.press("Escape")
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.click("#pauseMenuBtn")
    assert page.is_visible("#resumeBtn") and page.evaluate(warn)
    page.once("dialog", lambda dialog: dialog.accept())
    page.click("#pauseMenuBtn")
    assert not page.evaluate(warn)
    page.get_by_role("link", name="Nassfutter Studios – Zurück zur Spielhalle").click()
    page.wait_for_url(url + "index.html#spiele")

    page.goto(url + "teds-pro-skater.html")
    page.wait_for_selector("#startButton:enabled")
    page.evaluate("document.fonts.ready")
    for w, h in [(1920, 1080), (1536, 864), (1366, 768), (1363, 936), (1280, 720), (1024, 768),
                 (768, 1024), (844, 390), (390, 844), (375, 667), (360, 800)]:
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate("new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
        assert page.locator(".menu-panel").evaluate("""m => {
          const setup = document.getElementById('openSetupButton').getBoundingClientRect();
          return m.scrollWidth <= m.clientWidth && (innerWidth < 1000 ||
            (m.scrollHeight <= m.clientHeight && setup.bottom <= m.getBoundingClientRect().bottom));
        }"""), (w, h)
        assert page.is_visible("#characterCopy")
    page.click("#openSetupButton")
    page.click("#closeSetup")


def progress(page, url):
    page.goto(url + "teddlings.html")
    page.evaluate("localStorage.setItem('teddlings.campaign', '0')")  # Alte Freigabe der Wohnung
    page.reload()
    page.click("#btn-start")

    def check(total, target):
        assert page.locator("#hud-goal-progress").evaluate("""(bar, [total, target]) => {
          const e = teddlings.engine, text = id => document.getElementById(id).textContent;
          const left = total - e.saved - e.lost;
          return bar.max === target && bar.value === Math.min(e.saved, target) &&
            bar.textContent === bar.getAttribute('aria-valuetext') &&
            bar.textContent === e.saved+' von '+total+' Teds gerettet · Ziel '+target+' · '+left+' übrig' &&
            +text('hud-total') === total && +text('hud-saved') === e.saved &&
            text('hud-goal') === 'ZIEL '+target && text('remaining').includes(left+' übrig');
        }""", [total, target])

    check(3, 3)
    page.click("#btn-confirm")
    page.click("#btn-pause")
    check(3, 3)
    page.click("#btn-resume")
    assert page.evaluate("teddlings.start(TD.STAGES.findIndex(l => l.id === 'wohnung'))")
    check(20, 16)
    page.keyboard.press("r")
    check(20, 16)

    page.goto(url + "age-of-ted.html")
    page.click("#btn-start")
    page.evaluate("window.e = ageOfTed.engine; e._nextAI = Infinity")
    for xp, text in [(0, "Noch 100 EP benötigt."), (75, "Noch 25 EP benötigt."), (100, "Entwicklung verfügbar.")]:
        page.evaluate("xp => e.sides[0].xp = xp", xp)
        page.wait_for_function("""tip => {
          const b = document.getElementById('btn-evolve');
          return b.title === tip && b.dataset.tip === tip && b.getAttribute('aria-label') === 'Epoche · '+tip;
        }""", arg="Sparta · " + text)
        assert "Nach dem Spezial" not in page.get_attribute("#btn-special", "title")
    page.evaluate("e.sides[0].xp=75; e._spawn({kind:0,id:e._id++,era:0,level:0},1)")
    page.wait_for_function("""() => ['btn-evolve','btn-special'].every(id =>
      document.getElementById(id).title.includes('fehlen '+e.specialInfo().remainingEvolutionXp+' EP'))""")
    page.evaluate("ageOfTed.start(12,{mode:'challenge',index:1})")
    assert page.get_attribute("#btn-evolve", "title").startswith("Entwicklung gesperrt.")
    page.evaluate("ageOfTed.start(12,{mode:'skirmish'}); ageOfTed.engine.sides[0].era=6")
    page.wait_for_function("document.getElementById('btn-evolve').title === 'Höchste Epoche erreicht.'")

    page.goto(url + "ted-shooter.html")
    page.wait_for_selector("#startMission:enabled")
    assert page.inner_text("#missionDuration") == "BIS ZU 3 MIN"
    assert page.text_content("#missionDeadline") == "03:00"
    assert page.evaluate("""() => {
      const g = new TedGame({seed:5});
      g.time=179.98; g.update(.01);
      if (g.status !== 'playing') return false;
      g.update(.011);
      if (g.status !== 'lost') return false;
      g.reset('endless'); g.time=179.98; g.update(.021);
      return g.status === 'playing' && TedGame.MISSION_SECONDS === 180;
    }""")


def graphics(page, url):
    for game in ["serious-ted/index.html", "miaulennium/index.html", "miaulennium/MIAULENNIUM.html"]:
        page.goto(url + game)
        page.wait_for_selector("#retry")
        assert page.locator("button:visible, a:visible").count() == 2
        assert page.evaluate("document.activeElement.id") == "retry"
        with page.expect_navigation():
            page.keyboard.press("Enter")
        assert page.evaluate("performance.getEntriesByType('navigation')[0].type") == "reload"
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.getAttribute('href')") == "../index.html#spiele"
        page.keyboard.press("Enter")
        page.wait_for_url(url + "index.html#spiele")


def transport(page, url):
    page.set_viewport_size({"width": 360, "height": 800})
    page.goto(url + "feline-rider/index.html")
    for label in ("Abspielen", "Pause", "Abspielen"):
        assert page.inner_text("#play span") == label
        assert page.get_attribute("#play", "title") == page.get_attribute("#play", "aria-label") == label+" (Leertaste)"
        assert page.locator("#transport").evaluate("""el =>
          el.getBoundingClientRect().left >= 0 && el.getBoundingClientRect().right <= innerWidth""")
        if label == "Pause":
            page.tap("[data-do=flag]")
        page.tap("#play")
    page.tap("[data-do=stop]")
    page.tap("[data-do=help]")
    assert "Play" not in page.inner_text("#panel")


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(("127.0.0.1", 0), Site) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            base = f"http://127.0.0.1:{server.server_port}/spasswebsite/"
            browser = pw.chromium.launch(channel="chrome", args=["--disable-webgl"])
            errors = []
            for test in (menu, progress, graphics, transport):
                p = browser.new_page(has_touch=test == transport)
                p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
                p.on("pageerror", lambda exc: errors.append(str(exc)))
                p.on("console", lambda msg: errors.append(msg.text)
                     if msg.type == "error" and not msg.location["url"].endswith("/favicon.ico") else None)
                p.set_default_timeout(10000)
                test(p, base)
                p.close()
                assert not errors, errors
                print(test.__name__, "bestanden")
            browser.close()
        finally:
            server.shutdown()
