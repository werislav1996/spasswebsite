// Abdeckung aus den gültigen Kombinationen der Werkbank ermitteln.
// Eine reine Montage zählt nicht als Gehäuseprobe. Ein Magazin muss eine
// weitere Vorführung freischalten, auch wenn es ein bestimmtes Kit braucht.
import assert from 'node:assert/strict'
import {modelle,treffer} from '../werkstatt-suche.js'
import {groups,config,waehleTeil,validConfig} from '../ausruestung.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'

const optionen=(g,key)=>groups(g).find(q=>q.key===key)?.options.filter(o=>!o.disabled)??[]
const magazine=new Set(),zugeordnet=new Set(),neu=new Set()
let serie=0,wechsel=0
for(const id of modelle){
 const g={id,...config({id})}
 for(const {value} of optionen(g,'gehaeuse')){
  const b={id,...waehleTeil(g,'gehaeuse',value)}
  if(b.gehaeuse!==value||!validConfig(g,null,config(b)))continue
  const basis=vorfuehrproben(b)
  assert(basis.some(p=>!p.montage81),id+'/'+value)
  if(value==='none')serie++
  else wechsel++
  for(const p of basis)if(p.teil90||p.teil91)neu.add(p.name)
  for(const {value:m} of optionen(b,'magazine')){
   if(m==='standard')continue
   const c=waehleTeil(b,'magazine',m)
   if(c.magazine!==m||c.gehaeuse!==value||!validConfig(g,null,c))continue
   const k=id+'/'+m
   magazine.add(k)
   for(const p of vorfuehrproben({id,...c})){
    if(!basis.some(q=>q.name===p.name))zugeordnet.add(k)
    if(p.teil91)neu.add(p.name)
   }
  }
 }
}
console.log({serie,wechsel,magazine:magazine.size,zugeordnet:zugeordnet.size,neueEinzelfilme:neu.size})
assert.deepEqual([...magazine].filter(k=>!zugeordnet.has(k)),[])
assert.deepEqual([serie,wechsel,magazine.size,neu.size],[142,979,395,376])
for(const [v,n] of [['8.8',5],['8.9',4],['9.0',14],['9.1',136],['9.2',142]])assert.equal(treffer(v).length,n,v)
