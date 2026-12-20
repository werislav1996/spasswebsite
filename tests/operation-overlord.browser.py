"""Local Chrome/Playwright integration and campaign run. Run from any directory."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get("OVERLORD_SHOTS")


class GameServer(ThreadingHTTPServer):
    # Chrome opens several connections at once for the ES module graph on Windows.
    request_queue_size = 128


class Files(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # Tests deliberately reload/close pages during optional media requests.
            pass

    def log_message(self, *args):
        pass


def run(browser, url):
    errors = []

    def open_game(width, height, mobile=False, from_disk=False):
        page = browser.new_page(viewport=dict(width=width, height=height),
                                is_mobile=mobile, has_touch=mobile)
        page.set_default_timeout(30000)
        if from_disk:
            page.goto((ROOT / "index.html").as_uri())
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text[:400] + str(m.location)) if m.type == "error" else None)
        page.add_init_script("""const start=AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start=function(...args){
            if(this.buffer?.duration>200&&args.length===3)window.spoken=args.slice(1);
            return start.apply(this,args);
          };
          window.pings=0;
          const play=OscillatorNode.prototype.start;
          OscillatorNode.prototype.start=function(...args){
            if(this.frequency.value===1830)window.pings++;
            return play.apply(this,args);
          };""")
        if from_disk:
            page.click('a.primary[data-view="spiele"]')
            page.click('a[href="operation-overlord/index.html"]')
            page.wait_for_url((ROOT / "operation-overlord/index.html").as_uri())
        else:
            page.goto(url)
            page.wait_for_function("!!window.overlord || !!document.querySelector('dialog[open]')")
            assert page.evaluate("!!window.overlord"), errors
        page.evaluate("document.fonts.ready")
        return page

    def evaluate(code):
        return page.evaluate("async ()=>{const g=window.overlord;" + code + "}")

    def screenshot(name):
        if OUT:
            dest = Path(OUT) / (name + ".jpg")
            dest.parent.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=dest, type="jpeg", quality=89)

    page = open_game(1366, 768)
    print("Handling", evaluate("return (await import('/tests/operation-overlord-handling.js')).handling(g)"), flush=True)
    assert not errors, errors
    page.close()

    # The viewer uses the same rig as the campaign. Check both its standalone bundle and module.
    for local in [True, False]:
        page = open_game(1280, 800, from_disk=local)
        page.click("#tedPreview")
        page.wait_for_selector('#portrait[data-ready="true"]')
        page.evaluate("document.fonts.ready")
        assert page.is_hidden("#failure")
        if local:
            screenshot("17-general-ted")
        for angle in ["-90", "180", "0"]:
            page.click(f'[data-angle="{angle}"]')
        page.uncheck("#helmet")
        page.check("#talk")
        page.click("#turn")
        assert page.get_attribute("#turn", "aria-pressed") == "true"
        page.locator("#zoom").press("ArrowRight")
        assert int(page.input_value("#zoom")) > 100
        for pose in ["move", "sneak", "jump", "wave", "rear", "scan", "flinch", "prone", "sit", "groom", "dinner"]:
            page.select_option("#pose", pose)
            page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
        assert page.is_disabled("#helmet")
        page.click("#reset")
        assert page.is_checked("#helmet") and not page.is_checked("#talk")
        assert page.input_value("#pose") == "watch" and page.input_value("#zoom") == "100"
        for width, height in [(844, 390), (390, 844)]:
            page.set_viewport_size(dict(width=width, height=height))
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.click('[data-angle="-90"]')
        page.click("header a")
        page.wait_for_selector("#new")
        assert not errors, errors
        page.close()
    print("Ted viewer, local bundle and HTTP module, controls and viewport changes passed.", flush=True)

    # Real file:// navigation, without a test API or relaxed browser security.
    page = open_game(1280, 720, from_disk=True)
    assert page.is_disabled("#continue")
    for button, control in [("help", "dl"), ("config", "#quality"), ("arsenal", "#model"),
                            ("chapters", ".row")]:
        page.click("#" + button)
        page.wait_for_selector("dialog[open] " + control)
        page.keyboard.press("Escape")
    page.click("#sound")
    assert "Musik aus" in page.text_content("#sound")
    page.click("#new")
    page.click("dialog .action")
    page.wait_for_selector("#skip")
    page.wait_for_function("!!window.spoken")
    page.keyboard.press("Enter")
    beach = "document.querySelector('#chapter').textContent.startsWith('02')"
    page.wait_for_function(beach)
    page.keyboard.press("Tab")
    page.wait_for_selector("#field")
    page.reload()
    page.click("#continue")
    page.wait_for_function(beach)
    assert page.is_visible("#hud") and page.is_hidden("#menu")
    # Play both new drills and enter the new night mission using the packaged file.
    page.reload()
    page.click("#drills")
    page.select_option("#rangeGun", "mp40")
    page.click("#playRange")
    page.wait_for_function("document.querySelector('#ammo small').textContent.includes('MP 40')")
    page.reload()
    page.click("#drills")
    page.click("#survive")
    page.wait_for_function("document.querySelector('#chapter').textContent.includes('Letzter Posten')")
    page.reload()
    page.click("#slots")
    page.locator("#slotsList button").nth(1).click()
    page.click("#chapters")
    page.locator("dialog .row").nth(9).click()
    page.click("dialog .action")
    page.wait_for_selector("#skip")
    page.keyboard.press("Enter")
    page.wait_for_function("document.querySelector('#chapter').textContent.startsWith('10')")
    page.reload()
    page.click("#slots")
    page.locator("#slotsList button").first.click()
    page.click("#continue")
    page.wait_for_function(beach)
    assert not errors, errors
    page.close()
    print("Local file launch, menus, speech and resume passed", flush=True)

    page = open_game(1280, 720)
    assert page.is_disabled("#continue")
    screenshot("01-menue")
    page.click("#help")
    assert "Nachladen" in page.text_content("dialog")
    page.keyboard.press("Escape")
    page.click("#config")
    for q in range(4):
        page.select_option("#quality", str(q))
        assert evaluate("return g.opts.quality") == q
    page.select_option("#quality", "1")
    page.keyboard.press("Escape")
    page.click("#arsenal")
    assert page.locator("#model option").count() == 19
    for i in [0, 6, 13, 18]:
        page.select_option("#model", str(i))
        assert page.locator("#display").evaluate("c=>c.width") > 0
    page.keyboard.press("Escape")
    page.click("#chapters")
    assert page.locator("dialog .row").count() == 12
    page.keyboard.press("Escape")
    for index in range(12):
        page.click("#chapters")
        page.locator("dialog .fileRow").nth(index).click()
        page.wait_for_function("document.querySelector('.dossier img')?.naturalWidth > 0")
        assert page.is_visible('#brief') and page.locator('#difficulty option').count() == 4
        if index == 4:
            screenshot("18-missionsakte")
        page.keyboard.press("Escape")
    page.click("#diary")
    assert 'Überfahrt' in page.text_content("dialog")
    page.keyboard.press("Escape")
    page.click("#new")
    page.select_option("#difficulty", "0")
    page.click(".action")
    page.wait_for_function("!!window.spoken && overlord.s.t>1")
    assert evaluate("return g.s.vehicles[0].z<119&&g.s.p.z===g.s.vehicles[0].z+2")
    screenshot("02-anfahrt")
    # Compare the actual finite-state result on natural end and skip.
    assert evaluate("""
        g.frozen=true;
        const intro=JSON.parse(g.checkpoint);
        const state=()=>JSON.stringify([g.s.p,g.s.actors.slice(0,6),g.s.vehicles,g.s.ch,g.s.flags]);
        g.mission.movie(68);
        const natural=state();
        g.restore(intro);g.input.action('Enter');
        return natural===state()
    """)
    assert evaluate("""
        const {voices}=await import('./cues.js');
        const ctx=new OfflineAudioContext(1,1,22050),b=await ctx.decodeAudioData(await(await fetch('voices.mp3')).arrayBuffer());
        const data=b.getChannelData(0);
        const {dialogueCues}=await import('./dialogue.js');
        const reel=await ctx.decodeAudioData(await(await fetch('squad.mp3')).arrayBuffer());
        const pcm=reel.getChannelData(0);
        return Object.keys(dialogueCues).length>=42 &&
          Object.values(dialogueCues).every(([a,t])=>a+t<=reel.duration&&pcm.subarray(a*22050,(a+t)*22050).some(v=>Math.abs(v)>.03)) &&
          Object.values(voices).every(([a,t])=>a+t<=b.duration&&data.subarray(a*22050,(a+t)*22050).some(v=>Math.abs(v)>.03))
    """)
    evaluate("g.advance(.43);g.draw(.1)")
    screenshot("03-rampe")
    page.keyboard.down("w")
    evaluate("g.advance(3.6)")
    page.keyboard.up("w")
    assert evaluate("return g.s.step===1&&g.s.p.z<10")
    page.keyboard.press("2")
    assert evaluate("return g.s.p.slot===1")
    page.keyboard.press("1")
    evaluate("g.advance(.6)")
    # Use unaccelerated Web Audio for the last round's oscillator.
    evaluate("for(let i=0;i<8;i++){g.combat.fire();if(i<7)g.advance(.28)}")
    assert evaluate("return g.s.p.gear[0].ammo===0&&g.s.stats.pings===1&&window.pings===1")
    page.keyboard.press("r")
    evaluate("g.advance(2.3)")
    assert evaluate("return g.s.p.gear[0].ammo===8&&g.s.p.gear[0].reserve===88")
    page.mouse.down(button="right")
    assert evaluate("g.advance(.3);return g.s.p.aim>.9")
    page.mouse.up(button="right")
    for key, stance in (("c", 1), ("x", 2), ("x", 0)):
        page.keyboard.press(key)
        assert evaluate("return g.s.p.stance") == stance
    page.keyboard.press("Space")
    assert evaluate("g.advance(.24);return g.s.p.lift>.5")
    page.keyboard.press("g")
    assert evaluate("return g.s.thrown.length===1")
    assert evaluate("g.advance(2.6);return !g.s.thrown.length&&g.s.p.grenades===3")
    page.keyboard.press("Tab")
    assert page.locator("#field").is_visible()
    assert "Missionsübersicht" in page.text_content("dialog") and not evaluate("return g.playing")
    page.click("dialog .action")
    assert evaluate("return g.playing")
    page.keyboard.press("Escape")
    page.wait_for_selector("dialog[open]")
    page.click("dialog .action")
    assert evaluate("return g.playing")
    # Independent Ted. During a camera spin the clock stands still. Then Martin
    # retreats while Ted leads the first group and waits at cover.
    assert evaluate("""
        let seed=543;const original=Math.random;
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
        g.start(1,0);const a=g.s.actors[0],p=g.s.p;
        const before=JSON.stringify(a);
        for(let i=0;i<36;i++)g.input.look(2*Math.PI/(.00245*12),0);
        if(before!==JSON.stringify(a))return false;
        const z=p.z;g.input.dz=1;g.advance(.25);g.input.dz=0;
        if(p.z<=z||a.z>=14.15||a.speed<=0)return false;
        const actions=new Set();
        g.input.action('KeyX');
        for(let i=0;i<150;i++){g.advance(.2);actions.add(a.pose)}
        Math.random=original;
        if(a.z>=-15||a.z<=-22||!actions.has('wave')||!actions.has('move')||g.s.step!==0)
          throw Error(JSON.stringify({z:a.z,actions:[...actions],step:g.s.step,t:g.s.t,hp:p.hp}));
        return a.z< -15&&a.z> -22&&actions.has('wave')&&actions.has('move')&&g.s.step===0
    """)
    assert evaluate("""
        const w=g.world;return !w.sight({x:10,y:7.4,z:-360},{x:10,y:7.4,z:-369})&&
        w.sight({x:10,y:11,z:-360},{x:10,y:11,z:-369})&&
        !w.sight({x:-18,y:7,z:-932},{x:-29,y:7,z:-932})
    """)
    print("Menu, speech, intro, controls, cover, Garand and Ted passed.", flush=True)
    evaluate("g.start(4,0);g.input.action('KeyE');g.advance(.8);g.draw(.1)")
    assert evaluate("return g.s.mount==='nest'&&g.s.transition===null")
    screenshot("04-mg42")
    assert evaluate("""
        const p=g.s.p;g.input.look(1e3,-1e3);if(p.yaw>1.091||p.pitch>.421)return false;
        g.input.look(-2e3,2e3);if(p.yaw< -1.091||p.pitch<-.291)return false;
        g.input.action('KeyE');g.advance(.8);if(g.s.mount)return false;
        g.input.action('KeyE');g.advance(.8);return g.s.mount==='nest'
    """)
    assert evaluate("""
        const k=g.s.guns.nest;g.input.fire=true;g.advance(5.1);g.input.fire=false;
        if(!k.hot||k.ammo>=50)return false;
        g.advance(5.3);if(k.hot)return false;
        g.input.action('KeyR');g.advance(4.1);return k.ammo===100&&k.reserve<500
    """)
    assert evaluate("""
        const s=g.s;
        for(let i=0;i<75&&!s.delivery&&g.playing;i++)g.advance(1);
        return s.delivery&&s.phase===1&&s.guns.nest.reserve>500&&s.mount==='nest'
    """)
    evaluate("g.mission.save();g.combat.hurt(g.s.p,1e4);g.advance(.1)")
    assert "gefallen" in page.text_content("dialog")
    page.click("dialog .action")
    assert evaluate("return g.s.mount==='nest'&&g.s.p.hp>0&&g.s.stats.retries===1")
    saved = evaluate("return JSON.parse(localStorage.getItem('overlord.campaign.v1'))")
    page.reload()
    page.wait_for_function("!!window.overlord")
    evaluate("g.frozen=true")
    page.click("#continue")
    assert evaluate("return g.s") == saved
    page.keyboard.press("Tab")
    page.get_by_role("button", name="Martins Tagebuch").click()
    assert "Drei Kerben" in page.text_content("dialog")
    page.keyboard.press("Escape")
    assert page.is_visible("#field")
    print("MG traverse, mount, heat, reload, resupply, death, checkpoint and reload passed.", flush=True)
    # These captures stage the camera for inspection. The separate route below walks between objectives.
    if OUT:
        for name, script in [
            ("04b-laufgraben", "g.start(3,0);g.s.step=2;g.s.dialog=null;Object.assign(g.s.p,{x:4,y:g.world.floor(4,-162),z:-162,pitch:.14});"),
            ("05-batterie", "g.start(5,0);g.s.step=3;g.s.dialog=null;Object.assign(g.s.p,{x:-7,y:6,z:-419,yaw:-.69});"),
            ("06-flak", "g.start(5,0);Object.assign(g.s.p,{x:0,z:-449});g.s.step=5;g.mission.enter();g.input.action('KeyE');g.advance(6);"),
            ("07-jeep", "g.start(6,0);g.advance(10);Object.assign(g.s.p,{x:0,z:-487});g.input.action('KeyE');g.advance(25);"),
            ("08-dorf", "g.start(7,0);g.advance(2.25);"),
            ("08b-kirchturm", "g.start(7,0);g.s.step=2;g.s.dialog=null;Object.assign(g.s.p,{x:-19,y:13.2,z:-965,pitch:-.19});"),
            ("09-bruecke", "g.start(8,0);Object.assign(g.s.p,{x:1,y:6,z:-1054});g.input.action('KeyE');g.advance(1.5);"),
            ("10-landgut", "g.start(9,0);g.s.step=4;g.s.dialog=null;Object.assign(g.s.p,{x:3,z:-1224,y:6});"),
            ("13-nacht", "g.start(10,0);g.advance(10);"),
            ("14-gewitter", "g.start(11,0);g.advance(8);"),
            ("15-schiessstand", "g.drill('range','garand',0);g.advance(.85);"),
            ("16-posten", "g.drill('survival','thompson',0);g.advance(24);"),
            ("11-feldration", "g.start(9,0);g.s.step=6;g.mission.enter();g.advance(9);"),
        ]:
            evaluate(script+"g.s.info=null;g.draw(.16)")
            page.wait_for_timeout(130)
            evaluate("g.draw(.03)")
            screenshot(name)
    page.close()
    page = open_game(844, 390, True)
    page.tap("#new")
    page.tap(".action")
    page.tap("#skip")
    page.wait_for_function("overlord.s.ch===1")
    page.tap("[data-code=Aim]")
    page.tap("[data-code=Fire]")
    assert evaluate("return g.input.aim&&g.s.stats.shots>0")
    page.tap("[data-code=KeyC]")
    assert evaluate("return g.s.p.stance===1")
    cd = page.context.new_cdp_session(page)
    box = page.locator("#stick").bounding_box()
    x, y = box["x"]+box["width"]/2, box["y"]+box["height"]/2
    cd.send("Input.dispatchTouchEvent", {"type":"touchStart", "touchPoints":[dict(x=x,y=y), dict(x=490,y=170)]})
    cd.send("Input.dispatchTouchEvent", {"type":"touchMove", "touchPoints":[dict(x=x,y=y-45), dict(x=570,y=183)]})
    page.wait_for_timeout(700)
    cd.send("Input.dispatchTouchEvent", {"type":"touchEnd", "touchPoints":[]})
    assert evaluate("return g.s.p.z<19.9&&g.s.p.yaw>.1")
    screenshot("12-mobil")
    evaluate("g.frozen=true;g.start(10,0);g.input.action('Enter');g.s.step=1;g.draw(.02)")
    page.tap("#powerChoice")
    assert evaluate("g.draw(.02);return g.s.detour==='light' && document.querySelector('#task').innerText.includes('Verteiler')")
    page.tap("#powerChoice")
    assert evaluate("return !g.s.detour && !g.s.choices")
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(170)
    page.tap("[data-code=Escape]")
    assert not evaluate("return g.playing")
    page.close()
    assert not errors, errors
    print("Landscape, portrait and simultaneous touch move/look passed.", flush=True)
    page = open_game(1280, 720)
    page.click("#config")
    page.check("#fps")
    page.locator("#fov").fill("87")
    page.locator("#resolution").fill("75")
    page.get_by_role("button", name="Tastenbelegung").click()
    page.click('button[data-key="KeyE"]')
    page.keyboard.press("u")
    assert evaluate("return g.opts.bindings.KeyU==='KeyE' && g.opts.bindings.KeyE==='KeyU'")
    page.reload()
    assert evaluate("return g.opts.fps && g.opts.fov===87 && g.opts.resolution===75 && g.opts.bindings.KeyU==='KeyE'")
    for slot in (1, 2, 3):
        page.click("#slots")
        page.locator("#slotsList button").nth(slot-1).click()
        assert page.is_disabled("#continue")
        page.click("#chapters")
        page.locator("dialog .row").nth(slot).click()
        assert page.locator("#brief").is_visible()
        page.click("dialog .action")
        page.wait_for_selector("#hud")
        page.reload()
        assert page.is_enabled("#continue")
    assert evaluate("""const {read,slotKey}=await import('./campaign.js');
        return [1,2,3].every(i=>read(slotKey(i)).ch===i)""")
    page.click("#drills")
    page.click("#playRange")
    page.wait_for_selector("#fpsMeter")
    assert evaluate("return g.renderer.cam.fov===87 && g.renderer.r.getPixelRatio()===.75")
    page.keyboard.press("u")
    page.select_option("#rangeGun", "bar")
    page.click("dialog .action")
    assert evaluate("return g.s.p.gear[0].id==='bar'")
    page.keyboard.press("Tab")
    page.get_by_role("button", name="Hauptmenü").click()
    page.click("#drills")
    page.click("#survive")
    assert evaluate("return g.s.activity.mode==='survival'")
    page.add_script_tag(path=str(ROOT / "tests/operation-overlord-v2.js"))
    print("Expansion", evaluate("return await checkExpansion(g)"), flush=True)
    assert not errors, errors
    page.close()
    # Use the real actor, simulation and scene. Only this page contains the artificial test obstacle.
    page = open_game(1120, 665)
    assert evaluate("""
        g.frozen=true; g.start(0,0); g.draw(.03);
        const model=g.renderer.scene.getObjectByName('General Ted'), part=id=>model.getObjectByName(id);
        const ears=[],paws=[];
        model.traverse(o=>{ if(/^ear-?1$/.test(o.name))ears.push(o);
                            if(o.name.endsWith('Paw'))paws.push(o); });
        if(ears.length!==2 || paws.length!==4 || !part('helmet').visible || !part('chinstrap').visible)return false;
        const tail=part('tail').geometry.attributes.position;
        const before=tail.getX(tail.count-1);
        g.advance(1.35);g.draw(.03);
        if(part('jaw').rotation.x<.1 || before===tail.getX(tail.count-1))return false;
        // The patrol now reaches the first wave at 13.5 s on the 68 s crossing.
        g.advance(15);g.draw(.03);
        return part('fore1Paw').position.y>.5 && part('hind1Paw').position.y<.08 &&
               part('radio') && !!part('optics') && part('skull').children.every(c=>!c.material?.map)
    """)
    assert evaluate("""
        g.start(9,0);const s=g.s,a=s.actors[0],w=g.world;
        s.actors=[a];Object.assign(a,{x:0,z:-1110,y:w.floor(0,-1110),advance:{x:0,z:-1128},think:0,dest:null,path:[]});
        w.add(0,6.37,-1111.43,2,.74,.3,'vault-test',0,'sand');
        g.advance(.34);
        if(!a.leap || a.y<6.8 || Math.abs(a.z+1111.43)>.1)return false;
        g.advance(.4);
        return !a.leap && a.z< -1112 && Math.abs(a.y-w.floor(a.x,a.z))<.001
    """)
    assert evaluate("""
        g.start(9,0); const s=g.s; Object.assign(s.p,{x:-5,y:6,z:-1254});s.step=6;g.mission.enter();g.advance(.4);g.draw(.03);
        const model=g.renderer.scene.getObjectByName('General Ted'), part=id=>model.getObjectByName(id);
        const helmet=part('helmet'),skull=part('skull');
        if(helmet.position.distanceTo(skull.position)>.01)return false;
        g.advance(6.5);g.draw(.03);const sniff=skull.position.y;
        g.advance(2.2);g.draw(.03);
        const tail=part('tail').geometry.attributes.position;
        return helmet.visible && !part('chinstrap').visible && helmet.position.y<0 && helmet.position.x>.6 &&
           skull.position.y>sniff+.08 && skull.rotation.y<-.5 && Math.abs(part('ear1').rotation.z)>.5 &&
           tail.getY(tail.count-1)<-.3 && s.dialog.who==='Ted'
    """)
    assert not errors, errors
    page.close()
    print("Ted rig, voice, independent jump and field ration scene passed.", flush=True)

    page = open_game(1120, 665)
    page.add_script_tag(path=str(ROOT / "tests/operation-overlord-cinematic.js"))
    print("Decisions", evaluate("return await routeChoices(g)"), flush=True)
    print("Cinematic", evaluate('''
        let n=543; Math.random=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
        return await checkCinematic(g)
    '''), flush=True)
    assert evaluate("""
        g.start(8,0); const s=g.s;
        Object.assign(s.p,{x:1,y:6,z:-1053});s.step=2;s.flags.evacSafe=true;s.broken.wall=true;s.broken.roof=true;
        g.mission.enter();g.advance(3.1);g.draw(.02);
        return s.movie==='crossing' && s.actors.filter(a=>a.id.startsWith('crossing') && a.z<-1067).length===4
    """)
    screenshot("19-uebergang")
    assert evaluate("""
        g.advance(5.3);
        return !g.s.movie && g.s.step===2 && g.s.actors.filter(a=>a.id.startsWith('crossing') && a.z<-1085).length===4
    """)
    assert not errors, errors
    page.close()

    page = open_game(960, 540)
    print("Cover", evaluate("""g.frozen=true;g.start(1,1);
      return (await import('/tests/operation-overlord-cover.js')).coverChecks(g)"""), flush=True)
    print("Mounts", evaluate("return await (await import('/tests/operation-overlord-mounts.js')).testMounts(g)"), flush=True)
    print("Konvoi", evaluate("return await (await import('/tests/operation-overlord-convoy.js')).testConvoy(g)"), flush=True)
    print("Night", evaluate("return await (await import('/tests/operation-overlord-night.js')).nightChecks(g)"), flush=True)
    print("Inland", evaluate("return await (await import('/tests/operation-overlord-inland.js')).testInland(g)"), flush=True)
    print("Landmarks", evaluate("return (await import('/tests/operation-overlord-landmarks.js')).landmarkChecks(g)"), flush=True)
    print("Recovery", evaluate("return await (await import('/tests/operation-overlord-landing.js')).recoveryChecks(g)"), flush=True)
    print("Beach", evaluate("return await (await import('/tests/operation-overlord-landing.js')).beachChecks(g)"), flush=True)
    assert not errors, errors
    page.close()
    for route in ("west", "east", "stealth"):
        page = open_game(960, 540)
        page.add_script_tag(path=str(ROOT / "tests/operation-overlord-route.js"))
        report = evaluate(f"return await (await import('/tests/operation-overlord-inland.js')).patrol(g, '{route}')")
        print("Patrol", report, flush=True)
        assert not errors, errors
        page.close()
    for detours in ("false", "true"):
        # A fresh page isolates deterministic AI randomness from the renderer and screenshots.
        page = open_game(960,540)
        page.add_script_tag(path=str(ROOT / "tests/operation-overlord-route.js"))
        page.add_script_tag(path=str(ROOT / "tests/operation-overlord-cinematic.js"))
        result = evaluate('''
            let n=543; Math.random=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
            return await campaignCheckpoints(g, DETOURS)
        '''.replace('DETOURS', detours))
        print("Route", result, flush=True)
        assert all(result[k] for k in ["finished","radio","support","bridge","family","railway","mission","power"])
        assert result["stats"]["planes"] >= 3
        assert result["visited"] == 62 and result["journal"] == 12
        assert result["goals"] == 64 and result["phases"] == 9
        assert not errors, errors
        page.close()


if __name__ == "__main__":
    with GameServer(("127.0.0.1", 0), Files) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        options = {"args": ["--enable-unsafe-swiftshader"]}
        try:
            chrome = playwright.chromium.launch(channel="chrome", **options)
        except Exception as exc:
            print("Chrome nicht verfügbar, verwende Playwright Chromium", exc, flush=True)
            chrome = playwright.chromium.launch(**options)
        try:
            run(chrome, f"http://127.0.0.1:{server.server_port}/operation-overlord/?test")
        finally:
            chrome.close()
            server.shutdown()
