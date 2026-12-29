"""8.0b/f · Tasten, Pausenuhr, Kassenmeldungen und Platzbedarf im Spiel-HUD."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def probe(route):
    # WebGL pausiert. Die Spielschleife samt Eingaben und Canvas-Anzeigen läuft weiter.
    js = (GAME / 'main.js').read_text(encoding='utf8')
    js = js.replace('resize();menu();', 'renderer.render=()=>{};window.zustand=()=>s;resize();menu();')
    js = js.replace('await prepareGraphics()', 'await Promise.resolve()')
    route.fulfill(content_type='text/javascript', body=js)


def platz(page, ids):
    fehler = page.evaluate('''ids=>{
      const fehler=[]
      const knöpfe=ids.map(id=>document.getElementById(id))
      const ziel=ids.includes('hofWelle')?document.querySelector('#touch button[data-key=alt]'):null
      if(ziel?.offsetWidth)knöpfe.push(ziel)
      for(const knopf of knöpfe){
        const {x,y,width:w,height:h,right,bottom}=knopf.getBoundingClientRect()
        if(!w||!h||x<0||y<0||right>innerWidth||bottom>innerHeight)
          fehler.push([knopf.id,'ausserhalb',x,y,w,h])
        if(knopf.matches('button')&&!knopf.contains(document.elementFromPoint(x+w/2,y+h/2)))
          fehler.push([knopf.id,'verdeckt',x,y,w,h])
        for(const b of knöpfe.slice(knöpfe.indexOf(knopf)+1)){
          const r=b.getBoundingClientRect()
          if(x<r.right&&y<r.bottom&&r.x<right&&r.y<bottom)
            fehler.push([knopf.id,b.id,'überlappen',x,y,w,h,r.x,r.y,r.width,r.height])
        }
      }
      return fehler
    }''',ids)
    assert not fehler, (page.viewport_size,fehler)


def prüfen(p, mobil, grössen):
    p.route('**/fehldruck/main.js',probe)
    p.set_default_timeout(90000)
    p.on("console",lambda m: fehler.append(m.text) if m.type=="error" else None)
    p.on('pageerror', lambda e: (fehler.append(str(e)),print(e)))
    p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/index.html',wait_until='domcontentloaded',timeout=90000)
    def warte(expr):
        p.wait_for_function('()=>'+expr)
    def klick(sel):
        p.tap(sel) if mobil else p.click(sel)
    def bild(titel):
        if len(argv)>1:
            ziel=Path(argv[1])
            ziel.mkdir(exist_ok=True,parents=True)
            p.screenshot(path=ziel/f"{titel}-{p.viewport_size['width']}.png",scale='css')
    def formatwechsel(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        # Beim Drehen leert main.js den Eingabepuffer. Erst nach diesem
        # Ereignis die nächste Taste senden, auch bei langsamer Software-Grafik.
        p.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
    def formate(titel,ids):
        print(titel, grössen, flush=True)
        for w,h in grössen:
            formatwechsel(w,h)
            bild(titel)
            # Im Querformat unter 511 px Höhe entfällt die Sparzielzeile.
            platz(p,ids+(['hofSparziel'] if titel=='ausbau88' and h>510 else []))
        formatwechsel(*grössen[0])
    if not mobil:
        p.locator('#menu').wait_for()
        p.evaluate("document.getElementById('dragPref').click()")
    klick('#survival')
    warte('zustand().hof?.zeit>0')
    # Das Erstellen der Bilder kann bei reiner Software-Grafik länger als
    # die Vorbereitungsphase dauern. Den Wellenstart für diesen Test verschieben.
    p.evaluate("zustand().hof.bis=zustand().hof.zeit+360")
    sichtbar=['hofKarteTaste','hofGuthaben','hofGegner','hofHp','pause','sofort']
    formate('boden',sichtbar+['health','armament'])
    if mobil:
        klick('#hofKarteTaste')
    else:
        p.keyboard.press('l')
    warte("hofKarte80.open&&zustand().mode==='paused'")
    t=p.evaluate('zustand().hof.zeit')
    assert p.locator('#hofSeiten81 button').all_text_contents()==['Nord']
    formate('karte',['hofKarteZu','hofZoom81'])
    klick('#hofZoom81')
    assert p.locator('#hofZoom81').get_attribute('aria-pressed')=='true'
    assert 'HQ-Detail' in p.locator('.hofPlan canvas').get_attribute('aria-label')
    bild('hq')
    klick('#hofZoom81')
    for sel in ['[data-karte=gegner]','[data-karte=mini]']:
        klick(sel)
        assert p.locator(sel).get_attribute('aria-pressed')=='false'
    assert not p.locator('#hofKarteTaste canvas').is_visible()
    assert p.evaluate('zustand().hof.zeit')==t
    if mobil:
        klick('#hofKarteZu')
    else:
        p.keyboard.press('l')
    warte("!hofKarte80.open&&zustand().mode==='play'")
    p.evaluate('''async()=>{
      const {buche}=await import('./werkhof-kasse.js')
      const s=zustand(),h=s.hof
      buche(h,50,'Testwaffe','abschuss','pistol')
      buche(h,75,'Testwaffe','abschuss','pistol')
      buche(h,-100,'Testpaket','munition')
      s.hit=s.t
      h.sparziel={name:'Werkstatt',id:'werkstatt',preis:3200}
      h.maxHp=1300;h.hp=650
      h.versorgung.posten.Nord.mine=true
      h.versorgung.ladungen.Süd=true
    }''')
    warte("hofBuchungen.textContent.includes('125 Cr · 2 Abschüsse · Testwaffe')&&hofBuchungen.textContent.includes('−100 Cr · Testpaket')")
    assert '025' in p.locator('#hofGuthaben').inner_text()
    assert p.locator('#hofHpBalken').evaluate("e=>e.style.width")=='50%'
    bild('buchungen')
    # Spätere Welle mit allen vier Angriffsrichtungen. Auch die Luftansicht
    # muss die Ankündigung bei ausgeblendeter Minikarte zeigen.
    fronten=p.evaluate('''async()=>{
      const {plan}=await import('./werkhof-wellen.js')
      const h=zustand().hof
      h.welle=10;h.plan=plan(h.seed,h.welle)
      return h.plan.fronten
    }''')
    if mobil:
        klick('#hofKarteTaste')
    else:
        p.keyboard.press('l')
    warte("hofKarte80.open")
    assert p.locator('#hofSeiten81 button').all_text_contents()==fronten
    formate('vier-seiten',['hofKarteZu','hofZoom81'])
    for _ in range(3):
        klick('#hofSeiten81 button[aria-pressed=true]')
    assert p.locator('#hofSeiten81 button[aria-pressed=true]').all_text_contents()==fronten[-1:]
    bild('route')
    klick('#hofZoom81')
    assert p.locator('#hofSeiten81 button[aria-pressed=true]').count()==1
    bild('route-hq')
    # Ein Kartenklick setzt keinen Posten, erst Feuer in der Egoansicht.
    klick('#hofEtagen button:last-child')
    assert 'Dach' in p.locator('.hofPlan canvas').get_attribute('aria-label')
    bild('dach')
    klick('#hofEtagen button:first-child')
    klick('.hofPlan canvas')
    assert not p.locator('#hofAufstellen').count()
    klick('#hofBauen')
    klick('#hofModelle [data-art=wache]')
    assert p.evaluate('zustand().hof.geld')==1025
    bild('bauplan')
    klick('#hofEgo83')
    p.evaluate('Object.assign(zustand().p,{x:0,y:0,z:-2,yaw:0,pitch:-.51,ground:true,vy:0})')
    warte('zustand().hof.ego83?.punkt.z===-5&&!zustand().hof.ego83.sperre')
    if mobil:
        klick('#touch [data-key=fire]')
    else:
        p.mouse.click(410,180)
    warte('zustand().hof.geld===385')
    assert p.evaluate('zustand().hof.versorgung.bauten.map(b=>[b.art,b.x,b.y,b.z])')==[['wache',0,0,-5]]
    p.evaluate('Object.assign(zustand().p,{x:-5.18,y:12.26,z:2.32,yaw:-1.57,pitch:-.06,ground:true,vy:0})')
    if mobil:
        klick('#hofKarteTaste')
    else:
        p.keyboard.press('l')
    for sel in ['[data-karte=gegner]','[data-karte=mini]']:
        klick(sel)
    p.keyboard.press('Escape')
    warte("!hofKarte80.open&&zustand().mode==='play'")
    # Kontostand und HQ-Leiste müssen auch im Vollausbau neben Pause passen.
    p.evaluate('''async()=>{
      const {buche}=await import('./werkhof-kasse.js')
      const h=zustand().hof
      buche(h,2911900,'Ausbauprobe','welle')
      h.hp=h.maxHp=180000
    }''')
    warte("hofGuthaben.textContent.includes('2’912’285')")
    formate('ausbau88',sichtbar+['hofSaldo84','armament'])
    for art in ['ac','predator']:
        assert p.evaluate('''async art=>{
          const {startLuft}=await import('./werkhof-luft.js')
          const s=zustand()
          Object.assign(s.p,{x:5.35,z:4,y:s.p.y,yaw:1.57,pitch:-.08,ground:true,vy:0})
          return startLuft(s,art)
        }''',art)
        warte("game.classList.contains('hofLuft')&&!hofWelle.hidden")
        assert 'Alle Seiten' in p.locator('#hofSystem').text_content()
        assert not p.locator('#hofKarteTaste canvas').is_visible()
        assert p.locator('#hofGuthaben').is_visible()
        formate(art,sichtbar+['hofWelle']+(['abwehr'] if art=='ac' else []))
        if mobil:
            klick('#sofort')
        else:
            p.keyboard.press('f')
        warte("!zustand().hof.luft&&!game.classList.contains('hofLuft')")
    assert not fehler,fehler
    p.close()
    print('Werkhof-HUD geprüft',grössen)


with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
                              args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    fehler=[]
    for mobil,grössen in [(True,[(844,390),(390,844),(568,320)]),(False,[(1280,720),(1000,585)])]:
        seite=browser.new_page(has_touch=mobil,device_scale_factor=.5,
                               viewport=dict(width=grössen[0][0],height=grössen[0][1]))
        prüfen(seite,mobil,grössen)
    browser.close()
