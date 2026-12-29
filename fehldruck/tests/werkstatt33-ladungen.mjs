// Jede zugelassene Hauptladung mit dem neuen Zubehör, der neuen Zuführung
// und jeder freigegebenen Laufgruppe. Auch Vorlagen mit festem Aufsatz.
import assert from 'node:assert/strict'
import {neu142} from '../arsenal142.js'
import {neu138} from '../arsenal138.js'
import {neu136} from '../arsenal136.js'
import {neu128} from '../arsenal128.js'
import {neu120} from '../arsenal120.js'
import {alle112} from './arsenal112-liste.mjs'
import {zusammen} from './werkstatt33-faelle.mjs'
import {config,validConfig,groups,capacity} from '../ausruestung.js'
import {createWeapons,applyDefault,makeGun,VARIANTS,variantFor,cartridge,planConfig} from '../weapons.js'
import {loadTypes,takesLoad,roundsOf} from '../munition.js'
import {patronen} from '../beute.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {pruefeWaffe} from '../waffen-bestand.js'
import {sdModelle} from '../werkstatt-sd.js'
import {daempferStufe} from '../werkstatt-33.js'

function pruefeLadung(g,load,n,gesamt,name){
 // Nur die belegten Plätze tragen eine Sorte. Die Reserve zählt einmal
 // zum Gesamtbestand, auch wenn ein kleineres Magazin Patronen zurückgibt.
 assert.equal(patronen(g),gesamt,name)
 assert.equal(g.mag,n,name)
 assert.deepEqual(g.chamberLoads??roundsOf(g),Array(n).fill(load),name)
 assert.deepEqual(roundsOf(g,true),[],name)
 if(g.ksg)assert.deepEqual(g.ksg.rohre[1-g.ksg.aktiv],Array(7).fill('normal'),name)
}
let sorten=0,varianten=0,modelle=0,sd=0
for(const id of [...alle112,...neu120,...neu128,...neu136,...neu138,...neu142]){
 modelle++
 for(const variant of [null,...Object.keys(VARIANTS).filter(k=>VARIANTS[k].id===id)]){
  if(variant)varianten++
  const serie=config({id},variant)
  const basis={...zusammen(id),gehaeuse:'kittaktik',muzzle:serie.muzzle}
  const versuche=[basis]
  if(Object.hasOwn(daempferStufe,id))versuche.push({...basis,muzzle:'suppressor'})
  for(const barrel of sdModelle[id]??[]){
   if(variant&&!groups({id,...basis},variant).find(q=>q.key==='barrel')?.options.some(o=>o.value===barrel))continue
   versuche.push({...basis,barrel})
   if(!variant)sd++
  }
  for(const c of versuche)for(const load of loadTypes(id,variant)){
   const name=[id,variant,c.muzzle,c.barrel,load].join(' ')
   assert(validConfig({id},variant,c),name)
   const w=createWeapons(),g=w.slots[0]=makeGun(id)
   const gesamt=patronen(g),geladen=Math.min(g.mag,capacity({id,...c},variant))
   const mods={[id]:{config:c,variant:variant??'',...(takesLoad(id)?{load}:{})}}
   w.mods=decodeProfiles({version:9,mods})
   assert.deepEqual(w.mods,mods,name)
   applyDefault(w,g)
   assert.equal(variantFor(w,g),variant,name)
   assert.deepEqual(config(g,variant),c,name)
   assert.equal(cartridge(w,g),load,name)
   pruefeLadung(g,load,geladen,gesamt,name)
   assert(pruefeWaffe(JSON.parse(JSON.stringify(g)),{w,t:1}),name)
   const q=planConfig(w,serie)
   assert(q.ok,name+' '+q.reason)
   pruefeLadung(q.gun,load,Math.min(geladen,capacity({id,...serie},variant)),gesamt,name)
   sorten++
  }
 }
}
assert.deepEqual([modelle,varianten,sd],[142,6,166])
console.log({modelle,varianten,sd,sorten})
