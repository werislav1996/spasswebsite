// Reale Schuss-, Montage- und Speichermarken ohne Renderer.
import assert from 'node:assert/strict'
import {makeGun,current,createWeapons,planConfig,cartridge,commitConfig,cancelReload,updateWeapons,select,weaponSpec,
 GUNS,VARIANTS,fitVariant,loadTypes,validLoad,applyDefault,transfer,supplies,capacity,maxReserve} from '../weapons.js'
import {config,groups,validConfig,fitsSlot} from '../ausruestung.js'
import {takesLoad,reserveOf,roundsOf,loadName,loads,validAmmo,initialAmmo} from '../munition.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {uebung,uebungstasten,klassen} from '../trageplan.js'
import {tests} from '../bilanz.js'
import {papierSchuss} from '../zielbild.js'
import {schussbild} from '../streuung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {pruefeWaffe} from '../waffen-bestand.js'
const dt=1/120
function test(id,side=false){
 const s=newGame(false,'tower'),w=s.w
 const j=side?0:1
 s.startGuns=[side?'mp':id,'lever'];s.startSide=side?id:'pistol'
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=j
 s.t=2
 const g=current(w),shots=[]
 function tick(n=1,i={}){
  for(let j=0;j<n;j++){
   s.t+=dt
   updateWeapons(s,i,dt,a=>{if(a.type==='shot'){shots.push(a);papierSchuss(s,a)}})
  }
 }
 function read(){
  const q=restore(JSON.stringify(s),s.op)
  assert(q,id+' bei '+s.t+' · '+JSON.stringify(w.reload||w.install))
  assert.deepEqual(current(q.w),current(w))
  assert.deepEqual(q.w.reload,w.reload)
  return q
 }
 const change=(k,parts={})=>commitConfig(w,{...config(g),...parts},s.t,()=>{},k)
 return {s,w,g,tick,change,read,shots}
}
function total(g){
 const counts=Object.fromEntries(loadTypes(g.id).map(k=>[k,reserveOf(g,k)]))
 for(const k of g.chamberLoads??[...roundsOf(g),...roundsOf(g,true)])if(k)counts[k]++
 return counts
}
assert.equal(Object.keys(GUNS).length,32);assert.equal(Object.keys(VARIANTS).length,6)
assert.equal(uebung.length,32)
for(const names of [uebung,klassen.flatMap(q=>q[1]),Object.keys(tests)])assert.deepEqual(new Set(names),new Set(Object.keys(GUNS)))
for(const id of ['paint','air','baton'])assert(!uebung.includes(id)&&!fitsSlot(id,1))
assert.equal(uebungstasten[13],'nail');assert.equal(uebungstasten[16],'rivet')
let count=0
for(const id of uebung.filter(q=>q!=='dual'))for(const variant of [null,...Object.keys(VARIANTS).filter(v=>VARIANTS[v].id===id)]){
 const w=createWeapons();w.variant=variant
 const keys=loadTypes(id,variant)
 for(const k in loads){
  const allowed=keys.includes(k)
  assert.equal(validLoad(id,variant,k),allowed)
  const g=makeGun(id)
  w.mods={[id]:{load:k}}
  applyDefault(w,g)
  assert.equal(cartridge(w,g),allowed?k:keys[0])
  assert(validAmmo(g,variant),id+' '+k)
  if(!allowed)assert(!decodeProfiles({version:4,mods:{[id]:{load:k,variant:variant??''}}}))
 }
 // Jede angebotene Montage einschliesslich der gewählten Ladung wird
 // mit den gleichen Regeln geprüft wie das Exemplar im Kontrollpunkt.
 let choices=[config({id})]
 for(const {key,options} of groups(makeGun(id),variant))choices=choices.flatMap(c=>options.filter(q=>!q.disabled).map(q=>({...c,[key]:q.value})))
 for(const c of choices)for(const load of keys){
  const g=makeGun(id);w.slots[0]=g
  const mods={[id]:{config:c,variant:variant??'',...(takesLoad(id)?{load}:{})}}
  const vorher=c.magazine!=='drum'&&!['schraeg','kurz','werfer','repetier','automatik'].includes(c.support)&&!(id==='eagle'&&c.silencer)
  assert.deepEqual(decodeProfiles({version:4,mods}),vorher?mods:null)
  w.mods=decodeProfiles(JSON.parse(JSON.stringify({version:5,mods})))
  assert.deepEqual(w.mods,mods)
  initialAmmo(g,load)
  const q=planConfig(w,c)
  assert(q.ok,id+' '+JSON.stringify(c))
  assert(validConfig(g,variant,c))
  const copy=JSON.parse(JSON.stringify(q.gun))
  assert(pruefeWaffe(copy,{w,t:1}),id+' '+JSON.stringify(copy))
  assert.deepEqual(total(copy),total(g));count++
 }
}
for(const id of ['bow','pump','rotation','double','gl','sechser','m82','fern','rifle','akm','revolver','eagle','mp5']){
 for(const k of loadTypes(id).slice(1)){
  const {s,g,w,tick,change,read,shots}=test(id,!fitsSlot(id,1)),start=total(g)
  assert(change(k),id+' '+k)
  assert.equal(cartridge(w),'normal')
  assert(w.reload&&g.mag===GUNS[id].cap)
  const end=w.reload.duration
  let last=-1
  while(w.reload){
   if(w.reload.at!==last){last=w.reload.at;read();assert.deepEqual(total(g),start,id+' '+k)}
   tick()
   assert(s.t<=end+2.02)
  }
  read();assert.equal(cartridge(w),k)
  tick(1,{pressed:true});assert.equal(shots[0].load,k);assert.equal(shots[0].owner,'player')
  assert.equal(total(g)[k],start[k]-1)
  read()
 }
}
for(const after of [false,true]){
 const {g,w,tick,change,read}=test('rotation'),start=total(g)
 assert(change('dragon'));tick(1)
 const mark=w.reload.marks.find(m=>m[1]==='lock')[0]
 tick(Math.floor(mark/dt)+(after?1:-2))
 cancelReload(w)
 assert.equal(cartridge(w),after?'dragon':'normal')
 assert.deepEqual(start,total(g));read()
 select(w,0,5);select(w,1,5.1);assert.deepEqual(total(g),start)
}
for(const both of [1,2]){
 const {s,w,g,tick,change,shots,read}=test('double')
 assert(change('slug',{fireMode:'both'}));tick(450);read()
 if(both===1){g.rounds.pop();g.mag--}
 s.papier={serie:[]}
 tick(1,{pressed:true})
 assert.equal(shots[0].pellets,both);assert.equal(shots[0].kreis.korn,0)
 assert.equal(s.papier.serie[0].punkte.length,both)
 assert.equal(g.mag,0)
}
{
 const {g,w,s,tick,read,shots,change}=test('sechser')
 for(let i=0;i<3;i++){tick(1,{pressed:true});tick(100)}
 const start=total(g);assert(change('flash'))
 while(g.mag<5)tick()
 read();cancelReload(w)
 assert.equal(cartridge(w),'flash');assert.deepEqual(start,total(g))
 const q=read()
 const out=[]
 for(let i=0;i<5;i++)for(let j=0;j<95;j++){
  q.t+=dt;updateWeapons(q,{pressed:j===0},dt,a=>{if(a.type==='shot')out.push(a.load)})
 }
 assert.deepEqual(out,['flash','flash','normal','normal','normal'])
 assert(restore(JSON.stringify(q),q.op))
 for(const bad of [o=>o.chamberLoads[0]='dragon',o=>o.stock.flash=-1,o=>o.selected='slug',o=>o.chamber=7]){
  const copy=structuredClone(s);bad(current(copy.w));assert(!restore(JSON.stringify(copy),copy.op))
 }
}
{
 const {w,g,change,read,tick}=test('revolver',true)
 assert(change('fire',{akimbo:true,silencer:true}));tick(150);read()
 const start=total(g)
 while(w.reload&&cartridge(w,g,'R')!=='fire')tick()
 assert.equal(cartridge(w,g,'R'),'fire')
 assert.equal(cartridge(w,g,'L'),'normal')
 read();cancelReload(w);assert.deepEqual(total(g),start)
 tick(1,{pressed:true});assert.equal(cartridge(w),'normal')
}
{
 const {w,g,change,tick,read}=test('rotation')
 g.reserve=maxReserve(g.id)
 assert(!change('slug'));assert(!w.reload)
 g.reserve=0;g.stock.slug=0;assert(!change('slug'))
 supplies(w,true);assert(change('slug'));tick(400)
 const old=total(g)
 assert(change('slug',{magazine:'box'}));tick(80);read();tick(80);read()
 assert.deepEqual(total(g),old)
 const second=makeGun(g.id),stock=total(second)
 transfer(w,second,g)
 for(const k of loadTypes(g.id))assert.equal(total(g)[k]+total(second)[k],old[k]+stock[k],k)
}
{
 const {w,g,tick,change,read,shots}=test('fern')
 assert(change('normal',{magazine:'long',support:'bipod',silencer:true}))
 tick(150);assert.equal(capacity(g),7);assert.equal(g.mag,5)
 tick(1,{pressed:true});const end=g.fireAt
 select(w,0,shots[0].time+.001)
 assert(w.outgoing.lower>=shots[0].time+1.18)
 select(w,1,shots[0].time+.002)
 tick(100,{fire:true});assert.equal(shots.length,1);assert.equal(g.fireAt,end)
 read()
}
{
 const {s,w,g,read}=test('rifle')
 g.reserve=maxReserve('rifle')
 const full=structuredClone(w)
 assert(!fitVariant(w,'prisma',s))
 assert.deepEqual(w,full)
 g.reserve-=g.mag
 const old=total(g)
 assert(fitVariant(w,'prisma',s))
 assert.equal(g.selected,'hard');assert.equal(g.mag,0)
 assert.deepEqual(total(g),old);read()
}
console.log(count,'Montagen, alle Sorten, Mengenbilanz, Akimbo, Abbruch, Mischkammern, Papier und Umschalten geprüft.')
