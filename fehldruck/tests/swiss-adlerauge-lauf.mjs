// Nur Blick, Bewegung, Zielwahl und Tasten. Die Wegpunkte sind die gleichen,
// die auf der Draufsicht und im Kompass verwendet werden.
import assert from 'node:assert/strict'
import {eyes,face,angle,dist,len,clear} from '../space.js'
import {drohnenBlick} from '../swiss-adlerauge-drohnen.js'
import {talKoerper} from '../swiss-adlerauge-tal.js'
import {focus} from '../mission.js'
import {koerper} from '../impact-pose.js'
import {current,commitConfig} from '../weapons.js'
import {config} from '../ausruestung.js'
const log=(...a)=>{if(process.env.WEG)console.log(...a)}
export function sichern(s,modus,{lauf,nach,tick,N,option}){
 const a=s.sw.adlerauge,q=a.zug,d=a.drohnen
 const at=(x,z)=>({x,y:36,z}),p=s.p,mag=s.w.slots.find(g=>g.id==='m82')
 const frei=()=>{if(s.mode!=='play')throw Error('Abbruch '+s.mode)}
 const bis=(fn,ende=420)=>{
  const limit=s.t+ende
  while(!fn()){
   frei()
   if(s.t>limit)throw Error('Frist '+JSON.stringify([q.x,q.alarm,p.x,p.z]))
   tick({})
  }
 }
 const gehen=(...orte)=>{for(const ort of orte)lauf(typeof ort==='string'?N[ort]:ort,.17,false)}
 function zielen(ziel,schuss){
  const g=current(s.w)
  const i={...nach(ziel),aim:true}
  if(g!==mag)i.slot=2
  else if(!g.mag&&!s.w.reload){
   if(!g.reserve&&!g.stock[g.selected]){
    const sorte=Object.keys(g.stock).find(k=>g.stock[k])
    if(sorte)commitConfig(s.w,config(g),s.t,undefined,sorte)
   }
   i.reload=true
  }
  else if(schuss&&s.w.aim>.94&&!s.w.reload&&s.t>=s.w.ready&&s.t>=g.nextAt&&g.mag)i.fire=i.pressed=true
  tick(i)
 }
 function decken(ids,ende,zeit){
  const start=s.t
  let letzter=-10
  for(let j=0;!ende();j++){
   if(s.t>start+zeit)throw Error('Deckung '+ids+' '+JSON.stringify([q.x,q.alarm,p.x,p.z,mag.mag,mag.reserve]))
   const e=ids.map(i=>s.enemies[i]).find(e=>e.hp&&!e.board&&!e.disarmed&&
    (e.id<10||(e.id===14||e.kind==='sniper'?e.stellung:e.schaltet||e.talweg>2))&&clear(s,eyes(p),koerper(e,s.t).chest))
   if(!e){tick(!mag.mag&&mag.reserve?{reload:true}:{});continue}
   const schuesse=s.stats.shots
   zielen(koerper(e,s.t).chest,s.t-letzter>.88)
   if(s.stats.shots>schuesse){
    letzter=s.t
    log('M82',s.t.toFixed(1),e.id,e.hp,mag.mag,mag.reserve)
   }
  }
 }
 const ausgefallen=id=>{const e=s.enemies[id];return !e.hp||e.disarmed}
 const anPult=()=>gehen(at(2.5,6),'Pultzugang','Pult')
 const vorPult=()=>gehen('Pultzugang',at(2.5,6))
 function abfangen(id,nr){
  const v=s.sw.konvoi.find(v=>v.id==='swiss13/'+id)
  bis(()=>v.zustand!=='bereit'&&(v.kind==='apc'?(id==='apcWest'?v.x>-38:v.x<78):v.x<90))
  for(let j=0;j<480&&!d.aktiv;j++){
   tick({dx:-p.yaw,dy:-p.pitch,use:j%28===0})
  }
  assert(d.aktiv,'Pult '+[p.x,p.z,focus(s)?.text])
  if(d.wahl!==nr)tick({alt:true})
  const start=s.t
  while(d.aktiv){
   const b=drohnenBlick(s),ziel=talKoerper(s).find(t=>t.id===v.id)
   if(!ziel||s.t-start>35)throw Error('Kein Angriff '+JSON.stringify([id,d.aktiv,v.zustand,v.x,v.y,v.z]))
   const schuss=d.aktiv.ziel===v.id&&d.aktiv.frei===1
   tick({dx:angle(face(b,ziel)-b.yaw)/.79,dy:(Math.atan2(ziel.y-b.y,dist(b,ziel))-b.pitch)/.79,pressed:schuss,fire:schuss})
  }
  bis(()=>!d.angriff,3)
  log('Predator',id,s.t.toFixed(1),d.ladungen,v.zustand)
  assert(v.abbruch,id+' nicht abgewehrt')
 }
 gehen(at(-14,-1.45))
 if(modus===1)tick({slowPress:true,focusEnabled:true})
 // Bewusst später eingreifen. Die Verluste stammen aus dem laufenden
 // Angriff, ohne Änderung an Alarm, Technikerzuständen oder Zugfahrt.
 if(option?.verluste){
  decken([14],()=>ausgefallen(14),65)
  if(option.verluste>1)gehen('Quergang West')
  decken([6,7],()=>q.personen.filter(p=>p.status==='tot').length>=option.verluste,230)
  if(option.verluste>1){
   gehen(at(-14,-1.45))
   decken([10,11],()=>[10,11].every(ausgefallen)||q.phase>0,25)
  }
 }
 if(option?.retten)decken([14,12,13,25,26,10,11],()=>!q.tuer&&[10,11].every(ausgefallen)||q.phase>0,70)
 else decken([14,10,11],()=>[14,10,11].every(ausgefallen)||q.phase>0,70)
 gehen('Quergang West',at(-2.55,6),'Leitstandzugang','Funkplatz')
 if(option?.barrett)return option.barrett(s,{gehen,at,tick,bis,nach,decken,zielen,ausgefallen})
 // Nach den Westfenstern am echten M82-Fach auffüllen. Auch bei einem
 // Fehlschuss auf die Oststellung bleibt Munition für das Portal.
 const fach={x:-1,y:36.14,z:.85},vorrat=mag.reserve
 for(let j=0;j<200&&mag.reserve===vorrat;j++){
  const f=focus(s),da=f?.key==='vorrat'&&f.extra.endsWith('M82 Mitte')
  tick({...nach(fach),use:da,cycleFocus:!!f&&!da})
 }
 log('M82 Mitte',vorrat,mag.reserve)
 gehen('Beobachtung',at(0,-2.28))
 bis(()=>q.x>=-37)
 gehen('Beobachtung','Funkplatz','Leitstandzugang',at(-2.55,6))
 anPult()
 abfangen('apcWest',0)
 if(modus!==1)abfangen('R2',1)
 vorPult()
 gehen(at(-2.55,6),'Leitstandzugang','Funkplatz','Beobachtung',at(0,-2.28))
 decken([17,15,16],()=>q.phase>=2&&ausgefallen(17),80)
 gehen('Beobachtung','Funkplatz','Leitstandzugang',at(-2.55,6),at(2.5,6))
 bis(()=>q.x>=1)
 // Das östliche Signal hat zwei Bediener und einen möglichen Schützen.
 // In Deckung nachladen, bevor der längere Anflug beginnt.
 if(current(s.w)===mag&&mag.mag<5&&mag.reserve){
  tick({reload:true});bis(()=>!s.w.reload,8)
 }
 anPult()
 abfangen('apcOst',1)
 vorPult()
 gehen('Quergang Ost',at(14,-1.45))
 decken([31,32,33],()=>[32,33].every(ausgefallen)&&(!modus||ausgefallen(31)),80)
 gehen('Quergang Ost')
 anPult()
 abfangen('heliAngriff',0)
 vorPult()
 gehen('Quergang Ost',at(14,-1.45))
 decken([31,32,33,17],()=>q.gesichert,170)
 gehen('Quergang Ost')
 assert.equal(s.stage,6)
 assert.equal(d.ladungen[0]+d.ladungen[1],modus===1?1:0)
 assert.equal(s.enemies[31].ausstieg!=null,modus===1)
 if(modus===1)assert(s.focusUsed)
}
