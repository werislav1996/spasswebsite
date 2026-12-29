// Bewaffnung im echten Hochhausinventar, dann Feuer über updateWeapons.
// Für die Einzelkontakte folgen feste Ziele und voneinander getrennte Räume.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {aimHit,shot,fly,ai} from '../combat.js'
import {inMap,flightProfiles,validProjectiles} from '../flugbahn.js'
import {laserContact} from '../fx.js'
import {restore} from '../save.js'
import {GUNS,current,makeGun,updateWeapons,select} from '../weapons.js'
import {initialAmmo} from '../munition.js'
import {setConfig,config,fitsSlot,canLaser} from '../ausruestung.js'
import {rank} from '../dienst.js'
import {eyes,vec} from '../space.js'

const dt=1/120,ids=Object.keys(flightProfiles)
const explosive=id=>['gl','sechser','rocket','quad','gm94','piat','xm25','tvrocket','mortar','sticky'].includes(id)
function scene(op=null){
 const s=newGame(false,op),events=[],emit=a=>events.push(a)
 s.t=10;s.energy=0
 if(!op){s.flags.shot=s.flags.call=true;s.vanAt=0}
 return {s,e:s.enemies[0],events,emit}
}
function arm(s,id){
 const side=fitsSlot(id,0)
 s.startSide=side?id:'pistol'
 s.startGuns=[side?'mp':id,'pump']
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.w.slot=side?0:1
 s.w.aim=1
}
function direct(s,id,emit,settings={}){
 const gun=GUNS[id]
 shot(s,{id,type:'shot',origin:eyes(s.p),owner:'player',hand:'R',pellets:1,spread:0,seed:1,
   yaw:s.p.yaw,pitch:s.p.pitch,range:gun.range,damage:gun.damage,alt:false,...settings},emit)
}
function finish(s,emit,fps=120,move=()=>{}){
 let budget=0,n=0
 for(let i=0;i<5*fps&&s.projectiles.length;i++){
  budget+=120
  while(budget>=fps&&s.projectiles.length){
   budget-=fps;n++;s.t+=dt;move(n);fly(s,dt,emit)
  }
 }
 assert.equal(s.projectiles.length,0,'Flug nicht beendet')
 return n
}
for(const id of ids){
 const {s,e,events,emit}=scene('tower')
 arm(s,id)
 // Der flache Mörserbogen hebt den Abschusswinkel um .24 rad an.
 Object.assign(s.p,{pitch:id==='mortar'?-.24:-.066,yaw:0})
 Object.assign(e,{x:28.54,z:37,yaw:Math.PI})
 assert(restore(JSON.stringify(s),s.op),'Start '+id)
 const action=a=>a.type==='shot'?shot(s,a,emit):emit(a)
 updateWeapons(s,{fire:true,pressed:true,aim:true},dt,action)
 if(id==='compound'){
  for(let i=0;i<96;i++){s.t+=dt;updateWeapons(s,{fire:true,aim:true},dt,action)}
  assert.equal(s.stats.shots,0,'Bogen bleibt bis zum Loslassen gespannt')
  s.t+=dt;updateWeapons(s,{aim:true},dt,action)
  assert.equal(s.projectiles[0]?.zug,1)
 }
 assert.equal(s.stats.shots,1,id)
 assert.equal(s.projectiles.length,1,id)
 assert.equal(s.stats.hits,0)
 assert.equal(e.hp,85)
 assert(!events.some(a=>['flash','contacts','boom','blood','splash'].includes(a.type)))
 const q=s.projectiles[0]
 assert.equal(q.owner,'player');assert.deepEqual(q.setup,config(current(s.w)))
 assert.equal(q.item,id);assert.equal(q.hand,'R')
 if(id==='harpoon'){
  assert.equal(q.harpunenflug,2)
  assert.equal(q.damage,188)
  assert(Math.abs(Math.hypot(q.vx,q.vy-.14,q.vz)-64)<1e-6)
  assert.equal(q.load,'normal')
  assert.equal(q.range,55)
 }
 const input=JSON.stringify(q)
 // Der Folgeimpuls braucht den Taser in der Hand. Den Waffenwechsel
 // nach dem Kontakt für den getrennten Zweig unten prüfen.
 if(id!=='taser')assert(select(s.w,'pump',s.t))
 assert.equal(input,JSON.stringify(q))
 for(let k=0;k<3;k++){s.t+=dt;fly(s,dt,emit)}
 assert.equal(s.stats.hits,0)
 assert(validProjectiles(s),id+' Flug '+JSON.stringify(q))
 const raw=JSON.stringify(s)
 const saved=restore(raw,s.op)
 assert(saved,id+' Speicherpunkt')
 assert.deepEqual(saved.projectiles,s.projectiles)
 // Eine gelenkte Rakete darf seitlich ausscheren. Ein Vorgriff auf den
 // Weg des nächsten Flugtakts ist auch bei ihr unmöglich.
 const versetzt=id==='tvrocket'?{z:q.z-.1}:{x:q.x+.1}
 for(const change of [{owner:'guard'},{owner:null},versetzt,{item:'bad'},{range:999},{hand:'L'},{vx:154},{damage:-1},
   {vz:10},{origin:{x:130,y:40,z:0}},{direction:null},{setup:{...q.setup,laser:canLaser(id)?'kaputt':'on'}},{born:s.t+.1},{age:-1},{age:7},{age:null}]){
  const spoiled=JSON.parse(raw);Object.assign(spoiled.projectiles[0],change)
  assert(!restore(JSON.stringify(spoiled),s.op),id+' '+JSON.stringify(change))
 }
 let reference
 for(const fps of [30,60,120,144]){
  const p=structuredClone(fps===30?s:saved),target=p.enemies[0],out=[]
  const ticks=finish(p,a=>out.push(a),fps,n=>target.x=Math.min(29,target.x+.049))
  if(id==='sticky'){
   assert.equal(p.haft120.length,1)
   assert.equal(target.hp,85)
   assert(!out.some(a=>a.type==='boom'))
   assert(select(p.w,id,p.t))
   const emit=a=>out.push(a)
   while(p.t<p.w.ready){p.t+=dt;updateWeapons(p,{},dt,emit)}
   p.t+=dt;updateWeapons(p,{alt:true},dt,emit);fly(p,dt,emit)
   assert.equal(p.haft120.length,0)
  }
  const outcome=[ticks,target.hp,target.ko,p.stats,p.energy,out.map(a=>a.type),out.filter(a=>a.type==='blood').map(a=>a.at)]
  if(reference)assert.deepEqual(outcome,reference,id+' '+fps+' Bilder/s')
  else reference=structuredClone(outcome)
  if(id==='taser'){
   assert(!target.ko&&p.draht53?.[0]?.id===target.id)
   const wechsel=structuredClone(p)
   assert(select(wechsel.w,'pump',wechsel.t))
   wechsel.t+=dt;fly(wechsel,dt,()=>{})
   assert(!wechsel.draht53?.length&&!wechsel.enemies[0].ko)
   const emit=a=>out.push(a)
   while(p.t<p.w.ready){p.t+=dt;updateWeapons(p,{},dt,emit)}
   p.t+=dt;updateWeapons(p,{alt:true},dt,emit);fly(p,dt,emit)
   assert(target.ko&&p.stats.ko===1&&p.stats.kills===0&&!p.stats.heads&&!p.energy)
   ai(p,dt,()=>{})
   assert(restore(JSON.stringify(p),p.op),'K.o. in der Anspannung laden')
  }else if(id==='flare'){
   assert(target.flashUntil>p.t)
   assert.equal(out.filter(a=>a.type==='flash').length,1)
  }else assert(target.hp<85,id+' bewegtes Ziel')
  if(explosive(id)){
   assert.equal(out.filter(a=>a.type==='boom').length,1)
   const kills=out.filter(a=>a.type==='kill'&&a.target===0&&a.id===id&&!a.head)
   if(id==='quad'){
    assert(target.hp>0&&target.hp<85,'Eine einzelne Vierdruck-Rakete trifft hier schwächer')
    assert.equal(kills.length,0);assert.equal(p.energy,0)
   }else{
    assert.equal(kills.length,1);assert.equal(p.energy,25)
   }
  }
 }
 console.log(id,'Kontakt nach',reference[0]+3,'Schritten, 30/60/120/144 Hz, Wechsel, Speichern und Laden')
}

