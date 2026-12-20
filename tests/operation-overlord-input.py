"""Gleichzeitige Eingaben auf dem Schiessstand über HTTP und file:// mit Chrome."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright


def advance(page, frames=2):
    # Ein langsames Bild pro Aufruf. Das Spiel unterteilt es selbst in 1/45-s-Schritte.
    for _ in range(frames):
        page.clock.fast_forward(100)
    return int(page.locator("#ammo strong").text_content())


def verify(page, *, aim, fire, walk):
    assert page.locator("#reticle").evaluate("el => el.hidden") == aim
    if page.url.startswith("http"):
        state = page.evaluate("""() => {
            const {input, s} = overlord;
            return [input.aim, input.fire, s.p.moving > .08, s.p.sprint < .15];
        }""")
        assert state == [aim, fire, walk, True], state


def resume(page, ammo):
    button = page.get_by_role("button", name="Weiterspielen")
    assert button.is_visible()
    if page.url.startswith("http"):
        assert page.evaluate("!overlord.playing && !overlord.input.aim && !overlord.input.fire")
    assert advance(page) == ammo
    button.click()
    assert advance(page, 4) == ammo
    verify(page, aim=False, fire=False, walk=False)


def touch(page):
    cd = page.context.new_cdp_session(page)

    def point(selector, number, vertical=.5):
        b = page.locator(selector).bounding_box()
        return dict(x=b["x"] + b["width"] * .5, y=b["y"] + b["height"] * vertical, id=number)

    def fingers(kind, *points):
        cd.send("Input.dispatchTouchEvent", dict(type="touch" + kind, touchPoints=list(points)))

    stick = point("#stick", 1, .14)
    aim = point("[data-code=Aim]", 2)
    fire = point("[data-code=Fire]", 3)
    pause = point("[data-code=Escape]", 4)
    fingers("Start", stick)
    advance(page, 3)
    assert page.locator("#stick").evaluate("el => el.classList.contains('sprinting')")
    fingers("Start", stick, aim, fire)
    count = advance(page, 3)
    assert 0 < count < 29
    verify(page, aim=True, fire=True, walk=True)
    # Bei touchEnd bezeichnen die IDs die einzeln losgelassenen Finger.
    fingers("End", fire)
    assert advance(page) == count
    verify(page, aim=True, fire=False, walk=True)
    fingers("End", aim)
    fingers("Start", stick, fire)
    fingers("End", stick)
    fewer = advance(page, 4)
    assert fewer < count
    verify(page, aim=True, fire=True, walk=False)
    fingers("Cancel")
    assert advance(page) == fewer
    # Die Visierung ist auf Touch ein Schalter, der Abzug eine Haltefläche.
    verify(page, aim=True, fire=False, walk=False)
    fingers("Start", stick, fire)
    count = advance(page)
    assert count < fewer
    fingers("Start", stick, fire, pause)
    fingers("End")
    resume(page, count)
    assert page.get_attribute("[data-code=Aim]", "aria-pressed") == "false"


def desktop(page, fallback):
    assert page.evaluate("document.pointerLockElement === document.querySelector('#world')") != fallback
    page.mouse.move(685, 385)
    page.keyboard.down("w")
    page.keyboard.down("Shift")
    advance(page, 3)
    if page.url.startswith("http"):
        assert page.evaluate("overlord.s.p.sprint > .65")
    count = 30
    for first, second in [("right", "left"), ("left", "right")]:
        page.mouse.down(button=first)
        page.mouse.down(button=second)
        fired = advance(page)
        assert fired < count, (first, second, count, fired)
        verify(page, aim=True, fire=True, walk=True)
        page.mouse.up(button=first)
        held = advance(page)
        assert (held < fired if second == "left" else held == fired)
        verify(page, aim=second == "right", fire=second == "left", walk=True)
        page.mouse.up(button=second)
        page.keyboard.up("Shift")
        count = advance(page)
        assert count == held
        verify(page, aim=False, fire=False, walk=True)
    page.mouse.down(button="right")
    page.mouse.down(button="left")
    count = advance(page)
    page.keyboard.press("Tab")
    page.mouse.up(button="left")
    page.mouse.up(button="right")
    page.keyboard.up("w")
    resume(page, count)


def rack(page):
    # Auch die Dateifassung ohne Test-API durch echte Schüsse prüfen.
    for key, name, capacity in [("garand", "M1 Garand", 8), ("mg42", "MG 42", 100)]:
        page.keyboard.press("e")
        page.select_option("#rangeGun", key)
        page.get_by_role("button", name="Ausrüsten").click()
        assert advance(page, 5) == capacity
        assert page.locator("#ammo small").text_content() == name
        page.mouse.click(685, 385)
        assert advance(page) == capacity - 1
        page.keyboard.press("r")
        advance(page, 5)
        page.keyboard.press("2")
        advance(page, 5)
        page.keyboard.press("1")
        assert advance(page, 5) == capacity - 1
        page.keyboard.press("r")
        assert advance(page, 42) == capacity


def exercise(browser, url, width, height, fallback=False):
    mobile = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce",
                            is_mobile=mobile, has_touch=mobile)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    if fallback:
        page.add_init_script("Element.prototype.requestPointerLock = undefined")
    # Gleicher Zeitverlauf mit und ohne den lokalen HTTP-Testzugang.
    page.clock.install(time=1700000000)
    page.clock.pause_at(1700000100)
    page.goto(url)
    page.set_default_timeout(12000)
    page.click("#config")
    assert page.is_checked("#calm")
    page.select_option("#quality", "0")
    page.keyboard.press("Escape")
    page.click("#drills")
    page.select_option("#rangeGun", "thompson")
    page.click("#playRange")
    assert advance(page, 5) == 30
    assert page.locator("#ammo small").text_content() == "Thompson M1A1"
    if mobile:
        touch(page)
    else:
        desktop(page, fallback)
        if not fallback:
            rack(page)
    assert not errors, errors
    page.close()
    mode = "Touch" if mobile else "freie Maus" if fallback else "Mausfang"
    print(f"{url.split('/')[0]} {width} x {height} {mode} bestanden", flush=True)


if __name__ == "__main__":
    base = run_path(str(Path(__file__).with_name("operation-overlord.browser.py")))
    with base["GameServer"](("127.0.0.1", 0), base["Files"]) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        chrome = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        try:
            for url in (f"http://127.0.0.1:{server.server_port}/operation-overlord/?test",
                        (base["ROOT"] / "operation-overlord/index.html").as_uri()):
                exercise(chrome, url, 1366, 768)
                exercise(chrome, url, 1366, 768, fallback=True)
                exercise(chrome, url, 390, 844)
                exercise(chrome, url, 844, 390)
        finally:
            chrome.close()
            server.shutdown()
