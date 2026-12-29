// Gleiche Anbauteile pro Waffe. Auch nach dem Wechsel zum Kit und zurück
// darf nur die gewählte Schale mit ihrem beweglichen Einsatz übrig bleiben.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {neu136} from '../arsenal136.js'
import {config,waehleTeil} from '../ausruestung.js'
import {geometrie,kontur} from './werkstatt-kontur.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const lager={
 chronos:['Schlittenauflage','slide'],gaemse:['Windennabe','Seilwinde'],
 javelin:['Rohrmanschette','Laufgruppe'],intervention:['Rändelkranz','Nullpunkt'],
 tomahawk:['Schlittenwangen','slide'],billard:['Kippauflage','Granatkammer'],
 hornisse:['Monitorfassung','Flugmonitor'],m2:['Deckelsteg','Gehäusedeckel']
}
let bilder=0,rahmen=0,dreiecke=0
const profile=['klassik112','modern112','frei112']
for(const id of neu136){
 const basis={id,...config({id})},ansichten=[],einsatz=[]
 const [name,gelenk]=lager[id]
 for(const key of ['none',...profile,'kitmodern','kittaktik','none']){
  const c=waehleTeil(basis,'gehaeuse',key),text=id+' '+key
  assert.equal(c.gehaeuse,key,text)
  const b=benchModel(id,{config:c}),wechsel=profile.includes(key)
  assert.equal(getrennt(b).length,1,text)
  const rahmenTeile=b.children[0].children.filter(o=>o.name==='Seriengehäuse'||o.name.startsWith('Gehäuse · '))
  assert.equal(rahmenTeile.length,1,text)
  const aktiv=b.getObjectByName(gelenk).children.filter(o=>o.name===name)
  assert.equal(aktiv.length,wechsel?1:0,text)
  bilder++
  if(!wechsel&&ansichten.length)continue
  const fest=geometrie(rahmenTeile[0]),form=kontur(fest)
  for(const vorlage of ansichten){
   let gleich=0
   for(const pixel of form)if(vorlage.has(pixel))gleich++
   const unterschied=1-gleich/(form.size+vorlage.size-gleich)
   assert(unterschied>.05,text+' zu ähnliche Seitenansicht '+unterschied)
  }
  ansichten.push(form)
  if(!wechsel)continue
  const teil=geometrie(aktiv[0]),pos=teil.attributes.position.array
  const daten=Buffer.from(pos.buffer,pos.byteOffset,pos.byteLength)
  assert(!einsatz.some(d=>d.equals(daten)),text+' '+name)
  einsatz.push(daten)
  dreiecke=Math.max(dreiecke,(fest.index.count+teil.index.count)/3)
  rahmen++
 }
}
assert.equal(rahmen,24)
console.log({waffen:neu136.length,bilder,rahmen,maxDreiecke:dreiecke})
