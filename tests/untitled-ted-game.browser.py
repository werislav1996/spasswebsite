"""Isolated Chrome smoke test. Run python -X utf8 tests/untitled-ted-game.browser.py."""
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / "untitled-ted-game.html").as_uri()


def check(browser, touch, routine, width, height):
    with browser.new_context(viewport={"width": width, "height": height},
                             has_touch=touch, is_mobile=touch) as context:
        page = context.new_page()
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""localStorage.setItem('untitled-ted:best:v1', '{"elapsed":97}');
            localStorage.setItem('untitled-ted:streiche:v1','["door"]');""")
        page.goto(GAME)
        page.wait_for_function("window.UT?.app?.ready")
        assert page.evaluate("UT.checkWG().length") == 25
        page.locator("#help-open").click()
        assert "Wintergarten" in page.locator("#help-screen").inner_text()
        page.locator("#help-done").click()
        page.locator(f'input[name=routine][value={routine}]').check(force=True)
        if touch:
            page.locator("#book-open").tap()
            page.locator("#free-start").tap()
        else:
            page.locator("#start-button").click()
        page.wait_for_function("UT.app.game.state.mode==='ready'")
        assert page.evaluate("UT.app.game.state.routine") == routine
        page.evaluate("""() => {
          window.gameTest=UT.app.game;
          window.wg=gameTest.state;
          window.loot=gameTest.item(wg.plan?'cup':'keys');
          Object.assign(wg.player,wg.annex.ports[0]);
          Object.assign(loot,wg.annex.ports[0],{status:'ground'});
          gameTest.refreshAction();
        }""")

        def press():
            # Let the engine sample a released button before generating a new edge.
            page.wait_for_function("!gameTest._actionDown")
            if touch:
                page.locator("#action-button").tap()
            else:
                page.keyboard.press("e")

        def cross(y, sign):
            page.evaluate("""([y,sign])=>{
                Object.assign(wg.player,{x:wg.annex.divider-sign*48,y});
                for(let i=0;i<32;i++)gameTest.update(1/60,{moveX:sign});
            }""", [y, sign])

        for side in (0, 1):
            page.wait_for_function("wg.action.kind==='pickup'")
            press()
            page.wait_for_function("wg.action.kind==='pass' && document.getElementById('action-button').ariaLabel==='DURCHREICHEN'")
            if touch:
                assert page.locator("#action-button").evaluate("el=>el.scrollHeight<=el.clientHeight+1")
            press()
            page.wait_for_function("!wg.player.carrying && loot.status==='ground'")
            assert page.evaluate("side=>loot.x===wg.annex.ports[1-side].x", side)
            assert page.evaluate("wg.action.kind==='none' && wg.score===0")
            if side == 0:
                cross(385, 1)
                assert page.evaluate("wg.player.x>1280 && !wg.annex.rattled")
                page.evaluate("Object.assign(wg.player,wg.annex.ports[1])")
            else:
                cross(676, -1)
                assert page.evaluate("wg.player.x<1248 && wg.npcs.every(n=>n.source==='shortcut')")
        page.evaluate("Object.assign(wg.player,wg.annex.ports[0])")
        page.wait_for_function("wg.action.kind==='pickup'")
        press()
        page.wait_for_function("wg.player.carrying===loot.id")
        page.locator("#pause-button").click()
        page.wait_for_function("wg.mode==='paused'")
        assert page.evaluate("wg.player.carrying===loot.id")
        page.locator("#resume-button").click()
        page.wait_for_function("wg.mode==='playing'")
        assert page.evaluate("UT.app.renderer.staticLayer.width >= wg.worldWidth")
        assert page.evaluate("JSON.parse(localStorage.getItem('untitled-ted:best:v1')).elapsed") == 97
        assert page.evaluate("JSON.parse(localStorage.getItem('untitled-ted:streiche:v1'))") == ["door"]
        assert not errors, errors
        print(routine, width, height, "touch" if touch else "keyboard", "passed")


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", headless=True)
        try:
            check(chrome, False, "breakfast", 1440, 900)
            check(chrome, True, "evening", 390, 844)
            check(chrome, True, "breakfast", 844, 390)
        finally:
            chrome.close()
