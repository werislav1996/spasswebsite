"""Werkhof 8.3 · Stufenkauf, Baukarte, Ego-Bau und schweres MG.
Optional mit --bilder <Ordner> die Modelle in WebGL darstellen.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler

mobil = '--touch' in argv
bilder = Path(argv[argv.index('--bilder') + 1]) if '--bilder' in argv else None


def probe(r):
    body = (GAME / 'main.js').read_text(encoding='utf8')
    body = body.replace('await prepareGraphics()', 'await Promise.resolve()')
    body = body.replace('resize();menu();', '''window.zustand=()=>s
    window.zeichnen=()=>render(1/60)
    window.schritt=(i={})=>step(s,i,1/120,emit)
    resize();menu();''')
    if bilder:
        body = body.replace('requestAnimationFrame(animate)', 'void 0')
    else:
        body = body.replace('window.zustand=()=>s', 'renderer.render=()=>{};window.zustand=()=>s')
    r.fulfill(content_type='text/javascript', body=body)


def spiel(p):
    fehler = []
    p.route('**/fehldruck/main.js', probe)
    p.on('pageerror', lambda e: (fehler.append(e.stack or str(e)), print(e.stack or e, flush=True)))
    p.on('console', lambda m: fehler.append(m.text) if m.type == 'error' else None)
    p.set_default_timeout(180000)
    p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/index.html', wait_until='domcontentloaded')
    wahl = p.tap if mobil else p.click

    def taste(taste,key):
        if mobil:
            p.tap('#touch [data-key='+key+']')
        else:
            p.keyboard.press(taste)
    wahl('#survival')
    p.wait_for_function("()=>!!zustand().hof")
    p.set_default_timeout(30000)
    p.evaluate('''async ()=>{
      const {buche}=await import('./werkhof-kasse.js')
      const h=zustand().hof
      buche(h,50000,'Probe','welle')
      h.bis=1000
    }''')

    def warte(q):
        p.wait_for_function('()=>'+q, polling=80)

    def bild(name):
        p.evaluate('zeichnen()')
        p.wait_for_timeout(240)
        p.screenshot(path=bilder / f'{name}.png', scale='css')
        print(name, flush=True)
        assert not fehler, fehler

    if bilder:
        bilder.mkdir(exist_ok=True, parents=True)
        if p.locator('#dragMouse').is_visible():
            p.click('#dragMouse')
        p.evaluate('''async ()=>{
          const s=zustand(),h=s.hof
          const {bedarfKaufen}=await import('./werkhof-bedarf.js')
          const {bauen,module82}=await import('./werkhof-basis82.js')
          h.shop='schrank'
          for(let i=0;i<4;i++){h.zeit++;if(!bedarfKaufen(s,'ausbau','stufe'))throw Error('Ausbau')}
          h.shop=null
          s.mode='paused'
          const arten=['wache','mg','flak','granat','licht','kamera','stahl','sack','sani','generator','munition','melder','draht','sensor']
          const ort=[[-5,-2],[-2,-2],[1,-2],[4,-2],[7,-2],[10,-2],[-10,2],[-10,5],[-4,16],[-1,16],[2,16],[5,16],[8,16],[11,16]]
          for(const [i,art] of arten.entries()){
            const [x,z]=ort[i]
            if(!bauen(s,art,{x,y:12.26,z}))throw Error('Standort '+art)
          }
          if(arten.length!==Object.keys(module82).length)throw Error('Modulliste')
          s.mode='play';h.zeit+=6;h.bis=30
          Object.assign(s.p,{x:-7,y:12.26,z:1,yaw:1.07,pitch:-.12,ground:true})
          schritt()
        }''')
        bild('Lafetten')
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:-6,z:12,yaw:2.41,pitch:-.12})
          schritt()
        }''')
        bild('Versorgung')
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:-2,z:-1,yaw:0,pitch:0})
          schritt({use:true})
          if(!s.hof.mg83)throw Error('Kein M2')
        }''')
        bild('M2')
        p.evaluate('''async ()=>{
          const s=zustand(),h=s.hof
          schritt({use:true});schritt()
          const {startEgo83}=await import('./werkhof-ego83.js')
          Object.assign(s.p,{x:8,z:12,yaw:0,pitch:-.41})
          s.mode='paused';startEgo83(s,'mg');s.mode='play'
          schritt()
          if(h.ego83?.sperre)throw Error(h.ego83.sperre)
        }''')
        bild('Ego-Bau')
        return

    # UI-Probe mit tatsächlichen Eingaben. Nur die Ausgangsposition in
    # Reichweite des Bauorts und des MG wird für das Testspiel vorgegeben.
    warte('zustand().hof.zeit>0')
    taste('f','use')
    wahl('#hofMehr')
    wahl('[data-bereich=ausbau]')
    for hp in (1300, 1700, 2200, 3000):
        wahl('[data-bedarf=stufe]')
        wahl('#bedarfKauf')
        warte(f'zustand().hof.maxHp==={hp}&&zustand().hof.zeit>=zustand().hof.kasse')
    wahl('#hofZu')
    warte('!hofShop.open')
    p.evaluate('Object.assign(zustand().p,{x:0,y:0,z:-4,yaw:0,pitch:-.4,ground:true})')
    wahl('#hofKarteTaste')
    wahl('#hofBauen')
    assert '0/20' in p.locator('#hofBauen').inner_text()
    p.select_option('#hofWerkzeug select', 'mg')
    wahl('#hofDrehen83')
    wahl('#hofEgo83')
    warte("zustand().hof.ego83?.teil?.art==='mg'")
    assert p.evaluate('!zustand().hof.ego83.sperre')
    taste('r','reload')
    warte('Math.abs(zustand().hof.ego83?.yaw)===Math.PI')
    if mobil:
        p.tap('#touch [data-key=fire]')
    else:
        p.mouse.click(544, 352)
    warte('zustand().hof.versorgung.bauten.length===1')
    warte('!zustand().hof.sperre')
    p.evaluate('''()=>{
      const s=zustand(),b=s.hof.versorgung.bauten[0]
      Object.assign(s.p,{x:b.x,y:0,z:b.z+1,yaw:0,pitch:0,ground:true})
    }''')
    taste('f','use')
    warte("zustand().hof.mg83?.rest===150")
    wahl('#sofort')
    warte("zustand().hof.phase==='welle'")
    if mobil:
        for _ in range(3):
            p.tap('#touch [data-key=fire]')
            p.wait_for_timeout(300)
    else:
        p.mouse.down()
    warte('zustand().hof.mg83.rest<=147')
    if not mobil:
        p.mouse.up()
    taste('f','use')
    warte('!zustand().hof.mg83')
    assert not fehler, fehler
    print('Werkhof 8.3 · HQ-Ausbau, Ego-Bau, Drehung, M2-Dauerfeuer und Ausstieg bestanden')


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    fenster = dict(width=844, height=390) if mobil else dict(width=1136, height=660)
    spiel(browser.new_page(device_scale_factor=1 if bilder else .45, has_touch=mobil, viewport=fenster))
    browser.close()
