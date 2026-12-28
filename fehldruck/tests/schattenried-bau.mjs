// Lokale Messungen ab definierten Standorten. Alle Bewegungen zwischen
// Start und Ziel inkl. der Wendungen erfolgen ausschliesslich über step.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,dist,face,angle,wall,vec,clear} from '../space.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {swissSound} from '../swiss-kulisse-ton.js'

const m=karte('swiss10'),N=m.nodes
assert.deepEqual([m.id,m.n,m.name,m.start.name,m.exit.name],['swiss10',10,'Schwarzer Himmel','Waldrand','Fahrzeugausgang'])
assert.equal(m.routes.ac.length,47)
// V6 fliegt die zwei Umläufe mit versetzter Schlussposition.
assert.deepEqual(m.routes.ac.at(-1),{x:12,y:218,z:-126,phase:5})
assert.equal(m.altorbit.length,25)
assert(dist(m.altorbit[0],m.altorbit.at(-1))<1e-8)
assert.deepEqual(m.detail[0].doors,'be ce de ef eg eh fg gh')
assert.equal(m.detail[0].open,'ae')
const basis=newGame(false,m.id)
for(const e of basis.enemies)e.stun=1e5
const runde=p=>[p.x,p.z,p.y].map(n=>+n.toFixed(3))
const grund=p=>untergrund(m,p.x,p.z,p.y)
function probe(x,z,y=0){
 const s=structuredClone(basis)
 Object.assign(s.p,{x,y,z,pitch:0,yaw:0})
 assert(stand(s,x,y,z),'Start '+runde(s.p))
 return s
}
const von=(x,y,z)=>({x,y,z})
for(const [x,z,h] of [[-31,42,3.56],[26,60,5.04],[91,185,5.04],[-134,-26,12.055],[103,-8,8.055]]){
 const q=m.solids.find(b=>b.kind==='sroof'&&Math.abs(b.y-h)<.002&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)
 assert(q,'Dach fehlt '+[x,z])
 for(const [u,v] of [[0,0],[.48,.48],[-.48,-.48]]){
  const a=von(q.x+u*q.w,1.71,q.z+v*q.d),b={...a,y:150}
  assert(!clear(basis,b,a))
  assert.equal(wall(basis,b,von(0,-1,0),151).body,q)
 }
 assert.equal(wall(basis,von(x,h-.8,z),von(0,1,0),2).body,q)
}
assert(clear(basis,von(-67,1.7,-20),von(-67,1.7,-13)))
assert(!clear(basis,von(-67,5.35,-20),von(-67,5.35,-13)))
assert(!clear(basis,von(-135,9,-54),von(-135,9,-46)))
assert(clear(basis,von(-191,1.7,-105),von(-191,1.7,-101)))
assert(!stand(basis,-191,0,-103))
assert(stand(basis,-135,0,-103))
for(const p of m.posts)assert(stand(basis,p.x,p.y,p.z,.3,1.72),'Posten '+p.room)
for(const [x,z,y] of [[-1,-7,8],[-.5,-2.5,0],[8,-3,8],[-8,-3,8]]){
 const s=structuredClone(basis)
 Object.assign(s.p,{x,z,y})
 assert(!fahrtZiel(s,m),'Fernaktivierung '+[x,z,y])
}
for(const [x,z,y] of [[-195,-90,0],[-155,-90,0],[-211,-56,0],[-60,-10,0],[-12,38,0],[0,98,-50],[149,19,0],[180,116,0]])
 assert.equal(untergrund(m,x,z,0),y,[x,z].join('/'))
