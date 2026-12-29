"""Baumenü mit den echten Stilen, Kontoständen und Eingabeereignissen in Chromium."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

out = Path(argv[1]) if len(argv)>1 else None
if out:
    out.mkdir(parents=True,exist_ok=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium') or pw.chromium.executable_path)
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda err: errors.append(err.stack))
    html=(GAME/'index.html').read_text().split('<body>')[0]+'<body><button id="karte"><canvas></canvas><span></span></button>'
    p.route('**/menue.html',lambda r:r.fulfill(body=html,content_type='text/html'))
    p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/menue.html')
    p.evaluate("""async()=>{
     const {karte80}=await import('./werkhof-karte80.js')
     const {werkhofStart}=await import('./werkhof.js'),{newGame}=await import('./mission.js')
     window.s=werkhofStart(newGame(),31)
     s.mode='play'
     karte80(()=>s,{mobile:()=>false},{pause:()=>s.mode='paused',resume:()=>s.mode='play'},karte)
     karte.click()
     hofDachBauen.click()
    }""")
    p.evaluate("document.fonts.ready")
    for width,height in [(1280,720),(844,390),(568,320),(390,844),(360,640)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert p.evaluate("""()=>{
          const btn=hofEgo83.getBoundingClientRect()
          return [hofKarte80,hofKatalog,hofBaudetails,hofModelle].every(q=>q.scrollWidth<=q.clientWidth+1)
           &&btn.bottom<=innerHeight && btn.top>0 && hofEgo83.offsetHeight>=30
           && document.elementFromPoint(btn.x+btn.width/2,btn.y+btn.height/2)===hofEgo83
        }"""),(width,height,errors)
        if out:
            p.screenshot(path=out/f'menu-{width}.png')
    p.set_viewport_size(dict(width=1280,height=720))
    p.click('[data-gruppe=Alle]')
    assert p.locator('#hofModelle button').count()==103
    p.click('#hofFrei87')
    assert 0<p.locator('#hofModelle button').count()<103
    p.click('#hofFrei87')
    p.fill('#hofBausuche','Überwachungskamera')
    assert p.locator('[data-art=kamera]').is_visible()
    p.fill('#hofBausuche','gibtsgarnicht')
    assert p.locator('#hofEgo83').is_disabled()
    p.fill('#hofBausuche','')
    p.click('#hofBauZurueck')
    p.evaluate("s.hof.hp=s.hof.maxHp=180000;s.hof.geld=1000000")
    p.click('#hofBauen')
    p.click('[data-gruppe=Alle]')
    assert p.evaluate("""()=>[...hofModelle.children].every(b=>{
     b.click()
     return hofBaudetails.querySelector('h3')?.textContent && !/undefined|NaN/.test(hofBaudetails.textContent)
    })""")
    assert not errors,errors[:2]
    p.click('[data-gruppe=Werkzeuge]')
    assert p.locator('#hofModelle button').count()==4
    assert p.locator('#hofEgo83').is_disabled()
    p.click('[data-gruppe=Dachgeschütze]')
    p.click('[data-art=tacker]')
    p.click('#hofModellAusbau')
    assert p.evaluate("s.hof.versorgung.modellstufen.tacker===2 && s.hof.geld===999625")
    p.keyboard.press('Escape')
    assert p.evaluate("hofKarte80.open && hofKatalog.hidden && hofBudget80.textContent.includes(hofBaugeld.textContent)")
    p.click('#hofDachBauen')
    p.click('#hofSerie88')
    p.click('#hofEgo83')
    assert p.evaluate("s.hof.ego83.serie && !s.hof.versorgung.bauten.length && !hofKarte80.open")
    assert not errors,errors[:2]
    browser.close()
    print('103 Modelle, 5 Bildschirmgrössen, Suche, Freigaben, Werkzeug und Stufenkauf OK')
