import {neu120} from '../arsenal120.js'
import {neu128} from '../arsenal128.js'
import {neu142} from '../arsenal142.js'
import {neu138} from '../arsenal138.js'
import {neu136} from '../arsenal136.js'
import {teilwahl} from './teilwahl.mjs'
import {alle112} from './arsenal112-liste.mjs'
import {alt47} from './arsenal63-liste.mjs'
// Reale Schuss-, Montage- und Speichermarken ohne Renderer.
import assert from 'node:assert/strict'
import {makeGun,current,createWeapons,planConfig,cartridge,commitConfig,cancelReload,updateWeapons,select,weaponSpec,
 GUNS,VARIANTS,fitVariant,loadTypes,validLoad,applyDefault,transfer,supplies,capacity,maxReserve} from '../weapons.js'
import {sperrgrund,klappbar,config,groups,validConfig,fitsSlot} from '../ausruestung.js'
import {takesLoad,reserveOf,halterVorrat,roundsOf,loadName,loads,validAmmo,initialAmmo,limit} from '../munition.js'
import {patronen,rounds} from '../beute.js'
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
 s.startGuns=[side?'mp':id,id==='lever'?'pump':'lever'];s.startSide=side?id:'pistol'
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
 for(const k of g.zweitRounds??Array(g.zweitMag??0).fill('normal'))counts[k]++
 for(const k of g.chamberLoads??[...roundsOf(g),...roundsOf(g,true)])if(k)counts[k]++
 return counts
}
assert.equal(Object.keys(GUNS).length,143);assert.equal(Object.keys(VARIANTS).length,6)
assert.deepEqual(new Set(Object.keys(GUNS)),new Set([...alle112,...neu120,...neu136,...neu138,...neu142,...neu128,'dual']))
assert.equal(uebung.length,143)
for(const names of [uebung,klassen.flatMap(q=>q[1]),Object.keys(tests)])assert.deepEqual(new Set(names),new Set(Object.keys(GUNS)))
for(const id of ['paint','air','baton'])assert(!uebung.includes(id)&&!fitsSlot(id,1))
assert.equal(uebungstasten[13],'nail');assert.equal(uebungstasten[16],'rivet')
// Wie bei paar.mjs kann das Kreuzprodukt auf mehrere Prozesse verteilt werden.
const [teil,von]=(process.argv[2]??'--teil=1/1').replace(/^--teil=/,'').split('/').map(Number)
assert(Number.isInteger(teil)&&Number.isInteger(von)&&teil>=1&&teil<=von)
let count=0
for(const id of uebung.filter(q=>alt47.includes(q)))for(const variant of [null,...Object.keys(VARIANTS).filter(v=>VARIANTS[v].id===id)]){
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
 const optionen=groups(makeGun(id),variant)
 if(['match','kurier','sturm'].includes(variant)||id==='vss')assert(!groups(makeGun(id),variant).some(r=>r.key==='muzzle'))
 for(const {key,options} of optionen){
  assert.notEqual(key,'daempfer')
  assert.notEqual(key,'silencer')
  assert(options.some(q=>!q.disabled),id+' '+key)
 }
 for(const c of teilwahl(config({id},variant),optionen,teil,von))for(const load of keys){
  const g=makeGun(id);w.slots[0]=g
  if(sperrgrund(id,c)||c.geklappt&&!klappbar(c.schaft)){assert(!validConfig(g,variant,c));continue}
  const mods={[id]:{config:c,variant:variant??'',...(takesLoad(id)?{load}:{})}}
  // Historische Kombinationen bleiben separat mit den damaligen Profilfeldern geprüft.
  if(c.vorderschaft==='standard'&&c.gehaeuse==='none'&&c.barrel==='standard'&&c.slide==='standard'&&c.carrier==='factory'&&c.schaft===makeGun(id).schaft&&!c.geklappt&&
     (!['brake','flash','linear','duplex'].includes(c.muzzle)||variant==='sturm')){
   const {barrel,slide,carrier,muzzle,schaft,geklappt,gehaeuse,vorderschaft,detail,...alt}=c
   alt.silencer=muzzle==='suppressor'&&variant!=='kurier'
   const altMods={[id]:{...mods[id],config:alt}}
   const neu=decodeProfiles({version:5,mods:altMods})
   if(neu){
    assert.deepEqual(neu,mods)
    const vorher=c.magazine!=='drum'&&!['schraeg','kurz','werfer','repetier','automatik'].includes(c.support)&&!(id==='eagle'&&alt.silencer)
    assert.deepEqual(decodeProfiles({version:4,mods:altMods}),vorher?mods:null)
   }
  }
  w.mods=decodeProfiles(JSON.parse(JSON.stringify({version:8,mods})))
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
// Der Halter gehört zum Exemplar. Abbruch, Laden eines Spielstands und
// ein Wechsel des Schafts dürfen die Belegung nicht zurücksetzen.
for(const id of ['double','lever']){
 const {s,w,g,tick,change,read}=test(id)
 const n=id==='double'?2:5
 assert(change('normal',{extra:'holder'}))
 tick(300)
 assert.equal(halterVorrat(g),n)
 g.mag--
 const vorher=total(g)
 tick(1,{reload:true})
 const mark=w.reload.marks.find(m=>m[1]===(id==='double'?'lock':'shell'))[0]
 tick(Math.floor(mark/dt)-1)
 read()
 cancelReload(w)
 assert.equal(halterVorrat(g),n)
 tick(1,{reload:true})
 tick(Math.ceil(mark/dt)+1)
 assert.equal(halterVorrat(current(read().w)),n-1)
 cancelReload(w)
 assert.deepEqual(total(g),vorher)
 assert(change('normal',{schaft:'none'}))
 tick(300)
 assert.equal(halterVorrat(current(read().w)),n-1)
 for(const wert of [-1,1.5,g.reserve+1]){
  const q=structuredClone(s)
  current(q.w).losePatronen=wert
  assert(!restore(JSON.stringify(q),q.op))
 }
 assert(change(id==='double'?'slug':'hard'))
 assert.equal(halterVorrat(g),n)
 tick(300)
 assert.equal(halterVorrat(current(read().w)),id==='double'?0:4)
 assert.deepEqual(total(g),vorher)
 assert(change(g.selected,{extra:'none'}))
 tick(300)
 assert.equal(current(read().w).losePatronen,undefined)
}
// Beim Sortenwechsel kann der Nachschub zwischen Griff und Einrasten
// eintreffen. Der Kontrollpunkt spielt die Buchungen in derselben Folge ab.
{
 const {w,g,tick,change,read}=test('double')
 assert(change('slug',{extra:'holder'}))
 tick(500)
 g.reserve=2
 assert(change('normal'))
 tick(12)
 supplies(w)
 const vorher=total(g)
 while(w.reload&&g.selected!==cartridge(w))tick()
 assert(w.reload)
 assert(g.losePatronen>w.reload.initialReserve)
 assert.equal(halterVorrat(current(read().w)),0)
 assert.deepEqual(total(g),vorher)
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
 assert(change('fire',{akimbo:true,muzzle:'suppressor'}));tick(150);read()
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
 assert(change('normal',{magazine:'long',support:'bipod',muzzle:'suppressor'}))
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
{
 const w=createWeapons(),g=makeGun('mp'),b=makeGun('mp5'),c=makeGun('uzi')
 w.slots=[c,g,b];w.slot=2
 g.mag=9;g.reserve=148;b.reserve=146;c.reserve=159
 g.stock.hard=limit(g.id,'hard')-1;g.stock.fire=limit(g.id,'fire')
 const q=makeGun('mp')
 initialAmmo(q,'normal',true)
 Object.assign(q,{mag:5,reserve:6,rounds:['fire','hard','normal','normal','normal']})
 q.stock.hard=2
 assert.equal(rounds(w,q),3,'Ausserhalb von Swissman nur gleiche Modelle')
 q.herkunft='2:drop'
 const vor=structuredClone({w,q}),betrag=patronen(q),quittung=[]
 assert.equal(rounds(w,q),8);assert.deepEqual({w,q},vor)
 assert.equal(transfer(w,g,q,false,(ziel,n)=>quittung.push([ziel.id,n])),8)
 assert.deepEqual(quittung,[['mp',3],['uzi',1],['mp5',4]])
 assert.equal(patronen(q),betrag-8);assert.equal(rounds(w,q),0)
 assert.deepEqual([g.mag,g.reserve,c.reserve,b.reserve,w.slot],[9,150,160,150,2])
 assert.deepEqual(q.rounds,['fire','hard','normal','normal'])
 assert.equal(q.stock.hard,1)
 for(const [i,target] of w.slots.entries()){
  assert.equal(target.stock.fire,vor.w.slots[i].stock.fire)
  assert.equal(target.stock.hard,vor.w.slots[i].stock.hard+Number(target===g))
 }
 const fremd=makeGun('akm')
 assert.equal(transfer(w,fremd,q),0);assert.equal(patronen(q),betrag-8)
}
{
 const w=createWeapons(),f=makeGun('pump'),d=makeGun('double'),q=makeGun('pump')
 w.slots=[w.slots[0],f,d]
 initialAmmo(q,'normal',true);q.herkunft='7:drop'
 q.mag=3;q.rounds=['normal','slug','dragon'];q.reserve=0
 f.reserve=maxReserve(f.id);f.stock.slug=limit(f.id,'slug');f.stock.dragon=limit(f.id,'dragon')
 d.reserve=0
 assert.equal(rounds(w,q),1);assert.equal(transfer(w,f,q),1)
 assert.deepEqual(q.rounds,['slug','dragon']);assert.equal(d.reserve,1)
 const träger=makeGun('carbine'),unter=makeGun('carbine')
 initialAmmo(unter,'normal',true);unter.support='werfer'
 unter.under={rounds:['gas'],selected:'gas',active:true,spent:false,ready:0,pump:null}
 const alt=structuredClone(unter.under),bestand=structuredClone(w.underStock)
 assert(transfer(w,träger,unter)>0)
 assert.deepEqual(unter.under,alt);assert.deepEqual(w.underStock,bestand)
}
for(const id of ['quad','sechser']){
 const w=createWeapons(),g=makeGun(id),q=makeGun(id)
 w.slots[1]=g
 // Dieser Test isoliert die beiden geladenen Standardgeschosse. Neue Spezialreserven getrennt prüfen.
 initialAmmo(q,'normal',true)
 q.reserve=0;g.reserve=maxReserve(id)-2
 const alt=structuredClone(q)
 assert.equal(rounds(w,q),2);assert.deepEqual(q,alt)
 assert.equal(transfer(w,g,q),2);assert.equal(q.mag,capacity(q)-2)
 if(id==='quad'){assert.deepEqual(q.tubes,[false,false,true,true]);assert.equal(q.tube,2)}
 else {assert.equal(q.chamber,2);assert.deepEqual(q.chamberLoads.slice(0,2),[null,null])}
 assert(pruefeWaffe(q,{w,t:1}))
}
console.log('Swissman · Familien, Mischladung, volle Fächer, unpassende Modelle, Unterlauf, Rohre und Trommel geprüft.')
