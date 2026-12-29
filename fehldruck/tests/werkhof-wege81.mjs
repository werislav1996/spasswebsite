// Zufahrten und Flanken im Werkhof West. Die Stellung wird während
// des Anmarschs verändert, die Figuren benutzen die echte Wegsuche.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {clear,dist,eyes} from '../space.js'
import {gangStart,gangSchritt} from '../gang.js'
import {werkhofStart,starten,hofAuftrag,hofSchritt} from '../werkhof.js'
import {plan,platz,richtungen} from '../werkhof-wellen.js'
import {tore,dachflanken,hqHoehe,hqEtagen} from '../werkhof-plan.js'
import {routen,vorschau} from '../werkhof-wege81.js'

const dt=1/30,still=()=>{}
const neu=n=>{
 const s=werkhofStart(newGame(),31)
 Object.assign(s.hof,{welle:n,plan:plan(31,n)})
 assert(starten(s))
 return s
}
for(const seed of [0,31,342718,4294967295])for(let n=1;n<=30;n++){
 const p=plan(seed,n),fronten=p.fronten
 assert.equal(p.richtung,fronten[0])
 assert.equal(fronten.length,new Set(fronten).size)
 if(n<=4)assert.deepEqual(fronten,[richtungen[n-1]])
 else if(n===5)assert.equal(fronten.length,2)
 else if(n<10)assert([2,3].includes(fronten.length))
 else if(n%5===0)assert.equal(fronten.length,4)
 else assert([3,4].includes(fronten.length))
 const gruppe=Array.from({length:p.menge},(_,k)=>platz(p,k))
 assert.deepEqual([...new Set(gruppe.map(a=>a.front))],fronten)
 for(const front of fronten){
  const trupp=gruppe.filter(a=>a.front===front)
  const wege=new Set(trupp.map(a=>a.weg))
  assert.equal(wege.size,n<=4?2:routen[front].length)
  if(n<=4)assert.equal(trupp.filter(a=>a.weg===0).length,p.menge/2)
 }
}
for(const [n,x,z] of [[1,-7,-130],[2,-160,-16],[2,-160,1],[3,160,18],[3,160,1],[4,-45,130]]){
 const s=neu(n)
 Object.assign(s.p,{x,y:0,z})
 hofSchritt(s,dt,still)
 const e=s.enemies[0]
 assert(e&&e.front===richtungen[n-1]&&dist(e,s.p)>=10,[n,x,z])
 for(const y of [.22,1.92])assert(!clear(s,eyes(s.p),{x:e.x,y,z:e.z},.03,true))
}
// Auch mit allen Startplätzen belegt wechselt kein Gegner unbemerkt die Front.
for(let n=1;n<=4;n++){
 const s=neu(n),h=s.hof,front=richtungen[n-1],anzahl=tore[front].length
 function antritt(){
  h.zeit=s.t=h.naechste
  hofSchritt(s,dt,still)
 }
 for(let i=0;i<=anzahl;i++)antritt()
 assert.equal(h.lauf,anzahl)
 s.enemies[0].hp=0;antritt()
 assert.equal(h.lauf,anzahl+1)
 assert(s.enemies.every(e=>e.front===front))
}
function trupp(front,weg,typ='watch'){
 const s=neu(10),h=s.hof
 h.nach.push({id:typ,front,weg,platz:0,sabotage:typ==='watch',ab:0})
 hofSchritt(s,dt,still)
 const e=s.enemies[0]
 assert.equal(e.front,front)
 return {s,h,e}
}
function laufen(front,weg,sperre,tuer){
 const {s,h,e}=trupp(front,weg),posten=h.versorgung.posten
 assert.equal(vorschau(s,front,weg),routen[front][weg])
 let passiert=false
 const etagen=new Set()
 // Zum 8.1-Anmarsch kommen jetzt drei Treppen und zwei Podestquerungen.
 for(let i=0;i<94/dt&&h.hp===1000;i++){
  if(i===30){
   if(sperre==='alle')for(const q of Object.values(posten))q.halt=100
   else if(sperre)posten[sperre].halt=100
   if(tuer){
    s.damage['hof-'+tuer]={level:1}
    assert.notEqual(vorschau(s,front,weg),routen[front][weg])
   }
  }
  s.t+=dt;h.zeit=s.t
  hofAuftrag(s,e,dt,still)
  for(const y of hqEtagen)if(Math.abs(y-e.y)<1e-6)etagen.add(y)
  if(tuer)passiert||=tuer==='lager'?Math.abs(e.x-38)<.2&&e.z>4&&e.z<7:
    Math.abs(e.z-43)<.2&&Math.abs(e.x-(tuer.endsWith('links')?-59.5:-56.5))<1.5
  assert(!e.fest&&!e.escaped,[front,weg,sperre,tuer,e.x,e.z])
 }
 assert.equal(h.hp,915,[front,weg,sperre,tuer,e.etappe,e.x,e.z])
 assert.deepEqual([...etagen],hqEtagen)
 assert(Math.abs(e.y-hqHoehe)<1e-6)
 assert.equal(h.drohung,e.z>8?'Westtreppe':'Osttreppe')
 if(sperre==='alle')assert(Object.values(posten).some(q=>q.halt===0))
 else if(sperre)assert(e.flanke&&posten[sperre].halt===100)
 if(tuer)assert(passiert,tuer)
}
for(const [front,wege] of Object.entries(routen)){
 assert.equal(wege.length,4)
 for(const [weg,folge] of wege.entries()){
  laufen(front,weg)
  const x=folge.at(-1)[0]
  if(weg<2)laufen(front,weg,!x?'Nord':x<0?'West':'Ost')
 }
}
laufen('Nord',0,'alle')
laufen('Süd',0,null,'spedition-links')
laufen('Süd',0,null,'spedition-rechts')
laufen('Ost',1,null,'lager')
// Auf den Aussentreppen fand der frühere Wechsel in den Sprint statt,
// obwohl die Füsse noch in der Schrittfolge für die Treppe waren.
for(const [front,weg] of Object.entries(dachflanken)){
 const {s,e}=trupp(front,2,'fernwache')
 Object.assign(s.p,{x:77,z:-42})
 assert(e.dach&&e.flankendach)
 let oben=false
 for(let i=0;i<75/dt&&e.dach;i++){
  gangStart(s);s.t+=dt;hofAuftrag(s,e,dt,still);gangSchritt(s,dt,still)
  oben||=e.etappe===weg.length&&e.y>=4
  for(const f of e.gang.fuesse)assert(dist(e,f)<.82,[front,s.t,dist(e,f)])
 }
 assert(oben&&!e.dach&&e.y<.05&&!e.escaped)
}
console.log('Werkhof 8.1 · Fronten, verdeckte Zugänge, 16 Bodenwege, 3 Durchbrüche, Sperren und beide Dachflanken bestanden')
