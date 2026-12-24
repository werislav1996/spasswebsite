// Reale Fahrt mit Eingaben ab der vorhandenen Tal-Tür. Nur beim separaten
// Leerruf steht die Figur initial am jeweils anderen Bahnsteig.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {fahrtZiel,fahrtBlick,pruefeFahrt} from '../swiss-fahrt.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {aufgabe} from '../swiss-einsatz.js'
import {stand,len,angle,face,dist,clear} from '../space.js'
import {lokal,fahrzeugMasse,vorOrt} from '../swiss-fuhrpark.js'
const dir=process.argv[2],dt=1/120,m=karte('swiss09'),N=m.nodes
assert.equal(m.name,'Weisser Tod')
const seil=m.ways.find(w=>w.kind==='cable')
assert.equal(seil.w,3);assert.equal(seil.length,Math.hypot(402,136))
const zustand=s=>[s.sw.seat,s.sw.passed,s.sw.ride,s.sw.reserve,s.sw.konvoi,s.sw.vorrat,s.w.slots,s.p.hp,s.p.armor,s.sw.phase]
if(dir)for(const ort of ['platz','tal','berg','hotel','heli','flug']){
 const raw=readFileSync(join(dir,'alt-'+ort+'.json'),'utf8'),alt=JSON.parse(raw),neu=lesen(raw)
 assert(neu,ort)
 assert.deepEqual(zustand(neu),zustand(alt))
 assert(neu.sw.seat||stand(neu,neu.p.x,neu.p.y,neu.p.z,.32))
 console.log('Altstand',ort,neu.sw.seat,neu.sw.phase,aufgabe(neu)[0])
}
function start(){
 const s=newGame(false,m.id)
 s.difficulty='normal'
 for(const e of s.enemies)e.drillAbsent=true
 return s
}
const kabine=s=>s.sw.ride.flotte.find(v=>v.id==='gondel')
const tick=(s,i={})=>step(s,i,dt,()=>{})
const pos=q=>[q.x,q.y,q.z]
const s=start(),v=kabine(s),p=s.p
Object.assign(p,{x:-.25,z:2.69,yaw:Math.PI/2,pitch:0})
for(let j=0;j<60;j++)tick(s)
assert(!s.sw.seat&&v.door===1)
if(dir)writeFileSync(join(dir,'tuer.json'),JSON.stringify(s))
const {w,h,d}=fahrzeugMasse('gondel')
const ausserhalb=m.solids.filter(b=>b.x+b.w/2>=-d/2&&b.x-b.w/2<=402+d/2&&Math.abs(b.z)<(b.d+w)/2)
function nordfenster(s){
 const v=kabine(s),ziel={x:560,y:147.65,z:-10}
 for(let i=0;i<360&&v.x<401.8;i++){
  const a=fahrtBlick(s,m)
  tick(s,{x:-1,dx:angle(face(a,ziel)-s.p.yaw),dy:Math.atan2(ziel.y-a.y,dist(a,ziel))-s.p.pitch})
 }
 const a=fahrtBlick(s,m)
 assert(v.state==='fahrt'&&a.z<-.99)
 const frei=[560,579].map(x=>clear(s,a,{...ziel,x},.01,true))
 console.log('Nordfenster',pos(a),frei)
 assert(frei.every(Boolean))
 if(dir)writeFileSync(join(dir,'nordfenster.json'),JSON.stringify(s))
}
for(let n=0;n<2;n++){
 const t=s.t
 assert.equal(fahrtZiel(s,m).aktion,'ein')
 tick(s,{use:true})
 const ecken=new Set()
 let fahrt,halt,ende,abstand=Infinity
 for(let j=0;j<120*56&&s.sw.seat;j++){
  const ziel=fahrtZiel(s,m)
  if(v.state==='fahrt'){
   const heli=s.sw.ride.flotte.find(q=>q.id==='heli')
   const kommt=id=>vorOrt(s.sw.konvoi.find(q=>q.id==='swiss09/'+id))
   assert(!kommt('R3'))
   assert.equal(kommt('leitung'),!!n||v.meter>=145)
   assert.equal(vorOrt(heli),!!n||v.meter>=222)
   if(!fahrt&&n)console.log('Rückfahrt, gemeinsamer Zieltext',aufgabe(s)[0])
   fahrt??=s.t
   if(!n&&v.x>385&&v.x<385.07)nordfenster(structuredClone(s))
   const rel=lokal(v,p)
   assert(Math.abs(rel.x)<=1.061&&rel.z>=-.941&&rel.z<=1.201)
   assert(Math.abs(rel.y-.075)<.001)
   if(Math.abs(rel.x)>1.05&&(rel.z<-.93||rel.z>1.19))ecken.add(Math.sign(rel.x)+'/'+Math.sign(rel.z))
   for(const b of ausserhalb){
    if(Math.abs(v.x-b.x)>=(d+b.w)/2)continue
    const a=Math.max(b.y-b.h/2-v.y-h,v.y-b.y-b.h/2)
    assert(a>=-.02,'Kabinenhülle '+b.kind+' '+b.id+' '+pos(v))
    abstand=Math.min(abstand,a)
   }
   assert(!ziel&&!v.door)
  }
  if(v.state==='halt'){
   halt??=s.t
   if(v.door<.96)assert(!ziel)
  }
  if(ziel){assert.equal(ziel.aktion,'aus');assert(v.state==='halt'&&v.door>=.96);ende=s.t}
  const t1=s.t-(fahrt||s.t)
  // Vier Ecken, zweimal drehen, dann zur Scheibe mit Blick über die Südschulter.
  const i=Math.floor(t1/3)%4
  const blick=t1>17&&t1<39?{x:164,y:54,z:132}:t1>39?{...m.oberalpAuto,y:137}:null
  const a=fahrtBlick(s,m),dx=blick?angle(face(a,blick)-p.yaw):angle(v.yaw-p.yaw)
  const dy=blick?Math.atan2(blick.y-a.y,dist(a,blick))-p.pitch:-p.pitch
  if(dir&&!n&&v.state==='fahrt'&&v.x>401.88&&v.x<401.96)writeFileSync(join(dir,'wagen.json'),JSON.stringify(s))
  tick(s,{use:!!ziel,dx,dy,x:t1<15?(i<2?1:-1):0,z:t1<15?(i===0||i===3?1:-1):0})
 }
 assert.equal(ecken.size,4);assert(s.sw.passed.gondel&&!s.sw.passed.heli&&!s.sw.seat)
 assert(stand(s,p.x,p.y,p.z,.32)&&pruefeFahrt(s,m))
 console.log(n?'Rückfahrt':'Bergfahrt',{ecken:[...ecken],weg:seil.length,fahrt:halt-fahrt,tuer:ende-halt,gesamt:s.t-t,
  ausstieg:pos(p),überlappendeGrundrisse:ausserhalb.length,abstand:Number.isFinite(abstand)?abstand:null,ziel:aufgabe(s)[0]})
}
const ruf=start(),r=kabine(ruf)
for(const ort of [N.Bergperron,N.Talperron]){
 Object.assign(ruf.p,{x:ort.x,y:ort.y,z:2.65})
 tick(ruf) // Die Ortsphase wechselt beim Betreten, vor dem leeren Ruf.
 const vorher=pos(ruf.p),phase=ruf.sw.phase
 assert.equal(fahrtZiel(ruf,m)?.aktion,'ruf')
 tick(ruf,{use:true})
 assert.equal(r.state,'ruf')
 let dauer=0
 for(;dauer<120*55&&(r.state==='ruf'||r.door<1);dauer++){
  if(r.speed>0)assert.equal(r.door,0)
  assert(!ruf.sw.seat&&!ruf.sw.passed.gondel)
  tick(ruf)
 }
 assert(len(r,ort)<.001&&r.door===1&&r.state==='bereit')
 assert.deepEqual(pos(ruf.p),vorher)
 assert.equal(ruf.sw.phase,phase)
 assert.equal(fahrtZiel(ruf,m)?.aktion,'ein')
 console.log('Leer',ort.name,dauer*dt,vorher,ruf.sw.passed)
}
