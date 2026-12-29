// Jeweils das nackte Gehäuse und jede zulässige Magazinbauform.
// Das ist absichtlich kein Test nur der vorgeladenen Entwürfe.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil,capacity} from '../ausruestung.js'
import {makeGun} from '../weapons.js'
import {setRounds} from '../munition.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
const fehler=[]
let profile=0,bilder=0,gehaeuse=0
for(const id of auswahl){
 const basis={id,...config({id})}
 const werte=(g,k)=>groups(g).find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[g[k]]
 for(const key of werte(basis,'gehaeuse')){
  const rahmen={id,...waehleTeil(basis,'gehaeuse',key)}
  gehaeuse++
  for(const magazin of werte(rahmen,'magazine')){
   const c=waehleTeil(rahmen,'magazine',magazin)
   assert(validConfig(basis,null,c)&&c.gehaeuse===key&&c.magazine===magazin,id+' '+key+' '+magazin)
   const g={...makeGun(id),...c},n=capacity(g)
   profile++
   for(const rest of new Set([0,Math.floor(n/2),n])){
    setRounds(g,Array(rest).fill(g.selected??'normal'))
    if(g.tubes)g.tubes.forEach((_,i)=>g.tubes[i]=i<rest)
    if(magazin==='coupled')g.zweitMag=rest
    const hand=benchModel(id,{config:c},false,false,g).children[0]
    const inseln=getrennt(hand)
    if(inseln.length!==(id==='shield'?2:1)){
     const fehlerbild=[id,key,magazin,rest,inseln.map(q=>q.name)]
     console.error(fehlerbild)
     fehler.push(fehlerbild)
    }
    bilder++
   }
  }
 }
}
console.log({modelle:auswahl.length,gehaeuse,profile,bilder,fehler:fehler.length})
if(auswahl===modelle)assert(gehaeuse>=1097&&profile>=4080&&bilder>10000)
assert.deepEqual(fehler,[])
