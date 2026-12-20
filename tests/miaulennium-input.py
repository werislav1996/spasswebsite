"""Direktstart, Hybridgerät, Sprung, Wasser und feste Simulationsschritte in Chrome."""
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).resolve().parents[1]
shots=os.getenv('MIA_SHOTS')
doc=urljoin((root/'miaulennium'/'MIAULENNIUM.html').as_uri(),os.getenv('MIA_DOCUMENT',''))


def movement(page, touch):
    """Echte Eingaben am Tempel. Nur Ausgangsposition und Bildzeiten werden vorgegeben."""
    page.reload()
    page.evaluate("""() => {
      MIA.session().settings.intro=false;
      for (const key of ['[data-page=quick]','[data-pick="5"]','[data-page=begin]'])
        document.querySelector(key).click();
      const {game:g,input:i,view:v}=MIA.session(), a=g.player, draw=v.draw;
      if(g.map.id!==5)throw Error('Tempel fehlt');
      for(const b of g.actors)b.bot=false;
      let now=performance.now();
      v.draw=()=>{};
      for(let k=0;k<35 && MIA.session().delay;k++)frame(now+=100);
      v.draw=draw;
      if(MIA.session().delay)throw Error('Countdown');
      const step=g.step.bind(g), fx=g.fx;
      window.track=[];
      window.events=[];
      g.fx=(kind,p,info)=>{
        if(info?.actor===a && (kind==='jump'||info.water))events.push(info.water||kind);
        fx(kind,p,info);
      };
      g.step=(dt,cmd)=>{
        step(dt,cmd);
        const {x,y,z,vx,vy,vz,grounded}=a;
        track.push({x,y,z,vx,vy,vz,grounded,jump:cmd.jump,held:cmd.jumpHeld,forward:-cmd.z});
      };
      window.place=(water=false)=>{
        i.clear();
        g.spawn(a);
        Object.assign(a,{x:0,y:water?-4:0,z:water?14:5,vz:water?0:-9.5,yaw:0,pitch:0});
        track.length=events.length=0;
      };
      window.playFrames=(ticks,fps=60,hz=0)=>{
        const start=now, stick=[...i.pointers].find(([,p])=>p.id==='stick');
        const before=track.length;
        let samples=0;
        for(let j=1;j<=ticks*fps/60;j++){
          // Der erste CDP-Kontakt liefert Lage und Zeiger-ID. Wiederhole genau
          // diese Messung unabhängig von der Anzahl der Renderaufrufe.
          while(stick && samples*fps<j*hz){
            const [pointerId,p]=stick;
            p.el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId,
              pointerType:'touch',clientX:p.x,clientY:p.y}));
            samples++;
          }
          frame(now=start+1000*j/fps);
          if(track.length-before!==Math.floor(j*60/fps))throw Error('Simulationsschritte: '+[fps,j,track.length-before]);
        }
        return samples;
      };
    }""")
    cdp = page.context.new_cdp_session(page)

    def jump(down, run=False):
        if not touch:
            handle = page.keyboard.down if down else page.keyboard.up
            if run:
                handle('w')
            handle('Space')
            return
        points = []
        if down:
            for selector in (['#jump', '#stick'] if run else ['#jump']):
                box = page.locator(selector).bounding_box()
                points.append(dict(id=len(points)+1, x=box['x']+box['width']*.5,
                                   y=box['y']+box['height']*(.31 if selector=='#stick' else .5)))
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart" if down else "touchEnd", "touchPoints": points})

    reference = None
    for fps, hz in [(30,120), (60,30), (120,60)]:
        page.evaluate('place()')
        jump(True, True)
        count = page.evaluate('([fps,hz])=>playFrames(48,fps,hz)', [fps,hz])
        jump(False, True)
        trace = page.evaluate("track")
        assert count == (hz*.8 if touch else 0), (fps,hz,count)
        assert len(trace)==48 and all(p['held'] for p in trace), (fps,len(trace),trace[:1])
        assert abs(trace[0]['forward']-(.5 if touch else 1))<.01, trace[0]
        assert sum(p['jump'] for p in trace)==1 and page.evaluate("events")==['jump']
        assert not trace[43]['grounded'] and trace[44]['grounded'] and abs(trace[44]['z']+2.125)<.05, trace[44]
        if reference is None:
            reference = trace
        assert trace==reference, (fps,hz)
    print('30/60/120 Bilder pro Sekunde, 48 identische Ticks, Landung', reference[44]['z'], flush=True)

    # Weitere Eingabeprüfungen in derselben Hauptschleife, ohne zusätzliche WebGL-Bilder.
    page.evaluate('MIA.session().view.draw=()=>{};place()')
    jump(True)
    jump(False)
    page.evaluate('playFrames(22)')
    assert page.evaluate('track[0].jump && !track[0].held && Math.abs(track.at(-1).vy)<1')
    jump(True)
    page.evaluate('playFrames(1)')
    jump(False)
    assert page.evaluate('track.at(-1).vy>7 && events.length===2 && events.every(k=>k==="jump")')

    page.evaluate('place(true)')
    jump(True)
    page.evaluate('playFrames(120)')
    assert page.evaluate("track.length===120 && track[28].y<-1 && track.slice(29).every(p=>p.y===-1 && p.vy===0 && p.held)")
    assert page.evaluate("events.filter(k=>k==='surface').length===1 && !events.includes('jump')"), page.evaluate("events")
    jump(False)
    page.evaluate('playFrames(30)')
    assert page.evaluate("track.at(-1).y<-1 && !track.at(-1).held")
    print('Wasser',page.evaluate("events"),flush=True)
    if not touch:
        page.evaluate('place()')
        page.mouse.move(540,300)
        jump(True, True)
        page.mouse.down()
        page.mouse.move(600,281,steps=3)
        page.evaluate('playFrames(6)')
        page.mouse.up()
        jump(False, True)
        assert page.evaluate("""()=>{const a=MIA.session().game.player;
          return a.ammo[2]<48 && a.y>0 && a.z<5 && a.yaw!==0 && a.pitch!==0 && track[0].jump;
        }"""), page.evaluate('track')
        print('Gleichzeitig W, Mausblick, Sprung und Primärfeuer',flush=True)


