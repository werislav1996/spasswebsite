import {sammeltHuelsen} from '../paar-mechanik.js'
import {setRounds} from '../munition.js'
// Die Vorschau und jede wiederaufgenommene Ladephase benutzen den Ablauf
// des Spiels. Die Modellprobe benötigt keine Karte und keine Schussziele.
import assert from 'node:assert/strict'
import {GUNS,createWeapons,updateWeapons,ladezeit,makeGun,capacity,supplies,planConfig} from '../weapons.js'
import {groups,config,canPair,paarConfig,validConfig,fitsSlot} from '../ausruestung.js'
import {pruefeMontage,pruefeWaffe} from '../waffen-bestand.js'
const dt=1/120
// Lange Rohre im Paar. Reserve nach der Montage und separater Nachschub
// während des ersten Ladevorgangs, bevor die erste Patrone eingesetzt ist.
const knapp={shockwave:[8,7],w1887:[8,7],axe:[13,8]}
const nachgeladen=new Set()
let folgen=0,phasen=0
function probe(id,teile,leer,unterbrechen=false){
 const w=createWeapons(),s={waffenstand:9,items:{},enemies:[],t:2,w,p:{x:0,y:0,z:0,pitch:0,yaw:0,speed:0,ground:true}}
 w.slot=fitsSlot(id,0)?0:1
 const basis=w.slots[w.slot]=makeGun(id)
 const c=paarConfig(id,{...config(basis),...teile})
 assert(validConfig(basis,null,c),id+' '+JSON.stringify(teile))
 const plan=planConfig(w,c)
 assert(plan.ok,id+' Montage '+plan.reason)
 const g=w.slots[w.slot]=plan.gun
 if(g.magazine==='coupled'){
  assert.equal(g.zweitMag,30)
  assert.equal(g.reserve,basis.reserve-30)
 }
 const cap=capacity(g)
 // Auch die Kammern der Judge, die beiden Magazine der Snake und das
 // ausgewählte Rohr der KSG müssen zur simulierten Restmenge passen.
 setRounds(g,Array(leer?0:Math.max(0,cap-2)).fill('normal'))
 if(id==='quad')g.tubes=g.tubes.map((_,j)=>j<g.mag)
 if(['revolver','double','gl','flare','sechser','sw500','saa','rhino','six12','striker'].includes(id))g.spent=cap-g.mag
 if(g.akimbo){
  // Der Montageplan hat die zweite Hand bereits auf Kosten der Reserve
  // geladen. Beide Hände müssen schon beim Start zum Laden eingeplant
  // sein, auch wenn die rechte Trommel nur zwei Patronen braucht.
  if(g.reserve<=(leer?cap:2))supplies(w)
  assert(g.leftLoaded)
  setRounds(g,Array(leer?0:cap-1).fill('normal'),true)
  if(sammeltHuelsen(id))g.leftSpent=cap-g.left
  if(id==='sw500'){
   g.leftChambers=g.leftChambers.map((_,j)=>j<g.left?'live':'spent')
   g.leftChamberLoads=g.leftChambers.map(k=>k==='live'?'normal':null)
  }
 }
 if(id==='sechser'||id==='sw500'){g.chambers=g.chambers.map((_,j)=>j<g.mag?'live':'spent');g.chamberLoads=g.chambers.map(k=>k==='live'?'normal':null)}
 const zweitVorher=g.mag
 const engpass=knapp[id]&&g.akimbo&&leer&&g.magazine==='long'
 if(engpass)assert.deepEqual([cap,g.mag,g.left,g.reserve],[7,0,0,knapp[id][0]])
 const {r,dauer}=laden(s,g,teile,true,unterbrechen)
 if(g.magazine==='coupled'){
  assert.equal(r.kind,'koppeln')
  assert(g.zweitAktiv)
  assert.equal(g.mag,30)
  assert.equal(g.zweitMag,zweitVorher)
  assert.equal(ladezeit(w),0)
 }else if(unterbrechen){
  assert(r.closing&&r.duration<dauer)
 }else{
  if(engpass){
   // Der Nachschub darf keine neuen Marken in den laufenden Plan einfügen.
   const [start,zugang]=knapp[id],fehlend=2*cap-start
   const haende=plan=>plan.marks.filter(([,k])=>k==='shell').map(([,k,h])=>h)
   assert.deepEqual(haende(r),[...Array(cap).fill('R'),...Array(start-cap).fill('L')])
   assert.equal(r.initialReserve,start)
   assert.deepEqual(r.zugang.map(([,n])=>n),[zugang])
   assert.deepEqual([g.mag,g.left,g.reserve],[cap,start-cap,zugang])
   const zweite=laden(s,g,teile,false).r
   assert.deepEqual(haende(zweite),Array(fehlend).fill('L'))
   assert.equal(zweite.initialReserve,zugang)
   assert.deepEqual([g.mag,g.left,g.reserve],[cap,cap,zugang-fehlend])
   assert.equal(g.mag+g.left+g.reserve,start+zugang)
   nachgeladen.add(id)
  }
  if(g.mag<cap||g.akimbo&&g.left<cap)assert.equal(g.reserve,0,id+' Reserve ausgeschöpft')
  if(g.reserve)assert.equal(g.mag,cap)
  assert.equal(ladezeit(w),0)
 }
}
function laden(s,g,teile,nachschub,unterbrechen=false){
 const {w}=s,{id}=g
 const vorher=structuredClone(w),dauer=ladezeit(w,g)
 assert.deepEqual(w,vorher)
 const tick=i=>{s.t+=dt;updateWeapons(s,i,dt)}
 tick({reload:true})
 const r=w.reload
 assert.equal(dauer,r?.duration??0)
 assert(dauer>0)
 const lesen=()=>{
  const v=JSON.parse(JSON.stringify(s))
  const text=id+' '+JSON.stringify(teile)+' Marke '+r.at+' bei '+(s.t-r.start)
  assert(pruefeWaffe(v.w.slots[w.slot],v,w.slot),text)
  assert(pruefeMontage(v),text)
  const vor=structuredClone(v.w)
  ladezeit(v.w)
  assert.deepEqual(v.w,vor)
  v.w.reload.marks.at(-1)[0]+=.0125
  assert(!pruefeMontage(v),text)
  phasen++
 }
 lesen()
 let zugang=false
 assert(dauer<=10,id+' überschreitet das Speicherformat')
 for(let j=0;j<Math.ceil(dauer/dt)+2&&w.reload;j++){
  if(nachschub&&!zugang&&s.t-r.start>.47){
   supplies(w,false,.37)
   zugang=true
   lesen()
  }
  const marke=r.at,schliessen=unterbrechen&&!r.closing&&g.mag&&s.t-r.start>.95
  tick({pressed:!!schliessen})
  if((marke!==r.at||schliessen)&&w.reload)lesen()
 }
 assert(!w.reload,id+' Ladefolge nicht fertig')
 folgen++
 return {r,dauer}
}
for(const id of Object.keys(GUNS)){
 if(id==='dual')continue
 if(id==='bar'){assert.equal(ladezeit(createWeapons(),makeGun(id)),0);continue}
 const reihen=groups(makeGun(id),null)
 const optionen=(key,standard)=>reihen.find(r=>r.key===key)?.options.map(q=>q.value)??[standard]
 for(const magazine of optionen('magazine','standard'))for(const extra of optionen('extra','none')){
  for(const akimbo of canPair(id)?[false,true]:[false]){
   for(const leer of [true,false])probe(id,{magazine,extra,akimbo},leer)
  }
  if(id==='pump'||id==='spas'||id==='lever')probe(id,{magazine,extra},true,true)
 }
}
assert.deepEqual(nachgeladen,new Set(Object.keys(knapp)))
console.log(folgen,'Ladefolgen mit',phasen,'gesicherten Phasen, Restmunition, Nachschub und Abbruch vor dem nächsten Einsetzen geprüft.')
