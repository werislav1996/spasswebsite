"""Sichtprüfung mit der echten Spielkamera und dem unveränderten 120-Hz-Schritt.
Die messbare Ausgangssituation stammt wahlweise aus einem vor V6 gesicherten Orbit.
"""
from pathlib import Path
from argparse import ArgumentParser
import importlib
import json
from playwright.sync_api import sync_playwright

film = importlib.import_module('swiss-luftfilm')
p = ArgumentParser()
p.add_argument('ordner',type=Path)
p.add_argument('--altspiel',type=Path)
p.add_argument('--altstand',type=Path)
args = p.parse_args()
basis = film.GAME
bruecke = film.BRIDGE + """
 const {injure:verwunden}=await import('./combat.js')
 const {face:richtungZum,dist:horizont}=await import('./space.js')
 const {bodencrew}=await import('./swiss-flugplatz.js')
 window.irTest=(aktion)=>{
  const v=fahrzeug(s),e=s.enemies[86]
  if(aktion==='tod')verwunden(s,e,450,{x:e.x,y:e.y+1.3,z:e.z},'m82',emit,{owner:'player',direct:true,hard:true,source:v.optik})
  if(typeof aktion==='number')for(let j=0;j<aktion;j++)step(s,{},dt,emit)
  if(aktion==='laden'){
   const wieder=standLesen(JSON.stringify(s))
   if(!wieder)throw Error('Wiederaufnahme des Sichttests fehlgeschlagen')
   begin(wieder)
  }
  const sitz=fahrzeug(s),trupp=aktion==='crew'
  const q=trupp?bodencrew(s.sw.flugplatz,1):s.enemies[86]
  const ziel={x:q.x,y:q.y+(trupp?1.23:.97),z:q.z}
  s.p.yaw=richtungZum(sitz.optik,ziel)
  s.p.pitch=Math.atan2(ziel.y-sitz.optik.y,horizont(sitz.optik,ziel))
  sitz.bildwinkel=aktion==='weit'?53:5
  sitz.stufe=aktion==='weit'?0:2;sitz.zoom=!!sitz.stufe
  render(0)
  return {hp:q.hp,dead:q.dead,t:s.t,zoom:sitz.bildwinkel,draw:renderer.info.render.calls}
 }
 window.kontrolle=()=>({schutz:fahrzeug(s)?.flugschutz,mode:s.mode,fehler:gl.getError()})
"""
film.BRIDGE = bruecke
def lauf(pw,ordner,vorher,touch):
    film.GAME = film.browser.GAME = args.altspiel if vorher else basis
    server = film.server()
    chrome = pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
    w,h = (844,390) if touch else (1280,720)
    pg = chrome.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1)
    fehler = []
    pg.on('pageerror',lambda ex:fehler.append(str(ex)))
    pg.on('console',lambda msg:fehler.append(msg.text[:300]) if msg.type=='error' else None)
    url = 'http://127.0.0.1:%d/fehldruck/'%server.server_port
    daten={}
    def foto(name,wert):
        daten[name]=wert
        pg.screenshot(path=ordner/(name+'.jpg'),type='jpeg',quality=94)
        assert not fehler,fehler[:4]
    try:
        film.laden(pg,url,args.altstand if vorher or args.altstand else args.ordner/'lock-10')
        if not touch:
            for name,aktion in [('lebend','nah'),('tod','tod'),('kurz',36),('kalt',146),('weit','weit'),('laden','laden')]:
                wert=pg.evaluate('x=>irTest(x)',aktion)
                assert (wert['hp']>0)==(name=='lebend')
                foto(name,wert)
        if not vorher:
            for name in ['fuss-umweg','lock-6','anflug-6','lock-9','anflug-9','lock-10','anflug-10']:
                raw=(args.ordner/(name+'-start.json')).read_text(encoding='utf8')
                pg.evaluate('r=>spurStart(r)',raw)
                if name=='fuss-umweg':
                    foto('crew',pg.evaluate("irTest('crew')"))
                    continue
                info=pg.evaluate('kontrolle()')
                assert info['fehler']==0 and info['mode']=='play'
                if name.startswith('anflug'):
                    info['render']=pg.evaluate('bildprobe()')
                foto(name,info)
                if name.startswith('anflug'):
                    if touch:
                        pg.locator('#abwehr').tap(timeout=2500)
                    else:
                        pg.keyboard.press('g')
                    pg.evaluate('eingabetest(3)')
                    nach=pg.evaluate('kontrolle()')
                    assert not nach['schutz']['flug'] and nach['schutz']['vorrat']==info['schutz']['vorrat']-1
                    foto('abgewehrt-'+name,nach)
        print(ordner.name,list(daten),flush=True)
    finally:
        (ordner/'daten.json').write_text(json.dumps({'werte':daten,'fehler':fehler},ensure_ascii=False),encoding='utf8')
        chrome.close()
        server.shutdown()
with sync_playwright() as pw:
    for name,alt,touch in [('vorher',True,False),('desktop',False,False),('touch',False,True)]:
        if alt and not (args.altspiel and args.altstand):
            continue
        ordner = args.ordner/name
        ordner.mkdir(exist_ok=True,parents=True)
        lauf(pw,ordner,alt,touch)
