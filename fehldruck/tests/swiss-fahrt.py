"""Standproben an den realen Sitzpositionen, keine Kampagnen-Zeitmessung.
Ab der Einrichtungsposition laufen Sitzwechsel und Fahrzeug über die Spieleingaben.
Die Fahrzeugmodelle stammen aus der Spielszene. Die KI bleibt in diesen
isolierten Geometrieprüfungen stehen, damit jede Kameraposition vergleichbar ist.
--kontakt zeichnet zusätzlich unveränderte Takte vollständig gespielter Kapitel
auf. Sitz, Licht, Personal und Welt werden mit dem jeweiligen Takt wiedergegeben.
"""
import json
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import browser as server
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
 const {platzSchritt}=await import('./swiss-flugplatz.js')
 const {abfahrt,konvoiSchritt}=await import('./swiss-konvoi.js')
 const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({canvas:document.getElementById('view'),preserveDrawingBuffer:true})
 const camera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,196)
 renderer.setSize(innerWidth,innerHeight)
 let s,map,welt,wagen,v,besatzung,steg
 const figurenTeile=new Set()
 let serie=[],laufbilder={}
 function kontrolle(){
  if(!pruefeFahrt(s,map))throw Error('Sitzdaten ungültig '+JSON.stringify(s.sw.ride))
 }
 function tick(i={}){
  s.t+=1/120;s.moveTime=s.t
  s.p.yaw=angle(s.p.yaw+(i.dx||0));s.p.pitch=clamp(s.p.pitch+(i.dy||0),-1.47,1.47)
  if(i.use&&fahrtZiel(s,map))einsteigen(s,map)
  fahren(s,map,i,1/120,1/120,()=>{})
  if(s.sw.n===10)platzSchritt(s,1/120,()=>{},()=>{})
 }
 window.render=()=>{
  const a=fahrtBlick(s,map)||{...s.p,y:s.p.y+s.p.eye,fov:69,far:1200}
  camera.position.set(a.x,a.y,a.z);camera.rotation.set(a.pitch,-a.yaw,a.roll||0,'YXZ')
  camera.fov=steg&&!serie.length?53:a.fov;camera.far=a.far
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const options={mobile:innerHeight<500,low:!!window.probeLow}
  welt.update(s,1/60,options)
  besatzung?.update(s,1/60,{...options,camera,viewHeight:innerHeight})
  wagen.update(s,1/60,options)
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
  welt=buildSwiss(scene,map,{},camera);wagen=fuhrpark(scene,camera,map,welt.kit,renderer)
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
 async function personal(){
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
 }
 window.hafen=async schritt=>{
  await personal()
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
  for(let j=0;j<dauer*120;j++)tick({z:.84})
  kontrolle();return render()
 }
 window.profil=async(key)=>{
  // Separate Stichprobe. Die dargestellte Geometrie bleibt dabei am Messpunkt,
  // damit alle Abschnitte auch bei langsamen Rechnern denselben Halt prüfen.
  const lauf=[],bilder=key&&laufbilder[key]
  if(key){
   if(bilder?.length!==27)throw Error('Unvollständige Bildfolge '+key)
   await personal();s=bilder[0];v=eigeneFahrt(s);render()
  }
  let vor=await new Promise(requestAnimationFrame)
  for(let j=0;j<27;j++){
   if(key){s=bilder[j];v=eigeneFahrt(s)}
   render()
   const jetzt=await new Promise(requestAnimationFrame)
   if(j>2)lauf.push(jetzt-vor)
   vor=jetzt
  }
  lauf.sort((a,b)=>a-b)
  return {medianMs:+lauf[12].toFixed(2),p95Ms:+lauf[22].toFixed(2),...renderer.info.memory,
    calls:renderer.info.render.calls,heapMiB:+(performance.memory?.usedJSHeapSize/1048576).toFixed(1)}
 }
 // Echt gefahrene Vergleichsbilder. Hier führt ausschliesslich spielen()
 // die Simulation. Die Wiedergabe erhält vollständige Zustände pro Bild.
 window.fahrprobe=async (n,aktiv=false)=>{
  const {spielen}=await import('./tests/swiss-weg.mjs')
  const spiel=newGame(false,'swiss'+String(n).padStart(2,'0'))
  spiel.difficulty='normal'
  const marken={
   3:{car1:[11,38,39,41,42,64,67,69],car2:[8,29]},
   6:{heli:[12,27,36,39,54,73,94,102,131,134,141,160,218,223]},
   8:{lift:[1.5,2.25,3.8]},
   9:{gondel:[12,43],heli:[5,9,15,22,29,36,50,85,95,108,118,121,161,175]},
   10:{ac:[.2,2,18,52,58,60,72,90]},
   11:{tank:[16,28,36,59,63,71,74,84]},
   12:{lift:[1.5,2.25,3.8]}
  }[n]
  serie=[];laufbilder={}
  const anfang={},ziele=({6:['boot3','boot2'],9:['raupe1','R3'],10:['crew','R3','escort']})[n]
  let schuss=0
  const foto=(s,v,wort)=>serie.push([v.id+'-'+wort,JSON.stringify(s)])
  const aus=new Set()
  const lauf=spielen(spiel,0,()=>{},{ziele:aktiv?[]:ziele,vorTakt(s,i){
   const v=eigeneFahrt(s)
   if(v.state==='ein'&&v.zeit<.011)foto(s,v,'einstieg')
   if(v.state==='aus'&&v.zeit>(v.kind==='ac'?.405:.94)&&!aus.has(v.id)){aus.add(v.id);foto(s,v,'ausstieg')}
   if(v.state!=='fahrt')return
   const t=s.t-(anfang[v.id]??=s.t)
   if(aktiv){
    const start=({car1:38,car2:29,tank:28,ac:18,heli:n===6?36:22})[v.id]
    const frame=Math.round((t-start)*120)
    if(frame>=0&&frame<=52&&frame%2===0)(laufbilder[v.id]??=[]).push(structuredClone(s))
   }
   if(t>=marken[v.id][0])foto(s,v,'sek-'+marken[v.id].shift())
   if(i.fire&&schuss<1){foto(s,v,'ziel');schuss++}
   if(s.sw.ride.flug.some(g=>g.flug>21)&&schuss===1){foto(s,v,'geschoss');schuss++}
   if(s.sw.ride.treffer&&schuss===2){foto(s,v,'treffer');schuss++}
  }})
  if(!serie.length||spiel.mode!=='report')throw Error('Keine vollständige Bildfahrt')
  return [lauf.sekunden,serie.map(q=>q[0])]
 }
 // Zwei komplette Eingabefahrten. Den Blick weder setzen noch nachträglich
 // korrigieren. Beide Stände benutzen die gleichen benannten Bildorte.
 window.mittelland=async ([alt,cockpit])=>{
  const {spielen}=await import('./tests/swiss-weg.mjs')
  const spiel=newGame(false,'swiss03')
  spiel.difficulty='normal'
  serie=[];laufbilder={}
  const offen=new Map(alt?[['Uferkehre',54],['Uferkurve',45],['Seemauer',64],
   ['Mosterei',58],['Obstgarten',18],['Obstreihe',12]]:
   [['Parkrampe',2],['Zubringer',85],['Viadukt',60],['Tunnelportal',80],['Röhre',40],
    ['Galerie',48],['Halten',61],['Ausfahrt Süd',77],['Milchhof',48],['Dorfplatz',67],
    ['Feldkurve',62],['Waldrand',100]])
  const gesehen=new Set(),ab={},profil={}
  function foto(name,s){
   if(gesehen.has(name))return
   gesehen.add(name);serie.push([name,JSON.stringify(s)])
  }
  const ergebnis=spielen(spiel,alt?1:0,()=>{},{ufer:alt,obst:alt,ziele:alt?undefined:[],vorTakt(q,i){
   const v=eigeneFahrt(q)
   if(v.state!=='fahrt')return
   const t=q.t-(ab[v.id]??=q.t)
   for(const [name,d] of offen){
    const p=map.nodes[name]
    if(p&&Math.hypot(v.x-p.x,v.z-p.z)<=d){
     foto(name,q);offen.delete(name)
     if(!alt&&['Tunnelportal','Milchhof'].includes(name))profil[name]=q.t
    }
   }
   if(!alt&&v.id==='car1'){
    if(t>=1.6&&!gesehen.has('Spiegel')){i.alt=true;foto('Spiegel',q)}
    else if(v.look&&t>2.1){foto('Rueckblick',q);i.alt=true}
    const w=q.sw.konvoi.find(k=>k.id==='swiss03/verfolger')
    if(w&&!w.defekt){
     if(w.geleit?.absicht==='einscheren'&&w.geleit.spur>1.7)foto('Wechsel',q)
     if(w.bremslicht&&w.geleit?.absicht==='voraus')foto('Bremslicht',q)
     if(w.zielt)foto('Warnung',q)
     if(w.salven>0&&w.salven<=3)foto('Salve-'+w.salven,q)
     const x=(w.x-v.x)*Math.sin(v.yaw)-(w.z-v.z)*Math.cos(v.yaw)
     for(const [j,d] of [-3,4,10,17,23,32].entries())if(x>d)foto('Passieren-'+j,q)
    }
   }
   if(v.id==='car2'&&!alt)for(const d of [65,35,18,6]){
    if(Math.hypot(v.x-map.exit.x,v.z-map.exit.z)<d)foto('Villa-'+d,q)
   }
   if(q.sw.ride.beschuss?.length){
    const name='Abwehr-'+v.id
    if(!alt)profil[name]??=q.t
    foto(name,q)
   }
   if(v.antrieb?.glas>=.99&&v.speed>5&&Math.abs(v.steer)>.05)foto('Optik-'+v.id,q)
   if(!cockpit&&alt&&v.id==='car1'&&Math.hypot(v.x-map.nodes.Uferkurve.x,v.z-map.nodes.Uferkurve.z)<62){
    i.aim=true
    for(const j of [0,1,2,3])if((v.antrieb?.glas||0)>=j/3)foto('Kurvenoptik-'+j,q)
   }
   if(!cockpit&&alt&&v.id==='car2'&&Math.hypot(v.x-map.nodes.Mosterei.x,v.z-map.nodes.Mosterei.z)<58){
    i.aim=true
    for(const j of [0,1,2,3])if((v.antrieb?.glas||0)>=j/3)foto('Hofoptik-'+j,q)
   }
   if(q.sw.ride.flug.length)foto('Feuer-'+v.id,q)
   if(alt&&v.pull>.1&&v.zoom)foto('Stoss-'+v.id,q)
   for(const w of q.sw.konvoi)if(w.defekt||!w.hp){
    const name='Ausfall-'+w.id.split('/').at(-1)
    const st=q.t-(ab[name]??=q.t)
    // Nach dem Treffer mit dem rechten Stick am Wagen bleiben. Auch hier
    // entscheidet die normale Blickbegrenzung, wann er aus dem Bild fährt.
    if(alt&&st<2.55&&name==='Ausfall-'+(v.id==='car1'?'verfolger':'vorhut')){
     i.dx=clamp(angle(face(v,w)-q.p.yaw),-.024,.024)
     i.dy=clamp(Math.atan2(w.y+1-v.y-2.6,Math.hypot(v.x-w.x,v.z-w.z))-q.p.pitch,-.012,.012)
     i.aim=true
    }
    for(const d of [0,.3,.7,1.2,1.7,2.4])if(st>=d)foto(name+'-'+d,q)
   }
   for(const [name,start] of Object.entries(profil)){
    const n=Math.round((q.t-start)*120)
    if(n>=0&&n<=52&&n%2===0)(laufbilder[name]??=[]).push(structuredClone(q))
   }
  }})
  if(spiel.mode!=='report')throw Error('Unvollständige Bildfahrt')
  return [ergebnis.sekunden,serie.map(a=>a[0]),Object.keys(laufbilder),[...offen.keys()]]
 }
 window.ringblick=async bild=>{
  s=bild;v=s.sw.ride.flotte[0];await personal()
  if(s.sw.seat)throw Error('Martin sitzt noch im Wagen')
  return render()
 }
 window.aufnahme=async index=>{
  s=JSON.parse(serie[index][1]);v=eigeneFahrt(s);await personal()
  return [s.t.toFixed(2),...render()]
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
    p.add_argument('--low',action='store_true',help='Reduzierte Details der Spielwelt prüfen')
    p.add_argument('--hafen',action='store_true')
    p.add_argument('--kontakt',action='store_true')
    p.add_argument('--mittelland',action='store_true')
    p.add_argument('--ringblick',type=Path,help='Gespeicherte Fussblicke aus swiss03-ringblick.mjs')
    p.add_argument('--cockpit',action='store_true',help='Die drei Ufer- und Obstbilder ohne zusätzlichen Optikwechsel aufnehmen')
    p.add_argument('--aktivprofil',action='store_true')
    p.add_argument('--basis',type=Path,default=GAME)
    o=p.parse_args()
    GAME=o.basis.resolve()
    server.GAME=GAME
    if not (GAME/'swiss-flugplatz.js').exists():
        probe=probe.replace("const {platzSchritt}=await import('./swiss-flugplatz.js')","const platzSchritt=()=>{}")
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
        def eingaben(route):
            text=(GAME/'tests'/Path(route.request.url).name).read_text('utf8')
            text=text.replace("import assert from 'node:assert/strict'", '''
const process={env:{},argv:[]}
function assert(ok,msg){if(!ok)throw Error(msg)}
assert.equal=(a,b)=>assert(a===b,a+' != '+b)
''')
            route.fulfill(content_type='text/javascript; charset=utf-8',body=text)
        for module in ['swiss-weg.mjs','swiss-fahrer.mjs','swiss-adlerauge-lauf.mjs']:
            page.route('**/fehldruck/tests/'+module,eingaben)
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/steuerstand')
        page.evaluate(probe)
        page.evaluate('low=>window.probeLow=low',o.low)
        if o.ringblick:
            assert o.shots
            page.evaluate('probe',[3,'car1'])
            bilder=json.loads(o.ringblick.read_text('utf8'))
            assert len(bilder)>=4
            for j,bild in enumerate(bilder):
                page.evaluate('ringblick',bild)
                print('Aussenring',j,round(bild['t'],3))
                page.screenshot(path=o.shots/f'Ring-{j}.jpg',quality=91)
            assert not errors,errors
        if o.mittelland:
            assert o.shots
            for alt in ([True] if o.cockpit else [False, True]):
                page.evaluate('probe',[3,'car1'])
                seconds,labels,profile,offen=page.evaluate('mittelland',[alt,o.cockpit])
                print('Bildfahrt',alt,seconds,'s',labels,'offen',offen,flush=True)
                assert not offen, offen
                zeiten=[]
                for i,label in enumerate(labels):
                    t,*_=page.evaluate('aufnahme',i)
                    zeiten.append(f'{label}\t{t}')
                    page.screenshot(path=o.shots/f"{int(alt)}-{label}.jpg",quality=91)
                (o.shots/f'{int(alt)}-zeiten.tsv').write_text('\n'.join(zeiten)+'\n',encoding='utf8')
                for name in profile:
                    print('Bildfolge',name,page.evaluate('profil',name),flush=True)
                assert not errors,errors
        if o.aktivprofil:
            for n,key in [(3,'car1'),(6,'heli'),(9,'heli'),(10,'ac'),(11,'tank')]:
                if o.ids and n not in o.ids:continue
                page.evaluate('probe',[n,key])
                page.evaluate('(n)=>fahrprobe(n,true)',n)
                for name in ([key,'car2'] if n==3 else [key]):
                    print('Aktivprofil',n,name,page.evaluate('profil',name),flush=True)
                    if o.shots:page.screenshot(path=o.shots/f"{n:02}-aktiv-{name}-{w}.jpg",quality=90)
                    assert not errors,errors
        for n,key in [(3,'car1'),(3,'car2'),(6,'heli'),(8,'lift'),(9,'gondel'),(9,'heli'),(10,'ac'),(11,'tank'),(12,'lift')]:
            if o.aktivprofil or o.mittelland or o.ringblick or o.ids and n not in o.ids:continue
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
        if o.kontakt:
            for n,key in [(3,'car1'),(6,'heli'),(8,'lift'),(9,'heli'),(10,'ac'),(11,'tank'),(12,'lift')]:
                if o.ids and n not in o.ids:continue
                page.evaluate('probe',[n,key])
                seconds,labels=page.evaluate('fahrprobe',n)
                print('Kapitel',n,seconds,'s',labels,flush=True)
                for i,label in enumerate(labels):
                    print('Kontakt',label,page.evaluate('aufnahme',i),flush=True)
                    if o.shots:page.screenshot(path=o.shots/f"{n:02}-fahrt-{label}-{w}.jpg",quality=90)
                    assert not errors,errors
        page.evaluate('halt()')
        browser.close()
        web.shutdown()
