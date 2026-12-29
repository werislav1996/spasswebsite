import {posten88,klang88} from './werkhof-posten88.js'
import {rang86,vorrat86,grad86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
// Gefecht und Logistik der mobilen Posten. Nur der Posten selbst ist Teil
// des Spielstands. Projektile, Ablenkungen und Fahrten enden mit der Welle.
import {aktiv85} from './werkhof-posten85.js'
import {active} from './combat.js'
import {igniteTarget} from './wirkung.js'
import {blastDamage} from './environment.js'
import {angle,clamp,clear,dist,eyes,face,len,smokeFree,sound,vec,wall} from './space.js'
import {kreuzung} from './werkhof-fahrzeuge.js'
import {deckungNeu,module82} from './werkhof-basis82.js'
import {posten84,sperrbereich} from './werkhof-posten84.js'
import {wetterlage} from './werkhof-wetter82.js'

const oben=(p,y)=>({x:p.x,z:p.z,y:p.y+y})
const brust=e=>oben(e,1.06-(e.duck||0))
const luft=e=>e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85
const sichtbar=(s,a,b,id=null)=>clear(s,a,b,.03,false,id)&&smokeFree(s,a,b)
const anlage=(b,pos,end)=>{
 b.yaw=face(pos,end)
 b.pitch=Math.atan2(end.y-pos.y,dist(pos,end))
}
const ablauf=new WeakMap()
export const bewegung84=b=>ablauf.get(b)
function einsetzen(h,b,emit,ton,pos,ziel){
 b.rest--
 b.zeit=posten84[b.art].takt??.3
 ablauf.set(b,{ab:h.zeit,ziel})
 sound(emit,ton,pos)
}

function turm(s,b,emit){
 const h=s.hof,m=posten84[b.art],feuer=b.art==='flamme',p=oben(b,feuer?1.28:1.52)
 let ziel,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||luft(e))continue
  const at=brust(e),d=len(at,p)
  if(d>m.radius)continue
  const punkte=rang86(b,e,d,d-(e.auftrag?15:0)-(e.markiert83>h.zeit?8:0)+(feuer&&e.burn?18:0))
  if(punkte>=wert||!sichtbar(s,p,at))continue
  ziel=e;wert=punkte
 }
 if(!ziel){
  b.yaw=angle((b.grundwinkel||0)+.76*Math.sin(h.zeit*1.25))
  b.pitch=0
  return
 }
 const end=brust(ziel)
 anlage(b,p,end)
 if(!feuer){
  einsetzen(h,b,emit,'hofTurm',p,end)
  emit({type:'hostile',id:'steinwaechter',pos:p,end,time:s.t})
  schaden86(b,s,ziel,52,end,'m2',emit,{owner:'player',direct:true,hofWaffe:'posten_turm',source:p})
  return
 }
 const dir=vec(b.yaw,b.pitch),anschlag=wall(s,p,dir,m.radius).at
 einsetzen(h,b,emit,'hofFlamme',p,anschlag)
 // Der Strahl wird von den gleichen Wänden begrenzt wie seine Darstellung.
 for(const e of s.enemies){
  if(!active(s,e)||luft(e))continue
  const at=brust(e),d=len(at,p)
  if(d>m.radius||((at.x-p.x)*dir.x+(at.y-p.y)*dir.y+(at.z-p.z)*dir.z)<d*.96||!sichtbar(s,p,at))continue
  schaden86(b,s,e,18,at,'flamer',emit,{owner:'player',source:p,thermal:true,brand:true,environment:true,hofWaffe:'posten_flamme'})
  if(e.hp>0)igniteTarget(s,e,{id:'flamer',kind:'fire'},p,emit,at)
 }
}

function rakete(s,b,emit){
 const h=s.hof,p=oben(b,1.46)
 let ziel,end,wert=Infinity
 for(const v of h.wagen){
  if(!v.hp||v.front==='Luft')continue
  const at=oben(v,1.12),d=len(at,p),punkte=rang86(b,v,d,d-(v.kind==='tank'||v.kind==='apc'?30:0))
  if(d<8||d>posten84.rakete.radius||punkte>=wert||!sichtbar(s,p,at,v.id))continue
  ziel=v;end=at;wert=punkte
 }
 if(!ziel)return
 anlage(b,p,end)
 einsetzen(h,b,emit,'hofRakete',p,end)
 const flug=h.raketen84??=[]
 flug.push({b,pos:p,id:ziel.id,rest:posten84.rakete.radius+6,v:vec(b.yaw,b.pitch)})
}

