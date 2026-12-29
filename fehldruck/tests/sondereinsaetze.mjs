import {stil,leise,rundgang} from './einsatzweisen.mjs'
import {anschluss,kontakt} from '../nachtleitung.js'
import {wiederantritt} from './wiederantritt.mjs'
// Start im Stammverzeichnis: node fehldruck/tests/sondereinsaetze.mjs
import {blickfahrt,restricted} from './blickfahrt.mjs'
import {difficulty,unsteady,delay,drift,measure} from './stufen.mjs'
import {writeFileSync} from 'node:fs'
import {checkpoint as store,resumeMission,setKit,fresh,prefer} from '../progress.js'
import assert from 'node:assert/strict'
import {editions,tramPose} from '../extras.js'
import {deliveryPose} from '../world-maps.js'
import {newGame,step,focus,objective,available} from '../mission.js'
import {active} from '../combat.js'
import {deployed} from '../dienst.js'
import {floorAt,gateLift} from '../layout.js'
import {stand,path,point,dist,eyes,face,angle,clear,clamp} from '../space.js'
import {current,GUNS} from '../weapons.js'
import {sperre} from '../montage.js'
import {assignmentPoint} from '../assignments.js'
import {requirements} from '../bilanz.js'
import {focusLeft} from '../fokus.js'
import {save,load,restore} from '../save.js'

// --fokus lädt den echten Kabinenstand für beide vollständigen Fahrten.
const missed=process.argv.includes('--verpasst'),late=missed||process.argv.includes('--spaet')
const through=process.argv.includes('--durchbruch'),fluegel=stil==='nebenweg'||process.argv.includes('--fluegel')
const mehrfach=process.argv.includes('--sechser')
const glassRoute=process.argv.includes('--glas')
const focused=process.argv.includes('--fokus'),peace=process.argv.includes('--friedlich')
const liftwaffen=process.argv.includes('--lift-waffen')
const dt=1/120
const trace=(...args)=>{if(process.env.TRACE)console.log(...args)}
const liftwache=s=>s.enemies.filter(e=>['tower/Liftschild','tower/Rahmen West','tower/Rahmen Ost'].includes(e.posten))
function verifyCabin(copy){
 const s=structuredClone(copy)
 const trupp=liftwache(s)
 assert.equal(trupp.length,3)
 const start=trupp.map(e=>e.x)
 assert(trupp.every(e=>e.y===10&&e.hp>0&&deployed(s,e)&&stand(s,e.x,10,e.z,.3)))
 const first=s.w.slot,second=first===2?1:2
 step(s,{slot:second},dt)
 for(let n=0;n<90;n++)step(s,{fire:true,pressed:true},dt)
 assert.equal(s.w.slot,second)
 assert.equal(s.stats.shots,copy.stats.shots)
 step(s,{slot:first},dt)
 for(let n=0;n<90;n++)step(s,{},dt)
 // Eines der Magazine ist für diese isolierte Probe absichtlich nicht voll.
 current(s.w).mag=2
 step(s,{reload:true},dt)
 assert.ok(s.w.reload)
 while(s.transit)step(s,{},dt)
 assert.ok(current(s.w).mag>2)
 for(const [i,e] of trupp.entries()){
  assert.equal(e.y,10)
  assert(stand(s,e.x,10,e.z,.3)&&deployed(s,e))
  if(i)assert(Math.abs(start[i]-e.x)>.5&&Math.abs(start[i]-e.x)<=3.6*1.46)
  else assert.equal(start[i],e.x)
 }
}

function verifyLift(s){
 assert.equal(s.stage,3)
 assert.equal(s.p.y,10)
 assert.equal(gateLift(s,'lift'),0)
 assert.ok(!stand(s,29,10,5))
 assert.ok(!clear(s,eyes(s.p),{x:29,y:11.5,z:14}))
 const shots=[],warnings=[],life=s.p.hp+s.p.armor
 let open,first=Infinity
 for(let n=0;n<360;n++){
  step(s,{},dt,e=>{
   if(e.warning){
    const q=s.enemies[e.attacker]
    assert(active(s,q)&&clear(s,e.pos,e.end)&&q.stun<=s.t&&!q.disarmed&&q.ammo!==0)
    assert.deepEqual(e.pos,eyes(q))
    warnings.push(q.posten)
   }
   if(e.type==='hostile'&&!e.warning){
    assert.ok(gateLift(s,'lift')>.5,'Schuss vor der Türöffnung')
    shots.push(e.attacker)
   }
  })
  if(!open&&stand(s,29,10,5,.32,1.76))open=s.t
  if(s.p.hp+s.p.armor<life)first=Math.min(first,s.t)
 }
 assert.deepEqual(warnings,['tower/Rahmen West','tower/Rahmen Ost'])
 assert(open&&Number.isFinite(first)&&first-open>=.9,'Fehlender oder zu früher Treffer in der Kabine')
 trace('Stationär, erster Schaden nach Öffnung',first-open)
 assert.ok(stand(s,29,10,5))
 assert.ok(clear(s,eyes(s.p),{x:29,y:11.5,z:14}))
 trace('Posten',s.enemies.slice(12,15).map(e=>[e.id,e.state,e.x,e.z,e.shot-s.t,e.visible,e.yaw]),shots)
 assert.ok(new Set(shots).size>=2,'Die Liftwache muss sofort angreifen')
 assert.ok(s.p.hp>0)
 trace('Lift',shots,s.p.hp,s.p.armor)
}

