"""Run python -B tests/tedagotchi.browser.py with local Chrome and Playwright."""
import json
import re
from http.server import ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = "http://127.0.0.1:8105/spasswebsite/"
URL = ROOT + "tedagotchi/"
KEY = "tedagotchi.save.v"
SOURCE = (HERE / "tedagotchi.test.cjs").read_text(encoding="utf-8")
OLD = json.loads(re.search(r"const oldSaves = (\{.*?\n\});", SOURCE, re.S).group(1))
NOW = OLD["v2"]["saved"]
ERRORS = []


# Keep browser input, rendering, timers for audio and storage real. Only the
# game's frame callback and wall clock are stepped to play long sessions fast.
CLOCK = """
let ms = 0;
Date.now = () => 1797328800000 + ms;
performance.now = () => ms;
const raf = window.requestAnimationFrame.bind(window);
let frame;
window.requestAnimationFrame = cb => {
  if (cb.name !== 'frame') return raf(cb);
  frame = cb;
  return 1;
};
window.step = (n = 1, delta = 100) => {
  for (let i = 0; i < n; i++) {
    ms += delta;
    frame(ms);
  }
};
window.jump = delta => { ms += delta };
"""
AUDIO = """
window.AudioContext = class extends AudioContext {
  constructor(...args) { super(...args); window.sound = this; this.sources = 0; }
  createOscillator() { this.sources++; return super.createOscillator(); }
  createBufferSource() { this.sources++; return super.createBufferSource(); }
};
"""


def context(browser, touch=False, controlled=True):
    size = {"width": 390, "height": 844} if touch else {"width": 1366, "height": 768}
    ctx = browser.new_context(viewport=size, has_touch=touch, is_mobile=touch,
                              reduced_motion="reduce", timezone_id="Europe/Zurich")
    ctx.add_init_script(AUDIO + (CLOCK if controlled else ""))
    ctx.on("page", watch)
    return ctx


def watch(page):
    page.set_default_timeout(4500)
    page.on("pageerror", lambda err: ERRORS.append(str(err)))
    page.on("console", lambda msg: ERRORS.append(msg.text) if msg.type == "error" else None)
    page.on("response", lambda r: ERRORS.append((r.url, r.status)) if r.status >= 400 else None)
    page.on("requestfailed", lambda req: ERRORS.append((req.url, req.failure)))


def open_game(ctx, saves=None, fail=None):
    page = ctx.new_page()
    if saves is not None:
        # Seed on an empty same-origin page. No unload handler from a game can write
        # over the fixture. This origin exists only inside the isolated context.
        page.route(ROOT + "seed", lambda r: r.fulfill(content_type="text/html", body='<link rel="icon" href="data:,">'))
        page.goto(ROOT + "seed")
        page.evaluate("""saves => {
          localStorage.clear();
          for (const [k,v] of Object.entries(saves)) localStorage.setItem(k, v);
        }""", {KEY + k: v if isinstance(v, str) else json.dumps(v) for k, v in saves.items()})
    if fail:
        page.add_init_script(f"""Storage.prototype.{fail} = () => {{
          throw new DOMException('Storage disabled in this test', 'QuotaExceededError');
        }};""")
    page.goto(URL)
    page.evaluate("document.fonts.ready")
    assert page.locator("#stage").inner_text()
    return page


def raw(page, key):
    return page.evaluate("key => localStorage.getItem(key)", KEY + key)


def state(page):
    return json.loads(raw(page, "3"))


def press(page, op, touch=False):
    root = "#dialog[open] " if page.locator("#dialog[open]").count() else ""
    button = page.locator(f'{root}button[data-op="{op}"]:visible').first
    if touch:
        button.tap()
    else:
        button.click()


def layout(page):
    result = page.evaluate("""() => {
      const r = el => el.getBoundingClientRect();
      const controls = [...document.querySelectorAll('#careButtons button, .menu button, #health')];
      const small = controls.filter(el => r(el).height < 36 || r(el).width < 40);
      return [innerWidth,innerHeight,document.documentElement.scrollWidth,
              document.documentElement.scrollHeight,small.map(b => b.dataset.op)];
    }""")
    w, h, sw, sh, small = result
    assert sw <= w and sh <= h and not small, result
    print(f"Layout {w}x{h} fits")


