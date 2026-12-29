// Ein Treffer zählt bei tatsächlichem Schaden. Feste Türgeschütze und
// unbemannte HQ-Systeme besitzen kein Baukonto. Folgebrände werden nicht
// doppelt gebucht.
import {active,injure} from './combat.js'
import {wagenTreffer} from './werkhof-fahrzeuge.js'

function verbuchen(b,tot){
 b.treffer86=(b.treffer86||0)+1
 if(tot)b.abschuss86=(b.abschuss86||0)+1
}
export function schaden86(b,s,e,...args){
 const hp=e.hp,schutz=(e.vest||0)+(e.visor||0)
 injure(s,e,...args)
 if(b&&hp>0&&(hp>e.hp||schutz>(e.vest||0)+(e.visor||0))){
  if(!active(s,e))e.ort87=b.revier85??b.bezirk
  verbuchen(b,!active(s,e))
 }
}
export function wagen86(b,s,id,...args){
 const v=s.hof.wagen.find(v=>v.id===id&&v.hp>0),hp=v?.hp
 wagenTreffer(s,id,...args)
 if(b&&hp>v?.hp){if(!v.hp)v.ort87=b.revier85??b.bezirk;verbuchen(b,v.hp<=0)}
}
