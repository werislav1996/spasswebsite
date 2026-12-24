"""Eingabebänder in der Egoansicht ausführen. Die alternative Vorgeschichte
schaltet nur Laras Kontakt am Anfang frei. Im Lauf gelten alle Kollisionen.
python -B tests/seehotel.py --gpu --bilder <Ordner>
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

parser=argparse.ArgumentParser()
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--bilder',type=Path)
parser.add_argument('--mobil',action='store_true')
parser.add_argument('--zimmer',action='store_true',help='Dritter Weg durch 107 und über den Seebalkon')
args=parser.parse_args()
if args.bilder:args.bilder.mkdir(parents=True,exist_ok=True)
PROBE="""
window.seehotel=({frames,west})=>{
 const q=newGame(false,'hotel')
 q.flags.laraWeg=west
 begin(q,false)
 controls.unlock()
 options.mobile=options.low=!!window.quer
 scale=window.quer?.65:1
 resize()
 const treppen=new Set(),stand=new Set()
 let takt=0
 window.laufen=async bis=>{
  while(takt<bis){
   previous=eyes(s.p)
   step(s,frames[takt++],dt,emit)
   if(s.mode==='dead')throw Error('Tod bei '+takt)
   if(s.p.y>5.5&&s.p.y<9.5)treppen.add(s.p.x<20?'West':'Ost')
   if(s.mode==='play')stand.add(s.stage)
  }
  lag=dt
  render(.033)
  await strip.ready
  return [s.mode,s.stage,s.p.hp,[...treppen],[...stand],s.p.x,s.p.y,s.p.z]
 }
}
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        data=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',PROBE+'\n resize();menu()').encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

with TemporaryDirectory() as folder,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for name in (['Zimmer'] if args.zimmer else ['Ost','West']):
        west=name=='West'
        band=Path(folder)/(name+'.json')
        run(['node',str(GAME/'tests/zweite-schicht.mjs'),'hotel','--out',str(band),'--sicht']+(['--alternative'] if west else ['--anbau'] if args.zimmer else []),check=True)
        tape=json.loads(band.read_text(encoding='utf8'))
        errors=[]
        page=browser.new_page(viewport=dict(width=844,height=390) if args.mobil else dict(width=1366,height=768),is_mobile=args.mobil,has_touch=args.mobil)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:'+str(server.server_port)+'/fehldruck/')
        page.wait_for_selector('#swissman:visible',timeout=90000)
        page.evaluate('([mobil,west,band])=>{window.quer=mobil;seehotel({west,frames:JSON.parse(band).frames})}',[args.mobil,west,band.read_text(encoding='utf8')])
        lauf=len(tape['frames'])
        for tick in sorted(set([1,lauf]+tape['blicke']+[n for n,_ in tape['cuts']]+list(range(120,lauf,120)))):
            status=page.evaluate('tick=>laufen(tick)',tick)
            assert not errors,errors
            if args.bilder and (tick in tape['blicke'] or tick%360==0 or tick==1 or tick==lauf or tick in [n for n,_ in tape['cuts']]):
                page.screenshot(path=str(args.bilder/f'{name}-{tick:05}.jpg'),quality=84)
        print(name, lauf, status,flush=True)
        treppe='West' if args.zimmer else name
        assert status[0]=='finale' and status[3:5]==[[treppe],[1,2,3,4]],status
        if args.zimmer:print('Blick auf Kamera und Bett',tape['blicke'],flush=True)
        page.close()
    browser.close()
    server.shutdown()
