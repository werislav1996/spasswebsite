import {gefahr,geschuetzt,gefahrBlick} from './dienst-schutz.js'
import {einsatzbereit as mobil,haende} from './impact-pose.js'
import {reserved,detach} from './dienst-wege.js'
import {rank,emptyHanded} from './dienst.js'
import {callGuard} from './dienst-einsatz.js'
import {angle,vec,add,clamp,dist,eyes,face,clear,move,stand,wall,smokeFree,sound} from './space.js'
import {floorAt} from './layout.js'
import {erreicht,spur} from './swiss-verfolgung.js'
import {gang} from './swiss-wege.js'

const copy=({x,y,z})=>({x,y,z})
const awake=e=>e&&e.hp>0&&!e.resigned&&!e.escaped&&!e.drillAbsent&&!e.onCall&&e.state!=='flee'
const free=(s,q)=>stand(s,q.x,q.y,q.z,.34,1.79)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.27
const connect=(s,e,q)=>Math.abs(e.y-q.y)<.6&&clear(s,eyes(e),eyes(q))&&smokeFree(s,e,q)
const event=(emit,e,action,q)=>emit({type:'watch',action,attacker:e.id,partner:q?.id,pos:copy(e)})

// Ein Paar belegt höchstens zwei Plätze. Bei einem Treffer, Absturz oder
// an einer zu engen Ecke lösen beide ihren Griff noch im selben Schritt.
export function releasePair(s,e){
 const a=e.rescuedBy==null?e:s.enemies[e.rescuedBy]
 if(a.assisting==null)return
 const b=s.enemies[a.assisting]
 delete b.rescuedBy;delete a.assisting;delete a.aidGoal;delete a.aidUntil;delete a.behandlung
 a.think=b.think=0;a.route=[];b.route=[]
}
const bereit=e=>awake(e)&&!e.schlaf&&!e.wecken&&!e.board&&!e.einsatz&&!e.burn&&!e.ko&&!e.verschüttet&&!e.impact?.pistol&&(!e.impact||e.impact.posture==='stand')
function refuge(s,b){
 let best=-Infinity,p=null
 const blick=gefahrBlick(s,b),threat=blick||s.p
 for(const turn of [0,.61,-.61,1.28,-1.28,1.53,-1.53])for(const d of [3.25,2.14]){
  const q=add(b,vec(face(threat,b)+turn),d)
  if(!free(s,q)||reserved(s,b,q)||!clear(s,{...b,y:b.y+.4},{...q,y:q.y+.4}))continue
  const hinter=add(q,vec(face(q,b)),.62)
  if(gefahr(s,q)||gefahr(s,hinter)||!free(s,hinter))continue
  const safe=blick&&geschuetzt(s,blick,q,true)
  const schutz=safe&&geschuetzt(s,blick,hinter,true)?20:safe?12:0
  const score=schutz+dist(q,threat)-Math.abs(turn)+(b.cover?-.3*dist(b.cover,q):0)
  if(score>best){best=score;p=q}
 }
 return p
}
export function startAid(s,b,emit){
 if(s.armory!==5||s.practice||!bereit(b)||b.kind!=='guard'||b.hp<=0||b.hp>28||b.aidAt!=null||b.shield||dist(b,s.p)<4.2)return
 // Im Nahkampf ist der Weg zum Verwundeten unsicher. Eine Wache bleibt
 // nach Möglichkeit im Feuerschutz, während eine zweite zu ihm läuft.
 let a=null,best=4.75
 for(const q of s.enemies){
  if(q===b||!mobil(q)||haende(q)<2||q.burn||q.group!==b.group||!bereit(q)||q.hp<49||q.assisting!=null||q.rescuedBy!=null||q.kind!=='guard'||
    q.wind||q.shield||q.stun>s.t||q.reload>s.t||q.fetch||emptyHanded(q)||rank(q,s)?.leader||!connect(s,q,b))continue
  const score=dist(q,b)+(q.support?.until>s.t?.5:0)
  if(score<best){best=score;a=q}
 }
 if(!a)return
 const destination=refuge(s,b)
 if(!destination)return
 detach(s,a);detach(s,b)
 // Die letzte bestätigte Sichtlinie bleibt bis zum Ende der Bergung gültig.
 if(b.visible)b.goal=copy(s.p)
 b.visible=false;b.aidAt=s.t;b.rescuedBy=a.id;b.wind=0;b.burstLeft=0;b.walk=0
 a.assisting=b.id;a.aidGoal=destination;a.aidUntil=s.t+4.6;a.route=[];a.think=0
 // Ein abgebrochener Flankenlauf soll die Helfer nach der Bergung
 // nicht wieder zum alten Ziel führen.
 a.cover=b.cover=a.flank=b.flank=null
 a.signalAt=s.t;a.visible=false;a.state='combat';a.lastSeen=s.t;a.goal=copy(b.goal||b)
 delete a.support
 callGuard(a,'Ich hole ihn hier raus!',emit);event(emit,a,'rescue',b)
}
export function rescue(s,a,dt,emit,order){
 if(a.rescuedBy!=null){a.walk=0;return true}
 if(a.assisting==null)return false
 const b=s.enemies[a.assisting],d=dist(a,b),t=s.t
 if(!bereit(b)||!bereit(a)||!mobil(a)||haende(a)<2||b.vy||a.vy||a.aidUntil<t||dist(a,s.p)<2.2||
    d>5.5||!connect(s,a,b)||gefahr(s,a)||gefahr(s,b)||gefahr(s,a.aidGoal)){
  releasePair(s,a);return false
 }
 a.yaw=face(a,b);a.walk=0
 if(a.behandlung!=null){
  const blick=gefahrBlick(s,b)
  if(d>1.09||!blick||!geschuetzt(s,blick,a,true)||!geschuetzt(s,blick,b,true)){
   releasePair(s,a);return false
  }
  if(t-a.behandlung<1.15)return true
  // Wundversorgung beendet die Schonhaltung, ersetzt aber weder
  // Lebenspunkte noch verlorene Glieder oder Munition.
  b.verbandAt=t
  // Erst den Patienten aufstehen lassen, bevor der Helfer nachrückt.
  a.stun=Math.max(a.stun,t+.74)
  for(const k of ['limpUntil','shoulderUntil'])if(b[k]>t)b[k]=t
  event(emit,a,'bandaged',b)
 }else if(d>.88&&(b.wasDragged==null||d>1.09)){
  order(s,a,b,3.28,dt,emit);return true
 }
 const goal=a.aidGoal,last=copy(a)
 if(a.behandlung!=null||dist(a,goal)<.37){
  const blick=gefahrBlick(s,b)
  if(a.behandlung==null&&blick&&geschuetzt(s,blick,a,true)&&geschuetzt(s,blick,b,true)){
   a.behandlung=t;a.aidUntil=t+1.4;a.route=[];b.route=[];b.walk=0
   callGuard(a,'Halt still, ich verbinde dich!',emit);event(emit,a,'treat',b)
   return true
  }
  releasePair(s,a);a.cover=copy(a);b.cover=copy(b)
  b.stun=Math.max(b.stun,t+.36);a.shot=Math.max(t,a.stun)+.26
  event(emit,a,'sheltered',b);return true
 }
 order(s,a,goal,1.47,dt,emit)
 const v=vec(face(b,a)),draw=Math.min(dt*1.73,Math.max(0,dist(a,b)-.62))
 if(draw>0)move(s,b,draw*v.x,draw*v.z,.32)
 if(dist(a,b)>1.16||Math.abs(a.y-b.y)>.53||!clear(s,eyes(a),eyes(b))){
  Object.assign(a,last);releasePair(s,a);return false
 }
 b.wasDragged=t;b.push=0;b.wind=0;b.walk=0;b.yaw=face(b,a)+Math.PI
 a.yaw=face(a,b)
 return true
}

