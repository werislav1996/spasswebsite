// Leere Modelle, damit Patronen oder ein volles Magazin keine Lücke verdecken.
import './swiss-three.mjs'
import assert from 'node:assert/strict'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {makeGun} from '../weapons.js'
import {setRounds} from '../munition.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
const frei=(g,key)=>groups(g).find(r=>r.key===key)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const ids=process.argv.slice(2),fehler=[],gesehen=new Set(),betroffen=new Set()
let n=0
function pruefe(id,c){
 if(!validConfig({id},null,c))return
 const g={...makeGun(id),...c}
 setRounds(g,[])
 const obj=benchModel(id,{config:c},false,false,g).children[0]
 const teile=getrennt(obj)
 if(teile.length!==(['shield','tomahawk'].includes(id)?2:1)){
  fehler.push({id,c,teile:teile.map(t=>t.name)})
 }
 gesehen.add(id)
 if(id==='sg550sn'&&c.gehaeuse==='kittaktik'&&c.schaft==='stumpf'&&c.detail==='plus'||
    id==='sw500'&&c.grip==='wide'&&c.schaft==='joch90'&&c.gehaeuse==='kitmodern'||
    id==='gm94'&&c.schaft==='schlaufe106'&&c.zubehoer==='etui')betroffen.add(id)
 n++
}
const hinten=['etui','tasche','wange','kappe','halter','fuss','schaft','auflage','stuetze','schlaufe','cheek','platte']
for(const id of modelle){
 if(ids.length&&!ids.includes(id))continue
 const b={id,...config({id})}
 for(const h of frei(b,'gehaeuse')){
  const neu=waehleTeil(b,'gehaeuse',h)
  const teile=frei({id,...neu},'zubehoer').filter(z=>hinten.includes(z))
  if(!teile.length&&!['none','kitmodern','kittaktik'].includes(h)&&id!=='sw500')continue
  for(const schaft of frei({id,...neu},'schaft')){
   const basis={...neu,schaft,geklappt:false}
   if(id==='sw500'&&schaft==='joch90'){
    for(const grip of frei({id,...neu},'grip'))for(const zubehoer of ['none','kappe'])pruefe(id,{...basis,grip,zubehoer})
   }
   if(h.startsWith('kit')&&frei({id,...neu},'detail').includes('plus'))basis.detail='plus'
   if(!teile.length)pruefe(id,basis)
   for(const zubehoer of teile){
    pruefe(id,{...basis,zubehoer})
    if(id==='gm94'&&schaft==='schlaufe106')pruefe(id,{...basis,zubehoer,geklappt:true})
   }
  }
 }
}
console.log({modelle:gesehen.size,anschluesse:n,betroffen:[...betroffen],fehler:fehler.length})
assert.deepEqual(fehler,[])
for(const id of ['sg550sn','sw500','gm94'])if(!ids.length||ids.includes(id))assert(betroffen.has(id),id)