def legacy(browser):
    ctx = context(browser)
    for version in ("1", "2"):
        old = OLD["v" + version]
        page = open_game(ctx, {"1": OLD["v1"], version: old})
        s = state(page)
        assert s["version"] == 3
        for k in old:
            if k != "version":
                expected = old[k] + [0, 0] if k == "high" and version == "1" else old[k]
                assert s[k] == expected, (k, s[k], expected)
        assert page.locator("#stage").inner_text() == "Chefkater"
        assert s["discipline"] == 50 and s["nature"] == -1
        if version == "1":
            press(page, "care3")
            assert state(page)["stats"][3] == 47
        else:
            press(page, "beg")
            press(page, "book")
            press(page, "scold")
            assert state(page)["discipline"] == 60
        press(page, "care1")
        after = state(page)
        assert after["stats"][1] == s["stats"][1] + 12
        page.close()
        page = open_game(ctx)
        assert state(page) == after
        assert raw(page, version) == json.dumps(old)
        assert raw(page, "1") == json.dumps(OLD["v1"])
        if version == "2":
            press(page, "settings")
            press(page, "reset")
            press(page, "erase")
            assert state(page)["bind"] == 0
            for k in ("1", "2"):
                assert raw(page, k) == json.dumps(OLD["v" + k])
        page.close()
    # A longer returning-player message must leave the full bottom row in view.
    page = open_game(ctx, {"2": dict(OLD["v2"], bluff=None, guest=-1)})
    for w, h in [(390, 844), (844, 390)]:
        page.set_viewport_size({"width": w, "height": h})
        assert "Willkommen" in page.locator("#note").inner_text()
        layout(page)
    prior = state(page)
    page.evaluate("""() => {
      Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') };
    }""")
    press(page, "care1")
    assert page.locator("#warning").is_visible() and state(page) == prior
    assert int(page.locator(".meter b").nth(1).inner_text()) == prior["stats"][1] + 12
    page.close()
    damaged = {"3": "{defekt", "2": OLD["v2"], "3.backup." + str(NOW): "earlier"}
    page = open_game(ctx, damaged)
    assert state(page)["fish"] == 33 and page.locator("#warning").is_visible()
    assert raw(page, "3.backup." + str(NOW)) == "earlier"
    assert raw(page, "3.backup." + str(NOW) + ".1") == "{defekt"
    assert raw(page, "2") == json.dumps(OLD["v2"])
    page.close()
    for saves, failed in [(damaged, "setItem"), ({"2": OLD["v2"]}, "setItem"), ({}, "getItem")]:
        page = open_game(ctx, saves, failed)
        assert page.locator("#warning").is_visible()
        value = page.locator(".meter b").nth(1)
        first = int(value.inner_text())
        press(page, "care1")
        assert int(value.inner_text()) == first + 12
        if failed == "setItem":
            assert raw(page, "3") == saves.get("3")
            assert raw(page, "2") == json.dumps(OLD["v2"])
        page.close()
    ctx.close()
    print("Legacy v1/v2, v3 priority, backup collision, reset, quota and blocked reads passed")


def care(browser):
    ctx = context(browser)
    page = open_game(ctx, {})
    layout(page)
    initial = state(page)
    assert initial["fish"] == 0 and initial["reduced"]
    assert page.locator("body.reduced").count() == 1
    page.close()
    initial.update(stats=[0, 0, 0, 0], hungry=[True] * 4)
    initial["task"]["type"] = 1
    page = open_game(ctx, {"3": initial})
    page.evaluate("step(610)")
    assert "Warnung" in page.locator("#condition").inner_text()
    page.keyboard.press("p")
    paused = state(page)
    page.evaluate("step(100)")
    page.keyboard.press("p")
    page.evaluate("step(600)")
    assert "Krank" in page.locator("#condition").inner_text()
    assert 60 < paused["neglect"] < 62
    for op in ("health", "vet", "care0", "health", "litter", "health", "brush", "care1", "care1", "care3"):
        press(page, op)
    assert state(page)["treated"] and state(page)["sleep"] == 20
    page.evaluate("""() => {
      window.dispatchEvent(new Event('blur'));
      jump(11000);
      window.dispatchEvent(new Event('focus'));
    }""")
    assert state(page)["sleep"] == 9
    press(page, "care3")
    s = state(page)
    assert s["stats"][3] == 22 and s["fish"] == 0 and s["neglect"] == 0
    assert "gesund" in page.locator("#note").inner_text()
    press(page, "book")
    assert "Wieder gesund" in page.locator(".journal").last.inner_text()
    press(page, "close")
    page.evaluate("jump(11 * 3600000); step()")
    press(page, "health")
    press(page, "night")
    assert state(page)["night"] > 8 * 3600
    page.evaluate("""() => {
      window.dispatchEvent(new Event('blur'));
      jump(9 * 3600000);
      window.dispatchEvent(new Event('focus'));
    }""")
    assert not state(page)["sleep"]
    assert "Guten Morgen" in page.locator("#note").inner_text()
    ctx.close()
    print("Empty save, active warning, pause, zero-cost recovery, interrupted and full sleep passed")


