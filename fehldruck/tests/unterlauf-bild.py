"""Vordergrundmodelle mit der echten Werkstatt und 120-Hz-Spielschritten.
Fixtures stellen den Träger und den Vorrat. Die Animationen laufen über step,
updateWeapons, weaponView, arms.render und die normalen Übergabemarken.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

PROBE = r"""
window.werkprobe=async()=>{
 const {makeGun,createWeapons,current,commitConfig}=await import('./weapons.js')
 const {setConfig,config,capacity,validConfig}=await import('./ausruestung.js')
 const {ausgabe,neuesModul}=await import('./unterlauf.js')
 const {unterlaufPunkt}=await import('./arms-punkte.js')
 const gun=()=>current(s.w)
 window.modellRuhe=true
 window.traeger=(id,opts={})=>{
   if(s.mode==='montage')montage.command('back',true)
   const w=s.w=createWeapons(),g=makeGun(id)
   s.t=8;s.pose=null;s.held=null;s.mode='play';s.hit=-4
   s.p.yaw=s.p.pitch=0;s.p.hp=100;s.p.armor=30
   w.underStock=ausgabe(true)
   w.slot=1;w.slots[1]=g
   Object.assign(g,opts);setConfig(g,config(g))
   if(g.akimbo){g.leftLoaded=true;g.left=g.mag}
   if(['werfer','automatik','repetier'].includes(g.support))g.under={...neuesModul(),...opts.under}
   fx.reset();render(0);return g
 }
 window.modellStatus=()=>{
   const w=s.w,g=gun(),b=arms.scene.getObjectByName(g.id+'-R')
   const sichtbar=o=>{while(o){if(!o.visible)return false;o=o.parent}return true}
   const visible=[],teile=[]
   b.traverse(o=>{
     if(!sichtbar(o))return
     if(o.name)visible.push(o.name)
     if(o.userData.magazine)teile.push(o.userData.magazine)
     if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Transform '+o.name)
   })
   if(g.under&&s.mode==='play'&&!w.install){
     const teil=b.getObjectByName('Unterlauf · '+g.support)
     const punkte=unterlaufPunkt(g),licht=b.getObjectByName('Mündungslicht')
     const lippe=teil.getObjectByName('Unterlaufmündung')
     if(!sichtbar(teil)||visible.filter(x=>x.startsWith('Unterlauf · ')).length!==1)throw Error('Modul '+g.support)
     if(licht.visible&&w.pulses.at(-1)?.under){
       const a=b.worldToLocal(lippe.getWorldPosition(new THREE.Vector3()))
       if(Math.abs(a.z-licht.position.z-4)>.001||Math.abs(a.y-licht.position.y)>.001||punkte.down<=0)throw Error('Falscher Austritt')
     }
   }
   const r=w.reload
   return {t:s.t,mode:s.mode,id:g.id,mag:g.mag,left:g.left,ready:w.ready,serial:w.serial,phase:r?(s.t-r.start)/r.duration:null,
      dauer:r?.duration,active:g.under?.active,rounds:g.under?.rounds,teile,visible}
 }
 window.takte=(n,i={})=>{
   for(let j=0;j<n;j++){
     step(s,j?{aim:i.aim,fire:i.fire,sprint:i.sprint}:i,1/120,emit)
     if((j+1)%4===0)fx.update(s,1/30,options)
   }
   render(0)
   return modellStatus()
 }
 window.umruesten=(support,magazine='drum')=>commitConfig(s.w,{...config(gun()),support,magazine},s.t,emit)
 window.kombinationen=()=>{
   let n=0
   renderer.setScissorTest(true);renderer.setScissor(0,0,3,3)
   try{
    for(const id of ['sg550','carbine','akm']){
     traeger(id)
     const g=gun()
     for(const support of ['werfer','repetier','automatik']){
      for(const magazine of ['standard','long','drum'])for(const optic of ['iron','holo','prism'])
       for(const laser of ['none','on'])for(const silencer of [false,true]){
        Object.assign(g,{magazine,optic,laser,silencer,muzzle:silencer?'suppressor':'standard',support,under:{...neuesModul(),active:true}})
        if(!validConfig(g,null,config(g)))throw Error('Gesperrte Kombination '+JSON.stringify(config(g)))
        s.w.aim=optic==='iron'?0:1
        arms.render(renderer,s,0,options)
        const v=modellStatus()
        if(v.teile.length!==1||v.teile[0]!==magazine||v.visible.includes('Schalldämpfer')!==silencer||
         v.visible.includes('Laser')!==(laser==='on')||g.mag>capacity(g)||arms.scene.getObjectByName('Okular').visible)
          throw Error('Unpassendes Modell '+JSON.stringify(v))
        n++
       }
     }
    }
   }finally{renderer.setScissorTest(false)}
   return n
 }
 window.messen=async()=>{
   const werte=[]
   for(let j=0;j<57;j++){
    const now=await new Promise(requestAnimationFrame)
    if(j>=9)werte.push(now)
    step(s,{},1/120,emit);step(s,{},1/120,emit);render(1/60)
   }
   const delta=werte.slice(1).map((t,i)=>t-werte[i]).sort((a,b)=>a-b)
   return {median:+delta[23].toFixed(1),p95:+delta[44].toFixed(1),
    aufrufe:renderer.info.render.calls,geometrien:renderer.info.memory.geometries,texturen:renderer.info.memory.textures}
 }
 window.koffer=()=>{if(!montage.open())throw Error('Werkstatt gesperrt')}
 window.zeichnen=()=>{render(0);return modellStatus()}
 return true
}
"""

class Site(Handler):
 def do_GET(self):
  if self.path!='/fehldruck/main.js':
   return super().do_GET()
  code=(GAME/'main.js').read_text('utf8')
  assert code.count('resize();menu()')==1
  code=code.replace('resize();menu()',PROBE+'\nresize();menu()').replace('function animate(now){','function animate(now){if(window.modellRuhe)return')
  daten=code.encode('utf8')
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(daten)))
  self.end_headers()
  self.wfile.write(daten)

def check(browser,url,shots,quick=False,touch=False):
 p=browser.new_page(viewport={'width':844,'height':390} if touch else {'width':1366,'height':768},
                    is_mobile=touch,has_touch=touch)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:960],flush=True)))
 p.on('console',lambda m:print(m.text[:800],flush=True) if m.type=='error' else None)
 p.goto(url)
 p.wait_for_selector('#swissman:visible, #fail:visible',timeout=60000)
 assert not errors and p.is_hidden('#fail'),errors
 choose=p.tap if touch else p.click
 choose('#practice')
 p.wait_for_selector('#goal:visible')
 if touch:p.tap('#pause')
 else:p.keyboard.press('Escape')
 choose('#rangeMode')
 p.wait_for_selector('#goal:visible')
 p.evaluate('werkprobe()')
 if shots:shots.mkdir(exist_ok=True,parents=True)
 def bild(name):
  if shots and name:
   p.screenshot(path=shots/(name+'.jpg'),quality=92)
  assert not errors,errors
 def start(id,**opts):
  return p.evaluate('o=>traeger(...o)',[id,opts])
 def takt(n,name=None,**keys):
  v=p.evaluate('o=>takte(...o)',[n,keys])
  bild(name)
  return v
 def koffer(name):
  p.evaluate('koffer()')
  p.wait_for_timeout(300)
  v=p.evaluate('zeichnen()')
  bild(name)
  return v
 def laden(prefix,folge):
  r=takt(1,reload=True)
  assert r['dauer']>0,r
  t=0
  for u,wort in folge:
   ziel=round(r['dauer']*u*120)
   r=takt(ziel-t,prefix+'-'+wort if prefix else None)
   t=ziel
  return takt(10)
 if touch:
  for id in ['sg550','mp5']:
   for art in ['long','drum']:
    start(id,magazine=art,optic='holo',laser='on',muzzle='suppressor',akimbo=id=='mp5',
          support='werfer' if id=='sg550' else 'none')
    if id=='sg550':
     takt(1,under=True)
     takt(46)
    messung=p.evaluate('messen()')
    bild('touch-'+id+'-'+art)
    print('Touch 844x390, 47 Abstände in ms und Zähler der Vordergrundszene',id,art,messung,flush=True)
    if id=='sg550':
     v=laden('touch-'+id+'-'+art,[(.54,'holen'),(.7,'uebergabe'),(1,'bereit')])
     assert v['rounds']==['normal'] and v['active']
    koffer('touch-'+id+'-'+art+'-werkstatt')
  p.close()
  return
 for id in (['sg550'] if quick else ['sg550','akm','carbine']):
  for k in ['werfer','repetier','automatik']:
   name=id+'-'+k
   typ='fire' if k=='werfer' else 'explosive'
   start(id,magazine='drum',optic='holo',laser='on',muzzle='suppressor',support=k,under={'selected':typ})
   v=takt(1,under=True)
   assert not v['active']
   takt(17,name+'-umschalten')
   assert takt(20)['active']
   folge=[(.19,'oeffnen'),(.52,'holen'),(.66,'zufuehren'),(.73,'uebergabe'),(1,'bereit')]
   if k=='werfer':folge[3]=(.70,'uebergabe')
   if k=='repetier':folge=[(.11,'oeffnen'),(.20,'holen'),(.269,'zufuehren'),(.34,'uebergabe'),(1,'bereit')]
   if k=='automatik':folge=[(.30,'oeffnen'),(.55,'holen'),(.60,'zufuehren'),(.72,'uebergabe'),(1,'bereit')]
   anschlag=laden(name,folge)
   assert len(anschlag['rounds'])=={'werfer':1,'repetier':3,'automatik':4}[k],anschlag
   assert anschlag['teile']==['drum'] and anschlag['rounds'][0]==typ,anschlag
   takt(45,name+'-zielen',aim=True)
   schuss=takt(1,name+'-schuss',aim=True,fire=True,pressed=True)
   assert schuss['serial']==1 and 'Mündungslicht' in schuss['visible'],schuss
   takt(29 if k=='repetier' else 9,name+'-auswurf')
   takt(103)
   if k=='werfer':laden(name,[(.30,'huelse'),(.58,'nachschub'),(.88,'schliessen'),(1,'wieder-bereit')])
   assert takt(1)['active']
   v=koffer(name+'-werkstatt')
   assert 'Schalldämpfer' in v['visible'] and v['teile']==['drum'],v
   print(name,'Laden, Fokus der Mündung und Werkstatt geprüft',flush=True)
 if not quick:
  kombinationen=p.evaluate('kombinationen()')
  assert kombinationen==324,kombinationen
  print(kombinationen,'Varianten mit 1 Magazin, 1 Modul und freiem Blick geprüft.',flush=True)
  for id in ['pistol','compact','eagle','mp','mp5','uzi','carbine','sg550','akm']:
   paar=id in ['mp','mp5','uzi']
   start(id,magazine='drum',akimbo=paar,muzzle='suppressor',support='werfer' if id in ['carbine','sg550','akm'] else 'none',mag=0,reserve=120)
   folge=[(.26,'ab'),(.56,'ein'),(.68,'sitz'),(1,'geladen')]
   if paar:folge=[(.14,'ab'),(.28,'ein'),(.36,'sitz'),(.78,'zweite'),(1,'geladen')]
   v=laden('drum-'+id,folge)
   assert v['teile']==['drum'] and v['mag']>0 and (not paar or v['left']>0),v
   koffer('drum-'+id+'-werkstatt')
  for id in ['eagle','revolver','m82','pump','rotation','fern']:
   start(id,muzzle='suppressor',akimbo=id in ['eagle','revolver'])
   takt(24,'leise-'+id)
   if id in ['eagle','revolver']:
    start(id,muzzle='suppressor',laser='on',optic='iron')
    takt(52,'leise-'+id+'-offen',aim=True)
    takt(36)
    start(id,muzzle='suppressor',akimbo=True)
   v=koffer('leise-'+id+'-werkstatt')
   assert 'Schalldämpfer' in v['visible'],v
  for support in ['vertical','angled','schraeg','kurz']:
   start('sg550',support=support,laser='on',muzzle='suppressor',magazine='drum')
   takt(24,'griff-'+support)
   koffer('griff-'+support+'-werkstatt')
  for k in ['werfer','automatik','repetier']:
   start('carbine',support='vertical')
   assert p.evaluate('k=>umruesten(k)',k)
   takt(51,'einbau-'+k+'-trommel')
   takt(62,'einbau-'+k)
   v=takt(200)
   assert 'Unterlauf · '+k in v['visible'] and v['teile']==['drum'],v
  print('Neun Trommeln, sechs Dämpfer, vier Griffe und drei Installationen geprüft.',flush=True)
 assert not errors,errors
 p.close()

if __name__=='__main__':
 cli=ArgumentParser(description=__doc__)
 cli.add_argument('--shots',type=Path)
 cli.add_argument('--quick',action='store_true')
 cli.add_argument('--touch',action='store_true',help='Vergleich der Bildzeiten für Langmagazin und Trommel in emuliertem Querformat')
 args=cli.parse_args()
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
  try:check(browser,f'http://127.0.0.1:{server.server_port}/fehldruck/',args.shots,args.quick,args.touch)
  finally:browser.close();server.shutdown()
