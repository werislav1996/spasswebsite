"""Lokaler Integrationstest mit Playwright und Chrome oder Firefox. Kein echtes Mikrofon."""
from __future__ import annotations

import argparse
import json
import tempfile
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = [(1920, 1080), (1366, 768), (360, 800), (390, 844), (412, 915), (844, 390), (768, 1024)]
parser = argparse.ArgumentParser()
parser.add_argument("--browser", choices=["chrome", "chromium", "firefox"], default="chrome")
parser.add_argument("--shots", type=Path)
parser.add_argument("--zip", action="store_true")
parser.add_argument("--minutes", type=float, default=1)
args = parser.parse_args()
if args.shots:
    args.shots.mkdir(parents=True, exist_ok=True)


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def do_GET(self):
        if not self.path.startswith("/spasswebsite/"):
            return self.send_error(404)
        self.path = self.path[len("/spasswebsite"):]
        super().do_GET()

    def log_message(self, *a):
        pass


def shot(page, name):
    if args.shots:
        page.screenshot(path=args.shots / (name + ".jpg"), quality=90)


def observe(page):
    page.set_default_timeout(30000 if args.browser == "firefox" else 8500)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda m: errors.append((m.location.get("url"), m.text)) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(str((r.status, r.url))) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append("fremde Anfrage " + r.url)
            if r.url.startswith("http") and not r.url.startswith(base) else None)
    page.add_init_script("""window.onTalkingTedReady=g=>{
        window.g=g;window.lines=[];const say=g.audio.say.bind(g.audio);
        g.audio.say=(...args)=>{const r=say(...args);if(r)lines.push(r.id);return r;};
      };
      window.micCalls=0;
      if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',
        {value:async()=>{window.micCalls++;throw new DOMException('Test','NotAllowedError')}});""")


def wait(page):
    page.wait_for_function("window.g?.life.view && g.cat.zones.length>8")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("micCalls===0")


def tap_prop(page, prop, touch=False):
    x, y = page.evaluate("""prop=>{
      const l=g.room.l;
      const {x,y,w}={
        photo:l.photos[0],window:{x:l.win.x,y:178},
        balcony:{x:l.half*.737,y:l.vertical?391:435},
        ball:{x:g.ball.x,y:g.ball.y}
      }[prop]||l[prop];
      const dy=['food','water'].includes(prop)?-w*.25:prop==='phone'?-w*.5:0;
      return [innerWidth/2+x*innerHeight/1000,(y+dy)*innerHeight/1000];
    }""", prop)
    assert page.evaluate("([x,y])=>document.elementFromPoint(x,y).id==='stage'", [x,y]), (prop,x,y)
    if touch:
        page.touchscreen.tap(x,y)
    else:
        page.mouse.click(x,y)


def action(page, name, touch=False):
    if name == "wet":
        tap_prop(page, "packet", touch)
        return
    el = page.locator(f'[data-action="{name}"]')
    if not el.is_visible():
        page.locator("#more").click()
    if touch:
        el.tap()
    else:
        el.click()


def controls(page):
    assert page.evaluate("""()=>{
        const controls=[...document.querySelectorAll('.controls button,#decide,header .key, header h1, #context, #extra button')]
          .map(b=>b.getBoundingClientRect()).filter(b=>b.width);
        return controls.length>=9&&controls.every((a,i)=>a.x>=-.1&&a.y>=-.1&&a.bottom<=innerHeight+.2
          &&a.right<=innerWidth+.2&&controls.slice(i+1).every(b=>Math.min(a.right,b.right)-Math.max(a.x,b.x)<.2
          ||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<.2))
          &&document.scrollingElement.scrollWidth===innerWidth&&document.scrollingElement.scrollHeight===innerHeight;
    }"""), page.viewport_size


