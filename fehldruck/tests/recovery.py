"""Grafikhinweis, gesperrter Speicher, Tod, Respawn und echter Tabwechsel in Chrome."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import argparse
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME, Run

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root',type=Path,default=GAME.parent)
parser.add_argument('--gpu',action='store_true')
args=parser.parse_args()

class TestSite(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        script=(GAME/'main.js').read_text('utf-8')
        # Der Browser führt die normale Animationsschleife aus. Nur der tödliche
        # Treffer wird gezielt ausgelöst, der anschliessende Neustart läuft im Spiel.
        source=script.replace('resize();menu()',"""
        window.observation=()=>[s.mode,s.checkpoint,s.p.hp,s.stats.shots,s.t]
        window.mixer=()=>audio.stats()
        window.hit=async()=>{const {hurt}=await import('./combat.js');hurt(s,500,s.enemies[0],emit)}
        resize();menu()""").encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(source)))
        self.end_headers()
        self.wfile.write(source)


def lifecycle(run):
    p=run.page
    run.wait("observation()[0]==='play' && observation()[4]>2.9")
    assert p.evaluate("observation().slice(1,4)")==[1,100,0]
    assert p.locator("#touch").is_visible()==run.mobile
    # Beim tödlichen Treffer bleibt der Abzug bis zum sichtbaren Todesbild gedrückt.
    if run.mobile:
        run.fingers("Start",run.center("[data-key=fire]"))
    else:
        p.mouse.move(run.width//2,run.height//2)
        p.mouse.down()
    run.wait("observation()[3]===1 && magazine()===11")
    assert p.evaluate("async()=>{await hit();return observation().slice(0,4)}")==["dead",1,0,1]
    run.visible("#death")
    if run.mobile:
        run.fingers("End")
    else:
        p.mouse.up()
    run.wait("observation()[0]==='play' && document.querySelector('#death').hidden && magazine()===12")
    assert p.evaluate("observation().slice(0,4)")==["play",1,100,0]
    assert not p.locator("#touch button.on").count()

    # Ein echter zweiter Tab erzeugt das vertrauenswürdige Blur-Ereignis.
    # Headless-Chrome kann document.hidden auch im Hintergrund auf false lassen.
    run.session.send("Emulation.setFocusEmulationEnabled", {"enabled":False})
    before=p.evaluate("probe.blurs")
    other=run.context.new_page()
    try:
        other.bring_to_front()
        run.wait(f"probe.blurs>{before} && observation()[0]==='paused' && mixer().paused")
    finally:
        p.bring_to_front()
        other.close()
    run.visible("#escape")
    frozen=p.evaluate("observation()")
    p.wait_for_timeout(430)
    assert p.evaluate("observation()")==frozen, "Simulation lief während der Pause"
    run.resume()
    run.wait(f"observation()[0]==='play' && observation()[4]>{frozen[4]+.22} && "
             "!mixer().paused && mixer().state==='running'")
    assert p.evaluate("observation().slice(1,4)")==[1,100,0]
    assert p.evaluate("magazine()")==12, "Ungewollter Schuss nach Rückkehr"
    run.check()
    print(f"{run.width}×{run.height} · {'Touch' if run.mobile else 'Desktop'} · Tod, Kontrollpunkt, "
          "Tabwechsel, Zeitstillstand und Rückkehr mit Ton bestanden.",flush=True)


def graphics_and_report(browser,origin):
    run=Run(browser,origin,True,None)
    p=run.page
    try:
        p.goto(origin+'/fehldruck/?spieltest=1')
        run.menu()
        run.click('#sonder');run.click('#erst');run.click('#new')
        run.enter()
        run.fingers('Start',(124,292),(440,164),run.center('[data-key="fire"]'))
        run.wait('probe.peak>=3')
        run.frames(6)
        run.fingers('End')
        run.resize(390,844)
        run.frames(8)
        p.evaluate("""() => {
          window.extension=document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context')
          window.extension.loseContext()
        }""")
        run.visible('#loading')
        run.wait("observation()[0]==='paused' && mixer().paused")
        frozen=p.evaluate('observation()')
        p.wait_for_timeout(320)
        assert p.evaluate('observation()')==frozen
        p.evaluate('window.extension.restoreContext()')
        run.wait("document.querySelector('#loading').hidden")
        run.resume()
        run.wait(f"observation()[0]==='play' && observation()[4]>{frozen[4]+.2}")
        run.pause()
        with p.expect_download() as receipt:
            p.locator('#escape').get_by_text('Testbericht lokal speichern').tap()
        text=receipt.value.path().read_text('utf8')
        for expected in ('Bildtakt ','Hoch und Quer','Finger gleichzeitig bis 3','Telefonklang an','Patronen geborgen'):
            assert expected in text,text
        run.check()
        print('WebGL-Verlust, Wiederherstellung und lokaler Bericht mit Bildtakt und drei Fingern bestanden.',flush=True)
    finally:
        run.context.close()


def formats(browser,origin,mobile):
    run=Run(browser,origin,mobile,None)
    p=run.page
    try:
        if not mobile:
            p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})""")
        p.goto(origin+'/fehldruck/')
        run.menu()
        run.click("#sonder");run.click("#erst");run.click("#new")
        run.enter()
        for size in ([(844,390),(740,360),(390,844),(1024,768)] if mobile else [(1366,768),(1920,1080)]):
            if size!=(run.width,run.height):
                run.resize(*size)
            lifecycle(run)
        if not mobile:
            p.keyboard.press("p")
            run.visible("#escape")
            t=p.evaluate("observation()[4]")
            p.wait_for_timeout(430)
            assert p.evaluate("observation()[4]")==t
            run.click("#home")
            run.menu()
            run.click("#sonder");run.click("#erst");run.click("#continue")
            run.enter()
            assert p.evaluate("observation().slice(0,4)")==["play",1,100,0]
        run.check()
    finally:
        run.context.close()


with ThreadingHTTPServer(('127.0.0.1',0),partial(TestSite,directory=args.root.resolve())) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    try:
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        base=f'http://127.0.0.1:{host.server_port}/'
        errors=[]
        p=b.new_page()
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""const real=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return type==='webgl2'?null:real.call(this,type,...args)
        }""")
        p.goto(base+'fehldruck/')
        p.wait_for_selector('#fail')
        assert 'WebGL 2' in p.locator('#fail').inner_text()
        p.locator('#fail a').click()
        assert p.url==base+'index.html#spiele'
        p.wait_for_load_state('networkidle')
        p.close()
        assert not errors,errors
        graphics_and_report(b,base.rstrip('/'))
        for mobile in (False,True):
            formats(b,base.rstrip('/'),mobile)
        print('WebGL-Hinweis, Rücklink, Speichersperre, Tod, automatische Wiederaufnahme, Pause und Fortsetzen bestanden.')
        b.close()
    finally:
        host.shutdown()
