import {restwunde56} from './haltung56.js'
import {abbinden55,versorgungsziel55} from './wundort54.js'
import {gefahr,geschuetzt,gefahrBlick} from './dienst-schutz.js'
import {einsatzbereit as mobil,haende,regulaer,unten,zonen} from './impact-pose.js'
import {reserved,detach,ausgang} from './dienst-wege.js'
import {rank,role,emptyHanded,deployed} from './dienst.js'
import {callGuard} from './dienst-einsatz.js'
import {angle,vec,add,clamp,dist,eyes,face,clear,move,stand,wall,sound} from './space.js'
import {freieSicht} from './dienst-sicht.js'
import {floorAt} from './layout.js'
import {erreicht,spur} from './swiss-verfolgung.js'
import {gang} from './swiss-wege.js'
import {sightFactor,imFeuer,wasserziel,abloeschen} from './wirkung.js'

const copy=({x,y,z})=>({x,y,z})
const awake=e=>e&&e.hp>0&&!e.resigned&&!e.escaped&&!e.drillAbsent&&!e.onCall&&e.state!=='flee'
const free=(s,q)=>stand(s,q.x,q.y,q.z,.34,1.79)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.27
const connect=(s,e,q)=>Math.abs(e.y-q.y)<.6&&freieSicht(s,eyes(e),eyes(q))
const hilfetoene=new Set(['hold','panic','shock','help','selfCare','quench','doused','treat','bandaged'])
const event=(emit,e,action,q)=>{
 const pos=copy(e)
 emit({type:'watch',action,attacker:e.id,partner:q?.id,pos})
 if(hilfetoene.has(action))
  sound(emit,'hilfe51',pos,{action,target:e.id})
}

// Verletzung, Flucht und neuer Brand können im selben Schritt eintreten.
export function notruf52(s,e,text,emit){
 if(!emit||!awake(e)||e.rufZeit52>s.t-1.12||e.schlaf||e.board)return
 e.rufZeit52=s.t
 callGuard(e,text,emit)
}

// Ein Paar belegt höchstens zwei Plätze. Bei einem Treffer, Absturz oder
// an einer zu engen Ecke lösen beide ihren Griff noch im selben Schritt.
export function releasePair(s,e,beschuss=false){
 const a=e.rescuedBy==null?e:s.enemies[e.rescuedBy]
 if(a.assisting==null)return
 const b=s.enemies[a.assisting]
 // Bei einem unterbrochenen Griff kann nach einer kurzen Pause ein
 // anderer Helfer den liegenden Patienten übernehmen. Kein Wiederholen
 // an blockierten Wegen, nach Zeitablauf oder nach erfolgreicher Bergung.
 if((beschuss||e.hit===s.t)&&b.impact?.posture==='ground'&&b.hp>0&&s.t-b.hit<7){
  delete b.aidAt
  b.bergungAb=s.t+.32
 }
 delete b.rescuedBy;delete a.assisting;delete a.aidGoal;delete a.aidUntil;delete a.behandlung;delete a.bodengriff
 a.think=b.think=0;a.route=[];b.route=[]
}
const dienst=e=>awake(e)&&!e.schlaf&&!e.wecken&&!e.board&&!e.einsatz&&!e.burn&&!e.ko&&!e.verschüttet
const bereit=e=>dienst(e)&&!e.impact?.pistol&&!unten(e)
const patient=e=>bereit(e)||dienst(e)&&e.impact?.posture==='ground'&&!e.visible&&!e.wind
const veteran=(s,e)=>!!rank(e,s)||role(e,s)==='elite'
const frei=(s,e)=>bereit(e)&&e.kind==='guard'&&deployed(s,e)&&e.assisting==null&&e.rescuedBy==null&&
 !e.tactic&&!e.fetch&&!e.shield&&!e.vy&&e.state!=='report'&&e.state!=='command'

