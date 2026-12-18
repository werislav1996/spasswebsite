"""Browserregression. Chrome mit Playwright, Node und lokaler Testauslieferung."""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os
import socket
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DEST = Path(os.environ.get('L4_SHOTS', Path(tempfile.gettempdir()) / 'left-4-ted'))
DEST.mkdir(exist_ok=True, parents=True)
errors = []

class TestServer(ThreadingHTTPServer):
    # Beim ersten Aufruf lädt Chrome Kartenbilder, Schriften und Skripte
    # über mehrere Verbindungen gleichzeitig.
    request_queue_size = 64

class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT.parent, **kwargs)
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source,outputfile)
        except (ConnectionAbortedError,ConnectionResetError,BrokenPipeError):
            # Chrome verwirft beim Seitenwechsel noch laufende Katalog-Vorschaubilder.
            pass
    def log_message(self, *args):
        pass
    def translate_path(self, path):
        original = Path(super().translate_path(path)).resolve()
        return str(original if original.is_relative_to(ROOT) else ROOT / 'unavailable')

def shot(page, name):
    page.screenshot(path=DEST / (name + '.jpg'), quality=91)

def inspect(page):
    page.set_default_timeout(10000)
    page.on('pageerror', lambda error: errors.append(error.stack))
    page.on('console', lambda e: errors.append(e.text[:500]) if e.type == 'error' else None)
    page.on('response', lambda response: errors.append(response.url) if response.status >= 400 else None)
    # Kein Testmodus im ausgelieferten Spiel. Hier nur die bestehende Instanz
    # beobachten, um Eingabe, Simulationszeit und Anzeige abzugleichen.
    page.evaluate("""()=>{
      if(typeof L4.game!=='function' || typeof L4.display!=='function')
        throw Error('Spielskripte unvollständig geladen');
      const game=L4.game;L4.game=options=>window.g=game(options);
      const display=L4.display;L4.display=options=>window.v=display(options);
    }""")

def desktop(browser, base):
    page=browser.new_page(viewport=dict(width=1366,height=768), accept_downloads=True)
    page.goto(base)
    page.keyboard.press('/')
    page.locator('#search-input').fill('Left 4 Ted')
    page.locator('.projects [data-game="left-4-ted"] a').click()
    page.wait_for_url(base+'left-4-ted/index.html')
    inspect(page)
    shot(page,'Hauptmenue')
    page.click('#options')
    page.select_option('#motion','0')
    page.locator('#music').fill('23')
    page.click('#ok')
    for item in ['stats','help','coop']:
        page.click('#'+item)
        page.click('#back')
    page.click('#campaign')
    page.click('[data-campaign="2"]')
    page.select_option('#chapter','2')
    page.select_option('#difficulty','0')
    page.click('[data-hero="3"]')
    shot(page,'Auswahl')
    page.click('#start')
    page.wait_for_function("g.state.time>.3")
    assert page.evaluate("g.state.level===10 && g.state.difficulty===0 && !g.state.heroes[3].bot")
    page.keyboard.down('w')
    page.wait_for_function('g.state.heroes[3].z < -1.1')
    page.keyboard.up('w')
    page.keyboard.press('f')
    page.mouse.down()
    page.wait_for_function('g.state.heroes[3].shots>0 && g.state.heroes[3].light')
    page.mouse.up()
    page.keyboard.press('r')
    page.wait_for_function('g.state.heroes[3].reload>0')
    page.keyboard.press('p')
    page.wait_for_selector('#continue')
    t=page.evaluate('g.state.time')
    page.wait_for_timeout(380)
    assert page.evaluate('g.state.time') == t
    page.click('#continue')
    page.wait_for_function('g.state.time>'+str(t+.08))
    page.keyboard.press('2')
    page.wait_for_function('g.state.heroes[3].slot===2')
    page.keyboard.press('p')
    page.click('#restart')
    page.wait_for_function('g.state.heroes[3].shots===0')
    page.reload()
    inspect(page)
    assert page.evaluate("JSON.parse(localStorage['left-4-ted.v1']).options.music===23")
    page.click('#resume')
    page.wait_for_function('g.state.level===10 && !g.state.heroes[3].bot')
    page.keyboard.press('p')
    page.click('#quit')
    with page.expect_download() as info:
        page.click('#download')
    path=DEST / 'Testdownload.html'
    info.value.save_as(path)
    assert path.read_bytes()==(ROOT/'left-4-ted/Left-4-Ted-offline.html').read_bytes()
    page.click('#studio')
    page.wait_for_url(base+'index.html#spiele')
    page.close()
    offline=browser.new_context(offline=True, viewport=dict(width=1024,height=576))
    page=offline.new_page()
    requested=[]
    page.on('request',lambda r:requested.append(r.url) if r.url.startswith('http') else None)
    page.goto(path.as_uri())
    inspect(page)
    assert page.locator('#download').count()==0
    # Die eingebettete Version muss den neuen Auftrag samt örtlichem Ziel
    # auch ohne Zugriff auf die im Repository liegenden Skripte enthalten.
    assert page.evaluate("""()=>[3,7,11].map(level=>{
        const g=L4.game({level});
        return [g.map.rescue.kind,g.state.rescue.phase,!!g.map.rescue.point.label];
    })""")==[[k,'idle',True] for k in ('train','heli','gondola')]
    page.click('#survival')
    page.click('[data-campaign="1"]')
    page.select_option('#chapter','3')
    page.click('#start')
    page.wait_for_function('g.state.wave>=1',timeout=25000)
    assert page.evaluate("g.state.level===7 && g.state.mode==='survival' && g.state.rescue===null")
    shot(page,'Offline-Ueberleben')
    assert not requested,requested
    offline.close()
    path.unlink()
    print('Desktop, Pause, Speichern, Fortsetzen, Katalog und Offline-Download bestanden',flush=True)