function laufen(s,x,z,rate=120,sprint=false){
 const p=s.p
 for(let i=0;dist(p,{x,z})>.126;i++){
  assert(i<rate*36,'Kein Durchgang '+runde(p)+' → '+[x,z])
  const dx=angle(face(p,{x,z})-p.yaw)
  step(s,{z:1,dx,dy:-p.pitch,sprint},1/rate)
  assert(s.mode==='play'&&Math.abs(grund(p)-p.y)<.4,'Boden '+runde(p))
 }
}
// Der Weg über die Wiese brach 18,5 m vor dem sichtbaren Zaun ab.
for(let x=-119.75;x<-101.5;x+=.5)for(let z=-102.75;z<-56;z+=.5){
 assert.equal(untergrund(m,x,z,0),0,'Lücke vor H1 '+[x,z])
 if(x<-102&&z>-102.5)assert(stand(basis,x,0,z),'Blocker vor H1 '+[x,z])
}
for(const z of [-114,-79,-52]){
 assert(stand(basis,-102,0,z))
 assert(!stand(basis,-101.5,0,z))
 assert.equal(untergrund(m,-100,z,0),z===-52?0:-50)
}
assert(!stand(basis,-112,0,-103))
assert(!stand(basis,-112,0,-125))
assert(clear(basis,von(-104,1.7,-79),von(-99,1.7,-79)))
const start=structuredClone(basis)
for(const [x,z] of [[-213,-112],[-202,-112],[-135,-114],[-135,-79],[-103,-79],[-135,-53],[-135,-46]])laufen(start,x,z,60)
for(const rate of [30,60,120])for(const gang of ['gehen','sprint','ducken']){
 const s=probe(-122,-79)
 s.p.crouch=gang==='ducken'
 for(const [x,z] of [[-103,-79],[-108,-57],[-112,-52],[-135,-53],[-135,-46],[-135,-53],[-122,-79]])
  laufen(s,x,z,rate,gang==='sprint')
 assert.equal(s.p.crouch,gang==='ducken')
}
for(const [name,anfang,...weg] of [
 ['Waldsaum',[-226,-108],[-218,-91],[-217,-70],[-211,-63]],
 ['Graben',[-221,-45],[-212,-54],[-211,-66],[-202,-69]],
 ['Wehrsteg',[-206,-68],[-206,-64],[-206,-60.1],[-206,-53.9],[-206,-50],[-206,-46]],
 ['Zaunmatte',[-158,-94],[-144,-67],[-130,-73],[-135,-95],[-135,-106]],
 ['H1 Nord',[-162,-46],[-152,-46],[-146,-44],[-141,-43]],
 ['H1 Süd',[-164,-6],[-150,-6],[-138,-8],[-118,-8]],
 ['Werkhof',[-93,-9],[-73,-5],[-47,-8]],
 ['Vorfeld',[-60,83],[-40,86],[-21,93],[-22,112]],
 ['H2', [82,8],[100,8],[116,8],[128,8]],
 ['Hallengasse',[151,100],[164,114],[173,126],[197,120]],
 ['West',[-43,-27],[-40,-27],[-39.4,-23],[-40.55,-18],[-40,-13],[-34,-12.42],[-22,-13.47],[-10,-13]],
 ['Ost',[38,1],[38,-3],[32,-2.39],[22,-3.57],[11,-3],[9,-3]]
]){
 const s=probe(...anfang)
 for(const [x,z] of [...weg,...weg.slice(0,-1).reverse(),anfang])laufen(s,x,z,60)
 assert.equal(s.sw.flugplatz.start,null)
 assert(!s.sw.done)
 console.log(name,s.sw.meters.toFixed(1),'m ohne Sprung, hin und zurück')
}

