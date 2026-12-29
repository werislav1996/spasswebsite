// Serien-, Wechsel- und Kitgehäuse. Jede angebotene Schaft- und Magazinform
// kommt pro Gehäuse mindestens einmal vor, Zusatzteile rotieren mit.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,klappbar,validConfig,waehleTeil} from '../ausruestung.js'
import {umbau35,schulter35,schalen35} from '../werkstatt-formen35.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const fehler=[]
// Dünne Adapter, die mit der Serieneinstellung allein unauffällig sind.
const zusaetze={
 c96:['wood','draht'].map(schaft=>({schaft,zubehoer:'etui',beschlag:'schaft'})),
 famas:[{schaft:'brace',beschlag:'platte'},{schaft:'body',beschlag:'platte'}],
 lewis:[{optic:'reflex',zubehoer:'punkt'}],
 m14ebr:[{barrel:'precision',zubehoer:'steg'}],
 shockwave:[{schaft:'draht',zubehoer:'schaft'}],
 rpd:[{magazine:'light'}],
 mp5:[{support:'kurz',barrel:'sdShort',magazine:'drum'}],
 aa12:[{support:'kurz',barrel:'sdShort'},{support:'bridge',barrel:'short'}],
 rotation:[{support:'kurz',barrel:'long'}],
 g36c:[{zubehoer:'bruecke'}]
}
for(const id of ['mag58','m1919','pkm'])zusaetze[id]=[{magazine:'beltDrum'}]
let bilder=0,gehaeuse=0,geklappt=0,nummer=0
const felder=['schaft','magazine','barrel','muzzle','support','grip','laser','optic','extra','vorderschaft','zubehoer','beschlag','detail']
assert.equal(modelle.length,128)
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
for(const id of auswahl)assert(modelle.includes(id),id)
for(const id of modelle){
 const basis={id,...config({id})}
 const formen=groups(basis).find(r=>r.key==='gehaeuse').options
 if(!auswahl.includes(id)){nummer+=formen.length;continue}
 if(umbau35[id])assert(formen.some(o=>o.value===umbau35[id]),id)
 for(const {value} of formen){
  const grund=waehleTeil(basis,'gehaeuse',value)
  assert(validConfig({id},null,grund),id+' '+value)
  const wahl=Object.fromEntries(groups({id,...grund}).map(r=>[r.key,r.options.map(o=>o.value)]))
  const offen=new Set(['schaft','magazine'].flatMap(k=>(wahl[k]??[]).map(v=>k+' '+v)))
  gehaeuse++;nummer++
  function bild(c){
   assert(validConfig({id},null,c),id+JSON.stringify(c))
   const b=benchModel(id,{config:c})
   if(value===umbau35[id])assert(b.getObjectByName('Gehäuse · '+schalen35[value][0]),id)
   if(schulter35[c.schaft])assert(b.getObjectByName('Schaft · '+c.schaft),id)
   const inseln=getrennt(b)
   // Schild und Begleitpistole liegen je nach Träger getrennt.
   if(inseln.length!==1&&!(id==='shield'&&inseln.length===2))
    fehler.push([id,c,inseln.map(i=>i.name)])
   bilder++
   for(const k of ['schaft','magazine'])offen.delete(k+' '+c[k])
  }
  bild(grund)
  if(id==='shockwave')for(const grip of wahl.grip)for(const schaft of wahl.schaft){
   const c={...grund,grip,schaft,zubehoer:'schaft'}
   if(validConfig({id},null,c))bild(c)
  }
  for(const teile of zusaetze[id]??[]){
   const c={...grund,...teile}
   if(!validConfig({id},null,c))continue
   bild(c)
   if(klappbar(c.schaft))bild({...c,geklappt:true})
  }
  const n=Math.max(5,wahl.schaft?.length??0,wahl.magazine?.length??0)
  for(let j=0;j<n;j++){
   let c=grund
   for(const [i,k] of felder.entries()){
    const a=wahl[k]
    if(!a?.length)continue
    const option=a[(j+i*nummer)%a.length]
    const neu=waehleTeil({id,...c},k,option)
    if(validConfig({id},null,neu))c=neu
   }
   bild(c)
   if(klappbar(c.schaft)){
    bild({...c,geklappt:true})
    geklappt++
   }
  }
  for(const eintrag of offen){
   const [k,v]=eintrag.split(' ')
   bild(waehleTeil({id,...grund},k,v))
  }
  assert.deepEqual([...offen],[],id+' '+value)
 }
}
console.log({modelle:auswahl.length,gehaeuse,bilder,geklappt,fehler:fehler.length})
for(const [id,c,teile] of fehler)console.error(id,JSON.stringify(c),JSON.stringify(teile))
assert.equal(fehler.length,0)
