"""WebGL-Sichtprobe der sieben Pulttasten und der fünf Fluggeräte.
python3 tests/werkhof-flug87.py /tmp/flug87 [--flug88]
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

ziel = Path(argv[1] if len(argv)>1 else '/tmp/flug87')
ziel.mkdir(parents=True, exist_ok=True)
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    errors = []
    def probe(route):
        # Der Testserver hält die Spieluhr zwischen den Bildern an.
        body = (GAME/'main.js').read_text(encoding='utf8').replace('resize();menu();', '''
 window.zustand=()=>s
 window.bild=(i={})=>{step(s,i,1/60,emit);render(0)}
 window.befehl=()=>{const i=controls.sample(performance.now()+50);step(s,i,1/60,emit);controls.applied(s,i)}
 resize();menu();''').replace('requestAnimationFrame(animate)', 'void 0').replace('await prepareGraphics()', 'await Promise.resolve()')
        route.fulfill(content_type='text/javascript', body=body)
    def bild(name):
        p.screenshot(path=ziel/(name+'.png'),timeout=45000,scale='css')
        assert not errors, errors[:2]
        print(name,flush=True)
    for mobil in [False,True]:
        p=browser.new_page(device_scale_factor=.5,viewport={'width':760 if mobil else 1280,'height':390 if mobil else 768},is_mobile=mobil,has_touch=mobil)
        p.route('**/fehldruck/main.js',probe)
        p.on('pageerror',lambda e:(errors.append(e.stack or str(e)),print(e.stack or str(e))))
        p.on('console',lambda m:(errors.append(m.text), print(m.text)) if m.type=='error' else None)
        p.set_default_timeout(45000)
        p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html',wait_until='domcontentloaded',timeout=180000)
        p.wait_for_function('''()=>!document.getElementById('menu').hidden||!document.getElementById('fail').hidden''',timeout=90000)
        assert not errors, errors[:2]
        p.evaluate("document.getElementById('dragPref').click()")
        (p.tap if mobil else p.click)('#survival')
        p.evaluate('''async()=>{const {hqHoehe}=await import('./werkhof-plan.js')
          Object.assign(zustand().p,{x:5.35,y:hqHoehe,z:4,ground:true,yaw:1.57,pitch:-.08})
        }''')
        if '--flug88' in argv:
            p.evaluate('bild();bild({use:true})')
            (p.tap if mobil else p.click)('#apacheTaste')
            p.evaluate('bild()')
            assert p.evaluate("zustand().hof?.luft?.art==='apache'"),errors
            bild('kanzel'+('-mobil' if mobil else ''))
            if not mobil:
                for j,id in enumerate(['predator','ac','apache','a10','reaper','littlebird','blackhawk']):
                    p.keyboard.press(str(j+1))
                    p.evaluate('befehl();bild()')
                    assert p.evaluate("zustand().hof.luft.art")==id
                    p.keyboard.press('Space')
                    p.evaluate('befehl();bild()')
                    assert p.evaluate('zustand().hof.luft.aussen88'),errors
                    bild(id+'-flug')
                    p.keyboard.press('Space')
                    p.evaluate('befehl()')
                p.keyboard.press('k')
                p.evaluate('befehl()')
                assert p.evaluate('zustand().hof.luft.auto88')
                p.keyboard.press('v')
                p.evaluate('befehl()')
                assert p.evaluate('zustand().hof.luft.waerme&&zustand().hof.schwarz')
            click=p.tap if mobil else p.click
            click('#hofKarteTaste')
            assert p.locator('#hofFlugkarte88').is_visible()
            click('[data-flug="reaper"]')
            click('#hofKreisen88')
            click('#hofKartenziel88')
            p.locator('#hofKarte80 canvas').click(position={'x':136,'y':115})
            assert p.evaluate("zustand().hof.luft.auto88&&!zustand().hof.flugwahl88")
            assert p.evaluate("zustand().hof.luft.art==='reaper'&&zustand().hof.luft.kreis88")
            bild('zielkarte'+('-mobil' if mobil else ''))
            click('#hofKarteZu')
            p.evaluate("bild();bild({use:true})")
            assert not p.evaluate("zustand().hof.luft")
            p.close()
            continue
        for art in (['blackhawk'] if mobil else ['apache','a10','reaper','blackhawk','littlebird']):
            p.evaluate('bild();bild({use:true})')
            assert p.locator('#hofShop[open] .flotte87 button').count()==7,errors
            assert not p.evaluate('document.querySelector("#hofShop").scrollWidth>document.querySelector("#hofShop").clientWidth')
            if mobil or art=='apache':
                bild('mobil' if mobil else 'leitstand')
            (p.tap if mobil else p.click)('#'+art+'Taste')
            p.evaluate('bild({x:.8,z:.5})')
            assert p.evaluate('zustand().hof.luft.art')==art
            if mobil:
                assert p.locator('#stick').is_visible()
                for key in ['fire','aim','use','alt','reload']:
                    assert p.locator('#touch [data-key='+key+']').is_visible(),key
            bild(art+('-mobil' if mobil else ''))
            ir=p.evaluate('zustand().hof.luft.waerme')
            if mobil:
                p.tap('#touch [data-key=fire]')
                p.evaluate('befehl()')
                assert p.evaluate('zustand().hof.soldaten87.length===3')
            for key,code in [('reload','r'),('alt','b')]:
                if mobil:
                    p.tap('#touch [data-key='+key+']')
                else:
                    p.keyboard.press(code)
                p.evaluate('befehl()')
            p.evaluate('bild({aim:true})')
            assert p.evaluate('zustand().hof.luft.waerme')!=ir
            assert p.evaluate('zustand().hof.luft.wahl===1&&zustand().hof.luft.zoom')
            if art=='apache':
                bild('waerme')
            p.evaluate('bild({pressed:true,fire:true});bild({use:true})')
            assert p.evaluate('!zustand().hof.luft')
            assert not errors, errors[:2]
        p.close()
    browser.close()