def place(page, target, touch=False):
    def press(button):
        button.tap() if touch else button.click()
    press(page.locator("#rooms"))
    page.wait_for_function("document.querySelector('#places').open")
    assert page.locator("[data-room]").all_inner_texts() == ["Wohnzimmer", "Schlafzimmer", "Balkon", "Sofa"]
    assert page.locator("[data-room][aria-current='location']").count() == 1
    page.wait_for_function("Array.from(document.querySelectorAll('[data-room] img')).every(i=>i.naturalWidth)")
    assert page.evaluate("""()=>[...document.querySelectorAll('[data-room]')].every(b=>{
      const r=b.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth+.01 && r.top>=0 && r.bottom<=innerHeight+.01;
    })"""), page.viewport_size
    press(page.locator(f'[data-room="{target}"]'))
    page.wait_for_function("target=>!document.querySelector('#places').open && g.life.scene===target",arg=target)


def bedroom(page, touch):
    assert page.locator("#context").is_hidden()
    assert round(page.locator("#rooms").bounding_box()["height"], 3) >= 44
    place(page, "night", touch)
    page.wait_for_function("g.room.night>.93")
    controls(page)
    place(page, "idle", touch)
    page.wait_for_function("g.room.night<.03")
    assert page.locator("#context").is_hidden()


def decision(page, touch=False):
    action(page,"decide",touch)
    page.wait_for_function("!!g.life.decideAt && document.querySelector('#decide').getAttribute('aria-busy')==='true'")
    page.wait_for_function("!g.life.decideAt && !!g.audio.speech?.line?.audio && g.audio.frame().open>.01")
    assert page.evaluate("g.audio.speech.line.id===lines.at(-1) && micCalls===0")
    assert page.locator("#decide").inner_text() == "ENTSCHEIDEN"


def body_motion(page, touch):
    # Die Spieluhr vor den jeweiligen Übergang setzen, danach läuft die Figur in Echtzeit.
    for room in ["balcony","sofa","idle"]:
        place(page, room, touch)
    decision(page, touch)
    place(page, "night", touch)
    page.wait_for_function("g.cat.s.knead0>.7")
    page.wait_for_function("g.cat.s.knead1>.7")
    page.evaluate("g.life.age=4.15")
    page.wait_for_function("g.life.view.turn>.9 && g.life.view.yaw>1.1")
    assert page.evaluate("""g.room.art.turn.naturalWidth===1024 && g.room.art.walk.naturalWidth===768 &&
        ['head','paw0','paw1','tail'].every(name=>g.cat.zones.some(z=>z.kind===name))""")
    page.evaluate("g.life.age=9.24")
    page.wait_for_function("g.cat.prone>.98 && g.life.napping && g.cat.s.close>.93")
    x,y=page.evaluate("""()=>{const z=g.cat.zones.find(z=>z.kind==='head');
         return [innerWidth/2+z.x*innerHeight/1000,z.y*innerHeight/1000]}""")
    if touch:
        page.touchscreen.tap(x,y)
    else:
        page.mouse.click(x,y)
    page.wait_for_function("g.life.view.bedPhase==='wake' && !g.life.napping")
    place(page, "idle", touch)
    page.wait_for_function("g.room.night<.02")
    action(page,"phone",touch)
    page.evaluate("g.life.age=8.5")
    page.wait_for_function("g.cat.s.lift>.98 && g.cat.s.hand>.35 && g.cat.s.hand<.65")
    page.wait_for_function("g.cat.s.hand>.99 && g.cat.receiver.x>g.cat.s.x")
    assert page.evaluate("""()=>{const paw=g.cat.zones.find(z=>z.kind==='paw1');
        return Math.hypot(paw.x-g.cat.receiver.x,paw.y-g.cat.receiver.y)<35;}""")
    page.evaluate("g.life.age=12.15")
    page.wait_for_function("g.cat.s.glance>.8")
    action(page,"phone",touch)
    page.wait_for_function("g.life.scene==='idle' && g.cat.s.lift<.01 && g.cat.s.hand<.01")
    page.evaluate("g.life.enter('wet');g.life.seed=.1;g.life.age=1.42")
    page.wait_for_function("g.cat.s.push>.35")
    page.wait_for_function("g.cat.s.jump>60")
    page.wait_for_function("g.cat.s.land>.35")
    page.wait_for_function("g.cat.s.chew>.6 && g.life.view.morsel")
    page.evaluate("g.life.enter('idle');g.audio.stop(g.audio.speech)")


