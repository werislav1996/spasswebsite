// node tests/handwege.mjs [--spur] aus fehldruck/
import assert from 'node:assert/strict'
import {W,rig,V,hand,lokal,matrix,nearMatrix,nah,probe} from './animationsprobe.mjs'
import {canPair,config,setConfig,groups,validConfig,paarConfig} from '../ausruestung.js'
import {einzeln100} from '../arsenal100-mechanik.js'
import {laeufe,schaefte} from '../werkstatt-teile.js'
import {laufDelta} from '../arms-punkte.js'
import {sdLauf} from '../werkstatt-sd.js'
// Der integrierte Dämpfer verlängert die Mündung, während die Aufnahmen
// für Visier, Zweibein und Spannhebel auf der Serienposition bleiben.
const schienenVersatz=g=>sdLauf(g.barrel)?0:laufDelta(g)
const ids=Object.keys(W.GUNS).filter(id=>id!=='dual')
const korrigiert=['p90','bizon','m60','mg42','flamer','pump','spas','lever','sechser']
const rund=x=>+x.toFixed(6)
const pose=(h,b)=>{
 const pos=lokal(hand(h),b)
 const q=b.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(hand(h).getWorldQuaternion(new THREE.Quaternion()))
 return {pos,q}
}
function spur(id,schritte){
 const p=probe(id);p.fill(0);p.step({reload:true})
 const r=p.w.reload,vorher={}
 let max=0,treffer
 for(let i=0;i<=schritte;i++){
  p.phase(r,i/schritte)
  for(const h of ['L','R']){
   const jetzt=pose(h,p.b),alt=vorher[h]
   const d=alt?alt.pos.distanceTo(jetzt.pos):0
   if(d>max){
    max=d
    treffer={id,schritte,hand:h,knoten:p.b.name,u:i/schritte,sekunden:rund(i*r.duration/schritte),weg:rund(d),
     punkte:[alt,jetzt].map(a=>({xyz:a.pos.toArray().map(rund),xyzw:a.q.toArray().map(rund)}))}
   }
   vorher[h]=jetzt
  }
 }
 console.log(JSON.stringify(treffer))
}
if(process.argv.includes('--spur')){
 for(const id of ['rotation','lmg','m82',...korrigiert,'quad','rocket','gatling'])for(const n of [1000,2000])spur(id,n)
 process.exit(0)
}

