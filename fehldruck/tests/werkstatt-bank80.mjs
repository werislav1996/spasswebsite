import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {drehgrenzen57} from '../werkstatt-grenzen57.js'
import {modellwinkel,werkstattlage} from '../werkstatt-winkel.js'
import {newGame} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {angebot,buchen,reparaturPreis,grundpreis} from '../werkhof-handel.js'
import {modelle} from '../werkstatt-suche.js'
import {bankSortieren,bankWerte,schaden} from '../werkstatt-bank-werte.js'
import {makeGun,commitConfig,updateWeapons} from '../weapons.js'
import {groups,waehleTeil,config} from '../ausruestung.js'
import {pruefeWaffe} from '../waffen-bestand.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'

globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
function drehteller(g){
 const pivot=new THREE.Group(),modell=benchModel(g.id,{},g.alt,false,g)
 const box=new THREE.Box3(),p=new THREE.Vector3(),start=modellwinkel(g.id)
 werkstattlage(modell,g.id)
 box.setFromObject(modell).getCenter(p);modell.position.sub(p);pivot.add(modell)
 const grenzen=drehgrenzen57(pivot,modell)
 for(const delta of [0,Math.PI/2,Math.PI]){
  pivot.rotation.set(start.pitch,start.yaw+delta,-.045)
  grenzen(box).getSize(p)
  assert(p.toArray().every(n=>Number.isFinite(n)&&n>0),g.id+' · Geometrie')
 }
}
function neu(){
 const s=werkhofStart(newGame(),31)
 s.hof.shop='schrank'
 return s
}
const weiter=s=>{s.t+=2;s.hof.zeit+=2}
const sparen=s=>buche(s.hof,4000,'Prämie','welle')
assert.equal(modelle.length,142)
for(const typ of ['klasse','kategorie','name','schaden','kaliber','preis']){
 const liste=bankSortieren(modelle,typ)
 assert.equal(new Set(liste).size,142)
 for(let i=1;i<liste.length;i++){
  if(typ==='preis')assert(grundpreis(liste[i-1])<=grundpreis(liste[i]))
  if(typ==='schaden')assert(schaden(makeGun(liste[i-1]))>=schaden(makeGun(liste[i])))
 }
}
let umbauten=0
for(const id of modelle){
 const s=neu(),h=s.hof
 sparen(s)
 const q=angebot(s,id),werte=bankWerte(q.gun)
 assert(werte.Kaliber)
 for(const k of ['Schaden','Reichweite','Rückstoss','Feuerrate','Nachladen · leer']){
  assert(werte[k],id+' · '+k)
  assert.doesNotMatch(werte[k],/undefined|NaN|Infinity/)
 }
 let a
 for(const {key,options} of groups(q.gun)){
  if(a)break
  for(const o of options){
   if(o.disabled||o.value===q.gun[key])continue
   const c=waehleTeil(q.gun,key,o.value)
   const plan=angebot(s,id,q.slot,c)
   if(plan?.kosten){a=plan;break}
  }
 }
 const alt=h.geld
 if(a){
  const w=structuredClone(s.w)
  h.geld=a.preis-1
  assert(!buchen(s,id,a.slot,config(a.gun)),id)
  assert.deepEqual(s.w,w)
  assert.equal(h.geld,a.preis-1)
  h.geld=alt
  assert(buchen(s,id,a.slot,config(a.gun)),id)
  assert.equal(h.geld,alt-a.preis)
  assert.deepEqual(config(s.w.slots[q.slot]),config(a.gun))
  assert.equal(h.konto.summen.umbau,a.kosten)
  umbauten++
 }else if(!q.besitz)assert(buchen(s,id,q.slot),id)
 const g=s.w.slots[q.slot]
 assert(pruefeWaffe(g,s,q.slot),id)
 // Für alle bezahlten Umbauten bleiben auch der tatsächlich gekaufte
 // Aufbau und die letzte Auswahl nach der Wellenpause erhalten.
 h.fertig=1;h.phase='pause'
 assert(sichern(s),id)
 const geladen=fortsetzen()
 assert.deepEqual(config(geladen.w.slots[q.slot]),config(g),id)
 assert.deepEqual(geladen.hof.letzterKauf,h.letzterKauf,id)
 assert.equal(geladen.hof.geld,h.geld,id)
 drehteller(g)
 if(q.besitz){
  weiter(s)
  assert(!buchen(s,id,q.slot,'verkauf'))
  continue
 }
 assert.equal(h.letzterKauf.id,id)
 assert.equal(h.konto.summen.waffe,grundpreis(id))
 assert(!buchen(s,id,q.slot,'verkauf'))
 weiter(s)
 const geld=h.geld
 assert(buchen(s,id,q.slot,'verkauf'),id)
 assert.equal(h.geld,geld+Math.floor(grundpreis(id)/2))
 assert(h.geld<alt)
 assert(s.w.slots[0]&&s.w.slots[s.w.slot])
 weiter(s)
 assert(!buchen(s,id,q.slot,'verkauf'))
 // Den Beleg kann weder derselbe Gegenstand noch ein Doppelgänger erneut einlösen.
 s.w.slots[q.slot]=g
 assert(!buchen(s,id,q.slot,'verkauf'))
}
assert.equal(umbauten,142)
{
 const s=neu(),h=s.hof
 h.fund=true
 assert(buchen(s,'rocket'))
 weiter(s)
 assert.equal(h.geld,1000)
 assert(!buchen(s,'rocket',1,'verkauf'))
 assert(!buchen(s,'constructor'))
 assert(!buchen(s,'mp5',1,{optic:'dot'}))
}
{
 const s=neu(),h=s.hof
 assert(buchen(s,'mp5'))
 const c=config(s.w.slots[1]);c.optic='dot'
 weiter(s)
 assert(buchen(s,'mp5',1,c))
 assert.equal(h.geld,195)
 const m=s.w.slots[1].mag
 weiter(s)
 assert(buchen(s,'mp5',1,config(makeGun('mp5'))))
 assert.equal(h.geld,195)
 assert.equal(s.w.slots[1].mag,m)
 h.phase='pause';h.fertig=1
 h.sparziel={id:'eagle',name:'Desert Eagle .50 AE',preis:500}
 assert(sichern(s))
 const r=fortsetzen()
 assert(r)
 assert.deepEqual(r.hof.sparziel,h.sparziel)
 assert.deepEqual(r.hof.letzterKauf,h.letzterKauf)
 assert.equal(angebot(r,'mp5').verkauf,355)
}
{
 for(const [geld,abbruch,abzug] of [[1000,false,95],[1,false,0],[1000,true,0]]){
  const s=neu(),h=s.hof
  h.geld=geld
  weiter(s)
  const g=s.w.slots[0],c={...config(g),optic:'dot'}
  assert(commitConfig(s.w,c,s.t))
  assert.equal(h.geld,geld)
  s.t+=1.5
  updateWeapons(s,{blocked:abbruch},1/60)
  assert.equal(h.geld,geld-abzug)
  assert.equal(g.optic,abzug?'dot':'iron')
  updateWeapons(s,{},1/60)
  assert.equal(h.geld,geld-abzug)
 }
}
assert.equal(reparaturPreis({hp:995}),10)
assert.equal(reparaturPreis({hp:1330,maxHp:1450}),240)
assert.equal(reparaturPreis({hp:10,maxHp:1450}),300)
assert.equal(reparaturPreis({hp:1450,maxHp:1450}),0)
console.log('OK · 142 3D-Modelle und Vergleiche, '+umbauten+' Umbauten, Verkauf, Montage, Konto und Spielstand')
