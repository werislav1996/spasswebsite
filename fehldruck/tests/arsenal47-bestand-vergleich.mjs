// Erwartung aus historischen Daten, ohne den produktiven Migrationspfad.
// Alle früheren Eigenschaften einschliesslich Füllständen bleiben im Vergleich.
import {alt47} from './arsenal63-liste.mjs'
import {stockFor,takesLoad} from '../munition.js'
function serienSchaft(id){
 if(['pistol','compact','eagle','revolver','taser','dual','bar','flare','nail','shield'].includes(id))return 'none'
 if(['quad','gatling','flamer'].includes(id))return 'body'
 return id==='uzi'?'wire':'factory'
}
export function teile(id,g,variant){
 const umzug=['light','brace','pad'].includes(g.support)
 return aktuell(id,{...g,geklappt:false,schaft:umzug?g.support:serienSchaft(id),support:umzug?'none':g.support},variant)
}
export function aktuell(id,g,variant){
 const {silencer,daempfer,...alt}=g
 const muzzle=id==='vss'||variant==='kurier'?'suppressor':variant==='sturm'?'brake':variant==='match'?'compensator':
  silencer?'suppressor':'standard'
 const carrier=id==='shield'&&g.schaft==='strap'?'strap':'factory'
 if(id==='shield')alt.schaft='none'
 if(alt47.includes(id)||('carbine sg550 scar g28 bow taser gatling rocket quad xm25 nail rivet flamer bar shield harpoon '+
  'pistol compact eagle g18 b93 c96 p08 vp9 m92 p210 revolver sw500 saa rhino '+
  'mp mp5 uzi p90 vector mp7 bizon fmg9 mp9 ppsh thompson mac10 vz61 '+
  'akm lever aug famas g36c stgw57 g11 fal an94 g3 sg553 sks svd m14ebr sg550sn rifle fern m82 vss s18 k31 wa2000 mosin m95').split(' ').includes(id))alt.detail='standard'
 if(g.id)alt.silencer=muzzle==='suppressor'
 if(id==='gatling'&&typeof g.barrel==='number')alt.rotorIndex=g.barrel
 const neu={...alt,zubehoer:'none',beschlag:'none',laser:g.laser==='off'?'none':g.laser,barrel:'standard',slide:'standard',gehaeuse:'none',vorderschaft:'standard',carrier,muzzle}
 if(!g.id)return neu
 if("pump double rotation spas aa12 ksg rifle fern sg550sn g28 sg550 compact mp5 lmg m60 mg42 pkm vss m82".split(" ").includes(g.id))neu.baureihe=5
 if(['svd','m14ebr','scar','pistol','mp'].includes(g.id))neu.baureihe=6
 if(takesLoad(g.id)){
  neu.selected=g.selected??'normal'
  neu.stock=Object.fromEntries(Object.keys(stockFor(g.id,false,g.baseLoad)).map(k=>[k,g.stock?.[k]??0]))
 }
 return neu
}
export function erwartet(g){
 if(!g)return g
 return teile(g.id,g)
}
export const flug=q=>q.setup?{...q,setup:teile(q.carrier??q.item,q.setup,q.carrierVariant??q.variant)}:q
