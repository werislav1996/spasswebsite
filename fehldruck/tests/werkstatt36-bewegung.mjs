// node tests/werkstatt36-bewegung.mjs
// Eine gemeinsame Handkamera für alle Prüfungen. Den Endzustand erst
// nach einem zweiten Rendern ablesen, um aufaddierte Drehungen zu erkennen.
import assert from 'node:assert/strict'
import {modelle} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {neu120} from '../arsenal120.js'
import {hand,nah,nearMatrix,probe} from './animationsprobe.mjs'
const finger=(seite,name)=>hand(seite).getObjectByName(name)
const mitte=finger('L','Mittelfinger'),klein=finger('L','Kleiner Finger')
const kuppe=mitte.getObjectByName('Fingerkuppe')
const daumen=finger('L','Daumenkuppe')
function stabil(p){
 const teile=[p.b,mitte,klein,kuppe,daumen,hand('R'),p.b.getObjectByName('Ersatzmagazin')]
 const vorher=teile.map(o=>{o.updateMatrix();return o.matrix.clone()})
 p.draw()
 teile.forEach((o,i)=>{o.updateMatrix();nearMatrix(o.matrix,vorher[i])})
}
const formen=['standard','long','curve','clear','compactDrum','drum']
const wege=new Set(),pruefen=new Set(),griff={}
for(const magazine of formen){
 const p=probe('carbine',120,{magazine})
 p.fill(0)
 const munition=p.count()
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.04)
 assert(mitte.rotation.y<0&&kuppe.rotation.y<0)
 assert(Math.abs(mitte.rotation.y/.72-kuppe.rotation.y/.94)>.005)
 p.phase(r,.52)
 stabil(p)
 const neu=p.b.getObjectByName('Ersatzmagazin')
 assert(neu.visible,magazine)
 wege.add([...p.b.position,...p.b.quaternion,...neu.position,...neu.quaternion].map(w=>w.toFixed(4)).join(','))
 griff[magazine]=[klein.rotation.z,mitte.rotation.y,daumen.rotation.y]
 p.phase(r,1.02)
 nah(mitte.rotation.y,0);nah(kuppe.rotation.y,0);nah(klein.rotation.z,0)
 assert.equal(p.count(),munition)
 assert.equal(p.g.mag,p.cap)
 p.step({inspect:true})
 p.phase(p.w.inspect,.56)
 stabil(p)
 pruefen.add([...p.b.position,...p.b.quaternion].map(w=>w.toFixed(4)).join(','))
}
assert.equal(wege.size,formen.length)
assert.equal(pruefen.size,formen.length)
assert(griff.drum[0]>griff.compactDrum[0]&&griff.compactDrum[0]>griff.standard[0])
assert(griff.drum[1]<griff.standard[1]&&griff.drum[2]>griff.standard[2])

// Druck in den letzten Fingergliedern und verspätetes Abfangen im
// Handgelenk. Bei der Rückkehr ist der Schaft wieder in der Grundpose.
const kipp=[],kuppeR=finger('R','Ringfinger').getObjectByName('Fingerkuppe')
for(const schaft of ['keil','factory','gabel','draht','none']){
 const p=probe('carbine',120,{schaft})
 p.step({pressed:true,fire:true})
 p.step({},.034)
 stabil(p)
 assert(kuppeR.rotation.y>0)
 kipp.push(p.b.rotation.x)
 p.step({},.65)
 nah(kuppeR.rotation.y,0)
}
assert(kipp.every((x,i)=>i===0||x>kipp[i-1]),String(kipp))
// Auch die fest verbauten Heckschächte, Seitenzuführungen und Gurte
// durchlaufen den gemeinsamen Pfad. Die letzten acht Modelle haben eine
// eigene Bewegungsprüfung in 3.4.
let gesamt=0,wechsel=0
for(const id of modelle){
 if(neu120.includes(id))continue
 const p=probe(id,120,entwurf(id,null,'kittaktik').config)
 p.step({inspect:true})
 const i=p.w.inspect
 assert(i,id)
 for(const t of [.26,.49,.71,1.04])p.phase(i,t)
 p.step({pressed:true,fire:true})
 p.step({},.036)
 p.step({},1.35)
 p.fill(0)
 p.step({reload:true})
 const r=p.w.reload
 if(r){
  for(const t of [.21,.34,.51,.62,.83,1.02])p.phase(r,t)
  wechsel++
 }
 gesamt++
}
assert.equal(gesamt,130)
assert(wechsel>100)
console.log({ladewege:wege.size,inspektionen:pruefen.size,schaefte:kipp.length,gesamt,wechsel})
