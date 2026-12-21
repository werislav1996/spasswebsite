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
    # Simulation catch-up is capped at 100 ms per frame, including during launch.
    expect(page.locator("#hud")).to_be_visible(timeout=15000)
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
    # Observe the real master gain without relying on an audio device.
    page.evaluate("""() => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (target, ...args) {
        if (target instanceof AudioDestinationNode) window.master = this.gain;
        return connect.call(this, target, ...args);
      };
    }""")
    click(page, "mute")
    assert page.evaluate("master.value === 0 && JSON.parse(localStorage['motherlode.settings']).vol === 0")
    click(page, "mute")
    assert page.evaluate("master.value > 0 && JSON.parse(localStorage['motherlode.settings']).vol > 0")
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
    report = stored(page, 2)["report"]
    assert report["cause"] == "Angeforderte Bergung" and report["depth"] >= 5
    shot(page, "bergung")
    click(page, "close")
    print("Keyboard, mining, flight, pump, workshop, sale, export, reload, import, recovery OK")


def falling_load(page):
    page.goto(BASE)
    other_slots = "async () => (await Saves.slots()).slice(0, 2)"
    previous = page.evaluate(other_slots)
    page.evaluate("""async () => {
      const g = new Mining.Game(981), s = g.s;
      for (let y=0; y<104; y++) g.world.clear(64,y);
      Object.assign(s, {vehicle:1, y:64, vy:22, run:64, fuel:31, beacons:[[64.5,50]], supplies:[0]});
      s.stats.max=64; s.fleet[1]=1; s.cargo[0]=16;
      await Saves.save(3,s);
    }""")
    page.reload()
    expect(button(page, "resume")).to_be_enabled()
    click(page, "slots")
    # Read the first real HUD synchronously, before the falling rig can advance.
    estimate = button(page, "load:3").evaluate("""el => {
      el.click();
      return document.querySelector('#fuel .estimate.critical')?.textContent;
    }""")
    assert estimate and "Direkt hoch" in estimate and "32 l" in estimate, estimate
    page.keyboard.press("Escape")
    click(page, "save")
    expect(page.locator("#panel-note")).to_contain_text("Platz 3 gespeichert")
    s = stored(page, 3)
    assert s["vehicle"] == 1 and s["cargo"][0] == 16 and len(s["dug"]) == 104
    assert s["beacons"] == [[64.5, 50]] and s["supplies"] == [0]
    assert previous == page.evaluate(other_slots)
    # Additional HUD fixtures, synchronously rendered without altering the loaded save.
    assert page.locator("#fuel").evaluate("""el => {
      const g = new Mining.Game(981), s = g.s;
      s.vehicle=1; s.fleet[1]=1; s.cargo[0]=16; s.y=64; s.vy=22; s.fuel=32;
      UI.hud(g);
      if (!el.querySelector('.estimate.warn')) return false;
      s.y=s.stats.max=1400; g.world.clear(64,1399);
      s.levels[9]=3; s.reserve=g.val(9); s.levels[2]=6; s.fuel=g.val(2);
      UI.hud(g);
      return el.innerText.includes('Gesperrt') && el.innerText.includes('+' + s.reserve + ' l') &&
        el.scrollWidth <= el.clientWidth + 1 &&
        el.getBoundingClientRect().right <= document.querySelector('#account').getBoundingClientRect().left;
    }""")
    print("Third slot, falling load, relay and 31 l warning for a 32 l return OK")


