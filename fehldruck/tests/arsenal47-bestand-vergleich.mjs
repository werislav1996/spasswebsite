// Erwartung aus historischen Daten, ohne den produktiven Migrationspfad.
// Alle früheren Eigenschaften einschliesslich Füllständen bleiben im Vergleich.
import {stockFor,takesLoad} from '../munition.js'
function serienSchaft(id){
 if(['pistol','compact','eagle','revolver','taser','dual','bar','flare','nail'].includes(id))return 'none'
 if(['quad','gatling','flamer'].includes(id))return 'body'
 return id==='uzi'?'wire':'factory'
}
export function teile(id,g){
 const umzug=['light','brace','pad'].includes(g.support)
 return {...g,daempfer:'standard',geklappt:false,schaft:umzug?g.support:serienSchaft(id),support:umzug?'none':g.support}
}
export function erwartet(g){
 if(!g)return g
 const neu=teile(g.id,g)
 if(takesLoad(g.id)){
  neu.selected=g.selected??'normal'
  neu.stock=Object.fromEntries(Object.keys(stockFor(g.id,false,g.baseLoad)).map(k=>[k,g.stock?.[k]??0]))
 }
 return neu
}
export const flug=q=>q.setup?{...q,setup:teile(q.carrier??q.item,q.setup)}:q
