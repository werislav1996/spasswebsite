import {sound} from './space.js'

// Nur Rückmeldungen bewegen sich zwischen Simulation, Figur und Mischpult.
// Die Impulse gehören zur konkreten Figur und nicht in den Kontrollpunkt.
const impulse=new WeakMap()
export const trefferImpuls=e=>impulse.get(e)
export function markiereImpuls(e,options){
 const {serial,thermal=false}=options,prev=impulse.get(e)
 const same=prev&&(serial!=null&&prev.serial===serial||thermal&&prev.thermal&&e.hit-prev.start<.38)
 impulse.set(e,{serial,thermal,time:e.hit,start:same?prev.start:e.hit})
}

// Die Grafik bündelt nur einen Simulationsschritt. Für den Klang gehört die
// ganze Flugbahn zusammen, auch wenn zuletzt nur noch ein Korn unterwegs ist.
const salven=new WeakMap()
export function trefferKlang(emit,e,options,info,raw,through,material,broken=false){
 if(options.thermal)return
 const key=options.salvo??options.group
 let targets=salven.get(key)
 if(key&&!targets)salven.set(key,targets=new Map())
 let hit=targets?.get(e)
 if(!hit){
  hit={detail:{target:e.id,id:info.id,ladung:info.load,serial:options.serial,zone:info.zone,distance:info.distance,
   material,weight:info.weight,pellets:0,broken:false,token:key?{}:undefined},
   pos:info.at,raw:0,through:0,neutral:info.neutral}
  targets?.set(e,hit)
 }
 const d=hit.detail
 if(info.detail&&(!d.ort||info.weight>d.weight))d.ort=info.detail
 if(info.lethal)d.lethal=true
 // Auch ein erst später getroffener Plattenrand knackt am Kontaktort.
 if(hit.played&&!hit.pending||broken){hit.pos=info.at;d.distance=info.distance}
 hit.raw+=raw;hit.through+=through
 if(info.weight>d.weight){d.weight=info.weight;d.zone=info.zone}
 // Ein späteres Korn kann die entscheidende Reaktion bestätigen.
 // Der Mixer nimmt nur den stärksten Akzent des gemeinsamen Schusses.
 d.kopfStufe=Math.max(d.kopfStufe||0,info.kopfStufe??(info.headBreak?1:0))
 d.explosive||=!!(options.explosive||info.explosive)
 d.helm||=info.head&&!info.boss&&(!e.helmetOff||e.helmAb===e.hit)
 d.schmerz=e.kind==='guard'&&!info.lethal&&!options.brand&&!e.burn&&!e.board&&!e.resigned&&
   !info.neutral&&material!=='shield'&&material!=='visor'&&hit.through>=20
 d.pellets++;d.material??=material;d.broken||=broken
 hit.pending=true
 if(!key)ausgeben(emit,hit)
}
function ausgeben(emit,hit){
 const {detail:d,neutral,pos}=hit
 if(neutral){
  if(!hit.played)sound(emit,'punch',pos)
 }else{
  const name=hit.played?'hitWeight':d.material?'gearHit':'flesh'
  sound(emit,name,pos,{...d,through:hit.raw?hit.through/hit.raw:0})
 }
 hit.played=true;hit.pending=false;d.broken=false
}
export function salvoKlang(emit,key){
 const targets=salven.get(key)
 if(targets)for(const hit of targets.values())if(hit.pending)ausgeben(emit,hit)
}