export function verbinden(e,t){
 const last=abbinden55(e,t)??(e.impact?.last&&e.impact.last.at===e.hit?e.impact.last:null),seite=e.direction>0?'R':'L'
 if(e.verbandAt!=null&&e.verbandZone){
  const alt={zeit:e.verbandAt,zone:e.verbandZone,detail:e.verbandTeil}
  const liste=[...(e.binden55||[]),alt]
  e.binden55=liste.filter(q=>q.zone!==last?.zone||q.detail!==last.detail).slice(-7)
 }
 e.verbandAt=t
 const rest=restwunde56(e,t)
 if(rest)e.wundSeit52=rest.ab
 else delete e.wundSeit52
 delete e.haltenBis52;delete e.haltenZone52
 if(rest&&haende(e)&&!unten(e)&&!e.shield){
  e.haltenZone52=versorgungsziel55(e,t).zone
  e.haltenBis52=Math.min(rest.bis,t+1.35)
 }
 e.verbandZone=zonen.includes(last?.zone)?last.zone:e.zone==='arm'||e.zone==='shoulder'?'arm'+seite:
  e.zone==='leg'?'leg'+seite:e.zone==='head'?'head':'chest'
 if(last?.detail)e.verbandTeil=last.detail
 else delete e.verbandTeil
 const art=e.verbandZone.slice(0,3)
 if(art==='leg'&&e.limpUntil>t&&!e.blut51?.stellen54?.some(q=>q.bis>t&&/^(leg|thigh|foot)/.test(q.ort)))e.limpUntil=t
 if(art==='arm'&&!e.blut51?.stellen54?.some(q=>q.bis>t&&/^(arm|shoulder|hand)/.test(q.ort))){
  if(e.shoulderUntil>t)e.shoulderUntil=t
  if(e.armUntil>t)e.armUntil=t
 }
}
// Mehrere offene Wunden erhöhen die Dringlichkeit. Ein Verband versorgt
// nur eine Stelle. In Sicherheit dürfen die anderen nacheinander folgen.
const mehrfach=(e,t)=>e.impact?.folgen55?.filter(h=>t>=h.at&&t-h.at<2.1&&h.kraft>.31).length>=2
const nachsorge=(e,t)=>e.verbandAt>=e.hit&&e.blut51?.stellen54?.some(q=>q.bis>t)
function refuge(s,b,quelle,bergen=false){
 let best=-Infinity,p=null
 const blick=gefahrBlick(s,b),threat=blick||quelle||s.p
 // Beim Bergen auch seitliche Nischen und den Raum direkt neben
 // dem Verwundeten absuchen. Beide Personen müssen darunter Platz finden.
 for(const turn of bergen?[0,.61,-.61,1.28,-1.28,1.53,-1.53,.91,-.91,1.86,-1.86]:
    [0,.61,-.61,1.28,-1.28,1.53,-1.53])for(const d of bergen?[3.25,2.14,1.35,4.08]:[3.25,2.14]){
  const q=add(b,vec(face(threat,b)+turn),d)
  if(!free(s,q)||reserved(s,b,q)||!clear(s,{...b,y:b.y+.4},{...q,y:q.y+.4}))continue
  const hinter=add(q,vec(face(q,b)),.62)
  if(gefahr(s,q)||gefahr(s,hinter)||!free(s,hinter))continue
  const safe=blick&&geschuetzt(s,blick,q,true)
  const fest=bergen&&safe&&geschuetzt(s,blick,q)&&geschuetzt(s,blick,hinter)
  // Sichtschutz durch Rauch kann auf dem Weg ablaufen.
  const schutz=fest?32:safe&&geschuetzt(s,blick,hinter,true)?20:safe?12:0
  if(d>3.25&&!fest)continue
  const score=schutz+dist(q,threat)-Math.abs(turn)+(b.cover?-.3*dist(b.cover,q):0)
  if(score>best){best=score;p=q}
 }
 return p
}
export function startAid(s,b,emit){
 if(s.armory!==5||s.practice&&!s.probe53||s.duel||b.versorgungSeit!=null||b.verbandAt>=b.hit&&!restwunde56(b,s.t)||!patient(b)||
   b.kind!=='guard'||b.hp<=0||b.hp>28||b.aidAt!=null||b.bergungAb>s.t||b.shield||dist(b,s.p)<4.2)return
 // Im Nahkampf ist der Weg zum Verwundeten unsicher. Eine Wache bleibt
 // nach Möglichkeit im Feuerschutz, während eine zweite zu ihm läuft.
 let a=null,best=4.75
 for(const q of s.enemies){
  if(q===b||q.group!==b.group||q.hp<49||q.wind||q.hilftBrand!=null||q.versorgungSeit!=null||q.schreckBis>s.t||
    q.stun>s.t||q.reload>s.t||q.vorbei53?.at>s.t-1.04||q.hit>s.t-.82||!frei(s,q)||!mobil(q)||haende(q)<2||emptyHanded(q)||
    rank(q,s)?.leader||!connect(s,q,b))continue
  const score=dist(q,b)+(q.support?.until>s.t?.5:0)+(q.panikBis54>s.t?.84:0)+(q.wundSeit52!=null?.49:0)
  if(score<best){best=score;a=q}
 }
 if(!a)return
 const destination=refuge(s,b,null,true)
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
 if(unten(b)&&b.hp<17)notruf52(s,b,'Hol mich hier raus!',emit)
 callGuard(a,'Ich hole ihn hier raus!',emit);event(emit,a,'rescue',b)
}
export function rescue(s,a,dt,emit,order){
 if(a.rescuedBy!=null){a.walk=0;return true}
 if(a.assisting==null)return false
 const b=s.enemies[a.assisting],d=dist(a,b),t=s.t
 if(!patient(b)||!bereit(a)||!mobil(a)||haende(a)<2||b.vy||a.vy||a.aidUntil<t||dist(a,s.p)<2.2||
    d>5.5||!connect(s,a,b)||gefahr(s,a)||gefahr(s,b)||gefahr(s,a.aidGoal)){
  releasePair(s,a);return false
 }
 a.yaw=face(a,b);a.walk=0
 if(b.impact?.posture==='ground')a.bodengriff=clamp((1.12-d)/.41)
 else delete a.bodengriff
 if(a.behandlung!=null){
  const blick=gefahrBlick(s,b)
  if(d>1.09||!blick||!geschuetzt(s,blick,a,true)||!geschuetzt(s,blick,b,true)){
   releasePair(s,a);return false
  }
  if(t-a.behandlung<1.15)return true
  verbinden(b,t)
  event(emit,a,'bandaged',b)
  // Jede Binde hat eine eigene unterbrechbare Wickelbewegung. Für eine
  // vor dem Ende versiegende Stelle den Helfer nicht unnötig festhalten.
  if(b.blut51?.stellen54?.some(q=>q.bis>t+1.15)){
   a.behandlung=t;a.aidUntil=t+1.4
   event(emit,a,'treat',b)
   return true
  }
  // Erst den Patienten aufstehen lassen, bevor der Helfer nachrückt.
  a.stun=Math.max(a.stun,t+.74)
  notruf52(s,a,'Er ist in Sicherheit!',emit)
 }else if(d>.88&&(b.wasDragged==null||d>1.09)){
  order(s,a,b,3.28,dt,emit);return true
 }
 const goal=a.aidGoal,last=copy(a)
 if(a.behandlung!=null||dist(a,goal)<.37){
  const blick=gefahrBlick(s,b)
  if(a.behandlung==null&&blick&&geschuetzt(s,blick,a,true)&&geschuetzt(s,blick,b,true)){
   a.behandlung=t;a.aidUntil=t+1.4;a.route=[];b.route=[];b.walk=0
   callGuard(a,b.hp<14?'Bleib bei mir!':'Halt still, ich verbinde dich!',emit);event(emit,a,'treat',b)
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
 const salve=mehrfach(e,s.t)&&(!(e.verbandAt>=e.hit)||!!restwunde56(e,s.t))
 const erschuettert=e.schreckBis>s.t-4||salve
 const allein=erschuettert&&(e.panikBis54>s.t||salve&&e.hp<=36)
 if(s.sw||s.armory!==5||s.practice||!e.id||e.kind!=='guard'||veteran(s,e)||e.resigned||
   e.hp>(allein?36:erschuettert?28:21)||e.hp<=0||e.wind||e.fetch||e.burn||e.versorgungSeit!=null||
   e.assisting!=null||e.rescuedBy!=null||e.hit<0||s.t-e.hit<.66||!e.visible||e.fleeUntil!=null||s.duel)return false
 if(s.enemies.some(q=>q!==e&&q.group===e.group&&bereit(q)&&mobil(q)&&q.stun<=s.t&&!(q.schreckBis>s.t)&&
   q.rescuedBy==null&&q.assisting==null&&q.hilftBrand==null&&q.versorgungSeit==null&&dist(e,q)<8&&connect(s,e,q)))return false
 const d=dist(e,s.p)
 if(d>12||!emptyHanded(e)&&d>(erschuettert?8:5.8))return false
 const route=refuge(s,e)
 disarm(s,e,emit);e.wind=0;e.reload=0;e.walk=0;e.aim=null;e.route=[];e.think=0;e.burstLeft=0
 if(route&&e.id%2===0&&d>2.85&&mobil(e)&&!(salve&&e.hp<17)){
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
 const paar=s.op==='port'||s.op==='vault'
 let buddy
 for(const q of s.enemies){
  if(q===e||q.group!==e.group||!awake(q)||!['patrol','inspect','search'].includes(q.state)||q.examining!=null||
    s.sw&&(q.board||q.schlaf||q.einsatz||q.spur?.marsch||q.spur?.suche?.ende>s.t)||
    q.sweptAt>s.t-6||dist(e,q)>9||!connect(s,e,q))continue
  if(paar&&(q.visible||q.stun>s.t||q.dispatch||q.assisting!=null||q.rescuedBy!=null||!mobil(q)))continue
  buddy=q;break
 }
 for(const [j,q] of [e,buddy].entries()){
  if(!q)continue
  q.sweptAt=s.t
  if(j&&paar){
   const tor=ausgang(s,q,e,e.goal)
   if(tor){
    q.state='search';q.goal=tor;q.until=s.t+5;q.route=[];q.think=0;q.heardUntil=s.t+1.16
    delete q.searchAt
    continue
   }
  }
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
 const verloren=(s.op==='port'||s.op==='vault')&&e.state==='search'&&e.evidence==='sight'&&!e.visible
 if(d<.88&&!(e.sweptAt>s.t-7)&&e.examining==null&&(verloren||e.state==='inspect'&&s.t>e.until-2.1))sweepRoom(s,e,emit)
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

function erschrecken(s,q,emit,zeit,zeuge){
 q.schreckBis=s.t+zeit
 if(zeuge)q.zeuge56={at:s.t,richtung:face(q,zeuge)}
 else delete q.zeuge56
 q.stun=Math.max(q.stun,s.t+Math.min(zeuge?.16:.34,zeit))
 q.wind=0;q.burstLeft=0;q.aim=null;q.walk=0
 delete q.schreckZiel
 delete q.versorgungSeit
 event(emit,q,zeuge?'panic':'shock',zeuge)
}

// Ein sichtbarer Treffer zieht den Blick zum Kameraden. Der Standort des
// Schützen und seine Bewegungen werden dabei nicht weitergegeben.
export function schreck(s,e,info,options,emit,active){
 delete e.versorgungSeit
 delete e.panik53;delete e.vorbei53;delete e.zeuge56;delete e.umgriff56
 if(!e.hp)delete e.nachlauf53
 if(!e.hp||info.thermal||info.brand||info.ko){
  delete e.haltenBis52;delete e.haltenZone52
  if(!e.hp)delete e.wundSeit52
 }
 // Der eigene Treffer beendet die Blickwendung zum Kameraden sofort.
 // Die kurze Nachwirkung auf die Moral bleibt bestehen.
 if(!e.hp||!info.thermal){
  if(e.schreckBis>s.t)e.schreckBis=s.t
  delete e.schreckZiel
 }
 endeBrandhilfe(e)
 const letzter=e.impact?.last?.at===s.t?e.impact.last:null
 if(e.hp&&letzter&&!options.group?.has(e.id)&&!info.abgefangen&&!info.thermal&&!info.brand&&
   letzter.at+.35===e.impact.flinchUntil&&letzter.damage>=9&&letzter.stress>=17){
  const art=letzter.aktion==='run'&&letzter.zone?.startsWith('leg')?'taumeln':
   letzter.aktion==='cover'||letzter.detail==='knee'?'abfangen':null
  if(art)sound(emit,'hilfe51',copy(e),{action:art,target:e.id})
 }
 if(e.hp&&e.kind==='guard'&&(info.visorBroken||letzter?.material==='plate'&&e.vest===0))
  notruf52(s,e,info.visorBroken?'Mein Visier!':'Die Platte ist durch!',emit)
 const verlust=info.sever||letzter?.sever
 if(e.burn&&!e.hp||verlust||options.exposure)abbruchBrandhilfe(s,e)
 if(!regulaer(s,e)||info.ko||info.load==='soft'||info.thermal&&!info.lethal)return
 if(e.hp>0&&e.kind==='guard'&&letzter&&!e.burn&&!info.thermal&&!info.brand){
  if(options.druck>=35)notruf52(s,e,'Meine Ohren!',emit)
  else if(mehrfach(e,s.t)&&letzter.zone.startsWith('arm')&&!verlust&&!e.disarmed)
   notruf52(s,e,'Ich kann nicht mehr zielen!',emit)
 }
 if(e.hp>0&&e.kind==='guard'&&letzter&&!info.abgefangen&&!info.thermal&&!info.brand&&
    (letzter.damage>=25||e.hp<=50&&letzter.damage>=13||verlust)){
  e.wundSeit52??=s.t
  if(!e.burn&&!e.shield&&e.rescuedBy==null&&haende(e)&&!unten(e)){
   const neu=!(e.haltenBis52>s.t),z=letzter.zone
   e.haltenZone52=z;e.haltenBis52=s.t+(e.hp<=28?2.48:1.79)
   if(neu){
    const stelle=letzter.detail
    notruf52(s,e,stelle==='knee'?'Mein Knie!':stelle==='chest'&&e.hp<36?'Ich krieg keine Luft!':stelle==='hand'?'Meine Hand!':stelle==='shoulder'?'Schulter getroffen!':z.startsWith('leg')?'Mein Bein!':z.startsWith('arm')?'Mein Arm!':'Bin getroffen!',emit)
    event(emit,e,'hold')
   }
  }
 }
 if(e.hp>0&&options.druck>=35&&frei(s,e)&&!e.hazardGoal)
  erschrecken(s,e,emit,veteran(s,e)?.32:.76)
 const verwundet=e.hp<=28&&!info.abgefangen&&(info.heavy||letzter?.damage>=35)
 if(!info.lethal&&!verlust&&!info.headBreak&&!verwundet)return
 const zeugen=[]
 for(const q of s.enemies){
  if(q===e||q.group!==e.group||q.schreckBis>s.t-2.4||q.stun>s.t||q.hilftBrand!=null||
    !active(s,q)||!frei(s,q)||q.hazardGoal||dist(e,q)>8||Math.abs(angle(face(q,e)-q.yaw))>1.42||
    sightFactor(s,q)<.5||!connect(s,q,e))continue
  zeugen.push(q)
 }
 const halt=zeugen.some(q=>rank(q,s)?.leader)
 const schlimm=info.headBreak||verlust||info.explosive||info.thermal
 for(const q of zeugen){
  if(rank(q,s)?.leader){if(schlimm&&!q.burn)notruf52(s,q,'Bleib unten!',emit);continue}
  const ruhig=veteran(s,q),wiederholt=q.panikBis54>s.t&&!halt
  const zeit=ruhig?.24:Math.min(1.21,(schlimm?1.21:.73)*(halt?.49:zeugen.length>1?.71:1)*(wiederholt?1.45:1))
  erschrecken(s,q,emit,zeit,e)
  if(q.state==='patrol'&&!s.sw){
   q.state='inspect';q.until=s.t+4.5;q.goal=copy(e);q.route=[];q.think=0
  }
  if(schlimm&&!ruhig&&!halt){
   if(q.panikBis54>s.t)q.panikBis54=s.t+6
   else q.panikBis54=s.t+3.5
  }
  if((zeit>.8||wiederholt&&!ruhig)&&!s.sw&&mobil(q)){
   const ziel=refuge(s,q,e)
   if(ziel){q.schreckZiel=ziel;q.route=[];q.think=0}
  }
  if(ruhig)callGuard(q,schlimm?'Ich sichere dich!':'Stellung halten!',emit)
  else q.panik53={at:s.t,schwer:!!schlimm}
 }
}

// Die Versorgung ist jederzeit abbrechbar. Bei einer unmittelbaren Bedrohung
// hat der normale Kampf Vorrang. Der Verband heilt keinen Strukturverlust.
function selbsthilfe(s,e,emit){
 const t=s.t,blick=gefahrBlick(s,e)
 if(!frei(s,e)||!blick||e.wind||e.reload>t||e.stun>t||e.shotAt>t-.83||!haende(e)||
   e.hazardGoal||dist(s.p,e)<4.2||gefahr(s,e)||!geschuetzt(s,blick,e,true)||
   !geschuetzt(s,eyes(s.p),e,true)){
  delete e.versorgungSeit
  return false
 }
 if(e.versorgungSeit==null){
  e.versorgungSeit=t;e.route=[];e.think=0;e.burstLeft=0;e.aim=null
  detach(s,e)
  callGuard(e,'Ich verbinde mich!',emit);event(emit,e,'selfCare')
 }
 e.walk=0
 if(t-e.versorgungSeit>=1.37){
  verbinden(e,t)
  delete e.versorgungSeit
  event(emit,e,'bandaged');e.shot=Math.max(e.shot,t+.25)
 }
 return true
}

export function abbruchBrandhilfe(s,b){
 for(const a of s.enemies)if(a.hilftBrand===b.id)endeBrandhilfe(a)
}
function endeBrandhilfe(a){
 if(a.hilftBrand==null)return
 delete a.hilftBrand;delete a.loeschenSeit
 a.think=0;a.route=[]
}
function loescher(s,a,b){
 return a!==b&&a.group===b.group&&a.hp>=39&&dist(a,b)<1.94&&!a.wind&&a.reload<=s.t&&
  a.stun<=s.t&&!(a.schreckBis>s.t)&&!(a.vorbei53?.at>s.t-.73)&&a.versorgungSeit==null&&!a.hazardGoal&&
  frei(s,a)&&mobil(a)&&haende(a)===2&&!rank(a,s)?.leader&&
  sightFactor(s,a)>.5&&!gefahr(s,a)&&!gefahr(s,b)&&connect(s,a,b)&&
  clear(s,{...a,y:a.y+.6},{...b,y:b.y+.6})
}
// Eine kurze, sichtbare Hilfe direkt neben dem Betroffenen. Wer nicht bis
// zu ihm durchkommt, blockiert weder die Flucht noch die Löschrolle.
function brandhilfe(s,a,dt,emit,order){
 const b=s.enemies[a.hilftBrand]
 if(!b?.burn||!awake(b)||b.board||b.burn.stark===false||b.impact?.posture==='roll'||
   !loescher(s,a,b)||imFeuer(s,b)||s.t-b.burn.since>1.26){
  endeBrandhilfe(a);return false
 }
 a.yaw=face(a,b)
 if(dist(a,b)>.92){
  delete a.loeschenSeit
  order(s,a,b,3.3,dt,emit);return true
 }
 a.walk=0
 a.loeschenSeit??=s.t
 if(s.t-a.loeschenSeit>=.41){
  if(abloeschen(s,b))event(emit,b,'doused',a)
  endeBrandhilfe(a);a.shot=Math.max(a.shot,s.t+.31)
 }
 return true
}
function brennt(s,e,dt,emit,order){
 const t=s.t,b=e.burn,alter=t-b.since
 if(!e.impact||b.stark===false||!regulaer(s,e)||e.vy||e.impact.posture==='fall'||e.impact.posture==='roll')return false
 // Kein Löschen gegen den aktiven Strahl. Aus der Brandfläche läuft die
 // normale Gefahrenflucht heraus, bei freiem Weg direkt zum Wasser.
 if(b.strahlBis>t)return false
 const ziel=alter<1.05&&wasserziel(s,e)
 if(ziel===e&&abloeschen(s,e)){
  event(emit,e,'doused');return true
 }
 if(ziel&&ziel!==e&&!unten(e)&&mobil(e)){
  e.yaw=face(e,ziel)
  if(e.route.length){e.think=0;e.route=[]}
  order(s,e,ziel,3.82,dt,emit)
  return true
 }
 if(imFeuer(s,e)||alter<.13||dist(s.p,e)<3||alter>1.26)return false
 let a=s.enemies.find(q=>q.hilftBrand===e.id)
 if(a&&!loescher(s,a,e)){endeBrandhilfe(a);a=null}
 if(!a&&alter<=.33&&b.until-t>.58){
  for(const q of s.enemies)if(q.hilftBrand==null&&(!a||dist(q,e)<dist(a,e))&&loescher(s,q,e))a=q
  if(a){
   detach(s,a)
   a.hilftBrand=e.id;a.think=0;a.route=[];a.burstLeft=0;a.aim=null;a.yaw=face(a,e)
   callGuard(a,a.id%2?'Lösch die Jacke!':'Bleib stehen, ich lösch das!',emit);event(emit,a,'quench',e)
  }
 }
 if(!a)return false
 e.walk=0
 return true
}

export function versorgung(s,e,dt,emit,order){
 if(e.zeuge56&&(e.schreckBis<=s.t||e.burn||e.resigned))delete e.zeuge56
 if(e.wundSeit52!=null&&e.verbandAt>=e.wundSeit52&&!restwunde56(e,s.t)){
  delete e.wundSeit52;delete e.haltenBis52;delete e.haltenZone52
 }
 // Die unerfahrene Wache reagiert erst mit einem Schutzreflex. Die
 // Rückzugsentscheidung kann ein neuer Treffer oder ein Brand abbrechen.
 if(e.panik53){
  const q=e.panik53
  if(e.burn||e.schreckBis<=s.t||e.resigned)delete e.panik53
  else if(s.t<q.at+.146+.044*(e.id%4))return true
  else{
   notruf52(s,e,q.schwer?(e.schreckZiel?'Wir müssen hier weg!':'In Deckung!'):'Mann getroffen!',emit)
   delete e.panik53
  }
 }
 if(e.haltenBis52!=null&&(e.haltenBis52<=s.t||e.burn||e.rescuedBy!=null)){
  delete e.haltenBis52;delete e.haltenZone52
 }
 if(e.impact&&(e.burn||e.hilftBrand!=null||e.versorgungSeit!=null||e.schreckBis>s.t))e.impact.clock=s.t
 if(e.hilftBrand!=null&&brandhilfe(s,e,dt,emit,order))return true
 if(e.burn)return brennt(s,e,dt,emit,order)
 if(e.schreckBis>s.t&&frei(s,e)&&!e.hazardGoal){
  if(e.schreckZiel&&e.stun<=s.t&&!gefahr(s,e.schreckZiel))order(s,e,e.schreckZiel,3.67,dt,emit)
  else e.walk=0
  return true
 }
 if(e.schreckZiel){delete e.schreckZiel;e.think=0;e.route=[]}
 if(e.hp>28||e.hit<0||e.kind!=='guard'||e.rescuedBy!=null||!regulaer(s,e))return false
 const verbunden=e.verbandAt>=e.hit
 if(!verbunden&&(e.hilferuf==null||e.hilferuf<e.hit&&e.hilferuf<s.t-4)){
  e.hilferuf=s.t
  notruf52(s,e,unten(e)?'Ich kann nicht mehr laufen!':e.impact?.last?.zone?.startsWith('leg')?'Ich kann kaum stehen!':e.cover?'Ich brauche Deckung!':'Ich brauch Hilfe!',emit);event(emit,e,'help')
 }
 if(e.impact?.posture==='ground'&&!e.visible&&e.aidAt==null&&(!verbunden||restwunde56(e,s.t))){
  // Kameraden können noch mit einer anderen Aufgabe beschäftigt sein.
  // Deshalb erneut prüfen, aber nicht die ganze Gruppe je Bild absuchen.
  if(!(e.bergungAb>s.t)){startAid(s,e,emit);e.bergungAb=s.t+.32}
  return false
 }
 if(verbunden){
  if(!nachsorge(e,s.t)||s.t-e.verbandAt<1.35){
   delete e.versorgungSeit
   return false
  }
 }else if(s.t-e.hit<1.18||e.aidAt>s.t-4.8)return false
 return selbsthilfe(s,e,emit)
}
