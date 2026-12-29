// Pro Sockel nur ein Abzug und eine Uhr. Die Bedienung ersetzt die Zielsuche,
// nicht die Trefferberechnung. Ziel, Ladezustand und Salven sind wellenlokal.
import {feuerrate,reichweite,wirkung} from './werkhof-upgrades.js'
import {dachtypen,muendung,senkung} from './werkhof-dach.js'
import {rang86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {active,aimHit} from './combat.js'
import {angle,add,clamp,clear,dist,face,len,smokeFree,sound,vec,wall} from './space.js'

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
 a.ziel=a.laden=a.abzug=null
 a.suche=a.anlauf=0
}
export function dachHand(h,b,i){
 const a=dachstand(h,b),zoom=b.art==='durchschlag'?1/3:1
 b.yaw=angle(b.yaw+(i.dx||0)*zoom)
 b.pitch=clamp(b.pitch+(i.dy||0)*zoom,senkung,1.17)
 a.abzug={feuer:!!i.fire,druck:!!i.pressed}
}
const mitte=e=>({x:e.x,y:e.y+1.06-(e.duck||0),z:e.z})
const neigung=(p,q)=>Math.atan2(q.y-p.y,dist(p,q))
const fuss=e=>!e.hang83||e.hang83.einstieg84||e.hang83.schwimmen85
function erreichbar(s,b,p,e){
 if(!e||e.y>=b.y||(e.box?!e.hp||e.front==='Luft':!active(s,e)||!fuss(e)))return false
 const q=mitte(e),d=len(p,q)
 return d<=dachtypen[b.art].radius*reichweite(s.hof,b.art)&&neigung(p,q)>=senkung&&
  clear(s,p,q,.03,false,e.box?e.id:null)&&smokeFree(s,p,q)
}
function suche(s,b,p){
 const h=s.hof,schwer=b.art==='durchschlag'||b.art==='feierabend'
 const gruppe=['feierabend','kleister','kurzschluss','aktenwolf'].includes(b.art)
 let ziel,wert=Infinity
 for(const e of [...s.enemies,...h.wagen]){
  if(!erreichbar(s,b,p,e))continue
  const d=len(p,mitte(e))
  let bonus=e.auftrag?500:0
  if(schwer)bonus+=e.typ==='tank'?220:e.box?160:e.kind==='boss'||e.shield||e.typ==='heavy'?100:0
  if(gruppe&&!b.prio86){
   for(const q of s.enemies)if(q!==e&&active(s,q)&&len(q,e)<4.5)bonus+=12
  }
  const rang=rang86(b,e,d,d-bonus)
  if(rang<wert){wert=rang;ziel=e}
 }
 return ziel
}
// Die Geschütze haben einen eigenen Klang pro Auslösung. Schrot und
// Kettenblitz zeichnen weitere Spuren ohne zusätzliche Gewehrgeräusche.
function spur(b,start,end,emit){
 emit({type:'trace',id:b.art==='kurzschluss'?'gotthard':'m2',start,end,
  load:b.art==='feierabend'||b.art==='rotation'?'tracer':undefined})
}
function kontakt(s,b,p,hit,kraft,emit){
 const {victim:e,body,at,contact,d}=hit,quelle='posten_'+b.art
 if(e)schaden86(b,s,e,kraft,at,'m2',emit,{owner:'player',direct:true,source:p,distance:d,contact,hofWaffe:quelle})
 else if(body?.fahrzeug){
  const schwer=b.art==='durchschlag'||b.art==='feierabend'
  wagen86(b,s,body.fahrzeug,kraft,schwer?'rocket':'m2',at,emit,null,false,quelle)
 }else if(body)emit({type:'impact',pos:at,mat:body.mat||'concrete',force:4})
}
function blitz(s,b,hit,kraft,hand,emit){
 let start=hit.victim
 if(!start||hit.contact?.zone==='shield')return
 const getroffen=new Set([start])
 while(getroffen.size<(hand?6:4)){
  const p=mitte(start)
  let ziel,d=5*reichweite(s.hof,b.art)
  for(const e of s.enemies){
   if(getroffen.has(e)||!active(s,e)||!fuss(e))continue
   const q=mitte(e),l=len(p,q)
   if(l<=d&&clear(s,p,q)){ziel=e;d=l}
  }
  if(!ziel)break
  const q=mitte(ziel)
  getroffen.add(ziel)
  spur(b,p,q,emit)
  kontakt(s,b,p,{victim:ziel,at:q,d},kraft,emit)
  start=ziel
 }
}
function flaeche(s,b,hit,v,hand,emit){
 if(!hit.body&&!hit.victim)return
 const h=s.hof,klebt=b.art==='kleister',r=(klebt?(hand?6:4):4.5)*reichweite(h,b.art)
 // Der Splitterursprung liegt vor der getroffenen Oberfläche.
 const p=add(hit.at,v,-.045)
 emit({type:'boom',pos:p,id:'grenade',klasse:klebt?1:2,ball:klebt?.72:2.6})
 for(const e of s.enemies){
  if(!active(s,e))continue
  const q=mitte(e),d=len(p,q)
  if(d>r||!clear(s,p,q))continue
  if(klebt)e.kleisterBis=h.zeit+3
  if(e===hit.victim)continue
  const schaden=Math.ceil((klebt?95:345*(1-d/r))*wirkung(h,b.art))
  schaden86(b,s,e,schaden,q,'grenade',emit,{owner:'player',source:p,environment:true,
   explosive:true,druck:schaden,hofWaffe:'posten_'+b.art})
 }
 if(klebt&&hand){
  const boden=wall(s,p,{x:0,y:-1,z:0},2.5)
  if(boden.body&&!boden.body.fahrzeug)(h.kleisterDach??=[]).push({p:{...boden.at,y:boden.at.y+.04},r,bis:h.zeit+3})
 }
}
export function kleisterSchritt(s){
 const h=s.hof,f=h.kleisterDach
 if(!f)return
 for(let i=f.length-1;i>=0;i--){
  const {p,bis}=f[i]
  if(h.phase!=='welle'||bis<=h.zeit){f.splice(i,1);continue}
  for(const e of s.enemies)if(active(s,e)&&Math.abs(e.y-p.y)<1&&dist(p,e)<=f[i].r&&clear(s,p,mitte(e)))e.kleisterBis=h.zeit+3
 }
 if(!f.length)delete h.kleisterDach
}
function schuss(s,b,a,p,v,hand,geladen,emit){
 const m=dachtypen[b.art],r=(hand?m.hand:m.radius)*reichweite(s.hof,b.art)
 const hit=aimHit(s,p,v,r)
 if(b.art==='feierabend'&&hit.d<8){a.gesperrt=s.hof.zeit+.35;return false}
 b.rest--
 a.schuss=s.hof.zeit
 if(hand)s.stats.shots++
 sound(emit,m.ton,p)
 const kraft=(geladen?620:hand&&b.art==='tacker'?58:m.schaden)*wirkung(s.hof,b.art)
 spur(b,p,hit.at,emit)
 kontakt(s,b,p,hit,kraft,emit)
 if(b.art==='aktenwolf'){
  // Acht weitere Strahlen in einer zur Blickachse senkrechten Scheibe.
  const rechts=vec(b.yaw+Math.PI/2),oben=vec(b.yaw,b.pitch+Math.PI/2)
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4,w=Math.tan((hand?3.5:7)*Math.PI/180)*(i%2?.52:1)
   const q=add(add(v,rechts,w*Math.cos(t)),oben,w*Math.sin(t)),l=Math.hypot(q.x,q.y,q.z)
   const teil=aimHit(s,p,{x:q.x/l,y:q.y/l,z:q.z/l},r)
   if(i%2===0)spur(b,p,teil.at,emit)
   kontakt(s,b,p,teil,kraft,emit)
  }
 }else if(b.art==='kurzschluss')blitz(s,b,hit,kraft,hand,emit)
 else if(b.art==='kleister'||b.art==='feierabend')flaeche(s,b,hit,v,hand,emit)
 return true
}