// Der Flug folgt dem Fahrzeug. Jeder Teil des Wegs wird gegen aktuelle
// Geometrie geprüft, auch nach dem Verlust des ursprünglich erfassten Ziels.
export function raketenSchritt84(s,dt,emit){
 const h=s.hof,g=h.raketen84
 if(!g?.length)return
 if(h.phase!=='welle'){g.length=0;return}
 for(let i=g.length-1;i>=0;i--){
  const r=g[i],v=h.wagen.find(v=>v.id===r.id&&v.hp>0)
  if(v){
   const ziel=oben(v,1.12),d=len(r.pos,ziel)
   if(d>.001)r.v={x:(ziel.x-r.pos.x)/d,y:(ziel.y-r.pos.y)/d,z:(ziel.z-r.pos.z)/d}
  }
  const q=wall(s,r.pos,r.v,Math.min(dt*58,r.rest))
  r.pos=q.at;r.rest-=q.d
  if(!q.body&&r.rest>1e-6)continue
  g.splice(i,1)
  if(!q.body)continue
  if(q.body.fahrzeug)wagen86(r.b,s,q.body.fahrzeug,435,'rocket',q.at,emit,null,false,'posten_rakete')
  sound(emit,'explode',q.at)
  emit({type:'boom',pos:q.at,id:'rocket',klasse:3,ball:2.1})
  blastDamage(s,q.at,emit,3.6)
 }
}

function mine(s,b,emit){
 const p=oben(b,.37),winkel=b.grundwinkel||0
 let aktiv=false
 for(const e of s.enemies){
  if(!active(s,e)||luft(e)||Math.abs(e.y-b.y)>.85||dist(e,b)>posten84.claymore.radius||
     Math.abs(angle(face(b,e)-winkel))>Math.PI/4)continue
  const at=brust(e)
  if(!clear(s,p,at))continue
  if(!aktiv){
   aktiv=true
   einsetzen(s.hof,b,emit,'hofClaymore',p)
   emit({type:'boom',pos:p,klasse:2,id:'grenade',ball:1.22})
  }
  const druck=Math.round(230-16*dist(e,b))
  schaden86(b,s,e,druck,at,'grenade',emit,{owner:'player',source:p,hofWaffe:'posten_claymore',explosive:true,environment:true,druck})
 }
}
function zaun(s,b,emit){
 const p=oben(b,.94)
 let aktiv=false
 for(const e of s.enemies){
  if(!active(s,e)||luft(e)||!sperrbereich(b,e,.31)||!clear(s,p,brust(e)))continue
  if(!aktiv){
   einsetzen(s.hof,b,emit,'hofZaun',p);aktiv=true
   emit({type:'flash',pos:p,mark:true})
  }
  e.stun=Math.max(e.stun,s.t+(e.kind==='boss'?.24:.72))
  e.sabotage=e.wind=0;e.markiert83=s.hof.zeit+1.1
 }
}
function täuschen(s,b,emit){
 const p=oben(b,1.34)
 let ziel,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||luft(e)||e.koederBis84||e.kind==='boss'||e.burn||e.stun>s.t||Math.abs(e.y-b.y)>1)continue
  const d=dist(e,b),rang=rang86(b,e,d)
  if(d>=posten84.koeder.radius||rang>=wert||!sichtbar(s,eyes(e),p))continue
  ziel=e;wert=rang
 }
 if(!ziel)return
 einsetzen(s.hof,b,emit,'hofKoeder',p,brust(ziel))
 ziel.koederBis84=s.t+2;ziel.sabotage=ziel.wind=ziel.erfasst=0
 ziel.koederOrt84=p
}
export function getäuscht84(s,e,dt){
 if(!(e.koederBis84>s.t))return false
 const d=angle(face(e,e.koederOrt84)-e.yaw)
 e.yaw+=clamp(d,-dt*5,dt*5)
 e.walk=e.sabotage=e.wind=e.erfasst=0;e.visible=false;e.raise=s.t
 return true
}

function flutlicht(s,b,emit){
 const h=s.hof
 if(wetterlage(h).nacht<.4)return
 const p=oben(b,2.52)
 let an=false
 function beleuchten(e,at){
  if(len(at,p)>posten84.flutlicht.radius||Math.abs(angle(face(p,at)-(b.grundwinkel||0)))>Math.PI/3||
    !sichtbar(s,p,at,e.box?e.id:null))return
  an=true;e.markiert83=h.zeit+3.5
 }
 for(const e of s.enemies)if(active(s,e))beleuchten(e,brust(e))
 for(const v of h.wagen)if(v.hp>0)beleuchten(v,oben(v,1.12))
 if(an)einsetzen(h,b,emit,'hofFlutlicht',p)
}

