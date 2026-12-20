"""Reproduzierbarer Chrome-Test. Alle HTTP-Antworten stammen aus dem lokalen Checkout."""
import argparse
import json
import mimetypes
from pathlib import Path
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument("--assets", type=Path, help="Optionaler Stamm für Katalogbestand im Arbeitsverzeichnis")
args.add_argument("--evidence", type=Path)
args.add_argument('--benchmark',action='store_true',help='Nur WebGL-Messung mit laufender Simulation ausführen')
args.add_argument("--campaign",action="store_true",help="Nur die beschleunigte Kampagne mit Teststeuerung ausführen")
opt = args.parse_args()
root = Path(__file__).resolve().parents[2]
roots = [root] + ([opt.assets.resolve()] if opt.assets else [])
base = "http://localhost/spasswebsite/"
errors = []

def serve(route):
    url = urlparse(route.request.url)
    if url.netloc != "localhost" or not url.path.startswith("/spasswebsite/"):
        return route.fulfill(status=404)
    name = unquote(url.path.removeprefix("/spasswebsite/"))
    if not name or name.endswith("/"):
        name += "index.html"
    for directory in roots:
        path = (directory / name).resolve()
        if path.is_relative_to(directory) and path.is_file():
            mime = "application/javascript" if path.suffix in ('.js','.mjs') else mimetypes.guess_type(name)[0]
            return route.fulfill(path=path,content_type=mime or "application/octet-stream")
    errors.append("Fehlt: " + name)
    route.fulfill(status=404)

def page(browser, touch=False):
    s = browser.new_page(viewport={"width":844 if touch else 1366, "height":390 if touch else 768},
                         has_touch=touch, is_mobile=touch)
    s.route("**/*",serve)
    s.on("pageerror",lambda e: errors.append(str(e)))
    s.on("console",lambda e: errors.append(e.text[:250]) if e.type=="error" else None)
    s.set_default_timeout(15000)
    return s

def shot(s,name):
    if opt.evidence:
        s.screenshot(path=opt.evidence/(name+".jpg"),quality=94)

def click(s,key):
    s.locator('[data-do="'+key+'"]').click()

def saved(s):
    return s.evaluate("JSON.parse(localStorage.getItem('tedolution.v1'))")

def test_catalog(s):
    s.goto(base)
    card = s.locator('.projects [data-category=action][data-game=tedolution]')
    assert card.count() == 1
    s.locator('#search-input').fill("Aurelis IX")
    card.wait_for(state="visible")
    card.locator(".save").click()
    assert s.evaluate("JSON.parse(localStorage['nassfutter.favorites']).includes('tedolution')")
    card.scroll_into_view_if_needed()
    s.wait_for_function("document.querySelector('.projects [data-game=tedolution] img').naturalWidth>0")
    shot(s,"katalog")
    card.locator("a").click()
    s.wait_for_url(base+"tedolution/index.html")
    s.locator("[data-do=new]").wait_for()
    assert s.evaluate("JSON.parse(localStorage['nassfutter.recent'])[0]==='tedolution'")
    assert s.evaluate("typeof window.ted==='undefined'")
    print("Katalog, Suchbegriff, Favorit, Verlauf und Einstieg im Unterpfad OK")

