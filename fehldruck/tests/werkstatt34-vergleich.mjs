import assert from 'node:assert/strict'
import {vergleichsdaten,vergleichsvorlage,teileUnterschiede} from '../werkstatt-daten.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {config} from '../ausruestung.js'
import {alle112} from './arsenal112-liste.mjs'
import {neu120} from '../arsenal120.js'

let anzahl=0
for(const id of [...alle112,...neu120]){
 const serie=vergleichsdaten(id,{mods:{}})
 for(const [name,art] of Object.entries({serie:'serie',klassisch:false,modern:true,frei:'frei',kitmodern:'kitmodern',kittaktik:'kittaktik'})){
  const w={mods:{[id]:entwurf(id,null,art)}},vorher=structuredClone(w)
  const a=vergleichsvorlage(id,name),b=vergleichsdaten(id,w)
  assert.deepEqual(w,vorher)
  assert.deepEqual(a,b,id+' · '+name)
  assert.deepEqual(teileUnterschiede(a,b),[])
  assert.doesNotMatch(JSON.stringify(a),/undefined|NaN|Infinity/)
  if(art==='serie')assert.deepEqual(a,serie,id)
  if(name.startsWith('kit'))assert(teileUnterschiede(serie,a).some(([k])=>k===a.teile.gehaeuse[0]),id)
  anzahl++
 }
}
// Ein eigener Umbau bleibt auch bei Änderungen am selben Profil stabil.
const w={mods:{mp5:{config:{...config({id:'mp5'}),barrel:'sdShort',magazine:'drum'}}}}
const a=vergleichsdaten('mp5',w),vorher=structuredClone(a)
w.mods.mp5.config.barrel='sdLong'
w.mods.mp5.config.beschlag='kimme'
w.mods.mp5.load='subsonic'
const b=vergleichsdaten('mp5',w)
assert.deepEqual(a,vorher)
assert.deepEqual(teileUnterschiede(a,b).map(([k])=>k),['Hauptmunition','Lauf','Beschlag'])
assert.notEqual(a.werte.Reichweite,b.werte.Reichweite)
assert.notEqual(a.werte['Knall · Kampagne'],b.werte['Knall · Kampagne'])
const fest=vergleichsdaten('mp',{mods:{},variant:'kurier'})
assert.equal(fest.teile.muzzle[1],'Schalldämpfer integriert')
assert(teileUnterschiede(vergleichsvorlage('mp','serie'),fest).some(([k])=>k==='Mündung'))
assert.equal(anzahl,720)
console.log('120 Modelle mit 720 Vorlagen, getrennte eigene Umbauten, Sondervariante und reine Sichtteile geprüft.')
