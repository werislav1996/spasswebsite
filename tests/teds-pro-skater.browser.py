"""python -B tests/teds-pro-skater.browser.py, Playwright + Chrome, no personal profile."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright

Site = run_path(str(Path(__file__).with_name("catalog-browser.py")))["Site"]
URL = "http://127.0.0.1:8104/spasswebsite/teds-pro-skater.html"
KEY = "teds-pro-skater-v3"
GOLD = [[0,">"],[108,"j"],[120,"flip"],[204,"l"],[260,"."],[360,"l"],[400,"j grab"],[488,"spin"],[560,"l"],[632,"j dosenflip"],[700,"sofakante"],[812,"l"],[960,"<"],[996,"."]]
LESSON = GOLD + [[1200, ">"], [1220, "l"], [1250, "pfotenwechsel"], [1325, "<"], [1350, "."]]
OPTIONAL = {
    "zuerich": ("Letzter Zug", [[0, ">"], [210, "j"], [225, "dosenflip"], [300, "l"],
                                [380, "."], [490, "j grab"]]),
    "bern": ("Trockene Füsse", [[0, ">"], [80, "j"], [95, "sofakante"], [260, "j"],
                                 [273, "dosenflip"], [350, "."], [410, "l"], [500, "l"]]),
}
ERRORS = []


def new_page(browser, width=1366, height=768, blocked=False):
    touch = width < 1000
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=touch, has_touch=touch)
    page.set_default_timeout(7000)
    page.on("pageerror", lambda exc: ERRORS.append(str(exc)))
    page.on("console", lambda msg: ERRORS.append(msg.text) if msg.type == "error" else None)
    page.on("requestfailed", lambda r: ERRORS.append(r.url[:160]))
    page.on("response", lambda r: ERRORS.append((r.status, r.url[:160])) if r.status >= 400 else None)
    if blocked:
        page.add_init_script("""Object.defineProperty(window, "localStorage", {
            get(){ throw new DOMException("Blocked", "SecurityError"); }
        })""")
    page.goto(URL)
    ready(page)
    return page


def ready(page):
    page.wait_for_function("window.__SKATE_APP__?.state === 'menu'")
    page.evaluate("""() => {
      window.appTest = __SKATE_APP__;
      window.gameTest = appTest.game;
      window.skateEvents = [];
      const emit = gameTest.onEvent;
      gameTest.onEvent = e => { skateEvents.push(e); emit(e); };
    }""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def go(page):
    # Advance only the countdown, leaving all score, position and phase transitions to the game.
    page.evaluate("""() => {
      for(let i=0;i<361 && gameTest.phase==='countdown';i++) gameTest.update(1/120);
      if(gameTest.phase!=='playing') throw Error(gameTest.phase);
      skateEvents.length=0;
    }""")


def replay(page, actions, ticks):
    # Scripted model inputs, inside the running app, including its real event listener and result screen.
    return page.evaluate("""([actions,ticks]) => {
      const g=gameTest, input=new Map(actions);
      let axis=0;
      for(let i=0;i<ticks;i++){
        for(const word of (input.get(i)||'').split(' ').filter(Boolean)){
          if(word==='>')axis=1;
          else if(word==='<')axis=-1;
          else if(word==='.')axis=0;
          else if(word==='j')g.jump();
          else if(word==='l')g.line();
          else g.trick(word);
        }
        g.update(1/120,{axis});
      }
      return [g.score,g.stats.bails];
    }""", [actions, ticks])


def point(page, selector, ident):
    box = page.locator(selector).bounding_box()
    assert box
    return dict(x=round(box["x"] + box["width"]/2), y=round(box["y"] + box["height"]/2), id=ident)


def dispatch(cdp, kind, *points):
    cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": list(points)})


def touch_jump(page, cdp):
    steer = point(page, "#rightButton", 1)
    jump = point(page, "#jumpButton", 2)
    dispatch(cdp, "Start", steer)
    dispatch(cdp, "Start", steer, jump)
    page.wait_for_function("appTest.axis()===1 && gameTest.player.jumpHeld && gameTest.player.jumpCharge>0")
    dispatch(cdp, "Move", steer, dict(jump, x=190, y=150))
    dispatch(cdp, "End")
    assert page.evaluate("appTest.axis()===0 && !gameTest.player.jumpHeld && gameTest.player.state==='air'")


