// Sensor und Flugkörper teilen die Weltposition. Der Autopilot führt nur
// Kurs und Optik. Schiessen, Absetzen und Bergen bleiben beim Spieler.
import {angle,clamp,clear,dist,eyes,face,smokeFree,sound,vec,wall} from './space.js'
import {gasClear} from './wirkung.js'
import {flotte87} from './werkhof-flotte87.js'
import {buche} from './werkhof-kasse.js'
import {randX,randZ,kanalZ} from './werkhof-plan.js'
import {helipad88,dach87} from './werkhof-hqbau84.js'
import {dachX,dachZ} from './werkhof-haus82.js'

export const flugliste88=['predator','ac','apache','a10','reaper','littlebird','blackhawk']
export const ruf88=id=>flotte87[id]?.ruf||(id==='ac'?'AC-130':'Predator')
export const heli88=id=>id==='apache'||id==='blackhawk'||id==='littlebird'
const anflug={apache:1.83,littlebird:1.06,blackhawk:1.73}
const flugfeld={apache:{x:26,z:-8},littlebird:{x:43,z:9},blackhawk:{x:28,z:24}}
const wert={predator:31,ac:14,apache:21,a10:18,reaper:27,blackhawk:19,littlebird:29}
const lage=p=>({x:p.x,y:p.y,z:p.z})
const frei=(h,a)=>!(h.stoerung>h.zeit||a.stoerung>h.zeit||h.radarDefekt84)
const absinken=(p,q,tempo)=>p+clamp(q-p,-tempo,tempo)
const motor=a=>.55+.45*(a.zelle88??100)/100
export function flugstand88(systeme){
 const daten={}
 for(const id of flugliste88){
  const a=systeme[id]
  if(a)daten[id]={zelle:a.zelle88??100,auto:!!a.auto88}
 }
 return daten
}
export function ladeFlug88(h,d){
 const id=h.landeanflug88
 if(id!==undefined){
  if(!d||!heli88(id)||!h.systeme[id]||!(h.maxHp>=135000))return false
  const a=h.systeme[id]
  if(dist(a.optik,helipad88)<.1&&a.optik.y===helipad88.y+anflug[id])a.landung88=h.zeit-5
 }
 if(d===undefined)return true
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==Object.keys(h.systeme).length)return false
 for(const [id,p] of Object.entries(d)){
  if(!flugliste88.includes(id)||!h.systeme[id]||!p||typeof p.auto!=='boolean'||
     !Number.isInteger(p.zelle)||p.zelle<0||p.zelle>100)return false
  Object.assign(h.systeme[id],{zelle88:p.zelle,auto88:p.auto})
 }
 return true
}
export function flakTreffer88(h,a,emit){
 a.zelle88=Math.max(0,(a.zelle88??100)-wert[a.art])
 a.letzter88=h.zeit
 sound(emit,'hofFlak88')
}
export function wartung88(h,id){
 const liste=id?[h.systeme[id]]:Object.values(h.systeme)
 return liste.reduce((n,a)=>n+(100-(a?.zelle88??100))*4,0)
}
export function repariere88(h,id,emit){
 const kosten=wartung88(h,id)
 if(!kosten||h.phase==='niederlage'||!buche(h,-kosten,'Flugwartung','reparatur',id||'flotte'))return false
 return instandsetzen88(h,id,emit)
}
export function instandsetzen88(h,id,emit){
 for(const a of Object.values(h.systeme))if((!id||a.art===id)&&a.zelle88<100){
  a.zelle88=100;a.repariert88=h.zeit
 }
 sound(emit,'hofFlugwartung88')
 return true
}

