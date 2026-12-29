// Mit leerem Magazin, offenem Verschluss und ohne tragende Patronen prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {makeGun} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel}=await import('../arms.js')
const fehler=[],auswahl=process.argv.slice(2)
let formen=0,paare=0
for(const id of auswahl.length?auswahl:modelle){
 const basis={id,...config({id})}
 for(const {value} of groups(basis).find(o=>o.key==='gehaeuse').options){
  const c=waehleTeil(basis,'gehaeuse',value)
  assert(validConfig(basis,null,c),id+' '+value)
  const leer={...makeGun(id),...c,mag:0,left:0,rounds:[],leftRounds:[]}
  if(leer.tubes)leer.tubes.fill(false)
  const pruefe=(g,zahl)=>{
   const teile=benchModel(id,{config:g},false,false,g).children
   assert.equal(teile.length,zahl)
   for(const t of teile){
    const inseln=getrennt(t)
    // Nur beim Schild sind Platte und Pistole unabhängige Modelle.
    if(inseln.length!==(id==='shield'?2:1))fehler.push([t.name,value,inseln.map(q=>q.name)])
   }
  }
  pruefe(leer,1)
  formen++
  if(id==='b93'){
   const paar=waehleTeil({id,...c},'akimbo',true)
   if(!paar.akimbo||!validConfig(basis,null,paar))continue
   // Erst rechts geladen, dann links. Das jeweils andere Rohr bleibt offen.
   pruefe({...leer,...paar,mag:15},2)
   pruefe({...leer,...paar,left:15},2)
   paare++
  }
 }
}
console.log({formen,paare,fehler})
if(!auswahl.length)assert(formen>=1090&&paare>0)
assert.deepEqual(fehler,[])
