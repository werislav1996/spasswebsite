// V6 + B · Seitenwaffe, Spindtausch und echte Schweizer Kontrollpunkte.
import assert from 'node:assert/strict'
import {fresh} from '../progress.js'
import {bestaetigen,sortiment} from '../startauswahl.js'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {focus,step} from '../mission.js'
import {current,select,commitConfig,updateWeapons,cartridge,loadedSpec} from '../weapons.js'
import {loadName,reserveOf,roundsOf} from '../munition.js'
import {config,targetSlot} from '../ausruestung.js'
import {shot,fly} from '../combat.js'
import {launchSalvo} from '../flugbahn.js'
import {eyes,face,dist,add} from '../space.js'

const dt=1/120,leer=()=>{}
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,'Kontrollpunkt bei '+s.t)
 assert.deepEqual(q.items,s.items)
 assert.deepEqual(q.w.slots,s.w.slots)
 return q
}
{
 let s=fresh('swiss08')
 const modelle=['pistol','akm','pump'],f=karte(s.op).auslagen.find(f=>f.selten)
 assert.equal(f.waffe,'flamer')
 assert(!sortiment(s,1).includes(f.waffe))
 assert(bestaetigen(s,modelle))
 s=laden(s)
 assert.deepEqual(s.w.slots.map(g=>g.id),modelle)
 // Verifizierte Griffseite des Spinds, dann dieselbe Aktion wie bei F.
 const p=s.p,j=targetSlot(s.w,f.waffe)
 Object.assign(p,{x:f.x+1.36*Math.sin(f.winkel),z:f.z+1.36*Math.cos(f.winkel),y:f.boden})
 p.yaw=face(p,f);p.pitch=Math.atan2(f.y+.106-eyes(p).y,dist(p,f))
 assert.equal(focus(s)?.key,f.id)
 step(s,{use:true,autoAmmo:false,autoCare:false},dt)
 assert.equal(s.w.slots[j].id,f.waffe)
 assert.equal(s.items[f.id].id,modelle[j])
 s=laden(s)
 const weiter=n=>{for(let k=0;k<n;k++){s.t+=dt;s.uiTime=s.t;updateWeapons(s,{},dt,leer)}}
 weiter(120);assert(select(s.w,'pistol',s.t));weiter(120)
 const g=current(s.w),n=reserveOf(g),plaetze=g.mag
 assert(n>0&&plaetze>0)
 // Die Reserve ist gemeinsam. Bis zum Einrasten bleibt die bisherige
 // Sorte auf jedem Magazinplatz, auch nach dem Laden des Kontrollpunkts.
 function belegung(sorte){
  const pistole=current(s.w)
  assert.equal(pistole.id,'pistol')
  assert.equal(pistole.left,0)
  assert.equal(pistole.mag,plaetze)
  assert.deepEqual(roundsOf(pistole),Array(plaetze).fill(sorte))
  assert.equal(reserveOf(pistole)+pistole.mag,n+plaetze)
 }
 belegung('normal')
 assert(commitConfig(s.w,config(g),s.t,leer,'soft'))
 weiter(30);assert(s.w.reload);s=laden(s)
 assert.equal(current(s.w).selected,'soft')
 belegung('normal')
 weiter(260);s=laden(s)
 assert(!s.w.reload)
 belegung('soft')
 assert.equal(cartridge(s.w),'soft')
 assert.equal(loadName('pistol',cartridge(s.w)),'Betäubung')
 assert.equal(s.w.slots[j].id,f.waffe)
}
// Das reale Fenster aus swiss-v6-glas.mjs. Der erste Strahl bricht das
// Glas und verliert 12 Prozent. Die übrigen Körner haben freie Bahn.
for(const fokus of [false,true])for(const [id,load] of [['pistol','soft'],['pistol','fire'],['rotation','dragon']]){
 const s=fresh('swiss08'),e=s.enemies[0],v={x:0,y:0,z:-1},events=[],emit=q=>events.push(q)
 Object.assign(s.p,{x:-1.27,y:0,z:10.6,yaw:0,eye:1.45,pitch:0})
 Object.assign(e,{x:-1.27,y:0,z:9.04,yaw:Math.PI,state:'combat',hp:load==='soft'?e.hp:500})
 const hp=e.hp,b=loadedSpec(id,null,load)
 const a={id,type:'shot',origin:add(eyes(s.p),v,.16),hand:'R',load,range:b.range,
  damage:b.damage,pellets:b.pellets,seed:1,yaw:0,pitch:0,spread:0}
 if(fokus){
  launchSalvo(s,a,Array(b.pellets).fill(v))
  for(let i=0;i<60&&s.projectiles.length;i++){s.t+=dt;fly(s,dt,emit)}
 }else shot(s,a,emit)
 assert.equal(events.filter(q=>q.type==='damage'&&q.kind==='pane').length,1)
 assert.equal(hp-e.hp,Math.round(b.bodyDamage*.88)+(b.pellets-1)*b.bodyDamage,load)
 assert.equal(events.filter(q=>q.type==='blood').length,1)
 assert.equal(s.hit,s.t)
 if(load==='soft'){
  assert.equal(e.stun,s.t+2)
  s.uiTime=s.t
  const q=laden(s)
  assert.equal(q.enemies[0].stun,e.stun)
  assert.equal(q.enemies[0].markUntil,undefined)
 }else assert(e.burn)
}
console.log('V6 + B · Startwahl, seltener Spind, Wechsel auf Betäubung, Speichern und sechs Glasproben bestanden.')
