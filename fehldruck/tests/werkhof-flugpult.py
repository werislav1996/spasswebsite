"""Flugpult mit echten Touch-Ereignissen öffnen und alle sieben Fluggeräte auswählen."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium') or pw.chromium.executable_path,
        args=['--disable-gpu'])
    p=browser.new_page(has_touch=True,is_mobile=True,viewport={'width':844,'height':390})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    # Originale Bedienelemente und Spiellogik, mit einem gezielten Schritt zwischen Druck und Loslassen.
    html=(GAME/'index.html').read_text().split('<script src="../assets/cast')[0]
    p.route('**/flugpult.html',lambda r:r.fulfill(body=html,content_type='text/html'))
    p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/flugpult.html',wait_until='domcontentloaded')
    p.evaluate("""async()=>{
      const {newGame,step,focus}=await import('./mission.js')
      const {werkhofStart}=await import('./werkhof.js')
      const {hqHoehe}=await import('./werkhof-plan.js')
      const {input}=await import('./controls.js')
      const {tastenbild}=await import('./tastenbild.js')
      const {touchLayout}=await import('./touch-layout.js')
      const {werkhofAnzeige}=await import('./werkhof-anzeige.js')
      window.s=werkhofStart(newGame(),31)
      const controls=input(()=>s,()=>({sensitivity:1,impulse:1}),()=>{})
      const emit=e=>{if(e.type==='hofShop')ui.öffnen()}
      const ui=werkhofAnzeige(()=>s,controls,{freeze(){}},emit,{})
      touchLayout(controls,()=>{})
      loading.hidden=true;game.hidden=false;hofHud.hidden=false
      game.classList.add('werkhof')
      s.mode='play'
      Object.assign(s.p,{x:5.35,y:hqHoehe,z:4,ground:true,yaw:1.57,pitch:-.08})
      ui.start(s)
      window.tick=()=>{
        const i=controls.sample(performance.now()+5)
        step(s,i,1/60,emit)
        controls.applied(s,i)
        ui.anzeigen(s)
        tastenbild(s,focus(s),true)
      }
      tick()
      await document.fonts.ready
    }""")
    cdp=p.context.new_cdp_session(p)
    use='#touch [data-key=use]'
    def pult_offen():
        return p.evaluate('hofShop.open && s.hof.shop==="pult" && !s.hof.luft')

    for w,h,art in [(568,320,'predator'),(844,390,'ac'),(760,390,'apache'),(932,430,'a10'),
                    (667,375,'reaper'),(390,844,'littlebird'),(844,390,'blackhawk')]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('tick()')
        b=p.locator(use).bounding_box()
        x,y=b['x']+b['width']/2,b['y']+b['height']/2
        # Bei 568 × 320 liegt jetzt die A-10 unter dem Finger, bei 844 × 390 der Little Bird.
        cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y)]))
        p.evaluate('tick()')
        assert pult_offen(),(w,h,'Öffnen')
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.evaluate('tick()')
        assert pult_offen(),(w,h,'Loslassen',p.evaluate('s.hof.luft?.art'))
        assert p.locator('#luftwahl .flotte87 button').count()==7

        p.tap('#'+art+'Taste')
        assert p.evaluate('!hofShop.open && s.hof.luft?.art')==art,art
        p.evaluate('tick()')
        p.tap(use)
        p.evaluate('tick();tick()')
        assert p.evaluate('!hofShop.open && !s.hof.luft'),(art,'Rückkehr')

    # Kurzer Tipp ohne Simulationsschritt dazwischen, Abbrechen und Tastatur.
    p.tap(use)
    p.evaluate('tick()')
    assert pult_offen()
    p.tap('#hofZu')
    p.evaluate('tick()')
    assert p.evaluate('!hofShop.open && !s.hof.luft')
    p.keyboard.press('f')
    p.evaluate('tick()')
    assert pult_offen()
    p.focus('#a10Taste')
    p.keyboard.press('Enter')
    assert p.evaluate("!hofShop.open && s.hof.luft?.art==='a10'")
    print('Flugpult · sechs Größen und sieben Einzelstarts OK',flush=True)
    p.set_default_timeout(10000)
    p.evaluate('tick()')
    p.tap(use)
    p.evaluate('tick();tick()')
    # Fernzugriff außerhalb der Interaktionsradien. Die Auswahl darf den
    # Startbefehl weder beim Öffnen noch beim Wechseln der Rubrik auslösen.
    p.evaluate("Object.assign(s.p,{x:0,y:0,z:-9,ground:true});tick()")
    def tab(name):
        p.tap('#kommando10 :is(.tabs10,.unter10) button:text-is("'+name+'")')
        p.evaluate('tick()')

    def passt():
        assert not errors,errors[:2]
        assert p.evaluate("""()=>{
          const b=hofShop.getBoundingClientRect()
          return b.left>=-1&&b.top>=-1&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&
           [...hofShop.querySelectorAll('.inhalt10,.links10,.rechts10,.tabs10,.unter10,#luftwahl')].every(
            e=>!e.clientWidth||e.scrollWidth<=e.clientWidth+2)
        }"""),p.viewport_size

    p.tap('#tabletTaste10')
    assert p.locator('#kommando10 .karteBild10').is_visible()
    tab('Luft')
    assert pult_offen() and p.is_disabled('#acTaste') and not p.is_disabled('#predatorTaste')
    p.tap('#hofZu')
    p.evaluate("""async()=>{
      const {buche}=await import('./werkhof-kasse.js')
      buche(s.hof,480000,'Test','welle')
      tick()
    }""")
    p.keyboard.press('Tab')
    tab('Basis')
    for name in ['Befestigung','Militärbasis','Festung','Kommandozentrum','Zitadelle']:
        p.tap('#kommando10 .aktion10:text("'+name+'")')
        p.evaluate('tick()')
    assert p.evaluate('s.hof.maxHp')==180000
    p.evaluate('s.hof.reviere84=15')
    tab('Außenposten')
    for ort in range(4):
        p.tap('#kommando10 [data-ziel="'+str(ort)+'"]')
        for stufe in [2,3]:
            p.tap('#kommando10 .aktion10:text("Auf Stufe '+str(stufe)+'")')
        assert p.is_disabled('#kommando10 [data-aktion=reisen]')
    assert p.evaluate('s.hof.versorgung.fest86')==[10,10,10,10]
    tab('Truppen')
    p.tap('#kommando10 .links10 button:first-of-type')
    assert p.evaluate('s.hof.soldaten87.length')==1
    p.tap('#hofZu')
    for w,h,art in [(568,320,'predator'),(844,390,'ac'),(760,390,'apache'),(932,430,'a10'),
                    (667,375,'reaper'),(390,844,'littlebird'),(360,740,'blackhawk')]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('tick()')
        p.tap('#tabletTaste10')
        passt()
        tab('Verteidigung')
        passt()
        tab('Upgrades')
        passt()
        tab('Einsatz')
        tab('Luft')
        passt()
        assert pult_offen()
        p.tap('#'+art+'Taste')
        assert p.evaluate('!hofShop.open && s.hof.luft?.art')==art
        p.evaluate('tick()')
        p.tap(use)
        p.evaluate('tick();tick()')
        assert p.evaluate('!s.hof.luft')
        print('Fernflug',w,h,art,flush=True)

    p.set_viewport_size(dict(width=844,height=390))
    p.keyboard.press('o')
    p.evaluate('tick()')
    assert p.locator('#platzieren10').is_visible()
    assert p.locator('#kommando10 [data-art]').count()==7
    # Alle Modelle einmal über die tatsächlichen Auswahlfelder aufrufen.
    muster=p.evaluate("""()=>{
      const liste=new Set(),basis=new Set()
      const oben=()=>document.querySelector('#kommando10 .links10 select')
      const waehlen=(feld,id)=>{feld.value=id;feld.dispatchEvent(new Event('change'))}
      for(const gruppe of Array.from(oben().options,o=>o.value)){
        waehlen(oben(),gruppe)
        for(const id of Array.from(document.querySelectorAll('#kommando10 [data-art]'),b=>b.dataset.art)){
          document.querySelector('#kommando10 [data-art="'+id+'"]').click()
          basis.add(id);liste.add(id)
          const unten=()=>document.querySelector('#kommando10 .rechts10 select')
          for(const n of Array.from(unten()?.options||[],o=>o.value)){
            waehlen(unten(),n);liste.add(n)
            if(!document.querySelector('#platzieren10')||document.querySelector('#kommando10').innerText.includes('NaN'))
              throw Error(n)
          }
        }
      }
      return [basis.size,liste.size]
    }""")
    assert muster==[30,103],muster
    assert not errors,errors[:2]
    tab('Service')
    p.tap('#hofAutoLaden91')
    assert p.evaluate('s.hof.autoLaden91')
    p.tap('#hofAutoLaden91')
    p.tap('#hofZu')
    p.evaluate("""async()=>{
      const {bauen}=await import('./werkhof-basis82.js')
      const {sockel}=await import('./werkhof-dach.js')
      const {starten}=await import('./werkhof.js')
      s.mode='paused'
      if(!bauen(s,'tacker',sockel[1])||!bauen(s,'wache',{x:0,y:0,z:-5}))throw Error('Kauf fehlgeschlagen')
      s.mode='play';starten(s);tick();tick()
    }""")
    p.tap('#tabletTaste10')
    # Auf der Karte gezielt den nördlichen Dachsockel antippen.
    punkt=p.evaluate("""()=>{
      const c=document.querySelector('.karteBild10'),r=c.getBoundingClientRect()
      return [r.x+r.width*(.5+10/c.width),r.y+r.height*(.5-15/c.height)]
    }""")
    p.touchscreen.tap(*punkt)
    assert 'M240B' in p.locator('#kommando10 .aktion10').text_content()
    passt()
    p.tap('#kommando10 .aktion10')
    p.evaluate('tick();tick()')
    assert p.evaluate('s.hof.mg83.art')=='tacker'
    p.tap('#touch [data-key=right]')
    p.evaluate('tick();tick()')
    assert p.evaluate('s.hof.mg83.art')=='wache'
    p.tap('#touch [data-key=left]')
    p.evaluate('tick();tick()')
    assert p.evaluate('s.hof.mg83.art')=='tacker'
    p.keyboard.press('e')
    p.evaluate('tick();tick()')
    assert p.evaluate('s.hof.mg83.art')=='wache'
    p.keyboard.press('q')
    p.evaluate('tick();tick()')
    assert p.evaluate('s.hof.mg83.art')=='tacker'
    p.keyboard.press('Tab')
    assert p.evaluate('hofShop.open&&!s.hof.mg83')
    p.tap('#hofZu')
    assert not errors,errors[:2]
    browser.close()
    print('Tablet · sieben Fernflüge, HQ, Truppen, Bau, Wechsel per Touch und Q/E OK')
