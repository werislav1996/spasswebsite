// Nur für isolierte Zustandsproben. swiss-weg fährt und geht separat per Eingabe.
import assert from 'node:assert/strict'
import {bediene,verlauf} from '../swiss-einsatz.js'
import {karte} from '../swiss-karte.js'

export function anschliessen(s,emit){
 const pos={...s.p},m=karte(s.op)
 const {x,y,z}=m.nodes[s.sw.n===12?'Bildtechnik':'Bildwagen']
 Object.assign(s.p,{x,y,z})
 assert(bediene(s,'sendung',emit))
 Object.assign(s.p,pos)
}
// Eine geschützte Leitung läuft selbstständig. Weder Position noch
// Blickrichtung oder Benutzen-Taste verändern.
export function bestaetigen(s,emit){
 const m=karte(s.op)
 assert(s.sw.connected)
 for(let i=0;i<79*30&&s.sw.signal!==1;i++){
  s.t+=1/30
  verlauf(s,s.p,{},1/30,emit)
 }
 assert.equal(s.sw.sendeschritt,3)
}