def swipe(page, cdp, selector, dx, dy, cancel=False):
    p = point(page, selector, 3)
    dispatch(cdp, "Start", p)
    dispatch(cdp, "Move", dict(p, x=p["x"]+dx, y=p["y"]+dy))
    dispatch(cdp, "Cancel" if cancel else "End")


def charged_line(browser, width, height, hz):
    """Drive the actual app loop at synthetic display times, with native input events."""
    page = new_page(browser, width, height)
    cdp = page.context.new_cdp_session(page) if width < 1000 else None
    click = page.tap if cdp else page.click
    page.evaluate("""() => {
      const raf = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = fn => {
        if (fn.name !== 'frame') return raf(fn);
        window.skateFrame = fn;
        return 0;
      };
    }""")
    page.wait_for_function("!!window.skateFrame")
    click('[data-spot="zuerich"]')
    page.evaluate("skateFrame(window.frameTick=0)")
    go(page)
    fingers = {}
    buttons = {"d":"right", "a":"left", "Space":"jump", "b":"dosenflip", "c":"line", "m":"pfotenwechsel"}

    def down(key):
        if cdp:
            fingers[key] = point(page, "#" + buttons[key] + "Button", list(buttons).index(key) + 1)
            dispatch(cdp, "Start", *fingers.values())
        else:
            page.keyboard.down(key)

    def up(key):
        if cdp:
            dispatch(cdp, "End", fingers.pop(key))
        else:
            page.keyboard.up(key)

    def tap(key):
        down(key)
        up(key)

    def until(tick):
        # All inputs fall on frame boundaries at each of the three refresh rates.
        page.evaluate("""([end,step]) => {
          const start = Math.round(gameTest.time*120);
          for (let i=start; i<end; i+=step) skateFrame((window.frameTick+=step)*1000/120);
          if (Math.round(gameTest.time*120)!==end) throw Error('Wrong physics tick at '+end);
        }""", [tick, 120 // hz])

    down("d")
    until(116)
    down("Space")
    until(160)
    assert page.evaluate("appTest.axis()===1 && gameTest.player.jumpCharge===1")
    up("Space")
    tap("c")
    assert page.evaluate("""appTest.axis()===1 && gameTest.player.state==='air' &&
                            !gameTest.player.jumpHeld && gameTest.player.catchTimer>0""")
    until(176)
    assert page.locator("#lineNext").evaluate("e => e.clientWidth>0 && e.scrollWidth<=e.clientWidth")
    tap("b")
    until(280)
    tap("c")  # Renew the air buffer for the rail after the long, charged jump.
    assert page.evaluate("appTest.axis()===1")
    until(336)
    up("d")
    until(476)
    assert page.evaluate("appTest.axis()===0 && gameTest.player.grindRailId==='hb-rail'")
    tap("c")
    until(480)
    assert page.is_visible("#comboStatus") and "MANUAL" in page.inner_text("#comboStatus")
    assert page.is_visible("#lineButton.queued")
    assert page.locator("#lineNext").evaluate("e => e.textContent==='Gemerkt' && e.scrollWidth<=e.clientWidth")
    assert not page.locator("#toast.show").filter(has_text="OLLIE + GRAB").count()
    assert page.evaluate("gameTest.player.state==='grind' && !skateEvents.some(e=>e.type==='manualStart')")
    click("#pauseButton")
    page.evaluate("for(let i=0; i<15; i++) skateFrame(performance.now()+i*100)")
    assert page.evaluate("appTest.state==='paused' && Math.round(gameTest.time*120)===480")
    click("#resumeButton")
    page.evaluate("skateFrame(window.frameTick=0)")
    until(500)
    assert page.evaluate("gameTest.player.state==='air' && gameTest.player.catchTimer===0")
    assert page.is_visible("#lineButton.queued")
    until(572)
    assert page.evaluate("gameTest.player.state==='manual'")
    assert page.is_hidden("#lineButton.queued")
    tap("m")
    until(660)
    down("a")
    until(736)
    up("a")
    until(1040)
    result = page.evaluate("""() => {
      const g=gameTest, events=type=>skateEvents.filter(e=>e.type===type);
      return {score:g.score, falls:g.stats.bails, axis:appTest.axis(), x:g.player.x,
        goal:g.goals.find(z=>z.id==='gleiswechsel').done, jumps:events('jump').map(e=>e.power),
        changes:events('grindChange').length, manuals:events('manualStart').length,
        banks:events('bank').map(e=>e.ids)};
    }""")
    assert result["score"] == 4994 and result["goal"] and result["falls"] == result["axis"] == 0, result
    assert result["jumps"] == [1] and result["changes"] == 0 and result["manuals"] == 1, result
    assert result["banks"] == [["dosenflip", "50-50", "manual", "pfotenwechsel", "nosemanual"]], result
    page.close()
    return result


def check_character(page, click, cdp, character, index):
    click('[data-character="' + character + '"]')
    click("#startButton")
    go(page)
    assert page.evaluate("gameTest.character") == character
    if cdp:
        touch_jump(page, cdp)
        swipe(page, cdp, "#trickButton", 30, 0, cancel=True)
        assert page.evaluate("gameTest.player.trick===null")
        swipe(page, cdp, "#trickButton", *[(0,-26),(26,0),(0,26),(-26,0)][index])
    else:
        page.keyboard.down("d")
        page.keyboard.press("Space")
        key = ["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"][index]
        page.keyboard.down("Shift")
        page.keyboard.down(key)
        assert page.evaluate("appTest.axis()") == 1
        page.keyboard.press("x")
        page.keyboard.up(key)
        page.keyboard.up("Shift")
        page.keyboard.up("d")
    assert page.evaluate("""slot => {
      const starts=skateEvents.filter(e=>e.type==='trickStart');
      return starts.length===1 && starts[0].id===gameTest.getTrickOrder().flip[slot];
    }""", index), page.evaluate("skateEvents")
    click("#pauseButton")
    assert page.evaluate("appTest.state==='paused'")
    frozen = page.evaluate("[gameTest.time,gameTest.player.x,gameTest.combo.total]")
    page.wait_for_timeout(95)
    assert frozen == page.evaluate("[gameTest.time,gameTest.player.x,gameTest.combo.total]")
    click("#resumeButton")
    click("#pauseButton")
    click("#restartButton")
    assert page.evaluate("gameTest.phase==='countdown' && gameTest.score===0 && gameTest.player.x===430")
    go(page)
    if cdp:
        click("#jumpButton")
        click("#trickButton")
    else:
        page.keyboard.press("Space")
        page.keyboard.press("x")
    assert page.evaluate("skateEvents.some(e=>e.type==='trickStart' && e.id==='kickflip')")
    if index == 0:
        for button,key,kind,slot in [("#grabButton","z","grab",1),("#spinButton","v","spin",3),
                                     ("#dosenflipButton","b","dosenflip",None),("#sofakanteButton","n","sofakante",None)]:
            replay(page, [], 270)
            if cdp:
                click("#jumpButton")
                if slot is None:
                    click(button)
                else:
                    swipe(page, cdp, button, 24 if slot == 1 else -24, 0)
            else:
                page.keyboard.press("Space")
                page.keyboard.press(key if slot is None else "Shift+" + ("ArrowRight" if slot == 1 else "ArrowLeft") + "+" + key)
            assert page.evaluate("""([kind,slot])=>{
              const last=skateEvents.filter(e=>e.type==='trickStart').at(-1);
              return last.id===(slot===null?kind:gameTest.getTrickOrder()[kind][slot]);
            }""", [kind,slot]), kind
    click("#pauseButton")
    click("#pauseMenuButton")


def modes(browser, width, height):
    page = new_page(browser, width, height)
    cdp = page.context.new_cdp_session(page) if width < 1000 else None
    click = page.tap if cdp else page.click
    assert page.is_hidden("#legacyLabel")
    click("#helpButton")
    assert page.locator("#spotRoutes details").count() == 5
    for title, _ in OPTIONAL.values():
        assert title in page.inner_text("#spotRoutes")
    page.locator("#spotRoutes summary").first.tap() if cdp else page.locator("#spotRoutes summary").first.click()
    assert page.locator("#spotRoutes details").first.locator("p").is_visible()
    click("#helpDone")
    click("#soundButton")
    assert page.get_attribute("#soundButton", "aria-pressed") == "false"
    click("#soundButton")
    assert page.get_attribute("#soundButton", "aria-pressed") == "true"
    for index, name in enumerate(["ted","martin","diana","lara"]):
        check_character(page, click, cdp, name, index)
    click('[data-character="ted"]')
    for spot,x in [("burgerhof",430),("chefetage",1740),("ted-airlines",3260),("zuerich",5090),("bern",8090)]:
        click('[data-spot="' + spot + '"]')
        go(page)
        assert page.evaluate("appTest.mode === 'free' && gameTest.player.x") == x
        click("#saveCheckpointButton")
        if cdp:
            click("#jumpButton")
        else:
            page.keyboard.press("Space")
        assert page.evaluate("gameTest.player.state==='air'")
        click("#restoreCheckpointButton")
        assert page.evaluate("gameTest.player.state==='roll' && gameTest.player.x") == x
        if spot == 'bern':
            old_best = saved(page)["lineBest"]
            actions = [[0,">"],[80,"<"],[175,"j dosenflip"],[300,"l"],[360,"."],
                       [405,"pfotenwechsel"],[514,"j sofakante"]]
            score, falls = replay(page, actions, 1050)
            assert score > 0 and not falls and page.evaluate("gameTest.stats.bernRetour === 1")
            click("#restoreCheckpointButton")
            assert page.evaluate("!gameTest.stats.bernRetour && !gameTest.score && gameTest.goals.every(g=>!g.done)")
            assert saved(page)["lineBest"] == old_best
        if spot in OPTIONAL:
            title, route = OPTIONAL[spot]
            old_best = saved(page)["lineBest"]
            score, falls = replay(page, route, 960)
            assert score > 0 and not falls and saved(page)["lineBest"] == old_best
            assert page.evaluate("title => gameTest.goals.some(g=>g.optional && g.label===title && g.done)", title)
        click("#pauseButton")
        click("#pauseGoalsButton")
        assert page.evaluate("""appTest.state==='goals' && gameTest.goals.filter(g=>!g.optional).length===18 &&
            gameTest.goals.filter(g=>g.optional).map(g=>g.id).sort().join(',')==='letzter-zug,trockene-fuesse'""")
        optional = page.locator("#goalList .goal-row[data-optional]")
        assert optional.count() == 2
        if spot in OPTIONAL:
            assert page.locator("#goalList .goal-row.done[data-optional]").filter(has_text=title).count() == 1
        click("#goalsDone")
        click("#pauseMenuButton")
    click("#learnButton")
    assert page.is_visible("#tutorial")
    go(page)
    assert replay(page, LESSON, 1800) == [16043, 0]
    page.wait_for_selector("#lessonDone:visible")
    click("#lessonDone")
    assert page.evaluate("appTest.mode === 'session'")
    go(page)
    if cdp:
        finger = point(page, "#jumpButton", 4)
        dispatch(cdp, "Start", finger)
    else:
        page.keyboard.down("Space")
    assert page.evaluate("gameTest.player.jumpHeld")
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    assert page.evaluate("appTest.state==='paused' && !gameTest.player.jumpHeld && appTest.axis()===0")
    if cdp:
        dispatch(cdp, "Cancel")
    else:
        page.keyboard.up("Space")
    click("#resumeButton")
    if cdp:
        page.set_viewport_size(dict(width=height, height=width))
        page.wait_for_function("appTest.state==='paused'")
        click("#resumeButton")
    click("#pauseButton")
    click("#restartButton")
    go(page)
    assert replay(page, GOLD, 21600) == [15446, 0]
    page.wait_for_selector("#resultModal:visible")
    assert page.get_attribute("#resultBadge", "data-medal") == "gold"
    click("#resultMenuButton")
    page.reload()
    ready(page)
    assert saved(page)["lineBest"]["ted"] == 15446
    page.close()
    print(width, height, "OK: all four riders, five parks, school, session, gold, pause, reload", flush=True)


def saved(page):
    return page.evaluate("key => JSON.parse(localStorage.getItem(key))", KEY)


def storage(browser):
    page = new_page(browser)
    for version in (1,2,3):
        page.evaluate("""version => {
          localStorage.clear();
          localStorage.setItem('teds-pro-skater-v'+version,JSON.stringify({
            character:'diana', best:{diana:17276}, music:false, effects:false,
            lineBest:version===3?{ted:9456}:{},
            sound:false, keep:'legacy', bindings:{diana:{keys:{dosenflip:'H'}}}
          }));
        }""", version)
        page.reload()
        ready(page)
        assert saved(page)["best"]["diana"] == 17276 and saved(page)["keep"] == "legacy"
        assert saved(page)["lineBest"]["diana"] == 0
        assert saved(page)["lineBest"]["ted"] == (9456 if version == 3 else 0)
        assert page.is_visible("#legacyLabel") and page.inner_text("#selectedName") == "DIANA"
        assert page.evaluate("""() => {
          const label=document.getElementById('legacyLabel').getBoundingClientRect();
          const menu=document.querySelector('.menu-panel').getBoundingClientRect();
          return label.top>menu.top && label.bottom<menu.bottom &&
            getComputedStyle(document.querySelector('.deck.selected small')).color === 'rgb(23, 21, 27)';
        }""")
        assert page.get_attribute("#soundButton", "aria-pressed") == "false"
        assert not page.is_checked("#musicSetting") and not page.is_checked("#effectsSetting")
        assert saved(page)["bindings"]["diana"]["keys"]["dosenflip"] == "H"
    page.click("#openSetupButton")
    page.click('.setup-reorder button[data-index="0"][data-direction="1"]')
    page.click("#setupWG")
    page.locator("#setupList select").first.select_option("Q")
    page.locator(".wg-row").first.locator("button").last.click()
    page.click("#saveSetup")
    page.reload()
    ready(page)
    data = saved(page)
    assert data["trickOrders"]["diana"]["flip"][:2] == ["heelflip","kickflip"]
    assert data["trickOrders"]["ted"]["flip"][0] == "kickflip"
    assert data["bindings"]["diana"]["keys"]["dosenflip"] == "Q"
    assert data["bindings"]["diana"]["order"][0] == "sofakante"
    page.click("#startButton")
    go(page)
    page.keyboard.press("Space")
    page.keyboard.press("q")
    assert page.evaluate("skateEvents.some(e=>e.type==='trickStart' && e.id==='dosenflip')")
    page.click("#pauseButton")
    page.click("#restartButton")
    go(page)
    page.keyboard.press("Space")
    page.keyboard.press("x")
    assert page.evaluate("skateEvents.some(e=>e.type==='trickStart' && e.id==='heelflip')")
    replay(page, [], 21600)
    score = saved(page)["lineBest"]["diana"]
    assert score > 0
    page.reload()
    ready(page)
    assert saved(page)["best"] == {"diana": 17276}
    assert saved(page)["lineBest"]["diana"] == score and saved(page)["lineBest"]["ted"] == 9456
    assert page.evaluate("""score => document.querySelector('#menuBest').textContent===score.toLocaleString('de-CH')
        && document.querySelector('#legacyBest').textContent===(17276).toLocaleString('de-CH')""", score)
    page.evaluate("""key => {localStorage.clear(); localStorage.setItem(key,'{broken');}""", KEY)
    page.reload()
    ready(page)
    assert page.is_hidden("#legacyLabel") and saved(page)["character"] == "ted"
    page.close()
    page = new_page(browser, blocked=True)
    page.click("#soundButton")
    page.click("#startButton")
    go(page)
    assert replay(page, GOLD, 21600) == [15446, 0]
    page.wait_for_selector("#resultModal:visible")
    page.close()
    print("Storage OK: v1/v2/v3, old and new records, mappings, invalid and denied", flush=True)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8104), Site) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(channel="chrome", headless=True)
                try:
                    print("Headless Chrome", browser.version, flush=True)
                    reference = None
                    for w,h in [(1366,768),(390,844),(844,390)]:
                        modes(browser,w,h)
                        for hz in (30, 60, 120):
                            result = charged_line(browser, w, h, hz)
                            if reference is None:
                                reference = result
                            assert reference == result, (w, h, hz, result)
                        print(w, h, "Charged Ollie + LINE OK at simulated 30/60/120 Hz", result, flush=True)
                    storage(browser)
                    assert not ERRORS, ERRORS
                    print("No browser or resource errors")
                finally:
                    browser.close()
        finally:
            server.shutdown()
            thread.join()
