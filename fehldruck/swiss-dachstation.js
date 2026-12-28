// Nur die beiden übernommenen Wagen in Kapitel 03 haben eine Innenbedienung.
// Blick, Sollwinkel am Anschlag und mechanische Rohrstellung sind getrennt.
import {angle,clamp,vec,add,eyes,wall,sound,len} from './space.js'
import {eingabeart} from './eingabeart.js'

export const dachDaten={
 car1:['lmg',.092,790,52,0],
 car2:['m82',.19,670,104,0]
}
export const dachWaffe=v=>v?.kind==='car'&&!!v.dach&&Object.hasOwn(dachDaten,v.id)
export const geleitWaffe=v=>v.kind==='car'&&['swiss03/verfolger','swiss03/R1','swiss03/vorhut','swiss03/dorf','swiss03/hof'].includes(v.id)
export function dachEinbau(v){
 if(v.kind!=='car'||!Object.hasOwn(dachDaten,v.id)||v.dach!==undefined)return
 v.dach={seite:0,hoehe:0,sperre:false,blockiert:false,bekannt:false}
 v.turret=v.yaw;v.pitch=0
}
export function dachHilfe(){
 return eingabeart==='touch'?'Links fahren · Feuer ziehen zum Zielen · Optik / Rückblick':
  eingabeart==='pad'?'Links fahren · Rechts zielen · RT Feuer · LT Optik · RB Rückblick':
  'WASD fahren · Maus zielen · Links feuern · Rechts Optik · B Rückblick'
}
export function dachAchse(v){
 const schwer=v.id==='car2',lauf=schwer?1.72:1.34
 const basis={x:v.x,y:v.y+(schwer?2.65:2.51),z:v.z}
 const richtung=vec(v.turret??v.yaw,v.pitch||0)
 const start=add(basis,richtung,lauf)
 return {basis,richtung,start,lauf}
}
export function dachProbe(s,v){
 const {basis,richtung,lauf,start}=dachAchse(v)
 const rohr=wall(s,basis,richtung,lauf+.025,undefined,false,null,null,v.id)
 if(rohr.body||!dachWaffe(v)||!v.antrieb?.glas)return rohr
 // Auch das höher liegende Auge kann hinter einem Sturz stecken,
 // obwohl das Rohr noch frei liegt.
 const auge=dachAuge(basis,s.p),d=len(auge,start)
 return wall(s,auge,{x:(start.x-auge.x)/d,y:(start.y-auge.y)/d,z:(start.z-auge.z)/d},d,undefined,false,null,null,v.id)
}
const dachAuge=(basis,p)=>add(add(basis,vec(p.yaw,p.pitch),-.105),vec(p.yaw,p.pitch+Math.PI/2),.36)
export function dachRichten(s,v,i,dt,dreh){
 const p=s.p,d=v.dach,a=v.antrieb,schwer=v.id==='car2'
 if(i.alt)v.look=!v.look
 // Auch die Übersicht dreht mit dem Chassis. Rückblick nimmt keine
 // verdeckten Mausbewegungen in die vorherige Blickrichtung mit.
 if(v.look||i.alt){
  p.yaw=angle(v.yaw+d.seite);p.pitch=d.hoehe
 }else{
  p.yaw=angle(v.yaw+clamp(angle(p.yaw+dreh-v.yaw),-2.7,2.7))
  p.pitch=clamp(p.pitch,-.47,.52)
 }
 d.seite=clamp(angle(p.yaw-v.yaw),-2.57,2.57)
 // Bei geneigtem Chassis kann eine Dachecke in den unteren Schwenkbereich
 // ragen. Der Anschlag berücksichtigt die Federung am Rand in Laufrichtung.
 d.hoehe=clamp(p.pitch,-.17,.45)
 const wink=clamp(angle(v.turret+dreh-v.yaw),-2.57,2.57)
 const schritt=(delta,tempo)=>clamp(delta,-tempo*dt,tempo*dt)
 v.turret=angle(v.yaw+wink+schritt(d.seite-wink,schwer?1.83:3.66))
 v.pitch+=schritt(d.hoehe-v.pitch,schwer?.83:1.56)
 const x=Math.sin(v.turret-v.yaw),z=-Math.cos(v.turret-v.yaw)
 const rand=Math.min(1.04/Math.abs(x),(z<0?1.81:2.39)/Math.abs(z))
 const oben=2.07+Math.max(0,a.hub+rand*(x*a.rollen*.51-z*a.nicken*.58))
 v.pitch=Math.max(v.pitch,Math.atan2(oben-(schwer?2.65:2.51),rand))
 v.zoom=!!i.aim&&!v.look
 a.glas=v.look?0:clamp(a.glas+schritt(+v.zoom-a.glas,4.2))
 if(i.inputLocked||v.look||i.use)d.sperre=true
 else if(i.alt)d.sperre=!!(i.pressed||i.fire)
 else if(!i.fire&&!i.pressed)d.sperre=false
 d.blockiert=!!dachProbe(s,v).body
}
export function dachBlick(v,p,options){
 const a=v.antrieb,u=options.motion?0:1,t=a.glas,f=t*t*(3-2*t)
 const fahrer=eyes(p),{basis}=dachAchse(v)
 const auge=dachAuge(basis,p)
 const rueck=v.pull*u*(v.id==='car2'?.013:.005)
 return {x:fahrer.x+(auge.x-fahrer.x)*f,y:fahrer.y+(auge.y-fahrer.y)*f+a.hub*u*(1-f),
  z:fahrer.z+(auge.z-fahrer.z)*f,yaw:p.yaw,pitch:p.pitch+a.nicken*.47*u*(1-f)+rueck,
  roll:a.rollen*.49*u*(1-f),fov:74-f*15,far:1350}
}
export function dachUhren(v,dt,emit,besetzt){
 const heiss=v.hot,schwer=v.id==='car2'
 v.heat=Math.max(0,v.heat-dt*(heiss?(schwer?.245:.33):(schwer?.15:.18)))
 if(heiss&&v.heat<=.24){
  v.hot=false
  if(besetzt)sound(emit,'latch')
 }
}
export function dachStoss(v,emit){
 const schwer=v.id==='car2'
 v.pull=schwer?1:.44
 v.heat=Math.min(1,v.heat+(schwer?.155:.072))
 if(v.heat===1){
  v.hot=true
  sound(emit,'steamBurst',dachAchse(v).basis)
 }
}
export function dachGueltig(v){
 const d=v.dach
 return dachWaffe(v)&&!Array.isArray(d)&&typeof d.sperre==='boolean'&&typeof d.blockiert==='boolean'&&typeof d.bekannt==='boolean'&&
  Number.isFinite(d.seite)&&Math.abs(d.seite)<=2.57&&Number.isFinite(d.hoehe)&&d.hoehe>=-.17&&d.hoehe<=.45&&
  Math.abs(angle(v.turret-v.yaw))<=2.570001&&v.pitch>=-.170001&&v.pitch<=.450001&&
  v.reload<=dachDaten[v.id][1]&&!v.secondary&&!(v.zoom&&v.look)&&
  (v.hot?v.heat>.24:v.heat<1)
}
export function dachGeschoss(q,r){
 const v=r.flotte.find(o=>o.id===q.auto)
 if(!dachWaffe(v)||q.sek!==false||v.state==='bereit'||v.state==='ein'&&q.flug<dachDaten[v.id][2]||
    q.richtung.y<Math.sin(-.170001)||q.richtung.y>Math.sin(.450001))return false
 // Der Wagen hat sich seit dem Schuss höchstens mit seinem Spitzentempo
 // bewegt. Beim Aussteigen dürfen Geschosse noch unterwegs sein.
 const {basis,lauf}=dachAchse(v)
 return len(basis,add(q.quelle,q.richtung,-lauf))<=.07+40*q.flug/dachDaten[v.id][2]
}
