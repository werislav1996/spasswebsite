// Nur für isolierte Zustandsproben. swiss-weg fährt und geht separat per Eingabe.
import assert from 'node:assert/strict'
import {bediene,verlauf} from '../swiss-einsatz.js'
import {schirme} from '../swiss-bildbeweis.js'
import {karte} from '../swiss-karte.js'
import {eyes,dist,face} from '../space.js'

export function anschliessen(s,emit){
 const pos={...s.p},m=karte(s.op)
 const {x,y,z}=m.nodes[s.sw.n===12?'Bildtechnik':'Bildwagen']
 Object.assign(s.p,{x,y,z})
 assert(bediene(s,'sendung',emit))
 Object.assign(s.p,pos)
}
export function bestaetigen(s,emit,index=1){
 const pos={...s.p},m=karte(s.op)
 assert.equal(s.sw.sendeschritt,1)
 anschliessenProjektor(s,emit,m.nodes.Projektorgang)
 assert.equal(s.sw.sendeschritt,2)
 const ziel=schirme[index]
 Object.assign(s.p,index?{x:22,y:12,z:13.6}:{x:89,y:12,z:14})
 const a=eyes(s.p)
 s.p.yaw=face(a,ziel);s.p.pitch=Math.atan2(ziel.y-a.y,dist(a,ziel))
 verlauf(s,s.p,{},0,emit)
 assert.equal(s.sw.sendeschritt,3)
 Object.assign(s.p,pos)
}
function anschliessenProjektor(s,emit,{x,y,z}){
 Object.assign(s.p,{x,y,z})
 assert(bediene(s,'sendung',emit))
}
