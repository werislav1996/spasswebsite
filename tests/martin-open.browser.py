"""Desktop and touch flow, real application scripts. Use an isolated Chrome profile."""
from pathlib import Path
from tempfile import mkdtemp
from playwright.sync_api import sync_playwright

out = Path(mkdtemp(prefix="mc-open-"))
url = (Path(__file__).resolve().parents[1] / "martin-city.html").as_uri()
errors = []
print(out, flush=True)
with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    for width, height in [(1280, 720), (390, 844), (844, 390)]:
        touch = width < 1000
        p = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
        p.set_default_timeout(5000)
        p.on("pageerror", lambda e: (print(e.stack,flush=True), errors.append(e.stack)))
        p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        p.add_init_script("""const nativeRAF=requestAnimationFrame.bind(window);
            requestAnimationFrame=cb=>{if(cb.name==='frame'){window.frameTick=cb;return 1}return nativeRAF(cb)};
            window.step=(n=1)=>{for(let i=0;i<n;i++)frameTick(window.t=(window.t||performance.now())+1000/60)};
        """)
        p.goto(url)
        p.wait_for_function("!!(window.martinCity && window.frameTick)")
        def tap(selector):
            el = p.locator(selector)
            if touch:
                el.tap()
            else:
                el.click()
        def shot(name):
            p.screenshot(path=out / f"{name}-{width}.png")
        def init():
            p.evaluate("""()=>{window.G=martinCity.game;window.V=martinCity.view;window.S=G.s;
               window.go=q=>{if(typeof q==='string')q=MC.loc(q);
                 for(const v of [S.player,G.currentCar(),S.camera])if(v)Object.assign(v,{x:q.x,y:q.y,speed:0});
                 step(3)};
               step(2)}""")
        def press(k):
            if touch:
                tap({"f":"#context", "e":"#action", "t":"#phoneKey", "p":"#pauseKey", "m":"#mapKey"}[k])
            else:
                p.keyboard.press(k)
            p.evaluate("step(3)")
        shot("title")
        for key in ["missions","stats","credits","settings","guide"]:
            tap("#"+key)
            assert p.locator("#veil").is_visible()
            assert p.locator("#title").inner_text()
            if key=="settings":
                old = p.evaluate("MC.Kit.prefs.shake")
                tap("#choices button:nth-child(2)")
                assert p.evaluate("MC.Kit.prefs.shake") != old
            tap("#choices button:last-child")
            assert p.locator("#menu").is_visible()
        tap("#new")
        init()
        press("e")
        assert p.evaluate("S.player.inCar==='park-0' && S.wanted===0 && S.mission.phase==='pickup'")
        press("t")
        shot("phone")
        tap("#choices button:first-child")
        tap("#choices button:first-child")
        p.evaluate("step(5)")
        assert p.evaluate("S.call.id===0")
        press("e")
        p.evaluate("go('market')")
        assert p.locator("#context").is_visible()
        for j in range(3):
            p.evaluate("S.time=S.call.at+.2;step(1)")
            press("f")
        assert p.evaluate("S.call.part===3")
        p.evaluate("go('dock')")
        assert p.evaluate("!S.call && S.cash>=620 && S.mission.phase==='pickup'")
        press("p")
        tap("#choices button:last-child")
        tap("#continue")
        init()
        assert p.evaluate("S.assets.cityLife.runs[0]===1 && S.cash>=620")
        for key in ["market", "noodle", "garage"]:
            p.evaluate("go('"+key+"')")
            press("f")
            assert p.locator("#hud").evaluate("el=>el.classList.contains('inside')")
            shot(key)
            press("f")
            assert p.locator("#panel").get_attribute("data-dialog")=="store"
            tap("#choices button:last-child")
        press("m")
        assert p.locator("#plan").is_visible()
        shot("map")
        tap("#choices button:first-child")
        if not touch:
            # Draw all new objective types and the different city areas with the actual renderer.
            p.evaluate("""()=>{
              for(const id of [0,1,2,3,4,5,6,7,8,9]){
                G.start(true);S=G.s;MC.Calls.start(G,id);go(G.target());
                if(id===3){const c=S.cars.find(c=>c.id==='park-0');go(c);G.enterCar(c);go(G.target());MC.Calls.act(G)}
                if(id===4)MC.Calls.act(G);
                step(3);V.map(document.querySelector('#mini'),G)
              }
              G.start();S=G.s;S.branch='garage';
              for(let i=0;i<9;i++){MC.Extra.chapter(G,i);S.scene=null;go(G.target());step(2)}
              G.start(true);S=G.s;S.weather=5;
            }""")
            for index in [0,1,2,3,4,5,6,7,8]:
                p.evaluate("go(MC.Life.places["+str(index)+"])")
                if index in [1,7,8]:
                    shot("zone"+str(index))
            p.evaluate("go({x:1200,y:1120});step(12)")
            samples = p.evaluate("""()=>{
              const times=[];for(let i=0;i<100;i++){
                const t=performance.now();G.update(1/60,{});V.draw(G,1/60);
                if(i%6===0)V.map(document.querySelector('#mini'),G);
                times.push(performance.now()-t)
              }
              times.sort((a,b)=>a-b);return [S.cars.length,S.pedestrians.length,times[50],times[95]]
            }""")
            print("cars, pedestrians, JS ms (p50, p95)",samples)
        p.evaluate('''() => {
          G.start(false); S=G.s; S.branch='pier'; MC.Extra.chapter(G,4,2);
          S.scene=null; S.passenger='gast'; S.time=S.episode.deadline+1; step(4);
        }''')
        press('f')
        assert 'Mia' in p.locator('#veil').inner_text()
        tap('#choices button:first-child')
        p.evaluate('step(3)')
        assert p.evaluate("S.goal.id==='dock' && S.episode.connection==='bus' && G.restore() && G.s.goal.id==='dock'")
        assert not errors, errors
        print("OK", width, height, flush=True)
        p.close()
    browser.close()

