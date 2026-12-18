"""Echte Pointer- und Tastaturereignisse. Ausführen mit python tests/operation-overlord-touch.py."""
import os
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright


VIEWPORTS = [(667, 375), (844, 390), (932, 430), (1024, 768), (390, 844)]
OUT = os.environ.get("OVERLORD_SHOTS")


def exercise(browser, url):
    page = browser.new_page(viewport=dict(width=667, height=375), is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    page.goto(url)
    page.wait_for_function("!!window.overlord")
    page.set_default_timeout(10000)

    def game(code):
        return page.evaluate("()=>{const g=overlord,s=g.s,p=s?.p;" + code + "}")

    def touch(code):
        page.tap("[data-code=" + code + "]")

    def shot(name):
        if OUT:
            target = Path(OUT) / (name + ".jpg")
            target.parent.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=target, type="jpeg", quality=91)

    def layout(expected):
        # Check every control, not just its icon. Captions are stacked and measured
        # with a real multi-line subtitle visible, even in the small landscape layout.
        result = page.evaluate("""() => {
            const nodes = [...document.querySelectorAll(
              '#stick, #touch button, #skip, #speech, #prompt, #health, #ammo, .objective'
            )].filter(b => b.getClientRects().length);
            const ids = nodes.map(b => b.dataset.code || b.id || b.className);
            const boxes = nodes.map(b => b.getBoundingClientRect()), errors = [];
            for (const [i,r] of boxes.entries()) {
              if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.1 || r.bottom > innerHeight + 0.1)
                errors.push([ids[i], 'clipped',r]);
              if (nodes[i].matches('button') &&
                  (Math.min(r.width,r.height) < 44 || !nodes[i].getAttribute('aria-label') && ids[i] !== 'skip'))
                errors.push([ids[i], 'small or unnamed', r]);
              for (let j = i + 1; j < boxes.length; j++) {
                const b = boxes[j];
                if (r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top)
                  errors.push([ids[i], ids[j], r, b]);
              }
            }
            return {errors, buttons:ids.filter((id,i) => nodes[i].matches('button, #stick'))}
        }""")
        assert not result["errors"], (page.viewport_size, result)
        assert sorted(result["buttons"]) == sorted(expected), result

    def point(selector, id_):
        b = page.locator(selector).bounding_box()
        return dict(x=b["x"] + b["width"] / 2, y=b["y"] + b["height"] / 2, id=id_)

    cd = page.context.new_cdp_session(page)

    def dispatch(kind, *pts):
        cd.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": list(pts)})

    def long_press(before, after):
        dispatch("Start", point("[data-code=KeyC]", 1))
        page.wait_for_timeout(120)
        assert game("return p.stance") == before
        page.wait_for_function("n=>overlord.s.p.stance===n", arg=after, timeout=2000)
        dispatch("End")
        assert game("return p.stance") == after

    foot = "stick Escape Tab KeyC Space Context KeyG KeyR Digit0 Aim Fire".split()
    gun = "Escape Tab Context KeyR Aim Fire".split()
    assert game("g.frozen=true;g.start(0,1);g.draw();return g.touch")
    layout(["Escape", "skip"])
    dispatch("Start", dict(x=330, y=170, id=3))
    dispatch("Move", dict(x=370, y=181, id=3))
    dispatch("End")
    assert game("return p.yaw > .1")
    page.tap("#skip")
    game("g.advance(.5);g.draw(.03)")
    layout(foot)
    assert page.locator("#touch [data-code=KeyC]").count() == 1
    assert not page.locator("#touch :is([data-code=KeyE],[data-code=KeyF],[data-code=ShiftLeft])").count()
    shot("26-mobil")
    touch("KeyC")
    assert game("return p.stance===1") and page.is_disabled("[data-code=Space]")
    assert page.get_attribute("[data-code=KeyC]", "data-symbol") == "kneeling"
    touch("KeyC")
    assert game("return p.stance===0")
    long_press(0, 2)
    assert page.get_attribute("[data-code=KeyC]", "aria-label").startswith("Liegend")
    long_press(2, 0)
    touch("KeyC")
    long_press(1, 2)
    touch("KeyC")
    assert game("return p.stance===0")
    dispatch("Start", point("[data-code=KeyC]", 7))
    dispatch("Cancel")
    page.wait_for_timeout(450)
    assert game("return p.stance===0")
    touch("Context")
    assert game("return p.thrust>0 && !s.stats.shots")
    game("g.advance(.7);g.draw(.03)")
    touch("Space")
    assert game("g.advance(.21);return p.lift>.5")
    game("g.advance(1);g.draw(.03)")
    touch("Aim")
    touch("Fire")
    assert game("return g.input.aim && !g.input.fire && s.stats.shots===1")
    touch("Aim")
    game("g.advance(.5)")
    for width, height in VIEWPORTS:
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_timeout(100)
        game("""g.start(1,0);g.advance(.65);
                g.say('Ted|Von Sperre zu Sperre. Die freie Fläche ist zu gefährlich.');
                g.draw(.03)""")
        layout(foot)
        if width == 390:
            shot("touch-hochformat")
        stick = point("#stick", 1)
        radius = page.locator("#stick").bounding_box()["width"] * .37
        move = lambda level: {**stick, "y": stick["y"] - radius * level}
        view = dict(x=width * .51, y=height * .45, id=2)
        turn = {**view, "x": view["x"] + 39}
        fire = point("[data-code=Fire]", 3)
        dispatch("Start", move(.1), view)
        assert game("return g.input.dz===0")
        dispatch("Move", move(.93), turn)
        assert game("g.advance(.43);return p.z<19.5 && p.yaw>.1 && p.sprint>.65")
        dispatch("Move", move(.85), turn)
        page.wait_for_function("overlord.input.dz > -.86")
        assert game("return g.input.pad.sprint")
        dispatch("Move", move(.77), turn)
        page.wait_for_function("!overlord.input.pad.sprint")
        dispatch("Start", move(1), turn, fire)
        dispatch("Move", move(1), {**turn, "x": view["x"] + 63}, fire)
        page.wait_for_function("overlord.input.fire && overlord.s.p.yaw>.2")
        assert game("g.advance(.33);return g.input.fire && p.sprint<.06 && s.stats.shots>0 && p.yaw>.2"), game("return [g.input.fire,p.sprint,s.stats.shots,p.yaw]")
        if width == 667:
            game("g.draw(.03)")
            shot("touch-sprint-feuer")
        dispatch("End")
        assert game("return !g.input.fire && !g.input.dz && !g.input.dx")
        dispatch("Start", move(.98), view, point("[data-code=KeyC]", 4))
        dispatch("End")
        assert game("return p.stance===1")
        dispatch("Start", move(.98), view, point("[data-code=KeyR]", 5))
        dispatch("Move", move(.98), turn, point("[data-code=KeyR]", 5))
        assert game("g.advance(.35);return p.sprint<.02 && p.gear[0].reload>0 && p.yaw>.36")
        dispatch("Cancel")
        assert game("return !g.input.fire && !g.input.dz && !g.input.dx")
        if width == 667:
            game("g.draw(.03)")
            shot("touch-deckung")
        game("g.start(4,1);g.draw()")
        assert page.get_attribute("[data-code=Context]", "data-symbol") == "operate"
        touch("Context")
        assert game("g.advance(.82);g.draw(.02);return s.mount==='nest'&&!s.transition&&!p.thrust")
        layout(gun)
        if width == 667:
            touch("Fire")
            game("g.draw(.02)")
            shot("27-mobil-mg")
        touch("Context")
        assert game("g.advance(.82);g.draw(.02);return !s.mount && !s.transition && !p.thrust")
        layout(foot)
        # Invalidate a visible offer between paint and touch. It must not become a punch.
        game("p.x+=10")
        touch("Context")
        assert game("return !p.thrust && !s.mount")
        print(f"Touch {width} x {height} passed", flush=True)
    # Isolate input layouts at the remaining mounted weapon entries. Only the
    # fixture placement uses coordinates, then real touches take and leave the gun.
    for chapter, mode, mount in [(5, "flak", "aa"), (8, "bridge", "bridge"), (6, "ride", "rear")]:
        page.evaluate('''async ([chapter, mode, id]) => {
            const {chapters,mounts}=await import('./campaign.js');
            const g=overlord, m=mounts[id];
            g.start(chapter,0);
            const s=g.s, rear=id==='rear';
            if (rear) g.advance(10);
            const z=m.z+(rear?0:1.56);
            Object.assign(s.p, {x:m.x,y:g.world.floor(m.x,z),z});
            if (!rear) {
                s.step=chapters[chapter].goals.findIndex(q=>q.mode===mode);
                g.mission.enter();
            }
            g.draw();
        }''', [chapter, mode, mount])
        touch("Context")
        assert game("g.advance(1.3);g.draw(.03);return s.mount") == mount
        layout([b for b in gun if b != "Context"] if mount == "rear" else gun)
        if mount != "rear":
            touch("Context")
            assert game("g.advance(.8);g.draw();return !s.mount && !p.thrust")
    # Opaque geometry must invalidate offers on either side of a wall.
    game('''g.start(4,1);
        g.world.add(0, 14.4, -216.16, 2.5, 2.8, .18, "wall-touch", 0, "concrete");
        g.draw()''')
    assert game("return !g.mission.nearby()")
    assert page.get_attribute("[data-code=Context]", "data-symbol") == "fist"
    # Pick the east gun by touch. The pioneers must receive the west gun.
    game("g.start(5,0);g.s.step=3;g.draw()")
    layout(foot + ["KeyQ"])
    touch("KeyQ")
    assert game("g.draw();return s.detour==='battery' && g.mission.target().x===24")
    game("Object.assign(p,{x:24,z:-429.35,y:g.world.floor(24,-429.35)});g.draw()")
    touch("Context")
    # An enemy covering the western crew may temporarily take the map marker.
    # Verify the pioneers' actual destination and the order shown to the player.
    assert game("""g.advance(.08);g.draw();return s.choices.battery==='other' && s.step===4 &&
                   s.vehicles.find(v=>v.id==='battery24').disabled &&
                   s.assignment?.field==='sabotage' && s.assignment.x===-19 && s.assignment.z===-426 &&
                   g.mission.target().text.includes('Westgeschütz')""")
    game("g.start(10,0);g.input.action('Enter');g.s.step=1;g.draw()")
    layout(foot + ["KeyQ"])
    touch("KeyQ")
    assert game("g.draw();return s.detour==='light'")
    touch("KeyQ")
    assert game("return !s.detour")
    game("""g.start(11,0);g.input.action('Enter');g.s.step=4;g.draw()""")
    assert page.is_hidden("#powerChoice")
    game("""Object.assign(p,{x:8,z:-2059,y:g.world.floor(8,-2059)});g.draw()""")
    layout(foot + ["KeyQ"])
    touch("KeyQ")
    assert game("g.draw();return s.flags.power==='guns' && s.step===5")
    assert page.is_hidden("#powerChoice")
    game("g.start(1,0);g.draw()")
    dispatch("Start", point("[data-code=Fire]", 6), point("[data-code=KeyC]", 7))
    page.set_viewport_size(dict(width=844, height=390))
    page.wait_for_timeout(500)
    dispatch("End")
    assert game("return !p.stance && !g.input.fire && !g.input.aim && !g.input.dz")
    touch("Tab")
    assert page.is_visible("#field") and not game("return g.playing")
    page.tap("dialog .action")
    touch("Escape")
    assert not game("return g.playing")
    page.close()

    page = browser.new_page(viewport=dict(width=1280, height=720))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    page.goto(url)
    page.wait_for_function("!!window.overlord")
    game("g.frozen=true;g.start(1,0);g.draw()")
    assert page.is_hidden("#touch")
    if OUT:
        # The soldier to Martin's left is within arm's reach during the crossing.
        game("g.opts.fov=64;g.opts.quality=2;g.renderer.resize();g.start(0,1);g.advance(9.8)")
        game("p.yaw=-1.43;p.pitch=-.214;g.draw(.04)")
        shot("28-uniform")
        game("g.start(1,0);g.draw(.03)")
    for key, posture in [("c", 1), ("c", 0), ("x", 2), ("Space", 0)]:
        page.keyboard.press(key)
        assert game("return p.stance") == posture
    page.keyboard.press("f")
    assert game("return !!p.thrust")
    game("g.start(4,1);g.draw()")
    page.keyboard.press("e")
    assert game("g.advance(.8);return s.mount==='nest'")
    for code in ["f", "g", "c", "x", "Space", "2"]:
        page.keyboard.press(code)
    assert game("return !p.thrust && !p.throwing && !p.stance && !p.lift && !p.slot")
    page.keyboard.press("e")
    assert game("g.advance(.8);return !s.mount")
    page.close()
    assert not errors, errors
    print("Long press, cancellation, missions, desktop controls passed", flush=True)


if __name__ == "__main__":
    sources = run_path(str(Path(__file__).with_name("operation-overlord.browser.py")))
    with sources["GameServer"](("127.0.0.1", 0), sources["Files"]) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        chrome = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
        try:
            exercise(chrome, f"http://127.0.0.1:{server.server_port}/operation-overlord/?test")
        finally:
            chrome.close()
            server.shutdown()
