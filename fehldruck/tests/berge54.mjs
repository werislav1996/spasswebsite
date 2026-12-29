// node tests/berge54.mjs — Nebenwege und neue Achsen, in beiden Richtungen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {stand} from '../space.js'
import {floorAt} from '../layout.js'
import {karte} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {bildBerge54} from '../swiss-berge54.js'
import {frachtFrei54} from '../swiss-schattenried-feld.js'

function fracht(s,m){
 const p2=s.sw.konvoi.find(v=>v.id==='swiss10/panzer2')
 const lampen=[],bewegt=[],leer=()=>{}
 bildBerge54({box:leer,sign:leer,cyl:leer,end:leer,begin(){
  const bild={}
  lampen.push(bild)
  return bild
 }},m,bewegt)
 function pruefe(offen){
  for(const f of bewegt)f(s)
  assert.deepEqual(lampen.map(o=>o.visible),[!offen,offen])
  assert.equal(frachtFrei54(s),offen)
  assert.equal(stand(s,148,0,81),offen)
  assert(stand(s,148,0,103.5),'Zweiter Ausgang muss immer frei sein')
 }
 s.t=5
 pruefe(false)
 p2.hp=0
 p2.hit=s.t
 s.t+=.4
 pruefe(false)
 s.t+=1.5
 pruefe(true)
}
function fahrbahn(m){
 const bauten=m.solids.filter(b=>b.berg54&&b.y-b.h/2<10.5)
 for(const [von,nach] of [['Ostring','Brückenkurve'],['Waschplatz','Innenhof'],['Bahnquerung','Unterführung']]){
  const a=m.nodes[von],b=m.nodes[nach]
  for(let x=a.x;x<=b.x;x+=.5){
   const z=a.z+(x-a.x)/(b.x-a.x)*(b.z-a.z)
   assert(!bauten.some(q=>Math.abs(q.x-x)<q.w/2+3&&Math.abs(q.z-z)<q.d/2+3),von+' bei '+x)
  }
 }
}
for(let i=8;i<=12;i++){
 const s=newGame(false,'swiss'+String(i).padStart(2,'0')),m=karte(s.op)
 for(const d of s.sw.doors)d.open=d.ziel=1
 const {wege,knicke}=m.berg54
 assert.equal(wege.length,i===11?2:1)
 assert.equal(knicke.length,[0,2,4,1,5][i-8])
 let proben=0
 for(const pfad of [...wege,...knicke])for(let j=1;j<pfad.length;j++){
  const a=pfad[j-1],b=pfad[j],abschnitt=s.op+' '+(a.name||a.i)+' / '+(b.name||b.i)
  for(const [p,q] of [[a,b],[b,a]]){
   assert(m.links[p.i].some(([k])=>k===q.i),abschnitt)
   assert(gang(s,p,q),abschnitt)
  }
  assert.equal(a.y,b.y)
  const n=Math.ceil(10*Math.hypot(b.x-a.x,b.z-a.z))
  for(let k=0;k<=n;k++){
   const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
   assert(Math.abs(floorAt(x,z,a.y,s)-a.y)<.15&&stand(s,x,a.y,z,.36,1.8),abschnitt+' '+x+'/'+z)
   proben++
  }
 }
 if(i===10)fracht(s,m)
 if(i===11)fahrbahn(m)
 console.log(s.op,wege.length,'Nebenweg,',knicke.length,'Umgehungen,',proben,'freie Standorte')
}