def observe_effects(page):
    # Count effects which actually create a Web Audio source. Background music
    # is scheduled separately and does not pass through play().
    page.evaluate("""() => {
      window.sounded = [];
      const play = TedAudio.prototype.play;
      TedAudio.prototype.play = function(event) {
        const before = this.ctx?.sources;
        const result = play.call(this, event);
        if (this.ctx?.sources > before) sounded.push(event);
        return result;
      };
    }""")


def interruptions(browser):
    ctx = context(browser)
    for action in ("pause", "blur", "abort"):
        page = open_game(ctx, {})
        observe_effects(page)
        press(page, "care0")
        assert "can" in page.evaluate("sounded")
        if action == "blur":
            page.evaluate("dispatchEvent(new Event('blur'))")
        else:
            if action == "abort":
                for op in ("games", "intro2", "start2"):
                    press(page, op)
            press(page, "pause")
        page.wait_for_function("sound.state === 'suspended'")
        page.evaluate("step(30)")
        if action == "blur":
            page.evaluate("dispatchEvent(new Event('focus'))")
        else:
            press(page, "abort" if action == "abort" else "close")
        page.wait_for_function("sound.state === 'running'")
        page.evaluate("step(30)")
        assert not {"bowl", "eat"}.intersection(page.evaluate("sounded")), action
        assert state(page)["playedRounds"] == 0
        page.close()
    ctx.close()
    print("No delayed meal sounds after pause, focus loss or abort")


def game_layout(page, mode):
    # Playwright's locator.tap scrolls targets into view, so check the whole
    # control and the edges of the hit area before sending any input.
    sizes = [(320, 568), (600, 280), (320, 480), (844, 390), (390, 844), (568, 320)]
    for w, h in sizes:
        page.set_viewport_size({"width": w, "height": h})
        keys = page.evaluate("""() => [...document.querySelectorAll('[data-key], [data-lane]')].map(b => {
          const {x, y, width:w, height:h, right, bottom} = b.getBoundingClientRect();
          return x >= 0 && y >= 0 && right <= innerWidth && bottom <= innerHeight &&
            [0.1, 0.5, 0.9].every(f => b.contains(document.elementFromPoint(x+w*f,y+h/2))
                                     && b.contains(document.elementFromPoint(x+w/2,y+h*f)));
        })""")
        assert len(keys) == (4 if mode == 1 else 6) and all(keys), (mode, w, h, keys)
    w, h = sizes[mode % len(sizes)]
    page.set_viewport_size({"width": w, "height": h})


def play_input(page, touch, lane, n):
    if touch:
        if n % 3 == 2:
            box = page.locator("#lcd").bounding_box()
            page.touchscreen.tap(box["x"] + box["width"] * (lane + 0.5) / 3, box["y"] + box["height"] / 2)
        else:
            key = "key" if n % 3 == 0 else "lane"
            page.locator(f'[data-{key}="{lane}"]').tap()
    else:
        page.keyboard.press(str(lane + 1) if n % 2 else ["ArrowLeft", "ArrowDown", "ArrowRight"][lane])