def direct_objects(page, touch):
    assert page.evaluate("""[...document.querySelectorAll('.controls button')].map(
        b=>b.dataset.action||b.id).join(',')==='phone,mic,yes,no,random,more'""")
    for prop, scene in [('packet','wet'),('food','wet'),('dry','dry'),('water','water'),
                        ('carrot','carrot'),('ball','ball'),('pillow','sleep'),('lamp','night'),
                        ('insect','fly'),('sparrow','bird'),('window','window'),('balcony','balcony'),
                        ('photo','photo'),('phone','phone')]:
        page.evaluate("""()=>{g.life.enter('idle');g.life.pose='lounge';g.life.next=90;
          g.life.open=false;g.audio.loop('wind',false);g.audio.stop(g.audio.speech);}""")
        page.wait_for_function("g.life.view.scene==='idle' && g.life.age>.13")
        tap_prop(page, prop, touch)
        assert page.evaluate("g.life.scene") == scene, (page.viewport_size,prop,page.evaluate("g.life.scene"))
        if prop in ("dry", "packet", "water"):
            assert page.evaluate("""()=>{
                const {dry,packet,food}=g.room.l;
                g.ui.caption("Den Beutel bitte ganz ausdrücken.", 2, true);
                const caption=document.querySelector('#caption').getBoundingClientRect();
                g.ui.caption('');
                const top=Math.min(dry.y-dry.h/2,packet.y-packet.h/2,food.y-food.w*1.72);
                return caption.height>0 && caption.bottom<top*innerHeight/1000;
            }"""), (page.viewport_size,prop)
    action(page,'random',touch)
    assert page.evaluate("g.life.phone && !!g.audio.speech?.line?.audio")
    page.wait_for_function("g.audio.frame().open>.01")
    page.evaluate("g.life.enter('idle');g.audio.stop(g.audio.speech)")
    for _ in range(7):
        action(page,'random',touch)
    assert page.evaluate("new Set(lines.slice(-6)).size===6 && g.audio.speech.line.id===lines.at(-1)")


