import {stil,leise,rundgang} from './einsatzweisen.mjs'
import {angebot} from '../schicht-umwege.js'
import {wiederantritt} from './wiederantritt.mjs'
// Start im Stammverzeichnis: node fehldruck/tests/zweite-schicht.mjs
import {blickfahrt,restricted} from './blickfahrt.mjs'
import {difficulty,unsteady,delay,drift,measure} from './stufen.mjs'
import {writeFileSync} from 'node:fs'
import {checkpoint as store,resumeMission} from '../progress.js'
import assert from 'node:assert/strict'
import {folge} from '../schicht-orte.js'
import {editions} from '../extras.js'
import {newGame,step,focus,objective,available} from '../mission.js'
import {assignmentPoint} from '../assignments.js'
import {active} from '../combat.js'
import {floorAt} from '../layout.js'
import {stand,path,point,dist,eyes,face,angle,clear,clamp} from '../space.js'
import {current} from '../weapons.js'
import {save,load} from '../save.js'

const anbau=stil==='nebenweg'||process.argv.includes('--anbau')
const dt=1/120,friedlich=process.argv.includes('--friedlich')
const trace=(...args)=>{if(process.env.TRACE)console.log(...args)}
function run(id,reverse=false){
 const s=newGame(false,id,undefined,[],difficulty),frames=[],cuts=[],blicke=[]
 if(friedlich)s.rules=['friedlich']
 assert.equal(s.difficulty,difficulty)
 if(id==='villa')s.flags.presseWeg=reverse||process.argv.includes('--offen')
 if(id==='hotel')s.flags.laraWeg=reverse
 if(id==='bahnhof')s.flags.emilWeg=reverse
 const m=editions[id],checks=[1]
 for(const e of [s.p,...s.enemies]){
  assert.ok(stand(s,e.x,e.y,e.z),'Start in Wand '+id+' '+e.id)
  assert.equal(floorAt(e.x,e.z,e.y,s),e.y)
 }
 const start=structuredClone(s)
 for(let i=0;i<4*120;i++)step(start,{},dt)
 assert.equal(start.p.hp+start.p.armor,130,'Zeit zur Orientierung am Start')
 assert.equal(save(s),false)
 assert.equal(available(s,m.steps.at(-1).at(-1)[0]),false)
 const art=rundgang(s)
 const drive=blickfahrt(id,reverse)
 let tick=0,shots=0,lastEnemy=null,react=0
 const emit=e=>{
  drive.event(s,e)
  if(e.type==='hostile'&&!e.warning)shots++
  if(e.type==='extraSave'){
   const checkpoint=structuredClone(s)
   assert.equal(checkpoint.mode,'play')
   assert.ok(stand(checkpoint,checkpoint.p.x,checkpoint.p.y,checkpoint.p.z))
   store(s);const back=resumeMission(s.op,difficulty)
   assert.equal(back?.stage,s.stage,'Speichern '+s.op+' '+s.stage)
   wiederantritt(back)
   assert.deepEqual(back.damage,s.damage);assert.deepEqual(back.marks,s.marks)
   assert.equal(back.schutzplan,s.schutzplan)
   // Auch am Druck und beim Bandauswurf verändert die Sicherung weder
   // die Besetzung noch den Standort oder eine gefallene Dienstwaffe.
   const wache=({posten,slot,id,state,x,y,z,hp,ko,resigned,escaped,drop,shield,assisting,rescuedBy,rearm})=>
    [posten,slot,id,state,x,y,z,hp,ko,resigned,escaped,drop,shield,assisting,rescuedBy,rearm]
   assert.deepEqual(JSON.stringify(back.enemies.map(wache)),JSON.stringify(s.enemies.map(wache)),id+' / Wachplan bei '+s.stage)
   cuts.push([frames.length,s.stage])
   if(checkpoint.stage!==checks.at(-1))checks.push(checkpoint.stage)
   else assert(['gepaeck','linse','kaltA','kaltB','bankrot','bremse','seefunk','satzkasten','ausgabe'].some(k=>s.actionAt?.[k]===s.t))
  }
  assert.notEqual(e.type,'save','Kampagne nicht überschreiben')
 }
 function advance(i={}){
  if(process.argv[3]==='--out')frames.push(i)
  drive.start(s);step(s,i,dt,emit);drive.end(s);tick++
  if(stil)art.takt()
  assert.ok(s.mode!=='dead',id+' gestorben bei '+s.t+' '+objective(s)[0])
  assert.ok(tick<120*800)
 }
 function fight(dest){
  // Bei laufender Presse auch hinter die Walze schauen. Drehtempo,
  // Sichtfeld und Reaktionszeit bleiben die des normalen Sichtprofils.
  if(restricted)return advance(drive.input(s,dest,!dest&&s.flags.druckLaeuft&&s.flags.druckAlarm))
  const p=s.p,a=eyes(p),g=current(s.w)
  let aim=null,enemy=null,score=40
  for(const e of s.enemies){
   if(!active(s,e))continue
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
  if(dest){
   const ang=face(p,dest)-p.yaw-(i.dx||0)
   i.z=Math.cos(ang);i.x=Math.sin(ang)
  }
  art.eingabe(i,dest,aim)
  advance(i)
 }
 function go(dest){
  const route=path(s,s.p,dest,30000)
  if(!route.length||dist(route.at(-1),dest)>2.3||Math.abs(route.at(-1).y-dest.y)>.6){
   throw Error('Kein Weg '+JSON.stringify([id,s.p,dest,route.slice(-2)]))
  }
  for(const q of route){
   let limit=leise?500:200
   while(dist(s.p,q)>.08){
    if(!--limit)throw Error('Festgefahren '+JSON.stringify([id,s.p,q,dest]))
    fight(q)
   }
  }
 }

 const via=(x,y,z)=>go({x,y,z})
 function use(key,approach=true){
  if(approach){
   const q=point(assignmentPoint(s,key))
   go({x:q.x,y:Math.round(q.y-1.2),z:q.z})
  }
  art.aufstehen(advance)
  while(s.pose)fight()
  const b=point(assignmentPoint(s,key))
  if(restricted)drive.ausrichten(s,advance,()=>point(assignmentPoint(s,key)))
  else advance({dx:angle(face(s.p,b)-s.p.yaw),dy:Math.atan2(b.y-eyes(s.p).y,dist(s.p,b))-s.p.pitch})
  assert.equal(focus(s)?.key,key,JSON.stringify([s.p,b,focus(s)]))
  advance({use:true})
  if(key==='hotelLift'){
   assert.equal(s.transit.kind,'lift')
   let y=0
   while(s.transit){advance();assert.ok(s.p.y>=y&&s.p.y<=5);y=s.p.y}
   assert.ok(Math.cos(s.p.yaw)<-.98)
  }
  assert.ok(s.flags[key],key)
 }
 const neben=stil==='nebenweg'
 function extra(key,x,y,z){
  via(x,y,z)
  const q={x,y,z}
  for(let n=0;n<240&&dist(s.p,q)>.1;n++)fight(q)
  assert.equal(angebot(s),key)
  use(key,false)
  console.log('Nebenauftrag',key,s.t.toFixed(1))
 }
 switch(id){
  case 'bahnhof':{
   use('billet')
   if(reverse){
    via(16,0,59)
    via(11,0,50)
    // Bei einem laufenden Gepäckwagen muss die Benutzung am Wagen möglich sein.
    for(let n=0;n<26&&!s.flags.gepaeck;n++){
     const [x,,z]=assignmentPoint(s,'gepaeck')
     if(dist(s.p,{x,z})<2.3)break
     via(11,0,Math.max(6,z-2))
    }
   }else{
    if(anbau){
     via(50,0,68);via(60,0,66);via(60,0,55);via(60,0,36);via(60,0,19)
     via(64,0,4);via(64,5,19);via(60,5,27);via(48,5,27)
    }
    via(36,5,28);via(36,0,10)
    while(assignmentPoint(s,'gepaeck')[2]>6&&s.t<65)fight()
    via(11,0,6)
   }
   assert.equal(assignmentPoint(s,'gepaeck')[2]>6,reverse)
   use('gepaeck',false)
   assert.equal(s.mode,'play')
   use('fach')
   via(18,0,10);via(18,5,24)
   use('perron')
   break
  }
  case 'hotel':
   use('buch')
   if(reverse){via(38,0,17);via(44,0,17);via(44,0,29);via(32,0,30)}
   else{
    if(anbau){via(19,0,19);via(20,0,36);via(20,0,41);via(31,0,58);via(41,0,42);via(42,0,29)}
    via(19,0,29)
   }
   use('hotelLift')
   via(21,5,35);via(20,5,38)
   use('linse',false)
   if(reverse||!process.argv.includes('--glas'))via(21,5,30)
   if(reverse){via(10,5,30);via(10,5,41);via(6,5,41);via(6,7.5,34);via(6,10,27)}
   else if(process.argv.includes('--glas')){
    via(21,5,35);via(20,5,38)
    const pane={x:20,y:6.55,z:39.7}
    for(let n=0;n<550&&!s.damage.balkon2;n++){
     const g=current(s.w)
     advance({dx:angle(face(s.p,pane)-s.p.yaw),dy:-s.p.pitch,aim:true,reload:!g.mag,fire:true,pressed:n%20===0})
    }
    assert(s.damage.balkon2&&!s.flags.laraWeg)
    via(20,5,41);via(6,5,41);via(6,7.5,34);via(6,10,27)
   }else if(anbau){
    via(42,5,30);via(42,5,18);via(17,5,21);via(17,5,25);via(19,5,30)
    via(10,5,28);via(10,0,16);via(10,5,28);via(21,5,35);via(21,5,37)
    drive.ausrichten(s,advance,()=>({x:18.17,y:5.97,z:37.31}));blicke.push(tick)
    via(21,5,41)
    via(6,5,41);via(6,7.5,34);via(6,10,27)
   }else {via(42,5,30);via(42,5,41);via(39,5,41);via(39,7.5,36);via(39,10,27)}
   if(neben){
    if(s.energy===200)advance({slowPress:true})
    via(36,10,20);via(40,10,13)
    const vorher=s.energy
    extra('espresso',45.94,10,13)
    assert(s.energy>vorher)
   }
   use('antenne');break
  case 'server':
   via(16,0,51);use('strom',false)
   via(24,0,reverse?12:57)
   use(reverse?'kaltA':'kaltB')
   via(42,0,reverse?12:57)
   use('bankrot')
   assert(s.flags.bankrot&&s.mode==='play'&&s.flags.notnetz)
   assert.equal(available(s,'bankrot'),false)
   assert(resumeMission(id,difficulty).flags.bankrot)
   if(reverse){
    via(52,0,36);via(52,0,29)
    assert.equal(s.klappe,1)
   }else if(process.argv.includes('--sprint')){
    const out={x:58.3,y:0,z:36.8}
    for(let n=0;n<520&&s.p.z>29.3;n++){
     if(s.p.z<38.3)out.z=28
     const yaw=angle(face(s.p,out)-s.p.yaw)
     advance({dx:yaw,dy:-s.p.pitch,z:1,sprint:true})
    }
    assert(s.p.z<30&&(s.klappe??0)<1,'Schnellspur vor dem Schliessen genommen '+JSON.stringify([s.p.x,s.p.z,s.klappe]))
   }else if(anbau){
    via(62,0,55);via(67,0,55);via(72,0,58);via(72,5,42);via(72,5,20);via(72,5,14);via(67,5,7)
    assert.equal(s.klappe,1)
   }else via(62,0,34)
   if(anbau&&!reverse)via(59,5,7)
   else{via(57.5,0,27);via(57.5,5,10)}
   // Das sichtbare Tor des Lastenlifts beendet die Fahrt beim Betreten.
   for(let n=0;n<1200&&s.mode==='play';n++)fight({x:57.5,y:5,z:4})
   break
  case 'zug':{
   const x=reverse?4:1
   via(2,0,196);use('post',false)
   via(x,0,193);via(x,0,190);use('luke');via(2,0,177)
   assert(s.flags.wagenAb&&s.wagenWeg>0,'Postwagen hat sich nach dem Umstieg gelöst')
   if(reverse){
    via(3,0,175);via(3,3.2,165);via(2,3.2,100);via(2,3.2,66);via(3,3.2,33);via(3,0,23)
   }else{
    for(const [a,b] of [[1,165],[2,150],[2,128],[3,115],[4,108],[2,94],[1,82],[1,67],[3,54],[2,40],[1,27]])via(a,0,b)
   }
   use('bremse');via(3,0,20);via(4,0,10)
   use('brief');break
  }
  case 'sturm':
   use('stromkai')
   if(neben){
    via(26.8,0,48.5);extra('kaiRelais',34.6,0,48.65);via(26.8,0,48.5)
   }
   use('ketteA')
   via(30.5,5,12);via(44,5,12)
   via(44,5,25);via(47,5,25);via(47,5,27);via(50,5,27);via(50,5,34);via(50,5,36)
   if(!reverse)via(59,5,36)
   else if(anbau){via(65,5,37);via(65,7.69,46);via(65,10,55)}
   else{via(44,5,40);via(44,7.69,48);via(44,10,55)}
   use(reverse?'seefunk':'praege')
   if(neben){
    via(52,10,61.3)
    if(s.p.armor<30){
     const vorher=s.p.armor
     extra('bordweste',49.8,10,61.62)
     assert(s.p.armor>vorher)
    }
    via(54,10,58.35)
   }
   if(reverse){via(54,10,55);via(65,10,54);via(65,5,38);via(64,5,36)}
   use('original');break
  case 'villa':
   use('loge')
   if(anbau){
    via(22,0,70);via(12,0,74);via(12,3.5,60);via(4,3.5,54);via(4,0,42)
    if(!reverse){via(16,0,38);via(16,0,28);via(12,0,20);via(11,0,10)}
   }
   if(neben)extra('korrektur',25.14,0,14.27)
   if(!s.flags.presseWeg){
    use('buchwand')
    for(let n=0;n<74;n++)fight()
   }else via(47,0,46)
   use('satzkasten')
   via(51,0,26);via(46,0,35)
   use('ausgabe')
   assert(s.flags.druckLaeuft&&s.mode==='play'&&!available(s,'probe'))
   assert(resumeMission(id,difficulty).flags.druckLaeuft)
   if(reverse){
    via(42,0,38)
    while(!s.flags.probeBereit)fight()
    use('probe',false)
   }else{
    // Auf dem längeren Weg bei Alarm die Deckung der Maschine nutzen.
    if(anbau&&s.flags.druckAlarm)via(35,0,32)
    while(s.mode==='play')fight()
    const zusatz=!s.flags.druckAlarm?0:difficulty==='easy'?1.5:difficulty==='hard'?4.5:3
    assert(s.finalAt-s.druckStart>=8.4+zusatz,'Vollständigen Druck abwarten')
    assert(!s.flags.probe,'Kein vorzeitiger Abzug auf dem direkten Weg')
   }
   break
 }
 assert(checks.length>=2)
 assert(checks.every((k,i)=>!i||checks[i-1]<k),'Checkpoints nicht monoton')
 trace(m.name,checks)
 assert.equal(s.mode,'finale')
 if(process.argv[3]==='--out')writeFileSync(process.argv[4],JSON.stringify({frames,cuts,difficulty,unsteady,blicke}))
 if(reverse)advance({cancel:true})
 else for(let k=0;k<722;k++)advance()
 assert.equal(s.mode,'report');assert.ok(s.stats.hits>0,'Die Fahrt muss echte Gefechte enthalten')
 if(friedlich){assert.equal(s.stats.kills,0);assert(s.stats.ko>0);assert.equal(s.energy,200);assert(!s.focusUsed)}
 art.bericht()
 measure(s,id+(reverse?' Alternative':' direkt'))
 console.log(m.name,reverse?'Alternative':'direkt',difficulty,restricted?'Sichtprofil':unsteady?'ungenau':'präzise',s.elapsed.toFixed(2)+' s Spielzeit',s.stats.kills+' Gegner',drive.report(s),s.p.hp+' HP',s.stats.shots+' Schüsse',(s.stats.detections||0)+' Entdeckungen',s.stats.alarms+' Alarme')
}
const campaign=newGame()
campaign.p.hp=67
save(campaign)
for(const id of folge)if(!process.argv[2]||process.argv[2].startsWith('--')||process.argv[2]===id){
 if(stil){run(id,stil==='nebenweg');continue}
 run(id,process.argv[3]==='--out'&&process.argv.includes('--alternative'))
 if(process.argv[3]!=='--out')run(id,true)
}
assert.equal(load().p.hp,67)