def rounds(browser, touch=False):
    ctx = context(browser, touch=touch)
    page = open_game(ctx, {"2": OLD["v2"]})
    observe_effects(page)
    press(page, "settings", touch)
    if touch:
        page.emulate_media(reduced_motion="no-preference")
        for key in ("effects", "reduced"):
            page.locator(f'input[data-pref="{key}"]').tap()
    else:
        page.locator('input[data-pref="music"]').click()
    press(page, "close", touch)
    settings = state(page)
    assert settings["music"] == settings["effects"] == touch and settings["reduced"] != touch
    press(page, "beg")
    press(page, "extra")
    assert state(page)["discipline"] == 40
    page.evaluate("step(42)")
    press(page, "visit")
    assert "Lara" in page.locator("#heading").inner_text()
    press(page, "invite")
    assert state(page)["events"] == [9]
    press(page, "album")
    press(page, "picture9")
    assert "Umtopfen" in page.locator("#heading").inner_text()
    assert 9 in state(page)["seen"]
    press(page, "close")
    # Step only until the next decision. Send native browser input from
    # Playwright and check one call per tap/key, without patching scores or time.
    page.evaluate("""() => {
      const create = PetModel.createRound;
      PetModel.createRound = mode => {
        const r = create(mode, () => 0.42);
        const input = r.input;
        window.roundState = r.state;
        window.inputs = [];
        window.sounded = [];
        r.input = lane => { inputs.push(lane); return input(lane); };
        let falling;
        window.nextMove = () => {
          const s = r.state;
          for (let i = 0; i < 260 && !s.result; i++) {
            step();
            if (s.mode === 0 && s.falling.length && falling !== s.falling[0]) {
              falling = s.falling[0];
              return falling.lane;
            }
            if (s.mode === 1 && !s.fx && Math.abs(s.cursor - s.target) <= s.size) return 1;
            if (s.mode === 2 && !s.waiting && s.speed - s.change >= 0.59) return s.item;
            if (s.mode === 3 && s.box.phase === 'guess') return s.box.answer;
            if (s.mode === 4 && !s.sun.moved) return s.sun.spot;
          }
          return null;
        };
        return r;
      };
    }""")
    for i in range(5):
        for op in ("games", f"intro{i}", f"start{i}"):
            press(page, op, touch)
        if touch:
            game_layout(page, i)
        assert page.evaluate("roundState.reduced") == settings["reduced"]
        assert page.locator("#countdown").inner_text() == "3"
        play_input(page, touch, 0, 2)
        assert page.evaluate("inputs.length === 0 && roundState.time === 0")
        page.evaluate("step(26)")
        assert page.locator("#countdown").is_hidden()
        if i == 0:
            page.evaluate("step(16); window.dispatchEvent(new Event('blur'))")
            assert page.locator("#heading").inner_text() == "Pause"
            paused = page.evaluate("JSON.stringify(roundState)")
            page.evaluate("step(30); window.dispatchEvent(new Event('focus')); step(30)")
            assert page.evaluate("JSON.stringify(roundState)") == paused
            press(page, "close", touch)
            page.evaluate("step(10)")
            play_input(page, touch, 1, 1)
            assert page.evaluate("inputs.length === 0") and page.locator("#countdown").is_visible()
            assert page.evaluate("JSON.stringify(roundState)") == paused
            page.evaluate("step(6)")
        if i == 2:
            # Timeout, wrong answer, attempted correction during return.
            page.evaluate("step(26)")
            assert page.evaluate("roundState.waiting && !roundState.good")
            page.evaluate("step(Math.ceil(roundState.change * 10))")
            item = page.evaluate("roundState.item")
            picture = "document.getElementById('lcd').toDataURL()"
            ready = page.evaluate(picture)
            play_input(page, touch, (item + 1) % 3, 0)
            returned = page.evaluate(picture)
            assert returned != ready
            page.evaluate("step(5)")
            assert (page.evaluate(picture) == returned) == settings["reduced"]
            assert page.locator('#miniKeys [aria-disabled="true"]').count() == 3
            play_input(page, touch, item, 2)
            assert page.evaluate("roundState.waiting && !roundState.score && !roundState.good")
            # A press begun during the return must not choose the next label on release.
            button = page.locator('[data-key="1"]').bounding_box()
            page.mouse.move(button["x"] + button["width"] / 2, button["y"] + button["height"] / 2)
            page.mouse.down()
            page.evaluate("step(Math.ceil(roundState.change * 10))")
            page.mouse.up()
            assert page.evaluate("!roundState.waiting && roundState.selected === -1 && !roundState.score")
            assert not page.locator('#miniKeys [aria-disabled="true"]').count()
            play_input(page, touch, page.evaluate("roundState.item"), 1)
            stamped = page.evaluate(picture)
            assert stamped not in (ready, returned)
            assert page.evaluate("roundState.score === 1 && roundState.waiting")
            assert page.evaluate("sounded.filter(e => e === 'stamp').length") == int(touch)
            page.evaluate("step(2)")
            assert (page.evaluate(picture) == stamped) == settings["reduced"]
        n = page.evaluate("inputs.length")
        while (lane := page.evaluate("nextMove()")) is not None:
            play_input(page, touch, lane, n)
            n += 1
            assert page.evaluate("[inputs.length, inputs.at(-1)]") == [n, lane]
        seconds, hits, result = page.evaluate("[roundState.time, roundState.score, roundState.result]")
        assert seconds == 25 and hits > 0 and result["fish"] == 3
        effects = page.evaluate("sounded")
        if not touch:
            assert not effects, effects
        elif i == 2:
            assert effects.count("stamp") == hits and effects.count("tile") == 2, effects
        if i == 4:
            assert hits == 16
            assert effects.count("sun") == (16 if touch else 0)
        assert result["daily"] == (i == 0) and result["weekly"] == (i == 0)
        assert state(page)["playedRounds"] == 38 + i
        if i == 0:
            assert state(page)["fish"] == 33 + 1 + result["fish"] + 8
            press(page, "start0", touch)
            press(page, "pause", touch)
            press(page, "abort", touch)
        elif i == 4:
            press(page, "start4", touch)
            page.evaluate("step(33)")
            play_input(page, touch, page.evaluate("roundState.sun.plant"), 0)
            page.evaluate("step(1, 1000/60)")
            assert page.evaluate("!roundState.sun.blocked && roundState.hop > 0 && !sounded.includes('miss')")
            page.evaluate("step(5, 1000/60)")
            assert page.evaluate("roundState.sun.blocked && !roundState.hop && roundState.runner === roundState.sun.plant")
            assert page.evaluate("sounded.filter(e => e === 'miss').length") == int(touch)
            press(page, "pause", touch)
            press(page, "abort", touch)
        else:
            press(page, "close", touch)
        print(f"{'Touch' if touch else 'Keyboard'} round {i + 1}: {hits} hits, {result['fish']} fish")
    assert state(page)["nature"] == 0
    page.reload()
    assert page.locator(".profile strong").inner_text() == "Chaos-Ted"
    assert state(page)["events"] == [9] and state(page)["habits"] == [5, 0, 0]
    assert raw(page, "2") == json.dumps(OLD["v2"])
    ctx.close()
    print("WG visit, album, all games, both rewards, replay, abort and personality passed")


