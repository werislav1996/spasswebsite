// Isolierter Techniktest. Die Bedienung geht wie die Taste F durch focus und step.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {stand,path,obstacle,dist,face,point,smokeFree} from '../space.js'
import {editions} from '../extras.js'
import {zones,valves,darkAt,fittings} from '../revier.js'
import {checkpoint,resumeMission} from '../progress.js'
import {restore} from '../save.js'

const dt=1/120,store=new Map()
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
 setItem:(key,value)=>store.set(key,value),getItem:key=>store.get(key)??null
}})
function scene(op){
 const s=newGame(false,op)
 // Der Tresor und die Druckkammer werden nach dem zweiten Kontrollpunkt zugänglich.
 const stage=op==='vault'||op==='tunnel'?3:1
 s.t=9;s.stage=s.checkpoint=stage
 for(const k of editions[op].steps.slice(0,stage-1).flat(2))s.flags[k]=true
 for(const e of s.enemies)Object.assign(e,{hp:0,state:'ko'})
 s.w.slot=0
 return s
}
function roundtrip(s){
 assert(checkpoint(s),s.op+' speichern')
 const copy=resumeMission(s.op,'normal')
 assert(copy,s.op+' laden')
 for(const key of ['flags','ventReady','clouds','cartProgress','cartHeld','cartTarget'])
  assert.deepEqual(copy[key],s[key],s.op+' / '+key)
 return copy
}
function aim(s,key,side=1){
 const m=editions[s.op],b=m.cart,origin=point(m.spawn)
 const targets=fittings(s,m).filter(([kind])=>kind===key)
 const q=targets[key==='cart'&&side>0?1:0][1],a=point(q)
 const yaw=key==='steam'?valves[s.op][3]:key==='cart'?(side>0?0:Math.PI):zones[s.op][+key.at(-1)].yaw
 const p={x:a.x+1.5*Math.sin(yaw),y:0,z:a.z+1.5*Math.cos(yaw)}
 assert(stand(s,p.x,p.y,p.z),s.op+' / '+key+' Standfläche')
 const route=path(s,origin,p,25000),last=route.at(-1)||origin
 assert(dist(last,p)<.76&&Math.abs(last.y-p.y)<.1,s.op+' / '+key+' Weg vom Start')
 Object.assign(s.p,p,{yaw:face(p,a),pitch:Math.atan2(a.y-s.p.eye,dist(p,a))})
 assert.equal(focus(s)?.key,key,s.op+' Ziel an '+JSON.stringify(p))
}
function press(s,key,events){
 assert.equal(focus(s)?.key,key)
 step(s,{use:true},dt,e=>events.push(e))
 assert.equal(s.pose?.id,'use',s.op+' / F '+key)
}
function advance(s,n,events=[]){
 for(let i=0;i<n;i++)step(s,{},dt,e=>events.push(e))
}
const count=(events,name)=>events.filter(e=>e.type==='sound'&&e.name===name).length
function switches(op){
 let s=scene(op)
 const events=[]
 for(const i of [0,1]){
  const key='circuit'+i,at=point(zones[op][i].light)
  aim(s,key)
  assert(!darkAt(s,at))
  press(s,key,events)
  assert.equal(s.flags[key],true)
  assert(darkAt(s,at))
  assert(!darkAt(s,point(zones[op][1-i].light)))
  assert(!darkAt(s,{...at,y:at.y+5}))
  advance(s,50)
  s=roundtrip(s)
  assert(darkAt(s,at))
  press(s,key,events)
  assert.equal(s.flags[key],false)
  assert(!darkAt(s,at))
  advance(s,50)
 }
 assert.equal(count(events,'breakerOff'),2)
 assert.equal(count(events,'breakerOn'),2)
}
function valve(op){
 let s=scene(op)
 const events=[]
 aim(s,'steam')
 press(s,'steam',events)
 const q=s.clouds[0]
 assert(q.steam&&q.until===s.t+6)
 assert.equal(s.ventReady,s.t+14)
 const a={x:q.x-3,y:q.y,z:q.z},b={...a,x:q.x+3}
 assert(!smokeFree(s,a,b))
 assert(smokeFree(s,{...a,z:a.z+4},{...b,z:b.z+4}))
 assert.notEqual(focus(s)?.key,'steam')
 s=roundtrip(s)
 assert(!smokeFree(s,a,b))
 advance(s,54)
 const fire=()=>step(s,{pressed:true,fire:true},dt,e=>events.push(e))
 fire()
 assert.equal(s.stats.shots,1)
 assert.equal(count(events,'steam'),1,op+' Doppelauslösung')
 assert.equal(s.clouds.length,1)
 advance(s,6*120-56)
 assert(!smokeFree(s,a,b))
 advance(s,2)
 assert(smokeFree(s,a,b))
 assert.equal(s.clouds.length,0)
 assert.notEqual(focus(s)?.key,'steam')
 advance(s,8*120)
 assert.equal(focus(s)?.key,'steam')
 fire()
 assert.equal(s.stats.shots,2)
 assert.equal(count(events,'steam'),2,op+' Schuss auf das Ventil')
 assert.equal(s.clouds.length,1)
 assert(!smokeFree(s,a,b))
 roundtrip(s)
}
function track(op){
 const s=scene(op),m=editions[op],b=m.cart
 // stand baut beim ersten Zugriff den räumlichen Index und die AABB der Karte.
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 const from=obstacle(s,b)
 s.cartProgress=1
 const to=obstacle(s,b)
 // Eine gerade Translation entlang nur einer Achse überstreicht genau diesen Quader.
 assert((b.dx===0)!==(b.dz===0))
 const minX=Math.min(from.left,to.left),maxX=Math.max(from.right,to.right)
 const minZ=Math.min(from.back,to.back),maxZ=Math.max(from.front,to.front)
 for(const base of m.solids){
  if(base===b)continue
  const q=obstacle(s,base)
  if(!q||q.low>=from.high||q.high<=from.low)continue
  assert(q.right<=minX||q.left>=maxX||q.front<=minZ||q.back>=maxZ,
    op+' Spur schneidet '+q.kind+' bei '+[q.x,q.y,q.z])
 }
 for(let n=0;n<=32;n++){
  s.cartProgress=n/32
  const q=obstacle(s,b)
  assert.equal(q.x,b.x+b.dx*n/32)
  assert.equal(q.z,b.z+b.dz*n/32)
  assert(!stand(s,q.x,0,q.z),op+' durchlässige Deckung')
 }
 for(const [key,value] of [['cartProgress',1.01],['cartTarget',2],['cartHeld',1],['ventReady',s.t+15]])
  assert.equal(restore(JSON.stringify({...s,[key]:value}),op),null,key)
}
function cart(op,guard){
 let s=scene(op)
 const b=editions[op].cart,events=[]
 const dir=b.dz>0?-1:1
 aim(s,'cart',dir)
 const operator={...s.p}
 press(s,'cart',events)
 assert.equal(s.cartTarget,1)
 const stop={x:b.x+Math.sign(b.dx)*b.w/2+b.dx*.58,y:0,z:b.z+Math.sign(b.dz)*b.d/2+b.dz*.58}
 assert(stand(s,stop.x,0,stop.z))
 if(guard){
  // Eine spätere Wache steht im Fahrweg. Ihre Patrouille ist noch nicht aktiv.
  const last=newGame(false,op).enemies.at(-1)
  assert(last.group>s.stage)
  s.enemies[last.id]=Object.assign(last,stop)
 }else Object.assign(s.p,stop)
 advance(s,240,events)
 assert(s.cartHeld&&s.cartProgress>0&&s.cartProgress<1,op+' Halt vor '+(guard?'Wache':'Spieler'))
 const held=s.cartProgress
 assert(stand(s,stop.x,0,stop.z))
 s=roundtrip(s)
 advance(s,36,events)
 assert.equal(s.cartProgress,held)
 assert.equal(events.filter(e=>e.type==='hint'&&e.text.includes('Rollwagen')).length,1)
 if(guard)Object.assign(s.enemies.at(-1),{hp:0,state:'ko'})
 else Object.assign(s.p,operator)
 advance(s,18,events)
 assert(!s.cartHeld&&s.cartProgress>held)
 s=roundtrip(s)
 advance(s,300,events)
 assert.equal(s.cartProgress,1)
 s=roundtrip(s)
 aim(s,'cart',-dir)
 press(s,'cart',events)
 assert.equal(s.cartTarget,0)
 advance(s,300,events)
 assert.equal(s.cartProgress,0,op+' Rückfahrt')
 assert.equal(count(events,'cart'),2)
 assert.equal(count(events,'latch'),2)
 roundtrip(s)
}
for(const op of Object.keys(editions)){
 track(op);switches(op);valve(op);cart(op,false);cart(op,true)
 console.log(op,'· 2 Stromkreise · F und Schuss · 6 s Dampf / 14 s Sperre · freie Spur · beide Halte und Rückfahrt · Speichern und Laden')
}
