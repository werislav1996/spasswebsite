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
window.step = (n = 1) => {
  for (let i = 0; i < n; i++) {
    ms += 100;
    frame(ms);
  }
};
window.jump = delta => { ms += delta };
"""
AUDIO = """
window.AudioContext = class extends AudioContext {
  constructor(...args) { super(...args); window.sound = this; }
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


def rounds(browser):
    ctx = context(browser)
    page = open_game(ctx, {"2": OLD["v2"]})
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
    # Observe each round through the public model, then send the same discrete
    # button events as the user. No scores, clocks or reward fields are patched.
    page.evaluate("""() => {
      const create = PetModel.createRound;
      PetModel.createRound = mode => {
        const r = create(mode, () => 0.42);
        window.roundState = r.state;
        return r;
      };
      window.playRound = () => {
        const s = window.roundState;
        for (let i = 0; i < 310 && !s.result; i++) {
          let lane = -1;
          if (s.mode === 0 && s.falling.length) lane = s.falling[0].lane;
          if (s.mode === 1 && Math.abs(s.cursor - s.target) <= s.size) lane = 1;
          if (s.mode === 2) lane = s.item;
          if (s.mode === 3 && s.box.phase === 'guess') lane = s.box.answer;
          if (s.mode === 4) lane = s.sun.spot;
          if (lane >= 0) document.querySelector('[data-lane="' + lane + '"]').click();
          step();
        }
        return [s.time, s.score, s.result];
      };
    }""")
    for i in range(5):
        press(page, "games")
        press(page, f"intro{i}")
        press(page, f"start{i}")
        if i == 0:
            page.evaluate("step(42); window.dispatchEvent(new Event('blur'))")
            assert page.locator("#heading").inner_text() == "Pause"
            page.evaluate("window.dispatchEvent(new Event('focus'))")
            press(page, "close")
            page.keyboard.press("2")
        seconds, hits, result = page.evaluate("playRound()")
        assert seconds == 25 and hits > 0
        assert result["daily"] == (i == 0) and result["weekly"] == (i == 0)
        assert state(page)["playedRounds"] == 38 + i
        if i == 0:
            assert state(page)["fish"] == 33 + 1 + result["fish"] + 8
            press(page, "start0")
            press(page, "pause")
            press(page, "abort")
        else:
            press(page, "close")
        print(f"Round {i + 1}: {hits} hits, {result['fish']} fish")
    assert state(page)["nature"] == 0
    page.reload()
    assert page.locator(".profile strong").inner_text() == "Chaos-Ted"
    assert state(page)["events"] == [9] and state(page)["habits"] == [5, 0, 0]
    assert raw(page, "2") == json.dumps(OLD["v2"])
    ctx.close()
    print("WG visit, album, all games, both rewards, replay, abort and personality passed")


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
    with ThreadingHTTPServer(("127.0.0.1", 8105), run_path(str(HERE / "catalog-browser.py"))["Site"]) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                chrome = pw.chromium.launch(channel="chrome")
                try:
                    legacy(chrome)
                    care(chrome)
                    rounds(chrome)
                    touch_test(chrome)
                    assert not ERRORS, ERRORS
                    print("No browser, console or media errors")
                finally:
                    chrome.close()
        finally:
            server.shutdown()
