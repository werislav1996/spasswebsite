// Echte Schussereignisse und Weltkontakte bei verschiedenen Renderfrequenzen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {makeGun,loadedSpec,updateWeapons,select,resetTrigger,fitVariant,cartridge} from '../weapons.js'
import {setRounds,loadTypes} from '../munition.js'
import {igniteTarget,advanceEffects} from '../wirkung.js'
import {shot,fly,active,injure} from '../combat.js'
import {validProjectiles,launchSalvo} from '../flugbahn.js'
import {restore} from '../save.js'
import {eyes,face,dist} from '../space.js'
import {koerper} from '../impact-pose.js'
import {sprengprofil} from '../ladungsprofile.js'

const dt=1/120,noop=()=>{}
const nah=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' ≠ '+y)
function raum(id){
 const s=newGame(),w=s.w
 s.t=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 s.plus=true;s.startGuns=[id,'pump'];s.startSide='pistol'
 w.slots=['pistol',...s.startGuns].map(makeGun);w.slot=1
 const g=w.slots[1],events=[],e=s.enemies[0]
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.1})
 Object.assign(e,{x:17,y:0,z:58,yaw:Math.PI})
 const emit=a=>events.push(a)
 const tick=(n,i={})=>{
  for(let j=0;j<n;j++){
   s.t+=dt
   updateWeapons(s,i,dt,a=>{
    if(a.type==='shot')shot(s,a,emit)
    else emit(a)
   })
   fly(s,dt,emit)
  }
 }
 return {s,w,g,e,tick,events,emit,shots:()=>events.filter(a=>a.type==='shot')}
}
function gefeuert(fps,vorlauf){
 const {s,g,w,tick,shots,events,e}=raum('gatling')
 e.hp=10000
 if(vorlauf){
  tick(1,{alt:true});tick(120)
  assert.equal(g.spin,1);assert.equal(g.temp,0);assert.equal(g.mag,120)
  assert.equal(shots().length,0);assert(events.some(q=>q.type==='motor'))
 }
 const timeline=[]
 for(let frame=0;frame<fps*4;frame++){
  tick(120/fps,{fire:true})
  if((frame+1)%(fps/10)===0)timeline.push([g.spin,g.phase,g.mag,g.temp,g.hot,s.stats.hits])
  if(frame===fps-1)assert.equal(shots().length,vorlauf?20:12)
 }
 const a=shots()
 assert.equal(a.length,60);assert.equal(g.mag,60);assert(g.hot&&!g.motor)
 assert.equal(events.filter(e=>e.type==='case'&&e.id==='gatling').length,60)
 for(let i=1;i<a.length;i++){
  assert.equal(a[i].rotorIndex,(a[i-1].rotorIndex+1)%6)
  nah(a[i].time-a[i-1].time,.05)
 }
 assert(s.stats.hits>0)
 const geladen=g.mag
 tick(10);assert.equal(g.mag,geladen)
 assert(select(w,2,s.t));tick(260)
 assert(select(w,1,s.t));tick(110)
 assert(!g.hot&&g.temp<.35&&!g.motor&&g.spin===0)
 return {timeline,nummern:a.map(q=>q.rotorIndex),treffer:s.stats.hits}
}
for(const warm of [false,true]){
 const soll=gefeuert(120,warm)
 for(const fps of [30,60])assert.deepEqual(gefeuert(fps,warm),soll)
}
{
 const {s,w,tick,shots,g}=raum('gatling')
 tick(47,{fire:true});tick(26)
 assert.equal(shots().length,0)
 tick(120,{fire:true});const n=g.mag
 tick(1);assert(g.spin>0);tick(80)
 assert.equal(g.mag,n);assert.equal(g.spin,0)
 tick(1,{alt:true});tick(72)
 const saved=restore(JSON.stringify(s))
 assert(saved&&!saved.w.slots[1].motor&&!saved.w.slots[1].spin)
 resetTrigger(w);tick(100);assert.equal(g.spin,0)
 tick(1,{alt:true});tick(72)
 assert(g.motor&&g.spin===1)
 const rest=g.temp
 assert(select(w,2,s.t));assert(!g.motor&&!g.spin);assert.equal(g.temp,rest)
 tick(160);assert(select(w,1,s.t));tick(125)
 assert(!g.spin&&!g.motor&&g.temp<=rest);assert.equal(g.mag,n)
}
{
 const {s,g,shots,tick}=raum('double')
 g.fireMode='both';g.alt=true
 for(const loads of [['explosive','explosive'],['slug','explosive'],['explosive','dragon']]){
  setRounds(g,loads);const before=shots().length
  tick(1,{pressed:true});tick(40)
  const pair=shots().slice(before)
  assert.equal(pair.length,2);assert.equal(g.mag,0)
  assert.deepEqual(pair.map(q=>q.load),loads)
  assert.notEqual(pair[0].serial,pair[1].serial)
  for(const a of pair)assert.equal(a.pellets,a.load==='slug'?1:9)
 }
}
{
 const {s,w,g}=raum('rifle')
 assert(fitVariant(w,'prisma',s))
 assert.deepEqual(loadTypes('rifle','prisma'),['hard','fire','explosive','match'])
 assert.equal(cartridge(w,g),'hard')
 for(const k of ['fire','explosive']){
  g.selected=k;setRounds(g,[k])
  assert.equal(cartridge(w,g),k)
  assert.equal(loadedSpec('rifle','prisma',k).damage,k==='fire'?127:62)
 }
}
{
 const {s,e,emit}=raum('gatling'),a={id:'m82',serial:1,load:'fire'}
 const schwach={id:'pistol',load:'fire',hand:'L',serial:2,variant:'match'}
 igniteTarget(s,e,a,s.p,emit)
 const next=e.burn.next
 for(let i=1;i<=260;i++){
  s.t=10+i*dt
  if(i<=198)igniteTarget(s,e,schwach,s.p,emit)
  if(i===28)nah(e.burn.next,next)
  if(i===180){
   assert.equal(e.burn.id,'m82')
   assert(restore(JSON.stringify(s)))
  }
  advanceEffects(s,dt,emit,active,injure,noop)
 }
 assert.equal(e.burn.id,'pistol')
 assert.equal(e.hp,85-7*4)
}
// Gleichartige Schrot- und Slugladungen bleiben ein gemeinsamer
// Schuss. Zwei Sprenggeschosse werden getrennt gespeichert.
for(const k of ['normal','slug','dragon','explosive']){
 const {s,g}=raum('double')
 const b=loadedSpec('double',null,k)
 const a={...g,origin:eyes(s.p),alt:true,fireMode:'both',serial:1,range:b.range,damage:b.damage,load:k}
 launchSalvo(s,a,Array(2*b.pellets).fill({x:0,y:0,z:-1}))
 assert.equal(validProjectiles(s),k!=='explosive')
}
for(const [id,direkt,max] of [['pistol',22,5],['mp',14,7],['gatling',13,7],['rifle',46,52],['fern',54,52],['m82',73,68]]){
 const {s,e,emit,events}=raum('gatling'),a=loadedSpec(id,null,'explosive')
 assert.equal(a.damage,direkt);assert.equal(sprengprofil({id,load:'explosive'}).fläche,max)
 e.hp=10000;s.p.eye=1.18;e.yaw=0
 const schuss={id,load:'explosive',type:'shot',owner:'player',origin:eyes(s.p),damage:a.damage,range:a.range,
   spread:0,pellets:1,yaw:0,pitch:-.13,seed:135}
 for(let i=0;i<20;i++){
  // Nach der ersten Druckwelle sinkt der Oberkörper. Auch der zwanzigste
  // Schuss muss für die Prüfung des Flächenlimits ein Direkttreffer sein.
  const ziel=koerper(e,s.t).chest,ab=schuss.origin
  shot(s,{...schuss,yaw:face(ab,ziel),pitch:Math.atan2(ziel.y-ab.y,dist(ab,ziel)),hand:i%2?'L':'R',serial:i+1},emit)
  s.t+=.045
 }
 assert.equal(events.filter(q=>q.type==='boom').length,20)
 assert.equal(s.stats.hits,20)
 const kontakt=loadedSpec(id,null,'normal').damage+1
 assert.equal(a.bodyDamage,kontakt)
 assert(10000-e.hp<=20*kontakt+3*max,[id,10000-e.hp,kontakt,max])
 assert(10000-e.hp>20*kontakt)
}
console.log('30/60/120 Hz, 12/20 Schüsse, Überhitzung, Mischpatronen, Prisma, Branduhr und sechs Druckprofile geprüft.')
