"""Waffenwahl im Archiv und Schrank in Chromium testen.

Optionaler erster Parameter ist das Bilderverzeichnis. --handel prüft nur
den Schrank. --nur-ui überspringt die 3D-Hintergrundwelt im Menütest.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def pruefen(browser, origin, mobil):
    p = browser.new_page(viewport={'width': 390, 'height': 844} if mobil else {'width': 1280, 'height': 720},
                         has_touch=mobil, is_mobile=mobil)
    p.set_default_timeout(45000)
    fehler = []
    p.on('pageerror', lambda e: print('Fehler',e,flush=True) or fehler.append(e.stack or str(e)))
    p.on('console', lambda m: fehler.append([m.text,m.location]) if m.type == 'error' else None)

    def laden(route):
        quelle = (GAME / 'main.js').read_text(encoding='utf8')
        if '--nur-ui' in argv:
            # Für Software-Rendering nur die verdeckte Hintergrundwelt auslassen.
            # Dialoge, 3D-Drehteller, Spielzeit, Inventar und Eingabe bleiben aktiv.
            quelle = quelle.replace('function render(delta){', 'function render(delta){if(s.hof)hofUI.anzeigen(s);return;')
        route.fulfill(content_type='text/javascript', body=quelle.replace('resize();menu();', '''
 window.zustand=()=>s
 window.taste=n=>{knopf=n;pad.poll(performance.now());knopf=-1;pad.poll(performance.now())}
 resize();menu();'''))

    p.route('**/fehldruck/main.js', laden)
    p.goto(origin+'/fehldruck/index.html', wait_until='domcontentloaded')
    klicken = p.tap if mobil else p.click
    warten = p.wait_for_function
    druck = p.keyboard.press
    p.locator('#menu').wait_for(timeout=90000)
    print('Menü', p.viewport_size, flush=True)

    def bild(name):
        warten("()=>Array.from(document.querySelectorAll('dialog[open] .bank img')).every(i=>!i.src||i.complete)")
        if len(argv) > 1 and not argv[1].startswith('--'):
            pfad = Path(argv[1])
            pfad.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=pfad/((name+'-mobil' if mobil else name)+'.png'))
        print(name, p.evaluate("""()=>[...document.querySelectorAll('dialog[open] .bankMatte, dialog[open] .bankWahl')]
          .map(b=>[b.clientWidth,b.scrollWidth,b.clientHeight,b.scrollHeight])"""), fehler, flush=True)
        assert not fehler, fehler[:2]

    def sicht():
        assert p.locator('dialog[open] [data-modell]').count() == 17
        if not mobil:
            assert p.evaluate("""()=>[...document.querySelectorAll('dialog[open] .bankMatte')].every(
             m=>m.scrollHeight<=m.clientHeight && m.scrollWidth<=m.clientWidth)""")

    def pad(n):
        p.evaluate("n=>taste(n)", n)

    klicken('#archiveButton')
    klicken('#arsenalOpen')
    bild('Arsenal')
    sicht()
    assert p.locator('#arsenal [data-art]').count() == 14
    if not mobil:
        p.evaluate("""()=>{window.knopf=-1;Object.defineProperty(navigator,'getGamepads',{configurable:true,
         value:()=>[{index:0,connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===knopf})),axes:[0,0,0,0]}]})}""")
        pad(13)
        assert p.evaluate("document.activeElement.dataset.modell") == 'p08'
        pad(5)
        assert p.evaluate("document.activeElement.dataset.modell") == 'revolver'
        pad(4)
        druck('ArrowRight')
        assert p.evaluate("document.activeElement.dataset.modell") == 'compact'
        print('Pad', flush=True)
        pad(0)
        warten("document.querySelector('#bench').open")
        assert p.input_value('#benchGun') == 'compact'
        pad(1)
        warten("document.querySelector('#arsenal').open")
    print('Suche',flush=True)
    p.fill('#arsenal input[type=search]', 'keineTreffer999999')
    assert p.locator('#arsenal .bankLeer').is_visible()
    p.fill('#arsenal input[type=search]', 'Werfer')
    assert p.locator('#arsenal [data-modell]').count() == 12
    klicken('#arsenal [data-art=gewehre]')
    klicken('#arsenal [data-modell=metalstorm]')
    top = p.evaluate("document.querySelector('#arsenal .bankMatte').scrollTop")
    klicken('#arsenalDetail')
    warten("document.querySelector('#bench').open")
    assert p.input_value('#benchGun') == 'metalstorm'
    klicken('#benchClose')
    warten("document.querySelector('#arsenal').open")
    assert p.locator('#arsenal [data-modell=metalstorm]').get_attribute('aria-pressed') == 'true'
    assert p.evaluate("document.querySelector('#arsenal .bankMatte').scrollTop") == top
    bild('Rueckkehr')
    klicken('#arsenalProbe')
    warten("zustand().mode==='play' && zustand().ausArsenal")
    assert p.evaluate("zustand().w.slots[zustand().w.slot].id") == 'metalstorm'
    druck('p')
    warten("zustand().mode==='paused'")
    assert p.inner_text('#backToBench').lower() == 'zum arsenal'
    klicken('#backToBench')
    warten("document.querySelector('#arsenal').open")
    assert p.locator('#arsenal [data-modell=metalstorm]').get_attribute('aria-pressed') == 'true'
    assert p.evaluate("document.querySelector('#arsenal .bankMatte').scrollTop") == top
    print('Schiessstand und Rückkehr zum Arsenal',flush=True)
    klicken('#arsenalZu')
    klicken('#benchOpen')
    klicken('#benchWahl')
    klicken('#arsenal [data-art=rakete]')
    klicken('#arsenal [data-modell=javelin]')
    klicken('#arsenalDetail')
    assert p.input_value('#benchGun') == 'javelin'
    klicken('#benchClose')
    klicken('#arsenalZu')
    klicken('#archiveClose')
    klicken('#survival')
    warten('zustand().hof?.zeit>0')
    if mobil:
        klicken('#touch [data-key=use]')
    else:
        druck('f')
    warten("document.querySelector('#hofShop').open")
    bild('Shop')
    klicken('#sortiment [data-art=pistolen]')
    klicken('#sortiment [data-modell=eagle]')
    bild('Pistolen')
    sicht()
    klicken('#hofKauf')
    assert p.evaluate("zustand().hof.geld") == 1000
    assert 'SIG Sauer P226' in p.inner_text('#hofPreis')
    bild('Tausch')
    if mobil:
        klicken('#hofAbbruch')
    else:
        pad(1)
    p.fill('#sortiment input[type=search]', 'FAMAS')
    assert p.is_disabled('#hofKauf')
    klicken('#sortiment .bankGeld')
    assert p.locator('#sortiment .bankLeer').is_visible()
    klicken('#sortiment .bankReset')
    klicken('#sortiment [data-art=mp]')
    klicken('#hofKauf')
    assert p.evaluate("zustand().hof.geld") == 400
    assert p.evaluate("zustand().w.slots[1].id") == 'mp'
    p.evaluate("zustand().hof.geld=20000")
    p.fill('#sortiment input[type=search]', 'Hornisse')
    klicken('#hofPruefen')
    assert p.locator('#sortiment [data-platz="3"]').get_attribute('aria-pressed') == 'true'
    bild('Platz4')
    klicken('#hofKauf')
    assert p.evaluate("zustand().w.slots[3].id") == 'hornisse'
    klicken('#hofZu')
    assert not p.is_visible('#hofShop')
    assert not fehler, fehler[:2]
    p.close()


def handel(browser, origin):
    # Isolierter Shop mit der echten Werkhof-Simulation und kontrollierter
    # Zeit. Kein Grafikstart und keine Tastensperren des Hauptmenüs.
    p=browser.new_page(viewport={'width':1280,'height':720})
    fehler = []
    p.on('pageerror', lambda e: fehler.append(e.stack or str(e)))
    p.on('console', lambda m: fehler.append([m.text,m.location]) if m.type=='error' else None)
    p.route('**/fehldruck/main.js',lambda r:r.fulfill(content_type='text/javascript',body=''))
    p.goto(origin+'/fehldruck/index.html',wait_until='domcontentloaded')
    p.evaluate("""async ()=>{
    document.querySelectorAll('body>*:not(dialog)').forEach(n=>n.hidden=true)
    const {werkhofAnzeige}=await import('./werkhof-anzeige.js'),{werkhofStart,hofSchritt,starten}=await import('./werkhof.js')
    const {newGame}=await import('./mission.js'),{angebot}=await import('./werkhof-handel.js')
    const leer=()=>{}
    window.s=werkhofStart(newGame(),31)
    const ui=werkhofAnzeige(()=>s,{mobile:()=>false,flush:leer,unlock:leer,lock:leer},{freeze:leer},leer)
    ui.start(s)
    window.auf=()=>{s.hof.shop='schrank';s.hof.eintritt=s.p.hurt;ui.öffnen()}
    window.weiter=()=>{s.hof.zeit+=1;ui.anzeigen(s)}
    window.tick=()=>{hofSchritt(s,.05,leer);ui.anzeigen(s)}
    window.ag=id=>angebot(s,id)
    window.welle=()=>starten(s)
    auf()
    }""")
    def bild(name):
        if len(argv) > 1 and not argv[1].startswith('--'):
            pfad = Path(argv[1])
            pfad.mkdir(exist_ok=True, parents=True)
            p.wait_for_function("()=>[...document.querySelectorAll('#sortiment img')].every(i=>i.complete)")
            p.screenshot(path=pfad/(name+'.png'))
    p.evaluate("s.hof.geld=5000;weiter()")
    p.click('#sortiment [data-art=pistolen]')
    p.click('#sortiment [data-modell=eagle]')
    p.click('#hofKauf')
    bild('Tausch-bestaetigen')
    p.click('#hofZu')
    assert p.is_visible('#hofShop') and p.evaluate("s.hof.geld===5000")
    p.click('#hofKauf')
    p.click('#hofKauf')
    assert p.evaluate("s.hof.geld===4500 && s.w.slots[0].id==='eagle'")
    assert p.is_disabled('#hofKauf')
    p.evaluate("s.w.slots[0].reserve=0; s.w.slots[0].grip='weight';weiter()")
    p.click('#hofKauf')
    assert p.evaluate("s.w.slots[0].reserve===ag('eagle').max && s.w.slots[0].grip==='weight'")
    assert 'aufgefüllt' in p.inner_text('#quittung')
    p.evaluate('weiter()')
    assert p.is_disabled('#hofKauf')
    p.keyboard.press('Escape')
    assert not p.is_visible('#hofShop')
    p.evaluate("s.hof.fund=true;s.hof.geld=0;auf()")
    assert p.locator('#sortiment [data-modell=rocket]').get_attribute('aria-pressed')=='true'
    assert 'gratis' in p.inner_text('#hofKauf').lower()
    bild('Gratiswerfer')
    p.click('#hofKauf')
    assert p.evaluate("!s.hof.fund&&s.hof.geld===0&&s.w.slots[1].id==='rocket'")
    # Der Kauf bleibt während eines laufenden Angriffs möglich.
    assert p.evaluate("welle() && s.hof.phase==='welle'")
    p.evaluate("s.hof.geld=10000;weiter()")
    p.fill('#sortiment input','FAMAS')
    p.click('#hofKauf')
    assert p.evaluate("s.w.slots[2].id==='famas' && s.hof.phase==='welle'")
    p.evaluate('weiter()')
    p.fill('#sortiment input','G36C')
    p.click('#sortiment [data-platz="1"]')
    p.click('#hofKauf')
    assert 'ersetzt' in p.inner_text('#hofPreis')
    p.click('#hofKauf')
    assert p.evaluate("s.w.slots[1].id==='g36c' && s.w.slots[2].id==='famas' && s.hof.phase==='welle'")
    # Entwürfe bleiben bis zur Bestätigung vom Inventar und Guthaben getrennt.
    p.evaluate('weiter()')
    p.click('#sortiment .bankReset')
    p.click('#sortiment [data-art=mp]')
    p.click('#sortiment [data-modell=mp5]')
    p.click('#sortiment .bankMerken')
    p.click('#sortiment .bankFavoriten')
    assert p.locator('#sortiment [data-modell]').count()==1
    p.click('#sortiment .bankMerken')
    p.click('#sortiment .bankReset')
    p.select_option('#sortiment .bankSort','schaden')
    p.fill('#sortiment input','mp5')
    p.click('#sortiment .bankZiel')
    assert p.evaluate("s.hof.sparziel.id==='mp5'&&s.hof.sparziel.preis===710")
    vorher=p.evaluate("s.hof.geld")
    p.click('#sortiment .bankStudioStart')
    p.wait_for_function("document.querySelector('#sortiment canvas').dataset.model==='mp5'")
    p.click('#sortiment [data-zoom="15"]')
    p.wait_for_function("document.querySelector('#sortiment .bankZentrum').textContent.includes('115')")
    p.select_option('#sortiment .bankVergleich select','g36c')
    assert 'G36C' in p.inner_text('#sortiment table') and 'Feuerrate' in p.inner_text('#sortiment table')
    p.select_option('#sortiment [data-teil=optic]',index=1)
    p.click('#sortiment .bankSichern')
    p.click('#sortiment .bankSerie')
    p.click('#sortiment .bankLaden')
    assert '805' in p.inner_text('#sortiment .bankAnwenden')
    bild('Umbau')
    p.set_viewport_size({'width':390,'height':844})
    bild('Umbau-mobil')
    p.set_viewport_size({'width':1280,'height':720})
    p.click('#sortiment .bankAnwenden')
    assert vorher==p.evaluate("s.hof.geld")
    p.click('#hofKauf')
    assert p.evaluate("s.hof.geld")==vorher-805
    assert p.evaluate("!s.hof.sparziel && s.w.slots[s.w.slot].id==='mp5'")
    p.evaluate('weiter()')
    p.click('#sortiment .bankStudioStart')
    p.select_option('#sortiment [data-teil=optic]',index=0)
    p.click('#sortiment .bankAnwenden')
    p.click('#hofKauf')
    assert p.evaluate("s.hof.geld")==vorher-805
    p.evaluate('weiter()')
    p.click('#sortiment .bankVerkauf')
    p.click('#hofKauf')
    assert p.evaluate("s.hof.geld")==vorher-805+355
    assert p.evaluate("s.w.slots.every(g=>g?.id!=='mp5')")
    p.evaluate('weiter()')
    p.click('#sortiment .bankSchnell')
    assert '805' in p.inner_text('#hofKauf')
    p.click('#hofAbbruch')
    p.click('#sortiment .bankStudioStart')
    p.click('#hofMehr')
    assert p.is_hidden('#sortiment canvas')
    p.click('#hofMehr')
    assert p.is_visible('#sortiment .bankMatte')
    p.set_viewport_size({'width':844,'height':390})
    p.click('#sortiment [data-art=pistolen]')
    bild('Querformat')
    p.evaluate("s.p.hurt=(s.p.hurt||0)+1;tick()")
    assert not p.is_visible('#hofShop')
    assert not fehler, fehler[:2]
    p.close()
    print('OK · Tausch, Reserve, Gratiswerfer, Wellenkauf, Zielwahl und Abbruch bei Schaden', flush=True)


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    origin = 'http://127.0.0.1:'+str(srv.server_port)
    handel(browser, origin)
    if '--handel' not in argv:
        for mobil in (False, True):
            pruefen(browser, origin, mobil)
    browser.close()
if '--handel' not in argv:
    print('OK · Waffenbank · Archiv und Werkhof')
