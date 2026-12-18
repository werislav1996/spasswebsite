"""Chrome/Playwright, isolated storage, static subpath, optional screenshots in TEDOOM_SHOTS."""
import functools
import gzip
import http.server
import json
import os
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("TEDOOM_SHOTS")
legacy = json.loads(gzip.decompress(Path(__file__).with_name("tedoom-v4.json.gz").read_bytes()))


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if not urlsplit(self.path).path.startswith("/spiele/"):
            self.send_error(404)
            return
        self.path = self.path[len("/spiele"):]
        super().do_GET()

    def log_message(self, *args):
        pass


def run(pw, url):
    browser = pw.chromium.launch(channel=os.getenv("TEDOOM_BROWSER", "chrome"), headless=True)
    errors = []
    print("Browser", browser.version)

    def visit(w, h, touch=False, target=url):
        p = browser.new_page(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch)
        p.on("pageerror", lambda exc: errors.append(str(exc)))
        p.on("response", lambda r: errors.append(str(r.status) + " " + r.url) if r.status >= 400 else None)
        p.set_default_timeout(15000)
        p.goto(target)
        p.wait_for_function("window.TEDOOM_API?.screen==='start'")
        return p

    def capture(p, name):
        if SHOTS:
            Path(SHOTS).mkdir(exist_ok=True, parents=True)
            p.screenshot(path=Path(SHOTS) / (name + ".png"))

    def boss_cue(p, index, expected):
        p.evaluate('''async i=>{
            await TEDOOM_API.begin(false,i);
            const s=TEDOOM_API.state,b=s.enemies.find(e=>e.type==='boss');
            Object.assign(s.player,{x:b.x+4,y:b.y,angle:Math.PI});
            for(const e of s.enemies)if(e!==b)e.frozen=true;
            b.attackCooldown=0;
            if(i===25)b.attackCount=2;
        }''',index)
        p.wait_for_function("hint=>document.querySelector('#bossCue').textContent.includes(hint)", arg=expected)
        assert p.is_visible("#bossCue")
        assert p.locator("#bossCue").evaluate('''el=>{
            const r=el.getBoundingClientRect();
            return r.left>=0 && r.right<=innerWidth && r.bottom<innerHeight/2 && el.scrollWidth<=el.clientWidth;
        }''')
        capture(p,"boss"+str(index)+"-"+str(p.viewport_size['width']))

    # Follow the catalogue's actual relative link and the game's return link.
    p=browser.new_page(viewport={"width":1366,"height":768})
    p.set_default_timeout(15000)
    catalogue=url.replace("tedoom.html","index.html")
    # Only the catalogue link is under test. Skip unrelated cover downloads.
    p.route("**/assets/thumbnails/**", lambda route: route.abort())
    p.goto(catalogue+"#spiele",wait_until="domcontentloaded")
    link=p.locator('[data-game="tedoom"] a.project')
    assert link.get_attribute("href")=="tedoom.html"
    link.click()
    p.wait_for_function("window.TEDOOM_API?.screen==='start'")
    p.click("#website")
    p.wait_for_url(catalogue,wait_until="domcontentloaded")
    p.close()
    print("Catalogue link and return OK")
    p = visit(1366, 768)
    assert p.inner_text("#levelChoice").startswith("E1M1")
    assert not p.is_visible("#continueBtn")
    # Exercise the hysteresis with controlled frame times, even on fast machines.
    widths=p.evaluate("""()=>{
        const r=Object.create(TedoomRenderer.prototype),map={},out=[];
        r.canvas=document.createElement('canvas');r.g=r.canvas.getContext('2d');
        r.resize(1024,665);
        for(const [n,dt,busy,m] of [[80,.016,true,map],[50,.05,true,map],[40,.05,false,map],
                                  [26,.05,false,map],[24,.05,true,map],[1,.02,false,{}]]){
            const s={map:m,enemies:[],projectiles:busy?Array(8):[]};
            for(let i=0;i<n;i++)r.monitorCombat(s,dt);
            out.push(r.width);
        }
        return out;
    }""")
    assert widths==[512,320,320,512,320,512],widths
    capture(p, "menu")
    p.click("#statsBtn")
    assert "E1M9" not in p.inner_text("#entries")
    p.click("#closeFiles")
    p.click("#helpBtn")
    p.click("summary")
    assert "Super-Futterflinte" in p.inner_text("#helpScreen")
    p.click("#closeHelpBtn")
    p.click("#optionsBtn")
    p.check("#unlimited")
    p.check("#pistol")
    p.select_option("#controlPreset", "classic")
    p.locator("#musicVolume").fill("0")
    p.locator("#sfxVolume").fill("62")
    p.click("#closeFiles")
    p.click('[data-episode="2"]')
    assert "E3M1" in p.inner_text("#levelChoice")
    p.click('[data-episode="0"]')
    for _ in range(5):
        p.click("#difficultyCycleBtn")
    p.click("#startBtn")
    p.wait_for_function("TEDOOM_API.active")
    assert p.evaluate("TEDOOM_API.state.player.unlimited && TEDOOM_API.state.campaign.pistol")
    y = p.evaluate("TEDOOM_API.state.player.y")
    p.keyboard.down("w")
    p.wait_for_function("y=>TEDOOM_API.state.player.y<y-.65", arg=y)
    p.keyboard.up("w")
    p.mouse.down()
    p.wait_for_function("TEDOOM_API.state.stats.shots>0")
    p.mouse.up()
    p.keyboard.down("w")
    p.evaluate("dispatchEvent(new Event('blur'))")
    p.wait_for_function("TEDOOM_API.screen==='pause'")
    p.keyboard.up("w")
    p.click("#resumeBtn")
    p.wait_for_timeout(440)
    after=p.evaluate("TEDOOM_API.state.player.y")
    p.wait_for_timeout(150)
    assert p.evaluate("TEDOOM_API.state.player.y")==after
    p.keyboard.press("Tab")
    p.wait_for_function("TEDOOM_API.screen==='map'")
    capture(p, "map")
    p.keyboard.press("Tab")
    p.keyboard.press("F6")
    p.wait_for_function("!!localStorage['tedoom.slot.v5.quick']")
    p.evaluate("TEDOOM_API.pause()")
    t = p.evaluate("TEDOOM_API.state.time")
    p.wait_for_timeout(160)
    assert p.evaluate("TEDOOM_API.state.time") == t
    p.click("#fullscreenBtn")
    p.wait_for_function("!!document.fullscreenElement")
    p.click("#fullscreenBtn")
    p.wait_for_function("!document.fullscreenElement")
    p.click("#saveBtn")
    for n in range(3):
        p.click("#entry" + str(n))
        assert p.evaluate("n=>!!localStorage['tedoom.slot.v5.'+n]", n+1)
    capture(p, "slots")
    p.click("#closeFiles")
    p.click("#resumeBtn")
    p.keyboard.press("F9")
    p.wait_for_function("TEDOOM_API.active")
    assert p.evaluate("TEDOOM_API.state.player.y") < y
    p.reload()
    p.wait_for_function("window.TEDOOM_API?.screen==='start'")
    assert p.evaluate("TEDOOM_API.settings.music===0 && TEDOOM_API.settings.sfx===.62")
    p.click("#loadBtn")
    p.click("#entry2")
    assert p.evaluate("TEDOOM_API.state.player.y") < y
    p.evaluate("TEDOOM_API.pause()")
    p.click("#menuBtn")
    p.click("#continueBtn")
    assert p.evaluate("TEDOOM_API.state.levelId") == "E1M1"
    p.evaluate("TEDOOM_API.pause()")
    p.click("#menuBtn")
    p.click("#optionsBtn")
    p.locator("#musicVolume").fill("38")
    p.click("#closeFiles")
    # Each scene uses the normal application entry point. No hero invulnerability needed for spawn frames.
    for i in range(27):
        p.evaluate("i=>TEDOOM_API.begin(false,i)", i)
        p.wait_for_function("i=>TEDOOM_API.state.levelIndex===i && TEDOOM_API.state.time>.065", arg=i)
        if i in [0, 4, 6, 11, 19, 22, 24, 25]:
            capture(p, f"spawn{i}")
    assert not errors, errors
    for i, hint in [(0,"FEUERFÄCHER"),(9,"SALVE"),(20,"ZWEI FÄCHER"),
                    (7,"JETZT · PISTOLE"),(16,"AKKU"),(25,"HINTERS SIEGEL")]:
        boss_cue(p,i,hint)
    print("3 early lessons and 3 finale cues in the live HUD OK")
    p.evaluate("TEDOOM_API.begin(false,10)")
    assert not p.is_visible("#bossCue")
    # Pistol Start owns neither shotgun. Collect both before trying the toggle.
    p.evaluate("""() => {
      const s=TEDOOM_API.state,p=s.player,w=s.pickups.find(a=>a.type==='shotgun');
      p.x=w.x;p.y=w.y;
    }""")
    p.wait_for_function("TEDOOM_API.state.player.weapon===3")
    # Move onto the real weapon pickup, then let the model consume it.
    p.evaluate("""() => {
      const s=TEDOOM_API.state,p=s.player,w=s.pickups.find(a=>a.type==='super');
      p.x=w.x;p.y=w.y;p.god=30;p.angle=-Math.PI/2;
    }""")
    p.wait_for_function("TEDOOM_API.state.player.weapon===9 && TEDOOM_API.state.player.weaponCooldown===0")
    assert p.is_enabled("#weapon9")
    shells = p.evaluate("TEDOOM_API.state.player.ammo.food")
    p.keyboard.down("Control")
    p.wait_for_function("TEDOOM_API.state.player.fireAnim>1.24")
    p.keyboard.up("Control")
    assert p.evaluate("TEDOOM_API.state.player.ammo.food") == shells-2
    for stage, limit in [("break",1.17),("eject",.98),("reload",.66),("close",.29),("ready",.01)]:
        p.wait_for_function("limit=>TEDOOM_API.state.player.fireAnim<limit", arg=limit)
        capture(p, stage)
    p.keyboard.press("2")
    p.wait_for_function("TEDOOM_API.state.player.weapon===2")
    p.keyboard.press("9")
    p.wait_for_function("TEDOOM_API.state.player.weapon===9")
    p.keyboard.press("3")
    p.wait_for_function("TEDOOM_API.state.player.weapon===3")
    p.keyboard.press("3")
    p.wait_for_function("TEDOOM_API.state.player.weapon===9")
    # Stress sample in the last courtyard, with all existing actors active.
    # Relocate the player, grant temporary protection and a plasma weapon.
    p.evaluate("TEDOOM_API.begin(false,24)")
    p.evaluate("""()=>{
        const s=TEDOOM_API.state,p=s.player,key=s.pickups.find(a=>a.type==='key');
        Object.assign(p,{x:key.x,y:key.y,god:30,weapon:6,owned:[1,2,6],angle:-Math.PI/2});
        p.ammo.energy=200;
        for(const a of s.enemies)a.active=true;
    }""")
    p.keyboard.down("Control")
    p.wait_for_function("TEDOOM_API.state.stats.shots>=2")
    sample=p.evaluate("""async()=>{
        let ticks=[],peak=0;
        for(let i=0;i<120;i++){
            ticks.push(await new Promise(requestAnimationFrame));
            peak=Math.max(peak,TEDOOM_API.state.projectiles.length);
        }
        return [119000/(ticks.at(-1)-ticks[0]),peak,TEDOOM_API.state.enemies.length,document.getElementById("game").width]
    }""")
    p.keyboard.up("Control")
    assert sample[1]>0
    print("E3M7 120 frames, fps / peak projectiles / enemies / raster",sample)
    capture(p,"courtyard")
    # Test the intermission UI separately from the route solver.
    p.evaluate("TEDOOM_API.begin(false,2)")
    p.wait_for_function("document.getElementById('game').width===512")
    p.evaluate("""()=>{const s=TEDOOM_API.state;s.next='E1M9';s.phase='won'}""")
    p.wait_for_function("TEDOOM_API.screen==='win'")
    p.wait_for_timeout(1150)
    assert "E1M9" in p.inner_text("#winSubtitle")
    capture(p, "result")
    p.click("#nextLevelBtn")
    p.wait_for_function("TEDOOM_API.state.levelId==='E1M9'")
    p.evaluate("TEDOOM_API.state.phase='dead'")
    p.wait_for_function("TEDOOM_API.screen==='dead'")
    p.click("#checkpointBtn")
    p.wait_for_function("TEDOOM_API.active && TEDOOM_API.state.levelId==='E1M9'")
    p.reload()
    p.wait_for_function("window.TEDOOM_API?.screen==='start'")
    p.click("#statsBtn")
    assert "E1M9" in p.inner_text("#entries")
    p.click("#closeFiles")
    p.click("#continueBtn")
    assert p.evaluate("TEDOOM_API.state.levelId") == "E1M9"
    p.close()
    print("27 starts, movement, automap, pause, audio settings, slots, SSG, result, checkpoint OK")
    for i, expected in enumerate(["E1M1","E2M1","E3M3"]):
        p = visit(1024, 768)
        p.evaluate("""([i,cp])=>{
           localStorage['tedoom.settings.v1']=JSON.stringify({level:i});
           localStorage['tedoom.best.v4']=JSON.stringify({[i+':normal']:85});
           localStorage['tedoom.checkpoint.v4']=JSON.stringify({version:4,difficulty:'normal',snapshot:cp});
        }""", [i,legacy[i]])
        p.reload()
        p.wait_for_function("window.TEDOOM_API?.screen==='start'")
        assert p.inner_text("#levelChoice").startswith(expected)
        assert "1:25" in p.inner_text("#bestTime")
        p.click("#continueBtn")
        assert p.evaluate("TEDOOM_API.state.levelId") == expected
        assert p.evaluate("JSON.parse(localStorage['tedoom.checkpoint.v4']).snapshot.version") == 4
        assert p.evaluate("JSON.parse(localStorage['tedoom.checkpoint.v5']).snapshot.state.levelId") == expected
        p.close()
    print("3 browser migrations, v4 records retained OK")
    for w,h in [(390,844),(844,390)]:
        p = visit(w,h,True)
        capture(p, "mobile-menu"+str(w))
        p.tap("#startBtn")
        p.wait_for_function("TEDOOM_API.active")
        assert p.is_visible("#fireBtn") and p.is_visible("#movePad")
        assert p.evaluate("statusCanvas.width===320 && statusCanvas.height===32")
        capture(p, "mobile"+str(w))
        pad=p.locator("#movePad").bounding_box()
        trigger=p.locator("#fireBtn").bounding_box()
        session=p.context.new_cdp_session(p)
        points=[{"x":pad["x"]+pad["width"]/2,"y":pad["y"]+14,"id":1},
                {"x":trigger["x"]+trigger["width"]/2,"y":trigger["y"]+trigger["height"]/2,"id":2}]
        session.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":points})
        p.wait_for_function("TEDOOM_API.state.player.y<53 && TEDOOM_API.state.stats.shots>0")
        session.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
        p.tap("#pauseBtn")
        p.tap("#resumeBtn")
        p.tap("#mapBtn")
        p.tap("#mapCloseBtn")
        assert p.evaluate("TEDOOM_API.active")
        boss_cue(p,0,"FEUERFÄCHER")
        p.set_viewport_size({"width":h,"height":w})
        p.wait_for_timeout(250)
        assert p.is_visible("#movePad") or p.is_visible("#resumeBtn")
        p.close()
    p=visit(1280,720)
    p.click("#startBtn")
    p.evaluate("""()=>{
        const cp=JSON.parse(localStorage['tedoom.checkpoint.v5']);
        cp.snapshot.state.next='E3M8';
        localStorage['tedoom.slot.v5.quick']=JSON.stringify(cp);
        Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError')};
    }""")
    p.keyboard.press("F9")
    assert "NICHT LESBAR" in p.inner_text("#toast") and p.evaluate("TEDOOM_API.active")
    p.keyboard.press("F6")
    assert "FEHLGESCHLAGEN" in p.inner_text("#toast")
    assert p.evaluate("TEDOOM_API.state.levelId==='E1M1'")
    p.close()
    print("Damaged quicksave and storage write failure OK")
    p=visit(1280,720,target=(ROOT/"tedoom.html").as_uri())
    p.click("#startBtn")
    assert p.evaluate("TEDOOM_API.state.levelId==='E1M1'")
    p.close()
    browser.close()
    assert not errors,errors
    print("Simultaneous touch, portrait and landscape, file start, no page or HTTP errors OK")


if __name__ == "__main__":
    handler=functools.partial(Handler,directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            run(pw, f"http://127.0.0.1:{server.server_port}/spiele/tedoom.html")
        finally:
            server.shutdown()