def gestures(page, touch):
    """Gleicher Wurf als einzelne und als gebündelte DOM-Ereignisse."""
    page.evaluate("g.life.enter('idle');g.life.pose='lounge';g.life.next=90")
    page.locator("#options").click()
    for name in ("voice", "cat", "room", "fx"):
        page.locator(f'[data-setting="{name}"]').fill("0")
    page.locator('[data-setting="reduce"]').check()
    page.locator("#done").click()
    page.wait_for_function("g.life.view.scene==='idle' && g.life.age>.6 && !g.audio.paused")
    # Ein inaktiver Web-Audio-Kanal muss seinen Gain-Wert nicht fortschreiben.
    page.evaluate("g.audio.unlock();g.audio.fx('bounce')")
    page.wait_for_function("g.audio.channels.fx.gain.value<.001")
    assert page.evaluate("""g.ui.settings.reduce && Object.values(g.audio.levels).every(v=>v===0)
        && Object.values(TedLines).flat().length===282 && !micCalls""")
    result = page.evaluate("""pointerType=>{
      const {life,cat,ball,audio}=g, canvas=document.querySelector('#stage');
      const rect=canvas.getBoundingClientRect(), k=rect.height/1000;
      const stamp=performance.now();
      function event(type,x,y,t,id=1,batch){
        const e=new PointerEvent(type,{pointerId:id,pointerType,isPrimary:id===1,button:0,bubbles:true,
          clientX:rect.left+rect.width/2+k*x,clientY:rect.top+k*y});
        Object.defineProperty(e,'timeStamp',{value:stamp+t});
        Object.defineProperty(e,'getCoalescedEvents',{value:batch?()=>batch:undefined});
        return e;
      }
      const send=(...args)=>canvas.dispatchEvent(event(...args));
      function swipe(bundled,pause=50){
        life.enter('idle');
        const {x,y}=ball;
        send('pointerdown',x,y,0);
        const path=[[x-5,y-4,55],[x-25,y-7,130],[x-75,y-54,200]];
        if(bundled){
          // Vertauschte Reihenfolge inklusive des äusseren Endpunkts.
          const batch=[2,0,1].map(i=>event('pointermove',...path[i]));
          send('pointermove',...path[2],1,batch);
        }else for(const p of path)send('pointermove',...p);
        send('pointerup',x-75,y-54,200+pause);
        return [ball.vx,ball.vy,ball.vz];
      }
      // Synthetische Pointer besitzen im Browser keine Capture-ID.
      canvas.setPointerCapture=()=>{};
      try{
        life.mood.cuddle=.9;life.mood.patience=1;
        const head=cat.zones.find(z=>z.kind==='head'), {x}=head,y=head.y-25;
        send('pointerdown',x-23,y,0);
        const tap=life.touch?.style;
        send('pointerdown',ball.x,ball.y,10,2);
        send('pointerup',ball.x,ball.y,20,2);
        send('pointermove',x,y,80);
        send('pointermove',x+23,y,160);
        const stroke=life.touch?.style;
        send('pointermove',x,y,240);
        send('pointermove',x+23,y,320);
        const rub=life.touch?.style, purr=life.purring && audio.wanted.has('purr');
        send('pointermove',0,5,340);
        const clean=()=>!life.touch&&!life.purring&&!audio.wanted.has('purr')&&!audio.loops.has('purr');
        const left=clean();
        send('pointerup',0,5,350);
        send('pointerdown',x-30,y,360);
        send('pointermove',x+30,y,450);
        const resumed=life.purring;
        send('pointercancel',x+30,y,460);
        const cancelled=clean() && life.scene==='idle';
        const single=swipe(false), batch=swipe(true), drop=swipe(true,120);
        life.enter('idle');
        send('pointerdown',ball.x,ball.y,0);
        send('pointermove',ball.x-50,ball.y-165,100);
        const dragged=!!ball.drag && ball.z>0;
        document.querySelector('#options').click();
        send('pointerup',ball.x,ball.y,105);
        return {tap,stroke,rub,purr,left,resumed,cancelled,single,batch,drop,dragged,
          paused:audio.paused && !ball.drag && !ball.power && !ball.vz && !audio.voices.size};
      }finally{ delete canvas.setPointerCapture; }
    }""", "touch" if touch else "mouse")
    assert [result.get(key) for key in ("tap","stroke","rub")] == ["tap","stroke","rub"], result
    assert all(result.get(key) for key in ("purr","left","resumed","cancelled","dragged","paused")), result
    vx,vy,vz = result["single"]
    assert vx < -100 and vy < 0 < vz and result["batch"] == result["single"], result
    assert result["drop"] == [0,0,0], result
    page.locator("#done").click()
    page.wait_for_function("!g.audio.paused && !g.ball.drag && !g.audio.wanted.has('purr')")
    print("Gesten, Pause, stumm, weniger Bewegung", page.viewport_size, result["single"], flush=True)


