// Echte Bau-, Eingabe-, Treffer-, Vorrats- und Speicherpfade. Für reproduzierbare
// Schussfolgen bleibt die KI ausserhalb der Wellenprobe am Nordtor stehen.
import assert from 'node:assert/strict'
import {bau,modell,still} from './werkhof-abwehr-hilfen.mjs'
import {bauen,bauplan,gueltigeBasis,preisService} from '../werkhof-basis82.js'
import {modellAusbau} from '../werkhof-sammel87.js'
import {bauFokus83,dachEnde,fern86,startEgo83,bauEingabe83} from '../werkhof-ego83.js'
import {werkhofStart,hofSchritt,hofEingabe,starten} from '../werkhof.js'
import {newGame,step} from '../mission.js'
import {versorgungSchritt} from '../werkhof-stellungen.js'
import {dachtypen,sockel,muendung,senkung} from '../werkhof-dach.js'
import {dachstand} from '../werkhof-dachfeuer.js'
import {abwehr84} from '../werkhof-abwehr84.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {face,dist} from '../space.js'

const nord=sockel[1],zeichnen=modell(true)
assert.equal(Object.keys(dachtypen).length,7)
{
 const s=werkhofStart(newGame(),31),h=s.hof
 s.mode='paused'
 assert(!bauen(s,'durchschlag',nord))
 assert(bauen(s,'tacker',nord))
 assert.equal(h.geld,250)
 assert(!bauen(s,'tacker',sockel[0]))
 assert.equal(h.geld,250)
 assert.equal(h.versorgung.bauten.length,1)
}
{
 const s=bau(3000),h=s.hof,v=h.versorgung
 assert(bauen(s,'mg',nord))
 const geld=h.geld
 assert.match(bauplan(s,'tacker',nord).sperre,/Blockiert/)
 for(const p of [nord,{...nord,y:0},{...nord,z:0},{x:90,y:0,z:20}])assert(!bauen(s,'tacker',p))
 assert.equal(h.geld,geld)
 assert.equal(v.bauten.length,1)
 assert(bauen(s,'versetzen',sockel[0],nord))
 for(const q of sockel.slice(1,5))assert(bauen(s,'tacker',q))
 for(const q of sockel.slice(5))assert(bauen(s,'aktenwolf',q))
 assert.equal(v.bauten.length,12)
 const vorher=h.geld
 assert(!bauen(s,'aktenwolf',sockel[5]))
 assert.equal(vorher,h.geld)
 assert(gueltigeBasis(v,h.maxHp))
 assert(!gueltigeBasis({bauten:[...v.bauten,{...v.bauten[1],...sockel[5]}]},h.maxHp))
 assert(!gueltigeBasis({bauten:[{...v.bauten[1],y:0}]},h.maxHp))
 assert(!gueltigeBasis({bauten:[{...v.bauten[1],prio86:'luft'}]},h.maxHp))
 assert(!bauen(s,'versetzen',sockel[5],nord))
 assert(bauen(s,'verkauf',sockel[6]))
 assert(bauen(s,'versetzen',sockel[6],nord))
 assert(bauen(s,'verkauf',sockel[6]))
 assert.equal(h.geld,vorher+475+375)
}
function probe(art,hz=60,platz=nord){
 const s=bau(3000),h=s.hof,dt=1/hz
 assert(bauen(s,art,platz))
 const b=h.versorgung.bauten[0],a=dachstand(h,b)
 s.mode='play'
 assert(starten(s))
 hofSchritt(s,dt,still)
 const e=s.enemies[0]
 Object.assign(e,{x:0,y:0,z:-4,hp:100000,vest:0})
 h.naechste=Infinity
 a.suche=0 // Die Suche nach dem frisch platzierten Testziel beginnt mit dem ersten Takt.
 function tick(n=1,i={}){
  for(let j=0;j<n;j++){
   s.t+=dt
   hofEingabe(s,i,dt,still)
   versorgungSchritt(s,dt,still)
   dachEnde(s,still)
  }
 }
 function hand(){
  assert(fern86(s,b))
  tick()
  const p=muendung(b)
  b.yaw=face(p,e);b.pitch=Math.atan2(e.y+1.06-p.y,dist(p,e))
 }
 function gruppe(){
  b.prio86='stark'
  for(let j=1;j<=6;j++)s.enemies.push({...e,hp:99000,x:j*1.4,id:'ziel'+j})
 }
 return {s,h,b,e,a,tick,hand,gruppe}
}
for(const platz of sockel){
 const ego=bau(3000)
 const z=platz.z+Math.cos(platz.yaw)*3
 Object.assign(ego.p,{x:platz.x-Math.sin(platz.yaw)*3,y:platz.y,z,yaw:platz.yaw,pitch:-.5})
 assert(startEgo83(ego,'tacker',platz.yaw))
 assert.equal(ego.hof.ego83.sperre,'',platz.name)
 bauEingabe83(ego,{pressed:true},1/60,still)
 assert.equal(ego.hof.versorgung.bauten[0].x,platz.x)
 assert.equal(ego.hof.versorgung.bauten[0].z,platz.z)
 const {s,h,b}=probe('tacker',60,platz)
 Object.assign(s.p,{x:b.x-Math.sin(platz.yaw)*1.35,y:b.y,z:b.z+Math.cos(platz.yaw)*1.35})
 assert.equal(bauFokus83(s)?.key,'mgStart',platz.name)
 step(s,{use:true},1/60,still)
 assert.equal(h.mg83,b)
 step(s,{},1/60,still)
 step(s,{dy:-3},1/60,still)
 assert.equal(b.pitch,senkung)
 step(s,{use:true},1/60,still)
 assert(!h.mg83)
}
for(const [art,m] of Object.entries(dachtypen)){
 const lager=bau(3000)
 assert(bauen(lager,art,nord))
 assert(bauen(lager,'foerderer',{...nord,x:-1}))
 const [turm,band]=lager.hof.versorgung.bauten
 turm.rest=0
 abwehr84(lager,band,still)
 assert(turm.rest>0&&turm.rest<=m.vorrat)
 for(const manuell of [false,true]){
  const {s,h,b,e,tick,hand,gruppe}=probe(art)
  if(art==='kurzschluss'||art==='kleister'||art==='feierabend')gruppe()
  if(manuell){
   hand()
   tick(10)
   assert.equal(b.rest,m.vorrat)
   tick(1,{pressed:true})
  }else{
   tick(10)
   assert.equal(b.rest,m.vorrat)
   for(let i=0;i<35&&b.rest===m.vorrat;i++)tick()
  }
  assert.equal(b.rest,m.vorrat-1,art)
  if(art==='kurzschluss'){assert.equal(h.lenkflug90.length,1);tick(12)}
  assert.equal(e.hofWaffe,'posten_'+art)
  assert(e.hp<100000&&b.treffer86>0,art)
  if(!manuell)assert(zeichnen(s).bild.length>0)
  const anzahl=s.enemies.filter(x=>x.hofWaffe).length
  if(m.splitter)assert(anzahl>1)
  else assert.equal(anzahl,1)
 }
}
console.log('Sieben Modelle in AUTO und HAND, zwölf Bedienplätze, Baugrenzen und Treffer OK')
for(const art of ['durchschlag','feierabend']){
 const {h,b,tick,e}=probe(art)
 e.auftrag=false // Aktive Saboteure haben Vorrang vor einem Panzer.
 const v=fahrzeug('tank',1)
 Object.assign(v,{x:0,y:0,z:-20})
 Object.assign(v.box,{x:0,y:1.5,z:-20,w:3,d:4,h:3,left:-1.5,right:1.5,low:0,high:3,front:-18,back:-22})
 h.wagen.push(v)
 tick(25)
 assert(v.hp<v.maxHP&&b.treffer86===1,art)
 assert.equal(e.hp,100000)
}
{
 const {s,h,e,b,tick,a}=probe('tacker')
 const fern={...e,id:'gefahr',x:-5,z:-9,auftrag:true}
 e.auftrag=false
 s.enemies.push(fern)
 tick()
 assert.equal(a.ziel,fern)
 fern.y=b.y
 tick(8)
 assert.equal(a.ziel,e)
 e.hang83={}
 tick(30)
 assert(!a.ziel)
 assert.equal(b.rest,120)
}
{
 const s=bau(40000),h=s.hof
 for(const q of sockel.slice(0,4))assert(bauen(s,'tacker',q))
 s.mode='play'
 assert(starten(s))
 hofSchritt(s,1/60,still)
 assert.equal(h.batterie87.length,4)
 const [b,c,d]=h.versorgung.bauten
 assert(fern86(s,b))
 Object.assign(s.enemies[0],{x:0,y:0,z:-4,hp:100000,vest:0})
 for(let i=0;i<55;i++)step(s,{},1/60,still)
 assert.equal(b.rest,120)
 assert(c.rest<120&&d.rest<120)
 assert.equal(h.mg83,b)
}
for(const hz of [30,60,120]){
 for(const manuell of [false,true]){
  const {b,tick,hand}=probe('rotation',hz)
  if(manuell)hand()
  let i=0
  for(;i<hz*6&&b.zeit<.9;i++)tick(1,{fire:true})
  assert.equal(b.rest,450-(manuell?60:36))
  const soll=(manuell?0:.16)+.06*(manuell?59:35)
  assert(Math.abs((i-1)/hz-soll)<1/hz+.00001,'Takt '+hz+' Hz bei '+i)
  tick(hz-1,{fire:true})
  assert.equal(b.rest,450-(manuell?60:36))
 }
}
{
 const {b,tick,e,hand}=probe('durchschlag')
 hand()
 tick(38,{fire:true})
 assert.equal(b.rest,58)
 assert(e.hp<=100000-620)
}
{
 const {s,h,b,e,tick,hand}=probe('tacker')
 s.clouds.push({...e,rauch:true,until:50})
 tick(45)
 assert.equal(b.rest,120)
 hand()
 tick(1,{fire:true})
 assert.equal(b.rest,119)
 tick(1,{use:true,fire:true})
 assert(!h.mg83&&h.sperre)
 tick(12,{fire:true})
 assert(h.sperre)
 tick()
 assert(!h.sperre)
 s.clouds=[]
 e.z=-90
 tick(60)
 assert.equal(b.rest,119)
 Object.assign(e,{x:0,z:7})
 tick(45)
 assert.equal(b.rest,119)
 Object.assign(e,{x:0,z:-4})
 tick(45)
 assert(b.rest<119)
}
{
 const {s,h,b,tick}=probe('tacker')
 const {yaw,pitch}=s.p
 assert(fern86(s,b))
 tick(20,{fire:true})
 assert.equal(b.rest,120)
 tick()
 tick(1,{fire:true,dx:.5,dy:-1})
 assert.equal(b.rest,119)
 const n=s.stats.shots
 step(s,{use:true,fire:true},1/60,still)
 assert.equal(s.p.yaw,yaw);assert.equal(s.p.pitch,pitch)
 for(let i=0;i<15;i++)step(s,{fire:true},1/60,still)
 assert.equal(s.stats.shots,n)
 assert(!h.mg83)
 assert(b.rest<=118)
}
for(const ende of ['leer','ausfall','störung','niederlage','salve','abstand']){
 const {s,h,b,tick,hand}=probe('feierabend')
 if(ende==='leer')b.rest=1
 hand()
 if(ende==='abstand'){
  Object.assign(s.enemies[0],{x:b.x,y:b.y,z:b.z+3})
  b.pitch=-.16;b.yaw=Math.PI
  tick(1,{fire:true})
  assert.equal(b.rest,119)
  assert(s.enemies[0].hp<100000)
  continue
 }
 tick(1,{fire:true})
 if(ende==='ausfall')h.netzDefekt84=true
 if(ende==='störung')b.ausBis83=100
 if(ende==='niederlage'){s.p.hp=0;hofSchritt(s,1/60,still)}
 if(ende==='salve')tick(1,{use:true})
 tick(20)
 assert(!h.mg83&&!h.fernblick86)
 // Bei normaler Rückgabe nimmt die Automatik das Feuer wieder auf.
 assert.equal(b.rest,ende==='leer'?0:ende==='salve'?118:119,ende)
}
for(const art of Object.keys(dachtypen)){
 const {s,h,b,e,tick,hand}=probe(art)
 hand()
 e.hp=1
 tick(1,{pressed:true})
 if(art==='kurzschluss')tick(12)
 assert.equal(b.abschuss86,1)
 h.lauf=h.plan.menge
 hofSchritt(s,1/60,still)
 assert.equal(h.phase,'pause')
 assert(!h.mg83&&!h.fernblick86)
 b.prio86='spezial'
 s.mode='paused'
 assert(modellAusbau(s,[art],false,still).ok)
 assert(modellAusbau(s,[art],false,still).ok)
 assert(modellAusbau(s,[art],true,still).ok)
 assert(!modellAusbau(s,[art],false,still).ok)
 assert.equal(sichern(s),'gespeichert',art)
 const neu=fortsetzen()
 assert(neu&&!neu.hof.mg83)
 const c=neu.hof.versorgung.bauten[0]
 for(const k of ['art','rest','treffer86','abschuss86','stufe86','prio86','pitch','yaw'])assert.equal(c[k],b[k],k)
 assert.deepEqual(neu.hof.statistik.waffen,h.statistik.waffen)
 assert(Object.hasOwn(h.statistik.waffen,'posten_'+art))
 const preis=preisService(c),geld=neu.hof.geld
 assert(preis>0)
 neu.mode='paused'
 assert(bauen(neu,'service',nord))
 assert.equal(neu.hof.geld,geld-preis)
 assert.equal(c.rest,b.rest+1)
}
console.log('30/60/120 Hz, Kühlung, Lenkflug, Deckung, Rauch, Sperre, Rückgabe, Salven und Speicherstände OK')