// Zeitüberhang bei Dauerfeuer erhält den Takt auch bei 30 Hz. Die
// zweite Granate hat ihre eigene Freigabe und behält die Schussrichtung.
export function dachSchritt(s,b,delta,aus,emit){
 const h=s.hof,t=h.zeit,m=dachtypen[b.art],a=dachstand(h,b),hand=h.mg83===b
 const rest=b.zeit-delta
 b.zeit=Math.max(0,rest)
 const i=a.abzug
 a.abzug=null
 if(aus||!b.rest){
  loslassen(h,b)
  a.folge=null
  return
 }
 const p=muendung(b)
 if(a.folge){
  if(t+1e-7>=a.folge.ab){
   schuss(s,b,a,p,a.folge.v,true,false,emit)
   a.folge=null
  }
  return
 }
 let geladen=false
 if(hand){
  if(!i)return
  if(b.art==='feierabend'&&!i.feuer&&!i.druck){
   a.gesperrt=aimHit(s,p,vec(b.yaw,b.pitch),8).d<8?t+.1:0
   return
  }
  if(b.art==='durchschlag'){
   if(i.feuer){
    if(!b.zeit)a.laden??=t
    return
   }
   if(a.laden==null&&!i.druck)return
   geladen=a.laden!=null&&t-a.laden>=.6-1e-6
   a.laden=null
  }else if(!i.feuer&&!i.druck)return
 }else{
  if(a.ziel&&!erreichbar(s,b,p,a.ziel))a.ziel=null
  if(!a.ziel&&t+1e-6>=a.suche){
   a.ziel=suche(s,b,p)
   a.suche=t+.1
   a.bereit=t+.2
  }
  if(!a.ziel){a.anlauf=0;return}
  const q=mitte(a.ziel)
  b.yaw=face(p,q);b.pitch=neigung(p,q)
  if(t+1e-6<a.bereit)return
 }
 if(b.zeit>1e-7)return
 if(b.art==='rotation'&&t-a.schuss>.5){
  a.serie=0
  if(!hand){
   if(!a.anlauf){a.anlauf=t+.3;sound(emit,'hofTurm',p)}
   if(t+1e-6<a.anlauf)return
  }
 }
 a.anlauf=0
 const v=vec(b.yaw,b.pitch)
 if(!schuss(s,b,a,p,v,hand,geladen,emit))return
 const takt=(hand&&b.art==='tacker'?.12:m.takt)/feuerrate(h,b.art)
 b.zeit=Math.max(0,takt+(rest> -delta?rest:0))
 if(b.art==='rotation'&&++a.serie>=(hand?60:36)){
  b.zeit=1;a.serie=0
 }
 if(hand&&b.art==='feierabend'&&b.rest)a.folge={ab:t+.18,v}
}