let marken=0,paare=0,ausstattungen=0
// Freier Weg oder Sprung? Auch das Handgelenk darf am Elternwechsel
// nicht umklappen. Fenster in beiden Richtungen nur 2 Millionstel breit.
for(const id of [...ids,...Object.keys(W.MODULE)]){
 if(id==='bar')continue
 for(const n of [0,2]){
  const p=probe(id)
  if(n>=p.cap)continue
  p.fill(n)
  const eigen=id==='alpenblick'||id==='gletscher'
  if(eigen)p.draw()
  const griff=eigen&&['L','R'].map(h=>matrix(hand(h),p.b))
  p.step({reload:true})
  const {b,w,g}=p,r=w.reload
  // Auch beim Start müssen beide Hände noch am jeweiligen Grundgriff liegen.
  if(eigen)for(const [i,h] of ['L','R'].entries())nearMatrix(matrix(hand(h),b),griff[i])
  const extra=[.373,.38,.39,.398,.402,.43,.434,.455,.456,.69,.76]
  // Zwischen Abwurf und Einsetzen wechselt der Tank bei 42,2 % in die Hand.
  if(id==='gletscher')extra.push(.019,.13,.222,.279,.422,.705,.753,.948)
  const zeiten=[...new Set([...extra,...r.marks.map(m=>m[0]/r.duration)])].sort((a,b)=>a-b)
  for(const t of zeiten){
   p.phase(r,t-.000002)
   const L=pose('L',b),R=pose('R',b)
   for(const delta of [0,.000002]){
    p.phase(r,t+delta)
    for(const [h,alt] of [['L',L],['R',R]]){
     const neu=pose(h,b),wo=id+' '+n+' '+h+' '+t
     assert(neu.pos.distanceTo(alt.pos)<.4,wo+' Position')
     assert(neu.q.angleTo(alt.q)<.002,wo+' Drehung')
    }
   }
   marken++
  }
  assert(!w.reload)
  if(eigen)for(const [i,h] of ['L','R'].entries())nearMatrix(matrix(hand(h),b),griff[i])
  const stand=JSON.stringify(g);p.draw();assert.equal(JSON.stringify(g),stand)
  assert(!b.getObjectByName('Ersatzmagazin')?.visible)
  if(b.getObjectByName('Gurtdeckel'))nah(b.getObjectByName('Gurtdeckel').rotation.x,0)
 }
}
// Exakte Übergabe trotz veränderter Zeitmarken. Auswurf, Modellwechsel
// und Munitionsbuchung werden nach demselben Ereignis beurteilt.
for(const id of ['p90','bizon','mp5','akm','m82','g18','rotation','carbine','aug','famas']){
 for(const n of [0,2]){
  const p=probe(id),{g,b,w}=p;p.fill(n);p.step({reload:true})
  if(n)p.step({reload:true},.06)
  const r=w.reload
  if(n)assert(r.fast)
  const alt=b.getObjectByName('mag'),neu=b.getObjectByName('Ersatzmagazin')
  const out=r.marks.find(m=>m[1]==='out'),lock=r.marks.find(m=>m[1]==='lock')
  out[0]+=.019;lock[0]+=.017
  const zeit=(m,delta)=>p.phase(r,(m[0]+delta)/r.duration)
  zeit(out,-.00001);assert(alt.visible,id)
  zeit(out,0);assert(!alt.visible&&!neu.visible,id)
  assert.equal(p.events.filter(e=>e.type==='spentMag').length,1,id)
  zeit(lock,-.00001);assert(!alt.visible&&neu.visible);assert.equal(g.mag,0)
  const sitz=neu.position.clone()
  zeit(lock,0);assert(alt.visible&&!neu.visible);assert.equal(g.mag,p.cap)
  nah(alt.position.distanceTo(sitz),0,.001)
 }
}
// Beide Seiten, jede erlaubte Schaftform, volle Gegenseite und letzter Schuss.
for(const id of ids.filter(canPair))for(const schaft of schaefte[id]){
 const c={...paarConfig(id,{...config({id}),akimbo:true}),schaft}
 if(!validConfig({id},null,c))continue
 for(const [rechts,links,vorrat] of [[1,0,2],[0,1,2],[0,0,2],[0,0,1]]){
  const p=probe(id,60,c),{w,g,cap}=p
  p.fill(rechts*cap,links*cap)
  g.reserve=vorrat===1?1:2*cap
  const sum=p.count()
  p.step({reload:true})
  const r=w.reload
  assert.deepEqual(r.hands,rechts?['L']:links||vorrat===1?['R']:['R','L'])
  for(const [j,h] of r.hands.entries()){
   const andere=rig.scene.getObjectByName(id+'-'+(h==='R'?'L':'R'))
   const aktiv=rig.scene.getObjectByName(id+'-'+h)
   p.phase(r,(j+.52)/r.hands.length)
   assert(!andere.getObjectByName('Ersatzmagazin')?.visible)
   assert(!andere.visible&&aktiv.visible)
   const einzeln=einzeln100(id)||id==='sw500'||id==='c96'
   if(einzeln){
    assert(!aktiv.getObjectByName('Ersatzmagazin')?.visible)
    assert.equal(r.marks.filter(m=>m[1]==='shell'&&m[2]===h).length,vorrat===1?1:cap)
   }else if(id==='double')assert(aktiv.getObjectByName('Kipplauf').rotation.x<-.7)
   else if(id!=='revolver')assert(aktiv.getObjectByName('Ersatzmagazin').visible)
   const voll=r.marks.findLast(m=>m[1]===(einzeln?'shell':'lock')&&m[2]===h)
   p.phase(r,voll[0]/r.duration)
   if(einzeln){
    const eingerastet=r.marks.find(m=>m[1]===(id==='c96'?'boltForward':'latch')&&m[2]===h)
    assert.equal(h==='R'?g.mag:g.left,vorrat===1?1:cap)
    p.phase(r,eingerastet[0]/r.duration)
   }
   assert.equal(h==='R'?g.mag:g.left,vorrat===1?1:cap)
  }
  p.phase(r,1);assert.equal(p.count(),sum)
  for(const h of ['L','R'])nah(lokal(hand(h),rig.scene.getObjectByName(id+'-'+h)).distanceTo(new V(h==='L'?-3:3,-66,8)),0)
  paare++
 }
}
// Gekoppelte Magazine wechseln den lokalen Ursprung erst beim Einrasten.
for(const aktiv of [true,false]){
 const p=probe('g36c',60,{magazine:'coupled'}),{g,w,b}=p
 p.fill(0);g.zweitMag=12;g.zweitAktiv=aktiv
 p.step({reload:true})
 const r=w.reload;assert.equal(r.kind,'koppeln')
 const t=r.marks.find(m=>m[1]==='lock')[0]/r.duration
 p.phase(r,t-.000001)
 const ort=pose('L',b)
 assert.equal(g.mag,0)
 for(const delta of [0,.000001]){
  p.phase(r,t+delta)
  assert.equal(g.mag,12);assert.equal(g.zweitMag,0)
  assert.equal(g.zweitAktiv,!aktiv)
  assert(ort.pos.distanceTo(pose('L',b).pos)<.01)
  assert(!b.getObjectByName('Ersatzmagazin').visible)
 }
}
// Der Koffer hat eine Einbauzeit und keine normalen Lademarken.
{
 const p=probe('g18'),{w,g,b}=p,links=rig.scene.getObjectByName('g18-L')
 const vorher=p.count()
 assert(W.commitConfig(w,{...config(g),akimbo:true},p.s.t))
 const r=w.install;assert(r.loadLeft)
 for(const u of [.5,.689999,.69,.690001,1]){
  p.phase(r,u)
  assert(!b.getObjectByName('Ersatzmagazin').visible)
  assert.equal(links.getObjectByName('Ersatzmagazin').visible,u<.69)
  assert.equal(g.left,u<.69?0:p.cap)
  assert.equal(g.mag,p.cap);assert.equal(p.count(),vorher)
 }
}
for(const id of ['m60','mg42']){
 const p=probe(id),{w,b}=p;p.fill(0);p.step({reload:true})
 const r=w.reload,hebel=b.getObjectByName('Spannhebel'),deckel=b.getObjectByName('Gurtdeckel')
 for(const [art,hub] of [['belt',0],['lock',0],['boltBack',55],['boltForward',0]]){
  p.phase(r,r.marks.find(m=>m[1]===art)[0]/r.duration)
  nah(hebel.position.z,hub)
  if(art==='belt')assert(deckel.rotation.x<-1)
  else nah(deckel.rotation.x,0)
  if(art.startsWith('bolt'))nah(lokal(hand('L'),hebel).distanceTo(new V(-64,6,-86)),0)
 }
}
// Einzeln laden, mitten im zweiten Hub schliessen, nach dem gepufferten
// Schuss erneut laden. Die abgebrochene Patrone zählt kein zweites Mal.
for(const id of ['pump','spas','lever']){
 const p=probe(id),{w,b,g}=p;p.fill(0)
 const vorrat=p.count()
 p.step({reload:true})
 const r=w.reload,marken=r.marks.filter(m=>m[1]==='shell')
 p.phase(r,(marken[0][0]*.38+marken[1][0]*.62)/r.duration)
 const vor=pose('L',b)
 p.step({pressed:true,fire:true},.000001)
 assert(r.closing)
 assert(vor.pos.distanceTo(pose('L',b).pos)<.02,id+' Schliessen')
 assert.equal(g.mag,1)
 p.phase(r,1);assert.equal(p.shots().length,1)
 p.step({},1.6)
 assert.equal(p.count(),vorrat-1)
 if(!w.reload)p.step({reload:true})
 assert(w.reload);p.until(()=>!w.reload)
 assert.equal(g.mag,p.cap);assert.equal(p.count(),vorrat-1)
}
// Bestand und lokale Endpose müssen auch nach einem einzigen langen Bild
// identisch sein. Unterbrechungen der Inspektion dürfen nichts verbuchen.
for(const id of ids){
 let ende
 for(const hz of [30,60,120,0]){
  const p=probe(id,hz||60),{b,g,w}=p
  p.draw()
  const grund=['L','R'].map(h=>matrix(hand(h),b))
  if(id!=='bar'){
   p.fill(0);p.step({reload:true})
   const r=w.reload
   if(hz)p.until(()=>!w.reload)
   else p.step({},r.duration+.02)
   assert(!w.reload)
   const zustand=[g.mag,g.left,g.reserve,g.chambers,g.tubes,p.events.filter(e=>e.type==='mechanic').map(e=>e.action)]
   if(ende)assert.deepEqual(zustand,ende,id+' Endbestand '+hz)
   else ende=zustand
  }
  p.step({},.33)
  const vorher=JSON.stringify(g)
  p.step({inspect:true});assert(w.inspect,id)
  p.phase(w.inspect,.47);p.step({inspect:true});assert(!w.inspect)
  p.step({},.16);assert.equal(JSON.stringify(g),vorher,id+' Prüfung')
  for(const [i,h] of ['L','R'].entries())nearMatrix(matrix(hand(h),b),grund[i])
 }
}
// Wechsel am lebenden Modell statt frischer Instanzen. Erfasst auch
// nachlaufende Anker, eine doppelte Verlängerung und vergessenen Rückbau.
for(const id of ids){
 const p=probe(id),{g,b}=p
 const supports=groups(g).find(row=>row.key==='support')?.options.map(q=>q.value)??['none']
 const basis=config(g)
 for(const support of supports){
  const c={...basis,support}
  if(!validConfig(g,null,c))continue
  setConfig(g,c);p.draw()
  const griff=lokal(hand('L'),b),anker=b.getObjectByName('Anker · Stütze')
  const anfang=anker.position.clone(),optik=b.getObjectByName('Visieraufnahme')
  const z=optik?.position.z
  let f
  b.traverseVisible(o=>{if(o.userData.vordergriff)f=o})
  const kontakt=f&&matrix(hand('L'),f)
  for(const barrel of [...laeufe(id),...laeufe(id).reverse(),'standard']){
   if(!validConfig(g,null,{...c,barrel}))continue
   setConfig(g,{...c,barrel});p.draw()
   if(f){
    nearMatrix(matrix(hand('L'),f),kontakt)
    // Bei den Vorwärtspumpen sitzt der Griff am beweglichen Schlitten,
    // sein Montageanker dagegen am Gehäuse. Beide im Waffenraum vergleichen.
    nah(lokal(anker,b).z,lokal(f,b).z)
   }
   if(id==='p90')nah(optik.position.z,z-schienenVersatz(g)*.84*14/29)
   if(id==='aug'||id==='eagle')nah(optik.position.z,z)
   if(id==='famas'){
    const fuss=b.getObjectByName('Stützfuss')
    const d=schienenVersatz(g)
    nah(fuss.position.z,-236-d*(d<0?.48:.84))
    if(support==='bipod')nah(anker.position.z,fuss.position.z)
   }
   if(barrel==='standard'){
    nah(lokal(hand('L'),b).distanceTo(griff),0)
    nah(anker.position.distanceTo(anfang),0)
   }
   ausstattungen++
  }
 }
}
for(const id of ['pistol','g18','b93','compact','eagle','shield'])for(const barrel of laeufe(id)){
 const p=probe(id,60,{barrel}),{b}=p
 const korn=b.getObjectByName('Korn'),kimme=b.getObjectByName('Kimme'),optik=b.getObjectByName('Visieraufnahme')
 const z=o=>lokal(o,b).z
 p.draw()
 const alt=[korn,kimme,optik].map(z)
 p.step({pressed:true,fire:true})
 p.step({},id==='eagle'?.041:.017)
 const hub=b.getObjectByName('slide').position.z
 assert(hub>20,id+' Hub')
 nah(z(kimme)-alt[1],hub)
 nah(z(korn)-alt[0],id==='eagle'?0:hub)
 nah(z(optik)-alt[2],id==='eagle'?0:hub)
 p.step({},.5)
 for(const [j,o] of [korn,kimme,optik].entries())nah(z(o),alt[j])
}
for(const barrel of laeufe('mp5')){
 const p=probe('mp5',60,{barrel});p.fill(0);p.step({reload:true})
 p.phase(p.w.reload,.15)
 const d=schienenVersatz(p.g)
 nah(lokal(hand('L'),p.b.getObjectByName('Spannhebel')).z,-218-d*(d<0?.48:.84)*46/108)
}
for(const id of ['pump','spas'])for(const barrel of laeufe(id)){
 const p=probe(id,60,id==='spas'?{barrel,fireMode:'pump'}:{barrel}),teil=p.b.getObjectByName('pump')
 p.draw()
 const fest=matrix(hand('L'),teil)
 p.step({pressed:true,fire:true})
 for(const dt of [.23,.18,.06,.18]){
  p.step({},dt);nearMatrix(matrix(hand('L'),teil),fest)
 }
}
for(const id of ['g18','b93']){
 const p=probe(id,120,{fireMode:id==='g18'?'auto':'burst'})
 const teil=p.b.getObjectByName('slide')
 for(let j=0;j<3;j++){
  p.until(()=>p.shots().length>j,{fire:true})
  p.step({fire:true},.014);assert(teil.position.z>24,id+' Impuls '+j)
  p.step({fire:true},.032);assert(teil.position.z<9,id+' Rücklauf '+j)
 }
}
{
 const p=probe('shield');p.fill(0);p.step({reload:true})
 const schild=p.b.getObjectByName('Schutzplatte')
 p.phase(p.w.reload,.24)
 const lage=schild.matrixWorld.clone()
 for(const u of [.32,.51,.69]){p.phase(p.w.reload,u);nearMatrix(schild.matrixWorld,lage)}
}
for(const id of ['eagle','scar','m60','m82','spas','shield']){
 const p=probe(id),{s,b,w}=p
 p.step({sprint:true});s.p.speed=4;s.p.ground=false;p.step({sprint:true})
 s.p.speed=0;s.p.eye=1.01;s.p.ground=true;p.step()
 p.until(()=>w.aim===1,{aim:true})
 const ziel=b.matrix.clone()
 p.step({aim:true},.38)
 nearMatrix(b.matrix,ziel)
 p.draw({motion:true});nearMatrix(b.matrix,ziel)
}
// Beide Projektile wechseln im Schussbild genau einmal den Besitzer.
for(const [id,name] of [['harpoon','Harpune'],['bow','arrow']]){
 const p=probe(id),geschoss=p.b.getObjectByName(name)
 p.draw();assert(geschoss.visible)
 p.step({pressed:true,fire:true})
 assert.equal(p.shots().length,1);assert(!geschoss.visible)
 p.step({},.18);assert(!geschoss.visible)
 p.step({},1.5)
 if(!p.w.reload)p.step({reload:true})
 p.until(()=>!p.w.reload)
 assert.equal(p.shots().length,1);assert(geschoss.visible)
}
// Wie bei flugbahn steht die rechte Hand hinter dem Pfeiler. Der linke
// Laser beleuchtet Metall. Ein rotes Strahlstück entsteht nur im Rauch.
{
 const {newGame}=await import('../mission.js')
 const {createFX,laserContact}=await import('../fx.js')
 const s=newGame(false),scene=new THREE.Scene()
 const alt=globalThis.document
 let fx
 try{
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
  fx=createFX(scene)
 }finally{globalThis.document=alt}
 s.mode='play';s.t=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:24.9,z:66.56,yaw:0,pitch:0})
 const g=W.current(s.w),rot=new THREE.Color(0xb33736),farbe=new THREE.Color()
 function strahl(){
  fx.update(s)
  let linie
  scene.traverseVisible(m=>{
   if(!m.isInstancedMesh||!m.instanceColor)return
   for(let j=0;j<m.count;j++){
    m.getColorAt(j,farbe)
    if(farbe.getHex()===rot.getHex()){
     assert(!linie);m.getMatrixAt(j,linie=new THREE.Matrix4())
    }
   }
  })
  return linie
 }
 let basis
 for(const barrel of laeufe(g.id)){
  setConfig(g,{...config(g),laser:'on',akimbo:true,barrel})
  assert(!laserContact(s,'R'))
  const hit=laserContact(s,'L')
  assert.equal(hit.material,'metal')
  if(basis)for(const k of ['origin','pos'])nah(new V().copy(hit[k]).distanceTo(basis[k]),0,1e-10)
  basis=hit
  const start=new V().copy(hit.origin),mitte=start.clone().lerp(hit.pos,.5)
  s.clouds=[];assert(!strahl())
  s.clouds.push({x:mitte.x,y:mitte.y-.62,z:mitte.z,until:s.t+3})
  const teil=strahl();assert(teil)
  nah(new V().setFromMatrixPosition(teil).distanceTo(mitte),0)
  nah(new V().setFromMatrixColumn(teil,1).length(),2*1.29)
  s.w.inspect={};assert(!strahl());delete s.w.inspect
 }
}
console.log(marken,'Marken und Handwechsel,',paare,'Akimbo-Läufe,',ausstattungen,'Ausstattungen,',ids.length,'Endzustände bei 30/60/120 Hz und im langen Frame.')
