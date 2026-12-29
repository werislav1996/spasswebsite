// Beide Bögen durch die reguläre Eingabe, die Flugphysik und die Anzeige
// schicken. Die Kontrollpunkte liegen im Freien und unmittelbar vor dem Tor.
import './swiss-three.mjs'
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {makeGun,muzzle,updateWeapons} from '../weapons.js'
import {wurf,tempo,fall} from '../wurfbogen.js'
import {bogenlinie,anzeige120} from '../spezial120.js'
import {inMap,validProjectiles} from '../flugbahn.js'
import {shot,fly} from '../combat.js'
import {restore} from '../save.js'
import {len} from '../space.js'
const dt=1/120
for(const h of [.62,1.57,2.06]){
 function reichweite(a){
  const vy=tempo*Math.sin(a)
  return tempo*Math.cos(a)*(vy+Math.sqrt(vy*vy+2*fall*h))/fall
 }
 let vorher=0
 for(let j=-16;j<=110;j++){
  const flach=wurf(j/100,false,h),hoch=wurf(j/100,true,h),d=reichweite(flach)
  assert(d>=vorher-1e-6)
  assert(Math.abs(reichweite(hoch)-d)<1e-5)
  assert(hoch>=flach-1e-6)
  vorher=d
 }
 assert(wurf(-1,true,h)<1.5)
}
function test(x,z,hoch){
 let s=newGame(false)
 const w=s.w
 s.t=10;w.slot=1;w.aim=1;w.hoch120=hoch
 s.flags.shot=s.flags.call=true;s.vanAt=0
 s.plus=true;s.startSide='pistol';s.startGuns=['mortar','pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=w.slots[1]
 Object.assign(s.p,{x,z,yaw:0,pitch:0})
 const von=muzzle(s),linie=bogenlinie(s,von),ziel=linie.at(-1)
 const ringe=[],texte=[],striche=[]
 const c=new Proxy({arc:(x,y)=>ringe.push([x,y]),lineTo:(x,y)=>striche.push([x,y])},{get:(o,k)=>o[k]??(()=>{})})
 const proj=p=>({x:p.x,y:p.z,visible:true})
 anzeige120(s,g,c,800,600,proj,t=>texte.push(t),muzzle)
 assert.deepEqual(ringe,[[ziel.x,ziel.z]])
 assert.equal(striche.length,linie.length-1)
 assert(texte[0].includes(hoch?'HOCH':'FLACH'))
 const out=[],emit=a=>out.push(a)
 updateWeapons(s,{fire:true,pressed:true,aim:true},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
 assert.equal(s.projectiles.length,1)
 let q=s.projectiles[0]
 let oben=0
 for(let i=1;i<=481&&s.projectiles.length;i++){
  s.t+=dt;fly(s,dt,emit)
  if(!s.projectiles.length)break
  oben=Math.max(oben,q.y)
  if(i===228&&hoch&&z===63){
   const geladen=restore(JSON.stringify(s),s.op)
   assert(geladen,'Hochwurf am Scheitel laden')
   assert.deepEqual(geladen.projectiles,s.projectiles)
   s=geladen;q=s.projectiles[0]
  }
  if(i%6===0){
   assert(validProjectiles(s))
   assert(len(q,linie[i/6])<.002)
  }
 }
 assert.equal(s.projectiles.length,0)
 const pos=out.find(a=>a.type==='boom')?.pos
 assert(pos&&len(pos,ziel)<.022)
 if(hoch&&z===63){
  assert(oben>25)
  assert(!inMap(s,{x,y:oben,z}))
 }
 return pos
}
const flach=test(17,63,false),hoch=test(17,63,true)
assert(len(flach,hoch)<.02)
for(const h of [false,true])assert(test(22,35,h).y>1.8)
console.log({flach,hoch})
