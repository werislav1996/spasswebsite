// Die Soll-Liste stammt aus dem Katalog der Tests. Die verfügbaren Teile
// ermitteln wir über dieselbe Auswahl und Montage wie an der Werkbank.
import assert from 'node:assert/strict'
import {alle142} from './arsenal142-liste.mjs'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {modelle,treffer,fundTreffer} from '../werkstatt-suche.js'

export function pruefeKatalog(ids=modelle){
 assert.deepEqual([...ids].sort(),[...alle142].sort())
 assert.equal(new Set(ids).size,alle142.length)
}

const katalog=new Map()
function auswahl(id){
 if(!katalog.has(id)){
  const basis={id,...config({id})}
  const rahmen=groups(basis).find(r=>r.key==='gehaeuse')
  const varianten=rahmen.options.filter(o=>!o.disabled).map(({value})=>{
   const g={id,...waehleTeil(basis,'gehaeuse',value)}
   return {g,reihen:groups(g)}
  })
  katalog.set(id,varianten)
 }
 return katalog.get(id)
}

export function montierbar(id,key,wahl){
 return auswahl(id).some(({g,reihen})=>{
  const r=reihen.find(r=>r.key===key)
  return r?.options.some(o=>{
   if(o.disabled||!(typeof wahl==='function'?wahl(o,r):o.value===wahl))return false
   const c=waehleTeil(g,key,o.value)
   return c[key]===o.value&&validConfig(g,null,c)
  })
 })
}

export function pruefeSuche(text,anzahl,passt){
 const soll=alle142.filter(passt).sort()
 assert.equal(soll.length,anzahl,text+' · montierbare Modelle')
 assert.deepEqual(treffer(text).sort(),soll,text+' · Werkstatt')
 assert.deepEqual(alle142.filter(id=>fundTreffer(id,text)).sort(),soll,text+' · Fundliste')
}