def contacts(page):
    """Spieluhr in Einzelschritten. Der Browser zeichnet die Originalszene samt Bedienung."""
    width = page.viewport_size["width"]
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    for kind, name in enumerate(("wolle", "schelle", "gummi")):
        page.evaluate("""kind=>{
          const {life,cat,ball,room}=g;
          function reset(){
            life.enter('idle');
            let seed=96;
            ball.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
            life.mood.play=.32;
            ball.kind=kind;
            ball.layout(room.l.ball);
            life.act('ball');
          }
          reset();
          let n=0;
          while(!ball.kicks && ++n<1200)life.step(1/120,room.l);
          if(!ball.kicks)throw Error('Kein Pfotentreffer');
          reset();
          window.showStep=count=>{
            for(let i=0;i<count;i++)cat.step(1/120,life.step(1/120,room.l));
            room.draw(life.view,1/120,cat,ball);
            const foot=ball.cat.foot;
            const zone=cat.zones.find(z=>z.kind===(foot.side<0?'paw0':'paw1'));
            const gap=Math.hypot(zone.x-ball.x,zone.y-ball.y)-zone.w-ball.r;
            const el=document.elementFromPoint(innerWidth/2+ball.x*innerHeight/1000,ball.y*innerHeight/1000);
            return {gap,kicks:ball.kicks,x:ball.x,vx:ball.vx,stage:el?.id,
              error:Math.hypot(zone.x-foot.x,zone.y-foot.y),side:foot.side};
          };
          window.beforeKick=showStep(n-1);
        }""", kind)
        controls(page)
        before = page.evaluate("beforeKick")
        shot(page, f"pfote-{width}-{name}-1-vorher")
        hit = page.evaluate("showStep(1)")
        shot(page, f"pfote-{width}-{name}-2-kontakt")
        after = page.evaluate("showStep(12)")
        shot(page, f"pfote-{width}-{name}-3-danach")
        assert [s["kicks"] for s in (before, hit, after)] == [0, 1, 1]
        assert hit["gap"] <= 0 and hit["error"] < 1e-6 and hit["stage"] == "stage", hit
        assert abs(hit["x"] - before["x"]) < 16 and abs(hit["x"] - after["x"]) > 8
        print("Pfote", width, name, hit["side"], "Abstand und vx",
              [(round(s["gap"], 2), round(s["vx"], 2)) for s in (before, hit, after)], flush=True)
    page.evaluate("g.life.enter('idle');g.ball.random=Math.random;window.dispatchEvent(new Event('focus'))")


def layouts(browser):
    for w, h in SIZES:
        touch = w < 900
        page = browser.new_page(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch if args.browser != "firefox" else None,
                                device_scale_factor=1.6 if touch else 1)
        observe(page)
        page.goto(url)
        wait(page)
        controls(page)
        shot(page, f"start-{w}x{h}")
        bedroom(page, touch)
        assert page.evaluate("""()=>{
            const {half,dry,packet,food}=g.room.l;
            return dry.x-dry.w/2>=-half && dry.x+dry.w/2<packet.x-packet.w/2 &&
                packet.x+packet.w/2<food.x-food.w/2 &&
                [dry,packet].every(p=>g.room.art[p.key].naturalHeight>0 &&
                    [1,-1].every(d=>g.room.hit(p.x+d*p.w*.43,p.y-d*p.h*.43,g.life.view)
                      ===(p===dry?'dry':'wet')));
        }"""), (w,h)
        page.locator("#more").click()
        controls(page)
        page.locator("#more").click()
        action(page, "yes", touch)
        action(page, "no", touch)
        assert page.evaluate("lines.slice(-2).join(',')==='ja_01,nein_01'")
        action(page, "phone", touch)
        page.wait_for_function("g.cat.s.lift>.94&&lines.some(s=>s.startsWith('anruf'))")
        assert page.locator("#context").is_hidden()
        controls(page)
        assert page.evaluate("""()=>{const {packet}=g.room.l;
            return document.querySelector('#caption').getBoundingClientRect().bottom <
                   (packet.y+packet.w*.25)*innerHeight/1000;}""")
        if w in (390, 1366):
            shot(page, f"telefon-{w}")
        action(page, "phone", touch)
        assert page.evaluate("g.life.scene==='hang'")
        action(page, "phone", touch)
        assert page.evaluate("g.life.phone")
        action(page, "no", touch)
        assert page.evaluate("lines.at(-1)==='nein_01'&&g.life.phone")
        action(page, "phone", touch)
        page.wait_for_function("g.life.scene==='idle'&&g.room.lift<.001")
        direct_objects(page,touch)
        if w in (390, 1366):
            body_motion(page,touch)
        if w in (390, 844, 1366):
            gestures(page,touch)
            contacts(page)
        assert not errors, errors
        print("Layout, Gegenstände, Sprüche, Anruf und Rückkehr", w, h, flush=True)
        page.close()


