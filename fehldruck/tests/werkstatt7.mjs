// Getrennte Umbauten, Reserve und mechanische Vorgänge direkt auf der Spieluhr.
import assert from 'node:assert/strict'
import {GUNS,createWeapons,variantFor,fitVariant,weaponSpec,cartridge,current,
 pickup,select,updateWeapons,heatAt,support,cancelReload} from '../weapons.js'
import {applyWorkshop,validWorkshop,saveProfiles,profiles} from '../werkstatt-profil.js'
import {newGame} from '../mission.js'
import {fresh} from '../progress.js'
import {restore} from '../save.js'
import {specialArms} from '../beute.js'
import {installSpecial} from '../sonderklang.js'

const dt=1/120
function operator(id){
 const s=newGame()
 s.t=3
 if(id!=='pistol')s.items[id]=pickup(s.w,s.items[id],1)
 const w=s.w,g=current(w),events=[]
 const advance=(n,input={})=>{
  for(let i=0;i<n;i++){s.t+=dt;updateWeapons(s,input,dt,e=>events.push(e))}
 }
 advance(1)
 return {s,w,g,events,advance}
}
const files=new Map()
globalThis.localStorage={getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)}
assert(!validWorkshop({mods:{bow:{variant:'match'}}}))
assert(!validWorkshop({mods:{flare:{load:'hard'}}}))
assert(!validWorkshop({mods:{pistol:{grip:'a'}}}))
assert(!validWorkshop({mods:{unknown:{}}}))
assert(!validWorkshop({mods:{air:{mag:3}}}))
assert(!validWorkshop({slots:[{id:'flare',heat:1.2}]}))
assert(!validWorkshop({contact:{start:2,duration:.43,hit:false,alt:false},slots:[{id:'pistol'}],slot:0}))
const mods={
 pistol:{grip:'rush',load:'soft',variant:'match'},
 mp:{load:'hard',variant:'kurz'},rifle:{grip:'weight'},shield:{load:'normal'}
}
assert(saveProfiles(mods))
for(const w of [applyWorkshop(createWeapons()),fresh().w,fresh(null,true).w]){
 assert.deepEqual(w.mods,mods)
 w.load='hard'
 assert.equal(cartridge(w),'soft')
 assert.equal(cartridge(w,{id:'shield'}),'normal')
 assert(weaponSpec(w).ads<GUNS.pistol.ads)
 assert(weaponSpec(w,{id:'rifle'}).ads>GUNS.rifle.ads)
 assert.equal(variantFor(w,{id:'mp'}),'kurz')
 assert(fitVariant(w,'prisma'))
 assert(fitVariant(w,'kurier'))
 assert.equal(variantFor(w,{id:'mp'}),'kurier')
 assert.equal(variantFor(w,{id:'rifle'}),'prisma')
 assert.equal(variantFor(w),'match')
 assert.equal(w.mods.mp.load,'hard')
 assert.deepEqual(profiles(),mods)
}
const old=createWeapons()
old.variant='match';fitVariant(old,'kurier')
assert.equal(variantFor(old),'match')
assert.equal(variantFor(old,{id:'mp'}),'kurier')
assert(!fitVariant(old,'missing'))
{
 const s=fresh()
 fitVariant(s.w,'prisma');fitVariant(s.w,'kurier')
 const resume=restore(JSON.stringify(s))
 assert(resume);assert.deepEqual(resume.w.mods,s.w.mods)
 resume.w.mods.shield.variant='prisma'
 assert.equal(restore(JSON.stringify(resume)),null)
}
for(const id of specialArms){
 const {s,g,w,advance,events}=operator(id)
 assert.equal(g.id,id)
 advance(1,{alt:true});advance(21)
 advance(1,{pressed:true});advance(50)
 const hits=events.filter(e=>e.type==='shot')
 assert.equal(hits.length,1,id)
 assert(hits[0].alt)
 assert.equal(g.mag,GUNS[id].cap-(['rivet','baton'].includes(id)?2:1))
 assert(Number.isFinite(hits[0].range+hits[0].damage+hits[0].spread))
 assert(restore(JSON.stringify(s)),id+' verschossen')
 advance(170);advance(1,{reload:true})
 assert(w.reload)
 advance(Math.ceil(w.reload.duration*.54/dt))
 assert(restore(JSON.stringify(s)),id+' Nachladen')
 advance(321)
 assert.equal(g.mag,GUNS[id].cap)
 if(id==='flare')assert.equal(events.filter(e=>e.type==='case').length,1)
 if(['air','rivet','baton'].includes(id))assert(!events.some(e=>e.type==='case'))
}
for(const id of ['pistol','mp','compact','dual','carbine','rifle','rivet','shield']){
 for(const fast of [true,false]){
  const {s,w,g,advance,events}=operator(id)
  g.mag=2;if(id==='dual')g.left=3
  const before=g.mag+g.left+g.reserve
  advance(1,{reload:true});const base=w.reload.duration
  advance(7)
  if(fast){
   advance(1,{reload:true})
   assert(w.reload.fast&&w.reload.duration<base*.75)
   assert(restore(JSON.stringify(s)),id+' schneller Wechsel')
  }
  advance(360)
  const mags=events.filter(e=>e.type==='spentMag')
  assert.equal(mags.length,fast?id==='dual'?2:1:0)
  assert.equal(g.mag,GUNS[id].cap)
  assert.equal(g.mag+g.left+g.reserve,before-mags.reduce((n,e)=>n+e.remaining,0))
 }
 const {advance,g,w,events}=operator(id)
 g.mag=0;g.left=0
 advance(1,{reload:true});advance(Math.ceil(w.reload.duration*(id==='dual'?.18:.36)/dt))
 assert.equal(events.filter(e=>e.type==='spentMag').length,1,id)
 cancelReload(w);advance(420)
 assert.equal(g.mag,0);assert.equal(events.filter(e=>e.type==='spentMag').length,1)
}
{
 const {s,w,g,advance}=operator('mp')
 Object.assign(s.p,{x:109.9,z:48.16,y:0,speed:0,ground:true,yaw:0,pitch:0,eye:1.65})
 assert(support(s))
 advance(85,{aim:true})
 assert.equal(w.brace,1)
 s.p.speed=2;advance(23,{aim:true});assert.equal(w.brace,0)
 assert(w.dust>0)
 s.sole={steps:4};advance(42)
 const stain=w.inkStain
 assert(stain>.25)
 delete s.sole;s.p.z=70;advance(120)
 assert(w.rain>.2&&w.inkStain<stain)
 advance(135,{fire:true})
 assert(heatAt(g,s.t)>.65)
 const temperature=heatAt(g,s.t)
 select(w,'pistol',s.t);advance(90)
 assert(heatAt(g,s.t)<temperature)
 assert.equal(heatAt(g,s.t+12),0)
}
const buffers=new Map()
installSpecial({createBuffer(channels,n,hz){
 assert.equal(channels,1);assert.equal(hz,32000)
 const samples=new Float32Array(n)
 return {getChannelData:()=>samples}
}},buffers)
assert.equal(buffers.size,45)
for(const id of specialArms){
 const keys=['frame_'+id,...Array.from({length:8},(_,j)=>id+(j<4?'':'Alt')+(j%4))]
 const attacks=new Set()
 for(const key of keys){
  const samples=buffers.get(key).getChannelData(0)
  assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<=1))
  assert(samples.findIndex(x=>Math.abs(x)>.01)<32)
  assert(samples.some(x=>Math.abs(x)>.2))
  attacks.add(samples.slice(0,40).join())
 }
 assert.equal(attacks.size,9)
}
console.log('Einzelprofile und Spielstände, fünf Sonderwaffen, acht Magazinwechsel, Auflage, Wetter, Laufhitze und 45 Klangpuffer bestanden.')
