"""8.0h · Einen echten Browserstand über Neuladen und Niederlage hinaus prüfen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

def probe(route):
    js = (GAME / 'main.js').read_text(encoding='utf8')
    js = js.replace('resize();menu();', 'renderer.render=()=>{};window.zustand=()=>s;resize();menu();')
    js = js.replace('await prepareGraphics()', 'await Promise.resolve()')
    js = js.replace('function render(delta){','function render(delta){if(s.hof)hofUI.anzeigen(s);return;')
    route.fulfill(content_type='text/javascript', body=js)

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
                                 args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.route('**/fehldruck/main.js',probe)
    p.set_default_timeout(60000)
    def klick(id):
        p.locator('#'+id).click()
    def bild(name):
        if len(argv)>1:
            ziel=Path(argv[1])
            ziel.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=ziel/(name+'.png'),scale='css')
    def warte(expr):
        try:
            p.wait_for_function('()=>'+expr, polling=60)
        except Exception:
            print(expr,p.evaluate('()=>[zustand().mode,zustand().hof?.phase,zustand().hof?.zeit,zustand().hof?.geld,zustand().hof?.standHinweis]'))
            raise
        assert not errors,errors
    try:
        p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html')
        klick('hofOptionen')
        assert p.locator('#hofPlatz83 option').count()==3
        p.select_option('#hofPlatz83','2')
        assert p.locator('#hofLaden83').is_disabled()
        p.locator('[data-stufe="hard"]').click()
        klick('hofTempo')
        klick('hofOhne')
        bild('Einsatzplan')
        klick('hofLos')
        warte("zustand().hof?.zeit>0")
        assert p.evaluate("zustand().difficulty==='hard'&&zustand().hof.modus.tempo&&zustand().hof.modus.ohneHeilung")
        # Nur die Gegner der ersten Welle überspringen. Der Abschluss, Einkauf
        # und das Wiederherstellen laufen über die normalen Spielpfade.
        assert p.evaluate("""async()=>{
          const {starten}=await import('./werkhof.js'),s=zustand()
          const {blastDamage}=await import('./environment.js')
          blastDamage(s,{x:39,y:1,z:5.5},()=>{},2.1,3)
          blastDamage(s,{x:2,y:1,z:14},()=>{},2.1,3)
          s.p.hp=73;s.hof.lauf=s.hof.plan.menge
          return starten(s)
        }""")
        warte("zustand().hof.phase==='pause'&&zustand().hof.geld===1225")
        assert p.evaluate("zustand().p.hp===73")
        # Die tatsächliche Dauer nochmals nach dem Laden prüfen. Dem
        # Software-Browser für den Einkauf zusätzliche Zeit einräumen.
        p.evaluate("zustand().hof.bis+=120")
        p.keyboard.press('f')
        warte('document.querySelector("#hofShop").open')
        p.click('[data-fach=munition]')
        p.locator('[data-bereich="schutz"]').click()
        p.locator('[data-bedarf="helm"]').click()
        klick('bedarfKauf')
        warte("zustand().hof.versorgung.helm===25&&zustand().hof.geld===1075")
        warte("JSON.parse(localStorage.getItem('nassfutter.fehldruck.werkhof.stand.v1.2'))?.hof.geld===1075")
        p.reload(timeout=90000)
        warte('!document.querySelector("#hofFortsetzen").hidden')
        bild('Fortsetzen')
        assert p.evaluate("localStorage.getItem('nassfutter.fehldruck.werkhof.stand.v1')===null")
        klick('hofOptionen')
        assert p.input_value('#hofPlatz83')=='2'
        p.select_option('#hofPlatz83','1')
        assert p.locator('#hofLaden83').is_disabled()
        p.select_option('#hofPlatz83','2')
        klick('hofLaden83')
        warte("zustand().hof?.welle===2&&zustand().hof.phase==='pause'")
        assert p.evaluate("zustand().p.hp===73&&zustand().hof.geld===1075&&zustand().hof.versorgung.helm===25")
        assert p.evaluate("""async()=>{
          const {stand,clear}=await import('./space.js'),s=zustand()
          return s.hof.plan.fronten.join(',')==='West'&&stand(s,38,0,5.5)&&
            clear(s,{x:2,y:1.5,z:12},{x:2,y:1.5,z:14})&&
            !clear(s,{x:-2,y:1.5,z:12},{x:-2,y:1.5,z:14})
        }""")
        assert p.evaluate("zustand().hof.bis-zustand().hof.zeit>70&&zustand().hof.bis-zustand().hof.zeit<=90&&zustand().difficulty==='hard'")
        p.evaluate("zustand().p.hp=0")
        warte('!document.querySelector("#hofEnde").hidden')
        p.locator('#hofDetails summary').click()
        bild('Bilanz')
        assert '1’075 Cr' in p.locator('#hofDetails').inner_text()
        klick('hofWeiter')
        warte("zustand().hof?.welle===2&&zustand().mode==='play'")
        assert p.evaluate('zustand().hof.geld===1075')
        print('OK · Einstellungen, Wellenabschluss, Versorgung, Browserneustart, Bilanz und Fortsetzen')
    finally:
        print('Browserfehler',errors,flush=True)
        browser.close()