def points(page):
    page.evaluate("g.life.enter('idle');g.life.pose='lounge'")
    page.wait_for_timeout(850)
    for name in ("head", "ear0", "ear1", "nose", "cheek", "chin", "belly", "paw0", "paw1", "tail"):
        point = page.evaluate("""name=>{
          const {cat}=g;
          for(const z of cat.zones.filter(z=>z.kind===name).reverse()){
            for(const dx of [0,.3,-.3,.6,-.6])for(const dy of [0,.45,-.45,.75,-.75]){
              let x=z.x+z.w*dx,y=z.y+z.h*dy;
              if(cat.hit(x,y)===name)return [innerWidth*.5+x*innerHeight/1000,y*innerHeight/1000];
            }
          }
        }""", name)
        assert point, name
        page.mouse.click(*point)
        assert page.evaluate("g.life.touch?.part") == name, (name, point, page.evaluate("g.life.touch"))
        if name == "head":
            # Echter gedrückter Mauszeiger ohne weitere Bewegungsereignisse.
            start = page.evaluate("performance.now()")
            page.mouse.down()
            page.wait_for_function("g.life.touch?.style==='hold' && g.life.purring")
            assert page.evaluate("performance.now()") - start >= 450
            page.mouse.up()
        page.evaluate("g.life.stopPet();g.life.pose='lounge';g.life.patTime=0")
        page.wait_for_timeout(190)
    page.evaluate("g.life.mood.cuddle=.9;g.life.mood.patience=1")
    p = page.evaluate("""()=>{let z=g.cat.zones.find(z=>z.kind==='cheek');
        return [innerWidth/2+z.x*innerHeight/1000,z.y*innerHeight/1000]}""")
    page.mouse.move(*p)
    page.mouse.down()
    for i in range(12):
        page.mouse.move(p[0]+(11 if i%2 else -11),p[1]+3*i)
        page.wait_for_timeout(70)
    page.mouse.up()
    assert page.evaluate("g.life.patTime>0||g.life.scene==='distance'")
    page.evaluate("""()=>{const l=g.life;l.mood.cuddle=.9;l.patTime=10;l.lastTouch=l.time;l.pet('chin','hold',1)}""")
    assert page.evaluate("g.life.scene==='distance'")


