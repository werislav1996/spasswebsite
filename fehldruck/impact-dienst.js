// Unterbrechbare Aktionen laufen in der vorhandenen KI-Schleife, ausschliesslich in Weltzeit.
import {belastung55} from './nachwirkung55.js'
import {koerper,gehfaehig,haende,unten,regulaer} from './impact-pose.js'
import {lage,unterbrechen} from './impact.js'
import {heldDuty} from './dienst.js'
import {angle,clamp,face,eyes,clear,dist,len,vec,move,stand,sound} from './space.js'
import {freieSicht} from './dienst-sicht.js'
import {hofSicht} from './werkhof-sicht.js'
import {floorAt} from './layout.js'
import {notruf52} from './dienst-hilfe.js'
import {gefahr} from './dienst-schutz.js'
import {beweglichkeit52} from './dienst-wunden.js'
import {sightFactor,brandPanik,imFeuer,abloeschen} from './wirkung.js'

function frei(s,e,a,d,r){
 const v=vec(a),x=e.x+d*v.x,z=e.z+d*v.z
 return !s.transit&&Math.abs(floorAt(x,z,e.y,s)-e.y)<.11&&stand(s,x,e.y,z,r,1.64)&&
  !s.enemies.some(q=>q!==e&&q.hp>0&&Math.abs(q.y-e.y)<1&&Math.hypot(q.x-x,q.z-z)<r+.32)&&
  !imFeuer(s,{x,y:e.y,z})
}
function loeschen(s,e,w,dt,emit){
 const t=s.t
 if(!brandPanik(e,t)&&w.posture!=='roll')return false
 unterbrechen(e);e.walk=0
 if(w.posture==='fall')return true
 if(w.posture==='roll'){
  if(w.wurf&&w.rollUntil>t)return true
  delete w.wurf
  if(w.rollUntil<=t||!e.burn){
   if(abloeschen(s,e))sound(emit,'hilfe51',{x:e.x,y:e.y,z:e.z},{action:'doused',target:e.id})
   delete w.rollUntil;delete w.rollYaw
   w.posture=gehfaehig(e)?'stand':'ground';e.stun=Math.max(e.stun,t+.24)
  }else if(frei(s,e,w.rollYaw,.29,.39)){
   const v=vec(w.rollYaw);move(s,e,dt*v.x*.62,dt*v.z*.62,.38)
  }
  return true
 }
 if(e.burn.stark===false||t-(e.burn.since??t)<.32||e.burn.until-t<.85||
    !haende(e)||e.vy||imFeuer(s,e))return true
 // In schmalen Gängen auch schräg ausweichen, falls beide Seiten blockiert sind.
 for(const winkel of [.5,-.5,.31,-.31,.69,-.69]){
  const a=e.yaw+winkel*Math.PI
  if(![0,.32,.69].every(d=>frei(s,e,a,d,.48))||lage(s,e)<.75)continue
  delete w.crawlUntil;delete w.crawlYaw
  w.posture='roll';w.rollUntil=t+.85;w.rollYaw=a
  break
 }
 return true
}
// Eine liegende Wache muss Kopf und Brust hinter ein Hindernis bringen.
// Sie bewertet nur die letzte bekannte Gefahr und testet den Weg in kleinen
// Schritten. Eine freie Ziellinie oberhalb einer Kiste genügt am Boden nicht.
function deckung52(s,e,blick){
 if(!blick||s.transit)return
 const vorn=vec(e.yaw),weg=face(blick,e)
 const sicher=(x,z)=>!clear(s,blick,{x,y:e.y+.34,z},.02,true)&&
  !clear(s,blick,{x:x+vorn.x*.45,y:e.y+.46,z:z+vorn.z*.45},.02,true)
 if(sicher(e.x,e.z))return null
 let ziel
 for(const offset of [0,.63,-.63,1.1,-1.1,1.57,-1.57,2.06,-2.06]){
  const a=weg+offset,v=vec(a)
  for(let j=1;j<=5;j++){
   const d=j*.29
   if(ziel&&d>=ziel.d||!frei(s,e,a,d,.36))break
   const x=e.x+d*v.x,z=e.z+d*v.z
   if(gefahr(s,{x,y:e.y,z})||!clear(s,{x:e.x,y:e.y+.24,z:e.z},{x,y:e.y+.24,z},.012))break
   if(sicher(x,z)){ziel={a,d};break}
  }
 }
 return ziel
}
function ziehen(s,e,w,dt,emit,ausweichen){
 if(!haende(e)||w.posture==='stand'||e.wind||w.reloadUntil||w.drawUntil>s.t)return
 const basis=haende(e)===1?.49:.65,tempo=basis*beweglichkeit52(e,s.t)
 if(!w.crawlUntil&&s.t>=(w.searchAt||0)){
  const blick=e.visible?eyes(s.p):e.goal?eyes(e.goal):null
  let ziel=deckung52(s,e,blick)
  // Ein bereits geschützter Schütze behält seinen Platz.
  if(ziel===null){w.searchAt=s.t+1.34;return}
  if(!ziel&&ausweichen)for(const q of [1.52,-1.52,2.92]){
   const a=e.yaw+q
   if(frei(s,e,a,.61,.39)&&frei(s,e,a,.31,.39)){
    ziel={a,d:.55};break
   }
  }
  w.searchAt=s.t+(ziel?3.8:1.34)
  if(ziel){
   // Der Weg kann mehrere Sekunden dauern. Das mittlere Tempo
   // berücksichtigt dabei auch die fortschreitende Ermüdung.
   const mitte=basis*beweglichkeit52(e,s.t+.55*ziel.d/tempo)
   w.crawlUntil=s.t+Math.min(3.62,ziel.d/mitte);w.crawlYaw=ziel.a;w.posture='crawl'
   notruf52(s,e,'Ich muss hier weg!',emit)
   sound(emit,'hilfe51',{x:e.x,y:e.y,z:e.z},{action:'crawl',target:e.id})
  }
 }
 if(w.crawlUntil){
  if(s.t<w.crawlUntil&&frei(s,e,w.crawlYaw,.16,.34)){
   const v=vec(w.crawlYaw)
   move(s,e,v.x*dt*tempo,v.z*dt*tempo,.33);e.walk=tempo
  }else{
   delete w.crawlUntil;delete w.crawlYaw
   w.posture='ground';e.shot=s.t+.25;e.walk=0
  }
 }
}
// Bei einer verletzten, noch funktionsfähigen Schusshand bleibt die
// Kurzwaffe dieselbe. Der Wechsel braucht beide freien Hände. Der erste
// Treffer mit vollständigem Griffverlust geht weiterhin über reaktion().
function umgreifen(s,e,w){
 const t=s.t,h=w.last
 if(e.umgriff56==null){
  if(!h||h.zone!==(w.hand<0?'armL':'armR')||t-h.at<.23||t-h.at>1.24||
     w.damage[h.zone]<41||w.damage[h.zone]-w.damage[w.hand<0?'armR':'armL']<28||
     !w.pistol&&!['pistol','compact','revolver'].includes(heldDuty(e,s)?.id))return false
 }
 if(e.kind!=='guard'||!regulaer(s,e)||e.einsatz||e.ko||e.shield||e.resigned||e.disarmed&&!w.pistol||
    e.rearm||e.fetch||e.stun>t||e.state==='flee'||e.state==='report'||e.state==='command'||
    e.tactic||e.assisting!=null||e.hilftBrand!=null||e.versorgungSeit!=null||e.hazardGoal||
    e.wind||e.aim||e.burstLeft||e.reload>t||w.drawUntil>t||w.posture!=='stand'||haende(e)!==2||
    e.umgriff56!=null&&(e.hit>e.umgriff56||t>=e.umgriff56+.44)){
  delete e.umgriff56
  return false
 }
 if(e.umgriff56==null){
  e.umgriff56=t
  e.shot=Math.max(e.shot,t+.56)
 }
 if(t>=e.umgriff56+.22)w.hand=w.damage.armR>w.damage.armL?-1:1
 e.walk=0
 return true
}

