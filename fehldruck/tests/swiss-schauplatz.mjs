// Dieselben Geometrien und Zustandswechsel wie im Spiel, ohne Grafikkarte.
import assert from 'node:assert/strict'
import {folge,kennung} from '../swiss-reihenfolge.js'
globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {newGame}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
globalThis.document={}
document.createElement=()=>({getContext:()=>new Proxy({measureText:()=>({width:50})},{get:(o,key)=>o[key]??(()=>{})})})
const {pressKit}=await import('../world-ink.js')
const {wegzeichen}=await import('../swiss-wegzeichen.js')
for(const n of folge){
 const s=newGame(false,kennung(n)),root=new THREE.Group(),k=pressKit(root),bewegt=[]
 wegzeichen(k,karte(s.op),bewegt)
 k.finish()
 const anzahl=root.children.length
 const bild=(t,motion=false)=>{
  s.t=t
  for(const f of bewegt)f(s,{motion,low:motion})
  root.updateMatrixWorld()
  assert.equal(root.children.length,anzahl)
  root.traverse(q=>{
   assert(q.matrixWorld.elements.every(Number.isFinite),s.op+' '+q.name)
   if(q.instanceMatrix)assert(q.instanceMatrix.array.every(Number.isFinite),s.op)
   if(q.isPoints)assert.equal(q.geometry.drawRange.count,motion?82:176)
  })
 }
 const objekt=name=>root.getObjectByName(name)
 bild(2)
 if(n===1)assert.notEqual(objekt('Marktfahne').rotation.z,0)
 if(n===2){
  const koffer=root.children.filter(o=>o.name==='Gepäck R17')
  assert.equal(koffer.length,2)
  const x=koffer[0].position.x
  bild(3)
  assert(koffer[0].position.x>x)
  assert(Math.abs(koffer[1].position.x-koffer[0].position.x-8.1)<1e-5)
 }
 if(n===5){
  const wagen=s.sw.konvoi.find(v=>v.id==='swiss05/bildwagen')
  wagen.x+=8;s.sw.signal=1
  bild(3)
  assert.equal(objekt('Teleskopmast').position.x,wagen.x+.67)
  assert.equal(objekt('Teleskopmast').scale.y,1)
 }
 if(n===13){
  s.sw.phase=4
  s.sw.adlerauge.zug.personen[2].status='tot'
  bild(3)
  assert.equal(objekt('Techniker 3 · Status').visible,false)
  assert(objekt('Techniker 4 · Status').visible)
  assert(objekt('Abschnitt VIADUKT').visible)
  assert(!objekt('Abschnitt PORTAL').visible)
 }
 if(n===8){
  assert(objekt('Aufnahmeleuchte').visible)
  s.sw.evidence=true
  bild(3)
  assert(!objekt('Aufnahmeleuchte').visible)
 }
 if(n===12){
  for(const [sendeschritt,unterbruch,tafel] of [[0,false,0],[1,false,1],[2,true,0],[2,false,2],[3,false,3]]){
   Object.assign(s.sw,{sendeschritt,unterbruch,sendestart:3})
   bild(3.52)
   const an=root.children.filter(q=>q.visible&&q.name.startsWith('Sendetafel'))
   assert.equal(an.length,2)
   assert(an.every(o=>o.name==='Sendetafel '+tafel))
   assert.equal(objekt('Sonderausgabe').visible,tafel===3)
  }
  assert(objekt('Sonderausgabe').scale.z<1)
  bild(5)
  assert.equal(objekt('Sonderausgabe').scale.z,1)
 }
 // Bei reduzierter Bewegung folgen Zustandsanzeigen weiter der Mission.
 // Dekorationsobjekte müssen dann auch bei Zeitsprüngen stillstehen.
 bild(7,true)
 const stand=()=>root.children.map(q=>[q.visible,...q.matrixWorld.elements])
 const vorher=stand()
 bild(87,true)
 assert.deepEqual(stand(),vorher,s.op)
 console.log(s.op,bewegt.length,'Animationen und Anzeigen')
}
