// Vergleich des festen, sichtbaren Rumpfs. Je Waffe bleibt die übrige
// Ausrüstung unverändert. Auch der erste Umbau wird nach dem Wechsel
// erneut geladen, damit keine zweite Schale im Bild stehen bleibt.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {ids59,paare59,kits59} from '../werkstatt-59.js'
import {config,waehleTeil,validConfig} from '../ausruestung.js'
import {geometrie,kontur} from './werkstatt-kontur.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
assert.equal(ids59.length,67)
assert.equal(paare59.length,96)
const faelle=[...paare59,...kits59.map(id=>[id,'kitmodern','kittaktik'])]
const auswahl=process.argv.length>2?process.argv.slice(2):[...new Set(faelle.map(([id])=>id))]
const fehler=[]
let min=1,bilder=0,paare=0,strahlen=0
for(const id of auswahl){
 const liste=faelle.filter(f=>f[0]===id)
 assert(liste.length,id)
 const schalen=new Map()
 function bild(key){
  const c=waehleTeil({id,...config({id})},'gehaeuse',key)
  assert.equal(c.gehaeuse,key)
  assert(validConfig({id},null,c),id+' '+key)
  const b=benchModel(id,{config:c}),rumpf=b.children[0]
  const aktiv=rumpf.children.filter(o=>o.name==='Seriengehäuse'||o.name.startsWith('Gehäuse · '))
  assert.equal(aktiv.length,1,id+' '+key)
  const inseln=getrennt(rumpf)
  if(inseln.length!==1)fehler.push([id,key,inseln.map(q=>q.name)])
  bilder++
  return geometrie(aktiv[0])
 }
 for(const key of new Set(liste.flatMap(([,a,b])=>[a,b]))){
  const geo=bild(key)
  schalen.set(key,{geo,silhouette:kontur(geo)})
 }
 for(const [,a,b] of liste){
  const links=schalen.get(a).silhouette,rechts=schalen.get(b).silhouette
  let gleich=0
  for(const punkt of links)if(rechts.has(punkt))gleich++
  const delta=1-gleich/(links.size+rechts.size-gleich)
  paare++
  min=Math.min(min,delta)
  if(!(delta>.05))fehler.push([id,a,b,delta])
 }
 const zuerst=liste[0][1]
 assert(bild(zuerst)===schalen.get(zuerst).geo,id+' Gehäusecache')
 // Beim Gurtzähler kam die Diode im Mantel zu liegen, beim Zweibein
 // traf die tiefere Kombileuchte den vorderen Stützfuss.
 if(['lmg','m14ebr','g28','fal','g3'].includes(id)){
  const gurt=id==='lmg'
  const grund=waehleTeil({id,...config({id})},'gehaeuse',gurt?'frei29b':'modern29b')
  const c={...grund,laser:'combo',...gurt?{barrel:'sleeve'}:{support:'bipod'}}
  assert(validConfig({id},null,c),id)
  const rumpf=benchModel(id,{config:c}).children[0]
  assert.equal(getrennt(rumpf).length,1,id+' Modulaufnahme')
  const modul=rumpf.getObjectByName('Laser'),teile=[]
  if(!gurt)assert(rumpf.getObjectByName('Stützfuss'),id)
  rumpf.traverseVisible(m=>{
   if(m.geometry?.attributes.paint&&!m.material.defines?.INK&&!modul.getObjectById(m.id))teile.push(m)
  })
  assert(teile.length,id)
  for(const [name,d] of [['Laserdiode',4],['Taschenlampe',21]]){
   const quelle=modul.getObjectByName(name)
   const start=quelle.localToWorld(new THREE.Vector3(0,0,-d))
   const richtung=quelle.localToWorld(new THREE.Vector3(0,0,-d-5)).sub(start).normalize()
   const hit=new THREE.Raycaster(start,richtung).intersectObjects(teile,false)[0]
   if(hit)fehler.push([id,name,hit.object.parent.name])
   strahlen++
  }
 }
}
console.log({modelle:auswahl.length,bilder,paare,min,strahlen,fehler})
assert.deepEqual(fehler,[])