const checks=[
 // Sicht von unten auf die Unterseite der Decke, dieselbe x/z-Achse.
 ['Decke','tower',[31,5,18.1,0,Math.PI/2],[31,10,18.1],'metal'],
 ['Pfeiler',null,[19,0,43,0,0],[19,0,38],'metal'],
 ['Tor',null,[22,0,34,0,0],[22,0,30.8],'metal'],
 ['Glasscheibe','tower',[25.4,10,6,-Math.PI/2,0],[22.2,10,6],'glass']
]
const contactType={gm94:'boom',piat:'boom',flare:'flash',taser:'contacts',gl:'boom',sechser:'boom',rocket:'boom',quad:'boom',
 xm25:'boom',tvrocket:'boom',mortar:'boom'}
for(const [label,op,[x,y,z,yaw,pitch],[ex,ey,ez],mat] of checks)for(const id of ids){
 const {s,e,events,emit}=scene(op)
 Object.assign(s.p,{x,y,z,yaw,pitch})
 Object.assign(e,{x:ex,y:ey,z:ez,stun:0})
 for(const q of s.enemies)if(q!==e)q.drillAbsent=true
 const h=aimHit(s,eyes(s.p),vec(yaw,pitch),32)
 assert.equal(h.body?.mat,mat,id+' / '+label)
 direct(s,id,emit)
 assert.equal(s.projectiles.length,1)
 assert.equal(s.stats.hits,0);assert(!events.some(a=>a.type==='boom'))
 const ticks=finish(s,emit)
 assert(ticks>=2)
 if(id==='sticky'){
  assert.equal(s.haft120.length,1)
  assert(!events.some(a=>a.type==='boom'))
 }
 const puncture=label==='Glasscheibe'&&['nail','rivet','bow'].includes(id)
 if(puncture)assert(e.hp<85&&s.damage['sprung-20'],id)
 else {
  assert.equal(e.hp,85,id+' / '+label)
  assert.equal(e.stun,0,id+' / '+label)
  assert(!e.paintUntil&&!e.flashUntil&&!e.ko)
 }
 if(contactType[id]){
  const contacts=events.filter(a=>a.type===contactType[id])
  assert.equal(contacts.length,1,id+' / '+label)
  const axis=label==='Decke'?'y':label==='Glasscheibe'?'x':'z'
  assert(Math.abs(contacts[0].pos[axis]-h.at[axis])<.011,id+' / '+label)
  if(explosive(id)){
   assert.equal(s.energy,0)
   const abstand=Math.hypot(h.at.x-x,h.at.y-y-s.p.eye*.65,h.at.z-z)
   if(id==='quad'&&abstand>3.24||id==='gm94'&&abstand>3.34||id==='piat'&&abstand>4.24)assert.equal(s.p.armor,30,'Ausserhalb des Wirkradius')
   else assert(s.p.armor<30,id+' / '+label+' · Selbstschutz darf nicht kostenlos sein')
  }
 }
}
for(const id of ids){
 const {s,events,emit}=scene()
 Object.assign(s.p,{x:17,y:0,z:63,pitch:1.48,yaw:0})
 if(id==='mortar')for(const e of s.enemies)e.drillAbsent=true
 direct(s,id,emit)
 assert(finish(s,emit)>1)
 if(id==='mortar'){
  // Anders als die geradlinigen Geschosse kehrt der steile Wurf
  // nach seinem Scheitel ins Spielfeld zurück.
  const treffer=events.filter(a=>a.type==='boom')
  assert.equal(treffer.length,1)
  assert(Math.abs(treffer[0].pos.y)<.001&&treffer[0].pos.z<60)
 }else assert(!events.some(a=>['boom','flash','blood','contacts','splash','puff'].includes(a.type)),id+' ohne Kontakt')
 assert.equal(s.stats.hits,0)
}
// Flache, steile und exakt senkrechte Abschnitte müssen auch dann treffen,
// wenn ihr Endpunkt ausserhalb der Figur liegt.
{
 const {s,e}=scene()
 Object.assign(e,{x:17,y:0,z:55})
 for(const q of s.enemies.slice(1))q.drillAbsent=true
 // Senkrecht auf den Scheitel und die exponierte Schulter. Die Höhe
 // folgt der gekrümmten Kapselkappe, ausserhalb endet der Strahl in Luft.
 e.yaw=Math.PI
 for(const [x,y,z,zone,expected] of [[0,2.13,.021,'head',1.921],[.222,1.9,.022,'armL',1.474],[.37,2,0,null]]){
  const start={x:17+x,y,z:55+z},h=aimHit(s,start,vec(0,-Math.PI/2),.58)
  if(!zone)assert(!h.victim)
  else {assert.equal(h.victim,e);assert.equal(h.contact.zone,zone);assert(Math.abs(expected-h.at.y)<.00001)}
 }
}
// An der Mündung abgeschirmt. Kein Geschoss hinter dem Tor, Eigenschaden
// bleibt auf der Seite des Spielers möglich.
for(const id of ['rocket','quad','gl','sechser','flare']){
 const {s,e,emit,events}=scene()
 Object.assign(s.p,{x:22,z:34,pitch:0,yaw:0})
 Object.assign(e,{x:22,z:30.8})
 const q=aimHit(s,eyes(s.p),vec(0),3)
 assert(q.body)
 direct(s,id,emit,{origin:{...q.at,z:q.at.z-.16}})
 assert(!s.projectiles.length&&!s.stats.hits)
 const impact=events.filter(a=>a.type===contactType[id])
 assert.equal(impact.length,1,id)
 assert(Math.abs(impact[0].pos.z-q.at.z)<.001,id)
 if(explosive(id))assert(s.p.armor<30,id)
}
// Das Rolltor fährt im Flug hoch. Ein beim Schuss gespeichertes Ziel
// wäre schon veraltet, wenn das Geschoss dort ankommt.
for(const id of ['rocket','quad','rivet','taser','gl','sechser']){
 const {s,e,emit,events}=scene()
 Object.assign(s.p,{x:22,z:35,pitch:-.072,yaw:0})
 Object.assign(e,{x:22,z:30.8})
 for(const q of s.enemies)if(q!==e)q.drillAbsent=true
 direct(s,id,emit)
 s.flags.entry=true;s.entryAt=s.t-.57
 finish(s,emit)
 if(id==='taser')assert(s.draht53?.[0]?.id===e.id&&e.stun>s.t,'Kontakt durch offenes Tor')
 else assert(e.hp<85,id+' geöffnetes Tor')
 assert.equal(events.filter(a=>a.type==='boom').length,+explosive(id))
}
console.log('Decke, Stahlpfeiler, Tor, Glas, leeres Flugfeld und Öffnung im Flug geprüft.')

