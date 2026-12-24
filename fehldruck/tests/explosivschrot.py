"""Vergleich derselben Stahlfront in Chrome. Nur Aufbau und Messung sind
instrumentiert. Schuss, Abzug und Zeitablauf benutzen die laufende Szene.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

EINHANG = r"""
let messung
window.wand = ({ladung,folge,mobil}) => {
  const id=folge?'rotation':'pump',gun=messWaffe(id)
  for(const k of Object.keys(s))delete s[k]
  Object.assign(s,newGame(true));s.t=s.uiTime=10;s.w.slot=1;s.w.slots[1]=gun
  Object.assign(s.p,{x:10,z:55.135,yaw:0,pitch:0})
  s.w.aim=0;gun.selected=ladung
  messPatronen(gun,Array(folge?12:1).fill(ladung))
  messung={folge,schuss:0,bilder:[],korn:0,max:0,det:0,phasen:[],pause:false}
  previous=null;lag=0;last=performance.now();controls.flush();fx.reset();hud.reset();selectMap()
  options.low=mobil;options.flash=mobil;options.motion=mobil;options.mobile=mobil
  render(0)
}
window.wandbild=()=>({...messung,aktiv:fx.statistics(),t:s.t,mode:s.mode,ton:audio.stats().active})
function messen(e){
 if(!messung)return
 if(e.type==='shot'){
   messung.schuss++
   messung.phasen.push([e.id,e.pellets,e.load,s.t])
   if(!messung.folge)messung.stopp=s.t+.042
 }
 if(e.type==='boom'&&e.index!=null)messung.korn++
}
function messbild(now){
 if(!messung)return
 if(messung.schuss)messung.bilder.push(now)
 const f=fx.statistics()
 messung.max=Math.max(messung.max,f.particles)
 messung.det=Math.max(messung.det,f.detonations)
 if(s.t>=messung.stopp)messung.pause=true
}
"""
class Wand(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf8')
        src="import {makeGun as messWaffe} from './weapons.js'\nimport {setRounds as messPatronen} from './munition.js'\n"+src
        for a,b in [
            (' function emit(e){', EINHANG+'\n function emit(e){\n  messen(e)'),
            ('  requestAnimationFrame(animate)\n', '  requestAnimationFrame(animate)\n  if(messung?.pause)return\n'),
            ('audio.update(s,delta);render(Math.max(0,s.t-worldBefore))', 'audio.update(s,delta);render(Math.max(0,s.t-worldBefore));messbild(now)')]:
            assert a in src,a
            src=src.replace(a,b,1)
        data=src.encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers();self.wfile.write(data)

def probe(browser,url,dest,mobil):
    w,h=(844,390) if mobil else (1366,768)
    p=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobil,has_touch=mobil)
    fehler=[]
    p.on('pageerror',lambda e:(fehler.append(str(e)),print(e.stack[:480],flush=True)))
    p.on('response',lambda r:fehler.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.set_default_timeout(22000)
    p.goto(url)
    p.wait_for_selector('#swissman:visible',timeout=60000)
    (p.tap if mobil else p.click)('#practice')
    p.wait_for_selector('#goal:visible')
    def init(k,folge=False):
        p.evaluate('q=>wand(q)',dict(ladung=k,folge=folge,mobil=mobil))
    def read():
        return p.evaluate('wandbild()')
    def taste(which):
        if not mobil:
            if which=='start':
                p.mouse.move(w//2,h//2)
                p.mouse.down()
            else:p.mouse.up()
        else:
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if which=='start' else 'touchEnd',
                touchPoints=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=7)] if which=='start' else []))
    if mobil:
        cdp=p.context.new_cdp_session(p)
        p.wait_for_selector('[data-key=fire]:visible')
        box=p.locator('[data-key=fire]').bounding_box()
    for k,n in [('slug',0),('explosive',10)]:
        init(k)
        taste('start')
        try:
            p.wait_for_function('()=>wandbild().pause',timeout=8500)
        except Exception:
            print('Eingabeprobe',read(),flush=True);raise
        finally:taste('end')
        d=read()
        assert d['korn']==n and d['schuss']==1 and d['det']==n,(w,k,d)
        assert not fehler,fehler
        if dest:
            p.screenshot(path=dest/f'{k}-{w}.png')
        print(w,k,d['phasen'],d['korn'],'Detonationen, gleichzeitig sichtbar',d['det'],flush=True)
    if mobil:
        init('explosive',True)
        taste('start')
        try:
            p.wait_for_function('()=>wandbild().schuss===12')
        finally:taste('end')
        d=read()
        bilder=d['bilder']
        gaps=sorted(b-a for a,b in zip(bilder,bilder[1:]))
        assert len(gaps)>=12 and d['korn']==108 and d['max']<=d['aktiv']['maxParticles'],d
        p.wait_for_function('()=>wandbild().t>15.5&&wandbild().aktiv.detonations===0')
        final=read()['aktiv']
        assert final['particles']==0,final
        print(w,len(gaps),'Bildintervalle, Median/P95',round(gaps[len(gaps)//2],2),round(gaps[int(.95*(len(gaps)-1))],2),
              'ms. 12 Patronen,',d['korn'],'Detonationen. Spitze Partikel',d['max'],'gleichzeitige Detonationen',d['det'],'danach',final,flush=True)
    assert not fehler,fehler
    p.close()
if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--shots',type=Path)
    a=ap.parse_args()
    if a.shots:a.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Wand,directory=GAME.parent)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        try:
            for mobil in (False,True):probe(b,f'http://127.0.0.1:{server.server_port}/fehldruck/',a.shots,mobil)
        finally:b.close();server.shutdown()
