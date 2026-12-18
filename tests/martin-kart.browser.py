"""Run with python tests/martin-kart.browser.py and Playwright plus Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "martin-kart.html").as_uri()
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True,
        args=["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1080, "height": 720}, reduced_motion="reduce")
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script("""if(!localStorage.getItem("seeded")){
      localStorage.setItem("seeded","1");
      localStorage.setItem('martin-kart-v1',JSON.stringify({
       character:'ted',trackId:'chefetage',custom:123,autoGas:false,
       bests:{'burgerhof:ted:route4:trial':{time:81},'chefetage:ted:route4':{time:42},'chefetage:ted:route3':{time:64}}
      }));
      localStorage.setItem('martin-kart-v1:ghost:burgerhof:ted:route4:trial',
        JSON.stringify({time:81,run:[1,2,3,4,5,6,7,8]}));
    }""")

    def load():
        page.goto(url)
        page.wait_for_function("window.__KART_APP__?.ready||document.querySelector('#app').dataset.screen==='error'")
        assert page.evaluate("__KART_APP__.ready"), errors

    def click(selector):
        page.evaluate("s=>document.querySelector(s).click()", selector)

    def frame():
        page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
        assert not errors, errors

    load()
    page.locator("#cupMode").click()
    assert page.locator("#menuBest").inner_text() == "0:42.00"
    # Real WebGL builds, audio arrangements, cup rotation and score accumulation.
    # Only finish order/times are injected. The Node tests drive full laps separately.
    for cup in page.evaluate("KART_CUPS"):
        click("#" + cup["id"] + "Cup")
        order = cup["tracks"][1:] + cup["tracks"][:1]
        click('[data-track="' + order[0] + '"]')
        for i, track in enumerate(order):
            click("#againButton" if i else "#startButton")
            frame()
            assert page.evaluate("__KART_APP__.game.track.id") == track
            assert page.evaluate("__KART_APP__.audio.trackId") == track
            assert page.evaluate("__KART_APP__.renderer.metrics.drawCalls") > 30
            page.evaluate("""()=>{
              const a=__KART_APP__,g=a.game;
              g.phase='racing';g.time=120;
              g._finishRacer(g.player);g._endRace();
            }""")
            frame()
            click("#skipScene")
            assert page.evaluate("__KART_APP__.screen") == "result", errors
            assert page.evaluate("__KART_APP__.cup.results.length") == i + 1
            assert page.locator("#cupTable .points").first.locator("strong").inner_text() == f"{(i+1)*5} P."
            assert page.locator("#photo").is_visible()
        click("#resultMenuButton")
        print(cup["name"], "passed", flush=True)
    load()
    assert page.evaluate("Object.keys(__KART_APP__.prefs.awards).length") == 4
    assert page.evaluate("__KART_APP__.prefs.custom") == 123
    assert page.evaluate("__KART_APP__.prefs.bests['chefetage:ted:route4'].time") == 42
    assert page.evaluate("__KART_APP__.prefs.bests['chefetage:ted:route3'].time") == 64
    click("#challengeMode")
    click("#startButton")
    frame()
    assert page.evaluate("__KART_APP__.game.cc===150 && __KART_APP__.game.mirror && !__KART_APP__.game.boxes.length")
    assert page.locator("#raceCanvas").evaluate("c=>c.style.transform") == "scaleX(-1)"
    page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    click("#trialMode")
    click("#burgerCup")
    click("[data-track=burgerhof]")
    click("#startButton")
    assert page.evaluate("__KART_APP__.game.ghost?.length") == 8
    assert page.locator("#mapCaption").inner_text() == "FRÜHERER GEIST"
    # Complete a real three-lap trial using the same controller as the CPUs.
    result = page.evaluate("""()=>{
      const g=__KART_APP__.game;
      while(g.phase!=='finished')g.update(1/30,g.getAIInput());
      return [g.result.finished,g.result.lapTimes.length,g.run.length]
    }""")
    assert result[0] and result[1] == 3 and result[2] > 2000, result
    frame()
    click("#skipScene")
    load()
    click("#trialMode")
    click("#startButton")
    assert page.evaluate("__KART_APP__.game.ghost.length") == result[2]
    assert page.evaluate("__KART_APP__.prefs.bests['burgerhof:ted:route4:trial'].time") == 81
    assert page.evaluate("JSON.parse(localStorage.getItem('martin-kart-v1:ghost:burgerhof:ted:route4:trial')).run.length") == 8
    assert page.locator("#mapCaption").inner_text() == "GEIST AKTIV"
    page.evaluate("""()=>{let g=__KART_APP__.game;g.phase='racing';g.update(.1,{throttle:1})}""")
    frame()
    assert page.evaluate("__KART_APP__.renderer.ghostKart.visible")
    page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    click("#battleMode")
    click("#two")
    for arena in ["napf", "orbit"]:
        click("[data-arena=" + arena + "]")
        click("#startButton")
        frame()
        assert page.evaluate("__KART_APP__.game.track.id") == arena
        page.keyboard.down("a")
        page.keyboard.down("ArrowRight")
        controls = page.evaluate("__KART_APP__.input")
        assert controls["steer"] == 1 and controls["second"]["steer"] == -1
        page.keyboard.up("a")
        page.keyboard.up("ArrowRight")
        page.evaluate("""()=>{const g=__KART_APP__.game;g.phase='racing';g.second.item='fish';}""")
        page.keyboard.press("Enter")
        assert page.evaluate("__KART_APP__.game.second.fish") == 2
        page.keyboard.press("Escape")
        assert page.evaluate("__KART_APP__.screen") == "paused"
        click("#resumeButton")
        page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    # Two real WebGL viewports at the same transverse gate, five metres apart in height.
    click("#singleMode")
    click("#radauCup")
    click("[data-track=mine]")
    click("#two")
    click("#startButton")
    click("#skipScene")
    heights = page.evaluate("""()=>{
      const g=__KART_APP__.game,c=g.track.shortcut;
      g.phase='racing';g.pause(true);
      for(const [r,p] of [[g.player,c.sample(c.centre)],[g.second,g.track.sample(c.centre)]]){
        Object.assign(r,p);r._moveYaw=r.yaw;
        g._syncSurface(r);
      }
      return [g.second.y-g.player.y,g.player.sectionName,g.second.sectionName];
    }""")
    assert heights[0]==5 and heights[1]=='Goldader' and heights[2]!='Goldader',heights
    page.wait_for_function("document.querySelector('#splitHUD div').innerText.includes('Goldader')")
    frame()
    assert 'Goldader' not in page.locator('#splitHUD div').nth(1).inner_text()
    assert page.evaluate("__KART_APP__.renderer.metrics.drawCalls") > 30
    page.evaluate("__KART_APP__.menu()")
    click("#toTitle")
    for width,height in [(390,844),(360,760),(844,390),(1366,768)]:
        page.set_viewport_size({"width":width,"height":height})
        frame()
        assert page.locator("#menu").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        click("#singleMode")
        click("#minzeCup")
        assert page.locator(".track-card:visible").count() == 5
        assert page.locator("#menu").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        click("#toTitle")
    assert not errors, errors
    print("Trial, old/new ghosts, saves, challenges, split-screen and responsive menu passed.", flush=True)
    # Inspect the live race and reduced-motion renderers using the same prepared state.
    click("#singleMode")
    click("#burgerCup")
    click("[data-track=burgerhof]")
    click("#startButton")
    animated = page.evaluate("""()=>{
      const a=__KART_APP__,g=a.game,v=a.renderer,t=g.track,z=t.encounter;
      g.phase='racing';g.sectorLap=3;g.time=92;
      g.traffic=t.obstacles.map(h=>kartObstacle(t,h,g.time,3));
      for(const r of g.racers){
        const s=z.start+12+r.index*8,p=t.sample(s,t.sectorAt(s,3,g.time).lane);
        Object.assign(r,{s,yaw:p.yaw,_moveYaw:p.yaw,x:p.x,y:p.y,z:p.z,offset:p.offset,
          lap:3,speed:37,boostTime:1,perfectExit:.8,driftCombo:2,boostStrength:1,boostTier:3});
        g._syncSurface(r);
        for(const type of ['overtake','nearMiss','itemReady'])v.event({type,racerId:r.id});
      }
      for(let i=0;i<3;i++)v.render(g,.05);
      const ok=v.airLines.visible&&v.raceLines.length===3&&v.raceLines.every(o=>o.pos.array.every(Number.isFinite))&&
        [...v.models.values()].every(m=>m.kit.springs.length===4&&m.kit.outlets.length&&m.fx.near>0&&m.fx.pass>0&&m.fx.pickup>0);
      let finite=true;v.kartGroup.traverse(o=>{finite&&=o.matrixWorld.elements.every(Number.isFinite)});
      g.pause(true);v.render(g,0,{reducedMotion:true});
      return ok&&finite&&!v.airLines.visible;
    }""")
    assert animated, errors
    page.wait_for_function("document.querySelector('#roadInfo').dataset.cue==='line'")
    assert "SENFDUELL" in page.locator("#sectionLabel").inner_text().upper()
    assert page.locator("#driftText").inner_text()=="PERFEKT!"
    assert not errors, errors
    page.evaluate("__KART_APP__.menu()")
    print("Chassis, motion cues, lap event and reduced motion passed.",flush=True)
    # Touch targets in a separate profile and graceful recovery from malformed storage.
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, reduced_motion="reduce")
    mobile.on("pageerror", lambda error: errors.append(str(error)))
    mobile.add_init_script("localStorage.setItem('martin-kart-v1','{broken')")
    mobile.goto(url)
    mobile.wait_for_function("window.__KART_APP__?.ready")
    assert mobile.evaluate("__KART_APP__.prefs.autoGas")
    mobile.locator("#singleMode").tap()
    mobile.locator("#mirror").tap()
    mobile.locator("#startButton").tap()
    mobile.wait_for_function("__KART_APP__.screen==='playing'")
    assert mobile.locator("#touchControls").is_visible()
    left=mobile.locator("#leftButton")
    left.dispatch_event("pointerdown", {"pointerId": 3, "pointerType": "touch"})
    assert mobile.evaluate("__KART_APP__.input.steer") == -1
    left.dispatch_event("pointerup", {"pointerId": 3, "pointerType": "touch"})
    assert mobile.evaluate("__KART_APP__.input.steer") == 0
    mobile.locator("#pauseButton").tap()
    mobile.locator("#resumeButton").tap()
    assert mobile.evaluate("__KART_APP__.screen") == "playing"
    assert not errors, errors
    print("Touch input and malformed save recovery passed.")
    browser.close()