// In der Zielkartei bleiben nur bewegte Kontakte mit intakter Sicht.
// Bei Rauch, Deckung oder Störung wird kein letztes Ziel extrapoliert.
const ort=e=>e.box?{x:e.x,y:e.box.y,z:e.z}:eyes(e)
function sichtbar(s,b,e){
 if(s.luftraum)return s.luftraum.zielsicht(b,e)
 if(!e?.hp||e.hp<0||Math.abs(e.x)>randX||e.z< -randZ||e.z>kanalZ+3||
    e.ko||e.abgerechnet||e.escaped||e.resigned||e.board||e.friendly||e.protected||e.civilian||e.disarmed)return false
 const p=ort(e)
 return smokeFree(s,b,p)&&gasClear(s,b,p)&&clear(s,b,p,.1,false,e.box?e.id:null)
}
export function anpeilen88(a,p){
 const b=a.optik
 a.x=p.x;a.y=p.y;a.z=p.z
 if(a.art==='predator'){
  a.yaw=face(b,p);a.pitch=Math.atan2(p.y-b.y,dist(b,p))
 }
}
export function zielkarte88(s,a,p){
 const h=s.hof
 if(!a||!p||!frei(h,a)||a.flug||!Number.isFinite(p.x+p.z)||Math.abs(p.x)>randX||Math.abs(p.z)>randZ)return false
 const ziel=wall(s,{x:p.x,z:p.z,y:52},{x:0,y:-1,z:0},53).at
 if(ziel.y>48)return false
 anpeilen88(a,ziel)
 a.kontakte88=[];a.kreis88=lage(ziel);a.suche88=h.zeit+.2
 return true
}
function erfassen(s,a,manuell){
 const h=s.hof,b=a.optik,r=a.art==='reaper'?4:1
 const liste=[]
 for(const e of [...s.enemies,...h.wagen]){
  const d=dist(a,e)
  if(d>(manuell?21:65)||!sichtbar(s,b,e))continue
  liste.push({e,d})
 }
 liste.sort((p,q)=>p.d-q.d)
 return liste.slice(0,r).map(p=>p.e)
}
export function zielwahl88(s,a,emit){
 if(!a||a.flug||!frei(s.hof,a))return false
 const alt=a.kontakte88
 if(alt?.length>1&&a.art==='reaper'){
  a.kontakte88=[...alt.slice(1),alt[0]]
  if(s.luftraum)a.kontakte88=a.kontakte88.filter(e=>sichtbar(s,a.optik,e))
 }else a.kontakte88=alt?.length?[]:erfassen(s,a,true)
 sound(emit,a.kontakte88.length?'hofPeiler88':'click')
 a.suche88=s.hof.zeit+2
 return !!a.kontakte88.length
}
export function kreisen88(a){
 a.auto88=!a.auto88
 a.kreis88=lage(a)
 a.suche88=0
 if(!a.auto88)a.kontakte88=[]
 return a.auto88
}
export function landung88(h,a){
 if(!heli88(a.art)||h.maxHp<135000)return false
 if(h.landeanflug88===a.art){
  delete h.landeanflug88;delete a.landung88;delete a.raeumen88
 }else{
  h.landeanflug88=a.art;a.aussen88=true
  a.schau88=.76;a.neigung88=.27
 }
 return true
}
export function aussen88(h,a){
 if(h.landeanflug88===a.art)landung88(h,a)
 a.aussen88=!a.aussen88
 return a.aussen88
}
export function zielhilfe88(s,a,i,emit){
 const h=s.hof
 if(i.melee){h.schwarz=!h.schwarz;a.waerme=true;sound(emit,'camera')}
 if(i.koppeln)kreisen88(a)
 if(i.umbau&&landung88(h,a))sound(emit,'camera')
 if(i.jump){aussen88(h,a);sound(emit,'camera')}
 if(a.aussen88){
  if(i.dx)a.schau88=angle((a.schau88??.82)+i.dx)
  if(i.dy)a.neigung88=clamp((a.neigung88??.43)-i.dy,.06,1.24)
  return
 }
 if(i.inspect)zielwahl88(s,a,emit)
 if(!frei(h,a)||i.dx||i.dy||i.x||i.z||a.art==='predator'&&i.alt){
  a.kontakte88=[];a.kreis88=null;a.suche88=h.zeit+1.2
  return
 }
 if(a.flug?.ende!=null)return
 const b=a.optik
 if(a.kontakte88?.length){
  a.kontakte88=a.kontakte88.filter(e=>sichtbar(s,b,e))
 }
 if(a.auto88&&!a.flug&&!(a.suche88>h.zeit)){
  const alt=a.kontakte88?.[0]
  a.kontakte88=erfassen(s,a,false)
  if(alt)a.kontakte88=[alt,...a.kontakte88.filter(e=>e!==alt).slice(0,a.art==='reaper'?3:0)]
  a.suche88=h.zeit+.55
 }
 const e=a.kontakte88?.[0],q=a.flug
 if(e){
  const p=s.luftraum?s.luftraum.punkt(e):ort(e)
  if(q){
   if(sichtbar(s,q.pos,e)){
    q.sollYaw=face(q.pos,p);q.sollPitch=Math.atan2(p.y-q.pos.y,dist(q.pos,p))
   }else a.kontakte88=[]
  }else anpeilen88(a,p)
 }else if(!q&&a.auto88){
  a.kreis88??=lage(a)
  if(a.art==='predator')anpeilen88(a,a.kreis88)
 }
}