def test_release(s):
    s.add_init_script("HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('test'))")
    s.evaluate("()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('test'))}")
    click(s,"settings")
    assert s.locator('#quality').input_value()=='-1'
    s.select_option('#quality','3')
    assert saved(s)['options']['quality']==3
    s.locator("input#damage").check()
    assert saved(s)['options']['damage']
    click(s,"layout")
    fire=s.locator("#touch [data-action=fire]")
    def drag_fire():
        box=fire.bounding_box()
        s.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        s.mouse.down()
        s.mouse.move(908,445,steps=8)
        s.mouse.up()
    drag_fire()
    assert s.locator('#selectedAction').inner_text().lower()=='feuer'
    shot(s,'tasten')
    click(s,'saveLayout')
    positions=saved(s)['options']['positions']
    assert list(positions)==['fire'] and abs(positions['fire'][0]-66.47)<1
    s.reload()
    click(s,'settings')
    assert s.locator('#quality').input_value()=='3'
    s.select_option('#quality','-1')
    click(s,'layout')
    box=fire.bounding_box()
    assert abs(box['x']+box['width']/2-908)<2 and abs(box['y']+box['height']/2-445)<2
    click(s,'resetLayout')
    click(s,'cancelLayout')
    assert saved(s)['options']['positions']==positions
    click(s,'layout')
    click(s,'resetLayout')
    click(s,'saveLayout')
    assert not saved(s)['options']['positions']
    click(s,"back")
    click(s,"armory")
    click(s,'compare')
    s.select_option("#compareSelect","2")
    assert s.locator('#compareTable thead th').all_text_contents()[1:]==['Judicator','Vesper']
    assert s.locator('#compareTable .wins').count()>=2
    s.locator('#compareTable').scroll_into_view_if_needed()
    shot(s,'vergleich')
    s.locator('#takeCompared').click()
    assert s.locator('#primary').input_value()=='2'
    assert s.locator('#compareTable thead th').all_text_contents()[1:]==['Vesper','Judicator']
    click(s,'compare')
    print("Layout verschoben, geladen, verworfen und zurückgesetzt. Waffenvergleich und Ausrüsten OK")
    click(s,"back")
    click(s,"new")
    s.select_option("#difficulty","0")
    click(s,"begin")
    s.locator("#skip").click()
    s.locator("#hud").wait_for()
    cp=saved(s)["checkpoint"]
    assert cp["chapter"]==0 and cp["difficulty"]==0 and cp["state"]["squad"][0]["primary"]==2
    s.keyboard.down("w")
    s.wait_for_timeout(520)
    s.keyboard.up("w")
    s.keyboard.press("Escape")
    click(s,"settings")
    click(s,"back")
    click(s,"home")
    s.reload()
    click(s,"continue")
    s.locator("#hud").wait_for()
    assert "Vesper" in s.locator("#weapon").inner_text().title()
    s.keyboard.press("Escape")
    click(s,"retry")
    s.locator("#hud").wait_for()
    assert saved(s)["checkpoint"]==cp
    print("Rekrut, Waffenwahl, Pause, Neuladen und Kontrollpunkt OK")
    # Kontrollpunkt vor der letzten Konsole in diesem leeren Testprofil. Kein Zeitnachweis.
    s.evaluate("""async()=>{
      const {createCombat}=await import('./combat.js');
      const {chapters}=await import('./mission.js');
      const obj=JSON.parse(localStorage['tedolution.v1']);
      const state=createCombat().snapshot();for(const u of state.squad)u.z-=94;
      obj.checkpoint={state,difficulty:1,seconds:0,chapter:6,index:chapters[6].length-1,runKills:0};
      localStorage['tedolution.v1']=JSON.stringify(obj)
    }""")
    s.reload()
    click(s,"continue")
    s.wait_for_function("document.querySelector('#prompts').textContent.includes('Orbital')")
    assert not saved(s)["wins"]
    s.keyboard.press("e")
    s.locator("#skip").wait_for()
    s.wait_for_timeout(1800)
    shot(s,"finale-geschuetze")
    s.locator("#skip").click()
    assert saved(s)["wins"]==1 and not saved(s)["checkpoint"]
    shot(s,"freischaltung")
    s.reload()
    assert not s.locator('[data-do=continue]').is_enabled()
    click(s,"horde")
    s.select_option("#arena","3")
    click(s,"begin")
    s.wait_for_function("document.querySelector('#chapter').textContent.includes('Horde')")
    assert not saved(s)["checkpoint"]
    shot(s,"horde")
    s.keyboard.press("Escape")
    click(s,"home")
    s.reload()
    click(s,'records')
    s.select_option('#recordArena','3')
    assert s.locator('#arenaStats tbody tr').count()==11
    assert saved(s)['arenas']['3']['totals']['attempts']==1
    s.select_option('#recordArena','6')
    assert 'keinen Einsatz' in s.locator('#arenaStats').inner_text()
    click(s,'back')
    s.locator("nav a").click()
    s.wait_for_url(base+"index.html")
    print("Finalkonsole mit Testspielstand, einfache Belohnung, Horde und Rücklink OK")