// Eine verletzte Wache ohne Rückhalt kann die Waffe ablegen. Die erste
// Torwache, die Führung und alle Einsatzträger bleiben am Posten.
export function morale(s,e,emit,disarm){
 if(s.sw||s.armory!==5||!e.id||e.kind!=='guard'||rank(e,s)||e.resigned||e.hp>21||e.hp<=0||e.wind||e.fetch||
   e.assisting!=null||e.rescuedBy!=null||e.hit<0||s.t-e.hit<.66||!e.visible||e.fleeUntil!=null||s.duel)return false
 if(s.enemies.some(q=>q!==e&&q.group===e.group&&awake(q)&&q.stun<=s.t&&dist(e,q)<8&&connect(s,e,q)))return false
 const d=dist(e,s.p)
 if(d>12||!emptyHanded(e)&&d>5.8)return false
 const route=refuge(s,e)
 disarm(s,e,emit);e.wind=0;e.reload=0;e.walk=0;e.aim=null;e.route=[];e.think=0;e.burstLeft=0
 if(route&&e.id%2===0&&d>2.85){
  e.state='flee';e.fleeUntil=s.t+3.3
  const far=add(e,vec(face(e,route)),7)
  e.escapeGoal=free(s,far)&&clear(s,eyes(e),eyes(far))?far:route
  callGuard(e,'Weg hier!',emit);event(emit,e,'flee')
 }else surrender(s,e,emit)
 return true
}
function surrender(s,e,emit){
 e.resigned=true;e.resignedAt=s.t;e.state='flee';e.visible=false;e.walk=0
 e.yaw=face(e,s.p);delete e.escapeGoal
 callGuard(e,'Nicht schiessen, ich gebe auf!',emit);event(emit,e,'surrender')
}
export function escape(s,e,dt,emit,order){
 if(!e.escapeGoal)return false
 if(dist(e,e.escapeGoal)<.53||e.fleeUntil<s.t){
  // Der Rückzug endet an diesem Ort. Ein Gang hinter eine Wand oder ein
  // Abstand zum Spieler ist kein Ausgang aus der Spielwelt.
  surrender(s,e,emit)
  return true
 }
 order(s,e,e.escapeGoal,4.14,dt,emit)
 e.yaw=face(e,e.escapeGoal)
 return true
}