const fehler=[],aufnahmen=[]
for(const [name,x,z,y,yaw] of [
 ['Podest',-40.1,-15.42,untergrund(m,-40.1,-15.42,4),Math.PI/2],
 ['Vorfeldtreppe',17,-3,untergrund(m,17,-3,8),-Math.PI*.75],
 ['Steg',-206,-58.6,N.Wehrsteg.y,Math.PI/2],
 ['Rangierwagen',-164.6,-13.2,0,Math.PI/2],
 ['Spind',9.28,-10.79,8,-.91],
 ['Sitz',-2.29,-3.62,8,Math.PI/2],
 ['Rolltor',-193.4,-28.9,0,.57],
 ['Hallenstütze',-166.8,-43,0,Math.PI]
]){
 for(const hz of [30,120]){
  const s=probe(x,z,y),p=s.p,protokoll={name,hz,start:runde(p),yaw,eingabe:'x=1 z=1 Sprung'}
  const merken=t=>{if(name==='Podest'&&hz===120)aufnahmen.push({t,p:{...p}})}
  try{
   let luft=false,i=0
   for(;i<hz*2;i++){
    step(s,{dx:angle(yaw-p.yaw),x:1,z:1,jump:i===0},1/hz)
    if(!i||i===20||i===42)merken(i)
    if(!p.ground)luft=true
    if(luft&&p.ground&&!s.transit)break
   }
   const land={...p},b=wall(s,{...p,y:p.y+.57},vec(yaw+Math.PI/4,0),1.1).body
   Object.assign(protokoll,{landung:runde(p),boden:grund(p),kontakt:b?.id||b?.type||b?.kind||'-'})
   merken(i)
   assert(luft&&p.ground&&Math.abs(grund(p)-p.y)<.02)
   assert(stand(s,p.x,p.y,p.z,.32,1.76),'Landung blockiert')
   for(let j=0;j<hz*.17;j++)step(s,{x:-1},1/hz)
   const zurueck={...p}
   for(let j=0;j<hz*.26;j++)step(s,{z:-1},1/hz)
   merken(i+Math.ceil(hz*.43))
   assert(dist(p,land)>.5&&dist(p,zurueck)>.27,'Rückschritt blockiert')
   console.log(name,hz,runde(land),runde(p))
  }catch(e){fehler.push({...protokoll,ende:runde(p),fehler:e.message})}
 }
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(aufnahmen))
assert.deepEqual(fehler,[])
// Aufrufe am Eingang des Raumkanals messen. Keine Aussage zur Lautstärke
// auf einem bestimmten Gerät. Zwei Aufrufe im selben Takt dürfen nicht klappern.
function ton(ort,t=0,sitz=null){
 const s=structuredClone(basis),quellen=new Map(),effekte=[],history=new Map()
 Object.assign(s.p,{x:N[ort].x,y:N[ort].y,z:N[ort].z})
 s.t=t;s.sw.seat=sitz
 const messen=()=>swissSound(s,history,key=>effekte.push(key),
  (key,q,pegel)=>{if(q&&pegel)quellen.set(key,pegel)},()=>{},false)
 messen();messen()
 return {quellen,effekte}
}
assert(!ton('Waldrand').quellen.has('rotor'))
assert(ton('Werkbucht').quellen.get('rotor')>0)
assert(ton('Wehrsteg').quellen.get('quayWater')>0)
assert.deepEqual(ton('Rolltor West',4.14).effekte,['drip'])
assert.deepEqual(ton('Westhangar',9.8).effekte,['roller'])
const raum=ton('Fernstation').quellen.get('vaultVent')
const funk=ton('Fernstation',0,'ac').quellen.get('vaultVent')
assert(funk>0&&funk<raum)
function motor(hp,speed,zustand='unterwegs'){
 const s=structuredClone(basis),v=s.sw.konvoi.find(v=>v.id==='swiss10/escort')
 assert.equal(v.zustand,'bereit')
 s.sw.konvoi=[{...v,hp,speed,zustand}]
 let pegel
 swissSound(s,new Map(),()=>{},()=>{},(key,wert,...args)=>{
  if(args.at(-1)==='fahrDiesel')pegel=wert
 },false)
 return pegel
}
assert.equal(motor(90,4,'bereit'),0,'Wartende Eskorte bleibt stumm')
assert(motor(90,4)>0)
assert.equal(motor(90,0),0)
assert.equal(motor(0,4),0)
console.log('Standorte, Tordurchlass, Dächer, Geländer, Sitz und 16 Landungen geprüft.')
