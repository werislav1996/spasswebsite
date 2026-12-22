// Richten und Feuern sind hier getrennt. Das echte order bewegt einen Schützen
// mit Ziel nach Norden im Übungshof. Die Verfolgung durch Zürich misst step.
import assert from 'node:assert/strict'
import {ruhePose} from '../impact-gelenke.js'
import {newGame,step} from '../mission.js'
import {injure,order} from '../combat.js'
import {dist,len,angle,stand} from '../space.js'
import {koerper,schnitt} from '../impact-pose.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {zuerich} from './swiss-verfolgung-lauf.mjs'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const gang=process.argv.includes('--referenz')?null:await import('../gang.js')
const dt=1/120,assets=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const model=cast(new THREE.Scene(),assets,newGame('combat'))
const punkt=(o,x=0,y=0,z=0)=>o.localToWorld(new THREE.Vector3(x,y,z))
function bild(s,e,opt={}){
 model.update(s,dt,opt)
 const rig=model.rigs[e.id]
 assert(rig.root.visible)
 rig.root.updateWorldMatrix(true,true)
 return rig.limbs.map(j=>j.fuss?punkt(j.fuss,0,-.093,.054):punkt(j.knee,0,-.443,.054))
}
function hof(){
 const s=newGame('combat'),e=s.enemies[1]
 Object.assign(e,{x:8,z:42,y:0,yaw:0,state:'combat',lastSeen:0,think:10,route:[],pause:0,shield:false})
 Object.assign(s.p,{x:8,y:0,z:38})
 for(const w of s.enemies)if(w!==e)w.drillAbsent=true
 assert(stand(s,8,0,42,.3))
 model.select(s)
 const ton=[]
 function takt(a,v,dreh=0){
  gang?.gangStart(s)
  s.t+=dt;e.lastSeen=s.t;e.yaw+=dreh
  const ziel={x:e.x+2*Math.sin(a),z:e.z-2*Math.cos(a),y:e.y}
  const emit=q=>{
    if(q.name!=='step')return
    if(gang){
     const f=e.gang.fuesse.find(f=>f.boden&&f.stand===0&&dist(f,q.pos)<1e-6)
     assert(f&&Math.abs(q.pos.y-f.sohle)<1e-6)
     assert(!ton.some(([t,x,z])=>s.t===t&&x===q.pos.x&&z===q.pos.z))
    }
    ton.push([s.t,q.pos.x,q.pos.z])
   }
  order(s,e,ziel,v,dt,emit)
  gang?.gangSchritt(s,dt,emit)
  return bild(s,e)
 }
 return {s,e,takt,ton}
}
const rund=x=>+x.toFixed(3)
for(let i=0;i<8;i++){
 const {s,e,takt,ton}=hof(),a=i*Math.PI/4,dx=Math.sin(a),dz=-Math.cos(a)
 let alt=bild(s,e),stopp=0,ruck=0,breite=1,pelvis=0,versatz=0,auf=0
 const hub=[0,0],fuss=[0,0],spitze=[-1,-1]
 for(let k=0;k<205;k++){
  const neu=takt(a,k<140?1.65:0)
  const p=koerper(e,s.t)
  for(let j=0;j<2;++j){
   const d=dist(neu[j],alt[j]),r=model.rigs[e.id].limbs[j]
   if(k===140)stopp=Math.max(stopp,d)
   ruck=Math.max(ruck,d)
   hub[j]=Math.max(hub[j],neu[j].y)
   const fort=(neu[j].x-alt[j].x)*dx+(neu[j].z-alt[j].z)*dz
   if(fort>.004&&spitze[j]===-1)spitze[j]=k
   if(k>10&&k<140&&d<.0005&&Math.abs(neu[j].y)<.008)fuss[j]++
   if(k>10&&k<140){
    const key=j?'L':'R'
    versatz=Math.max(versatz,len(p['leg'+key],punkt(r.knee)),len(p['foot'+key],r.fuss?punkt(r.fuss):punkt(r.knee,0,-.35,0)))
   }
  }
  breite=Math.min(breite,neu[0].x-neu[1].x)
  pelvis=Math.max(pelvis,Math.abs(model.rigs[e.id].body.position.x))
  alt=neu
 }
 assert(Math.abs(angle(e.yaw))<.00001)
 assert(dist(e,{x:8+1.925*dx,z:42+1.925*dz})<.001)
 console.log('Richtung',i*45,'Stopp / Spitze / Breite / Kniefehler cm',...[stopp,ruck,breite,versatz].map(v=>rund(100*v)),'Hub',hub.map(rund),'flach',fuss,'Start',spitze,'Töne',ton.length)
 if(gang){
  assert(stopp<.06&&ruck<.1&&breite>.095)
  assert(versatz<.002&&fuss.every(n=>n>15)&&hub.every(n=>n>.038)&&pelvis>.009)
  assert(ton.length>=2)
  if(i===2||i===6)assert(spitze[dx>0?0:1]<spitze[dx>0?1:0])
 }
}