// Der Schirm wird zwischen Schützen und Nachrücker geführt. Die
// bereits vorhandene Schildfläche fängt Geschosse entlang dieser Linie.
export function screen(s,e,dt,emit,order){
 if(!e.shield||e.kind!=='shield'||!e.visible||e.wind||s.armory!==5||dist(s.p,e)<3.2)return false
 if(!(e.screenUntil>s.t)){
  delete e.escorting
  if(e.screenAt>s.t)return false
  e.screenAt=s.t+1.18
  const q=s.enemies.find(q=>q!==e&&q.group===e.group&&awake(q)&&q.state==='combat'&&!q.shield&&
    q.kind!=='boss'&&dist(q,e)<4.2&&q.assisting==null&&connect(s,e,q))
  if(!q)return false
  e.escorting=q.id;e.screenUntil=s.t+.94;e.screenAt=s.t+3.17;e.think=0;e.route=[]
  event(emit,e,'screen',q)
 }
 const q=s.enemies[e.escorting]
 if(!awake(q)||dist(e,q)>5.2){delete e.screenUntil;delete e.escorting;return false}
 const goal=add(q,vec(face(q,s.p)),1.04)
 if(!free(s,goal))return false
 order(s,e,goal,2.95,dt,emit);e.yaw=face(e,s.p)
 return true
}
export function divert(s,e,investigate){
 const crew=s.crew
 if(!crew?.source||!(crew.divertUntil>s.t)||e.distractedAt===crew.divertUntil||e.kind==='boss'||
    e.visible||e.state==='report'||e.state==='combat'&&e.lastSeen>s.t-1.6||
    Math.abs(e.y-crew.source.y)>5.3||dist(e,crew.source)>24)return
 e.distractedAt=crew.divertUntil
 investigate(s,e,crew.source);e.heardUntil=Math.min(crew.divertUntil,s.t+2.6)
 e.until=Math.max(e.until,crew.divertUntil)
}
export function examine(s,e,body,investigate,emit){
 if(s.armory!==5)return
 investigate(s,e,body)
 e.examining=body.id;e.examUntil=s.t+6.3;e.until=e.examUntil
 event(emit,e,'examine',body)
}
function sweepRoom(s,e,emit){
 const a=e.yaw
 let buddy
 for(const q of s.enemies){
  if(q===e||q.group!==e.group||!awake(q)||!['patrol','inspect','search'].includes(q.state)||q.examining!=null||
    s.sw&&(q.board||q.schlaf||q.einsatz||q.spur?.marsch||q.spur?.suche?.ende>s.t)||
    q.sweptAt>s.t-6||dist(e,q)>9||!connect(s,e,q))continue
  buddy=q;break
 }
 for(const [j,q] of [e,buddy].entries()){
  if(!q)continue
  q.sweptAt=s.t
  for(const offset of [1.33,.67,2.22,-1.33,-.67,-2.22]){
   const p=add(e,vec(a+(j?-1:1)*offset),3.12)
   if(!free(s,p)||!clear(s,eyes(e),eyes(p))||s.sw&&!gang(s,q,p))continue
   q.state='search';q.goal=p;q.until=s.t+4.5;q.route=[];q.think=0;q.heardUntil=s.t+1.16
   if(s.sw)spur(s,q,p,'call')
   break
  }
 }
 if(buddy){e.signalAt=s.t;event(emit,e,'sweep',buddy);sound(emit,'radio',e)}
}
export function checkRoom(s,e,dt,emit){
 if(!e.goal||s.armory!==5)return false
 if(e.examining!=null){
  const q=s.enemies[e.examining]
  if(e.examUntil<=s.t||q.hp>0||dist(q,e.goal)>1.7||s.sw&&Math.abs(q.y-e.goal.y)>.6){delete e.examining;delete e.examKneel;return false}
  if(s.sw?erreicht(s,e,q,1.24):dist(q,e)<1.24){
   e.walk=0;e.yaw+=clamp(angle(face(e,q)-e.yaw),-dt*6,dt*6)
   if(e.examKneel==null)e.examKneel=s.t
   if(s.t-e.examKneel>1.26){
    delete e.examining;delete e.examKneel
    sweepRoom(s,e,emit)
   }
   return true
  }
 }
 if(s.sw)return false
 const d=dist(e,e.goal)
 if(d<.88&&e.state==='inspect'&&!(e.sweptAt>s.t-7)&&s.t>e.until-2.1&&e.examining==null)sweepRoom(s,e,emit)
 if(d>1&&d<12&&Math.abs(e.goal.y-e.y)<.92&&!(e.doorAt>s.t)){
  e.doorAt=s.t+.26
  const hit=wall(s,{x:e.x,y:e.y+1.13,z:e.z},vec(face(e,e.goal)),Math.min(d,1.7))
  if(hit.body?.kind==='serviceDoor'&&hit.body.damageId&&!s.damage[hit.body.damageId]){
   const id=hit.body.damageId
   s.flags['quiet_'+id]=true
   s.marks=s.marks.filter(m=>m.id!==id)
   s.damage[id]={level:1,from:1,at:s.t}
   sound(emit,'latch',hit.at)
   e.signalAt=s.t;e.route=[];e.think=0
   event(emit,e,'open')
  }
 }
 return false
}
