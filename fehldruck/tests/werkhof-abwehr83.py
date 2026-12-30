"""Werkhof 8.8 · Stufenkauf, Baukarte, Ego-Bau und schweres MG.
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
    p.on('console', lambda m: (fehler.append(m.text), print(m.text, flush=True)) if m.type == 'error' else None)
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
    p.set_default_timeout(65000)
    p.evaluate('''async ()=>{
      const {buche}=await import('./werkhof-kasse.js')
      const h=zustand().hof
      buche(h,9800000,'Probe','welle')
      const {plan}=await import('./werkhof-wellen.js')
      h.fertig=200;h.welle=201;h.plan=plan(h.seed,201)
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
          const {bauen,module82,bauplan}=await import('./werkhof-basis82.js')
          h.shop='schrank'
          for(let i=0;i<17;i++){h.zeit++;if(!bedarfKaufen(s,'ausbau','stufe'))throw Error('Ausbau')}
          h.shop=null
          s.mode='paused'
          const arten=['wache','mg','flak','granat','licht','kamera','stahl','sack','sani','generator','munition','melder','draht','sensor']
          arten.push('turm','flamme','rakete','schiebetor','zaun','claymore','reparatur','foerderer','koeder','flutlicht')
          const {posten85}=await import('./werkhof-posten85.js')
          const {posten86}=await import('./werkhof-posten86.js')
          arten.push(...Object.keys(posten85),...Object.keys(posten86).slice(0,12))
          const ort=[[-5,-2],[-2,-2],[1,-2],[4,-2],[7,-2],[10,-2],[-10,2],[-10,5],[-4,16],[-1,16],[2,16],[5,16],[8,16],[11,16],
            [-9,-2],[-9,8],[-9,11],[-9,16],[-5,-9],[-2,-9],[1,-9],[4,-9],[7,-9],[10,-9],
            [-6,-14],[-3,-14],[0,-14],[3,-14],[6,-14],[9,-14],
            [-6,-17],[-3,-17],[0,-17],[3,-17],[6,-17],[9,-17],
            [-15,-9],[-15,-12],[-15,-15],[-15,-18],[-18,-9],[-18,-12],[-18,-15],[-18,-18],
            [15,-9],[15,-12],[15,-15],[15,-18]]
          h.netzDefekt84=true
          for(const [i,art] of arten.entries()){
            const [x,z]=ort[i],y=z<=-9?0:12.26,yaw=posten85[art]?Math.PI:0
            if(bauen(s,art,{x,y,z,yaw}))continue
            if(i===1)throw Error('Standort M2')
            const frei=[]
            for(let u=-21;u<=21;u++)for(let v=y?-2:-17;v<=(y?16:-4);v++){
              if(!bauplan(s,art,{x:u,y,z:v}).sperre)frei.push({x:u,y,z:v,yaw,d:(x-u)**2+(z-v)**2})
            }
            const ziel=frei.sort((a,b)=>a.d-b.d)[0]
            if(!ziel||!bauen(s,art,ziel))throw Error('Standort '+art)
          }
          const {bezirke84}=await import('./werkhof-felder85.js')
          h.reviere84=h.versorgung.erweitert85=15
          h.versorgung.fest86=[10,10,10,10]
          const {posten87}=await import('./werkhof-posten87.js')
          const {posten88}=await import('./werkhof-posten88.js')
          const extra=[...Object.keys(posten87),...Object.keys(posten86).slice(0,12),...Object.keys(posten88),...Object.keys(posten88)]
          for(let z=-17;extra.length&&z<=30;z+=3)for(let x=-26;extra.length&&x<=26;x+=3){
            if(bauen(s,extra[0],{x,y:0,z}))extra.shift()
          }
          if(extra.length)throw Error('HQ Zusatzmodule '+extra.join())
          for(const r of bezirke84){
            const liste=[...Object.keys(posten86),...Object.keys(posten87),...Object.keys(posten88),...Object.keys(posten88).slice(0,4)]
            for(let z=r.z-15;liste.length&&z<=r.z+15;z+=3)for(let x=r.x-18;liste.length&&x<=r.x+18;x+=3){
              if(bauen(s,liste[0],{x,y:0,z}))liste.shift()
            }
            if(liste.length)throw Error('Aussenposten '+r.name)
          }
          if(h.versorgung.bauten.length!==384)throw Error('Vollausbau')
          delete h.netzDefekt84
          if(new Set(h.versorgung.bauten.map(b=>b.art)).size!==Object.keys(module82).length)throw Error('Modulliste')
          s.mode='play';h.zeit+=6;h.bis=30
          Object.assign(s.p,{x:-7,y:12.26,z:1,yaw:1.07,pitch:-.12,ground:true})
          schritt()
        }''')
        bild('Lafetten')
        for name,x,y,z,yaw,pitch in [
            ('Kommandozentrale',-2.2,32.26,9.46,-.71,-.21),
            ('Heliport',1.21,36.26,9.86,1.12,-.21),
            ('Zentralfestung',-7.6,40.26,10.65,.51,-.15),
            ('Fahrzeughalle',3.86,0,25,.29,.15),
            ('Lazarett',-4.87,32.26,5.22,-.98,-.28),
            ('Luftwache',-4.14,36.26,3.47,-2.93,-.19)]:
            p.evaluate('''a=>{
              Object.assign(zustand().p,{x:a[0],y:a[1],z:a[2],yaw:a[3],pitch:a[4]})
              schritt()
            }''',[x,y,z,yaw,pitch])
            bild(name)
        p.evaluate('Object.assign(zustand().p,{y:12.26})')
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:-4,z:2,yaw:-2.47,pitch:-.12})
          schritt()
        }''')
        bild('Tuerme')
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:-7,y:0,z:-5,yaw:1.12,pitch:-.13})
          schritt()
        }''')
        bild('Bodenposten')
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:-8,y:0,z:-11,yaw:1.08,pitch:-.08})
          schritt()
        }''')
        bild('Neue-Posten')
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:8,y:0,z:-10,yaw:.06,pitch:-.13})
          schritt()
        }''')
        bild('Neue-Tuerme')
        p.evaluate('''()=>{
          const s=zustand(),b=s.hof.versorgung.bauten.find(q=>q.revier85===1)
          Object.assign(s.p,{x:b.x+3,y:0,z:b.z+4,yaw:0,pitch:-.17})
          schritt()
        }''')
        bild('Aussenposten')
        for art in ['poller','zwilling','ciws','kurier','fern','kommando','m134paar','gepard','abfangrampe','lazarett','schuetzenpanzer','funkbus',
                    'mk19','ags30','vulcan','oerlikon','l118','m777','m109','caesar','phalanx','nasams','patriot','iris',
                    'abrams','leopard','bradley','stryker','fahrzeugdepot','drohnenhangar','kran','umspann','drehbruecke',
                    'schutzwand','wachtturm','unterstand']:
            p.evaluate('''async art=>{
              const {face,vec,wall}=await import('./space.js')
              const s=zustand(),b=s.hof.versorgung.bauten.find(q=>q.art===art&&q.revier85===1)
              let p
              for(let i=0;i<16;i++){
                const yaw=-2.55+i*Math.PI/8,v=vec(yaw),pos={x:b.x-3.1*v.x,y:1.56,z:b.z-3.1*v.z}
                const q=wall(s,pos,v,3.1)
                if(q.body&&q.body.b!==b)continue
                p={...pos,y:0,yaw:face(pos,b),pitch:-.18};break
              }
              if(!p)throw Error('Standort Kamera '+art)
              Object.assign(s.p,p)
              schritt()
            }''', art)
            bild('Posten-'+art)
        p.evaluate('''()=>{
          const s=zustand()
          Object.assign(s.p,{x:-6,y:12.26,z:12,yaw:2.41,pitch:-.12})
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
          const {bauen}=await import('./werkhof-basis82.js')
          s.mode='paused'
          if(!bauen(s,'verkauf',h.versorgung.bauten.find(b=>b.art==='wache')))throw Error('Abbau')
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
    wahl('[data-fach=munition]')
    wahl('[data-bereich=ausbau]')
    for hp in (1300, 1700, 2200, 3000, 4000, 5500, 7500, 10000, 15000, 20000, 30000, 40000, 55000, 75000, 100000, 135000, 180000):
        wahl('[data-bedarf=stufe]')
        wahl('#bedarfKauf')
        warte(f'zustand().hof.maxHp==={hp}&&zustand().hof.zeit>=zustand().hof.kasse')
    wahl('#hofZu')
    warte('!hofShop.open')
    p.evaluate('Object.assign(zustand().p,{x:0,y:0,z:-4,yaw:0,pitch:-.4,ground:true})')
    if mobil:
        wahl('#hofKarteTaste')
    else:
        p.keyboard.press('l')
    wahl('#hofKommando85')
    wahl('#hofWehr87 >> xpath=../summary')
    p.select_option('#hofTurm87', '2')
    p.select_option('#hofVorrang87', 'luft')
    assert p.evaluate("zustand().hof.quartier84.turm87[2]==='luft'")
    p.select_option('#hofEbene87', '7')
    wahl('#hofStrom87')
    assert p.evaluate('zustand().hof.quartier84.strom87===128')
    wahl('#hofStrom87')
    wahl('#hofTor87')
    assert p.evaluate('zustand().hof.quartier84.tore.bn===940')
    wahl('#hofTor87')
    wahl('#hofKommando85')
    wahl('#hofZoom81')
    p.select_option('#hofAufbau88','9')
    assert 'Panoramadeck' in p.locator('#hofAufbau88 option:checked').inner_text()
    p.select_option('#hofAufbau88','0')
    wahl('#hofBauen')
    assert '0 / 128' in p.locator('#hofPlatz').inner_text()
    wahl('#hofSparten [data-gruppe=Alle]')
    assert p.locator('#hofModelle button').count()==103
    wahl('#hofSparten [data-gruppe=Geschütze]')
    wahl('#hofModelle [data-art=m134paar]')
    wahl('#hofStern87')
    wahl('#hofSparten [data-gruppe=Favoriten]')
    assert p.locator('#hofModelle button').count()==1
    assert p.locator('#hofModelle [aria-pressed=true]').get_attribute('data-art')=='m134paar'
    wahl('#hofStern87')
    wahl('#hofSparten [data-gruppe=Alle]')
    wahl('#hofFrei87')
    for art in ('turm','flamme','rakete','claymore','zaun','schiebetor','reparatur','foerderer','koeder','flutlicht',
                'beton','hesco','beobachter','schrot','praezision','minigun','moerser','abfang','werkstatt','radar','loescher','bunker',
                'poller','nest','mauer','festungstor','zwilling','kanone','salve','panzerabwehr','ciws','flickdrohne',
                'kurier','stoerer','rauch','mobil','fern','kommando','graben','panzerigel','schuetzengraben','schleuse',
                'm2paar','m134paar','mk30','bofors','gepard','stinger','luftradar','abfangrampe',
                'lazarett','depot','garage','kaserne','jeep','schuetzenpanzer','flakmobil','funkbus',
                'mk19','ags30','vulcan','oerlikon','l118','m777','m109','caesar','phalanx','nasams','patriot','iris',
                'abrams','leopard','bradley','stryker','fahrzeugdepot','drohnenhangar','kran','umspann','drehbruecke',
                'schutzwand','wachtturm','unterstand'):
        wahl(f'#hofModelle [data-art="{art}"]')
        assert p.locator('#hofBaudetails h3').inner_text()
        assert p.locator('#hofEgo83').is_enabled()
    wahl('#hofModelle [data-art=mg]')
    wahl('#hofEgo83')
    warte("zustand().hof.ego83?.teil?.art==='mg'&&!zustand().hof.sperre")
    assert p.evaluate('!zustand().hof.ego83.sperre')
    taste('r','reload')
    warte('Math.abs(zustand().hof.ego83?.yaw)===Math.PI/2')
    taste('r','reload')
    warte('Math.abs(zustand().hof.ego83?.yaw)===Math.PI')
    if mobil:
        p.tap('#touch [data-key=fire]')
    else:
        p.mouse.click(544, 352)
    warte('zustand().hof.versorgung.bauten.length===1')
    warte('!zustand().hof.sperre')
    p.evaluate('''async ()=>{
      const {bauen}=await import('./werkhof-basis82.js')
      const s=zustand(),b=s.hof.versorgung.bauten[0]
      s.mode='paused'
      if(!bauen(s,'fern',{x:5,y:0,z:-6}))throw Error('Standort Fernturm')
      s.mode='play'
      Object.assign(s.p,{x:b.x,y:0,z:b.z+1,yaw:0,pitch:0,ground:true})
    }''')
    taste('f','use')
    warte("zustand().hof.mg83?.rest===150")
    if mobil:
        wahl('#sofort')
    else:
        p.keyboard.press('h')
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
    warte('!zustand().hof.mg83&&!zustand().hof.sperre')
    p.evaluate('''()=>{
      const s=zustand(),b=s.hof.versorgung.bauten.find(b=>b.art==='fern')
      Object.assign(s.p,{x:b.x,y:0,z:b.z+1,yaw:.62,pitch:-.15,ground:true})
    }''')
    taste('f','use')
    warte("zustand().hof.mg83?.art==='fern'")
    assert p.evaluate("zustand().p.yaw!==zustand().hof.fernblick86.yaw")
    if mobil:
        p.tap('#touch [data-key=fire]')
    else:
        p.mouse.click(544, 352)
    warte('zustand().hof.mg83?.rest<230')
    taste('f','use')
    warte('!zustand().hof.mg83&&!zustand().hof.fernblick86')
    assert p.evaluate('Math.abs(zustand().p.yaw-.62)<.001&&Math.abs(zustand().p.pitch+.15)<.001')
    assert not fehler, fehler
    print('Werkhof 8.8 · HQ-Ausbau, Ego-Bau, Drehung, M2-Dauerfeuer, Fernturm und Wiederherstellung der Blickrichtung bestanden')


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    fenster = dict(width=844, height=390) if mobil else dict(width=1136, height=660)
    spiel(browser.new_page(device_scale_factor=1 if bilder else .45, has_touch=mobil, viewport=fenster))
    browser.close()
