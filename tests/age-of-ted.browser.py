"""Run with Python Playwright and local Chrome. Uses an isolated browser profile."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
errors = []


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except ConnectionError:
            pass


def watch(page):
    page.set_default_timeout(8000)
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)


def ready(page):
    page.wait_for_function("window.ageOfTed?.start && !document.querySelector('#btn-start').disabled")
    page.evaluate("window.a=ageOfTed")


def platform(page, slot=0):
    return page.evaluate("""i => {
      const pos=a.renderer._towerGeometry(i),rect=a.renderer.canvas.getBoundingClientRect();
      return [rect.left+pos.sx,rect.top+pos.sy-7*pos.scale];
    }""",slot)


def desktop(page, base):
    watch(page)
    page.goto(base + '#spiele')
    link = page.locator('[data-game="age-of-ted"] a.project').first
    assert link.get_attribute("href") == "age-of-ted.html"
    page.evaluate("""() => {
      localStorage.setItem('ageOfTed.best.v1',JSON.stringify({time:42,seed:5,kills:9,era:2}));
      localStorage.setItem('ageOfTed.sound.v1',JSON.stringify({music:.22,sfx:.31,mode:'original',muted:true}));
    }""")
    link.click()
    ready(page)
    ev = page.evaluate
    assert ev("a.best.time===42 && a.audio.muted && a.audio.musicMode==='original' && a.volumes.music===.22")
    page.click("#btn-research")
    for i in range(7):
        page.locator("#atlas-tabs button").nth(i).click()
        assert ev(f"document.querySelector('#atlas-detail').innerText.includes(AT.ERAS[{i}].specialName)")
    page.keyboard.press("Escape")
    page.click("#btn-lexicon")
    for i in range(7):
        page.locator("#atlas-tabs button").nth(i).click()
        assert page.locator(".unit-entry").count() == 7
        assert ev(f"AT.ERAS[{i}].unitNames.every(name=>document.querySelector('#atlas-detail').innerText.includes(name))")
    page.click("#atlas-close")
    page.select_option("#difficulty", "hard")
    page.click("#btn-campaign")
    assert page.locator("#atlas-tabs button").count() == 14
    page.locator("#atlas-tabs button").nth(4).click()
    page.click("#atlas-start")
    assert ev("a.engine.difficulty==='hard' && a.engine.sides[0].era===2 && a.engine.mode==='campaign'")
    ev("a.engine.sides[0].xp=300")
    page.click("#btn-evolve")
    page.wait_for_selector("#results", state="visible")
    assert ev("a.result.victory && a.best.time===42")
    page.click("#chronicle summary")
    assert page.locator("#ledger tbody tr").count() >= 4
    page.click("#btn-next")
    assert ev("a.engine.mission.goal==='capture' && a.engine.time<2")
    page.click("#btn-pause")
    page.click("#btn-restart")
    assert ev("a.engine.mission.goal==='capture' && a.engine.time<2")
    page.reload()
    ready(page)
    assert ev("a.progress.campaign.join()==='4' && a.best.seed===5 && document.querySelector('#difficulty').value==='hard'")
    page.click("#btn-challenge")
    page.click("#atlas-start")
    assert page.locator("#btn-defense").is_disabled() and page.locator("#btn-slot").is_disabled()
    assert "Keine Türme" in page.inner_text("#order-note")
    page.keyboard.press("d")
    page.mouse.click(*platform(page))
    assert ev("a.order.page==='home' && a.engine.sides[0].stats.turrets===0")
    page.click("#btn-pause")
    page.click("#btn-menu")
    page.click("#btn-survival")
    page.click("#atlas-start")
    page.wait_for_function("a.engine.wave===1")
    ev("a.engine.step(35);a.engine._damageBase(0,1e6,1)")
    page.wait_for_selector("#results", state="visible")
    assert ev("a.progress.survival>=2 && a.best.time===42")
    page.click("#btn-results-menu")
    page.click("#btn-start")
    page.click("#btn-pause")
    page.click("#music-mode-own")
    page.click("#btn-pause-mute")
    page.click("#btn-resume")
    ev("a.engine.sides[0].gold=8000")
    # A free platform followed by one crew button is one purchase.
    page.mouse.click(*platform(page))
    assert ev("a.order.slot===0 && !a.overlay && !a.engine.sides[0].turrets[0]")
    page.click("#btn-tower-kind-1")
    assert ev("a.engine.sides[0].stats.goldSpent===145 && a.order.page==='home'")
    page.click("#btn-defense")
    assert "145 G" in page.inner_text("#btn-tower-kind-1")
    page.click("#target-0")
    assert "78 G" in page.inner_text("#btn-strengthen")
    page.click("#btn-change")
    page.click("#btn-tower-kind-2")
    assert "118 G" in page.inner_text("#confirm-swap") and "72 G" in page.inner_text(".trade-detail")
    page.click("#cmd-back")
    assert ev("a.engine.sides[0].stats.goldSpent===145 && a.engine.sides[0].turrets[0].kind===1")
    for level in (2,3):
        page.click("#btn-strengthen")
        assert ev(f"a.engine.sides[0].turrets[0].level==={level}")
        page.mouse.click(*platform(page))
    assert page.locator("#btn-strengthen").is_disabled()
    page.click("#btn-change")
    page.click("#btn-tower-kind-2")
    page.click("#confirm-swap")
    assert ev("a.engine.sides[0].turrets[0].kind===2 && a.engine.sides[0].turrets[0].level===1")
    page.click("#btn-sale")
    page.click("#target-0")
    assert "95 G" in page.inner_text("#confirm-sale")
    page.click("#confirm-sale")
    assert ev("!a.engine.sides[0].turrets[0] && a.engine.sides[0].turretSlots===1")
    for i in range(1,4):
        page.click("#btn-slot")
        assert ev(f"a.order.slot==={i} && !a.engine.sides[0].turrets[{i}]")
        page.click("#btn-tower-kind-0")
        assert ev(f"a.engine.sides[0].turrets[{i}].level===1")
    assert page.locator("#btn-slot").is_disabled()
    page.click("#view-front")
    assert page.locator("#order-options .key-label").all_text_contents()==[
        "Trupps","Forschung","Türme","Verkauf","+ Platz","Epoche"]
    page.click("#btn-field-research")
    assert page.locator('[id^="btn-upgrade-"]').count()==7 and not page.locator("#btn-workshop").count()
    assert ev("a.order.page==='training' && !a.overlay")
    page.click("#invest-logistics")
    page.click("#invest-studies")
    page.click("#btn-upgrade-6")
    assert ev("a.engine.sides[0].upgrades[6]===1 && a.engine.sides[0].studies===1 && a.engine.sides[0].logistics===1")
    assert ev("a.renderer.getCamera().mode==='front'")
    page.keyboard.press("Escape")
    assert ev("a.order.page==='home' && !a.paused")
    page.keyboard.press("7")
    assert ev("a.engine.sides[0].queue[0].kind===6")
    page.click("#btn-pause")
    t = ev("a.engine.time")
    page.wait_for_timeout(150)
    assert ev("a.engine.time") == t
    page.click("#btn-resume")
    assert ev("a.audio.musicMode==='own' && !a.audio.muted")
    # Sample the actual figure renderer at a fixed clock. Detect missing or frozen poses.
    identical = ev("""() => {
      const r=Object.create(a.renderer),c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      r.clock=1;r.reduced=false;r.hits=new Map();r.reaction=null;
      c.canvas.width=260;c.canvas.height=220;
      const frozen=[];
      for(const side of [0,1])for(let era=0;era<7;era++)for(let kind=0;kind<7;kind++){
        const frame=(anim,attackAge)=>{
          c.clearRect(0,0,260,220);c.save();c.translate(130,200);c.scale(side?-1:1,1);
          r._figure(c,{id:70+kind,kind,side,era,anim,attackAge,hp:1,maxHp:1},{time:1,hideBar:true});
          c.restore();
          return new Uint32Array(c.getImageData(0,0,260,220).data.buffer);
        };
        const idle=frame('idle',5),walk=frame('walk',5),attack=frame('attack',0),recover=frame('attack',.19);
        for(const [label,f,g] of [['walk',idle,walk],['attack',idle,attack],['recover',attack,recover]]){
          if(!f.some((v,i)=>v!==g[i]))frozen.push([side,era,kind,label]);
        }
      }
      return frozen;
    }""")
    assert not identical, identical
    # Paint full armies on the real Canvas, including both teams and live tower shots.
    assert ev("""() => {
      const r=a.renderer;
      for(let era=0;era<7;era++){
        const e=new AT.Engine(14);e.start();e._nextAI=Infinity;
        for(const [side,s] of e.sides.entries()){
          s.era=era;s.gold=10000;s.xp=1000;
          for(let i=0;i<AT.BALANCE.maxUnits;i++){
            const x=220+i*42;
            e._spawn({id:e._id++,kind:i%7,era,level:1,x:side?1600-x:x},side);
          }
          for(let k=0;k<3;k++){if(k)e.buyTurretSlot(k,side);e.buyTurret(k,side,k);}
          e.special(side);
        }
        r.reset();r.setView('overview',e);a.audio.setEra(era);
        for(let i=0;i<6;i++){
          e.step(.24);
          for(const evt of e.takeEvents()){r.onEvent(evt);a.audio.event(evt);}
          r.draw(e,{mode:'play',dt:.08});
        }
        for(const u of e.units){
          r.onEvent({...u,type:'hit',amount:5});
          u.anim='attack';u.attackAge=.21;
        }
        r.draw(e,{mode:'play',dt:.06});
        for(const u of e.units)r.onEvent({...u,type:'death'});
        for(const dt of [.05,.1,.1])r.draw(e,{mode:'play',dt});
        if(!r.effects.some(f=>f.type==='death'))return false;
      }
      return true;
    }""")
    page.close()


def order_safety(page, base):
    watch(page)
    page.goto(base + "age-of-ted.html")
    ready(page)
    page.tap("#btn-start")
    ev = page.evaluate
    ev("a.engine._nextAI=Infinity; a.engine.sides[0].gold=105; a.engine.sides[0].xp=750")
    # Insufficient funds, time passing and a change of menu may never auto-order.
    page.keyboard.press("d")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    assert ev("a.order.kind===1 && !a.overlay && a.renderer.placement.range===370")
    assert "fehlen" in page.inner_text("#order-note")
    page.keyboard.press("Enter")
    assert ev("!a.engine.sides[0].turrets[0]")
    page.mouse.move(*platform(page))
    page.mouse.down()
    ev("a.engine.sides[0].gold=3000")
    page.wait_for_function("!document.getElementById('order-note').textContent.includes('fehlen')")
    page.mouse.up()
    assert ev("!a.engine.sides[0].turrets[0]")
    page.mouse.down()
    ev("window.dispatchEvent(new Event('blur'))")
    page.mouse.up()
    assert ev("!a.engine.sides[0].turrets[0] && !a.pointers.size")
    page.keyboard.press("1")
    assert ev("a.order.kind===1 && a.engine.sides[0].stats.orders===1 && !a.engine.sides[0].turrets[0]")
    page.keyboard.press("Escape")
    assert ev("a.order.page==='towers' && a.order.kind===null")
    page.keyboard.press("Escape")
    assert ev("a.order.page==='home' && !a.paused")
    page.tap("#btn-defense")
    # A real touch sequence should inspect the price and leave no pending order.
    cdp = page.context.new_cdp_session(page)
    def touch(event, *points):
        cdp.send("Input.dispatchTouchEvent", {"type":event, "touchPoints":[
            {"x":x,"y":y,"id":i} for i,(x,y) in enumerate(points)]})
    box = page.locator("#btn-tower-kind-1").bounding_box()
    touch("touchStart", (box["x"]+box["width"]/2,box["y"]+box["height"]/2))
    page.wait_for_timeout(580)
    assert page.locator("#order-tip").is_visible()
    touch("touchEnd")
    assert ev("a.order.kind===null && !a.engine.sides[0].turrets[0]")
    page.tap("#btn-tower-kind-1")
    assert not page.locator("#order-tip").is_visible()
    x,y = platform(page)
    touch("touchStart",(x,y))
    touch("touchMove",(x+60,y))
    touch("touchEnd")
    touch("touchStart",(x,y),(x+90,y))
    touch("touchMove",(x,y),(x+120,y))
    touch("touchEnd")
    touch("touchStart",(x,y))
    touch("touchCancel")
    assert ev("a.order.kind===1 && !a.engine.sides[0].turrets[0]")
    page.tap("#btn-pause")
    page.tap("#btn-resume")
    assert ev("a.order.page==='home' && !a.renderer.placement")
    page.tap("#view-player")
    page.tap("#btn-defense")
    page.tap("#btn-tower-kind-1")
    page.touchscreen.tap(*platform(page))
    page.touchscreen.tap(*platform(page))
    assert ev("a.engine.sides[0].stats.turrets===1 && a.engine.sides[0].turrets[0].level===1")
    page.keyboard.press("d")
    page.tap("#btn-tower-kind-2")
    page.keyboard.press("e")
    assert ev("a.order.page==='home' && a.engine.sides[0].era===1 && a.engine.sides[0].turrets[0].era===0")
    page.touchscreen.tap(*platform(page))
    page.tap("#btn-strengthen")
    assert ev("a.order.page==='upgrade' && a.engine.sides[0].stats.turrets===1")
    page.tap("#confirm-swap")
    assert ev("a.engine.sides[0].turrets[0].era===1 && a.engine.sides[0].turrets[0].level===1")
    page.tap("#btn-sale")
    page.tap("#target-0")
    ev("a.engine._damageBase(0,1e6,1)")
    page.wait_for_selector("#results", state="visible")
    assert ev("a.order.page==='home' && a.engine.sides[0].turrets[0].level===1")
    # A late budget mission needs room for all four places, the goal and the rush order.
    page.set_viewport_size({"width":568,"height":320})
    ev("""() => {
      a.start(11,{mode:'campaign',index:12});
      for(let i=1;i<4;i++)a.engine.buyTurretSlot(i);
      a.recruit(5);
    }""")
    page.tap("#btn-defense")
    page.tap("#btn-tower-kind-1")
    assert ev("""() => {
      const rect=id=>document.getElementById(id).getBoundingClientRect();
      const special=rect('btn-special'),goal=rect('objective'),queue=rect('btn-express');
      return a.engine.mission.budget && a.engine.sides[0].era===6 &&
        queue.height>=44 && queue.bottom<=goal.top && goal.bottom<=special.top &&
        special.right<=rect('order-options').left && document.querySelectorAll('.target').length===4;
    }""")
    page.tap("#target-3")
    assert ev("a.engine.sides[0].turrets[3].kind===1")
    page.tap("#btn-field-research")
    assert page.locator("#invest-logistics").is_disabled() and page.locator("#invest-studies").is_disabled()
    assert page.locator("#btn-upgrade-0").is_enabled()
    page.tap("#btn-upgrade-0")
    assert ev("a.engine.sides[0].upgrades[0]===1 && a.order.page==='training'")
    ev("a.start(12,{mode:'challenge',index:1});a.engine.sides[0].xp=1000")
    assert page.locator("#btn-evolve").is_disabled()
    page.keyboard.press("e")
    assert ev("a.engine.sides[0].era===4")
    page.close()


def research(page, base):
    watch(page)
    page.goto(base + "age-of-ted.html")
    ready(page)
    page.tap("#btn-start")
    ev = page.evaluate
    ev("a.engine._nextAI=Infinity;a.engine.sides[0].gold=0")
    page.tap("#btn-field-research")
    options = page.locator('[id^="btn-upgrade-"], #invest-logistics, #invest-studies')
    assert options.count()==9 and all(button.is_disabled() for button in options.all())
    ev("a.engine.sides[0].gold=10000")
    page.wait_for_function("document.getElementById('btn-upgrade-0').getAttribute('aria-disabled')==='false'")
    page.keyboard.press("Escape")
    page.focus("#btn-field-research")
    page.keyboard.press("Enter")
    assert ev("document.activeElement.id==='btn-upgrade-0'")
    page.keyboard.press("Escape")
    assert ev("document.activeElement.id==='btn-field-research'")
    # A double tap on the old menu position must not train the portrait now under it.
    box = page.locator("#btn-field-research").bounding_box()
    for _ in range(2):
        page.touchscreen.tap(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    assert ev("a.order.page==='training' && a.engine.sides[0].stats.goldSpent===0")
    cdp = page.context.new_cdp_session(page)
    box = page.locator("#invest-logistics").bounding_box()
    cdp.send("Input.dispatchTouchEvent", {"type":"touchStart", "touchPoints":[
        {"x":box["x"]+box["width"]/2,"y":box["y"]+box["height"]/2}]})
    page.wait_for_timeout(580)
    assert page.locator("#order-tip").is_visible()
    cdp.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
    assert ev("a.engine.sides[0].stats.goldSpent===0")
    page.tap("#btn-pause")
    page.tap("#btn-resume")
    assert ev("a.order.page==='home' && !a.paused && a.engine.sides[0].stats.goldSpent===0")
    page.tap("#btn-field-research")
    for i in [*range(7),"logistics","studies"]:
        if isinstance(i,int):
            button = page.locator(f"#btn-upgrade-{i}")
            info = f"a.engine.upgradeInfo({i})"
        else:
            button = page.locator(f"#invest-{i}")
            info = f"a.engine.investmentInfo('{i}')"
        for level in (1,2):
            expected = ev(f"a.engine.sides[0].stats.goldSpent+{info}.cost")
            button.tap()
            assert ev(f"{info}.level==={level} && a.engine.sides[0].stats.goldSpent==={expected} && a.order.page==='training'"), (i,level)
        assert button.is_disabled()
    page.tap("#cmd-back")
    page.tap("#btn-troops")
    page.tap("#btn-unit-0")
    assert ev("a.engine.sides[0].queue[0].level===2")
    page.close()


def workshop(page, base):
    watch(page)
    page.goto(base + "age-of-ted.html")
    ready(page)
    page.tap("#btn-campaign")
    page.locator("#atlas-tabs button").nth(8).tap()
    assert "beide Stopps" in page.inner_text("#atlas-detail")
    page.tap("#atlas-start")
    ev = page.evaluate
    # Accelerate simulation only. All troops, upgrades and specials are legal player orders.
    ev("""() => {
      let n=0;
      window.drive=() => {
        const e=a.engine;
        for(let i=0;i<110 && e.phase==='playing' && !e.escortInfo()?.available;i++){
          e.evolve();
          if(e.units.filter(u=>u.side).length>=3 && (e.sides[0].era===6||e.time<35))e.special();
          while(e.recruit([5,6,1,2][n%4]))n++;
          e.step(1);
        }
        return [e.routeIndex,e.ward.x,e.winner];
      };
    }""")
    assert ev("drive()")==[0,620,None]
    page.wait_for_selector("#escort-go")
    assert "Rad flicken" in page.inner_text("#escort-go")
    page.tap("#btn-pause")
    page.keyboard.press("f")
    assert ev("a.engine.routeIndex===0 && a.paused")
    page.tap("#btn-resume")
    page.keyboard.press("f")
    assert ev("drive()")==[1,865,None]
    page.wait_for_selector("#escort-go")
    assert "Feder spannen" in page.inner_text("#escort-go")
    for w,h in [(1366,768),(320,640),(390,844),(568,320),(844,390)]:
        page.set_viewport_size({"width":w,"height":h})
        assert ev("""() => {
          const b=document.getElementById('escort-go'),r=b.getBoundingClientRect();
          return r.height>=44 && r.width>=44 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
            b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }"""), (w,h)
    page.tap("#escort-go")
    assert ev("drive()")==[2,1150,0]
    page.wait_for_selector("#results", state="visible")
    page.reload()
    ready(page)
    assert ev("a.progress.campaign.join()==='8'")
    page.close()


def mobile(page, base):
    watch(page)
    page.goto(base + "age-of-ted.html")
    ready(page)
    page.tap("#btn-start")
    page.evaluate("a.engine.sides[0].gold=3000")
    for width, height in [(390,844),(320,640),(568,320),(667,375),(844,390),(768,1024),(1366,768)]:
        page.set_viewport_size({"width":width,"height":height})
        check_board = """() => [...document.querySelectorAll('.orders button,#btn-special')].every(b=>{
          const r=b.getBoundingClientRect();
          return r.width>=44 && r.height>=44 && r.x>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
             b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })"""
        page.wait_for_timeout(120)
        assert page.evaluate(check_board), ("home", width,height)
        page.tap("#btn-field-research")
        page.wait_for_timeout(100)
        assert page.evaluate(check_board), ("research",width,height)
        assert page.evaluate("a.order.page==='training' && !a.overlay && !a.engine.sides[0].stats.goldSpent")
        page.tap("#cmd-back")
        page.tap("#btn-troops")
        page.wait_for_timeout(100)
        assert page.evaluate("""() => {
          const rect=document.querySelector('#battlefield').getBoundingClientRect();
          const units=[...document.querySelectorAll('[id^="btn-unit-"]')];
          return rect.height>innerHeight*.50 && units.length===7 && units.every(b=>{
            const r=b.getBoundingClientRect();return r.x>=0 && r.right<=innerWidth && r.height>=44 && r.width>=44;
          });
        }"""), (width,height)
        page.tap("#cmd-back")
        page.tap("#btn-defense")
        page.tap("#btn-tower-kind-1")
        assert page.evaluate("""() => {
          const rect=document.querySelector('.orders').getBoundingClientRect();
          const buttons=[...document.querySelectorAll('.battle-hud button,.topbar button')].filter(b=>b.getClientRects().length);
          return rect.width*rect.height<innerWidth*innerHeight*.35 && buttons.every(b=>{
            const r=b.getBoundingClientRect();
            return r.x>=0 && r.right<=innerWidth && r.y>=0 && r.bottom<=innerHeight &&
              r.height>=44 && r.width>=44 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
          });
        }"""), (width,height)
        page.tap("#cmd-back")
        page.tap("#cmd-back")
    page.set_viewport_size({"width":390,"height":844})
    page.tap("#view-enemy")
    page.tap("#btn-defense")
    assert page.evaluate("a.renderer.camera.mode==='enemy'")
    page.tap("#btn-tower-kind-1")
    assert page.evaluate("a.renderer.camera.mode==='player' && !a.overlay")
    page.touchscreen.tap(*platform(page))
    assert page.evaluate("a.engine.sides[0].turrets[0].kind===1 && a.renderer.camera.mode==='enemy'")
    page.tap("#btn-slot")
    assert page.evaluate("a.order.slot===1 && a.renderer.camera.mode==='player'")
    page.tap("#cmd-back")
    assert page.evaluate("a.renderer.camera.mode==='enemy' && !a.engine.sides[0].turrets[1]")
    page.tap("#btn-troops")
    page.tap("#btn-unit-5")
    page.tap("#btn-unit-4")
    assert page.locator("#queue-list").is_visible()
    assert page.evaluate("a.engine.sides[0].queue.map(u=>u.kind).join()==='5,4'")
    page.evaluate("a.engine.sides[0].xp=100")
    page.tap("#btn-express")
    assert page.evaluate("a.engine.units.some(u=>u.kind===5&&!u.side) && a.engine.sides[0].xp<100")
    page.tap("#cmd-back")
    page.tap("#btn-field-research")
    page.tap("#invest-logistics")
    page.tap("#cmd-back")
    page.evaluate("a.engine.sides[0].xp=240")
    page.tap("#btn-evolve")
    assert page.evaluate("a.engine.sides[0].era===1")
    page.wait_for_function("a.engine.units.some(u=>u.side===1)")
    page.tap("#btn-special")
    assert page.evaluate("a.engine.sides[0].specialCooldown>0")
    page.tap("#btn-pause")
    page.tap("#btn-menu")
    page.tap("#btn-campaign")
    page.locator("#atlas-tabs button").last.tap()
    page.tap("#atlas-start")
    assert page.evaluate("a.engine.units.filter(u=>u.boss).length===5")
    page.close()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1",0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome")
            workshop(browser.new_page(has_touch=True,viewport={"width":390,"height":844},reduced_motion="reduce"),url)
            desktop(browser.new_page(viewport={"width":1366,"height":768}, reduced_motion="reduce"),url)
            research(browser.new_page(has_touch=True,viewport={"width":1366,"height":768}),url)
            order_safety(browser.new_page(has_touch=True,viewport={"width":844,"height":390},reduced_motion="reduce"),url)
            mobile(browser.new_page(has_touch=True,viewport={"width":390,"height":844}),url)
            offline = browser.new_page()
            watch(offline)
            offline.goto((ROOT / "age-of-ted.html").as_uri())
            ready(offline)
            offline.click("#btn-start")
            offline.click("#btn-troops")
            offline.click("#btn-unit-0")
            assert offline.evaluate("a.engine.sides[0].stats.orders===1")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    assert not errors, errors
    print("Age of Ted: catalog, saves, modes, combat rendering, touch and offline checks passed.")