// Ausgangspunkt ist der echte Speicherstand der Fahrt. Kamera und Bewegung
// ausschliesslich per Eingabe. Ein leeres Magazin, zwei Seiten und ein Durchbruch.
function checkExit(checkpoint,slow){
 if(!slow){
  const raw=JSON.stringify(checkpoint),reload=()=>restore(raw,'tower')
  let s=reload()
  assert(s.t<s.openAt&&!s.flags.warnLeft&&!s.flags.warnRight)
  for(let n=0;n<120*35&&s.mode==='play';n++)step(s,{},dt)
  assert.equal(s.mode,'dead','Stehenbleiben in der Kabine blieb folgenlos')
  s=resumeMission('tower',difficulty)
  assert(s?.flags.lift&&s.t<s.openAt&&!s.flags.warnLeft&&!s.flags.warnRight&&s.p.hp>0)
  const abgegeben=[],empfang=e=>{if(e.warning)abgegeben.push(e.attacker)}
  while(s.t<s.openAt+.11)step(s,{},dt,empfang)
  assert(s.flags.warnLeft&&!s.flags.warnRight)
  s=restore(JSON.stringify(s),'tower')
  assert(s&&s.flags.warnLeft&&!s.flags.warnRight)
  while(s.t<s.openAt+.35)step(s,{},dt,empfang)
  assert.deepEqual(abgegeben,[13,14],'Doppelte oder verlorene Warnung nach dem Laden')
  for(const grund of ['stun','nachladen','entwaffnet','rauch','leer']){
   s=reload()
   const west=s.enemies[13]
   if(grund==='stun')west.stun=s.t+5
   if(grund==='nachladen')west.reload=s.t+5
   if(grund==='entwaffnet')west.disarmed=true
   if(grund==='rauch')s.clouds.push({...eyes(west),until:s.t+5})
   if(grund==='leer')west.ammo=0
   abgegeben.length=0
   while(s.t<s.openAt+.35)step(s,{},dt,empfang)
   assert.deepEqual(abgegeben,[14],grund+' muss den Warnschuss links verhindern')
  }
 }

 for(const side of [-1,1,0]){
  const s=restore(JSON.stringify(checkpoint),'tower'),p=s.p
  assert(s&&!s.transit&&s.flags.lift)
  const energy=s.energy,life=p.hp+p.armor,alarms=s.stats.alarms,detect=s.stats.detections||0
  let pressed=false,warning=0,save=0,first=Infinity,open
  current(s.w).mag=0
  for(let n=0;n<640;n++){
   const x=side&&p.z>5.56?side:0
   const z=p.z<5.88||!side?1:0
   const request=slow&&!pressed&&s.t>s.openAt
   step(s,{x:-x,z,sprint:true,slowPress:request||n===0},dt,e=>{
    if(e.warning)warning++
    if(e.type==='extraSave')save++
   })
   if(n===0)assert.equal(s.energy,energy)
   if(request){assert(focusLeft(s)>0);pressed=true}
   if(!open&&stand(s,29,10,5,.32,1.76))open=s.t
   if(p.hp+p.armor<life)first=Math.min(first,s.t)
   if((side?Math.abs(p.x-29)>3.2:p.z>11.8))break
  }
  assert(open&&Math.abs(open-s.liftExitAt)<.03)
  assert(first-open>=.9,'Zu früher Treffer nach '+(first-open))
  assert.equal(warning,2);assert.equal(save,0);assert.equal(s.stats.shots,checkpoint.stats.shots)
  trace('Ausstieg',side,p.x,p.z,s.t-s.openAt,s.stats.detections,detect,s.enemies.filter(e=>e.spotted&&!checkpoint.enemies[e.id].spotted).map(e=>e.id))
  if(side){assert.equal(s.stats.alarms,alarms);assert.equal(s.stats.detections||0,detect)}
  if(side){
   assert.equal(p.hp+p.armor,life)
   assert(Math.abs(p.x-29)>3.18&&p.z>5.6&&p.z<6.1)
   assert(!clear(s,eyes(p),{x:29+side*4,y:11.5,z:12}))
  }else assert(p.z>11.8)
 }
}
// Dieselben echten Eingaben vom Hochhausstart bis vor den Kabinenknopf.
// Der Spieler leert die zweite Waffe selbst durch die noch offene Tür.
// Start mit node tests/sondereinsaetze.mjs tower --lift-waffen
function pruefeLiftwaffen(eingaben){
 const ort='tower',profil=['pump','m82','gl','rocket']
 let posten
 for(const id of profil){
  assert(setKit('mp',id,false,'pistol'))
  const start=fresh(ort),p=start.p
  assert.equal(start.difficulty,difficulty)
  for(const i of eingaben)step(start,i,dt)
  assert.equal(focus(start)?.key,'lift')
  assert.equal(start.stage,2)
  assert.equal(current(start.w).id,'mp')
  const knopf=point(assignmentPoint(start,'lift'))
  const treffer=[]
  const schritt=i=>step(start,i||{},dt,e=>{if(e.type==='boom')treffer.push(e.pos)})
  // Waagrecht in die leere Halle. Der frühere Aufwärtswinkel von 0,1 rad
  // traf mit der Rakete die Geschossdecke direkt unter der Schildwache.
  schritt({slot:2,dx:angle(Math.PI-p.yaw),dy:-p.pitch})
  const g=current(start.w),vorher=start.stats.shots
  assert.equal(g.id,id)
  assert.equal(g.mag,GUNS[id].cap)
  const lp=p.hp+p.armor
  for(let k=0;k<900&&g.mag;k++){
   const frei=start.t>=Math.max(start.w.ready,g.fireAt)
   schritt({aim:true,pressed:frei,fire:frei})
  }
  assert.equal(g.mag,0,id+' vor der Abfahrt')
  assert.equal(start.stats.shots-vorher,GUNS[id].cap)
  for(let k=0;k<280;k++)schritt()
  assert.equal(p.hp+p.armor,lp,id+' freies Schussfeld vor der Kabine')
  if(id==='gl'||id==='rocket'){
   assert.equal(treffer.length,1,id+' genau ein Einschlag')
   assert(treffer[0].y<9&&treffer[0].z>20,id+' Schussfeld frei von der Liftwache')
  }
  const schild=liftwache(start).find(e=>e.posten==='tower/Liftschild')
  assert.deepEqual([schild.x,schild.y,schild.z,schild.hp],[29,10,14,118],id+' Schild vor der Fahrt')
  schritt({dx:angle(face(p,knopf)-p.yaw),dy:Math.atan2(knopf.y-eyes(p).y,dist(p,knopf))-p.pitch})
  assert.equal(focus(start)?.key,'lift')
  schritt({use:true})
  assert.equal(start.transit?.kind,'lift')
  for(const art of ['früh','leer','spät']){
   const s=structuredClone(start),strom=s.energy,schüsse=s.stats.shots
   let kontrollpunkte=0,n=0
   const sichern=e=>{
    if(e.type==='extraSave'){assert(store(s));kontrollpunkte++}
    assert.notEqual(e.type,'focusStart')
   }
   while(s.transit){
    assert(sperre(s))
    const i=n===0?{slot:1}:n===53?{slot:2}:n===127?{slowPress:true,pressed:true,fire:true,alt:true}:{}
    if(n===(art==='früh'?54:art==='spät'?418:-1))i.reload=true
    step(s,i,dt,sichern)
    if(n<53)assert.equal(current(s.w).id,'mp')
    else assert.equal(current(s.w).id,id)
    assert(++n<436)
   }
   assert.equal(kontrollpunkte,1)
   const oben=resumeMission(ort,difficulty)
   assert(oben&&oben.flags.lift&&!oben.transit&&oben.t<oben.openAt)
   assert.equal(oben.stage,3)
   assert.equal(oben.energy,strom)
   assert.equal(oben.stats.shots,schüsse)
   assert.equal(current(oben.w).id,id)
   assert.equal(current(oben.w).mag,art==='früh'?GUNS[id].cap:0,id+' · '+art)
   if(art==='spät')assert(oben.w.reload,id+' Ladung über die Türöffnung')
   if(art==='leer')assert(!oben.w.reload)
   const wachen=liftwache(oben)
   assert.equal(wachen.length,3)
   const positionen=wachen.map(e=>[e.posten,e.x,e.y,e.z,e.hp])
   posten??=positionen
   assert.deepEqual(positionen,posten)
   const west=aussteigen(oben,art,-1),ost=aussteigen(resumeMission(ort,difficulty),art,1)
   console.log(id,art,'· Ausstieg West/Ost nach',west.toFixed(3)+'/'+ost.toFixed(3),'s ab offener Tür · Gefechte bestanden')
  }
 }
}
function aussteigen(s,art,seite){
 const wachen=liftwache(s)
 const p=s.p,leben=p.hp+p.armor,strom=s.energy,abgaben=s.stats.shots
 const warnung=[],tick=i=>step(s,i,dt,e=>{if(e.warning)warnung.push(e.attacker)})
 for(let j=0;j<550&&seite*(p.x-29)<3.19;j++){
  tick({sprint:true,x:p.z>5.56?-seite:0,z:p.z<5.88?1:0,slowPress:j===0})
  assert.equal(p.hp+p.armor,leben)
 }
 assert.deepEqual(warnung,[13,14])
 assert(Math.abs(p.x-(29+seite*3.2))<.08&&Math.abs(p.z-5.9)<.21)
 assert(!clear(s,eyes(p),{x:29+seite*4,y:11.5,z:12}))
 assert.equal(s.energy,strom)
 assert.equal(s.stats.shots,abgaben)
 const abstand=s.t-s.liftExitAt
 assert(abstand>=0&&abstand<.9,'Sichere Ausstiegszeit '+abstand)
 if(art==='leer'){
  assert.equal(current(s.w).mag,0)
  tick({reload:true})
  assert(s.w.reload)
 }
 for(let n=0;n<430&&s.w.reload;n++)tick({})
 assert(!s.w.reload)
 assert.equal(current(s.w).mag,GUNS[current(s.w).id].cap)
 const g=current(s.w),voll=g.mag,kills=s.stats.kills,köpfe=s.stats.heads
 tick({slowPress:true})
 assert(focusLeft(s)>0)
 assert.equal(s.energy,strom-100)
 const gesundheit=wachen.map(e=>e.hp)
 for(let n=0;n<750&&wachen.every((e,k)=>e.hp===gesundheit[k]);n++){
  if(seite*(p.x-29)>.4){tick({x:seite,sprint:true});continue}
  const a=eyes(p),ziel=wachen.find(e=>!e.shield&&clear(s,a,eyes(e)))
  if(!ziel){tick({x:p.x<29?-1:0,z:p.z<7.2?.41:0});continue}
  const b=eyes(ziel),frei=g.mag>0&&s.w.aim>.94&&s.t>=g.fireAt
  tick({aim:true,dx:angle(face(p,b)-p.yaw),dy:Math.atan2(b.y-a.y,dist(p,b))-p.pitch,
   fire:frei,pressed:frei})
 }
 assert.equal(s.mode,'play')
 assert(s.stats.shots>abgaben&&wachen.some((e,k)=>e.hp<gesundheit[k]),g.id+' · kein wirksames Feuer nach dem Ausstieg')
 assert.equal(s.stats.shots-abgaben,voll-g.mag)
 assert.equal(s.energy,Math.min(200,strom-100+25*(s.stats.kills-kills+s.stats.heads-köpfe)))
 return abstand
}

