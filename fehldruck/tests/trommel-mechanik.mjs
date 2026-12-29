// Echte Montagen und Ladephasen bei 120 Hz, einschliesslich Speicherprüfung
// nach der Übergabe. Die Bilanz zählt beide Hände und die gemeinsame Reserve.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {config,capacity,fitsSlot,canPair} from '../ausruestung.js'
import {reserveOf,roundsOf,setRounds} from '../munition.js'
import {makeGun,current,updateWeapons,weaponSpec,ladezeit,planConfig,commitConfig,cancelReload,
        maxReserve,usesMagazine,applyDefault,transfer,supplies} from '../weapons.js'

const neu={g18:50,b93:40,mp7:60,scar:50,aug:60,famas:60,g36c:60,vss:30,shield:25,
 rifle:15,fern:12,m82:15,lmg:120,m60:150,mg42:125}
const dt=1/120,gurte=['lmg','m60','mg42']
let sicherungen=0,schuesse=0
function bilanz(g){
 const list=[...roundsOf(g),...roundsOf(g,true),...(g.zweitRounds??Array(g.zweitMag??0).fill('normal'))]
 return reserveOf(g)+list.length
}
function stand(id){
 const s=newGame(false,'tower'),w=s.w,j=fitsSlot(id,1)?1:0
 s.t=5;s.startGuns=[j?id:'mp','pump'];s.startSide=j?'pistol':id
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=j
 const g=current(w),events=[]
 function tick(i={}){
  s.t+=dt;updateWeapons(s,i,dt,a=>events.push(a))
 }
 function bis(f){
  for(let i=0;i<900&&!f();i++)tick()
  assert(f(),id+' Zeitlimit '+f)
 }
 function probe(){
  const v=restore(JSON.stringify(s),s.op)
  assert(v,id+' Kontrollpunkt '+s.t+' '+JSON.stringify(w.install??w.reload??g))
  assert.deepEqual(current(v.w),g)
  sicherungen++
  return v
 }
 function wechseln(teile){
  const c={...config(g),...teile},vor=structuredClone(w),bestand=bilanz(g)
  const plan=planConfig(w,c)
  assert(plan.ok,id+' '+plan.reason)
  assert.deepEqual(w,vor)
  assert.deepEqual(bilanz(plan.gun),bestand)
  assert(commitConfig(w,c,s.t));probe()
  bis(()=>w.install?.locked);probe()
  bis(()=>!w.install)
  assert.deepEqual(bilanz(g),bestand)
  assert.deepEqual(config(g),c)
 }
 function laden(schnell=false,abwurf=schnell,marke=()=>{}){
  const zeit=ladezeit(w)
  tick({reload:true})
  const r=w.reload
  assert(r,id+' Wechsel startet')
  assert.equal(r.duration,zeit)
  if(schnell){
   for(let i=0;i<7;i++)tick()
   tick({reload:true})
  }
  assert.equal(!!r.fast,abwurf)
  assert.equal(r.duration,abwurf?zeit*.68:zeit)
  probe()
  while(w.reload){
   const at=r.at
   bis(()=>r.at!==at)
   const v=probe()
   for(const [,aktion,hand='R'] of r.marks.slice(at,r.at))marke(aktion,hand,v)
  }
  return r
 }
 return {s,w,g,tick,bis,probe,wechseln,laden,events}
}
for(const [id,cap] of Object.entries(neu)){
 const {w,g,tick,probe,wechseln,laden,events}=stand(id)
 const standard=weaponSpec(w),bestand=bilanz(g)
 const start=applyDefault({mods:{[id]:{config:{...config(g),magazine:'drum'}}}},makeGun(id))
 assert.equal(capacity(start),cap);assert.deepEqual(bilanz(start),bestand)
 wechseln({magazine:'drum'})
 const spec=weaponSpec(w),kurz=['g18','b93','shield'].includes(id),gurt=gurte.includes(id)
 assert.equal(usesMagazine(id),!gurt)
 assert.equal(spec.cap,cap)
 assert.equal(g.mag,standard.cap)
 for(const key of ['rate','damage','spread','kick','range'])assert.equal(spec[key],standard[key])
 assert.equal(spec.ads,standard.ads*(kurz?1.12:id==='mp7'?1.14:1.16))
 for(const key of ['empty','tactical'])assert.equal(spec[key],standard[key]*(kurz?1.25:id==='mp7'?1.27:1.30))

 // Leer nachladen, dann die ganze Trommel über den tatsächlichen Abzug leeren.
 g.mag=0;g.reserve=cap
 const leer=laden()
 assert.equal(leer.duration,spec.empty)
 if(gurt)assert.deepEqual(leer.marks.map(m=>m[1]),['grip','lid','out','insert','belt','lock','boltBack','boltForward','ready'])
 assert.deepEqual([g.mag,g.reserve],[cap,0])
 for(let i=0;i<4400&&g.mag;i++)tick({fire:true,pressed:true})
 assert.equal(g.mag,0,id)
 const feuer=events.filter(e=>e.type==='shot')
 assert.equal(feuer.length,cap)
 assert(feuer.every(e=>e.magazine==='drum'&&e.load==='normal'))
 assert.equal(feuer.filter(e=>e.last).length,1)
 assert(!events.some(e=>e.type==='spentMag'))
 schuesse+=feuer.length
 probe()

 for(const schnell of [false,true]){
  const p=stand(id)
  p.wechseln({magazine:'drum'})
  p.g.mag=3;p.g.reserve=cap+1
  const abwurf=schnell&&!gurt,vor=bilanz(p.g)
  const r=p.laden(schnell,abwurf,(aktion,hand,v)=>{
   if(aktion!=='out')return
   assert.equal(hand,'R')
   cancelReload(v.w)
   assert.equal(current(v.w).mag,abwurf?0:3)
   assert(restore(JSON.stringify(v),v.op))
  })
  assert.equal(r.duration,spec.tactical*(abwurf?.68:1))
  const verloren=p.events.filter(a=>a.type==='spentMag')
  assert.deepEqual(verloren.map(e=>[e.magazine,e.hand,e.remaining]),abwurf?[['drum','R',3]]:[])
  assert.deepEqual(bilanz(p.g),vor-(abwurf?3:0))
  assert.equal(p.g.mag,cap)
  p.wechseln({magazine:'standard'})
  assert.equal(p.g.mag,standard.cap)
  assert.deepEqual(bilanz(p.g),vor-(abwurf?3:0))
 }

 // Auch voll bestückte Spezialtrommeln lassen sich genau einmal bergen.
 const quelle=makeGun(id),ziel=makeGun(id)
 quelle.magazine='drum';quelle.reserve=0;ziel.reserve=0
 for(const k in quelle.stock){quelle.stock[k]=0;ziel.stock[k]=0}
 setRounds(quelle,Array(cap).fill('hard'))
 const vorher=bilanz(quelle)
 assert.equal(transfer(w,ziel,quelle,true),cap)
 assert.deepEqual(bilanz(quelle),vorher)
 assert.equal(transfer(w,ziel,quelle),cap)
 assert.equal(transfer(w,ziel,quelle),0)
 assert.equal(reserveOf(ziel,'hard'),cap);assert.equal(quelle.mag,0)
}

