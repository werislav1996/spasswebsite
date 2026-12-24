import {sicherung} from './arsenal-ladung.js'
import {koerper} from './impact-pose.js'
// Ein Suchzustand gehört zum Visier. Jede gestartete Rakete behält ihre eigene Zielkennung.
import {vec,eyes,len,clear,smokeFree,clamp} from './space.js'
import {gasClear} from './wirkung.js'
import {deployed} from './dienst.js'

export const aktiv=(s,e)=>e.hp>0&&!e.drillAbsent&&!e.onCall&&!e.escaped&&!e.resigned&&deployed(s,e)&&
 (!s.flags.bossDead||s.t-s.victoryAt<5)
const gleich=(e,z)=>z&&e.id===z.id&&(e.generation??0)===z.generation
const punkt=(e,h=1.14)=>e.impact?koerper(e)[h===1.14?'chest':h===1.55?'head':'hip']:({x:e.x,y:e.y+h-(e.duck||0),z:e.z})
const frei=(s,a,b)=>clear(s,a,b,.01)&&smokeFree(s,a,b)&&gasClear(s,a,b)
const grad=Math.PI/180
function sicht(s,a,e,axis,winkel){
 const min=Math.cos(winkel*grad)
 let best
 for(const h of [1.14,1.55,.76]){
  const p=punkt(e,h),d=len(a,p)
  if(d<.01||d>100)continue
  const score=((p.x-a.x)*axis.x+(p.y-a.y)*axis.y+(p.z-a.z)*axis.z)/d
  if(score>=min&&(!best||best.score<score)&&frei(s,a,p))best={score,p}
 }
 return best
}
export function suche(s,g,dt,emit){
 const w=s.w,alt=w.lockOn
 if(!sicherung(w,g)||!g.seek||!g.mag||w.reload||w.install||w.inspect||s.t<w.ready||!s.flags||s.papier){
  delete w.lockOn;return
 }
 const a=eyes(s.p),axis=vec(s.p.yaw,s.p.pitch)
 const e=alt&&s.enemies[alt.id],selbe=e&&gleich(e,alt)&&aktiv(s,e)
 let ziel=selbe&&sicht(s,a,e,axis,7),id=e?.id
 if(alt&&selbe&&!ziel&&alt.blind+dt<=.12){
  alt.blind+=dt;return
 }
 if(alt&&!ziel){
  w.lostAt=s.t;delete w.lockOn;return
 }
 if(!ziel)for(const q of s.enemies){
  if(!aktiv(s,q))continue
  const match=sicht(s,a,q,axis,5)
  if(match&&(!ziel||match.score>ziel.score)){ziel=match;id=q.id}
 }
 if(!ziel)return
 const lock=w.lockOn=alt??{id,generation:s.enemies[id].generation??0,elapsed:0}
 lock.p=ziel.p;lock.blind=0
 const before=lock.elapsed
 lock.elapsed=Math.min(.6,lock.elapsed+dt+1e-12)
 if(before<.6&&lock.elapsed===.6)emit({type:'sound',name:'quadLock'})
}
export const bestätigt=w=>w.lockOn?.elapsed===.6&&!w.lockOn.blind
export function lenken(s,q,dt){
 if(!q.target)return
 const e=s.enemies[q.target.id]
 if(!e||!gleich(e,q.target)||!aktiv(s,e)){q.target=null;q.lost=0;return}
 const p=[1.14,1.55,.76].map(h=>punkt(e,h)).find(p=>frei(s,q,p))
 if(!p){
  q.lost+=dt
  if(q.lost>=.25-1e-9){q.target=null;q.lost=0}
  return
 }
 q.lost=0
 const d=len(q,p)
 if(d<.001)return
 const v=[q.vx/43,q.vy/43,q.vz/43],u=[(p.x-q.x)/d,(p.y-q.y)/d,(p.z-q.z)/d]
 const dot=clamp(v.reduce((r,x,i)=>r+x*u[i],0),-1,1)
 const winkel=Math.acos(dot),schritt=Math.min(winkel,65*grad*dt)
 if(winkel<1e-7||dot<-.99999999)return
 const m=Math.sin(schritt)/Math.sin(winkel),n=Math.cos(schritt)-dot*m
 ;[q.vx,q.vy,q.vz]=v.map((x,i)=>43*(n*x+m*u[i]))
}
export function block(tubes,reserve){
 return tubes.map(belegt=>{
  if(belegt||reserve<=0)return belegt
  reserve--
  return true
 })
}
export function naechstesRohr(tubes){
 return Math.max(0,tubes.indexOf(true))
}
export function kühlen(g,t){
 // Im Schussintervall wird die Wärme noch gehalten. Auch abgelegte Kästen
 // kühlen anhand der Weltuhr ab, ohne einen eigenen Timer zu benötigen.
 const ab=Math.max(g.thermalAt,g.hot?0:g.fireAt)
 g.temp=Math.max(0,g.temp-.25*Math.max(0,t-ab));g.thermalAt=g.temp?t:0
 if(g.hot&&g.temp<=.35+1e-8)g.hot=false
}
export function rotor(s,g,input,dt,gesperrt,emit){
 kühlen(g,s.t)
 if(gesperrt||g.hot||!g.mag)g.motor=false
 const drive=!gesperrt&&!g.hot&&g.mag>0&&(g.motor||input.fire||input.pressed)
 const alt=g.spin
 g.spin=drive?Math.min(1,alt+dt/.4+1e-12):Math.max(0,alt-dt/.65)
 // Die erste Probe startet den Motor. Der erste volle Schusstakt folgt
 // nach 48 verstrichenen Schritten, danach alle sechs Schritte.
 if(!alt&&drive)g.phase=(g.phase+1-dt/.30)%1
 const vorher=g.phase
 g.phase=(vorher+(alt+g.spin)*.5*dt/.30)%1
 const index=Math.floor(g.phase*6+1e-8)%6
 const rast=alt===1&&g.spin===1&&(index!==Math.floor(vorher*6+1e-8)%6||g.phase<vorher)
 if(rast)g.rotorIndex=index
 if(drive&&(!alt||s.t-(s.w.motorAt??-1)>=.4)){
  s.w.motorAt=s.t;emit({type:'motor',id:g.id})
 }
 return rast
}