def drill_controls(page, mobile=False):
    enter_fixture(page, "g.world.clear(64,0); g.world.clear(64,1); s.y=s.run=s.stats.max=2;")
    # Read the same live game that reaches the canvas, without exposing a game debug API.
    page.evaluate("""() => {
      const draw = Art.draw;
      Art.draw = (g, ...args) => { window.live = g; draw(g, ...args); };
    }""")
    client = page.context.new_cdp_session(page)
    if mobile:
        points = []
        for i, name in enumerate(("right", "down")):
            r = button(page, name).bounding_box()
            points.append({"id": i + 1, "x": r["x"] + r["width"]/2, "y": r["y"] + r["height"]/2})
        client.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": points})
        expect(page.locator("#touch .pressed")).to_have_count(2)
    else:
        page.keyboard.down("s")
        page.keyboard.down("d")
    page.wait_for_function("""() => {
      const c = window.live?.rig.contact;
      return c?.axis === 'x' && c.dir === 1 && c.x === 65 && c.y === 1 && c.px === 65 && !live.rig.down;
    }""")
    if mobile:
        client.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": points[:1]})
    else:
        page.keyboard.up("d")
    page.wait_for_function("live.rig.contact?.axis === 'y' && live.rig.down")
    if mobile:
        client.send("Input.dispatchTouchEvent", {"type": "touchCancel", "touchPoints": []})
        expect(page.locator("#touch .pressed")).to_have_count(0)
    else:
        # Playwright normally keeps focus emulated even while another tab is in front.
        client.send("Emulation.setFocusEmulationEnabled", {"enabled": False})
        other = page.context.new_page()
        other.bring_to_front()
        page.bring_to_front()
        other.close()
    page.wait_for_function("!live.rig.contact && !live.rig.active")
    if not mobile:
        page.keyboard.up("s")
    client.detach()
    page.keyboard.down("s")
    page.wait_for_function("live.rig.active")
    page.keyboard.press("Escape")
    expect(page.locator("#caption")).to_have_text("Schicht angehalten")
    snapshot = "[live.s.clock, live.s.x, live.s.y, live.s.fuel, live.rig.fraction]"
    before = page.evaluate(snapshot)
    page.wait_for_timeout(200)
    assert before == page.evaluate(snapshot)
    click(page, "close")
    page.wait_for_function("t => live.s.clock > t && !live.rig.contact && !live.rig.active", arg=before[0])
    page.keyboard.up("s")
    print("Drill direction, release, pause and", "two-finger cancellation" if mobile else "tab focus", "OK")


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
                if v == 2:
                    click(page, "close")
                    page.reload()
                    click(page, "resume")
                    ready(page)
                    expect(page.locator("#fuel")).to_contain_text("Tiefenmonster")
                    page.keyboard.press("e")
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
    expect(page.locator("#caption")).to_have_text("Mission erfüllt", timeout=15000)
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


def vehicle_size(browser):
    # Measure the full track sprite in CSS pixels, including the canvas transform and DPR.
    depths = [0, 0.01, 1, 600, 0.01, 0, -0.2]
    for width, height in [(1920, 1080), (1366, 768), (390, 844), (360, 800), (320, 568), (844, 390)]:
        mobile = width < 1000
        page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile,
                                device_scale_factor=2 if mobile else 1)
        page.goto(BASE, wait_until='networkidle')
        sizes = page.evaluate("""depths => {
          const canvas = document.querySelector('#world'), ctx = canvas.getContext('2d');
          const draw = ctx.drawImage, sizes = [];
          ctx.drawImage = function (img, sx, sy, sw, sh, dx, dy, dw, dh) {
            // Only the complete belt, excluding the cab and the five rotating wheels.
            if (sy === 344 && img.src?.endsWith('/rig.webp')) {
              const {a, b, c, d} = this.getTransform();
              sizes.push([dw * Math.hypot(a, b) * canvas.clientWidth / canvas.width,
                          dh * Math.hypot(c, d) * canvas.clientHeight / canvas.height]);
            }
            return draw.apply(this, arguments);
          };
          const g = new Mining.Game(913);
          for (let y = 0; y < Math.max(...depths); y++) g.world.clear(64, y);
          g.s.levels = Mining.upgrades.map(part => part[2].length - 1);
          for (const vehicle of [0, 1, 2]) {
            g.s.vehicle = vehicle;
            for (const y of depths) {
              g.s.y = y;
              Art.draw(g, 0, 0);
            }
          }
          return sizes;
        }""", depths)
        page.close()
        # Preserve the original surface dimensions as well as equality across depths.
        metre = max(39, min(width / 11.7, height / 8.8, 102))
        unit = metre * (1.8 if width < 500 else 1.46) / 119
        assert len(sizes) == 3 * len(depths), (width, height, sizes)
        for i, (w, h) in enumerate(sizes):
            vehicle, step = divmod(i, len(depths))
            assert abs(w - 88 * unit) < 0.01 and abs(h - 19 * unit) < 0.01, (
                width, height, vehicle, depths[step], (w, h), (88 * unit, 19 * unit))
        print(f"Track size {width} x {height} at all depths and on all three rigs OK")


