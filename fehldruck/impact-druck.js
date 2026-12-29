// Die sieben Sichtproben erfolgen vor Bruch und Haltungswechsel. Lebende
// und Gefallene benutzen dieselben Körperachsen und Deckungsgrenzen.
import {koerper,zonen} from './impact-pose.js'
import {clear,len,vec} from './space.js'

const flaechen=[['head',.12],['chest',.34],['abdomen',.22],['legL',.09],['legR',.09],['armL',.07],['armR',.07]]

export function exponiert(s,e,src,reach,power,kurve,p=koerper(e,s.t)){
 const exposure={},body=p.abdomen
 let visible=0,anteilig=0
 for(const [zone,anteil] of flaechen){
  if(e.impact?.missing[zone]&&!e.impact.schnitt52?.[zone])continue
  const q=p[zone],d=len(q,src)
  if(d>=reach||!clear(s,src,q,.001))continue
  exposure[zone]=Math.max(0,kurve?kurve(d):power*(1-d/reach));visible+=anteil
  anteilig+=anteil*exposure[zone]
 }
 return {body,exposure,visible:Math.min(1,visible),anteilig}
}

export function druckrichtung(quelle,ziel,yaw){
 const d=len(quelle,ziel)
 return d<.001?vec(yaw):{x:(ziel.x-quelle.x)/d,y:(ziel.y-quelle.y)/d,z:(ziel.z-quelle.z)/d}
}

// Bei gleichem Druck entscheidet stets die Reihenfolge der Kapseln.
// Das zusammengefasste Kornfeld dient ausschliesslich der Ortswahl.
export function druckfeld56(e,o){
 const druck=o.exposure||o.kornfeld56
 if(!o.explosive||!druck)return
 const w=e.impact
 return zonen.filter(k=>druck[k]>0&&(!w?.missing[k]||w.schnitt52?.[k]))
  .sort((a,b)=>druck[b]-druck[a])
}
