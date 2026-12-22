// Von der linken Treppe in die Garage, vom Halt zum Werkhof. Nur die
// Eingabe des regulären Testspielers. Zählen, ob Martin wirklich abhebt.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {dist} from '../space.js'
const db=new Map(),serie=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const s=serie.start(),N=karte(s.op).nodes
const leitweg='Garderobe|Hoftreppe|Spielhof|Gemeinschaftshof|Tiefgarage|Garagenrampe|Tramhalt|Tramquerung|Hofdurchfahrt|Hallentor|Gewerbehof|Seiteneingang|Papierlager|Drucksaal|Lieferhof'.split('|')
let oben=false,gesprungen=0,gelandet=0,sprint=0
const besucht=new Set(),cp=[]
const r=spielen(s,2,(e,q)=>{
 if(e.type!=='swissSave')return
 assert(serie.schreibe(q))
 const wieder=serie.weiter()
 assert.deepEqual(wieder.sw.auftakt,q.sw.auftakt)
 assert.equal(wieder.stage,q.stage)
 cp.push(e.auftakt??q.stage)
},{leitweg,nachTakt(q,i){
 if(i.sprint&&q.p.speed>4)sprint++
 if(i.jump&&!q.p.ground&&q.p.vy>0){oben=true;gesprungen++}
 if(oben&&q.p.ground){gelandet++;oben=false}
 for(const name of leitweg)if(dist(q.p,N[name])<1.05&&Math.abs(q.p.y-N[name].y)<.65)besucht.add(name)
}})
assert(gesprungen>=3&&gelandet>=3&&sprint>600)
assert.deepEqual(cp,['tv','nei','waffen',2,3,4,5])
for(const name of leitweg.slice(0,-1))assert(besucht.has(name),name)
assert(s.sw.done&&s.mode==='report'&&s.sw.ansageAb&&s.sw.fluchtAb&&s.sw.vorhangAb)
const kapitel=serie.ziel(s)
assert.equal(serie.naechste(kapitel).op,'swiss02')
assert.equal(serie.weiter().op,'swiss02')
assert(!serie.weiter().sw.auftakt)
assert.deepEqual(serie.start(1).sw.auftakt,{tv:false,nei:false,ausgeruestet:false})
console.log({meter:r.meter,sekunden:r.sekunden,gesprungen,gelandet,cp,ansage:s.sw.ansageAb,wechsel:serie.weiter().op})
