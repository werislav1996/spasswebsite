// Titel, die bei einem Wechsel von Schaft, Kasten oder Führung entstehen.
import assert from 'node:assert/strict'
import {treffer,modelle} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const fehlten={
 'Einzelschuss aus der Hand':'compact uzi mp7 mp9 saa m92 mac10 vz61',
 'Magazinwechsel am neuen Schacht':'eagle g18 mp mp5 vector carbine akm famas stgw57 g11 rifle m82 vss m14ebr g28 sg550sn aa12 flamer p08 thompson fal wa2000 g3 lewis dp27 m1918 tkb059 gyrojet ash12 f2000 corner gotthard',
 'Hinteren Anschluss prüfen':'mp sg550 scar g28 pump aa12 striker mp40 gm94 calico rsh12',
 'Einzelmagazin wechseln':'sg550 g36c',
 'Einzelkasten einsetzen':'g36c',
 'Einzelwaffe abziehen':'w1887 hs10'
}
const abgleich=new Map()
function gefunden(name){
 if(!abgleich.has(name))abgleich.set(name,new Set(treffer('Sonderprobe '+name)))
 return abgleich.get(name)
}
let korrekturen=0,titel=0
for(const [name,liste] of Object.entries(fehlten))for(const id of liste.split(' ')){
 assert(gefunden(name).has(id),id+' '+name)
 korrekturen++
}
assert.equal(korrekturen,56)
assert(treffer('7.3').includes('mg42'))
// Die Bank fragt die echten, gerade eingebauten Teile ab. Unabhängig
// vom Index alle Gehäuse und deren verwandte Ausführungen kontrollieren.
for(const id of modelle){
 const basis={id,...config({id})},namen=new Set()
 const sammeln=c=>{for(const o of vorfuehrproben({id,...c}))namen.add(o.name)}
 for(const art of [false,true,'frei','kitmodern','kittaktik'])sammeln(entwurf(id,null,art).config)
 for(const {value} of groups(basis).find(r=>r.key==='gehaeuse').options){
  const c=waehleTeil(basis,'gehaeuse',value)
  sammeln(c)
  for(const r of groups({id,...c})){
   if(!['schaft','detail','akimbo','magazine','geklappt'].includes(r.key))continue
   for(const o of r.options){
    if(o.disabled||o.value===c[r.key])continue
    const p=waehleTeil({id,...c},r.key,o.value)
    if(validConfig(basis,null,p))sammeln(p)
   }
  }
 }
 for(const name of namen){
  assert(gefunden(name).has(id),id+' '+name)
  titel++
 }
}
console.log({korrekturen,titel})