// Am gleichen Mauerstück bleibt die KI auch mit weiterlaufendem Befehl blockiert.
{
 const {s,e,takt,ton}=hof()
 e.x=4.48
 assert(stand(s,e.x,0,e.z,.3)&&!stand(s,e.x-.02,0,e.z,.3))
 const alt=bild(s,e)
 let spitze=0
 for(let k=0;k<120;k++){
  const p=takt(-Math.PI/2,3.3)
  spitze=Math.max(spitze,...p.map((v,j)=>dist(v,alt[j])))
 }
 console.log('Mauer · 120 Takte, Versatz cm',rund(spitze*100),'Töne',ton.length)
 assert(ton.length===0&&e.walk<.001&&spitze<.002)
}
for(const grad of [90,-90,180,-180]){
 const {s,e,takt,ton}=hof()
 let alt=bild(s,e),hub=0,max=0
 for(let i=0;i<228;i++){
  const neu=takt(0,0,i<72?grad*Math.PI/180/72:0)
  hub=Math.max(hub,...neu.map(v=>v.y))
  max=Math.max(max,...neu.map((p,j)=>dist(p,alt[j])))
  alt=neu
 }
 console.log('Wende',grad,'Spitze / Hub cm',rund(max*100),rund(hub*100),'Töne',ton.length)
 if(gang){
  assert(hub>.04&&max<.07&&ton.length===0)
  assert(e.gang.fuesse.every(f=>f.flach&&f.nummer&&Math.abs(angle(f.yaw-e.yaw))<.6))
 }
}
// Gezielt aufgezogenes Profil am echten order, die Haltung ändert sich
// während des Laufens. Der Abfangschritt ist im Nachlauf enthalten.
for(const [art,tempo] of [['langsam',.72],['Sprint',4.2],['Wechsel',3.26],['Schild',1.65],['Hinken',1.65]]){
 const {s,e,takt,ton}=hof()
 if(art==='Schild')e.shield=true
 if(art==='Hinken'){e.limpUntil=3;e.limpSide=-1}
 let alt=bild(s,e),spitze=0,halt=0,min=2,flug=0,still,treffer=0
 for(let i=0;i<190;i++){
  const wechsel=art==='Wechsel',v=wechsel&&i<42?1.1:tempo
  if(wechsel)e.duck=THREE.MathUtils.clamp((i-71)/28,0,1)*.23
  const neu=takt(0,i<108?v:0)
  if(i===108)still={x:e.x,z:e.z}
  if(still)assert(dist(e,still)<1e-7)
  const d=Math.max(...neu.map((p,j)=>dist(p,alt[j])))
  spitze=Math.max(spitze,d)
  if(i>=108)halt=Math.max(halt,d)
  if(i<108&&neu.every((f,j)=>{
   const r=model.rigs[e.id].limbs[j],sohle=z=>r.fuss?punkt(r.fuss,0,-.093,z):punkt(r.knee,0,-.443,z)
   return Math.min(sohle(.054-.1575).y,sohle(.054+.1575).y)>.002
  }))flug++
  for(let j=0;j<2;j++){
   min=Math.min(min,neu[j].y)
   const r=model.rigs[e.id].limbs[j],p=koerper(e,s.t)
   treffer=Math.max(treffer,len(p[j?'legL':'legR'],punkt(r.knee)))
  }
  alt=neu
 }
 console.log(art,'Spitze / Halt / Minimum / Knie cm',...[spitze,halt,min,treffer].map(n=>rund(100*n)),'Flug',flug,'Töne',ton.length)
 if(gang){
  assert(e.gang.fuesse.every(f=>f.flach)&&treffer<.002&&min>-.012&&halt<.10)
  if(art==='Sprint')assert(flug>0)
 }
}
{
 const {s,e,takt}=hof()
 for(let i=0;i<68;i++)takt(.79,1.65)
 const vor=koerper(e,s.t)
 injure(s,e,999,vor.chest,'pistol',()=>{},{owner:'player',direct:true})
 const fall=ruhePose(e)
 assert(fall&&e.hp===0)
 const diff=Math.max(...['legL','legR','footL','footR'].map(k=>len(fall[k],vor[k])))
 console.log('Sturzübergabe · grösste Distanz cm',rund(100*diff))
 assert(diff<.04)
 bild(s,e)
}

