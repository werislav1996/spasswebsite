// Getrennt von der Wegsuche und von der Wahrnehmung der Wachen.
import {projektion} from '../blick.js'
import {angle,face,clear,eyes,dist,smokeFree,clamp} from '../space.js'
import {active} from '../combat.js'
import {current} from '../weapons.js'

const inspect=process.env.POSTENPROBE?(await import('./anwesenheit.mjs')).beobachter:null
const dt=1/120
export const restricted=process.argv.includes('--sicht')||process.env.SICHT==='1'
const ratio=Number(process.env.SEITE)||16/9
export function blickfahrt(id,reverse){
 let last,react=0,turn=0,until=-1,stage,battle=-1,old
 const posten=inspect?.(id,reverse?'zweiter':'direkt')
 const rows=new Map()
 function row(s){
  if(!rows.has(s.stage))rows.set(s.stage,{arrival:s.uiTime||0,combat:0,idle:0,route:reverse?'zweiter Weg':'direkt',alarms:0,focus:0,damage:0,armor:0,hp:0,hits:0,warning:0,hostile:0,restarts:0})
  return rows.get(s.stage)
 }
 function start(s){
  posten?.start(s)
  stage=row(s);old=[s.p.hp,s.p.armor,s.stats.alarms,s.retries||0,s.p.x,s.p.z,s.mode]
 }
 function event(s,e){
  if(e.type==='hostile'){
   if(e.warning)stage.warning++
   else stage.hostile++
   battle=s.t+1.25
   // Nur der hörbare Sektor, ohne Distanz, Höhe oder nachgeführten Ort.
   if(e.pos&&dist(s.p,e.pos)<28&&s.t>=until){
    turn=Math.round(face(s.p,e.pos)*4/Math.PI)*Math.PI/4;until=s.t+.62
   }
  }
  if(e.type==='shot')battle=s.t+1.25
  if(e.type==='focusStart')stage.focus++
  if(e.type==='sound'&&e.name==='hurt')stage.hits++
 }
 function end(s){
  posten?.end(s)
  if(old[6]!=='play')return
  if(s.t<battle)stage.combat+=dt
  if(Math.hypot(s.p.x-old[4],s.p.z-old[5])<.0001)stage.idle+=dt
  const hp=Math.max(0,old[0]-s.p.hp),vest=Math.max(0,old[1]-s.p.armor)
  stage.damage+=hp+vest;stage.hp+=hp;stage.armor+=vest
  stage.alarms+=Math.max(0,s.stats.alarms-old[2]);stage.restarts+=Math.max(0,(s.retries||0)-old[3])
 }
 function input(s,dest,suchen=false){
  const p=s.p,a=eyes(p),g=current(s.w),visible=projektion(s,ratio)
  let target=null,key=null,best=36
  for(const e of s.enemies){
   if(!active(s,e))continue
   const brust=e.id%3===1,b={x:e.x,y:e.y+(brust?1.14:1.63)-(e.duck||0),z:e.z}
   // Hinter dem Bankschalter bleibt oft nur der Kopf sichtbar. Erst einen
   // wirklich einsehbaren Punkt übernehmen, auch bei der zweiten Höhe.
   if(!visible(b)||!clear(s,a,b)){
    b.y=e.y+(brust?1.63:1.14)-(e.duck||0)
    if(!visible(b)||!clear(s,a,b))continue
   }
   if(!smokeFree(s,a,b))continue
   if(e.shield&&Math.abs(angle(face(e,p)-e.yaw))<1.23){
    const side=e.shield[0]?-.46:.46
    b.x+=Math.cos(e.yaw)*side+Math.sin(e.yaw)*.613;b.z+=Math.sin(e.yaw)*side-Math.cos(e.yaw)*.613
    b.y=e.y+1.275
    if(!visible(b)||!clear(s,a,b))continue
   }
   const priority=dist(a,b)-(last===e.id?6:0)
   if(priority<best){target=b;key=e.id;best=priority}
  }
  if(last!==key){last=key;react=s.t+.295}
  const i={aim:reverse||!!target}
  const bearing=target?face(a,target):s.t<until?turn:dest?face(p,dest):p.yaw+(suchen?.011:0)
  const dx=angle(bearing-p.yaw),dy=(target?Math.atan2(target.y-a.y,dist(a,target)):0)-p.pitch
  i.dx=clamp(dx,-.035,.035);i.dy=clamp(dy,-.026,.026)
  if(target&&s.t>=react&&Math.abs(dx)<.029&&Math.abs(dy)<.026&&s.w.aim>.76&&s.t>=g.fireAt)i.pressed=i.fire=true
  if(!s.w.reload&&g.mag<(target?1:5)&&g.reserve)i.reload=true
  if(!g.mag&&!g.reserve)i.slot=0
  if(dest){const dir=face(p,dest)-p.yaw-i.dx;i.z=Math.cos(dir);i.x=Math.sin(dir)}
  return i
 }
 function ausrichten(s,advance,point){
  // Auch der letzte Blick zum Knopf bleibt im Sichtprofil drehbegrenzt.
  // Ein Wagen kann in dieser Zeit weiterfahren.
  for(let k=0;k<160;k++){
   const b=point(),p=s.p,dx=angle(face(p,b)-p.yaw)
   const dy=clamp(Math.atan2(b.y-eyes(p).y,dist(p,b)),-1.47,1.47)-p.pitch
   advance({dx:clamp(dx,-.035,.035),dy:clamp(dy,-.026,.026)})
   if(Math.abs(dx)<=.035&&Math.abs(dy)<=.026)return
  }
  throw Error('Bedienstelle ausser Reichweite der Drehung '+id)
 }
 function report(s){
  posten?.fertig()
  const entries=Object.fromEntries(rows)
  if(process.env.BERICHT||restricted)console.log('ABSCHNITTE '+JSON.stringify({id,reverse,restricted,ratio,zeit:s.elapsed??s.uiTime,kills:s.stats.kills,entries},(_,v)=>typeof v==='number'?+v.toFixed(3):v))
  const sum=k=>[...rows.values()].reduce((n,r)=>n+r[k],0)
  return ['warning','hostile','hits','armor','hp'].map((k,n)=>sum(k)+' '+['Warnschüsse','Gegenschüsse','Treffer','Rüstungsverlust','LP-Verlust'][n]).join(' · ')
 }
 return {start,event,end,input,ausrichten,report}
}