def test_debug(s):
    original=saved(s)
    s.goto(base+"tedolution/?dev&chapter=1")
    s.wait_for_function("window.ted?.sim?.time>.1")
    s.evaluate("ted.god=true;ted.stats=false")
    s.mouse.move(640,365)
    s.mouse.down(button="right")
    s.mouse.down()
    s.wait_for_timeout(460)
    assert s.evaluate("ted.sim.player.aim && ted.sim.player.ammo<30")
    s.mouse.up()
    s.mouse.up(button="right")
    s.wait_for_timeout(300)
    remaining=s.evaluate("ted.sim.player.ammo")
    s.wait_for_timeout(500)
    assert s.evaluate("!ted.sim.player.aim && ted.sim.player.ammo")==remaining
    s.keyboard.press("Escape")
    before=s.evaluate("ted.sim.time")
    s.wait_for_timeout(300)
    assert s.evaluate("ted.sim.time")==before
    click(s,"play")
    s.evaluate("ted.jump(1,4);ted.sim.player.x=6")
    s.wait_for_function("ted.mission.context")
    s.keyboard.press("e")
    s.wait_for_function("ted.mode==='supply'")
    s.select_option("#primary","7")
    click(s,"back")
    assert s.evaluate("ted.sim.player.primary===7 && ted.mission.index===5")
    s.evaluate("ted.sim.player.x=0;ted.sim.player.z=-96")
    s.wait_for_function("ted.mission.context")
    s.keyboard.press("e")
    s.wait_for_function("ted.mode==='film'")
    s.locator("#skip").click()
    assert s.evaluate("ted.mission.chapter===2 && ted.sim.player.primary===7")
    s.wait_for_function("ted.spoken>0 && ted.sections===12")
    s.wait_for_function("ted.sim.squad.some(a=>a.speech>.04)")
    print("Gleichzeitig zielen und feuern, Loslassen ohne Pointer Lock, Pause, Rüststation, Gebietswechsel OK")
    s.evaluate("""()=>{
      ted.launch(1);ted.god=true;
      const a=ted.mission.loot.items[0];ted.sim.space.place(ted.sim.player,a.x,a.z)
    }""")
    s.wait_for_function("ted.mission.context.includes('aufnehmen')")
    shot(s,'bergung')
    s.keyboard.press('e')
    s.wait_for_function("ted.sim.player.primary===3 && ted.mission.loot.items.length===4")
    assert s.evaluate("ted.mission.loot.save().join()==='0' && ted.sim.player.y>1")
    print('Begehbarer Innenraum, Höhenprofil, Aufnahme und Waffenwechsel OK')
    s.evaluate("ted.launch(1,null,4);ted.sim.player.z=-50;ted.sim.units.filter(a=>a.spec).forEach(a=>ted.sim.damage(a,ted.sim.player,5000,{weapon:8}))")
    s.wait_for_function("ted.mode==='upgrade'")
    assert s.locator("[data-do^=buff]").count()==3
    assert s.evaluate("ted.data.arenas[1].best.wave===4 && ted.data.arenas[1].totals.attempts===1 && ted.data.arenas[1].best.kills>0 && ted.data.arenas[1].best.damage>0")
    s.locator("[data-do^=buff]").first.click()
    assert s.evaluate("ted.mission.wave===5 && ted.mission.boss && Object.values(ted.sim.buffs).includes(1)")
    assert s.evaluate("Math.hypot(ted.mission.boss.x-ted.sim.player.x,ted.mission.boss.z-ted.sim.player.z)>7")
    s.keyboard.press("F2")
    s.locator("#dcoll").check()
    s.locator("#dslow").click()
    s.select_option("#dsound","2")
    s.locator("#dplay").click()
    shot(s,"entwicklung")
    assert saved(s)==original
    print("Entwicklungsmodus, getrennte Profile, kontrolliertes Wellenende, drei Verbesserungen, Elitewelle OK")
    s.keyboard.press("F2")
    s.evaluate("ted.home()")
    click(s,'records')
    s.select_option('#recordArena','1')
    assert s.locator('#arenaStats tbody tr').count()==11
    assert s.evaluate("ted.data.arenas[1].totals.attempts===1")
    s.locator('#arenaStats').scroll_into_view_if_needed()
    shot(s,'rekorde')
    s.evaluate("""()=>{
      ted.rate=1;ted.launch(1);ted.god=true;
      window.testPad={axes:[0,-1,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});
      testPad.buttons[7].pressed=true;
    }""")
    s.wait_for_function("ted.control.device==='pad' && ted.sim.player.ammo<30 && ted.sim.player.z<-.4")
    s.evaluate("testPad.buttons[9].pressed=true")
    s.wait_for_function("ted.mode==='pause'")
    s.evaluate("testPad.buttons[7].pressed=testPad.buttons[9].pressed=false;testPad.axes[1]=0")
    s.wait_for_timeout(240)
    s.evaluate("testPad.buttons[9].pressed=true")
    s.wait_for_function("ted.mode==='play'")
    s.evaluate("testPad.buttons[9].pressed=false")
    n=s.evaluate("ted.sim.player.ammo")
    now=s.evaluate('ted.sim.time')
    s.wait_for_function('(t)=>ted.sim.time-t>.42',arg=now)
    assert s.evaluate("ted.sim.player.speed<.1 && ted.sim.player.ammo")==n
    print("Simuliertes Gamepad, Laufen und Feuern, Pause und Fortsetzen ohne hängende Eingabe OK")

