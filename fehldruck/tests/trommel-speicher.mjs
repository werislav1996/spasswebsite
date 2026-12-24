// Zusätzliche Trommeln im Kontrollpunkt, einschliesslich der beiden Kästen des G36C.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {exemplare} from '../waffen-bestand.js'
import {config,fitsSlot,groups,teileAusWaffe,canPair,capacity} from '../ausruestung.js'
import {makeGun,current,commitConfig,updateWeapons,maxReserve,planConfig} from '../weapons.js'

const neu={g18:50,b93:40,mp7:60,scar:50,aug:60,famas:60,g36c:60,vss:30,shield:25,rifle:15,fern:12,m82:15,lmg:120,m60:150,mg42:125}
const dt=1/120
let gespeichert=0
function start(id){
 const s=newGame(false,'tower'),seite=!fitsSlot(id,1)
 s.t=5;s.startSide=seite?id:'pistol';s.startGuns=[seite?'mp':id,'lever']
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.w.slot=seite?0:1
 return s
}
const lade=s=>restore(JSON.stringify(s),s.op)
function pruefe(s){
 const v=lade(s)
 assert(v,current(s.w).id+' bei '+s.t)
 for(const k of ['slots','install','reload','mods','underStock'])assert.deepEqual(v.w[k],s.w[k],k)
 gespeichert++
 return v
}
function schritt(s,input={}){
 s.t+=dt
 updateWeapons(s,input,dt)
}
function bis(s,ziel){
 for(let i=0;i<1200&&!ziel();i++)schritt(s)
 assert(ziel())
}
function umbau(s,teile){
 const w=s.w,g=current(w),c={...config(g),...teile}
 w.mods={[g.id]:{config:c}}
 assert.deepEqual(decodeProfiles({version:8,mods:w.mods}),w.mods)
 assert(commitConfig(w,c,s.t))
 schritt(s)
 assert(w.install&&!w.install.locked)
 const kopie=pruefe(s)
 bis(s,()=>w.install.locked)
 pruefe(s)
 bis(s,()=>!w.install)
 bis(kopie,()=>!kopie.w.install)
 assert.deepEqual(current(kopie.w),g)
 assert.deepEqual(config(current(pruefe(s).w)),c)
}
function nachladen(s){
 const w=s.w
 schritt(s,{reload:true})
 assert(w.reload)
 const anfang=pruefe(s)
 const r=w.reload
 for(const [zeit,aktion] of r.marks)if(['out','belt','lock'].includes(aktion)){
  bis(s,()=>s.t>=r.start+zeit)
  pruefe(s)
 }
 bis(s,()=>!w.reload)
 bis(anfang,()=>!anfang.w.reload)
 assert.deepEqual(current(anfang.w),current(pruefe(s).w))
}
for(const [id,n] of Object.entries(neu)){
 const s=start(id),g=current(s.w),alt=g.mag+g.reserve
 const o=groups(g).find(r=>r.key==='magazine').options.find(o=>o.value==='drum')
 const name=['lmg','m60','mg42'].includes(id)?'Gurttrommel':id==='g36c'?'Doppeltrommel':'Trommel'
 assert.equal(o.label,name+' · '+n)
 umbau(s,{magazine:'drum'})
 assert.equal(capacity(g),n)
 assert.equal(g.mag+g.reserve,alt)
 const fehler=structuredClone(s)
 current(fehler.w).mag=n+1
 assert.equal(lade(fehler),null)
 // Für den Wechsel der leeren Trommel genau eine Füllung bereitstellen.
 g.mag=0;g.reserve=n
 nachladen(s)
 assert.deepEqual([g.mag,g.reserve],[n,0])
 g.reserve=maxReserve(id)
 const vorher=structuredClone(s.w)
 assert(!planConfig(s.w,{...config(g),magazine:'standard'}).ok)
 assert.deepEqual(s.w,vorher)
 g.reserve=0
 umbau(s,{magazine:'standard'})
 assert.equal(g.mag+g.reserve,n)
 if(canPair(id)){
  umbau(s,{magazine:'drum',akimbo:true})
  g.mag=g.left=0;g.reserve=n+3
  nachladen(s)
  assert.deepEqual([g.mag,g.left,g.reserve],[n,3,0])
 }
 // Eingeschobene Teile aus der neuen Ausgabe bleiben in den alten Formaten ungültig.
 const basis=config({id}),trommel={...basis,magazine:'drum'}
 assert.equal(decodeProfiles({version:5,mods:{[id]:{config:teileAusWaffe(trommel)}}}),null)
 assert.equal(decodeProfiles({version:6,mods:{[id]:{config:{...trommel,daempfer:'standard'}}}}),null)
 const sieben=start(id)
 sieben.waffenstand=7
 for(const q of exemplare(sieben))if(q){
  if(q.id==='gatling'){q.barrel=q.rotorIndex;delete q.rotorIndex}else delete q.barrel
  if(q.id==='shield')q.schaft=q.carrier
  if(q.id==='vss')q.silencer=false
  delete q.carrier;delete q.muzzle;delete q.slide
  q.daempfer='standard'
 }
 assert(lade(sieben),'Prüfdaten für Waffenstand 7')
 current(sieben.w).magazine='drum'
 assert.equal(lade(sieben),null)
}
for(const id of ['scar','g36c']){
 const s=start(id),g=current(s.w)
 for(const [key,value] of [['support','flamme'],['magazine','drum']]){
  const anders=key==='support'?'magazine':'support'
  const o=groups({...g,[key]:value}).find(r=>r.key===anders).options.find(o=>o.value===(anders==='support'?'flamme':'drum'))
  assert.match(o.disabled,/Tankwechsel/)
 }
 assert(!planConfig(s.w,{...config(g),magazine:'drum',support:'flamme'}).ok)
 umbau(s,{magazine:'drum',support:'werfer'})
 const unten=structuredClone([g.under,s.w.underStock])
 nachladen(s)
 assert.deepEqual([g.under,s.w.underStock],unten)
}
{
 const s=start('g36c'),g=current(s.w)
 umbau(s,{magazine:'drum'})
 nachladen(s)
 assert.equal(g.mag,60)
 const reserve=g.reserve
 umbau(s,{magazine:'coupled'})
 assert.deepEqual([g.mag,g.zweitMag,g.reserve],[30,30,reserve])
 assert(g.stock.hard>0)
 const hart=g.stock.hard
 g.stock.hard--;g.reserve++
 g.zweitRounds=['hard',...Array(29).fill('normal')]
 pruefe(s)
 umbau(s,{magazine:'drum'})
 assert.deepEqual([g.mag,g.reserve,g.stock.hard],[30,reserve+30,hart])
 for(const k of ['zweitMag','zweitAktiv','zweitRounds'])assert(!Object.hasOwn(g,k))
 nachladen(s)
 assert.deepEqual([g.mag,g.reserve],[60,reserve])
}
console.log(Object.keys(neu).length+' neue Trommeln und '+gespeichert+' Kontrollpunkte mit Montage, Nachladen, Akimbo und Koppelmagazin geprüft.')
