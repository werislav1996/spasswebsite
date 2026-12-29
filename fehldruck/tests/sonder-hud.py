"""Auftragszeile, Randpfeil und gesperrte Rohrpost im echten Canvas prüfen."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

# Nur für diesen Test den Renderer durch eine feststehende Kamera ersetzen.
# HTML, Module, Zielberechnung, HUD und die H-Eingabe der Simulation bleiben echt.
PROBE = """
const kamera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,196)
const hud=createHUD(kamera,{}, {},[],null,[])
const ctx=$('overlay').getContext('2d'),rechteck=ctx.strokeRect
let rauten=0
ctx.strokeRect=function(...a){
 if(this.strokeStyle==='#ffce66'&&a[2]===16&&a[3]===16)rauten++
 return rechteck.apply(this,a)
}
$('loading').hidden=$('menu').hidden=true
$('game').hidden=false
window.pruefe=(op,touch)=>{
 const s=newGame(false,op)
 if(!op){s.flags.call=true;s.vanAt=0}
 s.t=s.uiTime=10
 hud.reset()
 const bild=()=>{
  rauten=0
  kamera.position.set(s.p.x,s.p.y+1.65,s.p.z)
  kamera.rotation.set(s.p.pitch,-s.p.yaw,0,'YXZ')
  kamera.updateMatrixWorld()
  hud.draw(s,options,touch)
 }
 function test(ok,warum){if(!ok)throw Error((op||'Erstausgabe')+' · '+warum)}
 bild();s.uiTime+=.2;bild()
 const feld=$('auftrag'),ziel=$('goal'),text=objective(s)[0]
 test(!feld.hidden&&feld.textContent===text&&+feld.style.opacity>.9,'Auftrag')
 test(ziel.getAttribute('aria-label')===text,'Auftragsknopf')
 test(ziel.firstElementChild.textContent===(touch?'Auftrag':'H · Auftrag'),'Eingabeart')
 test(rauten===1,'Anzahl goldener Rauten '+rauten)
 s.p.yaw+=Math.PI;bild()
 test(rauten===1,'Randpfeil')
 s.uiTime+=4;bild();bild()
 test(feld.hidden,'Auftrag ausblenden')
 step(s,{guide:true},1/120,e=>{if(e.auftrag)hud.event(s,e)})
 s.uiTime+=.2;bild()
 test(!feld.hidden&&feld.textContent&&+feld.style.opacity>.9,'Weghinweis')
 if(!s.sw)test(feld.textContent!==text,'Ausführliche Wegbeschreibung')
 if(op==='tunnel'){
  Object.assign(s.p,{x:74,y:0,z:74.4,yaw:Math.PI,pitch:-.23})
  bild()
  test(!$('prompt').hidden&&/^Gesperrt · Nachtverlad/.test($('prompt').textContent),'Endstation vor Freigabe')
  step(s,{use:true},1/120,()=>{})
  test(s.mode==='play'&&!s.flags.sendTube,'Kein Überspringen')
 }
}
"""

class Site(Handler):
    def do_GET(self):
        if self.path != '/fehldruck/main.js':
            return super().do_GET()
        data = ((GAME / 'main.js').read_text('utf8').split('async function boot()')[0] + PROBE).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/',timeout=120000)
    assert not errors,errors
    for touch,w,h in [(False,1280,720),(True,844,390),(True,390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        for op in [None,'tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa','swiss02']:
            page.evaluate('([op,touch])=>pruefe(op,touch)',[op,touch])
        print(w,h,'· 13 Aufträge, Weghinweise, Randpfeile und Rohrpostsperre bestanden.')
    assert not errors,errors
    browser.close()