// Auch bei vorhandenen Trommeln dieselbe Prüfung für beide Hände durchführen.
for(const id of ['g18','b93','mp7','pistol','compact','eagle','mp','mp5','uzi']){
 assert(canPair(id))
 const cap=capacity({id,magazine:'drum'})
 for(const leer of ['R','L','beide']){
  const {g,wechseln,laden}=stand(id)
  wechseln({magazine:'drum',akimbo:true})
  g.mag=leer==='L'?cap:0;g.left=leer==='R'?cap:0;g.reserve=cap+2
  const vor=bilanz(g)
  assert.deepEqual(laden().hands,leer==='beide'?['R','L']:[leer])
  assert.deepEqual([g.mag,g.left],[cap,leer==='beide'?2:cap])
  assert.deepEqual(bilanz(g),vor)
  wechseln({akimbo:false,magazine:'standard'})
  assert(g.left<=capacity(g))
 }
 for(const knapp of [true,false]){
  const {g,w,wechseln,laden,events}=stand(id)
  wechseln({magazine:'drum',akimbo:true})
  g.selected='hard';g.reserve=0
  setRounds(g,['hard','hard']);setRounds(g,['hard'],true)
  g.reserve=cap+(knapp?0:1)
  const vor=bilanz(g)
  let zugang=0
  const r=laden(true,!knapp,(aktion,hand,v)=>{
   if(aktion==='lock'&&hand==='R'){
    // Die zweite Hand darf den neuen Nachschub für Hartkern verwenden.
    const rest=g.reserve
    supplies(w,false,.4)
    zugang=g.reserve-rest
    assert.equal(current(v.w).mag,cap)
   }
   if(aktion==='out'&&hand==='L'){
    cancelReload(v.w)
    assert.equal(current(v.w).left,knapp?1:0)
    assert(restore(JSON.stringify(v),v.op))
   }
  })
  assert.deepEqual(r.hands,['R','L'])
  assert.deepEqual(events.filter(e=>e.type==='spentMag').map(e=>[e.hand,e.remaining]),knapp?[]:[['R',2],['L',1]])
  assert.equal(bilanz(g),vor+zugang-(knapp?0:3))
  assert.deepEqual([g.mag,g.left],[cap,Math.min(cap,(knapp?3:1)+zugang)])
  assert(roundsOf(g,true).every(k=>k==='hard'))
  assert.equal(g.stock.hard,0)
 }
}

