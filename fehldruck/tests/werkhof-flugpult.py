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
    assert not errors,errors[:2]
    browser.close()
    print('Flugpult · 6 Displaygrößen, 7 Einzelstarts, Rückkehr, Kurztipp und Tastatur OK')
