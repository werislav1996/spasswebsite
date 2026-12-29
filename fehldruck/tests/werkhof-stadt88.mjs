// Unabhängige Abnahme mit echter Werkhof-Geometrie und den Spielfunktionen.
// Die alten Dach- und Ringtests prüfen ausserdem jeden Treppenlauf und jede
// Kolonne gegen den gesamten, erweiterten Grundriss.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {werkhofStart,hofSchritt,starten} from '../werkhof.js'
import {werkhof,hofBoden,tore,hqHoehe} from '../werkhof-plan.js'
import {orte88,leitern88,schacht88,stege88,verteiler88,trassen88,bodenTempo88} from '../werkhof-stadt88.js'
import {stand,clear,obstacle,move,wall} from '../space.js'
import {trasseFrei88} from '../werkhof-ereignisse88.js'
import {impact,blastDamage} from '../environment.js'
import {durchbruch} from '../werkhof-wege81.js'
import {nachbrand} from '../werkhof-brand82.js'
import {loeschen85} from '../werkhof-abwehr85.js'
import {verkehr84} from '../werkhof-bezirke84.js'
import {sichern,fortsetzen,auspacken} from '../werkhof-stand.js'

const neu=()=>werkhofStart(newGame(),53),s=neu(),ton=new Set()
const emit=e=>{if(e.type==='sound')ton.add(e.name)}
const nah=(a,b)=>assert(Math.abs(a-b)<.001,a+' ≠ '+b)
function stelle(s,x,y,z){
 assert(stand(s,x,y,z),JSON.stringify([x,y,z]))
 nah(hofBoden(x,z,y,s.damage,s.hof),y)
 Object.assign(s.p,{x,y,z,ground:true,vy:0})
}
function gehe(s,x,z){
 const p=s.p,n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)*10))
 const dx=(x-p.x)/n,dz=(z-p.z)/n
 for(let i=0;i<n;i++)move(s,p,dx,dz)
 nah(p.x,x);nah(p.z,z)
}
function f(s,key){
 const q=focus(s)
 assert.equal(q?.key,key,JSON.stringify([s.p.x,s.p.y,s.p.z,q?.text]))
 step(s,{use:true},1/60,emit)
}
function fahre(x,y,z){
 s.hof.bis=s.hof.zeit+60
 f(s,'schacht85');assert(s.hof.fahrt84)
 for(let i=0;i<350&&s.hof.fahrt84;i++)step(s,{},1/60,emit)
 step(s,{},1/60,emit)
 nah(s.p.x,x);nah(s.p.y,y);nah(s.p.z,z)
 assert(s.p.ground)
}
assert.equal(new Set(orte88.map(q=>q.id)).size,12)
assert.equal(leitern88.length,11)
for(const {x,z,n,y=0,w,d,id} of orte88){
 stelle(s,x,y,z)
 if(y)continue
 for(let i=1;i<=n;i++)stelle(s,x,i*4,z)
 assert(n*4<hqHoehe)
 for(const a of [-1,0,1])for(const b of [-1,0,1]){
  const auge={x:x+a*(w/2-.42),z:z+b*(d/2-.42),y:n*4+1.72}
  for(const gruppe of Object.values(tore)){
   const verdeckt=(u,v)=>[.22,1.92].every(y=>!clear(s,auge,{x:u,z:v,y},.03,true))
   assert(gruppe.every(([x,z])=>verdeckt(x,z)),JSON.stringify([id,auge,gruppe]))
   assert(gruppe.some(([x,z])=>verdeckt(x-.44,z)&&verdeckt(x+.44,z)),JSON.stringify([id,auge,gruppe]))
  }
 }
}
for(const {x,z,y,oben} of leitern88){
 stelle(s,x,0,z)
 fahre(oben,y,z);fahre(x,0,z)
}
stelle(s,schacht88.x,0,schacht88.z)
fahre(schacht88.x,-3.2,schacht88.z)
gehe(s,-87,-119);gehe(s,-87,-111);gehe(s,-40,-111)
for(const [l,r,a,b,y] of stege88){
 const x=(l+r)/2,z=(a+b)/2,quer=r-l>b-a
 stelle(s,quer?l-.7:x,y,quer?z:a-.7)
 gehe(s,quer?r+.7:x,quer?z:b+.7);nah(s.p.y,y)
}
const kaputt=(s,b,id='grenade')=>impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id,damage:b.feste},emit)
const koerper=q=>werkhof.bruch.find(t=>t.damageId===q.damageId)
for(const q of trassen88){
 const a=neu(),h=a.hof
 const {x,z,id,dx,dz,damageId}=q,p={x,y:1,z}
 assert.equal(wall(a,p,{x:0,y:-1,z:0},2).body.damageId,damageId)
 assert(trasseFrei88(a,id))
 blastDamage(a,p,emit,9,3)
 assert(!trasseFrei88(a,id))
 assert(h.krater88?.length===1)
 const umweg=durchbruch(a,{front:['Nord','West','Ost','Süd'][id],etappe:[1,2,3,1][id],weg:0})
 assert(umweg.length>3)
 for(const [u,v] of umweg.slice(0,2))assert(stand(a,u,0,v,.46),JSON.stringify([id,u,v]))
 stelle(a,x-(dz?4:0),0,z-(dx?4:0))
 f(a,'flicken88')
 assert.equal(h.geld,820);assert(trasseFrei88(a,id))
 assert(!a.damage[damageId]);assert.equal(h.krater88.length,0)
}
for(const q of verteiler88){
 const a=neu()
 kaputt(a,koerper(q));assert.equal(a.hof.netzAus88,1<<q.ort)
 if(q.ort===3){
  const p={x:20,y:-3.2,z:102}
  assert(a.hof.flut88&&bodenTempo88(a.hof,p)<.6)
 }
 stelle(a,q.x,0,q.z+1.5)
 f(a,'flicken88')
 assert.equal(a.hof.netzAus88,0);assert.equal(a.hof.geld,910)
}
{
 const a=neu(),h=a.hof
 assert(starten(a))
 a.p.hp=33
 const {x,z}=orte88[0]
 stelle(a,x+7.6,0,z+5.3)
 f(a,'klinik88')
 assert.equal(a.p.hp,93);assert.notEqual(focus(a)?.key,'klinik88')
}
// Ein brennendes Leitungsfeld entzündet sein Nachbarfeld, danach bricht
// die Dachmitte weg. Ein gelöschtes Feld darf das nicht mehr auslösen.
for(const loeschen of [true,false]){
 const a=neu(),b=werkhof.bruch.find(b=>b.typ88==='feld')
 kaputt(a,b,'flamer')
 nachbrand(a,emit)
 if(loeschen)assert.equal(loeschen85(a,b,8),1)
 for(let i=1;i<=8;i++){a.hof.zeit=i;nachbrand(a,emit)}
 assert.equal(a.hof.wracks.length,loeschen?1:2)
 const {x,z}=orte88[0]
 nah(hofBoden(x,z,8,a.damage,a.hof),loeschen?8:4)
}
{
 const a=neu(),b=werkhof.bruch.find(q=>q.typ88==='dach')
 const wache={x:b.x,y:b.high,z:b.z,rolle:'infanterie',hp:100,befehl:'halten'}
 a.hof.soldaten87.push(wache)
 kaputt(a,b)
 a.t=.38;nachbrand(a,emit);assert(wache.y<8&&wache.y>4)
 a.t=1.5;nachbrand(a,emit)
 assert.equal(wache.y,4);assert.equal(wache.basis.y,4)
 stelle(a,b.x+5,8,b.z);f(a,'flicken88')
 assert(obstacle(a,b));assert.equal(hofBoden(b.x,b.z,8,a.damage,a.hof),8)
}
{
 const a=neu(),h=a.hof,alt=h.mobil84.slice(2).map(({x,z})=>({x,z}))
 assert.equal(alt.length,5)
 for(const p of alt){
  const b=neu()
  Object.assign(b.p,{x:p.x+12,y:0,z:p.z+9})
  for(let j=0;j<75;j++)verkehr84(b,1/30,emit)
 }
 assert(ton.has('hofSchiff88')&&ton.has('hofRangieren88')&&ton.has('hofWagen88'))
 for(let j=0;j<16*30;j++)verkehr84(a,1/30,emit)
 for(const [i,p] of alt.entries()){
  const b=h.mobil84[i+2]
  assert(Math.hypot(b.x-p.x,b.z-p.z)>15,b.art88)
  assert(!stand(a,b.x,0,b.z))
 }
}
// Alle neuen Träger, auch die gruppierten Stufen, mit einer einzigen
// Orts-ID sichern. Ungültige Trichter dürfen den Spielstand nicht laden.
{
 const a=neu(),h=a.hof
 const teile=werkhof.bruch.filter(q=>q.typ88||q.stufe84)
 for(const b of teile){
  kaputt(a,b);assert(!obstacle(a,b),b.damageId)
 }
 for(let j=0;j<25;j++)blastDamage(a,{x:-142+10*j,y:.42,z:125},emit,8,3)
 assert.equal(h.krater88.length,16)
 const daten=new Map()
 globalThis.localStorage={getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)}
 assert(starten(a));h.lauf=h.plan.menge
 hofSchritt(a,1/60,emit)
 assert.equal(sichern(a),'gespeichert')
 const geladen=fortsetzen()
 for(const q of teile)assert(!obstacle(geladen,q),q.damageId)
 assert.equal(geladen.hof.netzAus88,15)
 assert.deepEqual(geladen.hof.krater88,h.krater88)
 const stand=JSON.parse([...daten.values()].find(v=>v.includes('bauschaden')))
 stand.hof.krater88=[{x:999,z:2,r:5}]
 assert(!auspacken(JSON.stringify(stand)))
 delete stand.hof.krater88
 assert(auspacken(JSON.stringify(stand)))
}
assert(ton.has('hofStadtbau88')&&ton.has('hofBogen88')&&ton.has('hofEinsturz88'))
console.log('8.8b · 12 Orte, U3, 11 Leitern, 5 Stege, 4 Umleitungen, Netze, Versorgung, Brände, Einstürze, Verkehr und Spielstände geprüft')
