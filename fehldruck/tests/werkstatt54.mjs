// Beurteilt die tatsächliche Seitenfläche der beiden Gehäuse unter
// Ausschluss von Farbe, Zubehör und wechselnden Einzelteilen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {konturen54} from '../werkstatt-54.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {geometrie,kontur} from './werkstatt-kontur.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
assert.equal(new Set(konturen54).size,82)
const auswahl=process.argv.length>2?process.argv.slice(2):konturen54
const fehler=[]
let min=1,bilder=0
for(const id of auswahl){
 assert(konturen54.includes(id))
 const [a,b]=['kitmodern','kittaktik'].map(key=>{
  const plan=entwurf(id,null,key),g=current(schiessstand(id,{[id]:plan}).w)
  assert.equal(plan.config.gehaeuse,key)
  const bild=benchModel(id,plan,false,false,g),rumpf=bild.children[0]
  const schalen=rumpf.children.filter(o=>o.name==='Seriengehäuse'||o.name.startsWith('Gehäuse · '))
  assert.equal(schalen.length,1,id+' '+key)
  assert.equal(schalen[0].userData.kit,key,id+' '+key)
  const inseln=getrennt(rumpf)
  if(inseln.length!==1)fehler.push([id,key,inseln.map(q=>q.name)])
  bilder++
  return kontur(geometrie(schalen[0]))
 })
 let gleich=0
 for(const pixel of a)if(b.has(pixel))gleich++
 const d=1-gleich/(a.size+b.size-gleich)
 min=Math.min(d,min)
 if(!(d>.05))fehler.push([id,d])
}
console.log({modelle:auswahl.length,bilder,min})
assert.deepEqual(fehler,[])
