"""Grafikhinweis, gesperrter Speicher und echter Rücksprung aus dem Todesbild."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import argparse
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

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
        window.hit=async()=>{const {hurt}=await import('./combat.js');hurt(s,500,s.enemies[0],emit)}
        resize();menu()""").encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(source)))
        self.end_headers()
        self.wfile.write(source)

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
        p=b.new_page(viewport={'width':1366,'height':768})
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})""")
        p.goto(base+'fehldruck/')
        p.locator('#new').click()
        p.wait_for_function('observation()[4]>2.9')
        p.mouse.click(683,384)
        p.wait_for_function('observation()[3]===1')
        p.evaluate('hit()')
        p.wait_for_selector('#death')
        p.wait_for_function("observation()[0]==='play' && observation()[3]===0")
        assert p.evaluate('observation().slice(0,4)')==['play',1,100,0]
        p.keyboard.press('p')
        p.wait_for_selector('#escape')
        t=p.evaluate('observation()[4]')
        p.wait_for_timeout(430)
        assert p.evaluate('observation()[4]')==t
        p.locator('#home').click()
        p.locator('#continue').click()
        p.wait_for_function("observation()[0]==='play'")
        assert p.evaluate('observation().slice(1,4)')==[1,100,0]
        assert not errors,errors
        print('WebGL-Hinweis, Rücklink, Speichersperre, Tod, automatische Wiederaufnahme, Pause und Fortsetzen bestanden.')
        b.close()
    finally:
        host.shutdown()
