// Einzelfälle. Die beiden vollständigen Fahrten sind in sondereinsaetze.mjs.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {perform,pending} from '../assignments.js'
import {restore} from '../save.js'
import {current} from '../weapons.js'
import {ENDE,KONTAKT,FREI,fracht} from '../kran.js'
import {beruehrt} from '../kran-szene.js'
import {boatPose} from '../extras.js'
import {stand,clear,path,dist} from '../space.js'

const dt=1/120
function pult(regeln=[]){
 const s=newGame(false,'port')
 Object.assign(s.flags,{zollschein:true,plombenNr:true,kranCode:true})
 Object.assign(s.p,{x:48,y:5,z:55,yaw:Math.PI,pitch:-.11})
 s.stage=s.checkpoint=3;s.t=s.uiTime=10;s.energy=75;s.rules=regeln
 assert.equal(focus(s)?.key,'crane')
 return s
}
function aufstellen(s,slot=2,x=48,z=72.1,y=0){
 const e=s.enemies[slot]
 Object.assign(e,{x,y,z,walk:0,route:[]})
 return e
}
function fahrt(s,skip=-1,d=dt){
 const events=[],emit=e=>events.push(e)
 step(s,{use:true},dt,emit)
 assert.equal(s.mode,'crane')
 const blick=structuredClone(s.p)
 for(let n=0;n<300&&s.mode==='crane';n++){
  if(n===7){
   s.mode='paused'
   const vor=structuredClone(s)
   step(s,{use:true},dt,emit)
   assert.deepEqual(s,vor);s.mode='crane'
  }
  step(s,{cancel:n===skip,use:n===2,pressed:true,fire:true,dx:.8,dy:.3},d,emit)
 }
 assert.equal(s.mode,'play')
 assert.deepEqual(s.p,blick)
 assert.equal(s.stage,4)
 assert.equal(events.filter(e=>e.type==='einschlag').length,1)
 assert.equal(events.filter(e=>e.type==='extraSave').length,1)
 assert.equal(events.filter(e=>e.type==='say'&&e.key==='portFest').length,1)
 assert.equal(events.filter(e=>e.type==='kill'&&e.id==='bundle').length,s.kranTreffer)
 assert(events.findIndex(e=>e.type==='extraSave')>events.findIndex(e=>e.type==='einschlag'))
 assert.equal(s.hoist,1)
 assert.equal(boatPose(s).z,86)
 assert.deepEqual(pending(s),['boat'])
 const vor=structuredClone(s)
 perform(s,'crane',emit)
 assert.deepEqual(s,vor)
 return events
}
{
 // Kein Start im Sprung. Für den Kontrollpunkt muss Martin am Pult stehen.
 const s=pult()
 s.p.ground=false;s.p.y+=.2;s.p.vy=-1
 assert.notEqual(focus(s)?.key,'crane')
 perform(s,'crane',()=>assert.fail('Kran im Sprung'))
 assert.equal(s.mode,'play')
 for(let n=0;n<60&&!s.p.ground;n++)step(s,{},dt,()=>{})
 assert.equal(focus(s)?.key,'crane')
 fahrt(s)
}
// Vom Pult an brauchen beide Hände die Steuerung. Die Zeit für den
// Lastabwurf darf keinen überfälligen Ladeschritt im Kontrollpunkt erzeugen.
for(const nachLock of [false,true])for(const regeln of [[],['friedlich']]){
 const s=pult(regeln),g=current(s.w)
 assert.equal(g.id,'rifle')
 g.mag=4;g.reserve=8
 step(s,{reload:true},dt)
 const r=s.w.reload
 assert(r)
 const ziel=r.marks.findIndex(m=>m[1]==='lock')
 while(r.at<(nachLock?ziel+1:1))step(s,{},dt)
 assert.equal(s.w.reload,r)
 const mag=nachLock?5:4
 assert.equal(g.mag,mag)
 assert.equal(g.reserve,nachLock?7:8)
 assert(restore(JSON.stringify(s),'port')?.w.reload)
 fahrt(s,nachLock?0:-1)
 assert(!s.w.reload)
 const v=restore(JSON.stringify(s),'port')
 assert.equal(v?.stage,4)
 assert.equal(current(v.w).mag,mag)
 assert.equal(current(v.w).reserve,10,'Nachschub am Kontrollpunkt')
 step(v,{},dt)
 assert.equal(current(v.w).mag,mag,'Keine verspätete Verriegelung')
 assert.equal(current(v.w).reserve,10)
}
{
 const a=pult()
 for(const i of [2,23])aufstellen(a,i,48,i===2?72.1:75.3)
 a.projectiles.push({item:'guardGrenade',shooter:1,x:48,y:5.1,z:54.4,vx:0,vy:0,vz:0,bounces:2,born:9})
 const b=structuredClone(a),c=structuredClone(a),r=structuredClone(a)
 const ev=fahrt(a)
 fahrt(b,0);fahrt(c,130);fahrt(r,-1,.1)
 for(const q of [b,c,r])assert.deepEqual(q,a)
 assert.equal(a.kranTreffer,2);assert.equal(a.stats.kills,2);assert.equal(a.stats.heads,0)
 assert.equal(a.energy,125)
 assert.equal(a.projectiles.length,0)
 assert(ev.some(e=>e.type==='boom'))
 for(const id of [2,23]){
  const e=a.enemies[id]
  assert(e.verschüttet&&!e.hp&&e.drop?.gun&&e.quetschZeit<KONTAKT)
 }
 assert(!stand(a,48,0,72.1)&&!stand(a,48,0,75.3))
 assert(!clear(a,{x:45,y:1.45,z:72.1},{x:52,y:1.45,z:72.1}))
 assert(clear(a,{x:66,y:1.45,z:72.1},{x:74,y:1.45,z:72.1}))
 const ziel={x:52,y:0,z:72},weg=path(a,{x:45,y:0,z:72},ziel,2400)
 assert(weg.length&&dist(weg.at(-1),ziel)<.4&&weg.every(q=>stand(a,q.x,q.y,q.z,.32)))
 const geladen=restore(JSON.stringify(a),'port')
 assert(geladen?.flags.crane&&geladen.kranTreffer===2)
 assert.deepEqual(geladen.stats,a.stats)
 assert.equal(geladen.energy,125)
 const alt=structuredClone(a)
 delete alt.kranTreffer
 for(const e of alt.enemies){delete e.verschüttet;delete e.quetschZeit}
 assert.deepEqual(pending(restore(JSON.stringify(alt),'port')),['boat'])
}
{
 const s=pult(),schild=aufstellen(s,10,48,73.7)
 assert(schild.shield)
 const tot=aufstellen(s,2)
 Object.assign(tot,{hp:0,state:'dead',dead:9})
 s.stats.kills=1
 fahrt(s)
 assert(!schild.shield&&!schild.hp&&schild.verschüttet)
 assert.equal(s.kranTreffer,1)
 assert.equal(tot.dead,9)
 assert.equal(s.energy,100);assert.equal(s.stats.kills,2)
}
{
 const s=pult(),lauf=aufstellen(s,2,47.9),oben=aufstellen(s,23,48,75.3,12)
 lauf.kaiRuf=true;lauf.kaiZiel={x:45,y:0,z:72.1}
 fahrt(s)
 assert(lauf.x<45.95&&lauf.hp>0&&oben.hp>0,JSON.stringify([lauf.x,lauf.hp,oben.y,oben.hp]))
 assert.equal(s.kranTreffer,0);assert.equal(s.energy,75)
}
for(const [x,treffer] of [[45.951,1],[45.949,0]]){
 const s=pult()
 aufstellen(s,2,x)
 fahrt(s,0)
 assert.equal(s.kranTreffer,treffer)
}
{
 const s=pult(['friedlich'])
 assert.equal(fracht(s,0).x,42)
 const e=aufstellen(s,2,48)
 assert(!stand(s,39.8,0,73.2))
 fahrt(s)
 assert(s.kranTreffer===0&&e.hp>0&&!e.ko&&!s.stats.ko&&!s.stats.kills)
 assert(stand(s,48,0,72.1)&&!stand(s,42,0,72.1))
}
{
 const s=pult(['geist'])
 const vormals=s.stats.detections
 aufstellen(s)
 fahrt(s)
 assert.equal(s.stats.detections,vormals)
}
{
 const s=pult(),e=aufstellen(s,2,12,81)
 const alt={...fracht(s,0),x:12,z:81},neu={...alt,y:0}
 assert(!beruehrt(s,e,e,alt,neu),'Dach über dem Zoll')
 // Das Prüfintervall enthält den ganzen Querschritt zwischen zwei
 // freien Endpunkten. Vor Kopfhöhe und erst nach Bodenkontakt bleibt er frei.
 const b={...fracht(s,0),y:1.82},c={...b,y:0}
 Object.assign(e,{x:51,y:0,z:b.z})
 assert(beruehrt(s,e,{x:45,y:0,z:b.z},b,c))
 assert(!beruehrt(s,e,{x:45,y:0,z:b.z},{...b,y:9},{...c,y:1.81}))
 assert(!beruehrt(s,e,{x:45,y:0,z:b.z},c,c))
 assert(Math.abs(KONTAKT-FREI-1.35457)<.001&&KONTAKT<ENDE)
 for(const hoist of [undefined,.15,.55,.976]){
  const alt={...pult(),hoist,unlocked:'crane'}
  const neu=restore(JSON.stringify(alt),'port')
  assert(neu&&neu.hoist==null&&!neu.unlocked&&fracht(neu,0).y===9)
  fahrt(neu,0)
 }
 const teil=pult()
 Object.assign(teil.p,{x:73,z:41})
 Object.assign(teil,{mode:'crane',hoist:.49})
 const bruecke=restore(JSON.stringify(teil),'port')
 assert(bruecke&&bruecke.mode==='play'&&!bruecke.flags.crane&&!bruecke.hoist)
 assert.deepEqual(bruecke.p,teil.p)
 const schnitt=pult()
 step(schnitt,{use:true},dt)
 assert(!restore(JSON.stringify(schnitt),'port'))
 const w=pult()
 Object.assign(w.p,{x:20,y:0,z:97})
 assert(restore(JSON.stringify(w),'port'))
}
console.log('Kran · Kontakt, Schild, Flucht, Dach, Fokus, Kontrollpunkt, Überspringen und Deckung geprüft.')