// Niedrige Durchflüge tasten die Gebäude vor dem Fluggerät ab. Auch bei
// abrupter Querfahrt bleibt ein Sicherheitsabstand über dem Rotor.
const senkrecht={x:0,y:-1,z:0}
export function oberkante88(s,x,z){
 return Math.max(0,wall(s,{x,y:57,z},senkrecht,58).at.y)
}
// Ein kurzer Blick nach vorn reicht bei voller Fahrt nicht für die
// oberen HQ-Etagen. Der Anstieg beginnt auch bei einer seitlichen Kurve
// rechtzeitig, berechnet aus Steigrate und maximaler Geschwindigkeit.
function anflughoehe(h,b,jet){
 const frei=Math.hypot(Math.max(0,Math.abs(b.x)-dachX),Math.max(0,Math.abs(b.z-7)-dachZ))
 const vmax=jet?flotte87.a10.tempo+19:flotte87.littlebird.tempo
 return dach87(h)+(jet?13:9)-frei*(jet?21:17)/vmax
}
function tiefflug(s,a,dt,dx,dz){
 const b=a.optik,h=s.hof,jet=a.art==='a10',radius=jet?8:4
 if(!(a.sondiert88>h.zeit)||!a.tiefe88){
  const f=vec(a.kurs),k=Math.max(1,Math.hypot(dx,dz))
  let hoch=0
  for(const v of [0,.46,1])for(const j of [-1,0,1]){
   const x=b.x+dx*v*1.32-f.z*radius*j,z=b.z+dz*v*1.32+f.x*radius*j
   hoch=Math.max(hoch,oberkante88(s,x,z))
  }
  a.tiefe88=hoch+(jet?22:9)+Math.min(4,k*.09)
  a.sondiert88=h.zeit+.15
 }
 const sicher=b.y<48?oberkante88(s,b.x,b.z)+(jet?6:3):0
 const ziel=Math.max(a.tiefe88,a.y+3,anflughoehe(h,b,jet),sicher+3)
 const sanft=b.y+(ziel-b.y)*(1-Math.exp(-5*dt))
 b.y=absinken(b.y,sanft,dt*(jet?21:17))
 // Bei einer unerwarteten Kante zuerst steigen, dann weiterfliegen.
 return b.y>=sicher
}
export function steuern88(s,a,i,dt,f){
 const b=a.optik,x=clamp(i.x||0,-1,1),z=clamp(i.z||0,-1,1),jet=a.art==='a10'
 if(s.hof.landeanflug88===a.art)return
 const auto=(a.auto88||a.art==='reaper')&&!x&&!z,anker=a.kontakte88?.[0]||a.kreis88||a
 const soll=face(b,anker),abstand=dist(b,anker),tempo=f.tempo*motor(a)
 const gl=1-Math.exp(-dt*4.2)
 let bank=x,dx,dz
 if(jet){
  const d=s.luftraum?s.luftraum.rand(b,a):Math.max(Math.abs(b.x)/randX,Math.abs(b.z)/randZ)
  if(d>.84)a.wenden=true
  else if(d<.7)a.wenden=false
  const innen=angle(face(b,s.luftraum?s.luftraum.mitte(b,a):{x:0,z:0})-a.kurs)
  const kreis=angle(soll+Math.atan2(29,abstand-59)-a.kurs)
  const steuer=a.wenden?clamp(innen*3,-2.7,2.7):auto?clamp(kreis*1.65,-1.35,1.35):x*1.45
  bank=clamp(steuer/1.6,-1,1)
  a.kurs=angle(a.kurs+dt*steuer)
  a.tempo=absinken(a.tempo||tempo,tempo+z*19,dt*13)
  const v=vec(a.kurs)
  dx=v.x*a.tempo;dz=v.z*a.tempo
 }else{
  const v=vec(abstand<.001?a.kurs:soll),n=Math.max(1,Math.hypot(x,z))
  const quer=auto?.45:x/n,vor=auto?clamp((abstand-38)*.066,-.64,.8):z/n
  const sx=(v.x*vor-v.z*quer)*tempo,sz=(v.z*vor+v.x*quer)*tempo
  a.vx88=((a.vx88||0)*(1-gl)+sx*gl);a.vz88=((a.vz88||0)*(1-gl)+sz*gl)
  dx=a.vx88;dz=a.vz88
  a.tempo=Math.hypot(dx,dz)
  bank=quer
  const kurs=a.art==='reaper'&&a.tempo>1?face({x:0,z:0},{x:dx,z:dz}):soll
  a.kurs=angle(a.kurs+clamp(angle(kurs-a.kurs),-dt*2.5,dt*2.5))
 }
 const groesse=1-Math.exp(-dt*4)
 a.bank+=(bank-a.bank)*groesse
 const x0=b.x,z0=b.z
 if(s.luftraum){
  s.luftraum.versetzen(a,dt,dx,dz,!jet&&!auto&&!a.kontakte88?.length)
  return
 }
 b.x=clamp(b.x+dx*dt,-randX,randX);b.z=clamp(b.z+dz*dt,-randZ,randZ)
 if(jet||a.art==='littlebird'){
  if(!tiefflug(s,a,dt,dx,dz)){b.x=x0;b.z=z0}
 }else b.y=absinken(b.y,f.hoehe+(a.auto88?Math.sin(s.hof.zeit*.76)*3:0),dt*9)
 if(!jet&&!auto&&!a.kontakte88?.length){
  a.x=clamp(a.x+b.x-x0,-randX,randX);a.z=clamp(a.z+b.z-z0,-randZ,kanalZ+3)
 }
}

