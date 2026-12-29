import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {wall} from '../space.js'
import {fly} from '../combat.js'
import {makeGun} from '../weapons.js'
import {launchSalvo} from '../flugbahn.js'
import {lesen} from '../swiss-lauf.js'
import {installation142,lichtverlust142,anlagenBild142,stromlos142} from '../installation142.js'
let gesamt=0
for(let n=1;n<=13;n++){
 const op='swiss'+String(n).padStart(2,'0'),s=newGame(false,op)
 s.difficulty='normal'
 const teile=installation142(karte(op))
 if(n===3||n===6){assert.equal(teile.length,0);continue}
 assert.equal(teile.length,4)
 for(const b of teile){
  const vor=d=>({x:b.x+d*b.nx,y:b.y,z:b.z+d*b.nz})
  const v={x:-b.nx,y:0,z:-b.nz},name=op+' '+b.art
  assert.equal(wall(s,vor(1.9),v,2).body,b,name+' erreichbar')
  if(b.art==='licht'){
   assert(stromlos142(s))
   assert(lichtverlust142(s,vor(1))>.75)
   assert.equal(lichtverlust142(s,vor(-1)),0)
   delete s.installation142.strom
   assert.equal(lichtverlust142(s,vor(1)),0)
  }
  const wasser=b.art==='wasser'||b.art==='loescher'
  if(wasser)s.fireZones=['fire','gas'].map(kind=>({...vor(.72),kind,next:s.t+1,until:s.t+7}))
  const events=[]
  launchSalvo(s,{...makeGun('pistol'),origin:vor(1.13),damage:28,range:48},[v])
  for(let i=0;i<3;i++){
   s.t+=1/120
   fly(s,1/120,e=>events.push(e))
  }
  assert(s.installation142?.[b.art]!=null,name+' getroffen')
  assert(events.some(e=>e.type==='sound'),name+' Ton')
  const rest=wall(s,vor(1.9),v,2.5)
  assert.equal(rest.body?.kind,'swall',name+' Wand unverletzt')
  if(wasser){
   assert.deepEqual(s.fireZones.map(z=>z.kind),['gas'],name)
   s.fireZones=[]
  }
  if(b.art==='licht'){
   assert(stromlos142(s))
   assert(lichtverlust142(s,vor(1))>.75)
  }
  let bild=0
  const messen=(x,y,z)=>{assert([x,y,z].every(Number.isFinite));bild++}
  anlagenBild142({...s,p:vor(2)},{
   line:(a,b)=>{messen(a.x,a.y,a.z);messen(b.x,b.y,b.z)},
   put:(_,x,y,z)=>messen(x,y,z)
  })
  assert(bild>0)
  gesamt++
 }
 const geladen=lesen(JSON.stringify(s))
 assert(geladen,op+' laden')
 assert.deepEqual(geladen.installation142,s.installation142)
 s.installation142.erfunden=s.t
 assert(!lesen(JSON.stringify(s)))
}
console.log({installationen:gesamt})
