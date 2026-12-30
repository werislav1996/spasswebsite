"""Tatsächliche Rad- und Touch-Ereignisse durch den Eingabepuffer bis zum Geschütz."""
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
    p=browser.new_page(has_touch=True,viewport={'width':844,'height':390})
    errors=[]
    p.on('pageerror',lambda e: (print(e.stack,flush=True),errors.append(e.stack)))
    html=(GAME/'index.html').read_text().split('<script src="../assets/cast')[0]
    p.route('**/visier.html',lambda r:r.fulfill(body=html,content_type='text/html'))
    p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/visier.html',wait_until='domcontentloaded')
    p.evaluate("""async()=>{
      const {newGame,step,focus}=await import('./mission.js')
      const {werkhofStart}=await import('./werkhof.js')
      const {bauen}=await import('./werkhof-basis82.js')
      const {sockel}=await import('./werkhof-dach.js')
      const {fern86}=await import('./werkhof-ego83.js')
      const {input}=await import('./controls.js')
      const {tastenbild}=await import('./tastenbild.js')
      window.s=werkhofStart(newGame(),31)
      const controls=input(()=>s,()=>({sensitivity:1,impulse:1}),()=>{})
      document.body.querySelectorAll(':scope > :not(#game):not(#view)').forEach(e=>e.hidden=true)
      game.hidden=false
      game.classList.add('werkhof','hofBaut83','hofDachHand')
      s.mode='paused'
      s.hof.geld=3000
      if(!bauen(s,'tacker',sockel[1])||!bauen(s,'aktenwolf',sockel[2]))throw Error('Bau')
      s.mode='play'
      const weiter=i=>step(s,i,1/30,()=>{})
      for(let n=0;n<15;n++)weiter({guide:n===0})
      if(!fern86(s,s.hof.versorgung.bauten[0]))throw Error('Übernahme')
      weiter({})
      window.tick=()=>{
        const i=controls.sample(performance.now()+5)
        weiter(i)
        tastenbild(s,focus(s),true)
        return i
      }
      tick()
    }""")
    p.set_default_timeout(10000)
    for key in ['aim','fire','reload','use']:
        assert p.is_visible(f'#touch [data-key={key}]'),key
    assert not p.is_visible('#touch [data-key=grenade]')
    for key,art in [('e','aktenwolf'),('q','tacker')]:
        p.keyboard.down(key)
        p.evaluate('tick();tick()')
        p.keyboard.down(key)
        assert p.evaluate('tick();s.hof.mg83.art')==art
        p.keyboard.up(key)
    def tap(key):
        p.tap(f'#touch [data-key={key}]')
        return p.evaluate('tick()')
    tap('left')
    assert p.evaluate("s.hof.mg83.art==='aktenwolf'")
    tap('right')
    assert p.evaluate("s.hof.mg83.art==='tacker'")
    assert tap('reload')['reload']
    assert p.evaluate('s.hof.fernblick86.waerme===1')
    assert tap('aim')['aim']
    assert p.evaluate('s.hof.fernblick86.zoom90>1')
    p.mouse.move(425,160)
    p.mouse.wheel(0,-120)
    p.wait_for_function('()=>{tick();return s.hof.fernblick86.optik90===3.5}')
    assert p.evaluate('s.hof.mg83.rest===120')
    assert not tap('aim')['aim']
    tap('fire')
    assert p.evaluate('s.hof.mg83.rest===119')
    tap('use')
    assert p.evaluate('!s.hof.mg83')
    p.keyboard.down('e')
    assert p.evaluate('tick().lean')==1
    p.keyboard.up('e')
    assert not errors,errors[:1]
    print('Q/E-Wechsel, Touch-Zoom, Wärmebild, Mausrad, Schuss und Rückgabe OK')
    browser.close()