def scenes(page):
    for rep in range(2):
        # Während der Balljagd sind die Futtersachen vom Teppich weggeräumt.
        page.evaluate("g.life.enter('idle')")
        page.wait_for_function("g.life.view.scene==='idle' && g.life.age>.4")
        for a, t in [("wet", 3.21), ("water", 3.5), ("dry", 2.41), ("carrot", 2.51), ("bird", 1.6),
                     ("balcony", 3.4), ("sleep", 2.3), ("night", 5.52), ("fly", 4.42), ("ball", 1.5)]:
            action(page, a)
            target = a
            assert page.evaluate("g.life.scene") == target, (a, page.evaluate("g.life.scene"))
            if a in ("wet", "dry") and not rep:
                page.wait_for_function("g.life.view.pour && g.life.view.fill>0 && g.life.view.fill<1")
                shot(page, a + "-pour")
                page.wait_for_function("g.life.view.packLift===0 && g.life.view.fill===1")
            if target == "ball":
                page.wait_for_timeout(510)
                continue
            # Sprung bis vor den Auslöser. Die anschliessende Animation läuft in Echtzeit.
            page.evaluate("t=>{g.life.age=t-.6}", t)
            page.wait_for_timeout(705)
            assert page.evaluate("g.cat.zones.length>7 && g.life.view.scene") == a
            if not rep:
                shot(page, a)
            if a == "fly":
                page.wait_for_function("g.life.stuck")
                if rep:
                    page.wait_for_function("!g.life.stuck")
                else:
                    page.locator("#context").click()
                    assert page.evaluate("g.life.freed")
            if a == "night":
                place(page, "idle")
            if a == "sleep":
                action(page, "sleep")
                assert page.evaluate("g.life.scene==='wake'")
    page.evaluate("g.life.enter('idle')")
    page.wait_for_timeout(650)
    pos=page.evaluate("[innerWidth/2+g.ball.x*innerHeight/1000,g.ball.y*innerHeight/1000]")
    page.mouse.move(*pos)
    page.mouse.down()
    page.mouse.move(pos[0]-130, pos[1]-80, steps=7)
    assert page.evaluate("!!g.ball.drag")
    page.mouse.up()
    assert page.evaluate("!g.ball.drag && g.ball.active")
    assert page.evaluate("g.life.memories.get('ball')?.toy===g.ball.material")
    page.wait_for_function("g.ball.cat!==null")
    shot(page, "ball")
    for a in ["photo", "away", "sofa", "pups", "window", "groom", "yawn", "stretch"]:
        page.evaluate("a=>g.life.enter(a)", a)
        page.evaluate("g.life.age=1.7")
        page.wait_for_timeout(400)
        if a == "away":
            assert page.evaluate("g.life.away")
            page.locator("#context").click()
            page.wait_for_function("g.life.scene==='idle'")
        if a == "photo":
            shot(page,"erinnerung")
    page.evaluate("g.life.enter('idle')")


def soak(page):
    # Echte Browserzeit. Prüft kontinuierlich Animation, Sprachbesitz und Speichergrenzen.
    result=page.evaluate("""async minutes=>{
      const {cat,audio,life,room}=g, begin=performance.now(),times=[];
      let peak=0, previous=begin, worst=0, overlap=0;
      const cycle=['ball','carrot','phone','night','wet','fly','sleep','bird','idle'];
      let n=0;
      while(performance.now()-begin<minutes*60000){
        await new Promise(requestAnimationFrame);
        const stamp=performance.now();
        times.push(stamp-previous);previous=stamp;
        if((stamp-begin)/7400>=n)life.act(cycle[n++%cycle.length]);
        peak=Math.max(peak,audio.voices.size);
        overlap=Math.max(overlap,[...audio.voices].filter(v=>v.channel==='voice').length);
        worst=Math.max(worst,audio.cache.size);
        if(!cat.zones.length||cat.zones.some(z=>!Number.isFinite(z.x+z.y+z.w+z.h)))throw Error('Ungültige Geometrie');
      }
      times.sort((a,b)=>a-b);
      return {fps:times.length*1000/(performance.now()-begin),p95:times[Math.floor(times.length*.95)],
        frames:times.length,peak,overlap,worst,canvas:[room.canvas.width,room.canvas.height]};
    }""", args.minutes)
    print("Dauertest", args.minutes, "min", json.dumps(result), flush=True)
    assert result["overlap"] <= 1 and result["worst"] <= 26 and result["frames"] > 0


