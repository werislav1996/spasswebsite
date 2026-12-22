// Räumliche Quellen und Auslösebedingungen ohne Audiogerät protokollieren.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {swissRoom,swissSound,auftaktTon} from '../swiss-kulisse-ton.js'
const s=newGame(false,'swiss12'),m=karte(s.op),history=new Map(),ereignisse=[],quellen=new Map()
for(const e of s.enemies)e.stun=100
const at=(name)=>{ereignisse.push(name);return true}
const bed=(name,ort,pegel,reichweite,rate,blende,key)=>quellen.set(key,{name,ort,pegel})
const ton=(aktiv=true)=>swissSound(s,history,at,bed,()=>{},aktiv)
function raum(name,klang){
 const {x,y,z}=m.nodes[name]
 Object.assign(s.p,{x,y,z})
 if(klang)assert.equal(swissRoom(s),klang)
}
ton()
assert(quellen.get('swiss/AareuferquayWater').pegel>0)
assert.equal(quellen.get('swiss/Uferlift').pegel,0)
Object.assign(s.p,{x:-224.52,y:0,z:142})
step(s,{use:true},1/120)
for(let j=0;j<1200&&s.p.y<3;j++)step(s,{},1/120)
ton()
const motor=quellen.get('swiss/Uferlift')
assert.equal(motor.name,'liftDrive')
assert.equal(motor.ort,s.sw.ride.flotte[0])
assert(motor.pegel>0&&s.p.y>2)
for(let j=0;j<1200&&fahrtZiel(s,m)?.aktion!=='aus';j++)step(s,{},1/120)
step(s,{use:true},1/120)
for(let j=0;j<240&&s.sw.seat;j++)step(s,{},1/120)
assert(!s.sw.seat)
ton()
assert.equal(quellen.get('swiss/Uferlift').pegel,0)
raum('Lauben','atrium')
ton(false)
assert(!ereignisse.includes('swissNachricht'))
ton();ton()
raum('Endhalt')
ton()
assert(!ereignisse.includes('lineBell'))
s.sw.konvoi.find(v=>v.id==='swiss12/R1').zustand='öffnen'
ton();ton()
raum('Passage','tube')
raum('Café')
ton();ton()
raum('Bühne','atrium')
raum('Bildtechnik','office')
s.sw.signal=.99
ton()
raum('Dachterrasse')
ton()
assert(!ereignisse.includes('swissBeweis')&&!ereignisse.includes('swissPresse'))
assert(quellen.get('swiss/DachterrasseroofWind').pegel>0)
s.sw.signal=1
ton();ton()
raum('Bildtechnik')
ton();ton()
auftaktTon(s,history,at,at,0)
for(const key of ['swissNachricht','lineBell','tile0','tick','swissBeweis','swissPresse'])
 assert.equal(ereignisse.filter(e=>e===key).length,1,key)
assert(!ereignisse.includes('swissNei'))
console.log('Räume, Liftpegel und einmalige Klänge',ereignisse)
