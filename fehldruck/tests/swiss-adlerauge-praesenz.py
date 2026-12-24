"""Rechte Talseite, Modellpool und Niederlagemenü mit dem echten WebGL-Spiel.
Nur die Ausgangspose und die zeitliche Verdichtung des Talverlaufs sind isoliert.
"""
import argparse
import json
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

PROBE = """
 let fest=false
 window.einsatz=async name=>{
  const {talSchritt,talAbfangen}=await import('./swiss-adlerauge-tal.js')
  const {fuhrparkSperre}=await import('./swiss-fuhrpark.js')
  const {adlerBediener}=await import('./swiss-adlerauge-karte.js')
  const {uebernehmen,drohnenBlick,schwenken,drohnenSchritt}=await import('./swiss-adlerauge-drohnen.js')
  const {select}=await import('./weapons.js')
  const {face,angle,dist}=await import('./space.js')
  fest=true
  const anfang=newGame(false,'swiss13')
  anfang.difficulty='hard'
  begin(anfang)
  previous=null
  const a=s.sw.adlerauge,q=a.zug,d=a.drohnen
  const ost=s.sw.konvoi.find(v=>v.id==='swiss13/heliAngriff')
  const nord=s.sw.konvoi.find(v=>v.id==='swiss13/R2')
  if(name!=='Start'&&name!=='Neustart'){
   s.sw.phase=s.stage=s.sw.reached=s.checkpoint=3
   for(const e of s.enemies.slice(0,10))e.escaped=true
   Object.assign(s.p,{x:12.5,y:36,z:-1.98,eye:1.65,yaw:0,pitch:0})
  }
  const kamera=name.startsWith('West')||name.startsWith('Ost')
  const anflug=name.includes('Anflug')||name.includes('Abzug')||name.includes('Entfernt')
  const ziel=name.startsWith('West')||name.endsWith('Nord')?nord:ost
  const tal=()=>{
   s.t+=.05
   talSchritt(s,.05,()=>{})
   s.stage=s.sw.phase=s.sw.reached
   if(s.t>310)throw Error('Kein Freigabepunkt '+name)
  }
  if(anflug){
   for(const e of s.enemies)e.disarmed=true
   while(ziel.strecke<53)tal()
   if(name.includes('Abzug')||name.includes('Entfernt')){
    talAbfangen(s,ziel.id,()=>{})
    for(let j=0;j<30;j++)tal()
    if(name.includes('Entfernt'))while(!ziel.escaped)tal()
   }
  }
  if(name==='Perron'||name==='Verlust'||name==='Niederlage'){
   while(s.mode==='play'&&(name==='Perron'?!q.angriff:name==='Verlust'?!q.personen.some(p=>p.status==='tot'):true))tal()
   Object.assign(s.p,{x:-14,y:36,z:-1.45})
   const p={x:-62,y:10,z:-74}
   s.p.yaw=face(s.p,p);s.p.pitch=Math.atan2(p.y-37.65,dist(s.p,p))
   if(name==='Niederlage'){fest=false;last=performance.now();return {mode:s.mode}}
  }
  if(name.startsWith('Visier')){
   select(s.w,'m82',s.t)
   Object.assign(s.w,{draw:0,mode:null,outgoing:null,aim:1,near:0,sprint:0})
   s.p.yaw=face(s.p,ziel)
   s.p.pitch=Math.atan2(ziel.y+1.65-37.65,dist(s.p,ziel))
  }
  if(kamera){
   Object.assign(s.p,adlerBediener,{yaw:0,pitch:-.08})
   d.wahl=name.startsWith('West')?0:1
   if(!uebernehmen(s))throw Error('Pult fehlt')
   for(let j=0;j<60;j++){
    const b=drohnenBlick(s)
    const i={dx:angle(face(b,ziel)-b.yaw)/.79,dy:(Math.atan2(ziel.y+1.45-b.y,dist(b,ziel))-b.pitch)/.79}
    schwenken(s,i);s.t+=1/120;drohnenSchritt(s,i,1/120,()=>{})
   }
  }
  for(let j=0;j<3;j++)render(1/60)
  const modelle=[],rotoren=[]
  scene.traverseVisible(o=>{
   if(o.name.startsWith('Fahrzeug · swiss13/'))modelle.push(o.name.split('/').at(-1))
   if(o.name.startsWith('Hauptrotor · swiss13/'))rotoren.push(o.name.split('/').at(-1))
  })
  const koerper=[...new Set(fuhrparkSperre(s,false).filter(b=>b.fahrzeug?.startsWith('swiss13/')).map(b=>b.fahrzeug.split('/').at(-1)))]
  return {modelle:modelle.sort(),rotoren:rotoren.sort(),koerper:koerper.sort(),phase:s.stage,zeit:q.zeit,aktiv:d.aktiv?.ziel}
 }
 window.lage=()=>[s.mode,s.stage,s.sw?.adlerauge?.zug.personen?.filter(p=>p.status!=='tot').length]
"""

