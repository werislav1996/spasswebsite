// Der zurückgekehrte Träger ist Teil des Geräts. Auch bei einer anderen
// Modulwahl behalten Ketten, Optik, Akku und Bordmunition ihren Stand.
import {raupe138,sorten138,bordmunition138,modulVorrat138,modulKosten138,modulKapazitaet138} from './arsenal138.js'
import {addReserve,reserveOf} from './munition.js'
import {aktiv} from './schwer.js'
import {fahrzeugMasse,vorOrt} from './swiss-fahrzeugrahmen.js'
import {angle,clamp,clear,dist,eyes,face,len,smokeFree,vec} from './space.js'

const module=sorten138.murmeltier
const fahrzeuge=s=>s.sw?.konvoi??s.hof?.wagen??s.schwer142?.wagen??[]
const ort=p=>({x:p.x,y:p.y,z:p.z})
const zahl=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max
const ganz=(x,max)=>Number.isSafeInteger(x)&&zahl(x,max)
const meldung=(emit,text)=>emit({type:'hint',text,duration:1.5})
export const manuell142=s=>s.boden138&&(s.boden138.dienst??'hand')==='hand'
export const akku142=d=>Math.max(0,d.limit-d.zeit-(d.verbraucht142||0))

export function geraet142(s,d=s.boden138){
 if(!d)return null
 const waehle=g=>g?.id==='murmeltier'&&g.funk142===d.serial
 if(!d.dienst)return s.w.slots[s.w.slot]
 const traeger=s.w.slots.find(waehle)||Object.values(s.w.rack||{}).find(waehle)||Object.values(s.items||{}).find(waehle)
 if(traeger)return traeger
 for(const e of s.enemies){
  if(waehle(e.drop?.gun))return e.drop.gun
  if(waehle(e.sideDrop?.gun))return e.sideDrop.gun
 }
}
export function geraetGueltig142(g,s){
 const a=g.geraet142,id=g.funk142
 if(id===undefined&&a===undefined)return true
 if(g.id!=='murmeltier')return false
 if(id!==undefined&&(!ganz(id,s.w.serial)||id!==s.boden138?.serial||g.mag))return false
 if(a===undefined)return true
 return !!a&&zahl(a.schaden,149)&&ganz(a.kamera,100)&&ganz(a.antrieb,100)&&zahl(a.verbraucht,105)&&
  (a.rest===undefined?ganz(a.munition,modulKapazitaet138):
   a.munition===undefined&&!!a.rest&&Object.keys(a.rest).length===module.length&&module.every(k=>ganz(a.rest[k],raupe138(g,k).vorrat)))
}
export function bergen142(g,d){
 const kosten=modulKosten138[d.load]
 // Im alten Format kann die Raupe bereits unterwegs sein. Nur die
 // während dieser Fahrt tatsächlich abgefeuerten Schüsse abbuchen.
 const start=g.geraet142?.rest?.[d.load]??modulVorrat138(g,d.load)
 const munition=Math.max(0,bordmunition138(g)-(start-d.vorrat)*kosten)
 g.geraet142={munition,schaden:d.panzer-d.hp,kamera:d.kamera,antrieb:d.antrieb,
  verbraucht:Math.min(d.limit,(d.verbraucht142||0)+d.zeit)}
 delete g.funk142
}
export function warten142(s,g,emit){
 if(!g.geraet142||s.boden138)return
 if(!s.practice){
  if(!reserveOf(g)){meldung(emit,'Murmeltier · keine Reserve zur Wartung');return}
  addReserve(g,g.selected,-1)
 }
 delete g.geraet142
 s.w.ready=s.t+1.4;s.w.buffer=-1
 emit({type:'mechanic',id:g.id,action:'lock',time:s.t,hand:'R'})
 meldung(emit,'Murmeltier · repariert, geladen und versorgt')
}
export function start142(g,d,p){
 const a=g.geraet142
 d.dienst='hand';d.faehrte=[ort(p)];d.verbraucht142=a?.verbraucht??0
 if(a){
  if(a.rest){a.munition=bordmunition138(g);delete a.rest}
  d.vorrat=modulVorrat138(g,d.load)
  d.hp-=a.schaden;d.kamera=a.kamera;d.antrieb=a.antrieb
 }
 g.funk142=d.serial
}
export function modus142(d,dienst,emit){
 d.dienst=dienst;d.heim=dienst==='heim'
 d.feuer=false;d.bereit=false;d.xAchse=d.zAchse=d.tempo=0;d.schnell=false
 delete d.muster;delete d.ziel142;delete d.pruefung;delete d.plan53
 meldung(emit,'Murmeltier · '+({hand:'Fernsteuerung',wache:'Position halten',folge:'Martin folgen',heim:'Rückruf'})[dienst])
}
export function umschalten142(s,emit){
 const d=s.boden138
 modus142(d,d.dienst==='hand'?'wache':d.dienst==='wache'?'folge':'hand',emit)
}
// Am Ende des eigenen Hinwegs folgt die Drohne Martins tatsächlicher Spur.
// Die Punkte bleiben im selben Geschoss wie der Spieler, auch im Treppenhaus.
export function fussweg142(s,d){
 const p=s.p,weg=d.faehrte
 if(!p.ground||p.motion||s.transit||len(weg.at(-1),p)<.4)return
 if(weg.length>=490)weg.shift()
 weg.push(ort(p))
}
export function folgen142(s,d){
 const p=s.p,weg=d.faehrte
 if(dist(d,p)<(d.heim?1.2:2.1)&&Math.abs(d.y-p.y)<.64&&clear(s,{...d,y:d.y+.31},eyes(p),.05))return null
 while(weg.length>1&&len(d,weg[0])<.19)weg.shift()
 return weg.length>1?weg[0]:p
}
// Echte Deckung, Nebel und der Spieler im Schussfeld verhindern die Abgabe.
export function frei142(s,von,v,hit){
 const p=s.p,t=(p.x-von.x)*v.x+(p.z-von.z)*v.z
 if(t<0||t>hit.d)return true
 const y=von.y+t*v.y
 return y<p.y||y>p.y+1.85||Math.hypot(p.x-von.x-v.x*t,p.z-von.z-v.z*t)>.49
}
function kandidat(s,d,kennung){
 if(kennung.wagen!=null){
  const v=fahrzeuge(s).find(v=>v.id===kennung.wagen)
  if(!v||!(s.hof||s.schwer142?v.box:vorOrt(v))||v.hp<=0||!['tank','apc','heli','boat'].includes(v.kind)||v.empBis>s.t)return
  return {x:v.x,y:v.y+fahrzeugMasse(v.kind).h*.41,z:v.z}
 }
 const e=s.enemies[kennung.id]
 if(!e||!aktiv(s,e)||e.ko||e.board||e.schlaf||e.verschüttet||e.hp<=0||(e.generation??0)!==kennung.generation)return
 return {x:e.x,y:e.y+1.12-(e.duck||0),z:e.z}
}
export function wachen142(s,d,dt,api,von){
 d.feuer=false
 if(!api.aimHit||!d.vorrat)return
 if(!(d.pruefung>d.zeit)){
  d.pruefung=d.zeit+.19
  let nah=20+d.kamera*.16,wahl=null
  function pruefe(k){
   const ziel=kandidat(s,d,k)
   if(!ziel)return
   const r=len(von,ziel)
   if(r>=nah||r<.6||d.load==='explosive'&&(r<4||len(ziel,s.p)<4))return
   if(!clear(s,von,ziel,.04,false,k.wagen)||!smokeFree(s,von,ziel))return
   nah=r;wahl=k
  }
  if(d.load!=='emp')for(const e of s.enemies)if(dist(d,e)<nah)pruefe({id:e.id,generation:e.generation??0})
  for(const v of fahrzeuge(s))if(dist(d,v)<nah)pruefe({wagen:v.id})
  d.ziel142=wahl
 }
 const ziel=d.ziel142&&kandidat(s,d,d.ziel142)
 if(!ziel)return
 const a=angle(face(d,ziel)-d.yaw),b=Math.atan2(ziel.y-von.y,dist(d,ziel))-d.pitch
 d.yaw=angle(d.yaw+clamp(a,-dt*3,dt*3))
 d.pitch=clamp(d.pitch+clamp(b,-dt*2,dt*2),-.95,1.27)
 if(Math.abs(a)+Math.abs(b)>.035||d.zeit-d.schuss<.15||!smokeFree(s,von,ziel))return
 const v=vec(d.yaw,d.pitch),hit=api.aimHit(s,von,v,len(von,ziel)+.25)
 d.feuer=(d.ziel142.wagen!=null?hit.body?.fahrzeug===d.ziel142.wagen:hit.victim?.id===d.ziel142.id)&&frei142(s,von,v,hit)
}
export function pruefeDienst142(s,d,xyz){
 if(!d.dienst)return !('dienst' in d)&&!('verbraucht142' in d)&&s.w.slots[s.w.slot]?.id==='murmeltier'&&len(d.start,s.p)<2.6
 if(d.muster!==undefined&&(d.muster!==true||!['heim','folge'].includes(d.dienst)))return false
 const ziel=d.ziel142
 if(ziel!=null&&(!['wache','folge'].includes(d.dienst)||
   !(ziel.wagen!=null?fahrzeuge(s).some(v=>v.id===ziel.wagen):
    ganz(ziel.id,s.enemies.length-1)&&ganz(ziel.generation,s.enemies[ziel.id]?.generation??0))))return false
 if(!['hand','wache','folge','heim'].includes(d.dienst)||d.heim!==(d.dienst==='heim')||
   !zahl(d.verbraucht142,d.limit)||d.verbraucht142+d.zeit>d.limit+.01||
   !Array.isArray(d.faehrte)||!d.faehrte.length||d.faehrte.length>500||!d.faehrte.every(p=>p&&xyz(p))||
   d.pruefung!=null&&!zahl(d.pruefung,d.zeit+.2))return false
 const g=geraet142(s,d)
 if(!g||!geraetGueltig142(g,s)||g.funk142!==d.serial||g.geraet142&&
   ((g.geraet142.rest?.[d.load]??modulVorrat138(g,d.load))<d.vorrat||g.geraet142.verbraucht!==d.verbraucht142||
    g.geraet142.antrieb<d.antrieb||g.geraet142.kamera<d.kamera||g.geraet142.schaden>d.panzer-d.hp))return false
 if(d.dienst==='hand'&&s.w.slots[s.w.slot]!==g)return false
 return true
}