const paket={tacker:24,aktenwolf:5,durchschlag:4,kleister:3,rotation:60,kurzschluss:5,feierabend:3,
 zwilling:62,kanone:20,salve:6,panzerabwehr:2,ciws:100,fern:36,wache:9,mg:24,flak:8,granat:2,turm:16,rakete:1,flamme:6,schrot:5,praezision:4,minigun:60,moerser:1,abfang:2}
function versenden(s,b,emit){
 const h=s.hof,reparatur=b.art==='reparatur',p=oben(b,reparatur?1.76:.72)
 let ziel,wert=1,gestört=false
 for(const a of h.versorgung.bauten){
  if(a===b||!aktiv85(h,a)||a.y!==b.y||dist(a,b)>posten84[b.art].radius)continue
  const m=module82[a.art],defekt=reparatur&&a.ausBis83>h.zeit
  if(!defekt&&(reparatur?!m.höhe||!a.rest:!paket[a.art]))continue
  const anteil=defekt?-1:a.rest/vorrat86(a)
  if(anteil>=wert)continue
  const end=oben(a,reparatur?Math.min(1.75,m.höhe??1.14):.85)
  // Eine Schutzplatte blockiert die Strahlen zu ihrem eigenen Mittelpunkt.
  // Nur bis zum sichtbaren Rand der Platte fahren.
  const treffer=m.höhe?wall(s,p,vec(face(p,end),Math.atan2(end.y-p.y,dist(p,end))),len(p,end)).body:null
  if(m.höhe?treffer&&treffer.b!==a:!clear(s,p,end))continue
  wert=anteil;ziel=a;gestört=defekt
 }
 if(!ziel)return
 const max=vorrat86(ziel)
 if(gestört)delete ziel.ausBis83
 else ziel.rest=Math.min(max,ziel.rest+Math.ceil((reparatur?45:paket[ziel.art])*(1+.18*grad86(b))))
 einsetzen(h,b,emit,reparatur?'hofReparatur':'hofFoerderer',p,oben(ziel,reparatur?1.4:.85))
}

export function abwehr84(s,b,emit){
 switch(b.art){
  case 'turm':case 'flamme':return turm(s,b,emit)
  case 'rakete':return rakete(s,b,emit)
  case 'claymore':return mine(s,b,emit)
  case 'zaun':return zaun(s,b,emit)
  case 'koeder':return täuschen(s,b,emit)
  case 'flutlicht':return flutlicht(s,b,emit)
  case 'reparatur':case 'foerderer':return versenden(s,b,emit)
 }
}

// Beide Seiten erhalten einen Schalter. Ein anderer Posten oder eine
// Wand zwischen Auge und Schalter verhindert die Fernbedienung.
export function torFokus84(s,b){
 const p=s.p,f=vec(b.grundwinkel||0),seite=(p.x-b.x)*f.x+(p.z-b.z)*f.z<0?-1:1
 const target={x:b.x+seite*f.x*.33,y:b.y+1.32,z:b.z+seite*f.z*.33}
 return aktiv85(s.hof,b)&&b.rest&&Math.abs(b.y-p.y)<=.5&&dist(p,b)<=2.2&&clear(s,eyes(p),target)
}
function wagenImTor(h,b){
 const quer=Math.abs(b.grundwinkel)===Math.PI/2,w=quer?.27:1,d=quer?1:.27
 const tor={left:b.x-w,right:b.x+w,back:b.z-d,front:b.z+d,low:b.y,high:b.y+module82[b.art].höhe}
 return h.wagen.some(v=>v.hp>0&&kreuzung(tor,v.box,.05))
}
export function schalten84(s,b,emit){
 const h=s.hof
 if(!aktiv85(h,b)||!b.rest)return
 if(b.offen84&&((h.soldaten87||[]).some(e=>e.hp>0&&sperrbereich(b,e,.4))||sperrbereich(b,s.p)||wagenImTor(h,b)||s.enemies.some(e=>active(s,e)&&sperrbereich(b,e,.49)))){
  h.meldung=(module82[b.art]?.kurz||'Schiebetor')+' · Durchgang belegt';h.warnBis=h.zeit+1.4
  return
 }
 b.offen84=!b.offen84
 ablauf.set(b,{ab:h.zeit})
 h.bauNr=(h.bauNr||0)+1
 deckungNeu(h)
 sound(emit,posten88[b.art]?klang88(b.art):b.art==='schleuse'?'hofSchleuse87':b.art==='poller'?'hofPoller86':b.art==='festungstor'?'hofFestungstor86':'hofSchiebetor',oben(b,1))
}
