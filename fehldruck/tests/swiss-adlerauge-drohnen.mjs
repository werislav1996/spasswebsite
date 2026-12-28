// Isolierte Aufstellungen für die Geräte- und Treffergrenzen. Für den
// durchgehenden Weg mit Kampfeingaben siehe swiss-weg.mjs.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {predatorRest,drohnenBlick,pruefeDrohnen,amPult,drohnenZiel,drohnenSchritt,schwenken} from '../swiss-adlerauge-drohnen.js'
import {adlerBediener} from '../swiss-adlerauge-karte.js'
import {talKoerper,talTreffer,fahrzeuge} from '../swiss-adlerauge-fahrzeuge.js'
import {talSchritt} from '../swiss-adlerauge-tal.js'
import {kurse,ort} from '../swiss-adlerauge-talplan.js'
import {dist,face,angle,vec,add,len} from '../space.js'
import {benutzt} from '../eingabeart.js'
import {focusLeft} from '../fokus.js'
import {makeGun} from '../weapons.js'

const dt=1/120,feuer={pressed:true,fire:true},nichts=()=>{}
const d=s=>s.sw.adlerauge.drohnen
const kfz=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss13/'+id)
function aufstellen(waechter=false){
 const s=newGame(false,'swiss13')
 Object.assign(s.p,adlerBediener,{yaw:0,pitch:-.08})
 s.sw.phase=s.sw.reached=s.stage=s.checkpoint=3
 if(!waechter)for(const e of s.enemies.slice(0,10))e.escaped=true
 assert.equal(focus(s).key,'drohne')
 return s
}
function amOrt(s,id,p=ort(kurse[id].at(-1))){
 const v=kfz(s,id)
 Object.assign(v,p,{zustand:'Posten',stand:s.t})
 return v
}
function peilen(s,t){
 const b=drohnenBlick(s),ziel=typeof t==='string'?talKoerper(s).find(v=>v.id===t||v.id==='swiss13/'+t):t
 return {dx:angle(face(b,ziel)-b.yaw)/.79,dy:(Math.atan2(ziel.y-b.y,dist(b,ziel))-b.pitch)/.79}
}
function bereit(s,ziel){
 for(let i=0;i<50;i++)step(s,peilen(s,ziel),dt)
 const a=d(s).aktiv
 assert.equal(a.ziel,'swiss13/'+ziel,JSON.stringify(a))
 assert.equal(predatorRest(s),0)
}
{
 const s=aufstellen(true)
 step(s,{use:true},dt)
 assert(!amPult(s),'Besetzte Nische')
 s.p.yaw=Math.PI
 assert.notEqual(focus(s)?.key,'drohne')
}
{
 const s=aufstellen()
 amOrt(s,'apcWest')
 const slot=s.w.slots.findIndex(g=>g?.id==='m82')
 assert(slot>=0)
 s.w.slot=slot
 const gewehr=s.w.slots[slot]
 gewehr.zoom=s.w.optic=1
 const vorher=structuredClone(gewehr)
 step(s,{use:true},dt)
 const b=drohnenBlick(s)
 assert.equal(drohnenZiel(s).id,'swiss13/apcWest')
 s.clouds.push({x:b.x,y:b.y-.6,z:b.z})
 assert.match(drohnenZiel(s).grund,/Rauch/)
 s.clouds.pop()
 // Auch neben dem Ziel startet der Flug sofort im Zoom.
 bereit(s,'apcWest')
 step(s,{aim:true,dx:.85,...feuer},dt)
 assert(d(s).angriff)
 assert.equal(predatorRest(s),10)
 step(s,{use:true,aim:true},dt)
 assert.equal(s.w.slot,slot)
 assert.deepEqual(s.w.slots[slot],vorher)
}
{
 const s=aufstellen()
 s.w.slots[s.w.slot]=makeGun('sg550')
 const gun=s.w.slots[s.w.slot]
 gun.support='werfer'
 gun.under={rounds:['gas'],selected:'gas',active:true,spent:false,ready:0,pump:null}
 const inventar=structuredClone(s.w.slots),slot=s.w.slot,n=s.w.grenades
 step(s,{slowPress:true},dt)
 const zeit=focusLeft(s)
 assert(zeit>0)
 step(s,{use:true},dt)
 for(let i=0;i<4;i++)step(s,{},dt)
 assert(amPult(s));assert(!pruefeDrohnen(s))
 const {x,y,z,yaw,pitch}=s.p
 for(let i=0;i<160;i++)step(s,{...feuer,aim:true,dx:.004,dy:.002,under:true,x:1,z:1,melee:true,
  slowPress:true,slot:2,grenade:true,reload:true,inspect:true,jump:true},dt)
 assert(drohnenBlick(s).fov<20)
 assert.deepEqual([s.p.x,s.p.y,s.p.z,s.p.yaw,s.p.pitch],[x,y,z,yaw,pitch])
 assert(focusLeft(s)<zeit-1.25)
 assert(s.sw.adlerauge.zug.zeit>0)
 benutzt('pad')
 for(let i=0;i<4;i++)step(s,{},dt)
 benutzt('tastatur')
 assert(!amPult(s));assert.equal(s.w.slot,slot)
 assert.deepEqual(s.w.slots,inventar);assert.equal(s.w.grenades,n);assert.equal(s.stats.shots,0)
}
{
 const s=aufstellen()
 for(const id of ['apcWest','apcOst','heliAngriff','R1'])amOrt(s,id)
 amOrt(s,'R2',{x:48,y:23,z:-114})
 step(s,{use:true},dt)
 const west=drohnenBlick(s)
 for(const [t,grund] of [['wagen1','Zug'],['R1','Transporter'],[{x:6.5,y:10,z:-106.5},'Einschlagpunkt']]){
  step(s,peilen(s,t),dt)
  assert.match(drohnenZiel(s).grund,new RegExp(grund))
  assert.equal(predatorRest(s),0)
 }
 step(s,peilen(s,{x:-6,y:11.25,z:-91}),dt)
 assert.equal(drohnenZiel(s).art,'person')
 assert.equal(drohnenZiel(s).id,15)
 bereit(s,'apcWest')
 step(s,{...feuer,alt:true},dt)
 assert.notEqual(drohnenBlick(s).id,west.id)
 for(let i=0;i<56;i++)step(s,{...peilen(s,'apcOst'),...feuer},dt)
 assert.equal(d(s).angriff,null,'Halten nach Wechsel')
 step(s,{use:true},dt)
 assert(!amPult(s));assert(pruefeDrohnen(s))
 const namen=['apcWest','R2','apcOst','heliAngriff']
 for(const [i,id] of namen.entries()){
  step(s,{use:true},dt)
  if(d(s).wahl!==+(i>=2))step(s,{alt:true},dt)
  s.t+=predatorRest(s)
  bereit(s,id)
  step(s,feuer,dt)
  assert.equal(predatorRest(s),10)
  assert(d(s).angriff)
  let einschlaege=0
  for(let j=0;j<760&&d(s).angriff;j++)step(s,{fire:true},dt,e=>{if(e.type==='boom'&&e.ball>1)einschlaege++})
  assert.equal(einschlaege,1,id)
  assert.equal(s.stats.shots,0,'Gehaltenes Feuer darf keinen Gewehrschuss auslösen')
  assert.equal(kfz(s,id).hp,0)
  assert(!amPult(s));assert(pruefeDrohnen(s))
  if(!i){
   step(s,{use:true},dt)
   step(s,peilen(s,id),dt)
   assert.match(drohnenZiel(s).grund,/ausser Gefecht/)
   step(s,{use:true},dt)
  }
 }
 step(s,{use:true},dt)
 assert(predatorRest(s)>0)
 step(s,{alt:true},dt);assert(predatorRest(s)>0)
 step(s,{use:true},dt)
}
for(const hindernis of ['Ausfall','Zug']){
 const s=aufstellen(),v=amOrt(s,'apcWest')
 step(s,{use:true},dt);bereit(s,'apcWest');step(s,feuer,dt)
 if(hindernis==='Ausfall')for(let i=0;i<3;i++)talTreffer(s,v,1,nichts,'m82')
 else Object.assign(v,{x:-48,y:8,z:-76})
 let explosionen=0
 for(let i=0;i<760;i++){
  s.t+=dt;drohnenSchritt(s,{},dt,e=>{if(e.type==='boom')explosionen++})
 }
 assert.equal(explosionen,hindernis==='Zug'?1:0)
 assert(d(s).bereitAb>0);assert.equal(d(s).angriff,null)
}
// Identische Freigabe für beide Richtungen, danach nur reale Blickimpulse.
// Die getrennten Schutzproben stellen ein neues Hindernis in die Flugbahn.
function start(){
 const s=aufstellen(),v=amOrt(s,'apcWest')
 step(s,{use:true},dt);bereit(s,'apcWest');step(s,feuer,dt)
 const q=d(s).angriff
 assert(q&&!pruefeDrohnen(s))
 assert(d(s).bereitAb>0)
 return {s,q,v}
}
function rueckkehr(s){
 assert.equal(drohnenBlick(s),null)
 assert.equal(d(s).angriff,null)
 assert(d(s).bereitAb>0)
 assert.equal(s.stats.shots,0)
 assert(pruefeDrohnen(s))
}
const spuren=[]
for(const seite of [-1,1,0]){
 const {s,q,v}=start(),b=drohnenBlick(s)
 const startpunkt={...q.ort}
 for(let i=0;i<120;i++){
  const alt={...q.ort},yaw=q.yaw
  step(s,{dx:i<40?.009*seite:0,aim:i>90,fire:true,pressed:true,alt:true},dt)
  const optik=drohnenBlick(s)
  assert.deepEqual([optik.x,optik.y,optik.z],[q.ort.x,q.ort.y,q.ort.z])
  assert(len(add(alt,vec(optik.yaw,optik.pitch),dt*q.tempo),q.ort)<1e-8)
  assert(Math.abs(angle(q.yaw-yaw))<=1.32*dt+1e-10)
 }
 assert(drohnenBlick(s).fov<20&&q.ort.y<b.y)
 assert.equal(d(s).wahl,0)
 spuren.push({startpunkt,nachEins:{...q.ort}})
 let wirkung=0
 const ausgabe=e=>{if(e.type==='boom'&&e.ball>1)wirkung++}
 for(let i=0;i<680&&amPult(s);i++)step(s,{fire:true},dt,ausgabe)
 assert.equal(q.ergebnis,seite?'Einschlag':'Treffer')
 assert.equal(wirkung,1)
 assert.equal(v.hp===0,!seite)
 if(!seite)assert(Math.abs(q.ende-q.ab-3.5)<dt*1.01)
 assert(Math.abs(s.t-q.ende-.62)<dt*1.01)
 rueckkehr(s)
 console.log('Flug',seite,q.ergebnis,(q.ende-q.ab).toFixed(3),q.ort)
}
assert.deepEqual(spuren[0].startpunkt,spuren[1].startpunkt)
assert(spuren[1].nachEins.x-spuren[0].nachEins.x>4)
for(const ursache of ['Rückkehr','Kontrollverlust','Pause','Schaden','Gerät','Phase']){
 const {s,v}=start(),i={}
 if(ursache==='Rückkehr')i.use=true
 if(ursache==='Kontrollverlust')i.cancel=true
 if(ursache==='Pause')s.mode='paused'
 if(ursache==='Schaden')s.p.hurt=s.t
 if(ursache==='Gerät')benutzt('pad')
 if(ursache==='Phase')s.stage=6
 step(s,i,dt);benutzt('tastatur')
 rueckkehr(s)
 s.t+=8;drohnenSchritt(s,{},8,nichts)
 assert(v.hp>0,ursache)
}
for(const art of ['Sicht verloren','Person · gesperrt','Anderes Fahrzeug · gesperrt','Zug · gesperrt','Ziel ausgefallen','Verfehlt']){
 const {s,q,v}=start(),u=vec(q.yaw,q.pitch),p=add(q.ort,u,8)
 if(art==='Sicht verloren')s.clouds.push({...p,y:p.y-.6})
 if(art.startsWith('Person'))Object.assign(s.enemies[15],{...p,y:p.y-1.25})
 if(art.startsWith('Anderes'))amOrt(s,'R1',{...p,y:p.y-1.45})
 if(art.startsWith('Zug')){
  const ziel={x:-48,y:9.5,z:-76}
  schwenken(s,peilen(s,ziel))
 }
 if(art==='Ziel ausgefallen')v.escaped=true
 if(art==='Verfehlt')v.x+=9
 let effekte=0
 for(let i=0;i<800&&amPult(s);i++){
  s.t+=dt;drohnenSchritt(s,{},dt,e=>{if(e.type==='boom')effekte++})
 }
 const erwartet={'Person · gesperrt':'Treffer','Anderes Fahrzeug · gesperrt':'Transporter · geschützt','Ziel ausgefallen':'Einschlag','Verfehlt':'Einschlag'}[art]??art
 assert.equal(q.ergebnis,erwartet,art)
 assert.equal(effekte,['Treffer','Einschlag'].includes(erwartet)?1:0)
 assert(v.hp>0)
 rueckkehr(s)
}
// H1 vor, während und nach der Ausstiegsfolge. Der Pilot bleibt in allen Fällen Pilot.
for(const anLand of [0,1,3]){
 const s=aufstellen(),v=amOrt(s,'R2')
 v.zustand='öffnen'
 const unten=()=>v.sitze.filter(i=>!s.enemies[i].board)
 for(let j=0;j<1200&&(unten().length<anLand||anLand===1&&!v.ausstieg);j++){
  s.t+=dt;talSchritt(s,dt,nichts)
 }
 assert.equal(unten().length,anLand)
 if(anLand===1)assert(v.ausstieg)
 for(let i=0;i<2;i++)talTreffer(s,v,1,nichts,'m82')
 for(let j=0;j<210;j++){s.t+=dt;fahrzeuge(s,dt,nichts)}
 assert.equal(unten().length,anLand)
 assert.equal(s.enemies[28].board,v.id)
 assert.equal(!!s.enemies[31].board,anLand!==3)
 assert.equal(new Set(s.enemies.map(e=>e.id)).size,36)
}
console.log('Adlerauge · beide Kameras, vier Ziele, Sperren, Abbruch, Eingaben, H1 und Fokus geprüft')
