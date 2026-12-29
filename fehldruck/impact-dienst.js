// Unterbrechbare Aktionen laufen in der vorhandenen KI-Schleife, ausschliesslich in Weltzeit.
import {koerper,gehfaehig,haende,unten} from './impact-pose.js'
import {lage,unterbrechen} from './impact.js'
import {heldDuty} from './dienst.js'
import {angle,clamp,face,eyes,clear,dist,len,vec,move,stand,smokeFree,sound} from './space.js'
import {floorAt} from './layout.js'
import {sightFactor,gasClear,brandPanik,imFeuer} from './wirkung.js'

function frei(s,e,a,d,r){
 const v=vec(a),x=e.x+d*v.x,z=e.z+d*v.z
 return !s.transit&&Math.abs(floorAt(x,z,e.y,s)-e.y)<.11&&stand(s,x,e.y,z,r,1.64)&&
  !s.enemies.some(q=>q!==e&&q.hp>0&&Math.abs(q.y-e.y)<1&&Math.hypot(q.x-x,q.z-z)<r+.32)&&
  !imFeuer(s,{x,y:e.y,z})
}
function loeschen(s,e,w,dt){
 const t=s.t
 if(!brandPanik(e,t)&&w.posture!=='roll')return false
 unterbrechen(e);e.walk=0
 if(w.posture==='fall')return true
 if(w.posture==='roll'){
  if(w.rollUntil<=t||!e.burn){
   if(e.burn&&!imFeuer(s,e)){
    e.glow={anchor:e.burn.anchor||'chest',until:t+.39}
    delete e.burn
   }
   delete w.rollUntil;delete w.rollYaw
   w.posture=gehfaehig(e)?'stand':'ground';e.stun=Math.max(e.stun,t+.24)
  }else if(frei(s,e,w.rollYaw,.29,.39)){
   const v=vec(w.rollYaw);move(s,e,dt*v.x*.62,dt*v.z*.62,.38)
  }
  return true
 }
 if(e.burn.stark===false||t-(e.burn.since??t)<.32||e.burn.until-t<.85||
    !haende(e)||e.vy||imFeuer(s,e))return true
 for(const sign of [1,-1]){
  const a=e.yaw+sign*Math.PI/2
  if(![0,.32,.69].every(d=>frei(s,e,a,d,.48))||lage(s,e)<.75)continue
  delete w.crawlUntil;delete w.crawlYaw
  w.posture='roll';w.rollUntil=t+.85;w.rollYaw=a
  break
 }
 return true
}
function ziehen(s,e,w,dt){
 if(!haende(e)||w.posture==='stand'||e.wind||w.reloadUntil||w.drawUntil>s.t)return
 if(!w.crawlUntil&&s.t>=(w.searchAt||0)){
  w.searchAt=s.t+3.8
  for(const q of [1.52,-1.52,2.92]){
   const a=e.yaw+q
   if(!frei(s,e,a,.61,.39)||!frei(s,e,a,.31,.39))continue
   w.crawlUntil=s.t+1.17;w.crawlYaw=a;w.posture='crawl';break
  }
 }
 if(w.crawlUntil){
  if(s.t<w.crawlUntil&&frei(s,e,w.crawlYaw,.19,.34)){
   const v=vec(w.crawlYaw)
   move(s,e,v.x*dt*.43,v.z*dt*.43,.33);e.walk=.43
  }else{delete w.crawlUntil;delete w.crawlYaw;w.posture='ground';e.shot=s.t+.25}
 }
}
export function verletzt(s,e,dt,emit,fireBack,aufgabe){
 const w=e.impact,{t,p}=s
 if(!w)return false
 w.clock=t
 if(w.posture==='fall'&&t-w.fallAt>=.51){
  w.posture='ground';sound(emit,'punch',e)
 }
 if(e.rescuedBy!=null)return false
 if(loeschen(s,e,w,dt))return true
 if(w.posture==='stand'&&!w.pistol&&haende(e)===2)return false
 e.walk=0
 if(unten(e))w.space=lage(s,e)
 if(w.posture==='fall'||e.stun>t||!haende(e)){e.wind=0;e.aim=null;return true}
 const eye=eyes(e),target=eyes(p),d=len(eye,target)
 const visible=d<29&&sightFactor(s,e)>.5&&gasClear(s,eye,target)&&smokeFree(s,eye,target)&&
  Math.abs(angle(face(e,p)-e.yaw))<1.61&&clear(s,eye,target,0)
 e.visible=visible
 if(visible){
  e.lastSeen=t;e.evidence='sight';e.goal={x:p.x,y:p.y,z:p.z};s.alert=2
  if(aufgabe())return true
 }
 if(e.goal)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*1.33,dt*1.33)
 // Nach einem schweren Schienbeintreffer zieht sich die Wache zuerst
 // seitlich aus der Schusslinie. Ohne freien Weg bleibt sie am Boden.
 if(w.last?.detail==='shin'&&w.posture==='ground'&&w.searchAt==null&&!(w.drawUntil>t)||
    w.posture==='crawl'&&!w.pistol){
  ziehen(s,e,w,dt)
  if(w.posture==='crawl')return true
 }
 if(!w.pistol||w.drawUntil>t)return true
 if(w.reloadUntil){
  if(t<w.reloadUntil)return true
  w.mag=e.ammo=Math.min(6,w.reserve);w.reserve-=w.mag;e.reload=0
  delete w.reloadUntil;e.shot=t+.33
 }
 if(!w.mag&&w.reserve&&haende(e)===2&&w.posture!=='crawl'){
  w.reloadUntil=e.reload=t+1.73;sound(emit,'enemyReload',e,heldDuty(e,s).id);return true
 }
 if(!visible||!w.mag||w.posture==='crawl'){
  e.wind=0;e.aim=null;ziehen(s,e,w,dt);return true
 }
 const q=koerper(e,t),m=q.muzzle,job=heldDuty(e,s)
 w.pitch=Math.atan2(target.y-m.y,Math.max(.15,dist(m,target)))
 if(Math.abs(angle(face(e,p)-e.yaw))>.19||d>job.range||!clear(s,eye,m,0)||!clear(s,m,target,0)){
  e.wind=0;e.aim=null;return true
 }
 if(!e.wind&&t>=e.shot){
  e.wind=t+(unten(e)?.44:.36);e.raise=t
  const jitter=Math.sin(2.17*e.attacks+e.id)*d*(haende(e)<2?.039:.024)
  e.aim={x:target.x+jitter*Math.cos(e.yaw),y:target.y-.09,z:target.z+jitter*Math.sin(e.yaw)}
 }else if(e.wind&&e.wind<=t){
  if(clear(s,m,e.aim,0)){
   fireBack(s,e,m,e.aim,false,emit,job)
   e.ammo=--w.mag;e.shotAt=t;e.attacks++
  }
  e.wind=0;e.aim=null;e.shot=t+(unten(e)?1.45:1.24)
 }
 return true
}
