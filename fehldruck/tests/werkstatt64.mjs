// Alle Kombinationen einer Waffe vergleichen. So fällt auch auf, wenn
// ein neuer Handschutz jetzt einer dritten Schale zu ähnlich sieht.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {ids64} from '../werkstatt-64.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {geometrie,kontur} from './werkstatt-kontur.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
const {formen64}=await import('../arms-rahmen64.js')
assert.deepEqual(new Set(ids64),new Set(Object.values(formen64).flatMap(Object.keys)))
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
const fehler=[]
let bilder=0,paare=0,umbauten=0,min=1
for(const id of auswahl){
 const basis={id,...config({id})}
 const varianten=groups(basis).find(g=>g.key==='gehaeuse').options
 const formen=new Map()
 const soll=new Set(Object.keys(formen64).filter(k=>formen64[k][id]))
 for(const {value:key} of varianten){
  // Die reine Brechstange und die getrennt gehaltenen Schildplatten
  // haben keinen einzeln gebackenen Rumpf. Die vier Umrüstungen der
  // Stange und der feste Schildrahmen gehen in die Auswertung ein.
  if(id==='bar'&&key==='none'||id==='shield'&&key!=='frei29c')continue
  const c=waehleTeil(basis,'gehaeuse',key)
  assert.equal(c.gehaeuse,key)
  assert(validConfig({id},null,c),id+' '+key)
  const rumpf=benchModel(id,{config:c}).children[0]
  const aktiv=rumpf.children.filter(o=>o.name==='Seriengehäuse'||o.name.startsWith('Gehäuse · '))
  assert.equal(aktiv.length,1,id+' '+key)
  const bild=kontur(geometrie(aktiv[0]))
  assert(bild.size,id+' '+key)
  if(soll.delete(key)){
   const inseln=getrennt(rumpf)
   if(inseln.length!==1)fehler.push([id,key,inseln.map(i=>i.name)])
   // Der äussere Modulsitz muss auch am langen Lauf die Schale berühren.
   if(key==='modern29'&&(id==='mp'||id==='mp9')){
    const lang=waehleTeil({id,...c},'barrel','long')
    const mitLicht=waehleTeil({id,...lang},'laser','combo')
    assert.equal(mitLicht.laser,'combo')
    assert.equal(mitLicht.barrel,'long')
    assert(validConfig({id},null,mitLicht))
    const modul=benchModel(id,{config:mitLicht}).children[0]
    assert.equal(getrennt(modul).length,1,id+' Lichtaufnahme')
   }
   umbauten++
  }
  for(const [anderer,b] of formen){
   let gleich=0
   for(const punkt of b)if(bild.has(punkt))gleich++
   const delta=1-gleich/(b.size+bild.size-gleich)
   min=Math.min(min,delta)
   if(delta<.05)fehler.push([id,anderer,key,delta])
   paare++
  }
  formen.set(key,bild)
  bilder++
 }
 assert.equal(soll.size,0,id+' fehlende Variante')
}
console.log({bilder,paare,umbauten,min,fehler})
if(auswahl===modelle){
 assert(paare>=3748)
 assert.equal(umbauten,Object.values(formen64).reduce((n,liste)=>n+Object.keys(liste).length,0))
}
assert.deepEqual(fehler,[])