// Drei vollständige Simulationsläufe mit identischen Eingaben, nur die
// Abtastung der Szene variiert. Nah/Fern und Pause dürfen die Pose nicht ändern.
const kamera=new THREE.PerspectiveCamera(67,16/9,.048,196)
function optik(e,entfernung){
 kamera.position.set(e.x,e.y+1.62,e.z+entfernung)
 kamera.lookAt(e.x,e.y+1.62,e.z)
 kamera.updateMatrixWorld()
 return {camera:kamera,viewHeight:720}
}
function matrix(s,e,abstand=3){
 bild(s,e,optik(e,abstand))
 const r=model.rigs[e.id]
 return [r.body,r.head,...r.limbs.flatMap(j=>[j.leg,j.knee,j.fuss??j.knee,j.wrist])].flatMap(o=>o.matrixWorld.elements)
}
function differenz(a,b){
 assert.equal(a.length,b.length)
 let max=0
 for(let j=0;j<a.length;j++)max=Math.max(max,Math.abs(a[j]-b[j]))
 return max
}
let vergleich
for(const hz of [30,60,120]){
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.difficulty='normal'
 const weg=zuerich(s),serie=[],ton=[]
 model.select(s)
 let doppelt=0,fern=0,abstand=0
 for(let k=1;k<=552;k++){
  step(s,weg.eingabe(s),dt,q=>{if(q.name==='step')ton.push([s.t,q.pos.x,q.pos.z])})
  if(k%(120/hz))continue
  const pose=matrix(s,e)
  if(k%4===0)serie.push(...pose)
  if(k===432){
   const d=karte(s.op).doors[e.klinke.id],offen=s.sw.doors[d.id].open
   const soll={x:d.x+d.w*(.39-.89*offen),y:d.y-d.h/2+1.08,z:d.z-(d.d+.105)*.5}
   abstand=len(soll,punkt(model.rigs[e.id].limbs[1].wrist))
   if(gang)assert(abstand<.012)
  }
  if(k%24===0){
   const vorher=JSON.stringify(e)
   doppelt=Math.max(doppelt,differenz(pose,matrix(s,e)))
   fern=Math.max(fern,differenz(pose,matrix(s,e,42)))
   assert.equal(model.rigs[e.id].lod,0)
   assert.equal(JSON.stringify(e),vorher)
  }
 }
 const zustand=JSON.stringify(e),zeit=s.t
 s.mode='paused'
 const halt=matrix(s,e)
 for(let j=0;j<15;j++)step(s,{},dt)
 assert.equal(zeit,s.t);assert.equal(zustand,JSON.stringify(e))
 assert(differenz(halt,matrix(s,e))<1e-8)
 vergleich??={serie,ton}
 const delta=differenz(serie,vergleich.serie)
 assert(ton.length>0);assert.deepEqual(ton,vergleich.ton)
 console.log(hz,'Hz · 138 gemeinsame Posen, Matrixdifferenz',delta,'doppelt',doppelt,'fern',fern,'Töne',ton.length,'Griff cm',rund(100*abstand))
 if(gang)assert(Math.max(delta,doppelt,fern)<1e-7)
}
if(gang){
 const s=newGame(false,'swiss01')
 s.difficulty='normal'
 for(let k=0;k<376;k++)step(s,{},dt)
 const raw=JSON.stringify(s),q=lesen(raw)
 assert(q)
 const e=q.enemies[2],alt=JSON.parse(raw)
 assert(e.gang.fuesse.some(f=>f.schwung))
 model.select(q)
 const pose=matrix(q,e)
 model.select(newGame(false,'swiss04'))
 model.select(s)
 assert(differenz(pose,matrix(s,s.enemies[2]))<1e-7)
 for(let k=0;k<178;k++){
  step(q,{},dt);step(s,{},dt)
  assert.deepEqual(q.enemies[2].gang,s.enemies[2].gang)
 }
 for(const w of alt.enemies)delete w.gang
 const frueher=lesen(JSON.stringify(alt))
 assert(frueher)
 step(frueher,{},dt)
 assert(frueher.enemies[2].gang)
 for(const fehler of [g=>g.fuesse.pop(),g=>g.fuesse[0].x+=5,g=>g.fuesse.find(f=>!f.boden).schwung.dauer=0]){
  const r=JSON.parse(raw);fehler(r.enemies[2].gang)
  assert(!lesen(JSON.stringify(r)))
 }
 const zeit=e.gang
 q.t+=.63;gang.gangStart(q)
 assert.notEqual(zeit,e.gang)
 assert(e.gang.fuesse.every(f=>f.boden))
 console.log('Laden im Schwung, 178 Folgetakte, Neuzuordnung, Zeitsprung und drei ungültige Zustände geprüft')
}
{
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.difficulty='normal'
 // Diese Probe misst den Gang während des erst nach dem Griff verfügbaren Fokus.
 s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 for(let k=0;k<337;k++)step(s,{},dt)
 s.energy=200
 model.select(s)
 let still=0,welt=0
 for(let k=0;k<144;k++){
  const t=s.t,alt=matrix(s,e),zustand=JSON.stringify(e.gang)
  step(s,{slowPress:k===0},dt)
  if(s.t===t){
   still++
   assert.equal(zustand,JSON.stringify(e.gang))
   assert(differenz(alt,matrix(s,e))<1e-7)
  }else{
   welt++
   if(gang)assert.equal(e.gang.t,s.t)
  }
 }
 console.log('Fokus · Welt / eingefroren',welt,still)
 assert(welt>0&&still>0)
}