def campaign_flow(browser,path):
    page=browser.new_page(viewport=dict(width=1366,height=768))
    page.goto(path)
    inspect(page)
    page.add_script_tag(path=str(ROOT/'tests/left-4-ted-driver.js'))
    page.evaluate("""()=>{
        const original=L4.game;
        L4.newRunSeed=()=>7342;
        L4.game=o=>original({...o,seed:7342+o.level});
    }""")
    for campaign in range(3):
        page.click('#campaign')
        page.click(f'[data-campaign="{campaign}"]')
        page.select_option('#difficulty','0')
        # Die Teststeuerung beschleunigt die Simulation ohne Änderungen an Karte, Gegnern
        # oder Gesundheit. Das echte Menü verarbeitet jedes Ergebnis und baut die Folgeszene.
        for index in range(campaign*4, campaign*4+4):
            result=page.evaluate("""id=>{
                document.getElementById(id).click();
                const drive=routeDriver(g);
                for(let i=0;i<30*195&&g.state.status==='playing';i++){
                    g.step(1/30,{0:drive(i).input});
                }
                return [g.state.status,g.state.level,g.state.rescue?.phase??null,
                        g.state.events.filter(e=>e.kind==='victory').length];
            }""", 'start' if index%4==0 else 'next')
            assert result==['won',index,'depart' if index%4==3 else None,1],result
            page.wait_for_selector('#next')
            page.wait_for_function('!document.pointerLockElement && document.querySelector(".epilogue").naturalWidth>0')
            progress=page.evaluate("JSON.parse(localStorage['left-4-ted.v1'])")
            assert progress['stats']['chapters']==index+1
            if index%4<3:
                assert progress['save']['level']==index+1
                assert progress['save']['runSeed']==7342 and progress['save']['variantVersion']==1
                assert len(progress['save']['carry'])==4
            else:
                assert progress['save'] is None and progress['stats']['completed']==campaign+1
                shot(page,'Rettung' if campaign==0 else f'Rettung-{campaign+1}')
        page.click('#quit')
        assert page.locator('#resume').is_hidden()
    page.click('#survival')
    page.click('[data-campaign="1"]')
    page.select_option('#chapter','3')
    page.select_option('#difficulty','3')
    assert page.evaluate("""()=>{
        document.getElementById('start').click();
        for(let i=0;i<60*300&&g.state.status==='playing';i++)g.step(1/60,{0:{yaw:Math.PI,pitch:0}});
        return g.state.status;
    }""")=='lost'
    page.wait_for_selector('#next')
    assert page.evaluate("JSON.parse(localStorage['left-4-ted.v1']).stats.losses===1")
    page.click('#next')
    page.wait_for_function('g.state.status==="playing" && g.state.wave===0')
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.click('#quit')
    page.click('#stats')
    shot(page,'Bilanz')
    page.close()
    print('Drei Kampagnen mit neun Übergängen, allen Finalen, Niederlage, Statistik und Neustart bestanden',flush=True)

def storage(browser,path):
    page=browser.new_page(viewport=dict(width=1024,height=720))
    page.goto(path)
    inspect(page)
    page.evaluate("localStorage['left-4-ted.v1']='{'")
    page.reload()
    inspect(page)
    assert page.locator('#resume').is_hidden()
    page.evaluate("()=>{Storage.prototype.setItem=()=>{throw new DOMException('QuotaExceededError')}}")
    page.click('#campaign')
    page.click('#start')
    page.wait_for_function('g.state.time>.1')
    assert 'Speicher gesperrt' in page.inner_text('#alert')
    page.keyboard.press('p')
    page.click('#quit')
    page.click('#resume')
    page.wait_for_function('g.state.time>.1')
    page.close()
    print('Beschädigte Daten und Weiterspielen bei gesperrtem Speicher bestanden',flush=True)

