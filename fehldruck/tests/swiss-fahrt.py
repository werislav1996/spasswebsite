"""Standproben an den realen Sitzpositionen, keine Kampagnen-Zeitmessung.
Ab der Einrichtungsposition laufen Sitzwechsel und Fahrzeug über die Spieleingaben.
Die Fahrzeugmodelle stammen aus der Spielszene. Die KI bleibt in diesen
isolierten Geometrieprüfungen stehen, damit jede Kameraposition vergleichbar ist.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import Handler,GAME

seite="""<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'><link rel='icon' href='data:,'>
<style>body{margin:0;background:black}canvas,#game{position:absolute;inset:0;width:100%;height:100%}</style>
</head><body><canvas id='view'></canvas><div id='game'><div id='ammo'></div><div id='touch'></div></div>
<script src='../assets/cast/three.min.js'></script></body></html>"""
probe="""async () => {
 const {buildSwiss}=await import('./swiss-welt.js'),{karte}=await import('./swiss-karte.js')
 const {fuhrpark,eigeneFahrt,achse,fahrzeugMasse}=await import('./swiss-fuhrpark.js')
 const {fahrtBlick,einsteigen,fahren,fahrtZiel,pruefeFahrt}=await import('./swiss-fahrt.js')
 const {newGame}=await import('./mission.js'),{face,angle,clamp,stand}=await import('./space.js')
 const {abfahrt,konvoiSchritt}=await import('./swiss-konvoi.js')
 const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({canvas:document.getElementById('view'),preserveDrawingBuffer:true})
 const camera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,196)
 renderer.setSize(innerWidth,innerHeight)
 let s,map,welt,wagen,v,besatzung,steg
 const figurenTeile=new Set()
 function kontrolle(){
  if(!pruefeFahrt(s,map))throw Error('Sitzdaten ungültig '+JSON.stringify(s.sw.ride))
 }
 function tick(i={}){
  s.t+=1/120;s.moveTime=s.t
  s.p.yaw=angle(s.p.yaw+(i.dx||0));s.p.pitch=clamp(s.p.pitch+(i.dy||0),-1.47,1.47)
  if(i.use&&fahrtZiel(s,map))einsteigen(s,map)
  fahren(s,map,i,1/120,1/120,()=>{})
 }
 window.render=()=>{
  const a=fahrtBlick(s,map)||{...s.p,y:s.p.y+s.p.eye,fov:69,far:1200}
  camera.position.set(a.x,a.y,a.z);camera.rotation.set(a.pitch,-a.yaw,a.roll||0,'YXZ')
  camera.fov=steg?53:a.fov;camera.far=a.far
  welt.update(s,1/60,{});wagen.update(s,1/60,{mobile:innerHeight<500})
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  besatzung?.update(s,1/60,{camera,viewHeight:innerHeight})
  // Der Darstellerpool hält beim Wechsel der Detailstufe auch die
  // abgehängte Nah- oder Ferngeometrie für die nächste Verwendung bereit.
  steg?.traverse(o=>{
   if(o.geometry)figurenTeile.add(o.geometry)
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!m)continue
    figurenTeile.add(m)
    for(const t of Object.values(m))if(t?.isTexture)figurenTeile.add(t)
   }
  })
  renderer.render(scene,camera)
  return [s.op,v.id,v.state,Math.round(v.meter||v.km),renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.render.calls]
 }
 window.halt=()=>{
  if(welt){
   if(steg){
    for(const ressource of figurenTeile)ressource.dispose()
    figurenTeile.clear()
    scene.remove(steg);besatzung=steg=null
   }
   wagen.dispose();welt.dispose()
   if(scene.children.length||camera.far!==196||renderer.info.memory.textures||renderer.info.memory.geometries)
    throw Error('Ressourcen nach Ortswechsel '+JSON.stringify(renderer.info.memory))
  }
 }
 window.probe=([num,key])=>{
  halt()
  const op='swiss'+String(num).padStart(2,'0')
  map=karte(op);s=newGame(false,op)
  welt=buildSwiss(scene,map,{},camera);wagen=fuhrpark(scene,camera,map,welt.kit)
  v=s.sw.ride.flotte.find(v=>v.id===key)
  if(!v)throw Error('Kein Fahrzeug '+key)
  if(key==='car2'){tick({use:true});for(let j=0;j<150;j++)tick()}
  if(!s.sw.seat){
   const {w}=fahrzeugMasse(v.kind)
   for(const side of [-1,1]){
    const p=achse(v,side*(w/2+.91),.25)
    if(!stand(s,p.x,p.y,p.z,.32,1.74))continue
    Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
    if(fahrtZiel(s,map)?.id===key)break
   }
   if(fahrtZiel(s,map)?.id!==key)throw Error('Einstieg nicht erreichbar '+key)
  }
  kontrolle()
  return render()
 }
 window.hafen=async schritt=>{
  if(!besatzung){
   const {cast}=await import('./actors.js'),{loadCast}=await import('./paper.js')
   steg=new THREE.Group()
   scene.add(steg)
   // Dieselben zwei Lichtquellen wie buildWorld in der laufenden Spielszene.
   const key=new THREE.DirectionalLight(0xfffbed,2.12)
   key.position.set(-7,13,5)
   steg.add(new THREE.HemisphereLight(0xfffcf0,0x9b9aa4,1.69),key)
   besatzung=cast(new THREE.Group(),await loadCast(),s,steg)
  }
  const boot=s.sw.konvoi.find(q=>q.id==='swiss06/R1'),still=()=>{}
  const p=achse(boot.ursprung,-10,-22,5)
  Object.assign(s.p,p,{yaw:face(p,boot.ursprung),pitch:-.23})
  if(!schritt)abfahrt(s,boot,still)
  for(let k=0;k<schritt;k++){
   s.t+=1/120
   konvoiSchritt(s,1/120,still,still,still)
  }
  render()
  return [boot.bootstor,boot.strecke]
 }
 window.start=()=>{
  if(!s.sw.seat)tick({use:true})
  for(let k=0;k<148;k++)tick()
  if(eigeneFahrt(s)!==v)throw Error('Einstieg '+v.id)
  kontrolle();return render()
 }
 window.weiter=()=>{
  const dauer=({ac:37,heli:73,gondel:25,kabine:2,car:3,tank:2})[v.kind]
  for(let j=0;j<dauer*120;j++)tick({z:.84,fire:j>dauer*120-20})
  kontrolle();return render()
 }
 window.profil=async()=>{
  // Separate Stichprobe. Die dargestellte Geometrie bleibt dabei am Messpunkt,
  // damit alle Abschnitte auch bei langsamen Rechnern denselben Halt prüfen.
  const lauf=[]
  let vor=await new Promise(requestAnimationFrame)
  for(let j=0;j<27;j++){
   render()
   const jetzt=await new Promise(requestAnimationFrame)
   if(j>2)lauf.push(jetzt-vor)
   vor=jetzt
  }
  lauf.sort((a,b)=>a-b)
  return {medianMs:+lauf[12].toFixed(2),p95Ms:+lauf[22].toFixed(2),...renderer.info.memory}
 }
 window.ende=()=>{
  for(let j=0;j<360*120&&(!fahrtZiel(s,map)||v.kind==='ac'&&v.state!=='halt');j++)tick({jump:true})
  if(!fahrtZiel(s,map))throw Error('Kein Ausstieg '+v.id)
  tick({use:true});for(let k=0;k<150;k++)tick()
  if(s.sw.seat)throw Error('Ausstiegsseite belegt '+v.id)
  kontrolle();return render()
 }
}"""
if __name__=='__main__':
    p=ArgumentParser()
    p.add_argument('ids',nargs='*',type=int)
    p.add_argument('--shots',type=Path)
    p.add_argument('--touch',action='store_true')
    p.add_argument('--profil',action='store_true')
    p.add_argument('--hafen',action='store_true')
    o=p.parse_args()
    if o.shots:o.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        w,h=(844,390) if o.touch else (1366,768)
        page=browser.new_page(viewport={'width':w,'height':h},is_mobile=o.touch,has_touch=o.touch)
        errors=[]
        print(browser.version,w,h,'Touch-Emulation' if o.touch else 'Desktop')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.route('**/fehldruck/steuerstand',lambda r:r.fulfill(content_type='text/html',body=seite))
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/steuerstand')
        page.evaluate(probe)
        for n,key in [(3,'car1'),(3,'car2'),(6,'heli'),(8,'lift'),(9,'gondel'),(9,'heli'),(10,'ac'),(11,'tank'),(12,'lift')]:
            if o.ids and n not in o.ids:continue
            for label in ['probe','start','weiter','ende']:
                result=page.evaluate('([n,key])=>'+label+'([n,key])',[n,key])
                print(label,result,flush=True)
                if o.shots:page.screenshot(path=o.shots/f"{n:02}-{key}-{label}-{w}.jpg",quality=90)
                if label=='weiter' and o.profil:print('Bildzeit',key,page.evaluate('profil()'),flush=True)
                assert not errors,errors
        if o.hafen:
            page.evaluate('probe([6,"heli"])')
            for label,frames in [('zu',0),('halb',132),('offen',465)]:
                print('Bootshaus',label,page.evaluate('(n)=>hafen(n)',frames),flush=True)
                if o.shots:page.screenshot(path=o.shots/f"06-bootshaus-{label}-{w}.jpg",quality=90)
                assert not errors,errors
        page.evaluate('halt()')
        browser.close()
        web.shutdown()
