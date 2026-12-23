// Die Öffnungen der Ladenstrasse gehören den Laufenden, auch bei
// Ladenschluss. Die Stichproben ergänzen die durchgehende Eingabefahrt.
import assert from 'node:assert/strict'
import {karte,untergrund} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {stand,dist,len} from '../space.js'
import {spielen} from './swiss-weg.mjs'
const db=new Map(),l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const s=l.start(1,false,'normal'),m=karte(s.op),N=m.nodes
assert.equal(new Set(m.points.filter(p=>p.name).map(p=>p.name)).size,m.points.filter(p=>p.name).length)
const kasse=m.props.find(b=>b.type==='kasse'&&b.room==='Einkaufshalle')
assert(m.solids.includes(kasse)&&kasse.z+kasse.d/2<125)
for(const z of [126.25,127,127.75])for(let x=2.5;x<58;x+=.125){
 const y=untergrund(m,x,z,4)
 assert(Math.abs(y-Math.max(0,(x-34)/6))<.01&&stand(s,x,y,z,.33),'Marktdurchgang '+x+'/'+z)
}
const alt=JSON.parse(JSON.stringify(s))
delete alt.sw.nachtplan
// Eine reine Ladeprobe, keine Eingabe für die anschliessende Begehung.
Object.assign(alt.p,{x:kasse.x,y:0,z:kasse.z})
const neu=lesen(JSON.stringify(alt))
assert(neu&&stand(neu,neu.p.x,neu.p.y,neu.p.z)&&len(neu.p,alt.p)<1.6)
assert.deepEqual(neu.p,lesen(JSON.stringify(neu)).p)
const weg='Garderobe|Hoftreppe|Spielhof|Gemeinschaftshof|Parkfelder|Einkaufshalle|Marktgasse|Liefergasse|Caféhinterhof|Lieferzugang Café|Café|Marktplatz|Arkaden|Ladenpassage|Backstube|Ladenpassage|Versand|Rollenbahn|Drucksaal|Hofausgang|Lieferhof'.split('|')
const pruefen=weg.slice(5,-1),spur=[]
spielen(s,0,()=>{},{leitweg:weg,nachTakt(q){
 const ziel=pruefen[spur.length]
 if(ziel&&dist(q.p,N[ziel])<2.2)spur.push(ziel)
}})
assert.deepEqual(spur,pruefen)
assert(s.sw.evidence&&s.sw.done&&s.mode==='report')
console.log(spur.join(' → '),s.sw.active)
