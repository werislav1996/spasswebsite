// Projektion der beiden Fahrzeugachsen und der Ortsachsen. Prüft den gedrehten
// Wagen gegen die statischen Hindernisse vom Rückwärtssetzen bis zur Abfahrt.
import assert from 'node:assert/strict'
import {solids} from '../layout.js'
import {truck,dist} from '../space.js'
const blocking=solids.filter(b=>b.low<3.15&&b.high>0&&b.z>38)
const errors=new Set()
function blocked(v,b){
 const c=Math.cos(v.angle),s=Math.sin(v.angle),dx=b.x-v.x,dz=b.z-v.z
 for(const [x,z] of [[1,0],[0,1],[c,-s],[s,c]]){
  const van=1.24*Math.abs(x*c-z*s)+3.56*Math.abs(x*s+z*c)
  const wall=.5*(b.w*Math.abs(x)+b.d*Math.abs(z))
  if(Math.abs(dx*x+dz*z)>=van+wall)return false
 }
 return true
}
let last=null
for(let i=0;i<34*120;i++){
 const t=i/120
 const s={stage:t<6?2:t<21?3:5,flags:{started:t>=22},vanAt:0,officeAt:6,printAt:22,t}
 const v=truck(s)
 if(last)assert(dist(last,v)<.13,'Unstete Fahrt bei '+t)
 assert.deepEqual(v,truck(JSON.parse(JSON.stringify(s))))
 last=v
 for(const b of blocking)if(!s.flags[b.gate]&&blocked(v,b))errors.add([b.kind,b.x,b.z].join(' '))
}
assert.deepEqual([...errors],[])
assert(last.x<0)
console.log('4080 Fahrzeugposen, Kurven, Wiederaufnahme und Durchfahrt ohne Überschneidung bestanden.')