// Zentrum des sichtbaren Kopfes bei Vorneigung und auf der Treppe.
// Der Strahl prüft nur die Körperkapseln ohne vorgeschaltete Raumgeometrie.
{
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.difficulty='normal'
 const lauf=zuerich(s)
 model.select(s)
 let n=0,max=0,summe=0,ausserhalb=0,verfehlt=0,huefte=0
 for(let k=1;!lauf.fertig(s)&&k<4000;k++){
  step(s,lauf.eingabe(s),dt)
  if(k%4)continue
  bild(s,e)
  const rig=model.rigs[e.id],h=punkt(rig.head),p=koerper(e,s.t),d=len(h,p.head)
  n++;summe+=d;max=Math.max(max,d)
  huefte=Math.max(huefte,len(punkt(rig.body),p.hip))
  if(d>.205)ausserhalb++
  const v={x:-Math.sin(e.yaw),y:0,z:Math.cos(e.yaw)}
  const start={x:h.x-3*v.x,y:h.y,z:h.z-3*v.z}
  if(schnitt(e,s.t,start,v,6)?.zone!=='head')verfehlt++
 }
 console.log('Zürich · Kopfproben',n,'Mittel / Max / Hüfte cm',...[summe/n,max,huefte].map(x=>rund(100*x)),'ausserhalb',ausserhalb,'Strahl verfehlt',verfehlt)
 assert(lauf.fertig(s)&&n>600)
 if(gang)assert(max<.08&&huefte<.06&&ausserhalb===0&&verfehlt===0)
}
if(gang){
 // Die Kamera dreht zurück zum inzwischen weitergelaufenen Schauspieler.
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.difficulty='normal'
 model.select(s)
 for(let i=0;i<355;++i)step(s,{},dt)
 const opt={...optik(e,10),spielansicht:true}
 kamera.rotateY(Math.PI);kamera.updateMatrixWorld()
 for(let i=0;i<32;i++){
  step(s,{},dt);model.update(s,dt,opt)
  assert.equal(model.rigs[e.id].root.visible,false)
 }
 const neu=bild(s,e,{...optik(e,10),spielansicht:true})
 const alle=bild(s,e)
 assert(neu.every((p,i)=>len(p,alle[i])<1e-6))
 console.log('32 Takte ausserhalb des Sichtfelds · identische Rückkehr')
}

if(gang){
 const {s,e,takt,ton}=hof()
 s.p.z=64
 for(let k=0;k<140;k++)takt(0,1.65)
 assert(ton.length===0&&e.gang.fuesse.every(f=>f.nummer>0))
 const gruppe=newGame(false,'swiss01')
 gang.gangStart(gruppe)
 const zeiten=gruppe.enemies.filter(e=>e.gang).slice(0,8).map(e=>gang.schrittMass(e,e.gang,1.65,0,1,false).takt)
 assert(zeiten.length===8&&new Set(zeiten).size>=6)
 console.log('Hörweite eingehalten, individuelle Schrittzeiten bei gleichem Tempo in ms',zeiten.map(t=>Math.round(t*1000)))
}
