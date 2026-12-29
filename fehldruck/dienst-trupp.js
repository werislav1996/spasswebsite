import {einsatzbereit as mobil} from './impact-pose.js'
import {wachbetrieb} from './trainingsart.js'
import {role,emptyHanded,duty,feldposten as posten} from './dienst.js'
import {freieSchussbahn,freieSicht,wolkenfrei} from './dienst-sicht.js'
import {callGuard} from './dienst-einsatz.js'
import {detach,reserved} from './dienst-wege.js'
import {impact} from './environment.js'
import {floorAt} from './layout.js'
import {add,angle,clamp,clear,dist,eyes,face,len,path,sound,stand,vec,wall} from './space.js'

const copy=({x,y,z})=>({x,y,z})
const eye=q=>({x:q.x,y:q.y+1.48,z:q.z})
const available=e=>e.hp>0&&mobil(e)&&!e.burn&&!e.escaped&&!e.resigned&&!e.drillAbsent&&!e.onCall
const ground=(s,p)=>Math.abs(floorAt(p.x,p.z,p.y,s)-p.y)<.27&&stand(s,p.x,p.y,p.z,.36)
const atLoad=new WeakMap()
export function startDuty(s){
 if(!atLoad.has(s))atLoad.set(s,s.t)
 return atLoad.get(s)
}

// Nur tatsächliche Marschbefehle vergleichen. Ein Funker, der gerade
// meldet, oder eine Wache an der Klinke kann die Spitze nicht reservieren.
export function staffeln(s,befehle,dt,emit,order){
 if(!befehle.length)return
 for(const q of befehle){
  const {e,ziel}=q,art=duty(e,s)
  const deckt=art===posten.heavy||art===posten.riegel||art===posten.ausguck||e.kind==='sniper'
  const hinten=deckt||e.kind==='radio'
  if(hinten)q.tempo=Math.min(q.tempo,deckt?1.62:1.84)
  if(e.shield)q.tempo=Math.min(q.tempo,1.95)
  // Kurzer freier Weg zuerst. Im Bereich einer Tür geht der Schild
  // vor, während schwere Waffen und Funk den Rückraum sichern.
  q.rang=len(e,ziel)+(e.stall>.2||e.wegGesperrt?12:0)+
   (hinten?8:e.shield?-3:art===posten.breach||art===posten.nahschutz?-.6:0)
 }
 befehle.sort((a,b)=>a.rang-b.rang||a.e.id-b.e.id)
 const spitzen=[]
 for(const q of befehle){
  const {e,ziel}=q
  if(!available(e)||e.stun>s.t||e.board){
   e.walk=0;q.danach?.(s,e,ziel)
   continue
  }
  const folgt=spitzen.some(v=>Math.abs(v.e.y-e.y)<1.2&&Math.abs(v.ziel.y-ziel.y)<1.2&&
   dist(v.e,e)<11&&dist(v.ziel,ziel)<5)
  const tempo=folgt?Math.min(q.tempo,1.45+.09*(e.id%3)):q.tempo
  order(s,e,ziel,tempo,dt,emit)
  if(!folgt&&e.walk>1.65)spitzen.push(q)
  q.danach?.(s,e,ziel)
 }
}

// Das Ziel stammt aus einer bestätigten Sichtprobe. Auch die Dauer eines
// Deckungsaufenthalts bleibt an diesem Ort, wenn Martin im Verborgenen läuft.
export function observe(s,e){
 const p=s.p
 if(!e.linger||dist(p,e.linger)>1.9||Math.abs(p.y-e.linger.y)>.8||s.t-e.lastSeen>3.5)
  e.linger={...copy(p),since:s.t}
 e.lastEdge={...eyes(p),at:s.t}
 if(s.op==='tower'&&e.group===1&&e.kind==='radio'&&p.y<.55)
  e.lobbyRoute=p.x<20?'loge':p.x>38?'technik':'teppich'
}
export function announceRoute(s,e,emit){
 if(s.op!=='tower'||!e.lobbyRoute||s.flags.routeReported)return
 const text={loge:'Er ist in der Loge!',technik:'Er ist bei der Technik!',teppich:'Er nimmt den Teppich!'}[e.lobbyRoute]
 if(!text)return
 s.flags.routeReported=true;callGuard(e,text,emit)
}
export function clearLane(s,e){
 const goal=e.visible?s.p:e.lastEdge||e.goal
 if(goal&&!freieSchussbahn(s,e,eyes(e),goal===e.lastEdge?goal:eyes(goal)))return false
 // Salven auf nahezu derselben Achse verbrauchen denselben Winkel.
 const bearings=[]
 for(const q of s.enemies){
  if(q===e||!q.wind||!available(q)||q.kind==='melee'||emptyHanded(q)||!q.aim||Math.abs(e.y-q.y)>5.2)continue
  const a=face(q.aim,q)
  if(!bearings.some(b=>Math.abs(angle(b-a))<.72))bearings.push(a)
 }
 return bearings.length<(s.difficulty==='hard'?3:2)||!!goal&&bearings.some(b=>Math.abs(angle(b-face(goal,e)))<.72)
}
export function suppress(s,e,job,emit){
 const edge=e.lastEdge,t=s.t
 if(!edge||e.visible||e.wind||t<e.shot||e.reload>t||e.ammo===0||!job?.id||
    !(e.edge||job.id==='lmg'||e.support)||t-edge.at<.24||t-edge.at>1.75||
    e.heldAt>=edge.at||dist(e,edge)>job.range||!clearLane(s,e))return false
 // Eine geschlossene Tür quer vor dem Trupp ist keine freie Schusslinie.
 if(!freieSicht(s,eyes(e),edge,false,null,1.1))return false
 e.heldAt=t;e.suppressing=true;e.aim=copy(edge);e.burstLeft=0
 e.raise=t;e.wind=Math.max(t+job.ready,s.nextAttack||0);s.nextAttack=e.wind+.21
 callGuard(e,'Sperrfeuer an der Kante!',emit)
 return true
}

