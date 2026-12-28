// B15 · Sichtbare Instanzen im intakten Modell, mit Feuer, Rauch und als Wrack.
import assert from 'node:assert/strict'
const stumm=()=>{}

// Reale Three-Instanzen, ohne Browser und ohne Pixelbewertung.
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},
 {get:(o,k)=>o[k]||stumm})})}
await import('../../assets/cast/three.min.js')
const {newGame}=await import('../mission.js')
const {pressKit}=await import('../world-ink.js')
const {modell}=await import('../swiss-cockpit-modelle.js')
const {karte}=await import('../swiss-karte.js')
const {achse}=await import('../swiss-fuhrpark.js')
const {abfahrt,einschlagWagen}=await import('../swiss-konvoi.js')
const {vorOrt}=await import('../swiss-fahrzeugrahmen.js')
for(const n of [6,10,11]){
 const q=newGame(false,'swiss'+String(n).padStart(2,'0')),kit=pressKit(new globalThis.THREE.Group())
 const flotte=q.sw.konvoi.filter(v=>['tank','apc'].includes(v.kind)).map(v=>({v,bild:modell(kit,v,karte(q.op))}))
 kit.finish()
 for(const {v,bild} of flotte){
  Object.assign(q.p,achse(v,0,-12))
  const sichtbar=()=>{
   bild.update(v,q);bild.root.updateMatrixWorld(true)
   let summe=0
   bild.root.traverseVisible(o=>{if(o.isMesh)summe++})
   return summe
  }
  // Vor dem Fahrbefehl sind nur die vor Ort stationierten Wachen sichtbar.
  const wartet=!['swiss10/panzer1','swiss11/gegenpanzer'].includes(v.id)
  assert.equal(sichtbar()>0,!wartet,v.id)
  if(wartet)assert(!einschlagWagen(q,v.id,999,stumm,'rocket'))
  abfahrt(q,v,stumm)
  assert(vorOrt(v))
  const intakt=sichtbar()
  assert(einschlagWagen(q,v.id,999,stumm,'rocket'))
  q.t+=1
  const brand=sichtbar()
  q.t+=30
  const rauch=sichtbar()
  q.t+=25
  const wrack=sichtbar()
  console.log(v.id,intakt,brand,rauch,wrack)
  assert(intakt>0&&brand>rauch&&rauch>wrack&&wrack>intakt,[v.id,intakt,brand,rauch,wrack])
 }
}
