// Materialausgabe, Beutetausch und Kontrollpunkte auf der laufenden Spieluhr.
// Auch im Hafen bleiben Wachen, Flugzeit und Sprengwirkung eingeschaltet.
import assert from 'node:assert/strict'
import {book} from '../bilanz.js'
import {saveProfiles} from '../werkstatt-profil.js'
import {setKit,fresh,newPlus,checkpoint,resumeMission,resumePlus} from '../progress.js'
import {newGame,step} from '../mission.js'
import {take} from '../beute.js'
import {restore} from '../save.js'
import {snapshot,checkBackup,replaceBackup} from '../sicherung.js'
import {config,groups,setConfig,validConfig} from '../ausruestung.js'
import {GUNS,current,commitConfig,planConfig,capacity,maxReserve,makeGun,createWeapons,
  weaponSpec,zoom,updateWeapons,fitVariant,supplies} from '../weapons.js'

const files=new Map()
globalThis.localStorage={getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)}
const dt=1/120
function start(id,op='depot'){
 assert(setKit(id,'pump',false,'eagle'))
 const s=fresh(op)
 assert.equal(current(s.w).id,id)
 return s
}
function lauf(s,n,input={},emit=()=>{}){
 for(let i=0;i<n;i++)step(s,{...input,autoAmmo:false},dt,emit)
 assert.equal(s.mode,'play')
}
function bis(s,ziel,emit){
 for(let i=0;i<660;i++){
  if(ziel())return
  lauf(s,1,{},emit)
 }
 assert.fail('Zeitlimit für '+ziel)
}
function lesen(s){
 const v=restore(JSON.stringify(s),s.op)
 assert(v,'Stand bei '+s.t+' s für '+current(s.w).id)
 assert.deepEqual(v.w.slots,s.w.slots)
 assert.deepEqual(v.w.reload,s.w.reload)
 assert.deepEqual(v.w.install,s.w.install)
 return v
}
function speichern(s){
 assert(checkpoint(s))
 const v=resumeMission(s.op,s.difficulty)
 assert(v)
 assert.deepEqual(v.w.slots,s.w.slots)
 assert.deepEqual(v.items,s.items)
 return v
}
function defekt(s,...fehler){
 for(const f of fehler){
  const v=structuredClone(s)
  f(v.w,current(v.w))
  assert(!restore(JSON.stringify(v),v.op),'Unzulässiger Stand akzeptiert: '+f)
 }
}
const menge=g=>[g.mag,g.left,g.reserve]
const gesamt=g=>g.mag+g.left+g.reserve
function montieren(s,teile){
 const {w}=s,g=current(w),c={...config(g),...teile}
 const alt=structuredClone(g),vorschau=planConfig(w,c)
 assert(vorschau.ok,vorschau.reason)
 assert.deepEqual(g,alt)
 assert(commitConfig(w,c,s.t))
 assert(w.install&&!w.install.locked)
 const zeit=w.install.start+w.install.duration*.69
 while(s.t+dt<zeit-1e-7)lauf(s,1)
 assert.deepEqual(g,alt,'Vor dem Einrasten')
 const vorher=lesen(s)
 defekt(s,w=>w.install.locked=true,w=>w.install.duration+=.01,(_,g)=>g.reserve++)
 lauf(s,1)
 assert(w.install.locked)
 assert.deepEqual(g,vorschau.gun,'Bestätigte Bilanz')
 const nachher=lesen(s)
 defekt(s,w=>w.install.locked=false,w=>w.install.initialReserve--,(_,g)=>g.reserve++)
 for(const q of [vorher,nachher,s]){
  bis(q,()=>!q.w.install)
  assert.deepEqual(current(q.w),vorschau.gun,'Nach Wiederaufnahme')
 }
}
// A. Ein Wechsel verändert die Kapazität. Nur R führt Reservemunition zu.
{
 let s=start('mp5'),g=current(s.w)
 Object.assign(g,{mag:17,reserve:60})
 montieren(s,{magazine:'long',support:'vertical',grip:'rubber'})
 assert.equal(capacity(g),40)
 assert.deepEqual(menge(g),[17,0,60])
 lauf(s,1,{reload:true});bis(s,()=>!s.w.reload)
 assert.deepEqual(menge(g),[40,0,37])
 montieren(s,{magazine:'standard'})
 assert.deepEqual(menge(g),[30,0,47])
 take(s,'gl',null,s.p,()=>{})
 assert.equal(s.items.gl,g)
 assert.equal(gesamt(s.items.gl),77)
 lauf(s,80)
 s=speichern(s)
 take(s,'gl',null,s.p,()=>{})
 lauf(s,80)
 g=current(speichern(s).w)
 assert.deepEqual(menge(g),[30,0,47])
 assert.equal(g.support,'vertical')
 assert.equal(g.grip,'rubber')
}
{
 const s=start('mp5'),g=current(s.w)
 Object.assign(g,{mag:40,magazine:'long',reserve:maxReserve(g.id)})
 const vorher=structuredClone(g),c={...config(g),magazine:'standard'}
 assert.match(planConfig(s.w,c).reason,/10 freie Plätze/)
 assert(!commitConfig(s.w,c,s.t))
 assert.deepEqual(current(speichern(s).w),vorher)
 // Trifft vor dem Einrasten eine Kiste ein, bleibt die lange Ausführung erhalten.
 g.reserve-=10
 assert(commitConfig(s.w,c,s.t))
 supplies(s.w)
 lesen(s)
 bis(s,()=>!s.w.install)
 assert.deepEqual(g,vorher)
}
// B. Das geholsterte Magazin bleibt Eigentum desselben Exemplars.
for(const akimbo of [true,false]){
 const s=start('mp5'),g=current(s.w)
 Object.assign(g,{magazine:'long',mag:37,left:33,leftLoaded:true,reserve:20,akimbo})
 montieren(s,{magazine:'standard'})
 assert.deepEqual(menge(g),[30,30,30])
 assert.equal(g.akimbo,akimbo)
 assert.equal(gesamt(current(speichern(s).w)),90)
}
for(const einrasten of [false,true]){
 const s=start('mp5'),{w}=s,g=current(w)
 Object.assign(g,{mag:0,reserve:1})
 assert(commitConfig(w,{...config(g),magazine:'long',akimbo:true},s.t))
 if(einrasten)bis(s,()=>w.install.locked)
 else lauf(s,25)
 lauf(s,1,{slot:0})
 assert(!w.install)
 lauf(s,75);lauf(s,1,{slot:1});lauf(s,85)
 assert.deepEqual(menge(g),einrasten?[0,1,0]:[0,0,1])
 assert.equal(g.leftLoaded,einrasten)
 assert.equal(g.akimbo,einrasten)
 assert.equal(capacity(g),einrasten?40:30)
 lesen(s)
 if(einrasten){
  lauf(s,1,{pressed:true})
  assert.equal(w.pulses.at(-1).hand,'L')
  assert.equal(gesamt(g),0)
  assert.equal(w.serial,1)
 }
}
// C. Jeder Handgriff lässt sich vor und nach dem Patronenkontakt fortsetzen.
{
 let s=start('sechser','port')
 const events=[],emit=e=>events.push(e)
 const anzahl=typ=>events.filter(e=>e.type===typ).length
 function abzug(j){
  lauf(s,1,{pressed:true},emit)
  assert.equal(s.w.pulses.at(-1).fromChamber,j)
  // Nach dem ersten Einschlag ist das Regal offen. Beim Schusswechsel
  // im hinteren Teil der Halle zwischen zwei Positionen wechseln.
  lauf(s,119,{x:j%2?-1:1},emit)
 }
 for(const j of [0,1,2,3])abzug(j)
 let g=current(s.w)
 assert.deepEqual(g.chambers,['spent','spent','spent','spent','live','live'])
 assert.equal(g.chamber,4)
 assert.equal(anzahl('boom'),4)
 assert.equal(s.stats.shots,4)
 const rest=g.reserve
 lauf(s,1,{reload:true},emit)
 while(g.mag<4){
  const r=s.w.reload
  if(s.t+dt+1e-7<r.start+r.marks[r.at][0]){lauf(s,1,{},emit);continue}
  const kopie=lesen(s)
  lauf(s,1,{},emit);lauf(kopie,1)
  assert.deepEqual(current(kopie.w),g)
  lesen(s)
 }
 defekt(s,w=>w.reload.at--,w=>w.reload.order.reverse(),w=>w.reload.marks[3][3]=2,
  w=>w.reload.duration+=.001,(_,g)=>g.chamber=3,(_,g)=>g.chambers[2]='live',
  (_,g)=>g.spent++,(_,g)=>g.reserve++)
 lauf(s,1,{slot:0},emit)
 assert(!s.w.reload)
 lauf(s,90,{},emit);lauf(s,1,{slot:1},emit);lauf(s,100,{},emit)
 const stand=['live','live','empty','empty','live','live']
 assert.deepEqual(g.chambers,stand)
 assert.equal(g.mag,4)
 assert.equal(g.reserve,rest-2)
 s=speichern(s);g=current(s.w)
 assert.deepEqual(g.chambers,stand)
 assert.equal(g.chamber,4)
 // Der Export erhält die vier Kammern und den Index. Ein ungültiger
 // Import scheitert, bevor die bestehende Sicherung angetastet wird.
 const daten=new Map(files),speicher={
  get length(){return daten.size},key:i=>Array.from(daten.keys())[i],
  getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v),removeItem:k=>daten.delete(k)
 }
 const text=snapshot(speicher),name='archiv.v1.mission.port.normal',dateien=checkBackup(text)
 const importiert=restore(dateien[name],'port')
 assert.deepEqual(current(importiert.w),g)
 daten.clear();replaceBackup(speicher,text);assert.deepEqual(daten,files)
 const kaputt=JSON.parse(dateien[name])
 current(kaputt.w).chambers[2]='live'
 dateien[name]=JSON.stringify(kaputt)
 assert.throws(()=>replaceBackup(speicher,JSON.stringify({...JSON.parse(text),files:dateien})))
 assert.deepEqual(daten,files)
 lauf(s,70,{},emit)
 assert.equal(anzahl('boom'),4)
 assert.equal(s.w.serial,4)
 for(const j of [4,5,0,1])abzug(j)
 assert.equal(anzahl('boom'),8)
 assert.equal(s.w.serial,8)
 assert.equal(s.stats.shots,8)
 assert.equal(g.mag,0)
 assert.equal(g.spent,4)
 assert.equal(g.reserve,rest-2)
 lesen(s)
 // Mit weniger Reserve als leeren Kammern endet die Folge nach vier Einsätzen.
 assert(s.damage['regal-11-1285-80']?.level>0)
 lauf(s,1,{reload:true})
 bis(s,()=>!s.w.reload)
 assert.deepEqual(menge(g),[4,0,0])
 lesen(s)
}
for(const [magazine,cap] of [['standard',12],['long',20],['box',8]])for(const einrasten of [false,true]){
 const s=start('rotation'),g=current(s.w)
 if(magazine!=='standard')montieren(s,{magazine})
 assert.equal(capacity(g),cap)
 assert(!g.chambers)
 lauf(s,50,{fire:true})
 const vorher=menge(g),summe=gesamt(g)
 assert.equal(s.stats.shots,3)
 lauf(s,25);lauf(s,1,{reload:true})
 const r=s.w.reload,lock=r.start+r.marks.find(m=>m[1]==='lock')[0]
 while(s.t+dt<lock-1e-7)lauf(s,1)
 assert.deepEqual(menge(g),vorher)
 lesen(s)
 if(einrasten)lauf(s,1)
 lesen(s)
 defekt(s,w=>w.reload.marks[3][1]='lock',w=>w.reload.duration+=.1,
  w=>w.reload.initialReserve--,(_,q)=>q.reserve++,(_,q)=>q.mag--)
 lauf(s,1,{slot:0});lauf(s,110)
 assert(!s.w.reload)
 assert.equal(g.mag,einrasten?cap:vorher[0])
 assert.equal(gesamt(g),summe)
 assert.deepEqual(speichern(s).w.slots[1],g)
}
// Beim Schnellwechsel der beiden schweren Pistolen geht nur das wirklich
// abgeworfene Restmagazin verloren. Später eintreffender Nachschub verändert
// keine schon eingerastete Hand und wird auf beiden Seiten des Locks gesichert.
for(const schnell of [true,false]){
 const s=start('mp5'),w=s.w
 lauf(s,1,{slot:0});lauf(s,75)
 montieren(s,{akimbo:true,magazine:'long'})
 const g=current(w)
 Object.assign(g,{mag:3,left:2,reserve:19})
 lauf(s,1,{reload:true});lauf(s,6)
 if(schnell)lauf(s,1,{reload:true})
 assert.equal(!!w.reload.fast,schnell)
 const satz=w.reload.marks
 for(let i=0;i<satz.length-1;i++){
  bis(s,()=>w.reload.at===i+1)
  const rechts=satz[i][2]==='R',rest=rechts?3:2
  if(satz[i][1]==='out')assert.equal(rechts?g.mag:g.left,schnell?0:rest)
  if(satz[i][1]==='lock'){
   assert.equal(g.reserve,(rechts?19:maxReserve(g.id))-9+(schnell?0:rest))
   supplies(w)
   assert.equal(g.reserve,maxReserve('eagle'))
  }
  const v=lesen(s)
  lauf(v,1);lauf(s,1)
  assert.deepEqual(v.w.reload,w.reload)
  assert.deepEqual(current(v.w),g)
 }
 bis(s,()=>!w.reload)
 assert.deepEqual(menge(g),[9,9,maxReserve('eagle')])
}
// Vor dem zweiten R kann bereits eine echte Munitionsaufnahme liegen.
{
 const s=start('mp5'),w=s.w
 lauf(s,1,{slot:0});lauf(s,75)
 montieren(s,{akimbo:true})
 Object.assign(current(w),{mag:6,left:6,reserve:2})
 lauf(s,1,{reload:true});lauf(s,6)
 supplies(w)
 lauf(s,1,{reload:true})
 assert(w.reload.fast)
 const v=lesen(s)
 bis(v,()=>!v.w.reload)
 assert.deepEqual(menge(current(v.w)),[7,7,maxReserve('eagle')-14])
}
// Die vier Patronen aus der kürzeren Trommel und die aus einer leichten
// Kassette gehören zum Startmagazin. Sparauflagen kürzen nur die Reserve.
{
 book.totals.editions=1
 for(const [id,n] of [['nail',10]]){
  assert(setKit('rotation',id,false,'eagle'))
  assert(saveProfiles({
   rotation:{config:config({id:'rotation',magazine:'box'})},
   [id]:{config:config({id,magazine:'light'})},
   eagle:{config:config({id:'eagle',magazine:'long',akimbo:true})}
  }))
  for(const [regeln,teiler] of [[[],1],[['spar'],3],[['ueberleben'],2],[['spar','ueberleben'],6]]){
   book.chosen=regeln
   for(const s of [fresh('depot'),newPlus()]){
    assert(s)
    const [seite,flinte,werkzeug]=s.w.slots
    assert.equal(flinte.mag,8);assert.equal(werkzeug.mag,n)
    assert.equal(seite.mag,7);assert.equal(seite.left,0);assert(!seite.leftLoaded)
    for(const g of s.w.slots){
     const serie=makeGun(g.id)
     assert.equal(gesamt(g),serie.mag+Math.floor(serie.reserve/teiler),g.id+' '+regeln)
    }
    assert(checkpoint(s))
    const kopie=s.plus?resumePlus(s.difficulty):resumeMission(s.op,s.difficulty)
    assert.deepEqual(kopie?.w.slots,s.w.slots)
   }
  }
 }
 assert(saveProfiles({}));book.chosen=[]
}
// Unterschiedliche Spezialbeschläge beeinflussen genau ihre vorgesehene Funktion.
for(const [id,extra] of [['revolver','speedloader'],['bow','quiver'],['flare','holder'],
 ['taser','holder'],['double','holder'],['lever','lever']]){
 const w=createWeapons(),g=makeGun(id),basis=weaponSpec(w,g)
 assert(validConfig(g,null,{...config(g),extra}))
 g.extra=extra
 const neu=weaponSpec(w,g)
 assert.equal(basis.cap,neu.cap)
 if(id==='lever')assert(neu.rate<basis.rate)
 else assert(neu.empty<basis.empty&&neu.tactical<basis.tactical)
 if(extra==='holder'){
  g.reserve=0
  assert.equal(weaponSpec(w,g).empty,basis.empty)
 }
}
{
 const w=createWeapons(),g=makeGun('mp5')
 g.support='vertical'
 assert(weaponSpec(w,g).kick<GUNS.mp5.kick)
 g.akimbo=true
 assert.equal(weaponSpec(w,g).kick,GUNS.mp5.kick)
 g.akimbo=false
 assert(weaponSpec(w,g).kick<GUNS.mp5.kick)
}
let visierungen=0
for(const id of Object.keys(GUNS).filter(id=>id!=='dual')){
 const s=id==='alpenblick'?newGame('schwer'):newGame(false,'tower')
 const w=s.w,g=makeGun(id)
 w.slots[w.slot]=g
 s.t=3
 s.p.pitch=0
 const offen=groups(g,null).find(k=>k.key==='optic')?.options.some(q=>q.value==='iron')
 if(['bar','s18','xm25','g28','g11','wa2000','m95'].includes(id)){assert(!offen);continue}
 // Die feste Grundvisierung hat keine eigene Auswahlliste.
 if(['saa','throwing','blade','saw'].includes(id)){
  assert(!groups(g,null).some(k=>k.key==='optic'),id)
  assert.equal(g.optic,'iron',id)
 }else assert(offen,id)
 setConfig(g,{...config(g),optic:'iron'})
 const schuesse=[]
 // Erst zielen, dann den Abzug bis zum Hochlauf bzw. zur Freigabe halten.
 const halten=({gatling:53,flamer:17,saw:38,compound:62,gotthard:70,alpenblick:158})[id]??1
 for(let j=-130;j<halten+24;j++){
  // Beim automatischen Nachladen (z. B. Bogen) wird das Visier gesenkt.
  if(j===0)assert.equal(zoom(w),1.29,id)
  s.t+=dt
  updateWeapons(s,{aim:true,pressed:j===0,fire:j>=0&&j<halten},dt,e=>{
   if(e.type==='shot')schuesse.push(e)
  })
 }
 assert.equal(schuesse.length,id==='af2011'?2:id==='metalstorm'?3:1,id)
 for(const schuss of schuesse)assert.equal(schuss.optic,'iron',id)
 visierungen++
}
for(const [id,variant,faktor] of [['rifle',null,4.8],['rifle','prisma',6],['m82',null,8],['fern',null,10],['bow',null,3.3]]){
 let s=start(id)
 if(variant){assert(fitVariant(s.w,variant,s));lauf(s,1);bis(s,()=>!s.w.reload)}
 lauf(s,1,{alt:true});lauf(s,100,{aim:true})
 assert.equal(zoom(s.w),faktor)
 montieren(s,{optic:'iron'})
 lauf(s,1,{alt:true});lauf(s,90,{aim:true})
 assert.equal(zoom(s.w),1.29)
 s=speichern(s)
 assert.equal(current(s.w).zoom,1)
 assert.equal(zoom(s.w),1.29)
 montieren(s,{optic:'scope'})
 lauf(s,100,{aim:true})
 assert.equal(zoom(s.w),faktor)
}
console.log('A–C einschliesslich Beutetausch, Magazinbilanz, Teilabbruch, acht Explosionen im Hafen, Kontrollpunkten, Griffen und '+visierungen+' offenen Visierungen bestanden.')
