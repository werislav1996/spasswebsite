"""python tests/heli-ted.browser.py — local Chrome, Playwright, no external server."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("HELI_TED_SHOTS")
ERRORS = []


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def copyfile(self, source, target):
        try:
            super().copyfile(source, target)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # Browser stopped a voice clip on navigation.

    def log_message(self, *args):
        pass


def snap(page, name):
    if SHOTS:
        Path(SHOTS).mkdir(exist_ok=True, parents=True)
        page.screenshot(path=str(Path(SHOTS) / (name + ".jpg")), quality=92)


def watch(page):
    page.set_default_timeout(6000)
    page.on("pageerror", lambda e: ERRORS.append(str(e)))
    page.on("response", lambda r: ERRORS.append(r.url) if r.status >= 400 else None)
    page.goto(base + "heli-ted/index.html")
    # Observe normal game objects from the test harness only.
    page.evaluate("""async () => {
      const step = HeliSim.HeliGame.prototype.step;
      HeliSim.HeliGame.prototype.step = function (dt, input) {
        window.run = this; window.controls = {...input}; return step.call(this,dt,input);
      };
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }""")


def action(page, name, tap=False):
    button = page.locator('[data-do="' + name + '"]:visible').first
    (button.tap if tap else button.click)()


def ultra_profile(browser, touch):
    page = browser.new_page(has_touch=touch, viewport=dict(width=844, height=390),
                            reduced_motion="reduce")
    watch(page)
    for expected in ["Standard", "Ultra", "Standard"]:
        action(page, "options", tap=touch)
        choice = page.locator('[data-setting=ultra]')
        assert choice.locator("span").evaluate("el => el.firstChild.textContent") == expected
        choice.click()
        settings = page.evaluate("JSON.parse(localStorage.getItem('nassfutter.heli-ted.v1')).settings")
        assert settings["ultra"] == (expected == "Standard") and not settings["shake"]
        page.reload()
    page.close()


def fits(page, selector):
    errors = page.locator(selector).evaluate_all("""els => els.filter(el => {
      const r=el.getBoundingClientRect();
      return r.left<-.6 || r.right>innerWidth+.6 || r.top<-.6 || r.bottom>innerHeight+.6 ||
             el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+3;
    }).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])""")
    assert not errors, (page.viewport_size, errors)


def layout(page, width, height, mobile):
    print("HUD",width,height,flush=True)
    page.set_viewport_size(dict(width=width, height=height))
    watch(page)
    fits(page, "#menu button, #brand, #utilities")
    snap(page, f"{width}-menu")
    action(page, "start", mobile)
    assert page.evaluate("panel.scrollWidth <= innerWidth+1")
    fits(page, ".window h2, .window header button")
    snap(page, f"{width}-brief")
    action(page, "launch", mobile)
    page.wait_for_function("window.run && run.real > .45")
    assert page.locator("#touch").is_visible() == mobile
    fits(page, "#hud .plate:visible, #pause, #touch .stick:visible, #touch button:visible")
    assert page.evaluate("""() => {
      const els=[...document.querySelectorAll('#hud .plate,#pause,#touch button,.stick')].filter(el=>el.offsetWidth);
      return els.every((el,i)=>els.slice(i+1).every(o=>{
        const a=el.getBoundingClientRect(), b=o.getBoundingClientRect();
        return a.right<=b.left+1||a.left>=b.right-1||a.bottom<=b.top+1||a.top>=b.bottom-1;
      }));
    }"""), (width, height)
    snap(page, f"{width}-play")


def mobile_controls(page):
    session = page.context.new_cdp_session(page)
    points = {}

    def touch(event, selector, idx, dx=0, dy=0):
        box = page.locator(selector).bounding_box()
        if event == "touchEnd":
            points.pop(idx)
        else:
            points[idx] = dict(id=idx, x=box["x"] + box["width"]*(.5+dx),
                               y=box["y"] + box["height"]*(.5+dy))
        session.send("Input.dispatchTouchEvent", dict(type=event, touchPoints=list(points.values())))

    # Hold the right thumb still while Ted runs backwards under a helicopter.
    # Sample every physics step, including those between two rendered frames.
    touch("touchStart", "#aim", 2, 0, -.34)
    touch("touchStart", "#move", 1, -.075)
    page.wait_for_function("controls.assist && controls.fire && run.player.vx < 0")
    page.evaluate("""() => {
      const p = run.player, aim = run.aim;
      run.pending = []; run.enemies = []; run.spawnWait = 5;
      const e = run.spawn(11, p.x - 35, 245);
      Object.assign(e, {vx:0, stagger:3, wait:5});
      const log = window.overhead = {steps:0, bad:0, error:0, start:p.x, shots:run.stats.shots};
      run.aim = function(i) {
        aim.call(this, i);
        const m = HeliSim.muzzle(p), x = m.x + (e.y - m.y) * m.dx / m.dy;
        log.error = Math.max(log.error, Math.abs(x - e.x));
        if (!(i.fire && i.assist && Math.abs(i.aimX) < 1 && i.aimY < -10 &&
              i.move < 0 && p.face === 1 && m.dy < 0)) log.bad++;
        if (++log.steps === 120) delete this.aim;
      };
    }""")
    page.wait_for_function("overhead.steps === 120")
    log = page.evaluate("""() => ({...overhead, distance:overhead.start-run.player.x,
                                    fired:run.stats.shots-overhead.shots})""")
    print("Vertical multitouch", page.viewport_size, log, flush=True)
    assert log["bad"] == 0 and log["error"] < 1 and log["distance"] > 45 and log["fired"] >= 4, log
    snap(page, f"overhead-{page.viewport_size['width']}")
    touch("touchEnd", "#aim", 2)
    touch("touchEnd", "#move", 1)
    page.wait_for_function("!controls.fire && !controls.move")
    start = page.evaluate("run.player.x")
    shots = page.evaluate("run.stats.shots")
    touch("touchStart", "#move", 1, -.35)
    touch("touchStart", "#aim", 2, .28, -.28)
    page.wait_for_function(f"run.player.vx<0 && run.player.face===1 && run.stats.shots>{shots}")
    assert page.evaluate("run.player.x") < start
    touch("touchStart", "[data-key=slow]", 3)
    page.wait_for_function("run.scale<1")
    touch("touchStart", "[data-key=jump]", 4)
    page.wait_for_function("run.player.y<607")
    touch("touchEnd", "[data-key=jump]", 4)
    touch("touchEnd", "[data-key=slow]", 3)
    touch("touchMove", "#aim", 2, -.3, -.12)
    page.wait_for_function("run.scale===1 && run.player.face===-1")
    touch("touchEnd", "#aim", 2)
    touch("touchEnd", "#move", 1)
    page.wait_for_function("!controls.fire && !controls.move")
    page.locator("[data-key=reload]").tap()
    page.wait_for_function("run.player.reload>0")
    page.locator("[data-key=roll]").tap()
    page.wait_for_function("run.player.evade>0")
    page.locator("[data-key=grenade]").tap()
    page.wait_for_function("run.player.grenades===3")
    page.evaluate("run.equip(2)")
    page.locator("[data-key=switch]").tap()
    page.wait_for_function("run.player.gun===0")
    action(page, "pause", True)
    assert page.locator("#shell").get_attribute("data-screen") == "pause"
    action(page, "resume", True)
    session.detach()
    action(page, "pause", True)
    action(page, "quit", True)
    action(page, "lab", True)
    flyby(page, True)


def flyby(page, mobile=False):
    storage = "localStorage.getItem('nassfutter.heli-ted.v1')"
    before = page.evaluate(storage)
    action(page, "flyby", mobile)
    page.wait_for_function("window.run?.training && run.flyby?.round === 1 && run.player.gun === 8")
    page.wait_for_function("run.enemies.some(e => e.def.id === 0 && e.vx > 0 && e.x > 70)")
    assert "ÜBERFLUG" in page.locator("#mission").inner_text()
    fits(page, "#mission, #objective")
    snap(page, f"flyby-{page.viewport_size['width']}")
    # Simulate the rest at the normal fixed timestep, without firing.
    page.evaluate("() => { for (let n=0; n<4000 && !run.over; n++) run.step(1/120); }")
    page.wait_for_selector("#shell[data-screen=report]")
    assert "0 / 3" in page.locator("#panel").inner_text()
    assert page.evaluate("run.flyby.hits === 0 && run.flyby.round === 3 && !run.stats.shots")
    assert page.evaluate("panel.scrollWidth <= innerWidth+1")
    action(page, "flyby", mobile)
    page.wait_for_function("run.flyby?.round === 1 && !run.over")
    action(page, "pause", mobile)
    action(page, "quit", mobile)
    page.wait_for_selector("#shell[data-screen=lab]")
    assert page.evaluate(storage) == before


def render_assets(page):
    # Use an offscreen canvas, with the same renderer and decoded images as the game.
    result = page.evaluate("""async () => {
      const canvas=document.createElement('canvas');
      canvas.width=1280; canvas.height=720;
      const r=new HeliRenderer(canvas);
      for(const m of HeliData.maps)r.load(m.id,'art/sector-'+m.art+'.webp');
      await Promise.all(Object.values(r.images).map(i=>i.decode()));
      const frames=new Set();
      for(const m of HeliData.maps) {
        const g=new HeliSim.HeliGame({level:m.id,weapon:m.id,unlocked:12});
        g.step(1/120,{x:679,y:115,fire:true});
        g.eventLeft=2;
        r.world(g,{},{});frames.add(canvas.toDataURL('image/jpeg',.4).length);
      }
      for(const f of HeliData.fleet){
        const g=new HeliSim.HeliGame({weapon:f.id});
        const e=g.spawn(f.id,600,260);e.hp*=.3;e.target={x:260,y:540};
        g.attack(e);g.step(1/120,{x:400,y:120,fire:true,slow:true});
        r.world(g,{},{});
      }
      const ctx=new AudioContext();
      for(const n of HeliData.lines.keys()) {
        const response=await fetch('audio/'+n+'.mp3');
        const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
        if(buffer.duration<.25)throw Error('Empty voice '+n);
      }
      await ctx.close();
      return frames.size;
    }""")
    assert result == 12
    page.evaluate("""async () => {
      const canvas=document.createElement('canvas');
      canvas.width=1280;canvas.height=720;
      const r=new HeliRenderer(canvas);
      r.menu(5);r.menu(10);
      const audio=new HeliAudio({volume:0,voice:false,music:false});
      audio.unlock();
      const signatures=new Set();
      const tone=audio.tone.bind(audio);
      for(const gun of HeliData.guns){
        const notes=[];
        audio.tone=(...args)=>{notes.push(args);tone(...args);};
        audio.play('shot',gun);
        signatures.add(JSON.stringify(notes));
        const g=new HeliSim.HeliGame({mode:'training',weapon:gun.id});
        g.step(1/120,{fire:true,x:950,y:160});
        r.world(g,{},{});g.step(1/120,{slow:true,move:1,fire:true});
        r.world(g,{},{});
      }
      if(signatures.size!==HeliData.guns.length)throw Error('Duplicate sound');
      audio.stopWeapon();
      await audio.ctx.resume();
      await audio.weaponClips.decode('slide');
      audio.play('reload');
      await Promise.resolve();
      if(!audio.weaponClips.live.size)throw Error('Missing reload clip');
      const notes=[];
      audio.tone=(...args)=>{notes.push(args);tone(...args);};
      audio.play('shot',HeliData.guns[8],1);
      const n=notes.length;
      audio.play('shot',HeliData.guns[8],0.28);
      if(!audio.shots.size || notes[0][0]!==notes[n][0])throw Error('Shot clock');
      audio.play('impact',1,1);
      audio.play('impact',1,0.28);
      if(notes.at(-1)[0]>=notes.at(-2)[0])throw Error('Impact clock');
      audio.play('precision');
      audio.play('precision');
      if(notes.filter(a=>a[6]==='precision').length!==1)throw Error('Duplicate precision tone');
      audio.play('switch',0);
      if(audio.shots.size || audio.weaponClips.live.size)throw Error('Stale weapon voices');
      audio.pause(true);
      await audio.ctx.close();
    }""")
    if SHOTS:
        page.evaluate("""async () => {
          const sheet=document.createElement('canvas');
          sheet.id='gallery';sheet.width=1440;sheet.height=1080;
          sheet.style.cssText='position:fixed;inset:0;z-index:100;width:100vw;height:auto';
          document.body.append(sheet);
          const dst=sheet.getContext('2d'),canvas=document.createElement('canvas');
          canvas.width=1280;canvas.height=720;
          const r=new HeliRenderer(canvas);
          for(const m of HeliData.maps)r.load(m.id,'art/sector-'+m.art+'.webp');
          await Promise.all(Object.values(r.images).map(i=>i.decode()));
          for(const m of HeliData.maps){
            const g=new HeliSim.HeliGame({level:m.id,weapon:12+m.id});
            g.step(1/120,{fire:true,x:850,y:270});
            g.eventLeft=2;g.eventX=370;
            r.world(g,{},{});
            dst.drawImage(canvas,m.id%3*480,Math.floor(m.id/3)*270,480,270);
          }
        }""")
        page.locator("#gallery").screenshot(path=str(Path(SHOTS)/"sectors.jpg"),quality=91)
        page.evaluate("document.querySelector('#gallery').remove()")


def mouse_controls(page):
    page.mouse.move(1040, 220)
    page.keyboard.down("a")
    page.mouse.down()
    page.wait_for_function("run.player.vx<0&&run.player.face===1&&run.stats.shots>=2")
    page.mouse.move(130, 100)
    page.keyboard.up("a")
    page.keyboard.down("d")
    page.wait_for_function("run.player.vx>0&&run.player.face===-1")
    page.mouse.up()
    page.keyboard.up("d")
    page.mouse.click(800, 150, button="right")
    page.wait_for_function("run.player.grenades===3")
    page.keyboard.down("Shift")
    page.wait_for_function("run.scale<1 && run.player.energy<99")
    page.keyboard.up("Shift")
    page.keyboard.press("Space")
    page.wait_for_function("run.player.y<600")
    page.keyboard.press("Escape")
    before = page.evaluate("run.real")
    page.wait_for_timeout(130)
    assert page.evaluate("run.real") == before
    action(page, "options")
    page.locator('[data-setting=assist]').click()
    action(page, "pause")
    action(page, "resume")
    page.evaluate("run.equip(3)")
    page.keyboard.press("1")
    page.wait_for_function("run.player.gun===0")
    page.mouse.wheel(0, 300)
    page.wait_for_function("run.player.gun===3")
    page.keyboard.press("q")
    page.wait_for_function("run.player.gun===0")
    page.keyboard.press("Escape")
    action(page, "quit")


def precision_challenge(page, gun):
    # Stage two armoured cockpits per penetrating shot, or one HQ for the mint stream.
    # Only mouse input and manual slow motion may advance these two objectives.
    page.evaluate("""() => {
        run.enemies = []; run.pending = []; run.boxes = [];
        run.spawnWait = run.delivery = run.eventWait = 60;
    }""")
    page.keyboard.down("Shift")
    for goal in ([2, 4, 6] if gun == 8 else [5]):
        position = page.evaluate("""() => {
          const snipe = run.player.gun === 8, x = HeliSim.grip(run.player).x;
          for (const y of snipe ? [125, 245] : [200]) {
            const e = run.spawn(snipe ? 2 : 11, x, y);
            Object.assign(e, {dir:1, vx:0, stagger:20, wait:20});
            if (snipe) e.x -= 22 * e.def.size;
          }
          const r = field.getBoundingClientRect();
          return [r.left + x*r.width/1280, r.top + 200*r.height/720];
        }""")
        page.mouse.move(*position)
        page.mouse.down()
        page.wait_for_function(f"run.challengeProgress >= {goal}")
        page.mouse.up()
    page.keyboard.up("Shift")
    assert page.evaluate("run.stats.precision") == (3 if gun == 8 else 5)


def arcade_storage(page):
    watch(page)
    page.evaluate("""() => localStorage.setItem('nassfutter.heli-ted.v1',JSON.stringify({
      unlocked:12,loadout:19,records:{m0:{score:9284,rank:'A'}},settings:{volume:43,voice:false},
      cp:{level:11,progress:5,score:5678,real:18.4,ally:300,gun:19,
          stats:{shots:3,hits:2,kills:5,damage:950,slow:2,deaths:0,combo:4,usage:Array(20).fill(1)}}
    }))""")
    watch(page)
    action(page,"start")
    action(page,"checkpoint")
    page.wait_for_function("window.run && run.progress===5 && run.player.gun===19")
    assert page.evaluate("run.stats.usage.length===24 && run.score===5678")
    page.evaluate("run.progress=9")
    page.wait_for_function("run.boss?.def.id===15")
    watch(page)
    action(page,"start")
    action(page,"checkpoint")
    page.wait_for_function("window.run?.boss?.def.id===15")
    page.evaluate("run.damage(run.boss,10000,{kind:'test'})")
    page.wait_for_selector("#shell[data-screen=report]")
    saved=page.evaluate("JSON.parse(localStorage.getItem('nassfutter.heli-ted.v1'))")
    assert saved["medals"][11]==3 and saved["cp"] is None
    assert saved["records"]["m0"]["score"]==9284 and saved["loadout"]==19
    assert saved["settings"]["volume"]==43 and not saved["settings"]["voice"]
    action(page,"menu")
    action(page,"stats")
    assert 'Medaillen' in page.locator('#panel').inner_text()
    snap(page,"stats")
    action(page,"menu")
    action(page,"lab")
    action(page,"variant")
    action(page,"equip")
    watch(page)
    action(page,"start")
    action(page,"launch")
    page.wait_for_function("window.run && run.variant===0 && run.player.gun===0")
    page.evaluate("run.equip(23);run.select(0)")
    page.keyboard.press("n")
    page.wait_for_function("run.player.gun===23")
    page.keyboard.down("Shift")
    page.wait_for_function("run.focus && run.player.energy < 98 && run.real>.55")
    snap(page,"focus")
    page.keyboard.up("Shift")
    page.wait_for_function("!run.focus && run.scale === 1")
    for count in range(1, 4):
        page.keyboard.press("Space")
        page.wait_for_function(f"run.player.jumps === {count} && run.player.vy < 0")
    page.keyboard.press("Escape")
    action(page,"quit")
    for idx,gun in enumerate([8,20,21,23]):
        action(page,"challenges")
        page.locator('[data-do=challenge]').nth(idx).click()
        action(page,"launch")
        page.wait_for_function(f"run.challenge && run.player.gun==={gun}")
        page.keyboard.press("1")
        page.keyboard.press("e")
        page.wait_for_function("run.real>.12")
        assert page.evaluate("run.player.gun===run.challenge.gun && run.variant===-1")
        if gun in (8, 21):
            precision_challenge(page, gun)
        else:
            page.evaluate("""() => {
              const key = run.challenge.kind === 'kills' ? 'kills' : 'reflected';
              run.stats[key] = run.challenge.goal;
            }""")
        page.wait_for_selector("#shell[data-screen=report]")
        action(page,"menu")
    action(page,"scores")
    assert "Retour an Absender" in page.locator("#panel").inner_text()
    action(page,"menu")


def factory(browser, mobile):
    width, height = (390, 844) if mobile else (1366, 768)
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=mobile, is_mobile=mobile)
    watch(page)
    page.evaluate("""localStorage.setItem('nassfutter.heli-ted.v1',JSON.stringify({
      unlocked:6,loadout:3,medals:[1,2,3],records:{m1:{score:5432,rank:'B'}},
      settings:{voice:false}
    }))""")
    watch(page)
    action(page, "start", mobile)
    assert 'Vorflieger' in page.locator('#panel').text_content()
    action(page, "launch", mobile)
    page.wait_for_function("window.run?.belt && run.real>.55")
    assert page.evaluate("run.enemies.filter(e=>e.leader).length===1")
    fits(page, "#mission, #objective")
    snap(page, f"factory-{width}-leader")

    def restart(label):
        watch(page)
        action(page, "start", mobile)
        assert label in page.locator('[data-do="checkpoint"]').text_content()
        assert page.evaluate("panel.scrollWidth <= innerWidth+1")
        action(page, "checkpoint", mobile)
        page.wait_for_function("window.run?.progress===2")

    page.evaluate("run.progress=2")
    page.wait_for_function("!!run.checkpoint")
    restart("Band rechts")
    assert page.evaluate("run.belt.direction===1 && run.enemies.some(e=>e.leader)")
    page.evaluate("""() => {
      run.damage(run.enemies.find(e=>e.leader), 150, {kind:'laser'});
      run.saveCheckpoint();
    }""")
    page.wait_for_selector("#banner.reversing:visible")
    restart("Bandwechsel")
    page.wait_for_selector("#banner.reversing:visible")
    assert "nach links" in page.locator("#banner").text_content()
    assert page.evaluate("run.belt.direction===1 && !run.enemies.some(e=>e.leader)")
    fits(page, "#banner, #mission, #objective")
    snap(page, f"factory-{width}-warning")
    action(page, "pause", mobile)
    before = page.evaluate("run.belt.pending")
    page.wait_for_timeout(180)
    assert page.evaluate("run.belt.pending") == before
    action(page, "resume", mobile)
    page.wait_for_function("run.belt.direction===-1 && mission.textContent.includes('links')")
    if mobile:
        page.set_viewport_size({"width": 844, "height": 390})
        page.wait_for_timeout(160)
    fits(page, "#banner:visible, #mission, #objective")
    snap(page, f"factory-{width}-reversed")
    page.evaluate("run.saveCheckpoint()")
    restart("Band links")
    assert page.evaluate("run.belt.direction===-1 && !run.enemies.some(e=>e.leader)")
    assert page.evaluate("JSON.parse(localStorage.getItem('nassfutter.heli-ted.v1')).records.m1.score===5432")
    action(page, "pause", mobile)
    action(page, "quit", mobile)
    action(page, "start", mobile)
    action(page, "launch", mobile)
    page.wait_for_function("window.run?.progress===0 && run.belt.direction===1 && run.enemies.some(e=>e.leader)")
    page.close()


def modes(page):
    action(page, "lab")
    assert page.locator("#pick option").count() == 24
    for gun in range(24):
        page.locator("#pick").select_option(str(gun))
        assert page.evaluate("document.querySelector('#model').toDataURL().length > 6000")
    snap(page, "lab")
    action(page, "train")
    page.wait_for_function("run.training && run.player.gun===23")
    page.mouse.click(700, 230)
    page.keyboard.press("Escape")
    action(page, "quit")
    flyby(page)
    action(page, "menu")
    action(page, "rush")
    action(page, "launch")
    page.wait_for_function("run.boss?.def.id===12 && run.real>.4")
    snap(page, "boss")
    for boss in range(12,16):
        page.wait_for_function(f"run.boss?.def.id==={boss}")
        page.evaluate("run.damage(run.boss,10000,{kind:'test'})")
    page.wait_for_selector("#shell[data-screen=report]")
    snap(page, "report")
    action(page, "menu")
    action(page, "scores")
    assert "Boss-Rush" in page.locator("#panel").inner_text()
    action(page, "menu")
    action(page, "survival")
    action(page, "launch")
    page.wait_for_function("run.mode==='survival'")
    page.keyboard.press("Escape")
    action(page, "quit")
    action(page, "campaign")
    assert page.locator("[data-level]:disabled").count()==11
    action(page, "mission")
    action(page, "launch")
    page.wait_for_function("run.mode==='campaign'")
    page.evaluate("run.progress=3")
    page.wait_for_function("!!run.checkpoint")
    watch(page)
    action(page, "start")
    action(page, "checkpoint")
    page.wait_for_function("run.progress===3")
    page.evaluate("run.progress=6")
    page.wait_for_selector("#shell[data-screen=report]")
    watch(page)
    action(page, "campaign")
    assert page.locator("[data-level]:disabled").count()==10
    action(page, "menu")
    action(page, "exit")
    page.wait_for_url("**/index.html#spiele")
    target=page.locator('.projects [data-category="action"][data-game="heli-ted"]')
    assert target.count()==1
    assert target.locator("img").evaluate("async i=>{i.loading='eager';await i.decode();const bitmap=await createImageBitmap(i);return bitmap.width/bitmap.height===16/9}")
    assert target.locator("a").get_attribute("href")=="heli-ted/index.html"


if __name__ == "__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),Site)
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as api:
        browser=api.chromium.launch(channel="chrome")
        ultra_profile(browser, False)
        ultra_profile(browser, True)
        factory(browser, False)
        factory(browser, True)
        desktop=browser.new_page()
        for size in [(1920,1080),(1024,768),(1366,768)]:
            layout(desktop,*size,False)
        mouse_controls(desktop)
        render_assets(desktop)
        modes(desktop)
        arcade_storage(desktop)
        phone=browser.new_page(has_touch=True,is_mobile=True)
        for size in [(360,800),(390,844),(768,1024),(667,375),(844,390)]:
            layout(phone,*size,True)
            if size in [(390,844),(844,390)]:
                mobile_controls(phone)
        browser.close()
    server.shutdown()
    assert not ERRORS,ERRORS
    print("HELI TED: 8 layouts, mouse, keyboard, vertical multitouch, flyby, triple jump, 24 guns, modes, v1 storage, medals, variants and catalog OK")