with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    print("Chrome", browser.version, doc, flush=True)
    for w,h,touch in [(1366,768,False),(844,390,True),(390,844,True)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=touch)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.add_init_script("""let tick=0;window.requestAnimationFrame=f=>{window.frame=f;return ++tick};
          window.advance=()=>frame(performance.now()+119);""")
        page.context.set_offline(doc.startswith("file:"))
        page.goto(doc)
        page.evaluate('document.fonts.ready')
        page.evaluate("advance()")
        page.wait_for_timeout(350)
        page.evaluate("advance()")
        if shots:
            page.screenshot(path=Path(shots)/f'Menu-{w}.jpg',quality=92)
        assert page.evaluate("""() => [...document.querySelectorAll('.home button')].every(el=>{
           const r=el.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
           return r.x>=0&&r.right<=innerWidth+1 && document.elementFromPoint(cx,cy)?.closest("button")===el;
        })"""),w
        page.evaluate("document.querySelector('[data-page=dominion]').click()")
        page.wait_for_timeout(500)
        page.evaluate("""() => { const s=MIA.session(),v=s.view,draw=v.draw;v.draw=()=>{};
          for(let i=0;i<29;i++)frame(performance.now()+120*i);v.draw=draw;
          s.game.player.adrenaline=100;advance(); }""")
        state=page.evaluate("""()=>{const s=MIA.session();return [s.game.map.id,s.game.player.weapon,s.settings.detail,s.input.touch,s.delay]}""")
        print(w, state,flush=True)
        assert state==[8,4,0 if touch else 1,touch,0]
        if shots:
            page.screenshot(path=Path(shots)/f'HUD-{w}.jpg',quality=92)
        if touch:
            bounds=page.locator('#boost').bounding_box()
            page.touchscreen.tap(bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2)
        else:
            page.keyboard.press('b')
        page.evaluate("frame(performance.now()+3500)")
        assert page.evaluate("MIA.session().game.player.haste>7 && MIA.session().game.player.adrenaline===0")
        if not touch:
            page.dispatch_event('#game','pointerdown',{'pointerType':'touch'})
            assert page.evaluate("MIA.session().input.touch && !document.getElementById('touch').hidden")
            page.mouse.click(w//2,h//2)
            assert page.evaluate("!MIA.session().input.touch && document.getElementById('touch').hidden")
        movement(page,touch)
        assert not errors, errors
        page.close()
    browser.close()
