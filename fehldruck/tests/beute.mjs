// Reale Interaktionspunkte, Munitionsbilanzen und Wiederaufnahme.
import assert from 'node:assert/strict'
import {stockFor} from '../munition.js'
import {targetSlot} from '../ausruestung.js'
import {newGame,step,focus} from '../mission.js'
import {current,pickup,GUNS,maxReserve,makeGun} from '../weapons.js'
import {specials,displayPoint,gather,take,patronen,rounds,greifbar} from '../beute.js'
import {lesen} from '../swiss-lauf.js'
import {trackInk} from '../druckspur.js'
import {editions} from '../extras.js'
import {fireZone} from '../wirkung.js'
import {spots,screens,inkCans,breakables} from '../layout.js'
import {clear,stand,eyes,face,dist,yardLight,truck,point} from '../space.js'
import {injure,shot} from '../combat.js'
import {restore} from '../save.js'
import {suggestion} from '../story.js'

const dt=1/120,silent=()=>{}
function aim(s,q){
 const {p}=s
 p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
}
function start(){
 const s=newGame()
 s.t=10;s.vanAt=0;s.flags.call=s.flags.shot=s.flags.debt=s.flags.intro=true
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 return s
}
function saved(s){
 const v=restore(JSON.stringify(s),s.op)
 assert(v,'Abgelehnter Stand · '+(s.op||'Werk'))
 return v
}
function equip(s,id){
 const g=s.items[id]
 s.items[id]=pickup(s.w,g,s.t)
 return g
}
function down(s,i){
 const e=s.enemies[i]
 Object.assign(e,{x:17,z:62,yaw:Math.PI,stun:19})
 injure(s,e,200,eyes(e),'pistol',silent)
 assert(e.drop)
 s.t+=.5
 return e
}
for(const crouch of [false,true])for(const z of [66.2,66.5,67,67.5,68.1]){
 const s=newGame();Object.assign(s.p,{x:15,z,crouch,eye:crouch?1.13:1.65})
 assert(stand(s,15,0,z))
 aim(s,point(spots.call));assert.equal(focus(s)?.key,'call','Ruf frontal '+z)
 step(s,{use:true},dt);assert(s.flags.call);assert.notEqual(focus(s)?.key,'call')
}
for(let t=2;t<=25;t+=.25){
 const s=newGame();s.t=t;s.vanAt=t;s.flags.call=true
 assert(truck(s).z>66)
 for(let j=0;j<=240;j++){s.t=t+4.7+j/120;assert(yardLight(s).blocked,'Deckung bei '+s.t)}
 s.flags.list=s.flags.tour=false;s.flags.listDecided=true
 assert(!suggestion(s).includes('Gib ihr'))
}
for(const [key,x,y,z] of [['bow',31.9,0,28],['swap',52.5,0,34.75]]){
 const s=start();s.flags.plate=s.flags.stopped=true;s.stage=4
 Object.assign(s.p,{x,y,z});assert(stand(s,x,y,z))
 aim(s,point(spots[key]));assert.equal(focus(s)?.key,key)
}
{
 const s=start(),mp=equip(s,'mp'),e=down(s,2)
 const n=e.drop.gun.mag+e.drop.gun.reserve,active=s.w.slot
 assert.equal(focus(s)?.key,'loot')
 step(s,{autoAmmo:false},dt);assert.equal(mp.reserve,90)
 step(s,{autoAmmo:true},dt);assert.equal(mp.reserve,90+n);assert.equal(mp.mag,30)
 assert.notEqual(focus(s)?.key,'loot');assert.equal(s.w.slot,active);assert.equal(e.drop.gun.mag+e.drop.gun.reserve,0)
 const v=saved(s);step(v,{use:true},dt);assert.equal(current(v.w).reserve,90+n)
 assert.equal(current(v.w).id,'mp')
}
{
 const s=start(),mp=equip(s,'mp'),e=down(s,2)
 mp.reserve=149
 const prev=e.drop.gun.mag+e.drop.gun.reserve
 step(s,{},dt);assert.equal(mp.reserve,150)
 assert.equal(e.drop.gun.mag+e.drop.gun.reserve,prev-1)
 mp.reserve=130;step(s,{use:true},dt);assert.equal(mp.reserve,130+prev-1)
 assert.equal(current(saved(s).w).mag,30)
}
{
 const s=start();equip(s,'mp')
 const e=down(s,0),q=e.drop
 assert(!s.dropCard);assert.equal(focus(s)?.key,'loot')
 const n=q.gun.mag+q.gun.reserve
 s.pose={id:'use',start:s.t,duration:.34}
 Object.assign(s.p,{x:q.x,z:q.z})
 assert.equal(focus(s)?.key,'loot')
 // Eine laufende Aktion belegt die Hand. Ein zweiter Griff kurz vor
 // Ende der Bewegung wird nur am selben Fundstück nachgeholt.
 for(let n=0;n<26;n++)step(s,{autoAmmo:false},dt)
 step(s,{use:true,autoAmmo:false},dt)
 for(let n=0;n<18;n++)step(s,{autoAmmo:false},dt)
 assert.equal(e.drop,null)
 assert.equal(s.w.slots[0].reserve,36+n);assert.equal(current(saved(s).w).id,'mp')
}
{
 const s=start(),e=down(s,2)
 equip(s,'mp')
 const original=structuredClone(e.drop),m=current(s.w)
 Object.assign(s.p,{x:15,z:66.4});Object.assign(e.drop,{x:15,y:.12,z:65.06})
 assert(!clear(s,eyes(s.p),e.drop,.065))
 gather(s,silent);assert.equal(m.reserve,90)
 Object.assign(e.drop,original);s.p.y=5;s.p.x=e.drop.x;s.p.z=e.drop.z
 gather(s,silent);assert.equal(m.reserve,90)
}
{
 // Eine einzige fehlende Sorte genügt. Die volle Standardreserve darf
 // keine weitere Ausgabe aus der bereits benutzten Kiste ermöglichen.
 const s=start(),g=s.w.slots[s.w.slot]=makeGun('m92')
 for(const gun of s.w.slots)if(gun){
  gun.reserve=maxReserve(gun.id)
  gun.stock=stockFor(gun.id,true,gun.baseLoad)
 }
 g.stock.subsonic=0
 Object.assign(s.p,{x:16.9,z:29.52})
 aim(s,point(spots.ammo1))
 const events=[]
 step(s,{use:true},dt,e=>events.push(e))
 assert(s.flags.ammo1)
 assert(events.some(e=>e.text==='Reserve +6'))
 for(let i=0;i<3;i++)step(s,{use:true},dt)
 assert.deepEqual([g.reserve,g.stock.subsonic],[75,6])
}
{
 const s=start();Object.assign(s.p,{x:16.9,z:29.52})
 aim(s,point(spots.ammo1));assert.equal(focus(s)?.key,'ammo1')
 step(s,{use:true},dt);assert(s.flags.ammo1);assert.equal(current(s.w).reserve,60)
 delete s.flags.ammo1
 for(const g of s.w.slots)if(g)g.stock=stockFor(g.id,true,g.baseLoad)
 step(s,{use:true},dt);assert(!s.flags.ammo1)
 current(s.w).reserve=4;step(s,{use:true},dt)
 assert(s.flags.ammo1);assert.equal(current(s.w).reserve,60)
}
{
 const s=start();equip(s,'bar')
 Object.assign(s.p,{x:87.7,y:5,z:13.45});aim(s,point(spots.lock))
 step(s,{use:true},dt);assert(s.flags.lock&&s.mode==='play')
}
for(const op of Object.keys(specials)){
 const s=newGame(false,op),b=displayPoint(s)
 const n=s.items.bonus5.id
 let reached=false
 for(let j=0;j<48&&!reached;j++){
  const x=b.x+Math.sin(j*.3)*1.88,z=b.z+Math.cos(j*.3)*1.88
  if(!stand(s,x,0,z))continue
  Object.assign(s.p,{x,z,y:0});aim(s,b)
  if(focus(s)?.key!=='bonus5')continue
  const platz=targetSlot(s.w,n),old=s.w.slots[platz].id
  step(s,{use:true},dt)
  const copy=saved(s)
  assert.equal(current(copy.w).id,n)
  assert.equal(copy.items.bonus5.id,old)
  assert.equal(copy.w.slot,platz)
  reached=true
 }
 assert(reached,'Unzugängliche Kiste '+op)
}
// Eine Gasladung lässt auch zerbrechliche Anlagen intakt. Alle Positionen
// bleiben als aktive, begrenzte Zonen über den Kontrollpunkt erhalten.
let wolken=0
for(const op of [null,...Object.keys(specials)]){
 const s=op?newGame(false,op):start()
 for(const b of (op?editions[op].breakables:breakables)){
  const at={x:b.x,y:b.y,z:b.z+b.d*.5+.035}
  s.fireZones=[]
  fireZone(s,{id:'gl',load:'gas',serial:++wolken},at,silent)
  assert.equal(s.damage[b.damageId],undefined)
  assert.deepEqual(saved(s).fireZones,s.fireZones)
  assert.equal(s.fireZones[0].z,at.z)
 }
 if(s.fireZones?.length){
  const bad=structuredClone(s)
  bad.fireZones[0].id='nichtVorhanden'
  assert.equal(restore(JSON.stringify(bad),s.op),null)
  s.marks.push({x:s.p.x,y:s.p.y,z:s.p.z,nx:0,ny:1,nz:0,mat:'metal',id:'nichtVorhanden'})
  assert.equal(restore(JSON.stringify(s),s.op),null)
 }
}
console.log(wolken+' Gaskontakte auf '+(1+Object.keys(specials).length)+' Karten gespeichert und geladen.')
for(const b of [...screens,...inkCans]){
 const s=start()
 Object.assign(s.p,{x:b.x,y:b.kind==='screen'?5:0,z:b.z+(b.kind==='screen'?1.55:b.damageId==='farbe2'?.88:2.2)})
 aim(s,b)
 const origin=eyes(s.p)
 shot(s,{id:'pistol',origin,pellets:1,yaw:s.p.yaw,pitch:s.p.pitch,spread:0,damage:37,range:30,seed:12},silent)
 assert(s.damage[b.damageId],b.damageId)
 if(b.kind==='inkCan'){
  s.t+=2;s.p.z=b.z+.84;trackInk(s)
  assert.equal(s.tracks.length,1)
  s.p.x+=2
  for(let j=0;j<12;j++)trackInk(s)
  assert.equal(s.tracks.length,8);assert(!s.sole)
  assert.deepEqual(saved(s).tracks,s.tracks)
 }
}
console.log('10 frontale Positionen, 93 Rufzeiten, Wagen, Schacht, Beute, Pförtner ohne Kartendrop, Magazingrenze, volle Kiste, Wand, Stockwerk, Archiv, '+Object.keys(specials).length+' Tauschplätze, '+screens.length+' Bildschirme und drei Druckfarben bestanden.')
// Ein echter Abwurf an der Nachbarwohnung. Die Tür bleibt der erste Griff,
// der zweite wechselt auch mit abgeschalteter Automatik bewusst die Waffe.
for(const difficulty of ['easy','normal','hard']){
 const s=newGame(false,'swiss01'),e=s.enemies[2],events=[]
 s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 s.t=8;s.difficulty=difficulty
 e.reload=s.t+1;e.ammo=0
 injure(s,e,300,eyes(e),'pistol',silent)
 const q=e.drop,g=q.gun,old=current(s.w),reserve=difficulty==='easy'?60:30
 assert.deepEqual([g.id,g.mag,g.reserve,patronen(g)],['mp',30,reserve,30+reserve])
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z});aim(s,q)
 const tür=focus(s)
 assert.equal(tür.key,'tuer');assert.equal(tür.extra,9)
 const angebot=focus(s,true)
 assert.equal(angebot.key,'loot');assert.match(angebot.text,/HK UMP45.*HK MP5A3.*Platz 1.*30 \+ (30|60)/)
 step(s,{use:true,autoAmmo:false},dt,a=>events.push(a))
 assert.equal(current(s.w),g);assert.equal(q.gun,old);assert(q.exchanged)
 assert.equal(s.sw.doors[9].ziel,0)
 assert.equal(events.find(a=>a.type==='beutewaffe').amount,30+reserve)
 g.mag-=3;g.reserve-=5
 take(s,'loot',e.id,q,silent)
 assert.equal(current(s.w),old);assert.equal(q.gun,g)
 const geladen=lesen(JSON.stringify(s))
 assert(geladen,'Laden nach Rücktausch')
 take(geladen,'loot',e.id,geladen.enemies[e.id].drop,a=>events.push(a))
 assert.deepEqual(current(geladen.w),g)
 assert.equal(events.filter(a=>a.type==='beutewaffe').length,1)
 assert(lesen(JSON.stringify(geladen)))
}
{
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 s.t=8;s.difficulty='normal'
 s.startGuns=['mp','sg550'];s.w.slots[1]=makeGun('mp')
 const g=current(s.w)
 g.mag=6;g.reserve=maxReserve(g.id)-2
 injure(s,e,300,eyes(e),'pistol',silent)
 const q=e.drop
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z});aim(s,q)
 s.t+=.5
 const vorher=structuredClone(q)
 assert.equal(rounds(s.w,q.gun),2);assert.deepEqual(q,vorher)
 step(s,{autoAmmo:false},dt);assert.equal(g.reserve,148)
 step(s,{autoAmmo:true},dt);assert.equal(g.reserve,150);assert.equal(g.mag,6)
 assert.equal(patronen(q.gun),58);assert.equal(s.w.slot,1)
 const geladen=lesen(JSON.stringify(s))
 assert(geladen);const rest=geladen.enemies[e.id].drop,meine=current(geladen.w)
 gather(geladen,silent);assert.equal(patronen(rest.gun),58)
 meine.reserve=90;take(geladen,'loot',e.id,rest,silent)
 assert.deepEqual([meine.mag,meine.reserve,patronen(rest.gun)],[6,148,0])
 assert(lesen(JSON.stringify(geladen)))
 // Dieselbe Distanz hinter dem geschlossenen Türblatt oder ein Stock tiefer.
 const t=structuredClone(s),fund=t.enemies[e.id].drop
 current(t.w).reserve=0
 for(const [x,y] of [[11.91,12],[10.75,8]]){
  Object.assign(t.p,{x,y,z:10.56})
  assert(!greifbar(t,fund));gather(t,silent);take(t,'loot',e.id,fund,silent)
  assert.equal(current(t.w).reserve,0);assert.equal(patronen(fund.gun),58)
 }
}
console.log('Swissman · Tür 9, alle drei Stufen, manueller Tausch, Rücktausch, Restmenge, Automatik und Ladeprobe bestanden.')
