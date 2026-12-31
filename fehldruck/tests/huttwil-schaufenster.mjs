// node fehldruck/tests/huttwil-schaufenster.mjs
import assert from 'node:assert/strict'
import {visits,beleg} from '../huttwil/shopwalk.js'
import {ladendetails} from '../huttwil/ladendetails.js'
import {house} from '../huttwil/erissued.js'
import {panes} from '../huttwil/shops.js'
import {passageAuslage} from '../huttwil/postzaentrum.js'
import {sonderauslage,innendetails} from '../huttwil/sonderauslage.js'

const liste=status=>visits.filter(v=>beleg(v)===status)
assert.equal(liste('Mit Bildbeleg').length,91)
assert.deepEqual(liste('Innenfoto').map(v=>v.name),['Bübü','Flückiger','TAKE AWAY STÄDTLI'])
assert.deepEqual(liste('Angenähert').map(v=>v.name),['Regenbogen','Schär','Galerie Artdirekt'])
assert.equal(liste('Historisch').length,10)
for(const v of liste('Innenfoto')){
 assert(v.interior.startsWith('https://'))
 assert(!v.photo)
}
assert.equal(beleg(visits.find(v=>v.address==='Eriswilstrasse 49')),'Historisch')

// Auf der Fassade selbst prüfen. Die X-Rotation von Vitrinen,
// Lamellen und Hauben vergrössert ihre effektive Tiefe.
const fenster=[],drucke=new Set()
for(const v of visits.filter(v=>beleg(v)!=='Mit Bildbeleg'&&v.id&&v.kind!=='vacant')){
 const y=v.sill+.039,top=(v.height??3.08)-.563
 for(const [i,fach] of panes(v).entries()){
   if(!(fach.type>0))continue
   const b=fach.w-.079
   const name=v.address+' / '+v.name+' / '+i
   let formen=0
   function messen(x,t,z,w,h,d,c,m,rx=0,ry=0){
     const sa=Math.abs(Math.sin(rx)),ca=Math.abs(Math.cos(rx))
     const zRand=(d*ca+h*sa)/2,hRand=(h*ca+d*sa)/2
     const ort=name+' bei '+[x,t,z,w,h,d].join(', ')
     assert([x,t,z,w,h,d,c,rx,ry].every(Number.isFinite),ort)
     assert(Math.min(w,h,d)>.005,'Volumen '+ort)
     assert(Math.abs(x-fach.u)+w/2<=b/2+.001,'Rahmen '+ort)
     assert(t+hRand<=top+.002&&t-hRand>=y-.002,'Höhe '+ort)
     assert(z-zRand>.052&&z+zRand<.373,'Tiefe '+ort)
     formen++
   }
   const k={cyl:messen,ell:messen,sign(){},wire(){},stamp:name=>drucke.add(name)}
   const s={box:messen,k,p:(...a)=>a,a:0,poster(){}}
   if(v.passage)passageAuslage(s,v,fach.u,b,y,top,i)
   else if(!sonderauslage(s,v,fach.u,b,y,top,i))innendetails(s,v,fach.u,b,y,top,i)
   assert(formen>4,'Auslage fehlt '+name)
   fenster.push(name)
 }
}
// Bei einer weiteren Nutzung im gleichen Haus keine Doppelausstattung.
for(const name of ['Café zum Hirschen','die Mobiliar']){
 const v=visits.find(v=>v.name===name)
 assert(v,name)
 assert.equal(sonderauslage({},v,0,1,0,2,0),false)
}
assert.equal([...drucke].filter(n=>n.startsWith('Artdirekt ')).length,4)
assert.equal(fenster.length,42)

// Die sechs stillgelegten Fenster und die zwei separat modellierten
// roten Auslagen umgehen die reguläre Ladenmöblierung.
const bad=visits.find(v=>v.name==='Schultheissenbad'),achsen=panes(bad)
const teile=[]
function koerper(x,y,z,b,h,d,c,m){
 assert([x,y,z,b,h,d,c].every(Number.isFinite))
 assert(Math.min(b,h,d)>.005)
 teile.push({x,y,z,b,h,d,m})
}
const kit={box:koerper,cyl:koerper,ell:koerper,wire(){}}
ladendetails({box:koerper,k:kit,p:(...a)=>a,at:()=>0,len:14.47},bad,achsen,0,2.58)
const schutz=achsen.filter(f=>f.type>0)
assert.equal(schutz.length,6)
for(const {u,w} of schutz){
 const vorhang=teile.filter(t=>Math.abs(t.x-u)<w/2&&t.z>.27&&t.z<.32)
 assert(vorhang.length>2)
 assert(vorhang.every(t=>Math.abs(t.x-u)+t.b/2<w/2&&t.z+t.d/2<.373))
}
teile.length=0
const [x,z,X,Z]=visits.find(v=>v.address==='Eriswilstrasse 49').wall
const len=Math.hypot(X-x,Z-z)
assert(house({kit,height:()=>19,ground:{block(){}}},1441633,
 [{x,z,len,dx:(X-x)/len,dz:(Z-z)/len,clear:()=>26}]))
const rot=teile.filter(t=>t.m===8)
assert.equal(rot.length,2)
for(const t of rot){
 const tiefe=((t.z-z)*(X-x)-(t.x-x)*(Z-z))/len
 assert(tiefe>.50&&tiefe<.55&&t.d>.01)
}
console.log('Schaufenster ·',fenster.length,'Auslagen,',schutz.length,'Sichtschutzfelder,',rot.length,'rote Schaufenster geprüft')
