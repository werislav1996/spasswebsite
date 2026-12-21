// Referenzstand 2651977. Ein echter Schuss, Wechsel vor Kontakt und
// Kontrollpunkt nach einigen Weltschritten. Alter Pfeil kennt keinen Besitzer.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {fly,shot} from '../combat.js'
import {restore} from '../save.js'
import {select,makeGun,updateWeapons} from '../weapons.js'
const dt=1/120
for(const [id,speed] of [['bow',52],['nail',69],['rivet',45]]){
 const s=newGame(),events=[],emit=e=>events.push(e)
 s.t=10;s.energy=0;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 Object.assign(s.enemies[0],{x:17,z:55,yaw:Math.PI})
 const key=id
 if(s.items[key]){s.w.slots[1]=s.items[key];s.items[key]=null}
 else s.w.slots[1]=makeGun(id)
 s.w.slot=1;s.w.aim=1
 updateWeapons(s,{aim:true,pressed:true,fire:true},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
 const q=s.projectiles[0]
 assert(q&&q.item===id&&q.owner==='player')
 assert(Math.abs(Math.hypot(q.vx,q.vz)-speed)<.2)
 assert.equal(s.enemies[0].hp,85)
 const input=JSON.stringify(q)
 select(s.w,'pistol',s.t)
 assert.equal(JSON.stringify(q),input)
 assert.equal(s.w.slot,0)
 for(let n=0;n<5;n++){s.t+=dt;fly(s,dt,emit)}
 assert.equal(s.stats.hits,0)
 const backup=structuredClone(q)
 for(const k of ['hand','fireMode','laser','optic','silencer','zoom','akimbo','variant','load','direction','setup','flight'])delete backup[k]
 if(id==='bow'){delete backup.owner;delete backup.range;delete backup.origin}
 const loaded=restore(JSON.stringify({...s,projectiles:[backup]}))
 assert(loaded,'Alter Stand mit '+id)
 for(const p of [s,loaded])for(let n=0;n<36;n++){p.t+=dt;fly(p,dt,emit)}
 assert.equal(s.projectiles.length,0)
 assert.equal(s.stats.hits,1)
 assert.deepEqual(s.stats,loaded.stats)
 assert.equal(s.enemies[0].hp,loaded.enemies[0].hp)
 if(id==='bow'){assert.equal(loaded.energy,0);assert.equal(s.energy,50)}
}
console.log('Falke, Locher und Nietwerk · Schuss, Wechsel im Flug und bisherige Zwischenstände geprüft.')
