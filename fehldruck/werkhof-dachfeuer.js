import {feuerrate,reichweite,wirkung,kuehlung} from './werkhof-upgrades.js'
import {dachtypen,muendung,senkung} from './werkhof-dach.js'
import {rang86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {active,aimHit} from './combat.js'
import {angle,add,clamp,clear,dist,face,len,smokeFree,sound,vec} from './space.js'

const speicher=new WeakMap()
export function dachstand(h,b){
 let a=speicher.get(b)
 if(a?.welle!==h.welle){
  a={welle:h.welle,suche:0,serie:0,schuss:-10}
  speicher.set(b,a)
 }
 return a
}
export function loslassen(h,b){
 const a=dachstand(h,b)
 a.ziel=a.abzug=null
 a.hilfe=a.meter=null;a.kontakt=false;a.treffer=0
 a.suche=0
 a.marken=[];a.messung=0
}
export function dachHand(h,b,i,dt=1/60){
 const a=dachstand(h,b),f=h.fernblick86
 if(i.reload)f.waerme=((f.waerme||0)+1)%3
 if(i.inspect)h.zielhilfe90=!h.zielhilfe90
 if(i.wheel)f.optik90=clamp((f.optik90||3)-i.wheel*.5,1.2,8)
 const ziel=i.aim?f.optik90||3:1
 f.zoom90=(f.zoom90||1)+(ziel-(f.zoom90||1))*(1-Math.exp(-15*dt))
 b.yaw=angle(b.yaw+(i.dx||0)/f.zoom90)
 b.pitch=clamp(b.pitch+(i.dy||0)/f.zoom90,senkung,1.17)
 a.abzug=!!(i.fire||i.pressed)
}
const mitte=e=>({x:e.x,y:e.y+1.06-(e.duck||0),z:e.z})
const neigung=(p,q)=>Math.atan2(q.y-p.y,dist(p,q))
const lebt=(s,e)=>e.box?e.hp>0:active(s,e)
function sichtbar(s,p,e){
 const q=mitte(e)
 return clear(s,p,q,.03,false,e.box?e.id:null)&&smokeFree(s,p,q)
}
export function dachSicht(s,b,p,q,fahrzeug=null){
 return len(p,q)<=dachtypen[b.art].radius*reichweite(s.hof,b.art)&&neigung(p,q)>=senkung&&
  clear(s,p,q,.03,false,fahrzeug)&&smokeFree(s,p,q)
}
function erreichbar(s,b,p,e){
 if(!e||e.y>=b.y||!lebt(s,e)||e.front==='Luft'||e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85)return false
 return dachSicht(s,b,p,mitte(e),e.box?e.id:null)
}
function suche(s,b,p){
 const h=s.hof,schwer=['durchschlag','kurzschluss','feierabend'].includes(b.art)
 let ziel,wert=Infinity
 for(const e of [...s.enemies,...h.wagen]){
  if(!erreichbar(s,b,p,e))continue
  const d=len(p,mitte(e))
  let bonus=e.auftrag?500:0
  if(schwer)bonus+=e.typ==='tank'?220:e.box?160:e.kind==='boss'||e.shield||e.typ==='heavy'?100:0
  if(dachtypen[b.art].splitter&&!b.prio86){
   for(const q of s.enemies)if(q!==e&&active(s,q)&&len(q,e)<4.5)bonus+=12
  }
  const rang=rang86(b,e,d,d-bonus)
  if(rang<wert){wert=rang;ziel=e}
 }
 return ziel
}
function visier(s,b,p,a,v,feuer){
 const h=s.hof
 if(a.messung>h.zeit&&(!feuer||b.zeit>0))return
 a.messung=h.zeit+.08
 a.marken=[]
 const hit=aimHit(s,p,v,dachtypen[b.art].hand)
 a.meter=hit.body||hit.victim?hit.d:null
 a.kontakt=!!(hit.victim||hit.body?.fahrzeug)
 a.hilfe=null
 let beste=Math.cos((b.art==='kurzschluss'?.074:.021)/(h.fernblick86.zoom90||1))
 for(const e of [...s.enemies,...h.wagen]){
  if(!lebt(s,e))continue
  const q=mitte(e),d=len(p,q)
  const dot=((q.x-p.x)*v.x+(q.y-p.y)*v.y+(q.z-p.z)*v.z)/d
  if(dot<.35||!sichtbar(s,p,e))continue
  a.marken.push(e)
  if(dot>beste&&(b.art==='kurzschluss'||h.zielhilfe90)&&!a.kontakt){
   beste=dot;a.hilfe=e;a.meter=d
  }
 }
}
function kontakt(s,b,p,hit,kraft,emit){
 const {victim:e,body,at,contact,d}=hit,quelle='posten_'+b.art
 if(e)schaden86(b,s,e,kraft,at,'m2',emit,{owner:'player',direct:true,source:p,distance:d,contact,hofWaffe:quelle})
 else if(body?.fahrzeug){
  const schwer=['durchschlag','kurzschluss','feierabend'].includes(b.art)
  wagen86(b,s,body.fahrzeug,kraft,schwer?'rocket':'m2',at,emit,null,false,quelle)
 }else if(body)emit({type:'impact',pos:at,mat:body.mat||'concrete',force:4})
}
function einschlag(s,b,p,hit,v,emit,hand){
 const h=s.hof,m=dachtypen[b.art],vor=b.treffer86||0,tot=b.abschuss86||0
 const kraft=(hand&&b.art==='tacker'?58:m.schaden)*wirkung(h,b.art)
 kontakt(s,b,p,hit,kraft,emit)
 if(m.splitter&&(hit.body||hit.victim)){
  const z=add(hit.at,v,-.045),r=m.splitter*reichweite(h,b.art)
  emit({type:'boom',pos:z,id:'grenade',klasse:2,ball:r*.52})
  for(const e of s.enemies){
   if(e===hit.victim||!active(s,e))continue
   const q=mitte(e),d=len(z,q)
   if(d>r||!clear(s,z,q))continue
   const schaden=Math.ceil(kraft*.8*(1-d/r))
   schaden86(b,s,e,schaden,q,'grenade',emit,{owner:'player',source:z,environment:true,
    explosive:true,druck:schaden,hofWaffe:'posten_'+b.art})
  }
 }
 if(hand&&b.treffer86>vor){
  const a=dachstand(h,b)
  a.treffer=h.zeit+.42;a.tot=b.abschuss86>tot
 }
}
// Die Rakete bleibt nach der Rückgabe in der Luft. Jeder Schritt prüft die
// tatsächliche Strecke gegen Wände, Fahrzeuge und bewegte Gegner.
export function lenkflug(s,dt,emit){
 const h=s.hof,l=h.lenkflug90
 if(!l)return
 if(h.phase!=='welle'){l.length=0;return}
 for(let i=l.length-1;i>=0;i--){
  const r=l[i],p=r.pos,e=r.ziel
  if(e&&lebt(s,e)&&sichtbar(s,p,e)){
   const q=mitte(e)
   r.v=vec(face(p,q),neigung(p,q))
  }
  const strecke=Math.min(r.rest,dt*96),hit=aimHit(s,p,r.v,strecke)
  r.pos=hit.at;r.rest-=strecke
  if(hit.body||hit.victim||r.rest<=0){
   einschlag(s,r.b,p,hit,r.v,emit,r.hand)
   l.splice(i,1)
  }
 }
}
export const salvenlaenge=(h,id,hand)=>Math.round((id==='rotation'?(hand?60:36):id==='kurzschluss'?3:id==='kleister'?8:24)*kuehlung(h,id))
export function dachSchritt(s,b,delta,aus,emit){
 const h=s.hof,t=h.zeit,m=dachtypen[b.art],a=dachstand(h,b),hand=h.mg83===b
 const rest=b.zeit-delta
 b.zeit=Math.max(0,rest)
 const feuer=a.abzug
 a.abzug=false
 if(aus||!b.rest){loslassen(h,b);return}
 const p=muendung(b)
 if(hand){
  visier(s,b,p,a,vec(b.yaw,b.pitch),feuer)
  if(!feuer)return
 }else{
  if(a.ziel&&!erreichbar(s,b,p,a.ziel))a.ziel=null
  if(!a.ziel&&t+1e-6>=a.suche){
   a.ziel=suche(s,b,p);a.suche=t+.12;a.bereit=t+.16
  }
  if(!a.ziel)return
  const q=mitte(a.ziel)
  b.yaw=face(p,q);b.pitch=neigung(p,q)
  if(t+1e-6<a.bereit)return
 }
 if(b.zeit>1e-7)return
 let v=vec(b.yaw,b.pitch)
 if(hand&&a.hilfe){
  const q=mitte(a.hilfe)
  v=vec(face(p,q),neigung(p,q))
 }
 const hit=aimHit(s,p,v,hand?m.hand:m.radius*reichweite(h,b.art))
 if(t-a.schuss>Math.max(.65,m.takt*1.4))a.serie=0
 a.schuss=t;b.rest--
 if(hand)s.stats.shots++
 sound(emit,m.ton,p)
 if(b.art==='kurzschluss'){
  const ziel=hand?a.hilfe||hit.victim||h.wagen.find(e=>e.id===hit.body?.fahrzeug):a.ziel
  ;(h.lenkflug90??=[]).push({b,pos:p,v,hand,ziel,rest:m.hand})
 }else{
  emit({type:'trace',id:'m2',start:p,end:hit.at,load:['rotation','feierabend','durchschlag','aktenwolf'].includes(b.art)?'tracer':undefined})
  einschlag(s,b,p,hit,v,emit,hand)
 }
 const takt=(hand&&b.art==='tacker'?.12:m.takt)/feuerrate(h,b.art)
 b.zeit=Math.max(0,takt+(rest> -delta?rest:0))
 if(++a.serie>=salvenlaenge(h,b.art,hand)){
  b.zeit+=1/kuehlung(h,b.art);a.serie=0;a.kuehlt=t+b.zeit
 }
}
