"""Run with python tests/meowsweeper.browser.py and Playwright for Python plus Chrome."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORAGE = "nassfutter.meowsweeper.v1"


class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def copyfile(self, *args):
        try:
            super().copyfile(*args)
        except (BrokenPipeError, ConnectionError):
            pass


def saved(page):
    return page.evaluate("key => JSON.parse(localStorage.getItem(key))", STORAGE)


def tile(i):
    return f'.tile[data-i="{i}"]'


def menu(page, name, action):
    page.locator(f'[data-menu="{name}"]').click()
    page.locator('#pc-menu').get_by_role('button', name=action).click()


def check_desktop(page):
    page.goto(base + "/index.html#spiele")
    card = page.locator('.projects [data-category="raetsel"][data-game="meowsweeper"]')
    assert card.count() == 1
    assert card.locator("img").evaluate("""async img => {
        img.loading='eager'; await img.decode();
        const source = new Image();
        source.src = img.currentSrc;
        await source.decode();
        return source.naturalWidth/source.naturalHeight === 16/9;
    }""")
    card.locator("a").click()
    page.wait_for_url("**/meowsweeper/index.html")
    page.evaluate("document.fonts.ready")
    assert page.locator(".tile").count() == 81
    assert page.evaluate("document.body.scrollHeight <= innerHeight")
    assert page.get_attribute("body", "data-theme") == "pc"
    assert page.locator("#pc-window").is_visible()
    assert page.locator(".pc-led g").count() == 6
    assert page.text_content("#left") == "010" and page.text_content("#time") == "000"
    assert not page.locator("nav").is_visible()
    assert page.locator('#ted .mt-cat').is_visible()
    page.click("#pc-min")
    assert not page.locator("#pan").is_visible()
    page.click("#pc-restore")
    old_width = page.locator("#pan").bounding_box()["width"]
    page.click("#pc-max")
    assert page.locator("#pan").bounding_box()["width"] > old_width
    page.click("#pc-max")
    assert page.locator("#pan").bounding_box()["width"] == old_width
    page.keyboard.press("Alt+s")
    assert page.locator("#pc-menu").is_visible()
    page.keyboard.press("ArrowRight")
    assert 'Ohne Raten' in page.locator('#pc-menu').inner_text()
    page.keyboard.press("Escape")
    page.click('[data-menu="spiel"]')
    page.click(tile(40))
    assert page.locator('[data-state=open]').count() == 0
    assert not page.locator('#pc-menu').is_visible()
    page.click(tile(0), button="right")
    assert page.text_content("#left") == "009"
    assert page.locator('[data-state=flag] use[href="#ms-art-pcFlag"]').count() == 1
    page.click(tile(0))
    assert page.locator('[data-state=open]').count() == 0
    page.click(tile(0), button="right")
    page.keyboard.press("Tab")
    page.focus(tile(0))
    page.keyboard.press("ArrowRight")
    page.keyboard.press("f")
    assert page.locator(tile(1)).get_attribute("data-state") == "flag"
    page.keyboard.press("f")
    page.keyboard.press("Enter")
    page.wait_for_selector(".tile[data-n='0']")
    assert page.locator(".tile[data-state=open] use[href^='#ms-art-pc']").count() > 0
    before = saved(page)["saves"]["classic/9x9x10"]
    page.reload()
    after = saved(page)["saves"]["classic/9x9x10"]
    for field in ["layout", "open", "flags"]:
        assert before[field] == after[field]
    assert after["elapsed"] >= before["elapsed"]
    menu(page, "ansicht", "Themen")
    page.click('[data-look=box]')
    assert "Aufdecken" in page.inner_text("#instructions")
    number = page.locator('.tile[data-state=open]:not([data-n="0"])').first
    assert number.inner_text() == number.get_attribute('data-n')
    assert not page.locator(".pc-led").first.is_visible()
    page.reload()
    assert page.get_attribute("body", "data-theme") == "box"
    page.click("#themes")
    page.click("[data-look=pc]")
    assert saved(page)["saves"]["classic/9x9x10"]["layout"] == before["layout"]
    page.click("#ted")
    assert page.locator("[data-state=closed]").count() == 81
    page.click("#choose")
    for item, value in zip(page.locator(".fields input").all(), [3, 3, 9]):
        item.fill(str(value))
    page.click("form button")
    assert page.locator("dialog").is_visible()
    page.locator(".fields input").last.fill("8")
    page.click("form button")
    page.click(tile(4))
    assert page.locator("[data-state=flag]").count() == 8
    assert "Bestzeit" in page.inner_text("#message")
    assert saved(page)["stats"]["wins"] == 1
    page.click("#choose")
    page.click("[data-size='0']")
    menu(page, "modus", "Ohne Raten")
    page.click(tile(40))
    page.wait_for_selector("[data-state=open]")
    game = saved(page)["saves"]["logic/9x9x10"]
    assert page.evaluate("""s=>Meow.solve(Meow.input.game.b,40,Meow.makeReveal(Meow.input.game.b,s.layout))""", game)
    page.click("#hint")
    page.click("#step")
    assert page.locator(".target").count() == 1
    assert int(page.locator(".target").get_attribute("data-i")) not in game["layout"]
    page.click("#step")
    assert page.locator("[data-state=open]").count() > len(game["open"])
    menu(page, "modus", "Kampagne")
    assert page.locator("[data-level]").count() == 30
    page.click("[data-level='0']")
    assert page.locator(".tile").count() == 60
    page.click(tile(0))
    assert not page.locator("[data-state=open]").count()
    for theme in ["night", "chalet", "sofa", "retro", "cans", "box"]:
        if page.get_attribute("body", "data-theme") == "pc":
            menu(page, "ansicht", "Themen")
        else:
            page.click("#themes")
        page.click(f'[data-look="{theme}"]')
        assert page.get_attribute("body", "data-theme") == theme
        assert page.locator(".start .pin").is_visible()
    page.click(".start")
    # Reproduce loss with one unjustified paw on a safe tile.
    wrong, hit = page.evaluate("""() => {
        const g=Meow.input.game;
        return [g.b.cells.find(i => g.shown[i]<0 && !g.layout.includes(i)),g.layout[0]];
    }""")
    page.click(tile(wrong), button="right")
    page.click(tile(hit))
    assert page.get_attribute(tile(wrong), "data-state") == "wrong"
    assert page.get_attribute(tile(hit), "data-state") == "hit"
    page.wait_for_function("document.querySelectorAll('[data-state=cat]').length===7")
    assert saved(page)["stats"]["awake"] == 8
    page.click("#again")
    page.click(".start")
    solve_visible(page)
    assert page.locator(".rating .icon").count() == 3
    assert page.get_attribute("#ted .mt-cat", "data-mood") == "record"
    page.click("#again")
    assert page.inner_text("#choose").strip() == "Rätsel 2"
    page.click("[data-mode=daily]")
    page.click(".start")
    page.wait_for_selector("[data-state=open]")
    day = page.evaluate("Meow.dateKey()")
    layout = saved(page)["saves"]["daily/" + day]["layout"]
    page.click("#ted")
    page.click(".start")
    page.wait_for_selector("[data-state=open]")
    assert saved(page)["saves"]["daily/" + day]["layout"] == layout
    solve_visible(page)
    page.click("#choose")
    assert page.locator(".today.solved").count() == 1
    assert "1 Tag in Folge" in page.inner_text("#content")
    page.click(".prev")
    assert page.locator(".calendar div").count() >= 28
    page.keyboard.press("Escape")
    page.click("#stats")
    assert "Geweckte Katzen" in page.inner_text("#content")
    page.keyboard.press("Escape")
    page.click("#settings")
    page.check("#opt-contrast")
    page.keyboard.press("Escape")
    page.reload()
    assert page.locator("body.contrast").count() == 1
    assert saved(page)["stats"]["rounds"] == 4


def solve_visible(page):
    page.evaluate("""() => {
        const ui=Meow.input;
        const g=ui.game;
        for(let n=0;n<g.b.cells.length && g.status==='playing';n++) {
            const move=Meow.hint(g.b,g.shown,g.flags);
            if (!move || move.cat) throw Error('No proven safe move');
            ui.act(move.at);
        }
        if(g.status!=='won') throw Error('Not won');
    }""")


def check_mobile(page):
    page.goto(base + "/meowsweeper/")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    assert page.locator("#pc-window").is_visible()
    page.tap('[data-menu="ansicht"]')
    page.get_by_role('button', name="Themen…").tap()
    assert page.locator('[data-look="pc"]').is_visible()
    page.tap(".dialog-title button")
    session = page.context.new_cdp_session(page)

    def fingers(kind, *points):
        session.send("Input.dispatchTouchEvent", {
            "type": "touch" + kind,
            "touchPoints": [{"id": i+1, "x": x, "y": y} for i, (x,y) in enumerate(points)]
        })

    rect = page.locator(tile(40)).bounding_box()
    x, y = rect["x"] + 12, rect["y"] + 12
    fingers("Start", (x,y))
    page.wait_for_timeout(560)
    fingers("End")
    assert page.get_attribute(tile(40), "data-state") == "flag"
    assert page.locator("[data-state=open]").count() == 0
    page.tap("#flag")
    page.tap(tile(40))
    assert page.get_attribute(tile(40), "data-state") == "closed"
    page.tap("#flag")
    fingers("Start", (x,y))
    fingers("Move", (x-55,y+12))
    fingers("End")
    assert page.locator("[data-state=open]").count() == 0
    page.tap(tile(40))
    assert page.get_attribute(tile(40), "data-n") == "0"
    page.tap("#choose")
    page.tap("[data-size='2']")
    assert page.locator(".tile").count() == 480
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    rect = page.locator("#pan").bounding_box()
    x, y = rect["x"] + 175, rect["y"] + 120
    initial = page.evaluate("Meow.input.cell")
    fingers("Start", (x-30,y), (x+30,y))
    fingers("Move", (x-50,y), (x+50,y))
    fingers("Move", (x-100,y-15), (x,y-15))
    fingers("End")
    assert page.evaluate("Meow.input.cell") > initial
    assert page.evaluate("document.querySelector('#pan').scrollLeft") > 0
    assert page.locator("[data-state=open]").count() == 0
    assert page.locator("[data-state=flag]").count() == 0
    page.tap("#zoom button:last-child")
    page.set_viewport_size({"width":844,"height":390})
    page.wait_for_timeout(300)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.evaluate("document.documentElement.scrollHeight <= innerHeight")
    assert page.locator("#pc-window").bounding_box()["width"] >= page.locator("#pan").bounding_box()["width"]
    page.tap("#ted")
    page.tap("#choose")
    page.tap("[data-size='0']")
    page.tap(tile(41))
    assert page.get_attribute(tile(41), "data-state") == "open"


def check_generation(page):
    page.add_init_script('''if (!localStorage.getItem("nassfutter.meowsweeper.v1"))
        localStorage.setItem("nassfutter.meowsweeper.v1", JSON.stringify({
            mode:'logic',size:3,custom:[3,3,2],audio:false
        }))''')
    page.goto(base + '/meowsweeper/')
    before = saved(page)
    page.click(tile(0), button="right")
    page.reload()
    page.click(tile(4))
    page.wait_for_function("document.querySelector('#message').textContent.includes('Keine sichere')")
    page.evaluate("window.dispatchEvent(new Event('pageshow'))")
    assert page.evaluate("Meow.input.game.since === null && Meow.elapsed(Meow.input.game) === 0")
    assert saved(page)["stats"] == before["stats"] and saved(page)["best"] == before["best"]
    page.click(tile(0), button="right")
    page.evaluate('''() => {
        const WorkerImpl=window.Worker;
        window.Worker=class extends WorkerImpl {
          postMessage(data){window.finishProof=()=>super.postMessage(data)}
        };
    }''')
    page.click(tile(0))
    page.wait_for_selector('#board[aria-busy=true]')
    assert page.evaluate("Meow.input.game.since === null && !Meow.input.game.layout")
    page.evaluate("finishProof()")
    page.wait_for_function("Meow.input.game.layout !== null")
    assert page.evaluate("Meow.input.game.since !== null || Meow.input.game.status === 'won'")


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1",0), partial(Site,directory=ROOT))
    Thread(target=server.serve_forever,daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"
    errors = []
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel="chrome")
            for mobile, function in [(False,check_desktop), (True,check_mobile), (False,check_generation)]:
                page = browser.new_page(viewport={"width":390,"height":844} if mobile else {"width":1366,"height":768},
                                        has_touch=mobile,is_mobile=mobile)
                page.set_default_timeout(6500)
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
                function(page)
                assert not errors, errors
                page.close()
                print(function.__name__, "OK")
            browser.close()
    finally:
        server.shutdown()