class Web(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def pruefen(p, url, args):
    src = (args.spiel/'main.js').read_text('utf8')
    assert src.count('resize();menu()') == 1 and src.count('const elapsedMs') == 1
    src = src.replace('resize();menu()', PROBE + '\nresize();menu()')
    src = src.replace('const elapsedMs', 'if(fest)return\n  const elapsedMs')
    p.route('**/fehldruck/main.js',lambda r:r.fulfill(content_type='text/javascript; charset=utf-8', body=src.encode()))
    p.add_init_script("localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','12')")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url,wait_until='domcontentloaded',timeout=100000)
    assert not errors,errors
    p.wait_for_selector('#swissman:visible,#fail:visible',timeout=120000)
    assert not errors and not p.locator('#fail').is_visible(),errors
    if not args.alt:
        # Nur die Kapitelfreigabe stammt aus dem isolierten Browserprofil.
        # Start, Waffenwahl und die erste Spielansicht kommen direkt aus dem Menü.
        p.screenshot(path=args.ziel/'Hauptmenue.jpg',quality=92)
        p.locator('#menu #swissman').click()
        kapitel=p.locator('#alpenrot .swListe button')
        assert kapitel.count()==13 and kapitel.nth(7).is_enabled()
        assert kapitel.nth(7).inner_text().lower()=='08 adlerauge'
        kapitel.nth(7).scroll_into_view_if_needed()
        p.screenshot(path=args.ziel/'Kapitel.jpg',quality=92)
        kapitel.nth(7).click()
        start=p.locator('#ausgabeplan button.red')
        start.wait_for(state='visible')
        assert start.is_enabled()
        p.screenshot(path=args.ziel/'Waffenwahl.jpg',quality=92)
        start.click()
        p.wait_for_selector('#game:visible',timeout=60000)
        p.wait_for_function("lage()[0]==='play' && lage()[1]===1 && lage()[2]===8")
        p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
        p.screenshot(path=args.ziel/'Einstieg.jpg',quality=92)
        print('Hauptmenü bis Adlerauge',p.evaluate('lage()'),flush=True)
        assert not errors,errors
    result={}
    reihe=['Start','Visier','VisierNord','West','Ost']
    if not args.alt:
        reihe += ['Perron','Verlust','Visier-Anflug','West-Anflug','West-Abzug','West-Entfernt','Ost-Anflug','Ost-Abzug','Ost-Entfernt','Neustart']
    for name in reihe:
        daten=p.evaluate('name=>einsatz(name)',name)
        p.screenshot(path=args.ziel/(name+'.jpg'),quality=92)
        result[name]=daten
        print(name,daten,flush=True)
        assert not errors,errors
        if args.alt:
            assert len(daten['rotoren'])==2
        else:
            assert daten['modelle']==daten['koerper']
            assert len(set(daten['modelle']))==len(daten['modelle'])
            if name in ['Start','Visier','VisierNord','West','Ost','Neustart']:
                assert not daten['rotoren'] and not daten['modelle']
            if '-' in name:
                heli='R2' if name.startswith('West') else 'heliAngriff'
                assert (heli in daten['rotoren'])==('Entfernt' not in name)
    if not args.alt:
        assert p.evaluate('einsatz("Niederlage")')['mode']=='dead'
        box=p.locator('#alpenrot')
        box.wait_for(state='visible',timeout=30000)
        assert 'Alle Zivilisten sind tot' in box.text_content(),box.text_content()
        assert box.get_by_text('Kapitel neu starten', exact=True).is_visible()
        p.screenshot(path=args.ziel/'Niederlage.jpg',quality=92)
        box.get_by_text('Letzter sicherer Kontrollpunkt', exact=True).click()
        p.wait_for_function("lage()[0]==='play' && lage()[2]===8")
        print('Niederlage und Rückkehr',p.evaluate('lage()'),flush=True)
        assert not errors,errors
    (args.ziel/'zustand.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('ziel',type=Path)
    parser.add_argument('--spiel',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--alt',action='store_true')
    args=parser.parse_args()
    args.spiel=args.spiel.resolve()
    args.ziel.mkdir(parents=True,exist_ok=True)
    ThreadingHTTPServer.request_queue_size=256
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Web,directory=args.spiel.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio'])
        try:
            pruefen(b.new_page(viewport=dict(width=1280,height=720)),f'http://127.0.0.1:{web.server_port}/fehldruck/',args)
        finally:
            b.close()
            web.shutdown()