def interactions(page):
    page.goto(base)
    page.fill("#search-input", "Der Herr im Sessel")
    page.locator('.projects [data-game="talking-ted"] a').click()
    wait(page)
    assert page.url == url
    for i in range(2):
        page.keyboard.press("j")
        page.keyboard.press("n")
        page.keyboard.down("j")
        page.wait_for_timeout(630)
        page.keyboard.up("j")
        page.locator('[data-action="no"]').click(delay=640)
        ids = page.evaluate("lines.slice(-4)")
        assert ids[:2]==["ja_01","nein_01"] and ids[2]!="ja_01" and ids[2].startswith("ja_")
        assert ids[3]!="nein_01" and ids[3].startswith("nein_")
    page.evaluate("""()=>{for(let i=0;i<120;i++)g.life.act(i%2?'yes':'no')}""")
    assert page.evaluate("[...g.audio.voices].filter(v=>v.channel==='voice').length===1")
    action(page,"mic")
    page.wait_for_function("micCalls===1 && g.life.mic==='off'")
    assert "abgelehnt" in page.locator("#caption").inner_text()
    action(page,"phone")
    action(page,"mic")
    assert page.evaluate("micCalls===2 && g.life.phone")
    action(page,"phone")
    page.locator("#options").click()
    paused=page.evaluate("g.life.time")
    page.wait_for_timeout(330)
    assert page.evaluate("g.life.time")==paused and page.evaluate("g.audio.voices.size===0")
    page.locator('[data-setting="voice"]').fill("44")
    page.locator('[data-setting="reduce"]').check()
    page.locator("#done").click()
    page.wait_for_function("t=>g.life.time>t",arg=paused)
    page.reload()
    wait(page)
    assert page.evaluate("g.ui.settings.voice===.44 && g.ui.settings.reduce")
    page.locator("#options").click()
    page.locator('[data-setting="reduce"]').uncheck()
    page.locator("#done").click()
    if page.locator("#fullscreen").is_visible():
        page.locator("#fullscreen").click()
        page.wait_for_function("!!document.fullscreenElement")
        page.locator("#fullscreen").click()
        page.wait_for_function("!document.fullscreenElement")
    points(page)
    scenes(page)
    if args.minutes:
        soak(page)
    page.locator("#home").click()
    page.wait_for_url("**/index.html#spiele")
    assert not errors, errors


def offline(browser):
    with tempfile.TemporaryDirectory() as tmp, zipfile.ZipFile(ROOT/"talking-ted.zip") as archive:
        assert archive.testzip() is None
        archive.extractall(tmp)
        page=browser.new_page()
        observe(page)
        page.context.set_offline(True)
        page.goto((Path(tmp)/"index.html").as_uri())
        wait(page)
        assert page.locator("#offline").is_hidden()
        bedroom(page, False)
        decision(page)
        assert page.evaluate("g.life.memories.size===0 && typeof g.life.releaseToy==='function'")
        assert page.evaluate("g.room.art.walk.complete && g.room.art.turn.complete && !!TedMotion.bed")
        page.evaluate("g.audio.stop(g.audio.speech);g.life.manual=-10")
        action(page,"phone")
        page.wait_for_function("g.audio.speech?.el?.currentTime>0.03")
        action(page,"yes")
        page.wait_for_function("g.audio.speech?.el?.currentTime>0.03")
        action(page,"random")
        page.wait_for_function("g.audio.speech?.el?.currentTime>0.1")
        assert page.evaluate("g.life.phone && g.audio.speech.line.id===lines.at(-1)")
        action(page,"night")
        page.wait_for_function("g.room.night>.92")
        place(page, "idle")
        page.wait_for_function("g.room.night<.02")
        gestures(page, False)
        page.close()
    print("Entpackte Offline-Fassung OK",flush=True)


errors=[]
# Beim Rückweg lädt Chrome zahlreiche Katalogbilder gleichzeitig.
ThreadingHTTPServer.request_queue_size = 128
with ThreadingHTTPServer(("127.0.0.1",0),Site) as server, sync_playwright() as pw:
    base=f"http://127.0.0.1:{server.server_port}/spasswebsite/"
    url=base+"talking-ted/index.html"
    Thread(target=server.serve_forever,daemon=True).start()
    browser=(pw.firefox.launch(headless=True) if args.browser=="firefox" else
             pw.chromium.launch(channel="chrome" if args.browser=="chrome" else None,headless=True))
    print(browser.version,flush=True)
    layouts(browser)
    page=browser.new_page(viewport={"width":1366,"height":768})
    observe(page)
    interactions(page)
    page.close()
    if args.zip:
        offline(browser)
    browser.close()
    server.shutdown()
assert not errors,errors
print("OK: keine erfassten Konsolen-, Netz- oder Skriptfehler.")
