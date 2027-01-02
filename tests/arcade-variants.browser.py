"""Run with python tests/arcade-variants.browser.py and a local Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url):
    page = browser.new_page(viewport={"width": 1180, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""if (location.pathname === '/ted-snake/') localStorage.setItem('ted-snake.v1',JSON.stringify({
        mode:'classic',size:17,speed:1,high:{classic:860},
        results:{'classic/17/1':400,'classic/25/1':500,'classic/25/2':600}
    }))""")
    page.goto(url + "ted-snake/")
    assert page.locator("#best").text_content() == "000400"
    page.select_option("#size", "25")
    assert page.locator("#best").text_content() == "000500"
    page.select_option("#speed", index=2)
    assert page.locator("#best").text_content() == "000600"
    page.click("#stats")
    assert "860" in page.locator("#content").inner_text()

    page.add_init_script("""if (location.pathname === '/flappy-ted/') {
        const gates = Number(new URLSearchParams(location.search).get('gates'));
        localStorage.setItem('nassfutter.flappy-ted.v1', JSON.stringify({best:{classic:gates}}));
    }""")
    for gates, medal in [(9, "Keine Medaille"), (10, "Bronze"), (20, "Silber"),
                         (30, "Gold"), (40, "Platin")]:
        page.goto(url + "flappy-ted/?gates=" + str(gates))
        page.click('[data-action="records"]')
        assert page.locator("#content p").first.text_content().startswith("◆ " + medal)

    page.goto(url + "ted-pinball/")
    page.select_option("#mode", index=5)
    assert page.evaluate("""() => {
        data.seen=true;
        start();
        score(1000, 1, 1, 'red');
        saveBall=1;
        drain();
        const protectedBall = [p.ballBonus,p.score,p.left];
        drain();
        const paid = [p.ballBonus,p.score,p.left];
        serve();
        score(2000, 1, 1, 'red');
        balls[0].held=false;
        heat=2;
        nudge();
        tilted=0;
        score(1000, 1, 1, 'red');
        const tiltedBall = [p.ballBonus,p.score,p.forfeited];
        return [protectedBall,paid,tiltedBall];
    }""") == [[100, 1000, 3], [0, 1100, 2], [0, 4100, True]]

    page.goto(url + "nassfutter-duels/")
    page.wait_for_selector("#cards button")
    # Keep the tournament UI, game modules and input live. Supply only round results.
    page.evaluate("""async () => {
        const {Engine} = await import('./core/engine.js');
        const start = Engine.prototype.start;
        window.disciplines=[];
        Engine.prototype.start = async function(opts) {
            window.completeRound = null;
            await start.call(this, opts);
            disciplines.push(opts.meta.id);
            window.completeRound = winner => {
                this.game.done = true;
                opts.complete({winner,score:[0,0],stat:'Test'});
            };
        };
    }""")
    page.click("#cup")
    for i, winner in enumerate([-1, 0, 1, 0, 0]):
        page.wait_for_function("typeof completeRound==='function' && disciplines.length===" + str(i + 1))
        page.evaluate("winner => completeRound(winner)", winner)
        if i < 4:
            page.get_by_text("Nächste Disziplin", exact=True).click()
    assert page.evaluate("new Set(disciplines).size") == 5
    assert "gewinnt das Turnier" in page.locator("dialog h2").inner_text()
    assert "3 : 1" in page.locator("dialog").inner_text()
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    site = ThreadingHTTPServer(("127.0.0.1", 0), partial(Site, directory=str(ROOT)))
    Thread(target=site.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which("chromium"), headless=True,
                                         args=["--enable-unsafe-swiftshader"])
            check(browser, "http://127.0.0.1:%d/" % site.server_port)
            browser.close()
    finally:
        site.shutdown()
        site.server_close()
