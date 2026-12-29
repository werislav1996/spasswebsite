// Die MP-43 verbraucht rechts vor links. Ein gleich geladener Doppelabzug
// hat nur ein Ereignis, behält aber in beiden Zeitmodi zwei Austrittsorte.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {current,makeGun,muzzle,updateWeapons} from '../weapons.js'
import {config,setConfig,validConfig} from '../ausruestung.js'
import {loadTypes,setRounds} from '../munition.js'
import {shot,fly} from '../combat.js'
import {restore} from '../save.js'
import {validProjectiles} from '../flugbahn.js'
import {focusTick} from '../fokus.js'
import {flugbild} from '../muendungsbild.js'
const dt=1/120,still=()=>{}
const nah=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' statt '+b)
const xyz=(a,b)=>{for(const k of ['x','y','z'])nah(a[k],b[k])}
const fronten=[...['short','standard','long'].flatMap(barrel=>
 ['standard','suppressor','duplex'].map(muzzle=>({barrel,muzzle}))),{barrel:'sd',muzzle:'standard'}]
function start(front,beide,ladungen,fokus=false,op=null){
 const s=newGame(false,op),w=s.w
 s.startSide='pistol';s.startGuns=['double','lever'];w.slot=1
 w.slots=['pistol',...s.startGuns].map(makeGun)
 s.t=s.uiTime=10
 if(!op){
  Object.assign(s.p,{x:29,y:0,z:74.2,yaw:0,pitch:0})
  s.flags.shot=s.flags.call=true;s.vanAt=0;s.plus=true
 }else Object.assign(s.p,{x:-67,y:0,z:-27,eye:1.6,pitch:0,yaw:0})
 if(fokus){step(s,{slowPress:true},dt,still);assert(focusTick(s))}
 const g=current(w),c={...config(g),...front,fireMode:beide?'both':'single'}
 assert(validConfig(g,null,c))
 setConfig(g,c);g.selected=ladungen[0];setRounds(g,ladungen)
 w.aim=1
 const shots=[],spuren=[]
 function feuer(){
  updateWeapons(s,{pressed:true,fire:true,aim:true},dt,e=>{
   if(e.type!=='shot')return
   shots.push(e)
   shot(s,e,q=>{if(q.type==='trace')spuren.push(q)})
  })
 }
 return {s,g,shots,spuren,feuer}
}
function ort(s,laenge,seite){
 const mitte=muzzle(s,'R',true),d=(laenge==='sd'?.017:.016)*seite
 return {x:mitte.x+Math.cos(s.p.yaw)*d,y:mitte.y,z:mitte.z+Math.sin(s.p.yaw)*d}
}
let einzel=0,paare=0,flug=0
for(const front of fronten){
 const {s,g,shots,feuer}=start(front,false,['normal','normal'])
 s.p.yaw=.48;s.p.pitch=.19
 for(const [i,seite] of [1,-1].entries()){
  const soll=ort(s,front.barrel,seite)
  xyz(muzzle(s),soll)
  feuer()
  assert.equal(shots.length,i+1)
  assert.equal(shots[i].lauf,i)
  xyz(shots[i].origin,soll)
  xyz(s.muzzleFlash,soll)
  assert.equal(g.mag,1-i)
  s.t+=.5;updateWeapons(s,{aim:true},dt,still)
  einzel++
 }
 const rest=start(front,true,['normal'])
 rest.feuer()
 assert(!rest.shots[0].alt)
 xyz(rest.shots[0].origin,ort(rest.s,front.barrel,-1))
 const normal=start(front,true,['dragon','dragon'])
 normal.feuer()
 assert.equal(normal.shots.length,1)
 assert.equal(normal.s.stats.shots,1)
 assert.equal(normal.spuren.length,normal.shots[0].pellets)
 for(const [i,e] of normal.spuren.entries()){
  const links=i>=normal.spuren.length/2
  assert.equal(e.lauf,+links)
  xyz(e.start,ort(normal.s,front.barrel,links?-1:1))
 }
}
const sd=fronten.at(-1)
for(const a of loadTypes('double'))for(const b of loadTypes('double')){
 const {s,g,shots,feuer}=start(sd,true,[a,b],true)
 const rechts=ort(s,'sd',1),links=ort(s,'sd',-1)
 feuer()
 const getrennt=a!==b||a==='explosive'
 assert.equal(shots.length,getrennt?2:1)
 assert.equal(s.stats.shots,shots.length)
 assert.equal(s.w.pulses.length,1)
 assert.equal(g.mag,0)
 assert.equal(g.spent,2)
 assert.equal(s.muzzleFlash.radius,a==='dragon'||b==='dragon'?22:1.5)
 xyz(shots[0].origin,rechts)
 xyz(getrennt?shots[1].origin:shots[0].zweiterUrsprung,links)
 assert.equal(s.projectiles.length,shots.length)
 for(const [i,q] of s.projectiles.entries()){
  assert.equal(q.lauf,i)
  assert.equal(q.rays.length,shots[i].pellets)
  for(const r of q.rays){
   const start=i||!getrennt&&r.index>=q.rays.length/2?links:rechts
   xyz(r,start)
   xyz(flugbild(q,r,null,start)(),start)
  }
  flug++
 }
 if(a==='normal'&&b===a){
  const alt=structuredClone(s),q=alt.projectiles[0]
  delete q.lauf;delete q.zweiterUrsprung
  q.origin=muzzle(s,'R',true)
  for(const r of q.rays)Object.assign(r,q.origin)
  assert(restore(JSON.stringify(alt)),'Alter gemeinsamer Ausgangspunkt')
  for(const aendern of [q=>q.zweiterUrsprung.x+=.01,q=>q.lauf=1,q=>q.rays.at(-1).x=q.origin.x,q=>delete q.zweiterUrsprung]){
   const kaputt=structuredClone(s)
   aendern(kaputt.projectiles[0])
   assert(!validProjectiles(kaputt))
  }
 }
 s.t+=dt;fly(s,dt,still)
 const neu=restore(JSON.stringify(s))
 assert(neu,a+' / '+b+' im Flug')
 assert.deepEqual(neu.projectiles,s.projectiles)
 paare++
}
{
 const {s,spuren,feuer}=start(sd,true,['dragon','dragon'],false,'swiss10')
 feuer()
 for(const i of [0,1]){
  const e=spuren.find(q=>q.lauf===i)
  assert(e,'Schuss aus Lauf '+i+' in der Kampagne')
  xyz(e.start,ort(s,'sd',i?-1:1))
 }
}
console.log({einzel,paare,flug})