def living_room(browser):
    ctx = context(browser, touch=True)
    # Observe the public renderer without replacing any simulated time, scores or poses.
    ctx.add_init_script("""Object.defineProperty(window, 'TedPixels', {
      configurable: true,
      set(Renderer) {
        delete window.TedPixels;
        window.TedPixels = function(canvas) {
          const art = new Renderer(canvas), home = art.home;
          art.home = (s, t, pose, p, side) => {
            window.roomFrame = {pose, p, side};
            home(s, t, pose, p, side);
          };
          return art;
        };
      }
    });""")
    page = open_game(ctx, {})
    original = state(page)
    page.close()

    def visit(nature, **options):
        habits = [0, 0, 0]
        habits[nature] = 3
        save = dict(original, nature=nature, habits=habits, stats=[70] * 4, reduced=False)
        save.update(options)
        return open_game(ctx, {"3": save})

    def frame(page, steps, name):
        result = page.evaluate("n => { step(n); return roomFrame }", steps)
        assert result["pose"] == name, result
        return result

    for nature, name in enumerate(("pounce", "sniff", "cuddle")):
        page = visit(nature)
        frame(page, 42, "idle")
        frame(page, 20, name)
        frame(page, 19, "idle")
        frame(page, 55, name)
        press(page, "care0", True)
        frame(page, 1, "eat")
        if nature == 1:
            frame(page, 39, "groom")
            press(page, "care3", True)
            frame(page, 1, "sleep")
        assert set(state(page)) == set(original)
        assert len(state(page)["meals"]) == 1
        page.close()

    page = visit(2, reduced=True)
    lcd = page.locator("#lcd")
    size = lcd.bounding_box()
    for x, side in [(0.35, -1), (0.54, 1)]:
        lcd.tap(position={"x": size["width"] * x, "y": size["height"] * 0.5})
        frame(page, 1, "pet")
        pose = frame(page, 39, "cuddle")
        assert pose["side"] == side and pose["p"] == 0.5
    page.close()

    for mode, win, name in [(3, True, "peek"), (4, True, "stretch"), (4, False, "idle")]:
        page = visit(0 if mode == 3 else 2)
        page.evaluate("""() => {
          const create = PetModel.createRound;
          PetModel.createRound = mode => {
            const r = create(mode, () => 0.42);
            window.roundState = r.state;
            return r;
          };
        }""")
        for op in ("games", f"intro{mode}", f"start{mode}"):
            press(page, op, True)
        score = page.evaluate("""win => {
          const r = roundState;
          for (let i = 0; i < 300 && !r.result; i++) {
            if (win && (r.sun || r.box.phase === 'guess')) {
              const lane = r.sun ? r.sun.spot : r.box.answer;
              document.querySelector('[data-lane="' + lane + '"]').click();
            }
            step();
          }
          return r.score;
        }""", win)
        assert (score > 0) == win
        press(page, "close", True)
        frame(page, 31, name)
        page.close()

    for options in ({"stats": [19, 70, 70, 70]}, {"stats": [70, 70, 70, 10]}, {"neglect": 120}):
        page = visit(0, **options)
        frame(page, 61, "idle")
        page.close()
    ctx.close()
    print("Six living-room scenes, care interrupts, both stroke directions, reduced motion and needs passed")