// Nur eine Hand ist beim Beginn versorgbar. Nachschub während des
// Griffs verlängert den Ablauf nicht überraschend um eine zweite Hand.
{
 const {w,g,wechseln,laden}=stand('g18')
 wechseln({magazine:'drum',akimbo:true})
 assert.equal(g.reserve,1)
 g.mag=48;g.left=49
 const nachschub=Math.ceil((maxReserve(g.id)-g.reserve)*.37)
 const r=laden(false,false,aktion=>{if(aktion==='grip')supplies(w,false,.37)})
 assert.deepEqual(r.hands,['R'])
 assert.deepEqual([g.mag,g.left,g.reserve],[50,49,nachschub-1])
 assert.deepEqual(laden().hands,['L'])
 assert.deepEqual([g.mag,g.left,g.reserve],[50,50,nachschub-2])
}

// Im Paarbetrieb bleibt eine angefangene 93R-Salve an ihrer Trommel.
// Auch bei zwei Restpatronen darf die letzte nicht von der anderen Hand kommen.
{
 const {w,g,wechseln,events,tick,bis,probe}=stand('b93')
 wechseln({magazine:'drum',akimbo:true,fireMode:'burst'})
 g.mag=2;g.left=3;g.reserve=0
 for(const hand of ['R','L']){
  tick({fire:true,pressed:true})
  bis(()=>!w.burst&&g[hand==='R'?'mag':'left']===0)
  for(let j=0;j<38;j++)tick()
  probe()
 }
 assert.deepEqual(events.filter(e=>e.type==='shot').map(e=>e.hand),['R','R','L','L','L'])
 schuesse+=5
}

// Der zweite Kasten ist ein eigener Bestand. Bei der Demontage werden
// Sonderpatronen auch dann verbucht, wenn nur der hintere Kasten sie führt.
{
 const {w,g,wechseln,laden,probe,tick,bis}=stand('g36c')
 wechseln({magazine:'coupled'})
 assert.deepEqual([g.mag,g.zweitMag,g.reserve],[30,30,60])
 g.zweitRounds=Array(30).fill('hard')
 const vor=bilanz(g)
 wechseln({magazine:'drum'})
 assert.deepEqual([g.mag,g.reserve],[30,90]);assert.equal(g.stock.hard,0)
 for(const key of ['zweitMag','zweitAktiv','zweitRounds'])assert.equal(g[key],undefined)
 laden()
 assert.deepEqual([g.mag,g.reserve],[60,60])
 wechseln({magazine:'coupled'})
 assert.deepEqual([g.mag,g.zweitMag,g.reserve],[30,30,60])
 tick({koppeln:true});probe();bis(()=>!w.reload)
 assert(g.zweitAktiv)
 wechseln({magazine:'drum'})
 assert.deepEqual(bilanz(g),vor)
 g.mag=60;g.reserve=maxReserve(g.id)
 const c={...config(g),magazine:'standard'},alt=structuredClone(w)
 assert(!planConfig(w,c).ok)
 assert.deepEqual(w,alt)
}
console.log('Trommeln · 15 neue Modelle, 9 Paare, 3 Gurtwaffen, G36C mit Koppelung,',schuesse,'Schüsse und',sicherungen,'Kontrollpunkte.')