export function verletzt(s,e,dt,emit,fireBack,aufgabe){
 const w=e.impact,{t,p}=s
 if(!w)return false
 w.clock=t
 if(w.posture==='fall'&&t-w.fallAt>=.51){
  w.posture='ground';sound(emit,'punch',e)
 }
 if(e.rescuedBy!=null)return false
 if(loeschen(s,e,w,dt,emit))return true
 if(umgreifen(s,e,w))return true
 if(w.posture==='stand'&&!w.pistol&&haende(e)===2)return false
 e.walk=0
 if(unten(e))w.space=lage(s,e)
 if(w.posture==='fall'||e.stun>t||!haende(e)){e.wind=0;e.aim=null;return true}
 const eye=eyes(e),target=eyes(p),d=len(eye,target)
 const visible=d<29&&sightFactor(s,e)>.5&&(s.hof?hofSicht(s,e,eye,target,29,false):
  Math.abs(angle(face(e,p)-e.yaw))<1.61&&freieSicht(s,eye,target,false,null,0))
 e.visible=visible
 if(visible){
  e.lastSeen=t;e.evidence='sight';e.goal={x:p.x,y:p.y,z:p.z};s.alert=2
  if(aufgabe())return true
 }
 if(e.goal)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*1.33,dt*1.33)
 // Auch ohne Ersatzpistole bleiben Kriechwege möglich. Bei akuter
 // Bedrohung hat echte Deckung Vorrang vor dem nächsten Schuss.
 if(w.posture==='crawl'||w.posture==='ground'&&!e.wind&&!w.reloadUntil&&!(w.drawUntil>t)){
  const zurSeite=w.last?.detail==='shin'&&w.searchAt==null||!visible&&!!w.pistol
  ziehen(s,e,w,dt,emit,zurSeite)
  if(w.posture==='crawl')return true
 }
 if(!w.pistol||w.drawUntil>t)return true
 if(w.reloadUntil){
  if(t<w.reloadUntil)return true
  w.mag=e.ammo=Math.min(6,w.reserve);w.reserve-=w.mag;e.reload=0
  delete w.reloadUntil;e.shot=t+.33
 }
 if(!w.mag&&w.reserve&&haende(e)===2&&w.posture!=='crawl'){
  w.reloadUntil=e.reload=t+1.73+.48*belastung55(e,t);sound(emit,'enemyReload',e,heldDuty(e,s).id);return true
 }
 if(!visible||!w.mag){
  e.wind=0;e.aim=null;return true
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
  if(clear(s,m,e.aim,0)&&fireBack(s,e,m,e.aim,false,emit,job)!==false){
   e.ammo=--w.mag;e.shotAt=t;e.attacks++
  }
  e.wind=0;e.aim=null;e.shot=t+(unten(e)?1.45:1.24)
 }
 return true
}
