// Die Proben laufen im regulären Spielzustand. Figuren werden nur für
// die unmittelbaren Nahbereichsproben an den jeweiligen Abzweig gestellt.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {hofAuftrag,hofSchritt,werkhofStart,starten} from '../werkhof.js'
import {routen,umgehen,hausroute} from '../werkhof-wege81.js'
import {plan,platz} from '../werkhof-wellen.js'
import {werkhof,hqEtagen} from '../werkhof-plan.js'
import {kreuzung} from '../werkhof-fahrzeuge.js'
import {deckungNeu} from '../werkhof-basis82.js'
import {sturmbild} from '../werkhof-sturmbild83.js'
import {stand} from '../space.js'
import './anwesenheit.mjs'

const dt=1/30,still=()=>{}
const neu=()=>{
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=26;h.plan=plan(31,26)
 Object.assign(s.p,{x:1,y:12.26,z:10})
 assert(starten(s));h.lauf=h.plan.menge
 return s
}
function ein(s,id,auftrag={}){
 const h=s.hof
 h.naechste=0
 h.nach.push({id,front:'Nord',weg:1,sabotage:true,platz:0,ab:h.zeit,...auftrag})
 hofSchritt(s,dt,still)
 const e=id==='transportheli'?h.wagen.at(-1):s.enemies.at(-1)
 assert.equal(e.typ,id)
 return e
}
for(let n=1;n<=40;n++){
 const p=plan(31,n)
 for(let k=0;k<p.menge;k++){
  const a=platz(p,k)
  assert.equal(a.trupp84,n<9?null:Math.floor(k/2))
  if(a.leiter84)assert(n>=15&&a.sabotage&&!a.steg)
 }
}
const gruppe=new THREE.Group(),zeichne=sturmbild(gruppe)
const {cast}=await import('../actors.js')
const kamera=new THREE.PerspectiveCamera(67,16/9,.048,196)
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
let figuren
function pose(s,e){
 if(!figuren)figuren=cast(new THREE.Scene(),bilder,s)
 else figuren.select(s)
 kamera.position.set(e.x,e.y+1.3,e.z+2)
 kamera.lookAt(e.x,e.y+1,e.z);kamera.updateMatrixWorld()
 figuren.update(s,dt,{camera:kamera,viewHeight:648})
 const r=figuren.rigs[e.id]
 assert(r.root.visible&&r.actor===e&&!r.weapon.visible&&!r.shield.visible)
 r.root.updateWorldMatrix(true,true)
 for(const j of r.limbs)for(const teil of [j.fuss,j.knee,j.wrist]){
  assert(teil.matrixWorld.elements.every(Number.isFinite))
 }
}
function leiter(s,a){
 const front=a<0?'West':'Ost'
 const e=ein(s,'pionier',{front,leiter84:true})
 Object.assign(e,{x:12*a,z:7,y:0,etappe:routen[front][1].length-2})
 return e
}
for(const a of [-1,1])for(const ebene of [0,1]){
 const s=neu(),h=s.hof,e=leiter(s,a),ton=new Set()
 if(!ebene)s.damage['hof-glas-'+8*a+'_10.925']={level:1}
 let durchstieg=false
 for(let i=0;i<40/dt&&h.hp===1000;i++){
  step(s,{},dt,q=>ton.add(q.name))
  if(e.hang83&&!durchstieg&&s.t-e.hang83.start>1){
   durchstieg=true
   pose(s,e)
   assert(e.hang83.einstieg84)
   assert.equal(e.hang83.y,ebene?hqEtagen[1]:0)
   if(ebene){
    zeichne(s,s.p,{})
    let teile=0
    for(const m of gruppe.children){
     assert(m.count<=m.instanceMatrix.count)
     assert(m.instanceMatrix.array.subarray(0,16*m.count).every(Number.isFinite))
     teile+=m.count
    }
    assert(teile>=20)
   }
  }
 }
 assert(durchstieg&&e.haus&&!e.hang83)
 assert(ton.has('hofVormarsch')&&ton.has(ebene?'hofLeiter':'metal'))
 assert.equal(h.hp,915)
}
{
 const s=neu(),e=leiter(s,-1)
 s.hof.versorgung.bauten.push({art:'stahl',x:-6.55,y:hqEtagen[1],z:12.17,grundwinkel:0,rest:50})
 deckungNeu(s.hof)
 hofAuftrag(s,e,dt,still)
 assert(!e.anlauf84&&e.etappe===routen.West[1].length-1)
}
{
 // Ein geschlossener Panzerladen sperrt selbst ein zerschossenes
 // Glasfenster. Statt durch den Laden muss der Pionier über den 1. Stock.
 const s=neu(),e=leiter(s,-1),h=s.hof
 s.damage['hof-glas--8_10.925']={level:1}
 h.maxHp=h.hp=7500
 h.quartier84={tore:{west:168,w1:96,o2:96}}
 for(let i=0;i<40/dt&&h.hp===7500;i++){
  step(s,{},dt,still)
  if(e.hang83)assert.equal(e.hang83.y,hqEtagen[1])
 }
 assert.equal(h.hp,7415)
 assert.deepEqual(h.quartier84.tore,{west:168,w1:-1,o2:-1})
}
{
 const s=neu(),e=leiter(s,-1)
 for(let i=0;i<15/dt&&e.y<2;i++)step(s,{},dt,still)
 assert(e.hang83?.einstieg84)
 e.stun=s.t+1.4
 for(let i=0;i<2/dt&&e.hang83;i++)step(s,{},dt,still)
 assert(!e.hang83&&!e.haus&&e.x< -8&&e.y===0&&stand(s,e.x,e.y,e.z))
 assert(e.umweg&&!e.leiter84)
}
{
 const s=neu(),e=leiter(s,1),h=s.hof
 s.damage['hof-glas-8_10.925']={level:1}
 h.maxHp=h.hp=4000
 for(let i=0;i<12/dt&&!e.hang83;i++)step(s,{},dt,still)
 assert.equal(e.hang83.y,0)
 h.quartier84={tore:{ost:168}}
 for(let i=0;i<2/dt&&e.hang83;i++)step(s,{},dt,still)
 assert(!e.hang83&&!e.haus&&e.x>8&&e.y===0)
}
// Die beiden Anflugkorridore samt der realen Fahrzeugkonturen prüfen.
// Beide Trupps müssen über den Nachbarsteg im Haus ankommen.
{
 const s=neu(),h=s.hof,west=ein(s,'transportheli'),ost=ein(s,'transportheli')
 assert(west.dach84&&!west.ostflug&&ost.dach84&&ost.ostflug)
 west.waffenausfall=ost.waffenausfall=true
 for(let i=0;i<65/dt&&h.hp===1000;i++){
  step(s,{},dt,still)
  assert(!kreuzung(west.box,ost.box,0))
  if(i%3===0)for(const v of h.wagen){
   const q=v.box
   assert(!werkhof.solids.some(b=>b.y-b.h/2<q.high&&b.y+b.h/2>q.low&&
    Math.abs(b.x-v.x)<(b.w+q.w)/2&&Math.abs(b.z-v.z)<(b.d+q.d)/2))
  }
 }
 assert.equal(h.hp,915)
 assert.equal(s.enemies.length,2)
 assert(s.enemies.every(e=>e.vomDach84&&e.rang.name==='Dachkommando'&&e.haus&&!e.hang83))
}
{
 const s=neu(),v=ein(s,'transportheli')
 v.waffenausfall=true
 s.hof.versorgung.bauten.push({art:'sack',x:-31,y:6.28,z:-2.3,rest:65,zeit:0})
 for(let i=0;i<30/dt;i++){
  step(s,{},dt,still)
  assert(v.y>=15)
 }
 assert(v.gelandet&&s.hof.rufe===0&&!s.enemies.length)
}
{
 const s=neu(),a=ein(s,'pionier',{trupp84:2}),b=ein(s,'patrol',{trupp84:2,sabotage:false})
 Object.assign(a,{x:-1,z:-11});Object.assign(b,{x:1,z:-12})
 b.stun=s.t+.2
 hofAuftrag(s,a,dt,still)
 assert(!a.sammeln84&&!b.freigabe84)
 s.t=s.hof.zeit=.3
 hofAuftrag(s,a,dt,still)
 assert(a.signalAt===s.t&&a.sammeln84>s.t&&b.deckt84>s.t)
 s.t=s.hof.zeit=1
 hofAuftrag(s,a,dt,still)
 assert(a.freigabe84)
}
// Beim Sichern und Rückwärtsgehen darf der Blick keine verborgene
// Spielerbewegung nachzeichnen. Beide Wege sind von der gleichen
// Rauchladung verdeckt, danach kann die Wache regulär wieder zielen.
for(const rueckzug of [false,true]){
 const s=neu()
 Object.assign(s.p,{x:0,y:0,z:-21})
 const e=ein(s,'patrol',{sabotage:false})
 assert(!e.dach)
 Object.assign(e,{x:0,y:0,z:-15,yaw:0})
 if(rueckzug)e.hp=20
 else Object.assign(e,{deckt84:s.t+2.3,sicherung84:{x:1,z:-18}})
 s.clouds.push({x:0,y:1.55,z:-17,until:s.t+3,rauch:true})
 function spur(vorzeichen){
  const kopie=structuredClone(s),q=kopie.enemies[e.id],punkte=[]
  for(let i=0;i<30;i++){
   kopie.t=kopie.hof.zeit=(i+1)*dt
   Object.assign(kopie.p,{x:vorzeichen*(i+1)*.1,y:0,z:-21})
   hofAuftrag(kopie,q,dt,still)
   assert(!q.visible&&!q.wind)
   punkte.push([q.x,q.z,q.yaw])
  }
  if(rueckzug)assert(q.rueck84&&q.z< -16)
  else{
   kopie.clouds=[]
   hofAuftrag(kopie,q,dt,still)
   assert(q.visible&&!q.deckt84)
  }
  return punkte
 }
 assert.deepEqual(spur(1),spur(-1))
}
for(const art of ['turm','flamme','rakete','zaun','reparatur','foerderer','koeder','flutlicht']){
 const s=neu(),e=ein(s,'techniker'),b={art,x:0,y:0,z:-11,rest:5,zeit:0}
 s.hof.versorgung.bauten.push(b)
 Object.assign(e,{x:0,y:0,z:-18})
 for(let i=0;i<3/dt&&!b.ausBis83;i++){
  s.t=s.hof.zeit=i*dt;hofAuftrag(s,e,dt,still)
 }
 assert(e.z> -16&&b.ausBis83===s.hof.zeit+8,art)
}
{
 const s=neu(),a=ein(s,'sanitaeter'),b=ein(s,'patrol'),ton=new Set()
 s.t=s.hof.zeit=2.5
 Object.assign(a,{x:-2,y:0,z:-9.5})
 Object.assign(b,{x:-2,y:0,z:-8,hp:17,hit:2.4,lastSeen:2.35,goal:{...s.p}})
 hofAuftrag(s,a,dt,q=>ton.add(q.name))
 assert(b.rescuedBy===a.id&&a.assisting===b.id&&ton.has('hofBergung'))
 for(let i=0;i<108;i++)step(s,{},dt,still)
 assert(b.rescuedBy==null&&a.assisting==null&&b.wasDragged&&b.verbandAt&&b.z< -10)
}
{
 const s=neu(),e=ein(s,'patrol')
 Object.assign(e,{x:0,y:0,z:-16,hp:20})
 hofAuftrag(s,e,dt,still)
 assert(e.rueck84&&e.z< -16)
 for(let i=0;i<2.5/dt;i++){
  s.t=s.hof.zeit=i*dt;hofAuftrag(s,e,dt,still)
 }
 assert(!e.rueck84&&e.zurueck84)
}
{
 const s=neu(),e={generation:1},weg=[[0,1]]
 const b={art:'turm',x:0,y:0,z:1,rest:5}
 s.hof.versorgung.bauten.push(b)
 assert(umgehen(s,e,weg))
 b.ausBis83=s.hof.zeit+8
 assert(!umgehen(s,e,weg))
 const tore={nord:168,west:168,o0:96}
 s.hof.quartier84={tore}
 assert.equal(umgehen(s,e,weg).at(-1)[0],6)
 const route=hausroute(e,[[6,7]],s.hof)
 assert(route.route[route.treppe][0]<0)
 tore.ost=168
 assert(!umgehen(s,e,weg))
}
console.log('8.4 · Fenster, Leiter, Abbruch, zwei Landeplätze, Trupps, Flanken, Bergung, Rückzug und acht elektronische Ziele bestanden')