// Ausgeloggte Fluggeräte bleiben in der Szene. Nur der zuletzt abgemeldete
// Helikopter darf auf das Pad. Das Schalten setzt kein Magazin zurück.
export function rueckflug88(h,a){
 a.kontakte88=[];a.aussen88=false
 if(!heli88(a.art)||h.maxHp<135000)return
 h.landeanflug88=a.art
}
export function hintergrund88(s,dt,emit){
 const h=s.hof
 for(const a of Object.values(h.systeme)){
  if(h.luft===a&&h.landeanflug88!==a.art)continue
  if(a.art==='a10'||a.art==='reaper'){
   steuern88(s,a,{},dt,flotte87[a.art])
   if(a.art==='a10'&&!h.luft&&dist(s.p,a.optik)<40&&!(a.ueberflug88>h.zeit)){
    a.ueberflug88=h.zeit+4;sound(emit,'hofSchub88',a.optik)
   }
   continue
  }
  if(!heli88(a.art))continue
  const b=a.optik
  if(h.landeanflug88!==a.art||h.maxHp<135000){
   // Die zuvor gelandete Maschine räumt den Anflugkorridor. Am
   // Wartepunkt bleibt die Optik auf ihrer letzten Bodenmarke.
   const punkt=flugfeld[a.art]
   if(h.maxHp>=135000&&(a.landung88!=null||dist(b,helipad88)<14))a.raeumen88=true
   if(a.raeumen88){
    b.y=absinken(b.y,54,dt*14)
    if(b.y>45){
     const d=dist(b,punkt),f=Math.min(1,dt*20/Math.max(.1,d))
     b.x+=(punkt.x-b.x)*f;b.z+=(punkt.z-b.z)*f
     if(d<.1)delete a.raeumen88
    }
   }else{
    const hoehe=flotte87[a.art].hoehe
    const ziel=s.luftraum?s.luftraum.boden(b.x,b.z)+hoehe:Math.max(hoehe,anflughoehe(h,b,false))
    b.y=absinken(b.y,ziel,dt*8)
   }
   a.tempo*=Math.exp(-dt*4)
   a.bank*=Math.exp(-dt*4)
   delete a.landung88
   continue
  }
  delete a.raeumen88
  const landung=dist(b,helipad88)<.1,ziel=helipad88.y+anflug[a.art]
  a.tempo=landung?0:Math.min(29,dist(b,helipad88))
  if(!landung){
   b.y=absinken(b.y,54,dt*12)
   if(b.y>49){
    const f=Math.min(1,dt*29/dist(b,helipad88))
    b.x+=(helipad88.x-b.x)*f;b.z+=(helipad88.z-b.z)*f
   }
  }else{
   const vorher=b.y
   b.y=absinken(b.y,ziel,dt*Math.min(6,1+Math.abs(b.y-ziel)*.75))
   if(b.y===ziel&&vorher!==b.y){
    sound(emit,'hofKufen88',b)
    a.landung88=h.zeit
   }
   if(b.y===ziel&&a.zelle88<100&&h.zeit>=(a.service88||0)){
    a.zelle88=Math.min(100,a.zelle88+1);a.service88=h.zeit+.25
    if(a.zelle88===100){a.repariert88=h.zeit;sound(emit,'hofFlugwartung88',b)}
   }
  }
  const kurs=landung?-Math.PI/2:face(b,helipad88)
  a.kurs=angle(a.kurs+clamp(angle(kurs-a.kurs),-dt*2,dt*2))
  a.bank*=Math.exp(-4*dt)
 }
}
