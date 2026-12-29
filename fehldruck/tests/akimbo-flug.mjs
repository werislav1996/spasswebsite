// In Zeitlupe beide Hände auslösen und die fliegenden Geschosse übernehmen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {current,makeGun,applyDefault,planGun,loadTypes,cartridge,ladezeit} from '../weapons.js'
import {waehleTeil,fitsSlot,config} from '../ausruestung.js'
import {eyes,face,dist} from '../space.js'
import {koerper} from '../impact-pose.js'
import {validProjectiles} from '../flugbahn.js'
import {restore} from '../save.js'
import {patronen} from '../beute.js'
import {karte} from '../trageplan.js'

const ids=['c96','vp9','p210','cop357','gyrojet','calico','chronos','p90','vector','bizon','ppsh','thompson','mp40','sw500','rhino','lemat','double','shockwave']
const dt=1/120
let fluege=0
for(const id of ids)for(const load of loadTypes(id)){
 const s=newGame(false,'tower'),w=s.w
 s.t=s.uiTime=5
 w.slot=fitsSlot(id,0)?0:1
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const c=waehleTeil(current(w),'akimbo',true)
 w.mods={[id]:{config:c,load}}
 const basis=applyDefault(w,current(w)),n=patronen(basis)
 assert(Number.isFinite(ladezeit(w,basis)),id+' Vorschau')
 assert(!karte(w,w.slot).stand.includes('undefined'),id+' Waffenrad vor dem Ziehen')
 const plan=planGun(basis,null,config(basis))
 const name=id+' / '+load
 assert(plan.ok,name)
 const g=w.slots[w.slot]=plan.gun
 assert.equal(patronen(g),n,name)
 g.handwahl=true
 const haende=['L','R'].filter(h=>h==='L'?g.left:g.mag)
 assert(haende.length,name)
 if(g.left+g.mag>=2)assert.equal(haende.length,2,name)
 for(const hand of haende)assert.equal(cartridge(w,g,hand),load,name)
 step(s,{slowPress:true},dt)
 if(id==='chronos'){
  for(const [i,h] of haende.entries()){
   const e=s.enemies[i]
   Object.assign(e,{x:27.75+i*.5,y:0,z:41})
   const a=eyes(s.p),z=koerper(e,s.t).chest
   s.p.yaw=face(a,z);s.p.pitch=Math.atan2(z.y-a.y,dist(a,z))
   for(let k=0;k<40;k++)step(s,{fire:true,links:h==='L',rechts:h==='R'},dt)
  }
 }else step(s,{pressed:true,fire:true,links:true,rechts:true,linksDruck:true,rechtsDruck:true},dt)
 // Bei aktiver Zeitlupe erreicht das Loslassen erst den nächsten Welttakt.
 for(let j=0;j<3&&!s.projectiles.length;j++)step(s,{},dt)
 assert.deepEqual(s.projectiles.map(q=>q.hand).sort(),haende,name)
 assert(validProjectiles(s),name+' Flug')
 const u=restore(JSON.stringify(s),s.op)
 assert(u,name+' Kontrollpunkt')
 assert.deepEqual(u.projectiles,s.projectiles)
 if(id==='gyrojet'&&g.left+g.mag){
  const l=u.projectiles.find(q=>q.hand==='L')
  l.setup.akimbo=false
  assert(!validProjectiles(u),'Einzelwaffe mit linkem Projektil')
 }
 fluege+=haende.length
}
console.log(ids.length+' neue Paare · '+fluege+' Geschosse aller Ladungstypen in Zeitlupe gespeichert und geladen.')
