// Lage, Fahrpläne und Speicherstände der geänderten Karten.
import assert from 'node:assert/strict'
import {newGame,objective} from '../mission.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {stand,clear,ground} from '../space.js'
import {floorGain} from '../soundscape.js'
import {botenZeit,doppelanschlag,DEPART_AT} from '../layout.js'
import {editions} from '../extras.js'
import {extraEvents,shunt} from '../assignments.js'
import {deliveryPose} from '../world-maps.js'
import {beratung,endhalt,dachweg} from '../einsatzorte.js'

const frei=(s,x,y,z)=>assert(stand(s,x,y,z),[s.op,x,y,z].join(' / '))
const neu=id=>Object.assign(newGame(false,id),{difficulty:'normal'})
const laden=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
for(const [id,x,y,z] of [[null,72,0,82],['port',83,0,2.87],['depot',47.25,0,9.5],['tunnel',101,0,9],
 ['swiss01',9.54,4,165.43],['swiss02',132,0,124],['swiss04',-5,4,42.2],['swiss05',-53,4,33.34],
 ['swiss06',2925,0,3.78],['swiss07',226.52,48,55.36],['swiss11',341,6,204]]){
 const s=neu(id)
 Object.assign(s.p,{x,y,z})
 assert(!stand(s,x,y,z))
 if(!s.sw)assert(!laden(s),'Aktueller Stand mitten im Möbel')
 delete s.kartenstand
 const q=laden(s)
 assert(q&&q.kartenstand===1,id+' / laden')
 assert.equal(q.p.y,y)
 assert(Math.hypot(q.p.x-x,q.p.z-z)<=2.401)
 frei(q,q.p.x,y,q.p.z)
 assert.deepEqual(laden(q).p,q.p,id+' / nur einmal versetzen')
}

{
 const s=neu(null)
 assert(botenZeit(s)<0)
 for(const [t,ist] of [[.12,true],[.34,false],[.55,true],[.9,false]]){
  s.t=t
  assert.equal(doppelanschlag(s),ist)
 }
 s.flags.stopped=true;s.t=1.26
 assert(!doppelanschlag(s))
 s.flags.started=true;s.printAt=10
 s.t=s.printAt+DEPART_AT-.003
 assert(botenZeit(s)<0)
 s.t+=.006
 assert(botenZeit(s)>0)
 Object.assign(s.flags,{call:true,entry:true,proof:true,plate:true,side:true,swap:true,bossDead:true,staff:true})
 Object.assign(s.p,{x:102.25,z:61})
 s.crew={gateAt:s.t}
 assert.notEqual(objective(s)[1]?.[0],102.25)
 s.t+=1.2
 assert.deepEqual(objective(s)[1],[102.25,1,67])
 for(let z=61;z<=67;z+=.2)frei(s,102.25,0,z)
}

{
 const s=neu('port'),blick={x:83,y:1.65,z:4}
 frei(s,83,0,4)
 for(const [y,z] of [[1.65,8],[6.65,25]])assert(clear(s,blick,{x:48,y,z}),'freie Kranrampe')
}
{
 const s=neu('depot'),ton=[]
 s.enemies=[]
 s.lineTime=endhalt-.01
 s.flags.signal=true
 const f=e=>ton.push(e.name)
 shunt(s,.02,f)
 assert.equal(ton.length,0)
 s.flags.signal=false
 shunt(s,.02,f);shunt(s,.02,f)
 assert.deepEqual(ton,['bell'])
}
{
 const m=editions.tunnel,s=neu('tunnel'),toene=[]
 s.enemies=[]
 for(const q of m.kontakte){
  s.t=s.lineTime=q.zeit-.01;s.lineAt=s.t
  const schritt=()=>{
   s.t+=.02
   extraEvents(s,e=>{if(e.name==='railPoints')toene.push(e.pos)})
  }
  const {x,z}=deliveryPose(m,{lineTime:q.zeit})
  assert(Math.abs(Math.hypot(x-q.ort[0],z-q.ort[2])-10)<1e-6)
  Object.assign(s.p,{x,z})
  schritt()
  assert.equal(toene.length,0,'Lichtschranke hält den Takt an')
  Object.assign(s.p,{x:23,z:76})
  schritt()
  assert.deepEqual(toene,[q.ort])
  for(let i=0;i<16;i++)schritt()
  assert.deepEqual(toene,[q.ort,q.ort])
  toene.length=0
 }
}
// Die Wegmarkierung endet direkt vor der Mastkonsole. Beide Seiten der
// Spur müssen vom Austritt der Osttreppe bis dort durchgehend begehbar sein.
{
 const s=neu('tower')
 for(let i=1;i<dachweg.length;i++){
  const [x,z]=dachweg[i-1],[X,Z]=dachweg[i],dx=X-x,dz=Z-z
  const n=Math.ceil(Math.hypot(dx,dz)*10)
  for(let j=0;j<=n;j++)for(const d of [-.22,0,.22])
   frei(s,x+dx*j/n+(dz?d:0),15,z+dz*j/n+(dx?d:0))
 }
}
for(const z of beratung){
 const s=neu('vault')
 for(let i=0;i<=120;i++){
  const x=112.5-i/10
  frei(s,x,0,z)
  Object.assign(s.p,{x,z})
  extraEvents(s,()=>{})
  assert.equal(s.stage,x>=101?1:4,'Saalgrenze '+[x,z])
  assert.equal(ground(s.p,s)==='filz',x>=101&&x<=105.5)
  assert.equal(floorGain(s),x>=101&&x<=105.5?.64:1.48)
 }
}
console.log('Botenstand, Dachweg, Kranblick, Fahrplan, drei R-17-Kontakte, fünf Beratungen und elf alte Standorte geprüft')
