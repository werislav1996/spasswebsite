// Paare aus Schaft und Magazin über alle Wechselrahmen der acht Doppelspiel-
// Modelle. Mit --alle auch jede Lauflänge und die beiden Kits kombinieren.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {neu128} from '../arsenal128.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const profile=['klassik112','modern112','frei112']
const gekoppelt={
 nitro:['Vorderschaft am Laufpaar','Laufpaar','Serienvorderschaft'],
 judge:['Trommelmantel','Fünfschusstrommel'],
 axe:['Unterhebelprofil','Unterhebel','Serienbügel']
}
function kontur(o){
 const pos=o.children.find(m=>m.geometry?.attributes.paint)?.geometry.attributes.position
 assert(pos?.count>0,o.name)
 return Buffer.from(pos.array.buffer,pos.array.byteOffset,pos.array.byteLength)
}
let bilder=0,formen=0
const alle=process.argv.includes('--alle')
assert.equal(neu128.length,8)
for(const id of neu128){
 const basis={id,...config({id})},fest=[],beweglich=[]
 // Die Rückkehr zu Kit und Serie muss auch bereits erstellte Einsätze ausblenden.
 const reihenfolge=['none',...profile,'kitmodern','kittaktik','none']
 for(const [i,key] of reihenfolge.entries()){
  const grund=waehleTeil(basis,'gehaeuse',key)
  assert.equal(grund.gehaeuse,key,id)
  const wechsel=profile.includes(key)
  const teile=groups({id,...grund})
  const voll=alle&&i<reihenfolge.length-1
  const auswahl=k=>voll||wechsel&&k!=='barrel'?teile.find(r=>r.key===k)?.options.map(o=>o.value)??[grund[k]]:[grund[k]]
  let n=0
  for(const schaft of auswahl('schaft'))for(const magazine of auswahl('magazine'))for(const barrel of auswahl('barrel')){
   const c={...grund,magazine,schaft,barrel}
   if(id==='snake')c.zubehoer='fenster'
   if(!validConfig({id},null,c))continue
   const b=benchModel(id,{config:c}),details=[id,key,magazine,schaft,barrel].join(' ')
   const inseln=getrennt(b)
   assert.equal(inseln.length,1,details+' '+inseln.map(g=>g.name))
   bilder++
   if(id==='snake'){
    const z=key==='frei112'?156:-119
    for(const name of ['mag','Zuführung links','Zuführung rechts','Anker · Vorrat','Zubehör · Magazinfenster'])
     assert.equal(b.getObjectByName(name)?.getWorldPosition(new THREE.Vector3()).z,z,details+' '+name)
    assert.equal(b.getObjectByName('Auswurffenster').position.z,z+12,details)
    for(const seite of ['links','rechts'])
     assert.equal(b.getObjectByName('Verschluss '+seite).parent.position.z,z+119,details)
   }
   if(n++)continue
   const body=b.children[0],aktiv=body.children.filter(o=>o.name==='Seriengehäuse'||o.name.startsWith('Gehäuse · '))
   assert.equal(aktiv.length,1,details)
   if(wechsel||!fest.length){
    const geo=kontur(aktiv[0])
    assert(!fest.some(g=>g.equals(geo)),details+' keine eigene Kontur')
    fest.push(geo)
    if(wechsel)formen++
   }
   if(gekoppelt[id]){
    const [teil,lager,serie]=gekoppelt[id]
    const einsatz=b.getObjectByName(lager).children.filter(o=>o.name===teil)
    assert.equal(einsatz.length,wechsel?1:0,details+' '+teil)
    if(serie)assert.equal(!!b.getObjectByName(serie),!wechsel,details+' '+serie)
    if(wechsel){
     const geo=kontur(einsatz[0])
     assert(!beweglich.some(g=>g.equals(geo)),details+' '+teil)
     beweglich.push(geo)
    }
   }
  }
  assert(n>0,id+' '+key)
 }
}
assert.equal(formen,24)
console.log({modelle:neu128.length,formen,bilder})