def mobile(browser,path):
    page=browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=390,height=844),device_scale_factor=1)
    page.goto(path)
    inspect(page)
    shot(page,'Mobil-Start')
    page.tap('#campaign')
    shot(page,'Mobil-Auswahl')
    page.tap('#start')
    page.wait_for_function('g.state.time>.3')
    shot(page,'Mobil-Hochformat')
    page.set_viewport_size(dict(width=844,height=390))
    page.wait_for_timeout(420)
    assert page.evaluate("document.querySelector('#touch').getBoundingClientRect().width===844")
    shot(page,'Mobil-Querformat')
    page.tap('[data-key=light]')
    page.wait_for_function('g.state.heroes[0].light')
    page.tap('[data-slot="2"]')
    page.wait_for_function('g.state.heroes[0].slot===2')
    cdp=page.context.new_cdp_session(page)
    def touch(kind,points):
        cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))
    fire=page.locator('[data-key=fire]').bounding_box()
    x,y=fire['x']+32,fire['y']+32
    touch('touchStart',[(141,252),(x,y)])
    touch('touchMove',[(141,200),(x-27,y+5)])
    page.wait_for_function('g.state.heroes[0].z<-.6 && g.state.heroes[0].shots>0 && g.state.heroes[0].yaw<-.01')
    touch('touchEnd',[])
    page.wait_for_function('g.state.heroes[0].speed<.01')
    page.tap('[data-key=pause]')
    page.tap('#quit')
    page.close()
    print('Emulierter Touch, Ausrüstung, Drehen, simultanes Laufen, Zielen und Schiessen bestanden',flush=True)

def coop(browser,path):
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=s.getsockname()[1]
    proc=subprocess.Popen(['node','left-4-ted/server.cjs'],cwd=ROOT,env={**os.environ,'L4_PORT':str(port),'L4_HOST':'127.0.0.1'},stdout=subprocess.PIPE)
    pages=[]
    try:
        assert b'Koop' in proc.stdout.readline()
        for i in range(2):
            p=browser.new_page(viewport=dict(width=880,height=500))
            p.goto(path)
            inspect(p)
            # Erst nach dem Laden der Schriften mit dem kurzen Menüeintrag interagieren.
            p.evaluate("document.fonts.ready")
            p.click('#coop')
            p.fill('#url','http://127.0.0.1:'+str(port))
            if i==0:
                p.click('#host')
                p.click('#start')
                p.wait_for_selector('#go')
                code=p.locator('.ticket').inner_text().split()[-1]
                assert len(code)==6
            else:
                p.fill('#code',code)
                p.click('#join')
                p.click('[data-hero="2"]')
            pages.append(p)
        host,guest=pages
        host.wait_for_function("document.querySelector('[data-hero=\"2\"]').disabled")
        shot(host,'Lobby')
        host.click('#go')
        for p in pages:
            p.wait_for_function("document.body.dataset.screen==='play' && document.querySelector('#objective').textContent.length>0")
        guest.keyboard.press('2')
        guest.wait_for_function("document.querySelector('#ammo').textContent.includes('M1911')")
        before = len(errors)
        host.context.set_offline(True)
        host.wait_for_timeout(1200)
        host.context.set_offline(False)
        host.wait_for_timeout(2400)
        errors[before:] = [e for e in errors[before:] if 'net::ERR_INTERNET_DISCONNECTED' not in e]
        host.keyboard.press('2')
        host.wait_for_function("document.querySelector('#ammo').textContent.includes('M1911')")
        print('Zwei Koop-Browser, Figurenwahl, Start und Eingaben nach Rückkehr bestanden',flush=True)
    finally:
        for p in pages: p.close()
        proc.terminate()
        proc.wait(timeout=5)

if __name__=='__main__':
    with TestServer(('127.0.0.1',0),Site) as srv, sync_playwright() as api:
        Thread(target=srv.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{srv.server_port}/{ROOT.name}/'
        b=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        print('Chrome',b.version,flush=True)
        try:
            desktop(b,base)
            campaign_flow(b,base+'left-4-ted/index.html')
            storage(b,base+'left-4-ted/index.html')
            mobile(b,base+'left-4-ted/index.html')
            coop(b,base+'left-4-ted/index.html')
        finally:
            b.close()
            srv.shutdown()
            if errors: print(errors)
        assert not errors,errors
