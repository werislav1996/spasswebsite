"""Exercise the shipped static page in real Chrome with keyboard and emulated touch."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
import os

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("MOTHERLODE_SHOTS")


class Static(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


def shot(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / (name + ".jpg"), quality=90)


def button(page, action):
    return page.locator(f'[data-action="{action}"]:visible').first


def click(page, action):
    button(page, action).click()


def ready(page):
    expect(page.locator("#hud")).to_be_visible()
    page.wait_for_function("document.fonts.status === 'loaded'")


def stored(page, slot=1):
    return page.evaluate("async id=>JSON.parse((await Saves.read(id)).raw)", slot)


def enter_fixture(page, setup):
    # Fixture is written through the actual database and opened via the main menu.
    page.goto(BASE)
    page.evaluate("""async () => {
      const g=new Mining.Game(913), s=g.s;
      """ + setup + """
      await Saves.save(1,s);
    }""")
    page.reload()
    click(page, "resume")
    ready(page)


def keyboard(page):
    page.goto(BASE)
    shot(page, "menue")
    for action in ("manual", "ores", "stats", "options", "slots"):
        click(page, action)
        expect(page.locator("#panel")).to_be_visible()
        if action == "ores":
            assert page.locator("#body canvas").count() == 32
        page.keyboard.press("Escape")
    click(page, "new")
    ready(page)
    shot(page, "basis")
    page.keyboard.down("s")
    page.wait_for_function("document.querySelector('#account strong:last-child').innerText.split(' ')[0] >= 5")
    page.keyboard.up("s")
    page.keyboard.press("Space")
    for _ in range(120):
        autosave = stored(page)
        if autosave["clock"] >= 12:
            break
        page.wait_for_timeout(250)
    assert autosave["clock"] >= 12 and len(autosave["dug"]) >= 5, autosave
    page.keyboard.press("Escape")
    click(page, "save")
    expect(page.locator("#panel-note")).to_contain_text("gespeichert")
    state = stored(page)
    assert len(state["dug"]) >= 5 and state["energy"] < 95 and state["cargo"][1] >= 1
    with page.expect_download() as result:
        click(page, "exportCurrent")
    raw = result.value.path().read_bytes()
    assert json.loads(raw)["dug"] == state["dug"]
    page.reload()
    click(page, "resume")
    ready(page)
    assert int(page.locator("#account strong").last.inner_text().split()[0]) >= 5
    shot(page, "stollen")
    page.keyboard.press("m")
    expect(page.locator("#survey")).to_be_visible()
    shot(page, "tiefenkarte")
    click(page, "close")
    page.keyboard.down("w")
    page.wait_for_function("document.querySelector('#account strong:last-child').innerText === '0 m'")
    page.keyboard.up("w")
    expect(button(page, "interact")).to_be_visible()
    expect(button(page, "interact")).to_contain_text("Tankstelle")
    page.keyboard.press("e")
    click(page, "fuel:0")
    page.wait_for_timeout(950)
    assert "65.00" in page.locator("#body").inner_text()
    click(page, "close")
    for key, title in [("a", "Werkstatt"), ("a", "Rohstoffhandel")]:
        page.keyboard.down(key)
        page.wait_for_function("""title => {
          const el = document.querySelector('#interact');
          return !el.hidden && el.textContent.includes(title);
        }""", arg=title)
        page.keyboard.up(key)
        expect(button(page, "interact")).to_contain_text(title)
        page.keyboard.press("e")
        expect(page.locator("#caption")).to_contain_text(title)
        if title == "Werkstatt":
            click(page, "part:3")
            click(page, "upgrade:3")
            expect(page.locator("#body")).to_contain_text("38 kg")
            shot(page, "werkstatt")
        else:
            click(page, "sell:1")
            click(page, "sell:-1")
            expect(button(page, "sell:-1")).to_be_disabled()
        click(page, "close")
    page.keyboard.press("Escape")
    click(page, "slots")
    click(page, "import:2")
    page.locator("#import").set_input_files({"name": "test.json", "mimeType": "application/json", "buffer": raw})
    expect(page.locator("#panel")).to_be_hidden()
    assert stored(page, 2)["dug"] == state["dug"]
    assert stored(page)["levels"][3] == 1 and stored(page)["stats"]["sales"] == 2
    assert stored(page)["dug"] == state["dug"]
    page.keyboard.press("Escape")
    click(page, "rescueAsk")
    click(page, "rescueNow")
    expect(page.locator("#caption")).to_have_text("Bergungsbericht")
    shot(page, "bergung")
    click(page, "close")
    print("Keyboard, mining, flight, pump, workshop, sale, export, reload, import, recovery OK")


def stations(page):
    for i in range(3, 9):
        enter_fixture(page, f"""
          s.x=Mining.stations[{i}][0]+.5;s.money=50000;s.found[0]=1;s.hp=63;
          s.stats.max=50;s.beacons=[[64.5,50]];g.world.clear(64,49);
        """)
        page.keyboard.press("e")
        if i == 3:
            click(page, "analyse:0")
            click(page, "tech:0")
            expect(page.locator("#body")).to_contain_text("Aktiv")
        if i == 4:
            click(page, "buy:4")
            expect(page.locator("#body")).to_contain_text("Notfalltransporter × 1")
        if i == 5:
            expect(page.locator("#body")).to_contain_text("Goldenes Dosenstück VII")
            click(page, "insure")
            click(page, "order:0")
            expect(page.locator("#body")).to_contain_text("Versichert")
            expect(button(page, "order:-1")).to_be_visible()
        if i == 6:
            click(page, "install:0")
            click(page, "travel:0")
            expect(page.locator("#guide")).to_contain_text("Schild")
            expect(page.locator("#account strong").last).to_contain_text("50 m")
            page.keyboard.press("e")
            click(page, "repair")
            click(page, "returnLift")
            expect(button(page, "interact")).to_contain_text("Tankstelle")
        elif i == 7:
            click(page, "repair")
            expect(button(page, "repair")).to_be_disabled()
            click(page, "close")
        elif i == 8:
            for v in (1, 2, 0):
                click(page, f"rig:{v}")
                click(page, f"equip:{v}")
                expect(button(page, f"equip:{v}")).to_be_disabled()
                page.wait_for_timeout(200)
                shot(page, f"hangar-{v}")
            click(page, "close")
            assert stored(page)["fleet"] == [1, 1, 1]
        else:
            click(page, "close")
    print("Research, supply, orders, insurance, depth relay, repair and hangar OK")


def deep_mine(page):
    enter_fixture(page, "s.money=0; s.hp=0; s.fuel=0; s.bag.fill(0); g.rescue('Test');")
    expect(page.locator("#caption")).to_have_text("Bergungsbericht")
    click(page, "close")
    page.keyboard.press("e")
    click(page, "relief")
    expect(page.locator("#body")).to_contain_text("66 CHF")
    click(page, "close")
    assert stored(page)["debt"] == 66
    enter_fixture(page, "s.x=70.5; s.y=70; s.stats.max=70;")
    page.keyboard.press("e")
    expect(page.locator("#body")).to_contain_text("Labor 07")
    click(page, "close")
    assert stored(page)["visited"][1] == 1
    for depth in (432, 624, 752, 976, 2096):
        enter_fixture(page, f"""
          s.y={depth}; s.stats.max=s.y; s.won=1; s.shield=7; s.levels[5]=5;
          s.x=Mining.basin(s.seed,s.y).x+.5; s.levels[14]=2; s.levels[8]=1;
        """)
        page.wait_for_timeout(250)
        shot(page, f"kammer-{depth}")
        page.keyboard.press("m")
        expect(page.locator("#body")).to_contain_text("Sonar · 12 m")
        expect(page.locator("#survey")).to_be_visible()
        click(page, "close")
    print("Relief, field logs, five new biomes and sonar OK")


def service_shafts(page, touch=False):
    for i, label in enumerate(("West","Ost")):
        enter_fixture(page, f"""
            const f=g.world.shafts(0)[{i}];
            s.x=f.x+.5; s.y=f.y; s.stats.max=s.y; s.hp=88; s.fuel=55; s.cargo[1]=2;
        """)
        expect(button(page, "interact")).to_contain_text("Schachtversorgung")
        if touch:
            button(page, "interact").tap()
        else:
            page.keyboard.press("e")
        expect(page.locator("#caption")).to_contain_text("Schachtversorgung")
        assert not button(page,"returnLift").count()
        assert page.locator("#body").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        click(page, "repair")
        click(page, "fuel:0")
        expect(button(page, "repair")).to_be_disabled()
        expect(button(page, "fuel:0")).to_be_disabled()
        click(page, "close")
        page.keyboard.press("m")
        expect(page.locator("#body")).to_contain_text(label+" ·")
        expect(page.locator("#survey")).to_be_visible()
        shot(page, "versorgung-"+label)
        click(page, "close")
        saved=stored(page)
        assert saved["hp"]==100 and saved["fuel"]>64 and saved["cargo"][1]==2
        page.reload()
        click(page, "resume")
        ready(page)
        expect(button(page, "interact")).to_contain_text("Schachtversorgung")
    print("Side shafts, underground purchases, map and reload OK")


def final_scene(page):
    enter_fixture(page, """
        s.x=64.5;s.y=Mining.CORE;s.stats.max=s.y;s.locks=3;s.levels[5]=6;
        for(const x of Mining.gears)g.world.clear(x,Mining.CORE-1);
    """)
    expect(button(page, "interact")).to_contain_text("Urthunfischdose")
    shot(page, "tresor")
    click(page, "interact")
    expect(page.locator("#guide")).to_contain_text("EXPRESSLIFT")
    shot(page, "lift")
    enter_fixture(page, "s.y=25;s.locks=3;s.escape=true;s.stats.max=Mining.CORE;")
    expect(page.locator("#caption")).to_have_text("Mission erfüllt")
    expect(page.locator("#body")).to_contain_text("Ich wollte es im eigenen Saft.")
    page.locator("#ending").evaluate("img=>img.decode()")
    shot(page, "finale")
    click(page, "close")
    ready(page)
    assert stored(page)["won"] == 1
    print("Vault, lift, ending and continue OK (saved fixtures)")


def touch(page, width, height):
    page.goto(BASE)
    page.wait_for_function("document.fonts.status === 'loaded'")
    shot(page, f"menue-{width}")
    assert page.locator("#menu .key").evaluate_all("""els=>els.every(el=>{
      const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1;
    })""")
    button(page, "new").tap()
    ready(page)
    assert page.locator("#touch button").evaluate_all("""els=>els.every(el=>{
      const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('button')===el;
    })""")
    shot(page, f"spiel-{width}")
    assert page.locator("#radio").evaluate("""el=>{
      const r=el.getBoundingClientRect();return el.hidden || r.right<innerWidth*.45 || r.bottom<innerHeight*.48-30
    }""")
    page.locator("#interact").tap()
    expect(page.locator("#caption")).to_contain_text("Tankstelle")
    button(page, "close").tap()
    client = page.context.new_cdp_session(page)
    def hold(action, predicate):
        rect = button(page, action).bounding_box()
        client.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [
            {"x": rect["x"]+rect["width"]/2, "y": rect["y"]+rect["height"]/2}
        ]})
        page.wait_for_function(predicate)
        client.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    hold("down", "parseInt(document.querySelector('#account strong:last-child').innerText)>=3")
    button(page, "special").tap()
    expect(page.locator("#guide")).to_contain_text("Schild")
    hold("up", "document.querySelector('#account strong:last-child').innerText==='0 m'")
    button(page, "pause").tap()
    expect(page.locator("#caption")).to_have_text("Schicht angehalten")
    button(page, "map").tap()
    expect(page.locator("#survey")).to_be_visible()
    assert page.locator("#body").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    button(page, "close").tap()
    expect(page.locator("#caption")).to_have_text("Schicht angehalten")
    print(f"Touch {width} x {height} OK")


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 64
    server = ThreadingHTTPServer(("127.0.0.1", 0), Static)
    Thread(target=server.serve_forever, daemon=True).start()
    BASE = f"http://127.0.0.1:{server.server_port}/motherlode/"
    errors = []
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(channel="chrome")
            for width, height in [(1366,768),(390,844),(844,390),(360,800),(320,568)]:
                mobile = width < 1000
                page = browser.new_page(viewport={"width":width,"height":height},is_mobile=mobile,has_touch=mobile)
                page.set_default_timeout(10000)
                page.on("pageerror",lambda err: errors.append(str(err)))
                page.on("requestfailed", lambda request: print("Request failed", request.url, request.failure))
                page.on("response",lambda r: errors.append(r.url) if r.status >= 400 else None)
                try:
                    if mobile:
                        touch(page,width,height)
                        if width in (390,844):
                            service_shafts(page, True)
                    else:
                        keyboard(page)
                        stations(page)
                        deep_mine(page)
                        service_shafts(page)
                        final_scene(page)
                finally:
                    if errors:
                        print(errors)
                page.close()
            browser.close()
            assert not errors, errors
    finally:
        server.shutdown()