// Der kurze Stromweg hat genau einen Empfänger. Gegen Visier, Weste,
// Schild und Korrektor bleiben sowohl Lebenspunkte als auch Statistik gleich.
for(const condition of ['frei','Schild','Weste','Korrektor','Duell','zu weit']){
 const {s,emit,events}=scene()
 if(condition==='Duell')s.duel=true
 const e=condition==='Korrektor'?s.enemies.at(-1):condition==='Duell'?s.enemies.find(o=>rank(o,s)?.leader):
  condition==='Weste'?s.enemies.find(o=>rank(o,s)):s.enemies[0]
 const second=s.enemies[1]
 for(const o of s.enemies)if(o!==e&&o!==second)o.drillAbsent=true
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 Object.assign(e,{x:17,y:0,z:condition==='zu weit'?50:55,yaw:Math.PI})
 Object.assign(second,{x:18,y:0,z:55})
 if(condition==='Schild'){e.shield=[1,1];e.kind='shield'}
 if(condition==='Weste')e.vest=23
 if(condition==='Duell'){e.vest=0;s.stage=e.group;s.flags.swap=e.group===5}
 const hp=e.hp
 arm(s,'taser')
 direct(s,'taser',emit)
 finish(s,emit)
 assert.equal(s.stats.kills,0)
 assert.equal(s.stats.heads,0)
 assert.equal(s.energy,0)
 assert.equal(second.hp,85)
 assert.equal(e.hp,hp,condition)
 assert.equal(events.filter(a=>a.type==='contacts').length,condition==='zu weit'?0:1,condition)
 assert.equal(s.draht53?.length??0,+(condition==='frei'),condition)
 if(condition==='frei'){
  s.t+=dt;updateWeapons(s,{alt:true},dt,emit);fly(s,dt,emit)
  assert(e.ko&&e.hp===0)
 }
 assert.equal(s.stats.ko,+(condition==='frei'))
}
for(const id of ['gl','sechser','rocket'])for(const peace of [true,false]){
 const {s,e,emit,events}=scene()
 if(peace)s.rules=['friedlich']
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:-.07})
 for(const [i,x] of [17,18.35,20.4].entries())
  Object.assign(s.enemies[i],{x,y:0,z:55,hp:85})
 for(const q of s.enemies.slice(3))q.drillAbsent=true
 direct(s,id,emit)
 finish(s,emit)
 assert.equal(events.filter(a=>a.type==='boom').length,1)
 const kills=events.filter(a=>a.type==='kill')
 assert(new Set(kills.map(a=>a.target)).size===kills.length)
 assert(kills.length&&kills.every(a=>a.ko===peace&&a.id===id&&!a.head))
 assert.equal(s.energy,peace?0:25*kills.length)
 assert.equal(s.stats.kills,peace?0:kills.length)
 assert.equal(s.stats.ko,peace?kills.length:0)
 assert(s.enemies[2].hp>s.enemies[1].hp&&s.enemies[2].hp<85,'Abstand '+id)
 assert.equal(e.hp,0)
}
{
 const {s,e,emit}=scene()
 const a=s.enemies[1],b=s.enemies[2]
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 Object.assign(e,{x:17,z:55})
 Object.assign(a,{x:16,z:55,yaw:Math.PI/2})
 Object.assign(b,{x:18,z:55,yaw:Math.PI/2})
 direct(s,'flare',emit)
 finish(s,emit)
 assert(a.flashUntil>b.flashUntil&&b.flashUntil>s.t)
}
for(const [op,x,z,yaw] of [['zug',2.3,199,0],['port',45,96,-Math.PI/2],[null,9,96,Math.PI/2]]){
 const {s,emit}=scene(op)
 Object.assign(s.p,{x,z,yaw,pitch:0})
 direct(s,'nail',emit)
 s.t+=dt;fly(s,dt,emit)
 assert(s.projectiles.length&&inMap(s,s.projectiles[0]),op+' neue Kartenhülle')
 assert(validProjectiles(s))
 if(op==='zug')assert(restore(JSON.stringify(s),op))
}
{
 const {s,e}=scene()
 Object.assign(s.p,{x:24.9,z:66.56,yaw:0,pitch:0})
 const g=current(s.w)
 setConfig(g,{...config(g),laser:'on',akimbo:true})
 assert(!laserContact(s,'R'))
 const left=laserContact(s,'L')
 assert(left&&left.material==='metal'&&left.pos.z>32)
 Object.assign(e,{x:24.76,z:55})
 assert.equal(laserContact(s,'L').victim,0)
 const start=laserContact(s,'L').origin
 e.x=20
 assert.deepEqual(laserContact(s,'L').origin,start)
 assert.deepEqual(laserContact(s,'L').pos,left.pos)
}
for(const id of ['pistol','mp5','mp','uzi','compact','carbine','sg550','akm']){
 function heard(silencer,load,variant){
  const {s,e,emit,events}=scene('tower')
  arm(s,id)
  if(['pistol','compact'].includes(id)){
   s.w.slots=[makeGun(id),makeGun('mp'),makeGun('pump')];s.w.slot=0
  }
  const g=current(s.w)
  setConfig(g,{...config(g),muzzle:silencer?'suppressor':'standard'})
  s.w.mods={[id]:{load,variant}};initialAmmo(g,load)
  Object.assign(s.p,{x:29,y:0,z:45,yaw:0,pitch:0})
  Object.assign(e,{x:30,z:43})
  Object.assign(s.enemies[1],{x:32,z:35})
  for(const b of s.enemies.slice(2))b.drillAbsent=true
  updateWeapons(s,{pressed:true,fire:true},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
  assert.equal(events.filter(a=>a.type==='shot').length,1)
  return s.enemies.slice(0,2).map(q=>q.state)
 }
 assert.deepEqual(heard(false,'normal'),['inspect','inspect'],id)
 assert.deepEqual(heard(true,'normal'),['inspect','patrol'],id)
 assert.deepEqual(heard(true,'soft'),['inspect','patrol'],id)
 if(id==='mp')assert.deepEqual(heard(false,'normal','kurier'),['inspect','patrol'])
}
console.log('Taser, Schutzausrüstung, friedlicher Flächentreffer, Sichtwinkel, Ladegrenzen, Laser, Hörweite und Kurier geprüft.')