function roomToDodge(s,q){
 for(let i=0;i<8;i++){
  const v=vec(i*Math.PI/4)
  let free=true
  for(let n=1;n<=10;n++)if(!ground(s,add(q,v,n*.4))){free=false;break}
  if(free)return true
 }
 return false
}
function unsafe(s,e,q){
 return s.transit||s.op==='tower'&&s.flags.lift&&s.t<(s.liftExitAt||0)+4||
  s.op==='tower'&&Math.abs(q.x-29)<3.6&&q.z<7||Math.abs(q.y-e.y)>.55||dist(e,q)<7||dist(e,q)>15||
  s.enemies.some(o=>available(o)&&len(o,q)<5.4)||!ground(s,q)||!roomToDodge(s,q)||
  !wolkenfrei(s,eyes(e),eye(q))
}
function launch(s,e,q){
 if(unsafe(s,e,q))return
 const a=eyes(e),time=.94,duration=time/16
 const vx=(q.x-a.x)/time,vz=(q.z-a.z)/time,vy=(q.y+.09-a.y)/time+7.5*time
 let prev=a
 // Die Parabel muss auch über der Deckung unter der Decke bleiben.
 for(let i=1;i<=16;i++){
  const t=i*duration,next={x:a.x+vx*t,y:a.y+(vy-7.5*t)*t,z:a.z+vz*t}
  if(!clear(s,prev,next,0))return
  prev=next
 }
 return {...a,vx,vy,vz,born:s.t,bounces:0,item:'guardGrenade',owner:'guard',shooter:e.id}
}
function breachTarget(s,e){
 if(!e.goal||dist(e,e.goal)<.3)return
 const dir=vec(face(e,e.goal)),hit=wall(s,{...copy(e),y:e.y+1.07},dir,1.85)
 return hit.body?.kind==='fuellung'&&hit.body.damageId?hit:null
}
function begin(s,e,kind,target,duration,text,emit){
 detach(s,e);e.walk=0;e.route=[];e.think=0
 e.tactic={kind,target:copy(target),start:s.t,until:s.t+duration};e.signalAt=s.t
 callGuard(e,text,emit)
 emit({type:'watch',action:kind,attacker:e.id,pos:copy(e)})
 return true
}
export function cancelTactic(s,e){
 if(e.tactic?.kind==='grenade')e.throwAt=s.t+8
 delete e.tactic;delete e.suppressing
}
export function manoeuvre(s,e,dt,emit,order,position){
 const t=s.t,r=role(e,s),a=e.tactic
 if(s.duel||!wachbetrieb(s)||e.kind==='boss'||e.wind||e.reload>t||e.withdrawUntil>t||e.ammo===0||emptyHanded(e)){
  if(a)cancelTactic(s,e)
  return false
 }
 if(a){
  const q=a.target
  if(a.kind==='advance'||a.kind==='relocate'){
   if(t>=a.until||dist(e,q)<.43||!ground(s,q)||e.stall>.46){cancelTactic(s,e);return false}
   order(s,e,q,a.kind==='advance'?2.82:3.06,dt,emit);return true
  }
  e.walk=0;e.yaw+=clamp(angle(face(e,q)-e.yaw),-dt*5,dt*5)
  if(t<a.until)return true
  cancelTactic(s,e)
  if(a.kind==='breach'){
   const hit=breachTarget(s,e)
   if(hit&&hit.body.damageId===a.door){
    impact(s,hit,{id:'doorKick'},emit)
    e.route=[];e.think=0;e.shot=Math.max(e.shot,t+.39)
   }
  }else if(a.kind==='grenade'&&t-startDuty(s)>3.5){
   const shell=launch(s,e,q)
   if(shell){
    s.projectiles.push(shell);e.throwAt=t+17;e.shot=t+1.1
    sound(emit,'throw',copy(e))
   }
  }
  return true
 }
 if(e.wing||e.edge||e.support||t<(e.planAt||0))return false
 e.planAt=t+.19
 // Die feste Glasfront ist ein hörbarer Ort. Bei einem Durchbruch
 // ohne Sichtkontakt führt der Weg um den Tisch zum Westbüro.
 if(s.op==='tower'&&e.id===13&&!e.officeHeard&&e.group===3&&e.y===10&&
    s.damage?.['sprung-20']?.level&&t-s.damage['sprung-20'].at<2.8&&dist(e,{x:23.6,z:5.9})<8){
  e.officeHeard=true
  const q={x:19.7,y:10,z:5.92},route=path(s,e,q,100)
  if(route.length&&dist(q,route.at(-1))<.8&&!reserved(s,e,q)){
   return begin(s,e,'advance',q,2.95,'Ich gehe durchs Büro!',emit)
  }
 }
 if((r==='breach'||r==='elite')&&!e.visible){
  const hit=breachTarget(s,e)
  if(hit){
   begin(s,e,'breach',hit.at,.88,'Tür auf, zurücktreten!',emit)
   e.tactic.door=hit.body.damageId;return true
  }
 }
 if(e.state!=='combat')return false
 if((r==='grenadier'||r==='elite'&&e.posten==='villa/Bibliotheksflügel Ost')&&s.difficulty!=='easy'&&t-startDuty(s)>3.5&&
   t>=(e.throwAt||0)&&e.linger&&t-e.linger.since>=3.6&&!e.visible&&
   t-e.lastSeen>.43&&t-e.lastSeen<2.3&&e.lastEdge&&t-e.lastEdge.at<2.3&&
   !s.projectiles.some(q=>q.item==='guardGrenade')&&!s.enemies.some(o=>o.tactic?.kind==='grenade'||o.throwAt>t)){
  const target={x:e.lastEdge.x,y:e.linger.y,z:e.lastEdge.z}
  if(launch(s,e,target))return begin(s,e,'grenade',target,1.08,'Granate, weg von der Deckung!',emit)
 }
 if(!e.visible)return false
 if(s.sw&&e.kind==='sniper'&&e.attacks>0&&e.shot>t+.6&&e.letzterWechsel!==e.attacks){
  e.letzterWechsel=e.attacks
  const deckung=position(s,e,true),q=deckung||position(s,e,false,true)
  if(q&&dist(q,e)>.86&&dist(q,e.home)<6.4&&dist(q,s.p)>5){
   e.cover=deckung;e.flank=null;e.peekAt=t+1.67
   return begin(s,e,'relocate',q,1.67,'Ich wechsle die Stellung!',emit)
  }
 }
 if(s.op==='tower'&&e.kind==='sniper'&&e.attacks>0&&!e.relocated){
  e.relocated=true
  for(const q of [{x:36,y:15,z:9},{x:29,y:15,z:4},{x:31,y:15,z:8}]){
   if(!ground(s,q)||reserved(s,e,q)||e.goal&&dist(e.goal,q)<4.1)continue
   const route=path(s,e,q,95)
   if(route.length&&dist(route.at(-1),q)<.77)return begin(s,e,'relocate',q,2.9,'Ich wechsle den Lüfter!',emit)
  }
 }
 if((r==='assault'||r==='elite')&&e.shot>t+.64&&e.attacks>0&&dist(e,s.p)>9&&!(e.advanceAt>t)&&
    s.enemies.some(o=>o!==e&&o.group===e.group&&o.hp&&o.visible&&o.wind&&dist(o,e)<12)){
  const q=position(s,e,true)
  if(q&&dist(q,s.p)<dist(e,s.p)-.15){
   e.advanceAt=t+7;return begin(s,e,'advance',q,1.32,'Deck mich, ich rücke vor!',emit)
  }
 }
 return false
}
export function retreatSmoke(s,e,emit){
 if(e.smoked||s.clouds.length>=8||s.duel||s.practice||s.difficulty==='easy'||
    !['leader','elite','heavy','grenadier'].includes(role(e,s))||e.hp>34||!e.visible)return
 const a={...copy(e),y:e.y+.9},q=add(a,vec(face(e,e.goal)),.77)
 if(!clear(s,a,q))return
 e.smoked=true
 s.clouds.push({...q,until:s.t+2.95})
 callGuard(e,'Rauch, wir gehen zurück!',emit);sound(emit,'steam',q)
}