def touch_test(browser):
    ctx = context(browser, touch=True, controlled=False)
    page = open_game(ctx, {})
    layout(page)
    press(page, "care0", True)
    assert len(state(page)["meals"]) == 1 and state(page)["bind"] == 1
    page.locator("#lcd").tap()
    assert 76 < state(page)["stats"][1] <= 77
    page.wait_for_function("window.sound?.state === 'running'")
    balance = state(page)["fish"]
    press(page, "bell", True)
    press(page, "beg", True)
    press(page, "book", True)
    press(page, "distract", True)
    assert state(page)["bluffs"] == 1 and state(page)["fish"] == balance + 1
    page.set_viewport_size({"width": 844, "height": 390})
    layout(page)
    press(page, "health", True)
    press(page, "litter", True)
    assert state(page)["stats"][2] > 94
    press(page, "settings", True)
    for key in ("music", "effects"):
        page.locator(f'input[data-pref="{key}"]').tap()
        assert state(page)[key] is False
    press(page, "close", True)
    press(page, "pause", True)
    page.wait_for_function("sound.state === 'suspended'")
    press(page, "close", True)
    page.wait_for_function("sound.state === 'running'")
    page.set_viewport_size({"width": 390, "height": 844})
    page.reload()
    assert state(page)["music"] is False and state(page)["effects"] is False
    assert page.locator("a.home").get_attribute("href") == "../index.html#spiele"
    ctx.close()
    print("Live touch, rotation, no duplicate actions, audio context and preferences passed")


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 32
    with ThreadingHTTPServer(("127.0.0.1", 8105), run_path(str(HERE / "catalog-browser.py"))["Site"]) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                chrome = pw.chromium.launch(channel="chrome")
                try:
                    print(f"Chrome {chrome.version}, Europe/Zurich, emulated touch and desktop")
                    legacy(chrome)
                    care(chrome)
                    rounds(chrome)
                    rounds(chrome, touch=True)
                    interruptions(chrome)
                    living_room(chrome)
                    touch_test(chrome)
                    assert not ERRORS, ERRORS
                    print("No browser, console or media errors")
                finally:
                    chrome.close()
        finally:
            server.shutdown()
