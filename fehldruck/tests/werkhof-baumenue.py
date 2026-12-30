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
    p.on('pageerror',lambda err: (print(err.stack,flush=True),errors.append(err.stack)))
    html=(GAME/'index.html').read_text().split('<body>')[0]+'<body><button id="karte"><canvas></canvas><span></span></button>'
    p.route('**/menue.html',lambda r:r.fulfill(body=html,content_type='text/html'))
    p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/menue.html')
    p.add_script_tag(url='../assets/cast/three.min.js')
    p.evaluate("""async()=>{
     const {karte80}=await import('./werkhof-karte80.js')
     const {werkhofStart}=await import('./werkhof.js'),{newGame}=await import('./mission.js')
     window.s=werkhofStart(newGame(),31)
     s.mode='play'
     window.testkarte=karte80(()=>s,{mobile:()=>false},{pause:()=>s.mode='paused',resume:()=>s.mode='play'},karte)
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
    assert not p.locator('#hofUpgrades').count()
    p.click('#hofBauZu')
    p.evaluate("testkarte.bereich('Dachgeschütze')")
    for width,height in [(1280,720),(844,390),(568,320),(390,844),(360,640)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert p.evaluate("""()=>[hofKatalog,hofBaudetails,hofModelle].every(q=>q.scrollWidth<=q.clientWidth+1)
          &&hofModelle.clientHeight>=36&&[...hofUpgrades.children].every(b=>b.clientWidth>=hofUpgrades.clientWidth-2 && b.querySelector("small").offsetHeight>0)"""), (width,height)
        if out:
            p.screenshot(path=out/f'ausbau-{width}.png')
    p.set_viewport_size(dict(width=1280,height=720))
    preview=p.locator('#hofVorschau90 canvas')
    before=preview.evaluate('c=>c.toDataURL()')
    preview.press('ArrowRight')
    assert before!=preview.evaluate('c=>c.toDataURL()')
    p.click('[data-ausbau=vorrat]')
    assert p.evaluate("s.hof.versorgung.modellstufen.tacker===2 && s.hof.geld===999625")
    p.click('#hofAlles90')
    assert p.evaluate("""s.hof.geld===980875 && s.hof.versorgung.modellstufen.tacker===6
      && s.hof.technik.tacker.join()==='5,5,5,5' && hofAlles90.disabled && hofKatalog.contains(document.activeElement)""")
    p.keyboard.press('Escape')
    assert p.evaluate("hofKarte80.open && hofKatalog.hidden && hofBudget80.textContent.includes(hofBaugeld.textContent)")
    p.click('#hofKarteZu')
    p.evaluate("testkarte.bereich('standorte')")
    p.click('[data-ziel="0"]')
    assert not p.locator('[data-aktion=reisen]').count()
    p.evaluate("s.hof.phase='pause';s.hof.reviere84=15")
    for width,height in [(1280,720),(844,390),(568,320),(390,844),(360,640)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.click('[data-ziel="3"]')
        assert p.evaluate("""()=>{
          const a=hofStandorte90.querySelector('[data-ziel="3"]').getBoundingClientRect()
          return a.left>=0 && a.right<=innerWidth && a.top>=0 && a.bottom<=innerHeight
        }""")
        assert p.evaluate("""()=>[hofStandorte90,...hofStandorte90.querySelectorAll('.ortRaster,section')]
           .every(q=>q.scrollWidth<=q.clientWidth+1)"""), (width,height)
        if out:
            p.screenshot(path=out/f'orte-{width}.png')
    p.click('[data-aktion=ausbauen]')
    assert p.evaluate("s.hof.versorgung.fest86[3]===2")
    p.click('[data-aktion=auto]')
    assert p.evaluate("s.hof.lokal86[3].voll")
    p.click('[data-aktion=reisen]')
    assert p.evaluate("s.mode==='play' && Math.hypot(s.p.x+40,s.p.z-68)<5 && !hofKarte80.open")
    p.evaluate("testkarte.bereich('standorte')")
    p.click('[data-aktion=reisen]')
    assert p.evaluate("s.mode==='play' && s.p.y>10")
    p.click('#karte')
    p.click('#hofDachBauen')
    p.click('#hofSerie88')
    p.click('#hofEgo83')
    assert p.evaluate("s.hof.ego83.serie && !s.hof.versorgung.bauten.length && !hofKarte80.open")
    assert not errors,errors[:2]
    browser.close()
    print('103 Modelle, 5 Bildschirmgrössen, Suche, Freigaben, 3D-Vorschau, Ausbau, Automatik und Schnellreise OK')