function run(id,reverse=false){
 let s=newGame(false,id)
 let abgaenge=0
 if(mehrfach){
  assert.equal(id,'port')
  assert(setKit('sechser','mp',false,'pistol'))
  s=fresh(id,false,['spar','geist'])
  assert.equal(s.w.slots[1].id,'sechser')
  assert(s.rules.includes('spar')&&s.rules.includes('geist'))
  assert(s.w.slots[1].reserve<6)
  assert(requirements(s).find(job=>job.id==='geist').pass)
 }
 const frames=[],cuts=[]
 let activations=0,lastEnd=-1
 if(peace)s.rules=['friedlich']
 s.difficulty=difficulty
 const m=editions[id],checks=[1]
 for(const e of [s.p,...s.enemies]){
  assert.ok(stand(s,e.x,e.y,e.z),'Start in Wand '+id+' '+e.id)
  assert.equal(floorAt(e.x,e.z,e.y,s),e.y)
 }
 const start=structuredClone(s)
 for(let i=0;i<4*120;i++)step(start,{},dt)
 assert.equal(start.p.hp+start.p.armor,130,'Zeit zur Orientierung am Start')
 assert.equal(save(s),false)
 if(id==='tower')assert.ok(!available(s,'air'))
 const art=rundgang(s)
 const drive=blickfahrt(id,reverse)
 let tick=0,shots=0,lastEnemy=null,react=0
 const emit=e=>{
  if(e.type==='focusStart')activations++
  if(e.type==='shot'&&e.id==='sechser')abgaenge++
  drive.event(s,e)
  if(e.type==='hostile'&&!e.warning){
   shots++
   if(process.env.TRACE&&restricted&&id==='vault'&&reverse){
    const w=s.enemies[e.attacker]
    trace('Antwort',s.t.toFixed(2),w?.posten,w?.x,w?.z,'Blick',s.p.yaw.toFixed(2),'Richtung',w&&face(s.p,w).toFixed(2))
   }
  }
  if(e.type==='extraSave'){
   const checkpoint=structuredClone(s)
   assert.equal(checkpoint.mode,'play')
   assert.ok(stand(checkpoint,checkpoint.p.x,checkpoint.p.y,checkpoint.p.z))
   store(s);const back=resumeMission(s.op,difficulty)
   assert.equal(back?.stage,s.stage,'Speichern '+s.op+' '+s.stage)
   wiederantritt(back)
   assert.equal(back.lineTime,s.lineTime);assert.equal(back.energy,s.energy)
   for(const k of ['notlichtAt','shuntTime','postFahrt','seilZeit','frachter','toreAb','bankTore'])
    assert.deepEqual(back[k],s[k],id+' nach Wiederaufnahme · '+k)
   assert.deepEqual(back.damage,s.damage);assert.deepEqual(back.marks,s.marks)
   cuts.push(frames.length)
   checks.push(checkpoint.stage)
  }
  assert.notEqual(e.type,'save','Kampagne nicht überschreiben')
 }
 function advance(i={}){
  if(process.argv[3]==='--out'||liftwaffen&&id==='tower'&&!reverse&&!s.flags.riding)frames.push(i)
  if(focused&&id==='tower'&&s.mode==='play'&&s.t>s.openAt&&!focusLeft(s)&&s.t>lastEnd+.18&&
     activations<3&&s.energy>=100&&!i.use)i.slowPress=true
  drive.start(s);step(s,i,dt,emit);drive.end(s);tick++
  if(stil)art.takt()
  if(process.env.TRACE&&id==='port'&&tick%120===0&&!s.flags.crane){
   trace('Kai',s.t.toFixed(2),[s.p.x,s.p.y,s.p.z].map(x=>+x.toFixed(1)).join('/'),...[2,23].map(k=>{const e=s.enemies[k];return [e.x.toFixed(1),e.z.toFixed(1),e.hp,e.state,e.evidence,e.kaiZiel?.x].join('/')}))
  }
  if(focusLeft(s))lastEnd=s.t
  assert.ok(s.mode!=='dead',id+' gestorben bei '+s.t+' '+objective(s)[0])
  assert.ok(tick<120*800)
 }
 function fight(dest,eilig=false){
  if(restricted){
   if(process.env.TRACE&&tick%240===0)trace('Sicht',s.t.toFixed(1),s.p.x.toFixed(1),s.p.z.toFixed(1),s.p.hp,s.p.armor,current(s.w).id,current(s.w).mag,s.stats.kills)
   return advance(drive.input(s,dest,id==='vault'&&reverse&&!dest))
  }
  const p=s.p,a=eyes(p),g=current(s.w)
  let aim=null,enemy=null,score=40
  for(const e of s.enemies){
   if(!active(s,e))continue
   // Auf dem Weg zum Auslöser die Bucht für die Last freihalten.
   // Die Gegenprobe über den Nordaufgang bekämpft auch diese Wachen.
   if(id==='port'&&!reverse&&!s.flags.crane&&p.y>3.8&&e.y<2&&e.z>68&&e.x>42&&e.x<55)continue
   const d=dist(p,e)
   if(art.meiden(e,d)||d>35||d<.2||Math.abs(p.y-e.y)>8)continue
   const threat=d-(e.wind?8:0)-(lastEnemy===e?4:0)
   if(score<threat)continue
   const b={x:e.x,y:e.y+1.66,z:e.z}
   if(e.shield&&Math.abs(angle(face(e,p)-e.yaw))<1.23){
    const side=e.shield[0]?-.46:.46
    b.x+=Math.cos(e.yaw)*side+Math.sin(e.yaw)*.613
    b.z+=Math.sin(e.yaw)*side-Math.cos(e.yaw)*.613
    b.y=e.y+1.275
   }
   if(!clear(s,a,b))continue
   aim=b;enemy=e;score=threat
  }
  if(enemy!==lastEnemy){lastEnemy=enemy;react=s.t+.34+delay(s.t)}
  const target=aim||dest
  const i={aim:reverse||!!aim}
  if(target){
   const x=angle(face(a,target)-p.yaw),y=(aim?Math.atan2(target.y-a.y,dist(a,target)):0)-p.pitch
   const {dx,dy}=aim?drift(x,y,s.t):{dx:x,dy:y}
   i.dx=clamp(dx,-.046,.046);i.dy=clamp(dy,-.04,.04)
   if(aim&&s.t>=react&&Math.abs(dx)<.046&&Math.abs(dy)<.04&&s.w.aim>.85&&s.t>g.fireAt)i.pressed=i.fire=true
  }
  if(!s.w.reload&&g.mag<(aim?1:5)&&g.reserve)i.reload=true
  if(!g.mag&&!g.reserve)i.slot=0
  if(mehrfach&&g.id==='sechser'){
   if(!aim||dist(a,aim)<8||dist(a,aim)>24||abgaenge){delete i.fire;delete i.pressed}
   if(abgaenge||aim&&dist(a,aim)<8)i.slot=2
  }
  if(dest){
   const ang=face(p,dest)-p.yaw-i.dx
   i.z=Math.cos(ang);i.x=Math.sin(ang)
  }
  art.eingabe(i,dest,aim,eilig)
  advance(i)
 }
 function go(dest){
  for(let attempt=0;attempt<10;attempt++){
   const route=path(s,s.p,dest,30000)
   if(!route.length&&dist(s.p,dest)<2.6)return
   if(!route.length||dist(route.at(-1),dest)>2.3||Math.abs(route.at(-1).y-dest.y)>.6){
    throw Error('Kein Weg '+JSON.stringify([id,s.p,dest,route.slice(-2)]))
   }
   let blocked=false
   for(const q of route){
    let limit=focused||leise?450:180
    while(dist(s.p,q)>.08&&limit-->0)fight(q)
    if(limit<0){blocked=true;break}
   }
   if(!blocked)return
  }
  throw Error('Festgefahren '+JSON.stringify([id,s.p,dest]))
 }
 function glassExit(){
  // Immer aus der echten Sicherung. Beide Anläufe benutzen dieselbe
  // Seitwärtsbewegung. Fokus wird in advance am ersten Spalt angefordert.
  assert(!s.damage['sprung-20'])
  const p=s.p
  for(let j=0;j<550&&p.x>25.81;j++)advance({sprint:true,x:p.z>5.56?1:0,z:p.z<5.88?1:0})
  assert(Math.abs(p.x-25.8)<.08&&Math.abs(p.z-5.9)<.21)
  let jumped=false
  for(let n=0;n<420;n++){
   advance(n?{}:{sprint:true,x:1,jump:true})
   jumped||=p.motion?.kind==='dive'
   if(jumped&&p.ground&&p.motion?.kind!=='dive')break
  }
  trace('Westbüro',p.x,p.y,p.z,s.damage['sprung-20'])
  assert(jumped&&s.damage['sprung-20']&&p.ground&&p.x<23.2&&p.x>19)
  assert(stand(s,p.x,p.y,p.z,.32,1.1))
  assert(!clear(s,{x:p.x,y:10.61,z:p.z},{x:p.x,y:10.61,z:11}))
  assert(s.notlichtAt!=null)
 }
 function intercept(key){
  if(key==='tram'){
   go({x:50,y:0,z:70})
   // Neben der offenen Tür mitlaufen, dann im Innenraum zum Fahrhebel.
   const car=()=>tramPose(s,54).z
   if(late){
    assert(s.flags.weiterfahrt)
    if(missed)assert.equal(car(),18)
   }
   for(let i=0;i<3100&&s.p.x<53.8;i++){
    const z=car()+(late?16.65:4.75)
    fight({x:Math.abs(s.p.z-z)<.39||s.p.x>52.2?54:51.36,y:0,z},true)
   }
   assert(s.p.x>53.7)
   if(late)assert(s.p.z-car()>14.5)
   for(let n=0;n<3600&&s.p.z>car()-7.45;n++)fight({x:54,y:0,z:car()-9},true)
   assert(s.p.z<car()-7.35)
   return
  }
  if(key==='konto'){
   go({x:25,y:0,z:58})
   // Beim Queren das Schussfeld durchlaufen, statt für jeden neuen
   // Sichtkontakt stehen zu bleiben. Der Seitengang liegt zwischen 54 und 60.
   for(let n=0;n<1300&&s.p.x<52.8;n++){
    const target={x:53,y:0,z:57.75},turn=angle(face(s.p,target)-s.p.yaw)
    const limit=restricted?.035:.046,dx=clamp(turn,-limit,limit)
    advance({dx,x:Math.sin(turn-dx),z:Math.cos(turn-dx),sprint:true})
   }
   trace('Seitentor',s.p.x,s.p.z,s.t-s.toreAb,s.bankTore)
   assert(s.p.x>51&&s.p.z>54&&s.t-s.toreAb<11.9,'Vor dem Schliessen durch den Seitengang')
   assert.deepEqual(s.bankTore,[0,1])
   go({x:77,y:0,z:34})
   for(let i=0;i<15000&&(deliveryPose(m,s).x<51||deliveryPose(m,s).z<25);i++)fight()
   assert(deliveryPose(m,s).x>51)
   return
  }
  if(reverse){
   // Der lange Weg führt durch die Galerie, in der Bank direkt in den Saal.
   if(id==='tunnel'){
    go({x:56,y:5,z:29});go({x:98,y:5,z:34})
    if(fluegel)fluegelweg(5,[105,31],[98,32])
    go({x:78,y:0,z:74})
   }else if(restricted){
    // Warten am Endhalt in Deckung der Schalterrückwand. Der technische
    // Weg bleibt im offenen Gang vor dem Schalter bei 75/68.
    go({x:72,y:0,z:74.3})
   }else go({x:75,y:0,z:68})
   while(!deliveryPose(m,s).stopped&&s.t<190)fight()
   trace('Endhalt',deliveryPose(m,s))
   assert(deliveryPose(m,s).stopped)
  }
  for(let tries=0;tries<430;tries++){
   const q=point(assignmentPoint(s,key))
   if(dist(s.p,q)<2.16&&clear(s,eyes(s.p),q,.6))return
   const route=path(s,s.p,{...q,y:0},30000)
   if(!route.length)throw Error('Transport ausser Reichweite '+JSON.stringify([s.p,q]))
   for(let k=0;k<41&&dist(s.p,route[0])>.08;k++)fight(route[0])
  }
  throw Error('Transport verpasst '+JSON.stringify([s.p,assignmentPoint(s,key)]))
 }
 // Auf der langen Schusslinie entlang der Postbahn den Karabiner wählen.
 // Bei unruhigem Visier zwischen den Containern kurze MP-Salven nutzen.
 // Das enge Zielfernrohr erschwert die Suche zwischen den Schaltern.
 // Der zweite Steckplatz ist in der Bank der Revolver, am Hafen die MP.
 if(id==='tunnel'||id==='port'&&unsteady||restricted&&['port','vault'].includes(id))advance({slot:2})
 // Zusätzliche Wege spielen nur den Anmarsch anders. Alle Eingaben, die
 // Fahrt, die Kämpfe und die Prüfung der Sicherungen bleiben dieselben.
 function fluegelweg(y,...punkte){
  for(const [x,z] of punkte){
   go({x,y,z})
   assert(dist(s.p,{x,z})<1.1&&Math.abs(s.p.y-y)<.39,'Nebenweg '+id+' '+[x,y,z])
  }
 }
 const neben=stil==='nebenweg'
 function handgriff(key,standort,griff){
  go(standort())
  for(let n=0;n<240&&dist(s.p,standort())>.13;n++)fight(standort())
  while(s.pose)fight()
  const b=griff()
  advance({dx:angle(face(s.p,b)-s.p.yaw),dy:Math.atan2(b.y-eyes(s.p).y,dist(s.p,b))-s.p.pitch})
  assert.equal(focus(s)?.key,key,JSON.stringify([s.p,b,focus(s)]))
  advance({use:true,aktion:key})
 }
 function trennhebel(){
  handgriff('trennhebel',()=>({...kontakt(anschluss(s),1.6),y:0}),()=>kontakt(anschluss(s)))
  assert(s.flags.funkGetrennt&&!s.flags.funkBruch)
  console.log('Funk getrennt',id,s.t.toFixed(1))
 }
 if(fluegel){
  if(id==='tower'){
   fluegelweg(0,[20,51],[16,54],[10,54])
   if(neben)trennhebel()
   fluegelweg(0,[8,46])
  }
  if(id==='depot'&&reverse){
   fluegelweg(0,[91,74],[98,74],[98,67])
   if(neben)trennhebel()
   fluegelweg(0,[108,67],[106,59],[101,59])
   fluegelweg(5,[101,41],[108,63],[108,75])
   if(neben){
    handgriff('taser',()=>({x:108.76,y:5,z:71.45}),()=>({x:108.76,y:5.906,z:70.21}))
    assert(s.w.slots.some(g=>g?.id==='taser'))
    advance({slot:1})
   }
   fluegelweg(5,[99,75],[99,61],[107,40],[78,40])
  }
  if(id==='tunnel'&&reverse){
   fluegelweg(0,[31,81],[38,86],[51,86])
   if(neben){
    trennhebel()
    fluegelweg(0,[50,64],[44,64],[51,64])
   }
   fluegelweg(0,[51,62]);fluegelweg(5,[51,41],[52,32])
  }
  if(id==='vault'&&reverse){
   fluegelweg(0,[29,90],[113,90])
   if(neben)trennhebel()
   fluegelweg(0,[114,66],[106,66])
   assert.equal(s.stage,1,'Personalgang und Beratung liegen vor dem Saal')
   fluegelweg(0,[97,66])
   assert.equal(s.stage,4,'Kundensaal an der vorderen Tür')
  }
 }
 const actions=m.steps
 for(const [n,section] of actions.entries()){
  if(id==='tower'&&n===1)go({x:reverse?54:4,y:5,z:5})
  if(fluegel&&id==='tower'&&n===1)fluegelweg(5,[8,49],[19,49],[30,49],[36,55],[46,51])
  if(fluegel&&id==='tower'&&n===3){
   fluegelweg(10,[16,51],[20,53],[28,50],[41,53],[50,52],[52,49])
  }
  if(id==='tower'&&n===3&&glassRoute){assert(s.damage['sprung-20']);go({x:20,y:10,z:5})}
  if(id==='tower'&&n===3)go({x:reverse?54:4,y:15,z:41})
  if(fluegel&&id==='tower'&&n===3)fluegelweg(15,[9,48],[18,54],[29,58],[39,54],[51,48])
  if(id==='tower')assert.equal(s.stage,n+1,id+' '+n)
  if(id==='tower'&&s.stage===3){
   verifyLift(structuredClone(s))
   checkExit(s,false)
   checkExit(s,true)
   if(focused||glassRoute){s=resumeMission('tower',difficulty);assert(s?.flags.lift&&!s.transit&&!focusLeft(s))}
   if(glassRoute)glassExit()
   // Im Rückweg den ersten Schuss an der offenen Lifttür wirklich
   // abwarten, dabei sidesteppen und erst dann die Schildbolzen treffen.
   if(reverse&&!glassRoute)for(let k=0;k<224&&!shots;k++)advance({x:k>120&&k<143?.72:0,aim:true})
   for(let k=0;k<210;k++)fight()
  }
  for(const group of section)for(const key of reverse?[...group].reverse():group){
   if(key==='tram'||m.delivery?.key===key||key==='konto'&&through&&!reverse)intercept(key)
   if(key==='kranCode'){
    if(reverse)go({x:48,y:0,z:7})
    if(neben)trennhebel()
    go(reverse?{x:48,y:5,z:28}:{x:33,y:5,z:49})
   }
   if(neben&&key==='publish')fluegelweg(0,[114,21],[114,26],[114,68])
   if(key==='boat')go(reverse?{x:74.5,y:0,z:62}:{x:55,y:0,z:74})
   const b=point(assignmentPoint(s,key)),to={x:b.x,y:Math.round(b.y-1.2),z:b.z}
   trace(id,key,s.t.toFixed(2),s.p.hp,s.p.armor)
   if(key==='negativ')to.z=1
   if(key==='lift')to.z=2
   if(key==='crane')to.z=55
   if(key!=='tram'&&m.delivery?.key!==key)go(to)
   if(key==='signal'&&late)for(let n=0;n<9500&&s.lineTime<(missed?46/.78:31.3);n++)fight()
   art.aufstehen(advance)
   while(s.pose)fight()
   const aim=()=>advance({dx:angle(face(s.p,b)-s.p.yaw),dy:Math.atan2(b.y-eyes(s.p).y,dist(s.p,b))-s.p.pitch})
   if(restricted)drive.ausrichten(s,advance,()=>point(assignmentPoint(s,key)))
   else aim()
   assert.equal(focus(s)?.key,key,JSON.stringify([s.p,b,focus(s)]))
   if(key==='lift'&&liftwaffen&&!reverse)pruefeLiftwaffen(frames)
   if(key==='crane'){
    const vorher=s.enemies.filter(e=>[2,23].includes(e.slot))
    const pos=()=>vorher.map(e=>[e.slot,e.x.toFixed(2),e.z.toFixed(2),e.hp,e.state,e.kaiZiel?.x])
    trace('Kanzel',s.t,s.p.x,s.p.y,s.p.z,s.p.yaw,s.p.pitch,pos())
    const referenz=!leise&&!reverse&&!restricted&&!unsteady&&!peace&&difficulty==='normal'
    if(referenz){
     assert.equal(vorher.length,2)
     for(const e of vorher){
      assert(e.hp&&e.kaiZiel&&dist(e,e.home)>.5&&clear(s,eyes(s.p),eyes(e)),JSON.stringify(pos()))
      assert(Math.abs(angle(face(s.p,e)-s.p.yaw))<.31)
     }
    }
    const ort=[s.p.x,s.p.y,s.p.z,s.p.yaw,s.p.pitch,s.p.hp,s.stats.shots]
    advance({use:true,aktion:key})
    assert.equal(s.mode,'crane')
    let dauer=0
    while(s.mode==='crane'&&dauer<310){advance();dauer++}
    assert.equal(s.mode,'play','Kran hängt '+JSON.stringify([s.kranZeit,pos()]))
    assert.equal(dauer,276)
    assert(s.p.hp>=ort[5],'Schaden beim Schnitt')
    assert.deepEqual([s.p.x,s.p.y,s.p.z,s.p.yaw,s.p.pitch,ort[5],s.stats.shots],ort)
    assert(s.flags.radio&&s.flags.crane&&s.hoist===1)
    console.log('Kranfahrt',s.kranTreffer,'Treffer nach',dauer,'Schritten',JSON.stringify(pos()))
    if(peace)assert.equal(s.kranTreffer,0)
    if(referenz){
     assert.equal(s.kranTreffer,2)
     assert(vorher.every(e=>e.verschüttet&&!e.hp))
    }
   }else advance({use:true,aktion:key})
   assert.notEqual(s.mode,'lock')
   if(key==='lift'){
    assert.equal(s.transit.kind,'lift')
    verifyCabin(s)
    let height=5
    while(s.transit){
     advance()
     assert.ok(s.p.y>=height&&s.p.y<=10)
     height=s.p.y
    }
    assert.ok(Math.cos(s.p.yaw)<-.98)
   }
   assert.ok(s.flags[key],key)
  }
 }
 if(id==='tower')assert.deepEqual(checks,[1,1,2,2,3,3,4])
 if(mehrfach){
  assert(abgaenge>0&&s.flags.crane)
  const wertung=requirements(s).find(job=>job.id==='geist')
  assert.equal(wertung.pass,!s.stats.detections&&!s.stats.alarms)
  console.log('Sechserdruck ·',abgaenge,'Schuss · Kran und Hafen abgeschlossen · Geist',wertung.pass)
 }
 if(peace)assert.equal(s.stats.kills,0)
 if(focused&&id==='tower'){
  assert.equal(activations,peace?2:3)
  assert(s.focusUsed&&!focusLeft(s))
  console.log('Ab Liftkontrollpunkt',activations,'Aktivierungen · Rest',s.energy)
 }
 assert(checks.length>1&&checks.every((v,i)=>i===0||v>=checks[i-1]))
 if(neben)assert(s.flags.funkGetrennt)
 assert.equal(s.mode,'finale')
 if(process.argv[3]==='--out'&&!reverse)writeFileSync(process.argv[4],JSON.stringify({frames,cuts,stages:checks.slice(1),difficulty,unsteady}))
 if(reverse)advance({cancel:true})
 else for(let k=0;k<722;k++)advance()
 assert.equal(s.mode,'report');assert.ok(shots>0||s.stats.shots>0)
 art.bericht()
 measure(s,id+(reverse?' rückwärts':' direkt'))
 console.log(m.name,reverse?'umgekehrt, im Visier':'direkt',difficulty,restricted?'Sichtprofil':unsteady?'ungenau':'präzise',s.elapsed.toFixed(2)+' s',s.stats.kills+' Gegner',drive.report(s),s.p.hp+' HP',s.stats.shots+' Schüsse',(s.stats.detections||0)+' Entdeckungen',s.stats.alarms+' Alarme')
}
if(liftwaffen||mehrfach){
 const speicher=new Map()
 globalThis.localStorage={getItem:key=>speicher.get(key)??null,setItem:(key,v)=>speicher.set(key,v)}
 assert(prefer(difficulty))
}
const campaign=newGame()
campaign.p.hp=67
save(campaign)
for(const id of Object.keys(editions))if(!process.argv[2]||process.argv[2].startsWith('--')||process.argv[2]===id){
 if(stil){run(id,stil==='nebenweg');continue}
 run(id)
 if(process.argv[3]!=='--out')run(id,true)
}
assert.equal(load().p.hp,67)
