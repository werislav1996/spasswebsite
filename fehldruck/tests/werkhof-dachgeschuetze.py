"""Dachkauf aus dem Waffenschrank, Leitstelle und Rückgabe mit echten Eingaben."""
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
    browser = pw.chromium.launch(executable_path=which('chromium') or pw.chromium.executable_path,
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def probe(r):
        body = (GAME/'main.js').read_text(encoding='utf8').replace('resize();menu();',
            'window.zustand=()=>s;window.bild=()=>render(0);resize();menu();')
        # Die Spielschleife und der HUD laufen durch. Nur bei der Bildprobe
        # zeichnet SwiftShader die komplette 3D-Szene für den Screenshot.
        body = body.replace('window.zustand=()=>s;window.bild=()=>render(0);', '''
 const zeichne=renderer.render.bind(renderer)
 renderer.render=()=>{}
 window.zustand=()=>s
 window.bild=()=>{previous=null;window.bildpause=true;renderer.render=zeichne;render(0);renderer.render=()=>{}}
 ''').replace('if(s.hof&&now<last)return','if(window.bildpause||s.hof&&now<last)return')
        body = body.replace('function render(delta){', "function render(delta){if(s.mode==='title')return;")
        r.fulfill(content_type='text/javascript',body=body.replace('await prepareGraphics()', 'await Promise.resolve()'))

    for mobil in ([False] if '--desktop' in argv else [True] if '--mobil' in argv else [False, True]):
        p = browser.new_page(device_scale_factor=.5, has_touch=mobil, is_mobile=mobil,
            viewport={'width':844,'height':390} if mobil else {'width':1280,'height':720})
        p.set_default_timeout(240000)
        label = 'mobil' if mobil else 'maus'
        fehler = []
        p.on('pageerror', lambda e: (print(e.stack or e,flush=True),fehler.append(str(e))))
        p.on('console',lambda m: (print(m.text[:800],flush=True),fehler.append(m.text)) if m.type=='error' else None)
        p.on('response',lambda r: print('HTTP',r.status,r.url,flush=True) if r.status>=400 else None)
        p.route('**/fehldruck/main.js',probe)
        def warte(expr):
            p.wait_for_function('()=>'+expr)
        def druck(sel):
            print(label,sel,flush=True)
            if mobil:
                p.tap(sel)
            else:
                p.click(sel)
        def bild(name):
            if '--bilder' in argv and name in ('visier','stick','dach','vorschau'):
                p.evaluate('bild()')
            p.screenshot(path=ziel/(label+'-'+name+'.png'),scale='css')
            p.evaluate('window.bildpause=false')
            print(label,name,flush=True)
            assert not fehler,fehler[:2]
        def aktion():
            if mobil:
                druck('#touch [data-key=use]')
            else:
                p.keyboard.press('f')
        p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html',wait_until='domcontentloaded',timeout=240000)
        p.locator('#menu').wait_for(timeout=240000)
        if not mobil:
            p.evaluate("document.getElementById('dragPref').click()")
        def bonus():
            assert not p.locator('#hofBonus').is_visible()
            for _ in range(4):
                druck('#optionsTitel')
            assert not p.locator('#hofBonus').is_visible()
            druck('#optionsTitel')
            druck('#hofBonus button')
        if '--ausbau' in argv:
            druck('#options')
            bonus()
            assert 'entfernen' in p.locator('#hofBonus button').text_content()
            druck('#hofBonus button')
            druck('#close')
        druck('#survival')
        warte('zustand().hof?.zeit>0')
        p.evaluate('zustand().hof.bis=zustand().hof.zeit+360')
        p.set_default_timeout(45000)
        aktion()
        warte("document.querySelector('#hofShop').open")
        bild('schrank')
        assert p.locator('#kommando10 .tabs10 button').count()==4
        druck('#kommando10 .tabs10 button:text("Verteidigung")')
        druck('#kommando10 .unter10 button:text("Service")')
        assert not p.is_checked('#hofAutoLaden91')
        druck('#hofAutoLaden91')
        assert p.evaluate('zustand().hof.autoLaden91')
        druck('#hofAutoLaden91')
        assert not p.evaluate('zustand().hof.autoLaden91')
        druck('#kommando10 .tabs10 button:text("Arsenal")')
        druck('[data-fach="munition"]')
        assert p.locator('#hofBedarf').is_visible()
        druck('#hofZurueck90')
        druck('#kommando10 .tabs10 button:text("Basis")')
        druck('#kommando10 .unter10 button:text("Außenposten")')
        assert p.locator('#kommando10 [data-aktion=reisen]').is_disabled()
        druck('#kommando10 [data-ziel="3"]')
        bild('standorte')
        druck('#kommando10 .tabs10 button:text("Verteidigung")')
        assert p.locator('#kommando10 [data-art]').count()==7
        druck('#kommando10 [data-art=feierabend]')
        assert p.locator('#platzieren10').is_disabled()
        druck('#kommando10 [data-art=tacker]')
        bild('tablet-kauf')
        druck('#hofZu')
        druck('#hofKarteTaste')
        druck('#hofDachBauen')
        warte("document.querySelector('#hofKarte80').open")
        assert p.locator('#hofModelle button').count()==7
        assert p.locator('#hofModelle [data-art=tacker]').get_attribute('aria-pressed')=='true'
        assert not p.locator('#hofAufstellen,#hofSockel').count()
        druck('#hofModelle [data-art=feierabend]')
        assert p.locator('#hofEgo83').is_disabled()
        druck('#hofModelle [data-art=tacker]')
        druck('#hofStern87')
        druck('#hofSparten [data-gruppe=Favoriten]')
        assert p.locator('#hofModelle button').count()==1
        druck('#hofSparten [data-gruppe=Alle]')
        assert p.locator('#hofModelle button').count()==103
        p.fill('#hofBausuche','M240B')
        assert p.locator('#hofModelle button').count()==1
        druck('#hofSparten [data-gruppe=Dachgeschütze]')
        bild('kauf')
        assert p.evaluate('zustand().hof.geld')==1000
        druck('#hofEgo83')
        warte("zustand().hof.ego83?.art==='tacker' && zustand().mode==='play'")
        assert p.evaluate('zustand().hof.geld')==1000
        aktion()
        warte('!zustand().hof.ego83 && !zustand().hof.sperre')
        assert p.evaluate('!zustand().hof.versorgung.bauten.length')
        if mobil:
            druck('#hofKarteTaste')
            druck('#hofDachBauen')
        else:
            p.keyboard.press('o')
        druck('#hofEgo83' if mobil else '#platzieren10')
        p.evaluate('Object.assign(zustand().p,{x:2,z:2,yaw:0,pitch:-.5,ground:true})')
        warte('zustand().hof.ego83?.punkt.x===2 && !zustand().hof.ego83.sperre')
        warte("document.querySelector('#hofKarteTaste.feld91')?.innerText.includes('75')")
        warte("""(() => {
          const c=document.querySelector('#hofKarteTaste canvas')
          const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data
          let gruen=0,rot=0
          for(let i=0;i<a.length;i+=4){
            if(a[i+1]>a[i]+65)gruen++
            if(a[i]>a[i+1]+60)rot++
          }
          return gruen>800 && rot>8000
        })()""")
        if '--bilder' in argv:
            bild('vorschau')
        if mobil:
            druck('#touch [data-key=fire]')
        else:
            p.mouse.click(620,340)
        warte('zustand().hof.geld===250 && !zustand().hof.ego83')
        warte("!document.querySelector('#hofKarteTaste.feld91')")
        assert p.evaluate("zustand().hof.versorgung.bauten[0].art==='tacker'")
        if '--ausbau' in argv:
            druck('#pause')
            druck('#pauseOpt')
            bonus()
            assert p.evaluate('zustand().hof.geld')==100250
            bild('bonus')
            druck('#close')
            druck('#resume')
            if mobil:
                druck('#hofKarteTaste')
                druck('#hofSchrank90')
            else:
                p.keyboard.press('b')
            druck('#kommando10 .tabs10 button:text("Verteidigung")')
            druck('#kommando10 .unter10 button:text("Upgrades")')
            druck('#kommando10 [data-ausbau=vorrat]')
            assert p.evaluate('zustand().hof.geld===99875 && zustand().hof.versorgung.bauten[0].stufe86===2')
            assert p.locator('#kommando10 #hofUpgrades button').count()==5
            for art in ['tacker','ac','predator','apache','a10','reaper','littlebird','blackhawk']:
                if art=='ac':
                    p.select_option('#kommando10 .links10 select','Fluggeräte')
                druck('#kommando10 [data-art='+art+']')
                for n in range(3):
                    druck('#kommando10 #hofUpgrades [data-ausbau="'+str(n)+'"]')
                assert p.evaluate('zustand().hof.technik.'+art)==[1,1,1]
                bild('ausbau-'+art)
            druck('#hofZu')
        druck('#sofort')
        warte("zustand().hof.phase==='welle'")
        if mobil:
            druck('#hofKarteTaste')
        else:
            p.keyboard.press('l')
        druck('#hofKommando85')
        if '--ausbau' in argv:
            assert not p.locator('#hofTab486').count()
        druck('#hofTab186')
        bild('leitstelle')
        druck('#hofListe86 button:text("Übernehmen")')
        warte("zustand().hof.mg83?.art==='tacker'&&!zustand().hof.sperre")
        if not mobil:
            p.keyboard.press('Escape')
            warte("zustand().mode==='paused'")
            zeit=p.evaluate('zustand().hof.zeit')
            p.wait_for_timeout(200)
            assert p.evaluate('zustand().hof.zeit')==zeit
            p.keyboard.press('Escape')
            warte("zustand().mode==='play'&&!zustand().hof.sperre")
        n=p.evaluate('zustand().hof.mg83.rest')
        if mobil:
            assert not p.locator('#touch [data-key=grenade]').is_visible()
            druck('#touch [data-key=reload]')
            warte('zustand().hof.fernblick86.waerme===1')
            druck('#touch [data-key=aim]')
            warte('zustand().hof.fernblick86.zoom90>2')
            druck('#touch [data-key=aim]')
            druck('#touch [data-key=fire]')
        else:
            p.keyboard.press('r')
            warte('zustand().hof.fernblick86?.waerme===1')
            p.mouse.down(button='right')
            warte('zustand().hof.fernblick86.zoom90>2')
            p.mouse.wheel(0,-120)
            warte('zustand().hof.fernblick86.optik90>3')
            p.mouse.up(button='right')
            p.mouse.click(625,343)
        warte('zustand().hof.mg83.rest<'+str(n))
        bild('visier')
        aktion()
        warte('!zustand().hof.mg83&&!zustand().hof.sperre')
        if not mobil:
            # Zweites Mal vor Ort einsteigen. Die Figur am Nordplatz und ein
            # Standard-Pad bereitstellen, dann ausschliesslich Eingaben senden.
            p.evaluate("""()=>{
              Object.assign(zustand().p,{x:2,y:12.26,z:-1.65,ground:true})
              window.knopf=-1;window.stick=0
              Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[
                {index:0,connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===knopf})),axes:[0,0,0,stick]}]})
            }""")
            p.wait_for_timeout(400)
            if '--bilder' in argv:
                p.evaluate("Object.assign(zustand().p,{x:2,z:2.5,yaw:0,pitch:-.18})")
                bild('dach')
                p.evaluate('zustand().p.z=-1.65')
            p.evaluate('knopf=0')
            warte("zustand().hof.mg83?.art==='tacker'")
            p.evaluate('knopf=-1')
            warte('!zustand().hof.sperre')
            p.evaluate('stick=.5')
            warte('zustand().hof.mg83.pitch< -1.12')
            p.evaluate('stick=0')
            bild('stick')
            n=p.evaluate('zustand().hof.mg83.rest')
            p.evaluate('knopf=7')
            warte('zustand().hof.mg83.rest<'+str(n))
            p.evaluate('knopf=0')
            warte('!zustand().hof.mg83')
            p.evaluate('knopf=-1')
            warte('!zustand().hof.sperre')
            print('Gamepad A, Stick, RT, Rückgabe OK',flush=True)
        assert not fehler
        p.close()
    browser.close()
