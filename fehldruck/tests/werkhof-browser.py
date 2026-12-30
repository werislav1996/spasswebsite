"""Echte Browser-Eingaben. Nur der Testserver stellt Zustände für späte Wellen bereit."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

ziel = Path(argv[1])
ziel.mkdir(parents=True, exist_ok=True)
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = (pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11']) if '--gpu' in argv
               else pw.chromium.launch(executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader']))
    # Kleinerer 3D-Puffer auf Software-WebGL, unveränderte CSS- und HUD-Masse.
    dpi = .4 if '--software' in argv else 1
    p = browser.new_page(device_scale_factor=dpi, viewport={'width': 1136, 'height': 660})
    p.set_default_timeout(45000)
    errors = []
    def error(e):
        if not errors:
            print('FEHLER',e,flush=True)
        errors.append(str(e))
    p.on('pageerror', lambda e: error(e.stack or e))
    p.on('console', lambda m: error(m.text+' '+str(m.location)) if m.type=='error' else None)
    def probe(r):
        body = (GAME/'main.js').read_text(encoding='utf8').replace('resize();menu();', '''window.zustand=()=>s
 window.probe={begin,emit,menu,render,pause,resume,renderer,scene,controls,step,options,report,pad,sonder,swiss,shift}
 resize();menu();''')
        if '--eingaben' in argv:
            # Unter SwiftShader können bereits einzelne Frames länger als der
            # ganze Flug dauern. Für die Eingabeprobe bleibt der DOM/Canvas-HUD
            # aktiv. Die getrennte Bildprobe rendert dieselben Szenen mit WebGL.
            body=body.replace('window.zustand=()=>s', '''renderer.render=()=>{}
 window.zustand=()=>s''').replace('await prepareGraphics()', 'await Promise.resolve()')
        if '--bilder' in argv:
            # Step und Renderer separat aufrufen, damit Screenshots auf
            # langsamen GPUs nicht die Zeit bis zum Einschlag verbrauchen.
            body=body.replace('requestAnimationFrame(animate)', 'void 0').replace('await prepareGraphics()', 'await Promise.resolve()')
        r.fulfill(content_type='text/javascript', body=body)
    p.route('**/fehldruck/main.js',probe)
    def shot(name):
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
        if '--eingaben' not in argv:
            p.screenshot(path=ziel/(name+'.png'),timeout=30000,scale='css')
        print(name, p.evaluate("()=>[zustand().mode,zustand().t.toFixed(1),zustand().hof?.phase,zustand().hof?.luft?.art,probe.renderer.info.memory]"),flush=True)
        assert not errors, errors[:2]
    def wait(expr):
        p.wait_for_function('()=>'+expr,polling=100)
    def press(key):
        p.keyboard.press(key)
        p.wait_for_timeout(180)
    def click(id):
        p.locator('#'+id).click()
    def standort(id,stufen):
        p.click('[data-standort="'+str(id)+'"]')
        for _ in range(stufen):
            p.click('[data-aktion=ausbauen]')
        assert p.locator('[data-aktion=ausbauen]').count()==int(stufen<9)
        press('Escape')
    def ausbau(arten,voll=False):
        click('hofSchrank90')
        p.click('[data-fach="Geschütze"]')
        for art in arten:
            p.click('#hofModelle [data-art="'+art+'"]')
            p.click('#hofAlles90' if voll else '[data-ausbau=vorrat]')
        click('hofBauZu')
        press('l')
        click('hofKommando85')
        click('hofTab186')
    def move(x,z,yaw=0,y=0):
        p.evaluate("([x,z,yaw,y])=>Object.assign(zustand().p,{x,z,y,yaw,pitch:-.08,ground:true,vy:0})",[x,z,yaw,y])
    def saved():
        return p.evaluate("()=>Object.entries(localStorage).filter(([k])=>k.includes('fehldruck')&&!k.includes('werkhof')).sort()")
    def sensorprobe():
        global p
        # Nur der Ausgangspunkt am Leitstand wird gesetzt. Freigabe, beide
        # Abzüge, Flug, Ladezeit und Rückgabe laufen über die Spielsimulation.
        def pult(touch=False):
            if touch:
                p.tap('#survival')
            else:
                click('survival')
            wait('zustand().hof?.zeit>0')
            move(5.35,4,1.57,12.26)
            if touch:
                p.locator('#touch [data-key=use]').tap()
            else:
                press('f')
            wait("zustand().hof.shop==='pult'")
            if not touch:
                click('hofRadius')
                click('hofSchwarz')
                assert p.evaluate('zustand().hof.radiusAus&&zustand().hof.schwarz')
            if touch:
                p.tap('#predatorTaste')
            else:
                click('predatorTaste')
            wait("zustand().hof.luft?.art==='predator'&&zustand().hof.luft.frei===1")
            assert not p.locator('#armament').is_visible()
            assert not p.locator('#health').is_visible()
            assert p.locator('#sofort').is_visible()
            assert p.evaluate("zustand().hof.phase==='vorbereitung'")
            if touch:
                p.tap('#hofWelle')
            else:
                press('h')
            wait("zustand().hof.phase==='welle'&&zustand().hof.luft?.art==='predator'")
            for key,erwartung in [('reload','waerme'),('alt','wahl===1'),('alt','wahl===0')]:
                if touch:
                    p.locator('#touch [data-key="'+key+'"]').tap()
                else:
                    press('r' if key=='reload' else 'b')
                wait("zustand().hof.luft?."+erwartung)
            p.locator('#view.waermevisier').wait_for()
        def boost():
            wait('zustand().hof.luft?.flug?.boost')
            daten=p.evaluate('''()=>{const h=zustand().hof,q=h.luft.flug
              return [q.speed/q.tempo,h.luft.schuss-q.ab,h.ladungen.includes(q),q.ende]
            }''')
            assert abs(daten[0]-1.8)<.001 and abs(daten[1]-2)<.00001,daten
            assert daten[2] or daten[3] is not None,daten
        p.set_viewport_size({'width':1280,'height':720})
        pult()
        shot('Werkhof-16zu9')
        p.mouse.down()
        wait('!!zustand().hof.luft?.flug')
        p.wait_for_timeout(180)
        assert not p.evaluate('zustand().hof.luft.flug.boost')
        p.mouse.up()
        wait('zustand().hof.luft?.flug?.losgelassen')
        shot('Werkhof-Normal')
        p.mouse.click(620,348)
        boost()
        shot('Werkhof-Boost')
        wait('!zustand().hof.luft.flug')
        wait('zustand().hof.luft?.frei===1')
        shot('Werkhof-Treffer')
        p.set_viewport_size({'width':960,'height':720})
        p.evaluate("""()=>{window.knopf=-1;Object.defineProperty(navigator,'getGamepads',{configurable:true,
          value:()=>[{index:0,connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===knopf})),axes:[0,0,0,0]}]})}""")
        wait('zustand().hof.luft?.frei===1')
        shot('Werkhof-4zu3')
        p.evaluate('knopf=7')
        wait('!!zustand().hof.luft?.flug')
        assert not p.evaluate('zustand().hof.luft.flug.boost')
        p.evaluate('knopf=-1')
        wait('zustand().hof.luft?.flug?.losgelassen')
        shot('Werkhof-RT')
        p.evaluate('knopf=7')
        boost()
        p.evaluate('knopf=-1')
        shot('Werkhof-Pad-Boost')
        wait('!zustand().hof.luft.flug')
        p.evaluate('knopf=0')
        wait('!zustand().hof.luft')
        p.evaluate('knopf=-1')
        assert p.locator('#health').is_visible()
        assert not p.locator('#game.hofPredator').count()
        p.close()
        p=browser.new_page(device_scale_factor=dpi,viewport={'width':568,'height':320},is_mobile=True,has_touch=True)
        p.route('**/fehldruck/main.js',probe)
        p.on('pageerror',lambda e:error(e.stack or e))
        p.on('console',lambda m:error(m.text+' '+str(m.location)) if m.type=='error' else None)
        p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html',wait_until='domcontentloaded',timeout=60000)
        p.locator('#menu').wait_for(timeout=150000)
        pult(True)
        fire=p.locator('#touch [data-key=fire]')
        assert fire.get_attribute('aria-label')=='Feuer'
        shot('Werkhof-Touch')
        fire.tap()
        wait('zustand().hof.luft?.flug?.losgelassen')
        assert fire.get_attribute('aria-label')=='Boost'
        shot('Werkhof-Touch-Anflug')
        fire.tap()
        boost()
        p.wait_for_function('''()=>document.querySelector('#touch [data-key=fire]').getAttribute('aria-disabled')==='true' ''')
        shot('Werkhof-Touch-Boost')
        p.locator('#touch [data-key=use]').tap()
        wait('!zustand().hof.luft')
        assert not p.locator('#game.hofPredator').count()
        assert p.locator('#health').is_visible()
        assert not errors,errors[:2]
        print('OK · Werkhof Predator · Maus, RT, Touch, Rückgabe',flush=True)
    try:
        p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html',wait_until='domcontentloaded',timeout=60000)
        p.locator('#menu').wait_for(timeout=150000)
        p.evaluate("probe.options.quality='ultra'")
        print(p.evaluate("()=>{const g=probe.renderer.getContext();return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"),flush=True)
        if '--bilder' in argv:
            p.evaluate("document.getElementById('dragPref').click()")
            click('survival')
            # Erst das reguläre Spielbild mit Minikarte und Guthaben prüfen.
            p.evaluate("""()=>{
              const s=zustand()
              Object.assign(s.p,{x:-1,z:-8,y:0,yaw:0,pitch:-.04,ground:true})
              for(let n=0;n<140;n++)probe.step(s,{},1/120,probe.emit)
              probe.render(0)
            }""")
            assert '1’000 Cr' in p.text_content('#hofGuthaben')
            shot('Guthaben')
            press('l');wait('document.getElementById("hofKarte80").open')
            shot('Einsatzkarte')
            click('hofKarteZu')
            if '--trupp87' in argv:
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {buche}=await import('./werkhof-kasse.js')
                  const {vorteile84}=await import('./werkhof-bezirke84.js')
                  Object.assign(h,{maxHp:180000,hp:179000,reviere84:15,phase:'pause',bis:h.zeit+90,fertig:200,welle:201})
                  buche(h,2200000,'Bauprobe','welle')
                  vorteile84(h)
                  probe.step(s,{},1/120,probe.emit);probe.render(0)
                }""")
                press('l');click('hofKommando85')
                for i in range(4):
                    standort(i,9)
                shot('Ausbau')
                click('hofTab386')
                for rolle in ['infanterie','schuetze','mg','sanitaet','technik','panzer','drohne','fahrer','fuehrung','aufklaerer','schwer','grenadier','besatzung','versorgung','flugabwehr','funker']:
                    p.select_option('#hofRolle87',rolle)
                    click('hofRekrut87')
                p.select_option('#hofBefehl87','folgen')
                click('hofAlle87')
                assert p.evaluate("zustand().hof.soldaten87.length===16&&zustand().hof.soldaten87.every(q=>q.befehl==='folgen')")
                shot('Truppen')
                p.select_option('#hofGruppe88','1')
                p.select_option('#hofBefehl87','weg')
                click('hofAlle87')
                canvas=p.locator('.hofPlan canvas')
                box=canvas.bounding_box()
                def punkt88(x,z):
                    f=min(box['width']/338,box['height']/290)
                    canvas.click(position={'x':box['width']/2+x*f,'y':box['height']/2+z*f})
                punkt88(-4,-25);punkt88(-4,-53)
                shot('Marschweg')
                p.locator('#hofRoute88 button').first.click()
                assert p.evaluate("zustand().hof.soldaten87.filter(q=>q.gruppe88===1&&q.route88?.length===2).length===4")
                click('hofFeldmodus88')
                assert p.evaluate("zustand().hof.feldmodus88")
                click('hofTab286')
                p.select_option('#hofReserve88','10000')
                assert p.evaluate("zustand().hof.baureserve88===10000")
                shot('Versorgung')
                p.evaluate("""async()=>{
                  const s=zustand(),{bauen}=await import('./werkhof-basis82.js')
                  for(const art of ['zwilling','m2paar','bofors','gepard','garage','panzerigel']){
                   let ok=false
                   for(let z=-7;z<18&&!ok;z++)for(let x=-11;x<12&&!ok;x++)if(bauen(s,art,{x,y:0,z}))ok=true
                   if(!ok)throw Error(art)
                  }
                  for(const b of s.hof.versorgung.bauten)b.rest=0
                }""")
                click('hofTab186')
                p.select_option('#hofSparte87','Geschütze')
                assert p.locator('#hofListe86 .posten86').count()==3
                click('hofAuffuellen87')
                arten=['zwilling','m2paar','bofors']
                ausbau(arten)
                assert p.evaluate("zustand().hof.versorgung.bauten.filter(b=>b.rest&&b.stufe86===2).length===3")
                ausbau(arten,True)
                assert p.evaluate("zustand().hof.versorgung.bauten.filter(b=>b.stufe86===6).length===3")
                p.select_option('#hofSparte87','Geschütze')
                click('hofRahmen88')
                punkt88(-18,-18);punkt88(18,23)
                p.locator('#hofRoute88 button').first.click()
                p.select_option('#hofZuweisen88','2')
                assert p.evaluate("zustand().hof.versorgung.bauten.filter(b=>b.gruppe88===2).length===3")
                click('hofTab086');click('hofAlles88')
                assert p.evaluate("zustand().hof.hp===180000&&zustand().hof.versorgung.bauten.every(b=>b.rest>0)")
                click('hofTab186')
                p.locator('#hofListe86 input').first.fill('Nordzugang')
                p.locator('#hofListe86 input').first.press('Tab')
                shot('Geschuetze')
                p.locator('#hofListe86 .sektor87').first.click()
                assert p.evaluate("zustand().hof.auswahl87.name87==='Nordzugang'")
                shot('Sichtfeld')
                click('hofKommando85')
                for w,h in [(390,844),(568,320),(1136,660)]:
                    p.set_viewport_size({'width':w,'height':h})
                    for i in range(4):
                        click('hofTab'+str(i)+'86')
                        assert p.evaluate("""()=>{const q=document.querySelector('#hofPult85')
                          return q.scrollWidth<=q.clientWidth+1 && q.clientHeight>90}"""),[w,h,i]
                        if w==390 and i in [1,3]:
                            shot('Mobil-'+str(i))
                click('hofKarteZu')
                p.evaluate("""()=>{
                  const s=zustand()
                  Object.assign(s.p,{x:0,y:0,z:-14,yaw:Math.PI,pitch:-.03})
                  for(let i=0;i<90;i++)probe.step(s,{},1/60,probe.emit)
                  probe.render(0)
                }""")
                shot('Soldaten')
                assert p.evaluate("zustand().hof.soldaten87.length===40")
                p.evaluate("""()=>{
                  const s=zustand()
                  s.hof.phase='welle'
                  for(let i=0;i<125;i++)probe.step(s,{},1/60,probe.emit)
                  Object.assign(s.p,{x:-8,y:0,z:-32,yaw:1.57,pitch:-.06})
                  probe.render(0)
                }""")
                shot('Konvoi')
                assert not errors,errors[:3]
                print('8.8 · Gruppen, Wegpunkte, 16 Rollen, 24 Wachen, Konvoi, Sammelaktionen und Sichtfeld bestanden',flush=True)
                raise SystemExit(0)
            if '--verwaltung' in argv:
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {buche}=await import('./werkhof-kasse.js')
                  const {vorteile84}=await import('./werkhof-bezirke84.js')
                  const {plan}=await import('./werkhof-wellen.js')
                  Object.assign(h,{maxHp:30000,hp:29740,reviere84:15,phase:'pause',bis:h.zeit+90,fertig:65,welle:66,plan:plan(h.seed,66)})
                  buche(h,120000,'Bauprobe','welle')
                  vorteile84(h)
                  probe.step(s,{},1/120,probe.emit);probe.render(0)
                }""")
                press('l')
                click('hofKommando85')
                for i in range(4):
                    standort(i,3)
                assert p.evaluate('zustand().hof.versorgung.fest86.every(n=>n===4)')
                shot('Leitstelle')
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {bauen}=await import('./werkhof-basis82.js')
                  const {bezirke84}=await import('./werkhof-felder85.js')
                  for(const [i,art] of ['fern','zwilling','mauer','kurier','wache'].entries()){
                   const r=bezirke84[i-1]||{x:0,z:7}
                   let ok=false
                   for(let z=r.z-10;z<r.z+10&&!ok;z++)for(let x=r.x-12;x<r.x+12&&!ok;x++)
                    if(bauen(s,art,{x,y:0,z}))ok=true
                   if(!ok)throw Error(art)
                  }
                  for(const b of h.versorgung.bauten)b.rest=Math.ceil(b.rest*.6)
                }""")
                click('hofTab186')
                assert p.locator('#hofListe86 .posten86').count()==5
                p.select_option('#hofOrt86','0')
                p.select_option('#hofTyp86','zwilling')
                assert p.locator('#hofListe86 .posten86').count()==1
                p.locator('#hofListe86 select').select_option('stark')
                ausbau(['zwilling'])
                assert p.evaluate("zustand().hof.versorgung.bauten[1].stufe86===2 && zustand().hof.versorgung.bauten[1].prio86==='stark'")
                p.select_option('#hofOrt86','')
                p.select_option('#hofTyp86','')
                shot('Posten')
                click('hofTab086')
                p.select_option('#hofVorlage85','0')
                p.select_option('#hofPlanfach86','2')
                p.locator('#hofPlanname86').press_sequentially('Plan Leuchtspur')
                click('hofSichern85')
                p.select_option('#hofPlanfach86','0')
                assert not p.input_value('#hofPlanname86')
                p.select_option('#hofPlanfach86','2')
                assert p.input_value('#hofPlanname86')=='Plan Leuchtspur'
                assert p.is_disabled('#hofAnwenden85')
                click('hofTab286')
                p.select_option('#hofGesamt86','2000')
                p.select_option('#hofStrom86','0')
                p.locator('.ort86').nth(1).locator('select').first.select_option('500')
                p.locator('.ort86').nth(1).locator('select').last.select_option('munition')
                p.locator('.ort86').nth(1).locator('button').click()
                assert p.evaluate("""()=>{const h=zustand().hof;return h.budget85===2000 &&
                 h.versorgung.verteilung86===0 && h.lokal86[0].limit===500 &&
                 h.lokal86[0].rang==='munition' && h.versorgung.bauten[1].rest===475}""")
                shot('Versorgung')
                for w,h in [(390,844),(568,320),(1136,660)]:
                    p.set_viewport_size({'width':w,'height':h})
                    for i in range(3):
                        click('hofTab'+str(i)+'86')
                        assert p.evaluate("""()=>{
                          const q=document.querySelector('#hofPult85'),b=document.querySelector('#hofKarteZu').getBoundingClientRect()
                          return b.right<=innerWidth && b.top>=0 && q.scrollWidth<=q.clientWidth+1 && q.clientHeight>90
                        }"""),[w,h,i]
                        if w==390 and i==1:
                            shot('Posten-Mobil')
                click('hofKarteZu')
                def ort(x,z,yaw,name):
                    move(x,z,yaw)
                    p.evaluate('()=>{probe.step(zustand(),{},1/120,probe.emit);probe.render(0)}')
                    shot(name)
                p.evaluate("zustand().hof.zeit+=1.3")
                ort(-12,-55,-.37,'Zugwache')
                x=p.evaluate("zustand().hof.wache86[3].pos.x")
                ort(x,125,3.14,'Patrouillenboot')
                p.evaluate("zustand().hof.phase='welle'")
                press('l');click('hofKommando85');click('hofTab186')
                p.locator('#hofListe86 button',has_text='Übernehmen').click()
                assert p.evaluate("zustand().mode==='play' && zustand().hof.mg83.art==='fern'")
                assert not errors
                raise SystemExit(0)
            if '--leitstand' in argv:
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {buche}=await import('./werkhof-kasse.js')
                  const {vorteile84}=await import('./werkhof-bezirke84.js')
                  const {plan}=await import('./werkhof-wellen.js')
                  Object.assign(h,{maxHp:15000,hp:14420,reviere84:15,fertig:40,welle:41,plan:plan(h.seed,41)})
                  buche(h,24200,'Probekonto','welle')
                  vorteile84(h)
                  probe.step(s,{},1/120,probe.emit)
                  probe.render(0)
                }""")
                press('l')
                click('hofKommando85')
                click('hofNetz85')
                click('hofZeit85')
                p.select_option('#hofLimit85','500')
                standort(0,1)
                assert p.evaluate('zustand().hof.versorgung.erweitert85===1 && zustand().hof.geld===23000 && zustand().hof.bauzeit85===41')
                assert p.is_disabled('#hofZeit85')
                assert p.evaluate('zustand().hof.quartier84.generator85')
                shot('Leitstelle')
                for w,h in [(390,844),(568,320),(1136,660)]:
                    p.set_viewport_size({'width':w,'height':h})
                    assert p.evaluate("""()=>{
                      const q=document.querySelector('#hofPult85'),b=document.querySelector('#hofKarteZu').getBoundingClientRect()
                      return b.right<=innerWidth && b.top>=0 && q.scrollWidth<=q.clientWidth+1 && q.clientHeight>90
                    }"""),[w,h]
                    if w==390:
                        shot('Leitstelle-Mobil')
                p.locator('[data-ort="0"]').click()
                assert p.input_value('#hofGebiet85')=='0'
                karte=p.locator('#hofKarte80 canvas')
                vorher=p.evaluate('zustand().hof.geld')
                karte.click()
                assert p.evaluate('zustand().hof.geld')==vorher
                assert not p.locator('#hofAufstellen').count()
                click('hofBauen')
                p.locator('[data-gruppe="Aufklärung"]').click()
                p.locator('[data-art="beobachter"]').click()
                click('hofSerie88')
                click('hofEgo83')
                move(-6,-67)
                p.evaluate("""()=>{
                 const s=zustand()
                 s.p.pitch=-.51
                 for(const i of [{},{pressed:true},{use:true},{}])probe.step(s,i,1/120,probe.emit)
                }""")
                assert p.evaluate('zustand().hof.versorgung.bauten.length===1&&zustand().hof.versorgung.bauten[0].revier85===0')
                assert p.evaluate('zustand().hof.geld')<vorher
                press('l')
                click('hofZoom81')
                p.select_option('#hofGebiet85','0')
                shot('Aussenposten')
                click('hofKommando85')
                p.select_option('#hofVorlage85','0')
                click('hofSichern85')
                assert p.is_disabled('#hofAnwenden85')
                p.locator('[data-kamera="0"]').click()
                click('hofNacht85')
                click('hofKarteZu')
                p.evaluate('()=>{probe.step(zustand(),{},1/120,probe.emit);probe.render(0)}')
                shot('Feldkamera')
                move(-10,-65)
                p.evaluate("""()=>{
                  const s=zustand(),h=s.hof
                  h.monitor83=false
                  probe.step(s,{use:true},1/120,probe.emit)
                  for(let i=0;i<200;i++)probe.step(s,{},1/120,probe.emit)
                  probe.render(0)
                }""")
                assert abs(p.evaluate('zustand().p.y')+3.2)<.01
                move(-10,-65,-1.571,-3.2)
                p.evaluate('probe.render(0)')
                shot('Versorgungsgang')
                move(-57,-50,-.62)
                p.evaluate('probe.render(0)')
                shot('Stellwerk')
                assert not errors
                raise SystemExit(0)
            if '--quartier' in argv:
                p.evaluate("""async()=>{
                  const s=zustand()
                  window.ort84=(x,y,z,yaw,pitch)=>{
                   Object.assign(s.p,{x,y,z,yaw,pitch,ground:true})
                   probe.render(0)
                  }
                  ort84(95.7,5.46,-62,0,-.16)
                }""")
                shot('Presswerk')
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {werkhof}=await import('./werkhof-plan.js')
                  const {impact}=await import('./environment.js')
                  const {spur83}=await import('./werkhof-effekte83.js')
                  for(const b of werkhof.bruch){
                   if(b.art!=='rohrsteg84'&&!(b.leitung84&&b.x<90&&b.x>80&&b.z>-80))continue
                   impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'grenade',staerke:3},probe.emit)
                  }
                  for(let i=0;i<120;i++)probe.step(s,{},1/120,probe.emit)
                  spur83(h,{waffe:'schwer'},{body:{floor:true},at:{x:96,y:0,z:-77}})
                  for(let i=0;i<50;i++)probe.step(s,{},1/120,probe.emit)
                  ort84(95.7,5.46,-62,0,-.16)
                }""")
                assert p.evaluate("zustand().hof.wracks.some(b=>b.art==='lager')")
                shot('Stegbruch')
                p.evaluate("""()=>{
                  const s=zustand()
                  ort84(-10,0,-67.82,0,-.11)
                  for(let i=0;i<188;i++)probe.step(s,{use:i===0},1/120,probe.emit)
                  probe.render(0)
                }""")
                assert p.evaluate('zustand().hof.erobern84.zeit>1.5')
                shot('Relais')
                p.evaluate("""()=>{
                  for(let i=0;i<186;i++)probe.step(zustand(),{},1/120,probe.emit)
                  probe.render(0)
                }""")
                assert p.evaluate('zustand().hof.reviere84===1')
                shot('Gesichert')
                raise SystemExit(0)
            if '--kommando86' in argv:
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof,{plan}=await import('./werkhof-wellen.js')
                  Object.assign(h,{maxHp:30000,hp:30000,reviere84:15,fertig:65,welle:66,plan:plan(h.seed,66),bis:h.zeit+280})
                  window.ort86=([x,y,z,yaw,pitch])=>{
                   Object.assign(s.p,{x,y,z,yaw,pitch,ground:true})
                   h.zeit+=1.5
                   probe.step(s,{},1/120,probe.emit)
                   probe.render(0)
                  }
                  ort86([-6,12.26,1.08,0,.32])
                }""")
                shot('Plattform')
                press('l')
                click('hofKommando85')
                p.locator('.schaltfeld86 summary').nth(0).click()
                for id in ['Licht','Blende','Riegel','Platte']:
                    click('hof'+id+'86')
                assert p.evaluate("""()=>{const q=zustand().hof.quartier84
                    return q.park86===1&&q.laden86[0]&&q.tore.ugw===320&&q.licht86===1}""")
                shot('Hausschutz')
                click('hofPlatte86')
                click('hofKarteZu')
                for name,pos in [
                   ('Taktikkarte',[.32,8.26,7,-1.57,.013]),
                   ('Munitionsraum',[2.8,-3.2,6.42,0,.21]),
                   ('Dach86',[3,16.5,-1.9,-1.57,-.19]),
                   ('Abfahrt',[-6,16.12,-3.66,0,-.17])]:
                    p.evaluate('ort86',pos)
                    shot(name)
                p.evaluate("""()=>{
                  const s=zustand(),h=s.hof
                  for(let j=0;j<200;j++)probe.step(s,{use:j===0},1/120,probe.emit)
                  probe.render(0)
                }""")
                assert p.evaluate("zustand().hof.fahrt84?.art==='seil'")
                shot('Seilfahrt')
                p.evaluate("""()=>{
                  const s=zustand()
                  for(let j=0;j<450;j++)probe.step(s,{},1/120,probe.emit)
                  ort86([5.35,12.26,4,1.57,0])
                  probe.step(s,{use:true},1/120,probe.emit)
                  probe.render(0)
                }""")
                wait("zustand().hof.shop==='pult'")
                p.select_option('#hofKurs86','1')
                click('acTaste')
                assert p.evaluate("zustand().hof.luft.x===-86")
                press('l')
                click('hofKommando85')
                p.locator('.schaltfeld86 summary').nth(1).click()
                click('hofMerken86')
                click('hofZiel486')
                assert p.evaluate("zustand().hof.luft.x===0")
                click('hofAnflug86')
                assert p.evaluate("zustand().hof.luft.x===-86")
                click('hofAuto86')
                shot('Luftziele')
                click('hofKarteZu')
                p.evaluate("""()=>{const h=zustand().hof;h.hp=2400;h.luft.x=0;h.luft.z=7;probe.render(0)}""")
                shot('Alarm86')
                p.evaluate("""()=>{
                  const s=zustand(),h=s.hof
                  h.hp=0;h.phase='niederlage';h.ursache='Funkaggregat zerstört'
                  s.mode='report';probe.report()
                }""")
                assert p.locator('#hofEnde.zerstoert86 .bruch86').is_visible()
                shot('Kernbruch')
                raise SystemExit(0)
            if '--zentrale' in argv:
                p.evaluate("""async()=>{
                   const s=zustand(),h=s.hof
                   const {plan}=await import('./werkhof-wellen.js')
                   h.fertig=40;h.welle=41;h.plan=plan(h.seed,41)
                   h.hp=h.maxHp=15000
                   h.quartier84={tore:{nord:168,ost:168,w0:95,o1:95},generator85:true}
                   const {synchronisiereHQ84}=await import('./werkhof-zitadelle84.js')
                   synchronisiereHQ84(s)
                   h.bis=h.zeit+280
                   window.hin85=([x,y,z,yaw,pitch])=>{
                    Object.assign(s.p,{x,y,z,yaw,pitch,ground:true})
                    h.zeit+=3
                    probe.step(s,{},1/120,probe.emit)
                    probe.render(0)
                   }
                }""")
                for name,*pos in [
                        ('Dach',7.1,12.26,16.5,-.72,.08),
                        ('Dach-Ost',10.57,16.04,14.7,-.78,-.221),
                        ('Nord',0,16.5,-1.7,.11,-.274),
                        ('Fassade',-8,0,-27,2.87,.218),
                        ('Generator',1.8,-3.2,4.1,1.34,-.14),
                        ('Sanitaet',-5.16,-3.2,12.9,-1.72,-.17),
                        ('Waffen',-5.95,0,10.45,-1.57,-.06),
                        ('Leitstand',-.27,8.26,7,-1.57,-.08)]:
                    p.evaluate('hin85',pos)
                    shot(name)
                p.evaluate("""()=>{const h=zustand().hof;h.reviere84=15;h.monitor83=true;h.nacht85=true;h.plan.nacht85=true}""")
                for i in range(4):
                    p.evaluate("i=>{const h=zustand().hof;h.dachblick84=5+i;h.zeit+=.9;probe.render(0)}",i)
                    shot('Monitor'+str(i))
                    assert p.evaluate("document.getElementById('hofMonitor83').classList.contains('nacht85')")
                p.evaluate("""()=>{const h=zustand().hof;h.reviere84=3;h.zeit+=.9;probe.render(0)}""")
                assert p.evaluate("document.getElementById('hofMonitor83').classList.contains('signalverlust85')")
                p.evaluate("""()=>{const h=zustand().hof;h.reviere84=15;h.nacht85=false;h.plan.nacht85=false;h.zeit+=.9;probe.render(0)}""")
                shot('MonitorTag')
                p.evaluate("""()=>{
                   hin85([5.35,12.26,4,1.57,0])
                   probe.step(zustand(),{use:true},1/120,probe.emit)
                   probe.render(0)
                }""")
                wait("zustand().hof.shop==='pult'")
                click('hofNachtsicht85')
                assert p.evaluate('zustand().hof.nacht85')
                shot('Luftbild')
                raise SystemExit(0)
            if '--zitadelle' in argv:
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {plan}=await import('./werkhof-wellen.js')
                  h.fertig=20;h.welle=21;h.plan=plan(h.seed,21)
                  h.hp=h.maxHp=7500
                  h.quartier84={tore:{nord:168,ost:168,w0:95,o1:95}}
                  h.bis=h.zeit+280
                  window.hin84=([x,y,z,yaw,pitch])=>{
                   Object.assign(s.p,{x,y,z,yaw,pitch,ground:true})
                   h.zeit+=3
                   probe.step(s,{},1/120,probe.emit)
                   probe.render(0)
                  }
                }""")
                for name,*pos in [
                    ('Keller',-2.7,-3.2,14.75,.12,-.12),
                    ('Generator',-2.1,-3.2,9,-1.02,-.12),
                    ('Dach',7.1,12.26,16.5,-.98,.11),
                    ('Drohne',3.23,15.46,12,-1.57,-.3),
                    ('Reservekern',-.86,8.26,9.74,.7,-.17),
                    ('Nord',0,0,-4.7,3.141,-.09),
                    ('Treppe',0,4.26,11.95,1.24,-.08),
                    ('Presswerk',95.7,5.46,-62,0,-.16),
                    ('Fassade',-8,0,-27,2.87,.21)]:
                    p.evaluate('hin84',pos)
                    shot(name)
                p.evaluate("""async()=>{
                  const {startLuft}=await import('./werkhof-luft.js')
                  const s=zustand(),h=s.hof
                  hin84([5.35,12.26,4,1.57,0])
                  h.monitor83=true
                  if(!startLuft(s,'ac',probe.emit))throw Error('AC-130')
                  h.luft.waerme=true
                }""")
                for i,name in enumerate(['Dach','Nord','West','Ost','Süd']):
                    p.evaluate("""i=>{
                     const s=zustand()
                     s.hof.dachblick84=i
                     probe.step(s,{},1/60,probe.emit)
                     probe.render(0)
                    }""",i)
                    assert name.upper() in p.locator('#hofMonitor83').inner_text()
                    shot('AC-'+name)
                p.evaluate("""()=>{
                  const s=zustand()
                  s.damage['hof-relais-funk']={level:1,at:s.t}
                  probe.step(s,{},1/60,probe.emit)
                  probe.render(0)
                }""")
                assert 'KEIN SIGNAL' in p.locator('#hofMonitor83').inner_text()
                shot('AC-Funkausfall')
                raise SystemExit(0)
            if '--festung' in argv:
                # Aufbau über echte UI und Kasse. Nur die Einnahmen und die
                # Blickpunkte für den Vergleich aller zehn Stufen sind vorgegeben.
                press('l')
                click('hofAuftrag83')
                click('hofZielpunkt83')
                p.locator('#hofKarte80 canvas').click(position={'x':205,'y':180})
                assert p.evaluate('!!zustand().hof.marke83 && zustand().hof.aussen83')
                click('hofZoom81')
                click('hofBauen')
                p.locator('#hofSparten [data-gruppe="Aufklärung"]').click()
                p.locator('#hofModelle [data-art="kamera"]').click()
                click('hofEgo83')
                wait('zustand().mode==="play"&&!!zustand().hof.ego83')
                p.evaluate("""()=>{
                  const s=zustand()
                  probe.step(s,{},1/120,probe.emit)
                  probe.step(s,{reload:true},1/120,probe.emit)
                  probe.render(0)
                }""")
                shot('Ego-Bau')
                assert p.evaluate("""()=>{
                  const s=zustand(),h=s.hof
                  probe.step(s,{pressed:true},1/120,probe.emit)
                  probe.step(s,{},1/120,probe.emit)
                  return !h.ego83&&h.geld===650&&h.versorgung.bauten[0].grundwinkel===Math.PI/2
                }""")
                press('l')
                click('hofMonitorTaste83')
                click('hofKarteZu')
                p.evaluate("""async()=>{
                  const s=zustand(),h=s.hof
                  const {bedarfKaufen}=await import('./werkhof-bedarf.js')
                  const {buche}=await import('./werkhof-kasse.js')
                  buche(h,190000,'Probekonto','welle')
                  h.fertig=65;h.bis=h.zeit+120
                  window.aussicht=(x,z,y,yaw,pitch)=>{
                   Object.assign(s.p,{x,z,y,yaw,pitch,ground:true})
                   probe.render(0)
                  }
                  window.ausbau=stufe=>{
                   if(stufe>1){
                    Object.assign(s.p,{x:-5.18,y:12.26,z:2.32,yaw:-1.57})
                    h.shop='schrank'
                    if(!bedarfKaufen(s,'ausbau','stufe'))throw Error('Kauf fehlgeschlagen')
                    h.shop=null
                   }
                   aussicht(-8,-27,0,2.87,.21)
                   h.zeit+=2
                   probe.render(0)
                  }
                }""")
                for level,hp in enumerate([1000,1300,1700,2200,3000,4000,5500,7500,10000,15000,20000,30000],1):
                    p.evaluate('i=>ausbau(i)',level)
                    assert p.evaluate('zustand().hof.maxHp')==hp
                    assert p.locator('#hofMonitor83').is_visible()
                    shot('Stufe-'+str(level))
                press('l')
                p.locator('#hofReviere84 summary').click()
                p.locator('#hofReviere84 button').nth(1).click()
                click('hofBlickTaste84')
                click('hofUnten84')
                assert p.evaluate('zustand().hof.marke83.x===-86&&zustand().hof.dachblick84===1')
                p.locator('#hofReviere84').scroll_into_view_if_needed()
                shot('Bezirke')
                click('hofKarteZu')
                p.evaluate("aussicht(95.7,-62,5.46,0,-.16)")
                shot('Presswerk')
                p.evaluate("aussicht(13,7,-3.2,Math.PI/2,-.06)")
                shot('Kabelgang')
                p.evaluate("aussicht(-19,-62,0,-.7,.04)")
                shot('Rangierbahnhof')
                p.evaluate("aussicht(-10,-2,12.26,2.27,-.08)")
                shot('Kommandozentrum')
                p.evaluate("aussicht(1,2.7,0,2.85,-.1)")
                shot('Empfang')
                p.evaluate("aussicht(85,64,0,Math.PI,.16)")
                shot('Kran')
                p.evaluate("aussicht(13,7,0,-1.6,.18)")
                shot('Osttor')
                p.evaluate("""async()=>{
                  const {startLuft}=await import('./werkhof-luft.js')
                  const s=zustand(),h=s.hof
                  h.kamera83=0;h.monitor83=h.wieder83=true
                  Object.assign(s.p,{x:5.35,y:12.26,z:4,yaw:1.57})
                  if(!startLuft(s,'predator',probe.emit))throw Error('Pult')
                  for(let i=0;i<540;i++){
                   probe.step(s,i?{}:{pressed:true,fire:true},1/120,probe.emit)
                   if(i>=320&&i%25===0)probe.render(0)
                  }
                  probe.render(0)
                }""")
                shot('Wiederholung')
                assert 'WIEDERHOLUNG' in p.locator('#hofMonitor83').inner_text()
                assert p.evaluate('zustand().hof.einschlaege83.length>0')
                assert not errors, errors[:2]
                raise SystemExit(0)
            if '--wetter' in argv:
                p.evaluate('''async()=>{
                  const s=zustand(),h=s.hof
                  const {plan}=await import('./werkhof-wellen.js')
                  const {wetterlage}=await import('./werkhof-wetter82.js')
                  const {blastDamage}=await import('./environment.js')
                  const {nachbrand}=await import('./werkhof-brand82.js')
                  const {startLuft}=await import('./werkhof-luft.js')
                  const {bauen}=await import('./werkhof-basis82.js')
                  const {buche}=await import('./werkhof-kasse.js')
                  const {hqHoehe}=await import('./werkhof-plan.js')
                  const g=probe.scene.getObjectByName('Werkhof · Wetter, Nachbrand und Druckwellen')
                  h.seed=31
                  window.szene=([n,t,x,y,z,yaw,pitch,aktion])=>{
                    h.zeit=t;h.bis=t+25;h.welle=n;h.plan=plan(h.seed,n)
                    Object.assign(s.p,{x,y,z,yaw,pitch,ground:true,vy:0})
                    if(aktion==='Abwehr'){
                      s.mode='paused'
                      buche(h,500,'Reserve','welle')
                      for(const [art,x] of [['draht',-3],['wache',0],['sensor',3]]){
                        if(!bauen(s,art,{x,y:0,z:-5}))throw Error('Aufbau '+art)
                      }
                      s.mode='play'
                    }
                    if(aktion==='Brand'){
                      blastDamage(s,{x:106.8,y:1,z:-31},probe.emit,3,3)
                      nachbrand(s,probe.emit)
                      if(!h.wracks?.length)throw Error('Schaltkasten intakt')
                    }
                    if(aktion==='IR'){
                      s.p.y=hqHoehe;h.schwarz=true
                      if(!startLuft(s,'ac',probe.emit))throw Error('Leitstand nicht erreichbar')
                    }
                    probe.render(0)
                    return [wetterlage(h).himmel,g.count,g.instanceMatrix.count]
                  }
                }''')
                for name,szene in [
                    ('Leitstand',[1,1,-5.9,12.26,1.2,1.95,-.19]),
                    ('HQ-Haus',[1,1,1,0,-28,-3.12,.15]),
                    ('HQ-Treppe',[1,1,-3.25,4.26,2.25,3.14,.26]),
                    ('Stromausfall',[8,360,1,12.26,.2,.03,-.27]),
                    ('Gewitter',[16,90,-12,0,-9,.64,-.04]),
                    ('Untergrund',[16,90,67,-3.2,-30,3.14,-.06]),
                    ('Abwehr',[1,119,0,0,-10,3.14,-.17,'Abwehr']),
                    ('Schaltbrand',[1,120,106,0,-37,2.57,-.09,'Brand']),
                    ('IR-Schwarz',[1,121,5.4,12.26,4,0,-.08,'IR'])]:
                    himmel,anzahl,limit=p.evaluate('args=>szene(args)',szene)
                    assert anzahl<=limit
                    if name=='Gewitter':
                        assert himmel=='Gewitter' and anzahl>0
                    if name=='Untergrund':
                        assert anzahl==0
                    if name=='IR-Schwarz':
                        assert 'invert' in p.locator('#view').evaluate('el=>getComputedStyle(el).filter')
                    shot(name)
                raise SystemExit(0)
            if '--bau' in argv:
                # Sicht aus dem HQ und von der Ostseite. Zusätzlich prüfen,
                # dass die GPU-Chargen nur das getroffene Bauteil ausblenden.
                p.evaluate('''async()=>{
                  const s=zustand(),{blastDamage}=await import('./environment.js')
                  const west=probe.scene.getObjectByName('Werkhof West · Zürich')
                  const matrix=name=>west.getObjectByName(name).children[0].instanceMatrix.array
                  const glas=matrix('Fensterfelder'),holz=matrix('Werkhof · Tore, Zäune und Transportkisten')
                  window.bauten=()=>[glas,holz].map(a=>{
                    let n=0
                    for(let i=0;i<a.length;i+=16)if(a[i])n++
                    return n
                  })
                  window.ansicht=(x,z,y,yaw,pitch=-.03)=>{
                    Object.assign(s.p,{x,z,y,yaw,pitch,ground:true,vy:0})
                    probe.render(0)
                  }
                  window.druck=(x,z)=>{blastDamage(s,{x,y:1.4,z},probe.emit,2.1,3);probe.render(0)}
                  ansicht(1.75,11.4,0,Math.PI)
                }''')
                intakt=p.evaluate('bauten()')
                assert intakt[0]==10
                shot('HQ-Sued')
                p.evaluate('druck(2,14.5)')
                assert p.evaluate('bauten()')==[9,intakt[1]]
                shot('HQ-Sued-Bruch')
                p.evaluate('ansicht(43,5.5,0,-Math.PI/2)')
                shot('Lager-Ost')
                p.evaluate('druck(39,5.5)')
                glas,holz=p.evaluate('bauten()')
                assert glas==9 and 0<holz<intakt[1]
                shot('Lager-Durchbruch')
                p.evaluate('ansicht(-54,23,5.26,1.08,-.15)')
                shot('Spedition-Balkon')
                p.evaluate('ansicht(-1,1,12.26,0,-.33)')
                shot('HQ-Dach')
                print('OK · Werkhof 8.2 · Sicht, Balkon, zerstörbare Fenster und Lagertor',flush=True)
                raise SystemExit(0)
            if '--boden' in argv:
                raise SystemExit(0)
            p.evaluate('''async()=>{
              const {startLuft,endeLuft}=await import('./werkhof-luft.js')
              const s=zustand()
              Object.assign(s.p,{x:5.35,z:4,y:12.26,ground:true})
              window.bild=(art,i={},n=1)=>{
                if(art!==s.hof.luft?.art){
                  if(s.hof.luft)endeLuft(s)
                  if(art&&!startLuft(s,art))throw Error('Einstieg '+art)
                }
                for(let j=0;j<n;j++)probe.step(s,j?{}:i,1/120,probe.emit)
                probe.render(0)
                // Heller Nebel statt Hof im Tagbild wäre mit einem reinen
                // HUD-Test unsichtbar. Nur den mittleren Teil der 3D-Szene prüfen.
                const g=probe.renderer.getContext(),werte=new Uint8Array(64*64*4)
                g.readPixels((g.drawingBufferWidth-64)>>1,(g.drawingBufferHeight-64)>>1,64,64,g.RGBA,g.UNSIGNED_BYTE,werte)
                let min=255,max=0
                for(let j=0;j<werte.length;j+=4){min=Math.min(min,werte[j]);max=Math.max(max,werte[j])}
                if(max-min<16)throw Error('Kein Kontrast im Kamerabild '+art)
              }
            }''')
            for name,art,keys,n in [
                ('AC-IR','ac',{},55),('AC-Tag','ac',{'reload':True,'alt':True},30),
                ('AC-Flares','ac',{'reload':True,'alt':True,'flare':True,'optik':True},38),
                ('Predator-West','predator',{},48),('Predator-Ost','predator',{'alt':True,'reload':True},45),
                ('Predator-Flug','predator',{'pressed':True,'fire':True,'guide':True},127)]:
                p.evaluate('([art,i,n])=>bild(art,i,n)',[art,keys,n])
                if art=='ac':
                    assert p.evaluate('zustand().hof.luft.waffe')=={
                        'AC-IR':'minigun','AC-Tag':'spreng','AC-Flares':'schwer'}[name]
                shot(name)
            assert p.evaluate('zustand().hof.luft.flug.ende===null')
            p.evaluate("bild('ac',{},1200)")
            assert p.evaluate('zustand().enemies.length>0')
            shot('AC-Welle')
            raise SystemExit(0)
        if '--sensor' in argv:
            sensorprobe()
            raise SystemExit(0)
        shot('Hauptmenue')
        assert not p.locator('#hofShop').is_visible()
        p.evaluate("""()=>{window.knopf=-1;Object.defineProperty(navigator,'getGamepads',{configurable:true,
           value:()=>[{index:0,connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===knopf})),axes:[0,0,0,0]}]})}""")
        def pad(n):
            p.evaluate("n=>{knopf=n;probe.pad.poll(performance.now());knopf=-1;probe.pad.poll(performance.now())}",n)
        p.locator('#swissman').focus()
        pad(13);pad(0)
        assert p.evaluate('document.activeElement.id')=='erst'
        pad(1)
        assert p.evaluate('document.activeElement.id')=='sonder'
        press('Enter');press('Enter')
        assert p.locator('#new').is_visible()
        press('Escape');press('Escape')
        p.set_viewport_size({'width':568,'height':320})
        click('sonder');click('special');click('return');click('gruppenZurueck')
        p.set_viewport_size({'width':1136,'height':660})
        click('swissman')
        assert p.locator('.swListe button').count()==13
        press('Escape')
        assert p.evaluate('document.activeElement.id')=='swissman'
        click('sonder');shot('Sondermissionen')
        click('secondShift');shot('Schicht');press('Escape')
        assert p.evaluate('document.activeElement.id')=='secondShift'
        click('special')
        assert p.locator('#missions button:not(.carry)').evaluate_all('els=>els.map(x=>x.id)')==['tower','depot','port','tunnel','vault']
        press('Escape');click('erst');click('new')
        wait("zustand().mode==='play'")
        press('p');click('home');click('sonder');click('erst');click('new')
        press('Escape')
        assert p.evaluate('document.activeElement.id')=='new'
        press('Escape');press('Escape')
        # Bestehende Stände aller Gruppen auf demselben Browserprofil.
        def ausgabe():
            p.locator('#ausgabeplan .red').click()
            wait("zustand().mode==='play'")
            press('p');click('home')
        click('sonder');click('special');click('tower');ausgabe()
        click('sonder');click('special');click('restart-tower');click('no')
        assert p.evaluate('document.activeElement.id')=='restart-tower'
        press('Escape');click('secondShift');click('schicht-original');ausgabe()
        click('sonder');click('secondShift');click('schichtNeu');press('Escape')
        assert p.evaluate('document.activeElement.id')=='schichtNeu',p.evaluate('[document.activeElement.id,document.querySelector("#schichtPlan").open]')
        press('Escape');press('Escape')
        click('swissman');p.locator('.swStart button').click();ausgabe()
        click('swissman');p.locator('.swStart button').click();press('Escape')
        assert p.evaluate('document.activeElement.textContent')=='Neue Kampagne'
        press('Escape')
        vor=saved()
        if '--runde' in argv:
            p.evaluate("document.getElementById('dragPref').click()")
        click('survival')
        wait("zustand().hof?.zeit>0")
        if '--runde' in argv:
            # Erster Durchgang ohne Positions- oder Zustandsvorgaben. Der Leitstand
            # ist quer durch den Gang erreichbar. Die Einsatzkamera startet über
            # der Nordspur. Den Vorhalt bestimmt die aktuelle Gegnerposition.
            p.keyboard.down('s')
            wait('zustand().p.x>4.84')
            p.keyboard.up('s')
            press('h');press('f')
            wait("zustand().hof.shop==='pult'")
            click('acTaste');wait("zustand().hof.luft?.art==='ac'")
            press('b');wait("zustand().hof.luft.waffe==='spreng'")
            press('b');wait("zustand().hof.luft.waffe==='schwer'")
            # Vor der Verzweigung bei den Güterzügen zielen. Die neue Ostflanke
            # ist von der alten Zielmarke vor dem HQ durch die Treppe getrennt.
            p.mouse.move(568,330)
            dx,dy=p.evaluate('''()=>{
                const a=zustand().hof.luft,b=a.optik
                const winkel=(x,z)=>[Math.atan2(x-b.x,b.z-z),Math.atan2(-b.y,Math.hypot(x-b.x,z-b.z))]
                const [y,p]=winkel(a.x,a.z),[y1,p1]=winkel(-4,-67)
                return [Math.round((y1-y)/.0021),Math.round((p-p1)/.0021)]
            }''')
            p.mouse.down(button='middle')
            p.mouse.move(568+dx,330+dy,steps=3)
            p.mouse.up(button='middle')
            wait("Math.abs(zustand().hof.luft.z+67)<4")
            for j in range(5):
                wait("""zustand().hof.phase!=='welle'||!zustand().hof.luft||
                    (zustand().hof.luft.bord.schwer.mag&&zustand().enemies.some(e=>e.hp>0&&e.z> -73&&e.z< -59))""")
                if p.evaluate("zustand().hof.phase!=='welle'||!zustand().hof.luft"):
                    break
                schuesse=p.evaluate('zustand().stats.shots')
                p.mouse.down();p.wait_for_timeout(115);p.mouse.up()
                wait(f"zustand().stats.shots>{schuesse}&&!zustand().hof.ladungen.length")
                print('Eingaben · Schuss',j+1,p.evaluate("()=>[zustand().t.toFixed(1),zustand().stats.kills,zustand().hof.geld,zustand().enemies.filter(e=>e.hp>0).map(e=>[e.typ,Math.round(e.x),Math.round(e.z)])]"),flush=True)
            shot('Erste-Welle')
            assert p.evaluate("zustand().hof.fertig===1&&zustand().stats.kills===6&&zustand().hof.hp===1000")
            assert p.evaluate("zustand().hof.luft?.art==='ac'&&zustand().hof.luft.waffe==='schwer'")
            press('f');wait("!zustand().hof.luft")
            p.keyboard.down('w')
            wait('zustand().p.x< -4.84')
            p.keyboard.up('w');press('f')
            wait("zustand().hof.shop==='schrank'")
            p.click('[data-fach=waffen]')
            p.fill('#sortiment input[type=search]','FAMAS');shot('FAMAS-Kauf');click('hofKauf')
            press('Escape');wait('!zustand().hof.shop')
            # Die Waffenuhr läuft bei langsamen Frames hinter der Wanduhr.
            # Eingaben erst nach dem tatsächlichen Ziehen und Umschalten senden.
            bereit="!zustand().w.outgoing&&!zustand().w.mode&&zustand().t>=zustand().w.ready"
            famas="zustand().w.slots[zustand().w.slot]"
            wait(bereit+"&&"+famas+".id==='famas'")
            assert p.evaluate(famas+".mag===25")
            press('b')
            wait(bereit+"&&"+famas+".fireMode==='burst'")
            p.mouse.down()
            try:
                wait(famas+".mag<25")
            finally:
                p.mouse.up()
            wait("!zustand().w.burst&&"+famas+".mag<=22")
            assert p.evaluate(famas+".mag===22")
            press('r');wait("!!zustand().w.reload");shot('FAMAS-Laden')
            wait("!zustand().w.reload");press('3');wait(bereit+"&&zustand().w.slot===0")
            press('1');wait(bereit+"&&"+famas+".id==='famas'")
            press('u');wait("zustand().mode==='montage'");shot('FAMAS-Werkstatt');press('Escape')
            wait("zustand().mode==='play'")
            press('p');click('home')
            assert '1' in p.inner_text('#bestwelle')
            assert saved()==vor
            p.evaluate("document.getElementById('dragPref').click()")
            click('survival');wait("zustand().hof?.zeit>0")
        shot('Schrank')
        press('f');wait("document.querySelector('#hofShop').open")
        p.click('[data-fach=waffen]')
        shot('Kauf');click('hofKauf')
        assert p.evaluate('zustand().hof.geld')==400
        press('Escape');wait('!zustand().hof.shop')
        assert not p.locator('#hofShop').is_visible()
        p.wait_for_timeout(1350)
        move(3.6,10.6,-.88);shot('HQ')
        move(-3,-17,2.95);shot('Hof')
        move(24.9,-6.6,-2.08,4);shot('Galerie')
        for name,x,z,yaw in [('Nord',-4,-16,0),('West',-15,-16,-1.57),('Ost',16,20,1.57),('Waschplatz',0,17,3.14)]:
            move(x,z,yaw);shot('Weg-'+name)
        move(5.35,4,1.57,12.26)
        press('h');wait("zustand().hof.phase==='welle'")
        press('f');wait("zustand().hof.shop==='pult'");click('predatorTaste')
        wait("zustand().hof.luft?.art==='predator'")
        shot('Predator')
        def blickprobe(art):
            # Nur für die Sichtprüfung dieselben Blickfelder auf allen Zufahrten.
            for name,x,z in [('Nord',0,-28),('West',-29,-7),('Ost',29,5)]:
                p.evaluate("([x,z])=>Object.assign(zustand().hof.luft,{x,z})",[x,z])
                shot(art+'-'+name)
            p.evaluate("Object.assign(zustand().hof.luft,{x:0,z:-10})")
        blickprobe('Predator')
        p.mouse.click(539,328);wait("!!zustand().hof.luft?.flug")
        p.mouse.move(571,301,steps=2);shot('Flug')
        wait("!zustand().hof.luft.flug");press('f')
        wait("!zustand().hof.luft");press('f');wait("zustand().hof.shop==='pult'");click('acTaste')
        p.locator('#view.waermevisier').wait_for()
        shot('AC-130');press('r');wait('!zustand().hof.luft.waerme')
        shot('AC-Tag');press('r');press('g');wait('zustand().hof.luft.flugschutz.vorrat===7')
        blickprobe('AC');press('b');p.mouse.down();p.wait_for_timeout(480);p.mouse.up()
        assert p.evaluate('zustand().hof.luft.waffe')=='spreng'
        press('m');wait("zustand().hof.luft.stufe===1")
        press('p');now=p.evaluate('zustand().hof.zeit');p.wait_for_timeout(300)
        assert p.evaluate('zustand().hof.zeit')==now
        click('resume')
        p.evaluate("zustand().hof.hp=0");wait("zustand().mode==='report'")
        shot('Bilanz');click('hofNeu');wait("zustand().hof.zeit>0")
        assert p.evaluate('zustand().hof.geld===1000&&!zustand().hof.luft')
        # Der Testserver überspringt nur die vorige Welle und einen Teil der Anmarschzeit.
        messungen=[]
        for n in [7,12,15,30,30,30]:
            p.evaluate("""async n=>{
              const {newGame}=await import('./mission.js'),{werkhofStart}=await import('./werkhof.js')
              const {plan}=await import('./werkhof-wellen.js'),{makeGun}=await import('./weapons.js')
              const s=werkhofStart(newGame(),31)
              Object.assign(s.hof,{welle:n,plan:plan(31,n),fertig:n-1})
              Object.assign(s.p,{x:0,y:0,z:3,yaw:0,pitch:-.03,ground:true})
              s.w.slots[1]=makeGun('famas');s.w.slot=1
              for(let j=0;j<120*17;j++)probe.step(s,{guide:!j},1/120)
              if(!s.p.hp||!s.hof.hp)throw Error('Vorbereitung '+n)
              probe.begin(s)
            }""",n)
            wait("zustand().hof.welle==="+str(n))
            anfang=p.evaluate("zustand().stats.shots")
            p.keyboard.down('a');p.mouse.down();p.wait_for_timeout(490)
            p.keyboard.up('a');p.mouse.up()
            wait("zustand().stats.shots>"+str(anfang))
            print('Gefecht',n,p.evaluate('()=>[zustand().p.x,zustand().stats.shots,zustand().hof.wagen.map(w=>w.typ),zustand().enemies.length]'),flush=True)
            if n==30:
                werte=p.evaluate("""async()=>{
                  const schritte=[]
                  for(let j=0;j<38;j++)schritte.push(await new Promise(requestAnimationFrame))
                  const ms=schritte.slice(8).map((t,j)=>t-schritte[j+7]).sort((a,b)=>a-b)
                  const {memory,render}=probe.renderer.info
                  return {median:ms[15].toFixed(1),p95:ms[28].toFixed(1),...memory,calls:render.calls,
                    kurz:zustand().enemies.length,wagen:zustand().hof.wagen.length}
                }""")
                messungen.append(werte)
                print('Welle 30 · ms, WebGL und Gegner',werte,flush=True)
            if len(messungen)<2:shot('Welle-'+str(n))
            press('r')
            p.evaluate("zustand().p.hp=0");wait("zustand().mode==='report'")
            click('hofNeu');wait("zustand().hof.welle===1")
        assert messungen[2]['textures']==messungen[1]['textures']
        assert messungen[2]['geometries']<=messungen[1]['geometries']+30
        # Auch bei seltenen Fahrzeugen laden und aktualisieren wir das wirkliche Modell.
        p.evaluate("""async()=>{
          const {typen,verzeichnis}=await import('./werkhof-wellen.js')
          const {fahrzeug}=await import('./werkhof-fahrzeuge.js')
          const s=zustand(),h=s.hof
          for(const id of typen.filter(id=>verzeichnis[id][6])){
            h.wagen=[fahrzeug(id,4)];probe.render(0)
          }
          h.wagen=[]
        }""")
        press('p');click('home')
        assert saved()==vor,(saved(),vor)
        click('sonder')
        assert 'Fortsetzen' in p.inner_text('#erstStand')
        assert 'Fortsetzen' in p.inner_text('#schichtStand')
        assert 'Hochhaus' in p.inner_text('#einzelStand')
        click('erst');click('continue');wait("zustand().mode==='play'&&!zustand().hof")
        shot('Fortsetzung')
        press('p');click('home');click('sonder');click('special');click('tower')
        wait("zustand().mode==='play'&&zustand().op==='tower'")
        def bericht():
            # Das Schlussbild direkt ansteuern. Die Dialoge und Klicks laufen im Spiel.
            p.evaluate("()=>{zustand().mode='report';probe.report()}")
        bericht();click('more')
        assert p.evaluate('document.activeElement.id')=='tower'
        click('tower')
        if p.locator('#ausgabeplan').is_visible():
            p.locator('#ausgabeplan .red').click()
        wait("zustand().mode==='play'")
        bericht();click('repeat');ausgabe()
        p.close()
        p=browser.new_page(device_scale_factor=dpi,viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
        p.set_default_timeout(45000)
        p.route('**/fehldruck/main.js',probe)
        p.on('pageerror',lambda e:error(e.stack or e))
        p.on('console',lambda m:error(m.text+' '+str(m.location)) if m.type=='error' else None)
        p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html',wait_until='domcontentloaded',timeout=60000)
        p.locator('#menu').wait_for(timeout=150000)
        def taste(key):
            p.locator('#touch [data-key="'+key+'"]').tap()
        for key in ['sonder','special','return','gruppenZurueck','survival']:
            p.tap('#'+key)
        wait('zustand().hof?.zeit>0')
        taste('use');p.tap('[data-fach=waffen]');p.tap('#hofKauf')
        assert p.evaluate('zustand().hof.geld')==400
        p.tap('#hofZu');p.tap('#sofort')
        wait("zustand().hof.phase==='welle'")
        move(5.35,4,1.57,12.26);p.wait_for_timeout(350)
        taste('use');p.tap('#acTaste');wait("zustand().hof.luft?.art==='ac'")
        taste('reload');wait('!zustand().hof.luft.waerme')
        p.tap('#abwehr');wait('zustand().hof.luft.flugschutz.vorrat===7')
        taste('alt');wait("zustand().hof.luft.waffe==='spreng'")
        taste('swap');wait("zustand().hof.luft.stufe===1")
        shot('Touch-AC')
        p.tap('#sofort');wait('!zustand().hof.luft')
        taste('use');p.tap('#predatorTaste')
        wait("zustand().hof.luft?.art==='predator'")
        taste('fire');wait('!!zustand().hof.luft?.flug')
        shot('Touch-Predator')
        taste('use');wait('!zustand().hof.luft')
        print('OK · Navigation, Speicher, Gefechte, Neustarts, Luft und Touch',flush=True)
        assert not errors,errors[:2]
    finally:
        browser.close()
        srv.shutdown()