def frame_rates(browser):
    # Run app.js with a controlled display clock. Count emitted chips before random lifetimes
    # and distinguish one-shot audio voices from the persistent motor, jet and drill loops.
    page = browser.new_page(viewport={"width": 800, "height": 600})
    page.add_init_script("""
      localStorage.setItem('motherlode.settings', JSON.stringify({music: 0}));
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = fn => fn.name === 'frame' ? window.drawFrame = fn : raf(fn);
      window.probe = {chips:0, bursts:0, tones:0, ignition:0, ticks:0};
    """)
    art = (ROOT / "motherlode/art.js").read_text(encoding="utf-8")
    hook = "function emit(x, y, n, col, contact, burst = false) {"
    assert art.count(hook) == 1
    art = art.replace(hook, hook + " if (contact) burst ? probe.bursts++ : probe.chips += n;")
    page.route("**/motherlode/art.js", lambda route: route.fulfill(body=art, content_type="text/javascript"))
    results = []
    for hz in (30, 60, 120):
        page.goto(BASE)
        result = page.evaluate("""async hz => {
          const initial = new Mining.Game(2);
          for (let y = 0; y < 5; y++) initial.world.clear(64, y);
          Object.assign(initial.s, {y:1, vy:10});
          await Saves.save(1, initial.s);
          UI.updateSlots(await Saves.slots());
          document.querySelector('[data-action=resume]').click();
          const step = Art.step, cue = Sound.cue, osc = AudioContext.prototype.createOscillator;
          AudioContext.prototype.createOscillator = function() { probe.tones++; return osc.call(this); };
          Art.step = (g, dt) => {
            step(g, dt);
            probe.ticks++;
            const c = g.rig.contact;
            if (c && !probe.start) {
              probe.start = probe.ticks;
              probe.target = [c.axis, c.x, c.y];
            }
            probe.end = [g.s.x, g.s.y, g.s.fuel, g.s.hp];
          };
          Sound.cue = (name, data) => {
            if (name === 'break') probe.breakAt = probe.ticks + 1;
            if (name === 'land') probe.impact = data.impact;
            if (name === 'ignition') probe.ignition++;
            cue(name, data);
          };
          let frame = 0;
          for (const [ticks, keys] of [[45, []], [51, ['KeyS','KeyD']], [30, ['KeyW']], [45, []]]) {
            for (const code of keys) document.dispatchEvent(new KeyboardEvent('keydown', { code }));
            for (let i = 0; i < ticks * hz / 90; i++) drawFrame(++frame * 1000 / hz + 0.001);
            for (const code of keys) document.dispatchEvent(new KeyboardEvent('keyup', { code }));
          }
          return probe;
        }""", hz)
        assert result["ticks"] == 171 and result["target"] == ["x", 65, 4], result
        assert (result["start"], result["breakAt"]) == (53, 88)
        assert result["impact"] > 17 and result["end"][3] < 100
        assert result["ignition"] == result["bursts"] == 1 and result["chips"] > 0 and result["tones"] > 0
        results.append(result)
    assert results[0] == results[1] == results[2], results
    print("30/60/120 Hz with 90 Hz steps OK", results[0])
    page.close()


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
                context = browser.new_context(viewport={"width":width,"height":height},is_mobile=mobile,has_touch=mobile)
                page = context.new_page()
                page.set_default_timeout(10000)
                page.on("pageerror",lambda err: errors.append(str(err)))
                page.on("requestfailed", lambda request: print("Request failed", request.url, request.failure))
                page.on("response",lambda r: errors.append(r.url) if r.status >= 400 else None)
                try:
                    if mobile:
                        touch(page,width,height)
                        falling_load(page)
                        if width in (390,844):
                            drill_controls(page, True)
                            service_shafts(page, True)
                    else:
                        keyboard(page)
                        falling_load(page)
                        drill_controls(page)
                        stations(page)
                        deep_mine(page)
                        service_shafts(page)
                        final_scene(page)
                finally:
                    if errors:
                        print(errors)
                context.close()
            vehicle_size(browser)
            frame_rates(browser)
            browser.close()
            assert not errors, errors
    finally:
        server.shutdown()

