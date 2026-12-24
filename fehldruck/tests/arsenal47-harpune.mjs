// Optionales Argument ist das unveränderte fehldruck-Verzeichnis aus Ausgabe 7.
// Ohne diese Dateien erzeugt die Probe die alten Startwerte im aktuellen Stand.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {current} from '../weapons.js'
import {reserveOf} from '../munition.js'
import {validProjectiles} from '../flugbahn.js'
import {einholen} from '../arsenal-ladung.js'

const dt=1/120,stumm=()=>{}
async function spiel(pfad){
 const url=pfad?pathToFileURL(resolve(pfad,'mission.js')):new URL('../mission.js',import.meta.url)
 const laden=datei=>import(new URL(datei+'.js',url))
 const {newGame}=await laden('mission'),{initialAmmo}=await laden('munition')
 const {makeGun,updateWeapons,GUNS}=await laden('weapons')
 const {launchBolt}=await laden('flugbahn'),{fly,shot}=await laden('combat')
 return {newGame,initialAmmo,makeGun,updateWeapons,GUNS,launchBolt,fly,shot}
}
const neu=await spiel(),alt=process.argv[2]?await spiel(process.argv[2]):neu

function hof(m,k){
 const s=m.newGame(),w=s.w
 s.t=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 s.plus=true;s.startGuns=['harpoon','pump'];s.startSide='pistol'
 w.slots=[s.startSide,...s.startGuns].map(m.makeGun);w.slot=1
 m.initialAmmo(current(w),k)
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.1})
 Object.assign(s.enemies[0],{x:17,y:0,z:58,yaw:Math.PI})
 return s
}
function bolzen(s,frueher,k){
 const q=s.projectiles[0]
 if(frueher&&neu===alt){
  delete q.harpunenflug
  q.vx=q.direction.x*28;q.vy=q.direction.y*28+.61;q.vz=q.direction.z*28
  q.damage=k==='buoy'?0:117
 }
 if(frueher&&neu!==alt)assert.equal(s.waffenstand,7)
 assert.equal(q.harpunenflug,frueher?undefined:2)
 assert.equal(q.load,k)
 assert.equal(q.damage,k==='buoy'?0:frueher?117:188)
 return q
}
function start(m,s,frueher,k,o,z){
 const a={...m.makeGun('harpoon'),load:k,range:55,damage:k==='buoy'?0:m.GUNS.harpoon.damage,serial:++s.w.serial}
 assert(m.launchBolt(s,a,o,z))
 return bolzen(s,frueher,k)
}
function tick(m,s,n=1){
 for(let i=0;i<n;i++){
  s.t+=dt;m.fly(s,dt,stumm)
 }
}
function sichern(s){
 const v=s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
 assert(v,'Harpune im Kontrollpunkt')
 assert.equal(v.waffenstand,9)
 assert.deepEqual(v.harpunen,s.harpunen)
 assert.deepEqual(v.beacon,s.beacon)
 assert.deepEqual(v.projectiles.map(({setup,...p})=>p),s.projectiles.map(({setup,...p})=>p))
 assert.deepEqual(current(v.w).rounds,current(s.w).rounds)
 for(const key of ['mag','reserve','stock','selected'])assert.deepEqual(current(v.w)[key],current(s.w)[key])
 return v
}
function bahn(m,frueher){
 const s=hof(m,'normal'),o={x:17,y:23,z:75}
 const q=start(m,s,frueher,'normal',o,{...o,z:6})
 const messung=[]
 for(const d of [10,30,50]){
  while(o.z-q.z<d){
   assert.equal(s.projectiles.length,1)
   const {z,y,age}=q
   tick(m,s)
   if(o.z-q.z>=d){
    const f=(d-o.z+z)/(z-q.z)
    const t=age+f*dt,fall=o.y-y-(q.y-y)*f
    const zeit=d/(frueher?28:64)
    assert(Math.abs(t-zeit)<1e-6)
    assert(Math.abs(fall-((frueher?4.1:1.2)*zeit**2-(frueher?.61:.14)*zeit))<.0001)
    messung.push([d,+t.toFixed(4),+fall.toFixed(4)])
   }
  }
 }
 return messung
}
for(const frueher of [true,false]){
 const m=frueher?alt:neu
 const messung=bahn(m,frueher)
 // Ein horizontaler Rumpftreffer ohne Streuung, Abschirmung oder Kopftreffer.
 const ziel=hof(m,'normal'),e=ziel.enemies[0]
 e.hp=1000
 start(m,ziel,frueher,'normal',{x:17,y:1.08,z:63},{x:17,y:1.08,z:58})
 tick(m,ziel,60)
 assert.equal(1000-e.hp,frueher?117:188)
 assert.equal(e.push,frueher?4.35:6.6)
 console.log(frueher?'Vorher':'Nachher','[Distanz, Flugzeit, Fallhöhe]',messung,'Rumpfschaden',1000-e.hp,'Impuls',e.push)

 for(const k of ['normal','reel','buoy']){
  const s=hof(m,k)
  if(k==='reel')s.p.pitch=-.66
  m.updateWeapons(s,{fire:true,pressed:true},dt,a=>a.type==='shot'?m.shot(s,a,stumm):null)
  const q=bolzen(s,frueher,k)
  tick(m,s,2)
  let v=sichern(s)
  for(const kaputt of [{harpunenflug:frueher?2:undefined},{harpunenflug:9},{damage:frueher?188:117},{vx:q.vx+1}]){
   const falsch=structuredClone(v)
   Object.assign(falsch.projectiles[0],kaputt)
   assert(!validProjectiles(falsch))
   assert(!restore(JSON.stringify(falsch),v.op))
  }
  // Nach erneutem Laden in Ausgabe 8 bleibt ein übernommener Bolzen auf seiner alten Bahn.
  v=sichern(v)
  tick(m,s,126);tick(neu,v,126)
  assert.equal(v.projectiles.length,0)
  assert.equal(v.enemies[0].hp,s.enemies[0].hp)
  assert.deepEqual(v.harpunen,s.harpunen)
  if(k==='buoy'){
   assert(!v.harpunen&&!v.beacon)
   assert.equal(v.enemies[0].hp,85)
   continue
  }
  if(k==='normal'){
   assert(!v.harpunen)
   assert.equal(v.enemies[0].hp,0)
   continue
  }
  assert.equal(v.harpunen.length,1)
  v=sichern(v)
  const bestand=reserveOf(current(v.w),k)
  neu.updateWeapons(v,{alt:true},dt,stumm)
  assert.equal(v.w.einholZeit,v.t)
  assert(!v.harpunen)
  v=sichern(v)
  assert.equal(v.w.einholZeit,v.t)
  tick(neu,v,60)
  assert(!einholen(v,stumm))
  assert.equal(reserveOf(current(v.w),k),bestand+1)
 }
 // Senkrecht ins Wasser, damit auch bei der Boje die vertikale Geschwindigkeit geprüft wird.
 const s=m.newGame(false,'swiss11')
 s.difficulty='normal'
 start(m,s,frueher,'buoy',{x:-170,y:3,z:70},{x:-170,y:0,z:70})
 tick(m,s,2)
 const v=sichern(s)
 tick(m,s,18);tick(neu,v,18)
 assert(v.beacon.boje)
 assert.deepEqual(v.beacon,s.beacon)
 assert.equal(v.projectiles.length,0)
 sichern(v)
}
console.log('Harpune · Flug und Treffer, Leine und Leuchtboje nach Kontrollpunkt geprüft.',neu===alt?'Alte Startwerte simuliert.':'Ausgabe 7 geladen.')