def test_assets(s):
    result=s.evaluate("""async()=>{
      const {voices}=await import('./voice-index.js');
      const buf=await (await fetch('./radio.bin')).arrayBuffer();
      const ac=new OfflineAudioContext(1,22050,22050);
      let rms=1,peak=0,n=0,offset=0,duration=0;
      for(const [start,sz,time] of Object.values(voices)){
        if(start!==offset)throw Error("Lücke in Sprachbank");
        const b=await ac.decodeAudioData(buf.slice(start,start+sz));
        const data=b.getChannelData(0);
        let sum=0;
        for (const x of data){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
        rms=Math.min(rms,Math.sqrt(sum/data.length));
        offset+=sz;n++;duration+=b.duration;
      }
      return {n,rms,peak,duration,complete:buf.byteLength===offset};
    }""")
    print('Sprachbank',result)
    assert result['n']==136 and result['rms']>.002 and result['complete']
    instruments=s.evaluate("""async()=>{
      const {sections}=await import('./orchestra-index.js');
      const bank=await (await fetch('./orchestra.bin')).arrayBuffer();
      const ac=new OfflineAudioContext(2,44100,44100);
      const values=[];
      for(const [key,[start,len]] of Object.entries(sections)){
        const b=await ac.decodeAudioData(bank.slice(start,start+len));
        if(!b.getChannelData(0).some(v=>Math.abs(v)>.01))throw Error('Stille bei '+key);
        values.push(key);
      }
      return values;
    }""")
    assert len(instruments)==12
    print('Orchester dekodiert',instruments)
    s.goto(base+"tedolution/tests/characters.html")
    s.wait_for_function("!!document.body.dataset.status",timeout=60000)
    print(s.locator('#log').inner_text())
    assert s.evaluate("document.body.dataset.status==='pass'")

def test_touch(s):
    s.goto(base+"tedolution/?dev&chapter=1")
    s.wait_for_function("window.ted?.sim?.time>.1")
    s.evaluate("ted.god=true;ted.stats=false")
    cdp=s.context.new_cdp_session(s)
    def send(t,pts):
        cdp.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":[{"id":i+1,"x":x,"y":y} for i,(x,y) in enumerate(pts)]})
    pos=[(115,280),(500,214),(768,269)]
    for i in range(1,4):
        send("touchStart",pos[:i])
    send("touchMove",[(115,215),(552,221),pos[2]])
    s.wait_for_timeout(760)
    state=s.evaluate("[ted.sim.player.z,ted.control.yaw,ted.sim.player.ammo,ted.control.device,ted.audio?.state]")
    print("Multitouch",state)
    assert state[0]<-.35 and abs(state[1])>.05 and state[2]<30 and state[3]=="touch"
    shot(s,"multitouch")
    send("touchCancel",[])
    s.wait_for_timeout(480)
    n=s.evaluate("ted.sim.player.ammo")
    s.wait_for_timeout(370)
    assert s.evaluate("ted.sim.player.ammo")==n and s.evaluate("ted.sim.player.speed<.1")
    print("Drei gleichzeitige Berührungen und Abbruch in Chrome-Emulation OK")
    s.evaluate("ted.home()")
    click(s,'settings')
    click(s,'layout')
    click(s,'moveBar')
    assert s.locator('.editBar').bounding_box()['y']>220
    fire=s.locator('#touch [data-action=fire]')
    box=fire.bounding_box()
    send("touchStart",[(box['x']+box['width']/2,box['y']+box['height']/2)])
    send("touchMove",[(450,95)])
    send("touchEnd",[])
    shot(s,'tasten-mobil')
    box=fire.bounding_box()
    assert abs(box['x']+box['width']/2-450)<3 and abs(box['y']+box['height']/2-95)<3
    click(s,'saveLayout')
    click(s,'back')
    s.evaluate("ted.launch(1)")
    s.wait_for_function("ted.sim.time>.2")
    send('touchStart',[(450,95)])
    s.wait_for_function('ted.sim.player.ammo<30')
    send('touchEnd',[])
    print("Verschobene Feuertaste im laufenden Spiel per Touch ausgelöst")

