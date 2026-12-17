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


def desktop(page, base):
    watch(page)
    page.goto(base)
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
    page.click("#btn-defense")
    assert page.locator("#btn-turret-0").is_disabled()
    page.click("#btn-armory-close")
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
    page.click("#btn-defense")
    for level in range(1, 4):
        page.click("#btn-turret-0")
        assert ev(f"a.engine.sides[0].turrets[0].level==={level}")
    assert page.locator("#btn-turret-0").is_disabled()
    page.click("#turret-kind-2")
    page.click("#btn-turret-0")
    assert ev("a.engine.sides[0].turrets[0].kind===2")
    page.click("#btn-sell-0")
    page.click("#armory-slot-1")
    page.click("#btn-slot-1")
    page.click("#btn-turret-1")
    page.click("#btn-armory-close")
    page.click("#btn-workshop")
    page.click("#invest-logistics")
    page.click("#invest-studies")
    page.click("#btn-upgrade-6")
    assert ev("a.engine.sides[0].upgrades[6]===1 && a.engine.sides[0].studies===1 && a.engine.sides[0].logistics===1")
    page.click("#btn-armory-close")
    page.keyboard.press("7")
    assert ev("a.engine.sides[0].queue[0].kind===6")
    page.click("#btn-pause")
    t = ev("a.engine.time")
    page.wait_for_timeout(150)
    assert ev("a.engine.time") == t
    page.click("#btn-resume")
    assert ev("a.audio.musicMode==='own' && !a.audio.muted")
    # Paint every animated state on the real Canvas, including both teams and live tower shots.
    assert ev("""() => {
      const r=a.renderer;
      for(let era=0;era<7;era++){
        const e=new AT.Engine(14);e.start();e._nextAI=Infinity;
        for(const [side,s] of e.sides.entries()){
          s.era=era;s.gold=10000;s.xp=1000;
          for(let k=0;k<7;k++)e._spawn({id:e._id++,kind:k,era,level:1,x:side?1380-k*90:220+k*90},side);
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


def mobile(page, base):
    watch(page)
    page.goto(base + "age-of-ted.html")
    ready(page)
    page.tap("#btn-start")
    page.evaluate("a.engine.sides[0].gold=3000")
    for width, height in [(390,844),(320,640),(667,375),(844,390),(768,1024),(1366,768)]:
        page.set_viewport_size({"width":width,"height":height})
        page.tap("#command-tab-units")
        page.wait_for_timeout(100)
        assert page.evaluate("""() => {
          const rect=document.querySelector('#battlefield').getBoundingClientRect();
          const units=[...document.querySelectorAll('.unit-card')];
          return rect.height>innerHeight*.50 && units.length===7 && units.every(b=>{
            const r=b.getBoundingClientRect();return r.x>=0 && r.right<=innerWidth && r.height>=40 && r.width>=40;
          });
        }"""), (width,height)
    page.set_viewport_size({"width":390,"height":844})
    page.tap("#btn-unit-5")
    page.tap("#btn-unit-4")
    assert page.locator("#small-queue").is_visible()
    assert page.evaluate("a.engine.sides[0].queue.map(u=>u.kind).join()==='5,4'")
    page.evaluate("a.engine.sides[0].xp=100")
    page.tap("#btn-express")
    assert page.evaluate("a.engine.units.some(u=>u.kind===5&&!u.side) && a.engine.sides[0].xp<100")
    page.tap("#command-tab-upgrades")
    page.tap("#btn-workshop")
    page.tap("#invest-logistics")
    page.tap("#btn-armory-close")
    page.tap("#command-tab-specials")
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
            desktop(browser.new_page(viewport={"width":1366,"height":768}, reduced_motion="reduce"),url)
            mobile(browser.new_page(has_touch=True,viewport={"width":390,"height":844}),url)
            offline = browser.new_page()
            watch(offline)
            offline.goto((ROOT / "age-of-ted.html").as_uri())
            ready(offline)
            offline.click("#btn-start")
            offline.click("#btn-unit-0")
            assert offline.evaluate("a.engine.sides[0].stats.orders===1")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    assert not errors, errors
    print("Age of Ted: catalog, saves, modes, combat rendering, touch and offline checks passed.")
