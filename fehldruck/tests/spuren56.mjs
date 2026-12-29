import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {restore} from '../save.js'
import {spurTakt} from '../faehrte51.js'
import {stofflauf56,rinnen56} from '../fluss56.js'

const e={yaw:0},p={shoulderR:{x:0,y:2,z:0},armR:{x:0,y:1.7,z:0},handR:{x:.28,y:1.5,z:0}}
const q={ort:'armR',ab:3,stark:true,x:0,y:.07,z:0}
const start=stofflauf56(p,e,q,3)
assert.deepEqual(start.a,start.b)
const kurz=stofflauf56(p,e,q,3.08),lang=stofflauf56(p,e,q,5)
assert(kurz.b.y>lang.b.y&&lang.b.y>=p.armR.y)
assert.equal(lang.b.x,0)
const unten={...q,y:0}
const stark=stofflauf56(p,e,unten,4),schwach=stofflauf56(p,e,{...unten,stark:false},4)
assert(stark.b.y<schwach.b.y&&stark.b.x>schwach.b.x)
assert.deepEqual(stofflauf56(p,e,{...unten,ort:'handR'},7).b,p.handR)
const ende=stofflauf56(p,{...e,impact:{missing:{armR:true}}},q,5)
assert.equal(ende.a,ende.b)
assert.deepEqual(stofflauf56(p,e,q,3.08),kurz)
function rinne(age,ry,zeit,hand53=false){
 const r=[]
 rinnen56({age,ry,material53:[1,1,zeit],x:5,y:1,z:0,lauf:.41,scale:.42,hand53},(...v)=>r.push(v))
 return r
}
assert.equal(rinne(.22,0,1).length,0)
assert.equal(rinne(.51,0,1).length,1)
assert.equal(rinne(2,0,1,true).length,0)
const a=rinne(.91,0,1),b=rinne(.91,Math.PI/2,1)
assert.equal(a.length,2)
assert(a[0][3]>rinne(.91,0,1.7)[0][3])
assert(a.every(v=>v[2]===0&&v[3]<=.41))
assert(b.every(v=>v[0]===5&&v[3]<=.41))
assert(b[0][2]*b[1][2]<0)
const s=newGame(false,'tower'),ziel=s.enemies[0]
s.t=s.uiTime=10
Object.assign(ziel,{x:16,y:0,z:21,yaw:Math.PI,vest:0})
injure(s,ziel,21,koerper(ziel,s.t).armR,'pistol',()=>{},
 {direct:true,owner:'player',serial:12,contact:{zone:'armR',grade:1}})
s.t=s.uiTime=11.04
spurTakt(s)
const punkt=stofflauf56(koerper(ziel,s.t),ziel,ziel.blut51.stellen54[0],s.t).b
const spur=s.faehrte51[0]
assert.equal(spur.art,'tropfen')
assert(Math.hypot(punkt.x-spur.x,punkt.z-spur.z)<.0008)
const geladen=restore(JSON.stringify(s),s.op)
assert(geladen)
assert.deepEqual(geladen.faehrte51,s.faehrte51)
console.log('5.6 · Gefälle, Gelenkgrenzen, Material, Wände, Handabdrücke, Bodenkontakt und Wiederaufnahme')
