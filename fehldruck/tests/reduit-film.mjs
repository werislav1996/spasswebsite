import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {etappe} from '../swiss-auftrag.js'
import {aufgabe,filmziel} from '../swiss-einsatz.js'
import {filmgeraet} from '../swiss-reduit-einsatz.js'
import {angle,face,eyes,dist,stand,clear,wall} from '../space.js'
import {lesen} from '../swiss-lauf.js'
import {swissSound} from '../swiss-kulisse-ton.js'

const m=karte('swiss08')
assert.deepEqual([m.id,m.name,m.n,m.start.name,m.exit.name],['swiss08','Réduit',8,'Fahrzeughalle','Bergportal'])
const orte=[['Regie',109,27],['Schnittplatz',109,-16],['Filmarchiv',148,-16]]
function probe(x,y,z){
 const s=newGame(false,m.id)
 s.difficulty='normal'
 Object.assign(s.p,{x,y,z})
 return s
}
function blick(s,b,weg=false){
 const a=eyes(s.p)
 return {dx:angle(face(a,b)-s.p.yaw+(weg?Math.PI:0)),dy:Math.atan2(b.y-a.y,dist(a,b))-s.p.pitch}
}
const meldung='Machtübergabe in Bern · Kopie gesichert'
for(const [name,x,z] of orte){
 const s=probe(x,0,z),aus=[]
 const tick=i=>step(s,i,1/120,e=>aus.push(e))
 assert(stand(s,x,0,z))
 etappe(s,m)
 const ziel=filmziel(s,m,name,false),{x:u,z:w}=ziel
 assert.equal(aufgabe(s)[0],'Aufnahme in Regie, Schnitt oder Archiv sichern')
 assert.equal(aufgabe(s)[3],'swiss08/beleg-'+name)
 const raum=m.nodes[name]
 assert.deepEqual(aufgabe(s)[1],[raum.x,raum.y+1.14,raum.z])
 assert(m.props.some(b=>b.room===name&&filmgeraet(b)&&b.x===u&&b.z===w))
 tick(blick(s,ziel,true));tick({})
 assert(!s.sw.evidence)
 tick(blick(s,ziel));tick({})
 assert(s.sw.evidence)
 assert(lesen(JSON.stringify(s))?.sw.evidence,name+' Fortsetzung')
 for(const [raum,X,Z] of orte){
  Object.assign(s.p,{x:X,z:Z})
  const b=m.props.find(b=>b.room===raum&&filmgeraet(b))
  tick(blick(s,{...b,y:b.y+.31*b.h}))
 }
 assert.equal(aus.filter(q=>q.type==='hint'&&q.text===meldung).length,1)
 assert.equal(aus.filter(q=>q.type==='sound'&&q.name==='camera').length,1)
 for(const [X,Y,Z] of [[x,12,z],[x,1.4,z],[m.nodes[name].x+8,0,z],[x,0,z+18]]){
  const n=probe(X,Y,Z)
  step(n,blick(n,ziel),1/120)
  assert(!n.sw.evidence,name+' ausser Reichweite')
 }
 console.log(name,'gültig',ziel)
}
// Das Regal trennt die mittlere Gasse vom Ausziehtisch. Vom linken Gang
// lässt sich das gleiche Bild sehen. Eine Tür sperrt auch bei genauer Peilung.
const s=probe(150.481413,0,-16.855025)
const b=m.props.find(o=>o.room==='Filmarchiv'&&filmgeraet(o))
step(s,blick(s,{...b,y:b.y+.31*b.h}),1/120)
assert(!s.sw.evidence)
assert.deepEqual(aufgabe(s)[1],[m.nodes.Filmarchiv.x,1.14,m.nodes.Filmarchiv.z])
for(const d of m.doors){
 const a={x:d.x-(d.w<d.d?.55:0),y:d.y,z:d.z-(d.w>d.d?.55:0)}
 assert(!clear(s,a,{x:d.x*2-a.x,y:a.y,z:d.z*2-a.z},.02,true))
}
// Der bisherige Mittelpunkt ist der sichtbare Mittelpfosten. Im Feld
// daneben lässt die intakte Scheibe Licht durch und stoppt den Prüfstrahl.
const p={x:-1.27,y:1.69,z:10.7},q={...p,z:8.2}
assert(!clear(s,{...p,x:-.69},{...q,x:-.69},.02,true))
assert.equal(wall(s,{...p,x:-.69},{x:0,y:0,z:-1},2).body.kind,'fensterrahmen')
assert(clear(s,p,q,.02,true)&&!clear(s,p,q))
assert.equal(wall(s,p,{x:0,y:0,z:-1},2).body.kind,'sglass')
assert(!clear(s,{...p,y:.74},{...q,y:.74},.02,true))
assert(!stand(s,-.69,0,9.5))
const history=new Map(),ton=[]
for(const [name,x,z] of [...orte,...orte]){
 const n=probe(x,0,z)
 swissSound(n,history,k=>{ton.push(k);return true},()=>{},()=>{},true)
}
assert.equal(ton.filter(q=>q==='swissSet').length,1)
console.log('Beton, Türblätter, Glas, Regal und einmaliger O-Ton geprüft.')
