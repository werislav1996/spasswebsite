// Raumkanäle und Reichweite der realen Sender vor dem Audiomischer.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {swissSound,swissRoom} from '../swiss-kulisse-ton.js'

const s=newGame(false,'swiss08'),m=karte(s.op)
function messen(p){
 Object.assign(s.p,{x:p.x,y:p.y,z:p.z})
 const bett=new Map(),impuls=[]
 swissSound(s,new Map(),name=>{impuls.push(name);return true},
  (key,q,pegel,weite,rate,pan,id)=>bett.set(id,{key,q,pegel,weite}),()=>{},true)
 return {raum:swissRoom(s),bett,impuls}
}
const am=name=>messen(m.nodes[name])
const leise=am('Fahrzeughalle'),werk=am('Rückkühler'),portal=am('Bergportal')
for(const {a,b} of m.reduitGaenge){
 const p={x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2}
 assert.equal(messen(p).raum,'tube',JSON.stringify(p))
}
for(const [ort,name,klang,reichweite] of [
 [werk,'Rückkühler','rotor',18],[am('Kabelgang'),'Pumpenraum','pipeAir',14],
 [am('Montageweg'),'Maschinensaal','rotor',18],[am('Abluft'),'Abluft','vaultVent',13],
 [portal,'Bergportal','roofWind',20]]){
 const id='swiss/'+name+klang,b=ort.bett.get(id)
 assert.equal(b.q,m.nodes[name])
 assert.equal(b.weite,reichweite)
 assert(b.pegel>0)
 assert.equal(leise.bett.get(id).pegel,0)
}
assert(am('Kantine').impuls.includes('metalStep2'))
assert(am('Druckschleuse').impuls.includes('airValve'))
assert(!am('Grossküche').impuls.includes('airValve'))
assert(!am('Schichtausgabe').impuls.includes('key'))
assert.equal(messen({x:223,y:12,z:27}).raum,'tube')
assert.equal(messen({x:225,y:12,z:27}).raum,'street')
assert.equal(portal.raum,'street')
assert(portal.bett.get('swissWind').pegel>werk.bett.get('swissWind').pegel)
console.log('Réduit ·',m.reduitGaenge.length,'Stollenprofile, Nachbarräume, Richtquellen und Wind geprüft.')
