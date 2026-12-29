// Echte Ausrüstung, Abzüge, Munitionsbilanz und Kontrollpunkte aller Paare.
import assert from 'node:assert/strict'
import {makeGun,maxReserve,updateWeapons,current,commitConfig,capacity,planGun,cartridge,supplies,transfer} from '../weapons.js'
import {canPair,fitsSlot,config,waehleTeil} from '../ausruestung.js'
import {pruefeMontage,pruefeWaffe} from '../waffen-bestand.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {patronen} from '../beute.js'
import {angebot} from '../werkhof-handel.js'
import {waffenklassen} from '../werkstatt-klassen.js'

const paare=waffenklassen.flatMap(k=>['pistolen','revolver','mp'].includes(k.key)?k.ids:[])
paare.push('w1887','hs10','axe','double','shockwave')
assert.equal(paare.length,43)
let staende=0,marken=0
function probe(id,teile={}){
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),events=[]
 s.t=2
 function tick(i={},dt=1/120){
  s.t+=dt
  updateWeapons(s,i,dt,e=>events.push(e))
 }
 function lesen(voll=true){
  const name=id+' bei '+s.t+' / '+w.reload?.at
  assert(pruefeWaffe(g,s,w.slot),name+' Waffe')
  assert(pruefeMontage(s),name+' Ladeplan')
  if(!voll)return
  const q=restore(JSON.stringify(s),s.op)
  assert(q,name+' Kontrollpunkt')
  assert.deepEqual(current(q.w),g)
  assert.deepEqual(q.w.reload,w.reload)
  staende++
 }
 function umbau(paar){
  const n=patronen(g)
  assert(commitConfig(w,{...waehleTeil(g,'akimbo',paar),...teile},s.t),id+' Montage')
  lesen()
  tick({},w.install.duration*.73)
  lesen()
  tick({},.9)
  assert.equal(g.akimbo,paar)
  assert.equal(patronen(g),n,id+' Vorrat beim Umbau')
  lesen()
 }
 function laden(){
  if(!w.reload)tick({reload:true})
  const r=w.reload
  assert(r,id+' Ladebeginn')
  const n=patronen(g)
  lesen()
  for(const [zeit] of r.marks){
   tick({},Math.max(0,r.start+zeit+.000001-s.t))
   lesen(w.reload==null||r.at===Math.floor(r.marks.length/2))
   assert.equal(patronen(g),n,id+' Munitionsbilanz bei '+zeit)
   marken++
  }
  assert(!w.reload)
 }
 function druck(links=false,rechts=false){
  const vor=events.length
  tick({fire:true,pressed:true,links,rechts,linksDruck:links,rechtsDruck:rechts})
  tick({},1.1)
  return events.slice(vor).filter(e=>e.type==='shot')
 }
 return {s,w,g,lesen,tick,umbau,laden,druck,events}
}
for(const id of paare){
 assert(canPair(id),id)
 const {g,w,lesen,tick,umbau,laden,druck}=probe(id)
 const vorher=patronen(g)
 umbau(true)
 const cap=capacity(g)
 assert.equal(g.left,cap,id+' links beim Ziehen')
 for(const hand of ['R','L']){
  const a=druck()
  assert.equal(a[0]?.hand,hand,id+' Wechsel')
  assert(a.every(e=>e.hand===hand),id)
 }
 lesen()
 const doppelt=id==='af2011'?2:1
 assert.equal(patronen(g),vorher-2*doppelt,id+' Munitionsabzug')
 laden()
 assert.deepEqual([g.left,g.mag],[cap,cap],id)
 tick({optik:true});tick({},.3)
 assert(g.handwahl,id+' getrennte Abzüge')
 const links=druck(true)
 assert(links.length&&links.every(e=>e.hand==='L'),id+' linke Hand')
 assert.equal(g.mag,cap)
 const kauf=angebot({w,hof:{geld:20000}},id)
 assert.deepEqual([kauf.links,kauf.mag],[g.left,g.mag],id+' Werkhof')
 const rechts=druck(false,true)
 assert(rechts.length&&rechts.every(e=>e.hand==='R'),id+' rechte Hand')
 if(id==='cop357')assert.equal(rechts[0].fromChamber,3)
 lesen()
 const beide=druck(true,true)
 assert.deepEqual([...new Set(beide.map(e=>e.hand))],['L','R'],id+' gleichzeitig')
 if(id==='cop357')assert.deepEqual(beide.map(e=>e.fromChamber),[2,2])
 const rest=[g.left,g.mag,g.leftSpent,g.spent]
 umbau(false);umbau(true)
 assert.deepEqual([g.left,g.mag,g.leftSpent,g.spent],rest,id+' Holster')
 tick({optik:true});tick({},.3)
 supplies(w)
 laden()
 assert.equal(g.mag,cap,id)
 assert.equal(g.left,cap,id)
}
// Die Zentralläufe des LeMat dürfen die Trommel weder leeren noch auffüllen.
{
 const {s,w,g,umbau,tick,druck,lesen,laden}=probe('lemat')
 umbau(true)
 assert.deepEqual([g.schrot,g.leftSchrot,g.reserve],[1,1,26])
 g.reserve=3
 tick({alt:true});tick({},.3)
 assert(g.alt)
 const n=patronen(g)
 assert.equal(druck()[0].hand,'R')
 lesen()
 assert.equal(druck()[0].hand,'L')
 assert.deepEqual([g.mag,g.left,g.schrot,g.leftSchrot],[9,9,0,0])
 assert.equal(patronen(g),n-2)
 laden()
 assert.deepEqual([g.schrot,g.leftSchrot,g.reserve],[1,1,1])
 tick({optik:true});tick({},.3)
 assert.deepEqual(druck(true,true).map(e=>e.hand),['L','R'])
 laden()
 assert.deepEqual([g.schrot,g.leftSchrot,g.reserve],[1,0,0])
 assert.equal(druck(true).length,0)
 assert.equal(druck(false,true)[0].hand,'R')
 assert.equal(patronen(g),n-5)
 lesen()
 const f=structuredClone(s)
 current(f.w).leftSchrot=2
 assert(!restore(JSON.stringify(f),s.op))
 const q=planGun(makeGun('lemat'),null,{...config(g),akimbo:true}).gun
 // Genau eine Patrone bleibt im Fundstück, wenn die Reserve voll ist.
 g.reserve=maxReserve(g.id)-patronen(q)+1
 const gesamt=patronen(q)+patronen(g)
 transfer(w,g,q)
 assert.equal(patronen(q)+patronen(g),gesamt)
 assert.equal(q.leftSchrot,1)
 assert.equal(patronen(q),1)
}
// Die kurze Baikal zieht bei Mischladung zwei eigene Schussereignisse je
// Hand. Mit einer einzelnen Patrone bleibt der zweite Lauf still.
{
 const {g,umbau,lesen,tick,druck,laden}=probe('double',{fireMode:'both'})
 umbau(true)
 assert.equal(g.schaft,'none');assert.equal(g.barrel,'short')
 g.leftRounds=['normal','slug']
 tick({optik:true});tick({},.3)
 const a=druck(true,true)
 assert.deepEqual(a.map(q=>[q.hand,q.load,q.alt]),[['L','normal',false],['L','slug',false],['R','normal',true]])
 assert.deepEqual([g.mag,g.left,g.spent,g.leftSpent],[0,0,2,2])
 lesen()
 g.reserve=3;laden()
 assert.deepEqual([g.mag,g.left],[2,1])
 const b=druck(true)
 assert.equal(b.length,1)
 assert(!b[0].alt&&b[0].lauf===1)
 assert.equal(g.mag,2)
 lesen()
}
// Der reine Wechsel bei zwei vollen Flinten bucht keine Reserveschüsse ab.
{
 const {w,g,s,umbau,lesen,laden}=probe('double')
 umbau(true)
 g.reserve=2
 assert(commitConfig(w,config(g),s.t,()=>{},'slug'))
 assert.deepEqual(w.reload.hands,['R','L'])
 laden()
 assert.deepEqual([g.mag,g.left,g.reserve],[2,2,2])
 assert.equal(cartridge(w,g,'R'),'slug')
 assert.equal(cartridge(w,g,'L'),'slug')
 lesen()
}
{
 const {w,g,umbau,lesen,tick,druck}=probe('vector',{fireMode:'burst'})
 umbau(true)
 tick({pressed:true});tick({},.05)
 assert.deepEqual(w.pulses.map(q=>q.hand),['R','R'])
 tick({},.5)
 g.left=1
 assert.deepEqual(druck().map(q=>q.hand),['L'])
 lesen()
}
// Ein leerer oder bereits geholsterter Partner darf bei den neuen
// Ladearten weder den Plan verkürzen noch eine Patrone duplizieren.
for(const [id,teile] of [['c96',{magazine:'long'}],['sw500',{}],['sw500',{extra:'speedloader'}],['lemat',{}],['shockwave',{}]]){
 const {s,w,g,umbau,lesen,druck,laden,tick}=probe(id,teile)
 umbau(true);supplies(w)
 const vorher=patronen(g),cap=capacity(g),geladen=g.mag+g.left
 while(g.left||g.mag)assert(druck().length,id)
 assert.equal(patronen(g),vorher-geladen,id)
 lesen()
 laden()
 assert.deepEqual([g.mag,g.left],[cap,cap])
 if(id==='sw500'){
  assert.equal(cartridge(w,g,'L'),'normal')
  assert(commitConfig(w,config(g),s.t,()=>{},'hard'))
  assert(w.reload)
  laden()
  assert.equal(cartridge(w,g,'L'),'hard')
  assert.equal(cartridge(w,g,'R'),'hard')
  const f=structuredClone(s)
  current(f.w).leftChamberLoads[0]='invalid'
  assert(!restore(JSON.stringify(f),s.op))
 }
 tick({optik:true});tick({},.3)
 assert.equal(druck(true)[0].hand,'L')
 assert.equal(druck(false,true)[0].hand,'R')
 umbau(false);laden()
 assert.equal(g.left,cap-1)
 umbau(true)
 assert.equal(g.left,cap-1)
 lesen()
}
console.log(paare.length+' Paare, '+staende+' Kontrollpunkte und '+marken+' Zeitmarken bestanden.')