def test_quality(s):
    s.goto(base+'tedolution/?dev&chapter=1')
    s.wait_for_function("window.ted?.sim?.time>.1")
    result=s.evaluate("""()=>{
        const {engine:e,data:{options:o}}=ted, out=[e.quality];
        // Build the next district in Automatic before committing the change.
        const idle=window.requestIdleCallback;
        window.requestIdleCallback=fn=>fn();
        try{e.prepare(2)}finally{window.requestIdleCallback=idle}
        o.quality=3;ted.launch(2);
        const light=e.world.root.children.find(v=>v.isDirectionalLight&&v.castShadow);
        out.push(e.quality,e.scale,light.shadow.mapSize.x,light.shadow.autoUpdate);
        const world=e.world;
        ted.launch(2);
        out.push(e.world===world,e.quality,e.scale);
        o.quality=0;ted.launch(2);
        out.push(e.quality,e.renderer.shadowMap.enabled);
        return out;
    }""")
    assert result==[1,3,1,2048,True,True,3,1,0,False],result
    print("Touch · vorbereitete Welt, Ultra, Wiedereinstieg und Niedrig",result)

def benchmark(s):
    s.goto(base+'tedolution/?dev&chapter=1')
    s.wait_for_function("window.ted?.sim?.time>.1")
    s.evaluate('ted.god=true;ted.stats=false')
    s.wait_for_function("ted.sim.time>1.6")
    renderer=s.evaluate("""()=>{
      const gl=ted.engine.renderer.getContext();
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    }""")
    print('WebGL', renderer)
    frames=s.evaluate("""async()=>{
      const a=[], start=ted.sim.time;
      let t=await new Promise(requestAnimationFrame);
      const end=t+6000;
      while(t<end){
        const x=await new Promise(requestAnimationFrame);
        if(ted.mode!=='play')throw Error('Messung ausserhalb der Mission');
        const {render,memory}=ted.engine.renderer.info;
        a.push([x-t,render.calls,render.triangles,ted.engine.scale,ted.sim.units.length,
           performance.memory?.usedJSHeapSize,memory.geometries,memory.textures,ted.sim.time-start]);
        t=x;
      }
      return a;
    }""")
    assert frames[-1][-1]>3 and len({v[2] for v in frames})>3
    if opt.evidence:
        (opt.evidence/'frames.json').write_text(json.dumps(frames),encoding='utf-8')
    print('Frames',len(frames),'FPS',len(frames)*1000/sum(f[0] for f in frames),
          'p95 ms',sorted(f[0] for f in frames)[int(.95*len(frames))],'letztes Bild',frames[-1])
    print('Min/max je Spalte', [(min(c),max(c)) for c in zip(*frames) if None not in c])
    shot(s,'messung')

def test_campaign(s):
    s.add_init_script("""{
        const native=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>{
            if(fn.name==='tick'){window.advanceGame=fn;return 0}
            return native(fn);
        }
    }""")
    s.goto(base+'tedolution/?dev')
    s.wait_for_function("!!window.ted && typeof window.advanceGame === 'function'")
    result=s.evaluate("async()=> (await import('./tests/campaign.js')).campaign(ted)")
    print('Kampagne',json.dumps(result,ensure_ascii=False))
    shot(s,'kampagnenlauf')
    assert result['mode']=='complete' and result['objectives']==43 and len(result['visited'])==7

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    print(browser.version)
    s=page(browser)
    try:
        if opt.benchmark:
            benchmark(s)
        elif opt.campaign:
            test_campaign(s)
        else:
            test_catalog(s)
            test_release(s)
            test_debug(s)
            test_assets(s)
            s.close()
            s=page(browser,True)
            test_touch(s)
            test_quality(s)
    finally:
        print("Browserfehler",errors)
        browser.close()
    assert not errors
