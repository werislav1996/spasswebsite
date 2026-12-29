// Nur diese drei festen Posten haben freie Fernsicht auf den Gegenhang.
// Der normale Dienst behält seine kurzen Distanzen und seine Rollenidentität.
import {posts,duty} from './dienst.js'
import {freieSchussbahn} from './dienst-sicht.js'
import {eyes,face,len,dist,angle,clear,wall,sound,clamp} from './space.js'
import {einsatzbereit,haende} from './impact-pose.js'
const fenster=[
 [14,'Westgalerie',-14],
 [17,'Werkdach',0],
 [31,'Ostwachhaus',14]
]
const position=({x,y,z})=>({x,y,z})
const reichweite=145
function sichtbar(s,e,a,b,gasClear){
 if(len(a,b)>reichweite||Math.abs(angle(face(a,b)-e.yaw))>.64)return false
 if(!gasClear(s,a,b)||!smokeFree3D(s,a,b))return false
 return clear(s,a,b)
}
// Die normale Rauchprobe liegt auf Augenhöhe. Im Steilwinkel zählt die
// Höhe an der Wolke, unabhängig davon, von welchem Ende geprüft wird.
function smokeFree3D(s,a,b){
 const x=b.x-a.x,z=b.z-a.z
 return !s.clouds.some(q=>{
  const u=clamp(((q.x-a.x)*x+(q.z-a.z)*z)/(x*x+z*z||1))
  return Math.abs(q.y-a.y-(b.y-a.y)*u)<3&&Math.hypot(a.x+x*u-q.x,a.z+z*u-q.z)<2.8
 })
}
function beton(s,src,p){
 // Peile die echte Brüstung oder die Wange an. Ein freier Strahl löst
 // weder einen fiktiven Einschlag noch den Verbrauch des Warnschusses aus.
 for(const x of [-.8,.8,-1.6,1.6,-2.6,2.6])for(const h of [.8,.35,1.6]){
  const ziel={x:p.x+x,y:p.y+h,z:p.z},d=len(src,ziel)
  const v={x:(ziel.x-src.x)/d,y:(ziel.y-src.y)/d,z:(ziel.z-src.z)/d}
  const hit=wall(s,src,v,d+1)
  if(hit.body&&!hit.body.fahrzeug&&dist(hit.at,p)<5&&hit.at.y>p.y-.1&&hit.at.y<p.y+3)return hit
 }
}
function absetzen(a,e){
 e.wind=0;e.aim=null
 if(a.warnung?.id===e.id)a.warnung=null
}
export function fernwache(s,dt,emit,fireBack,impact,gasClear){
 const {sw,t,p}=s,a=sw.adlerauge
 for(const [id,name,x] of fenster){
  const e=s.enemies[id]
  const bereit=sw.phase>=3&&!a.zug.gesichert&&(id===14||e.stellung)&&
   e.hp>0&&!e.board&&!e.escaped&&!e.disarmed&&!e.burn&&e.stun<=t&&e.reload<=t&&
   einsatzbereit(e)&&haende(e)&&!e.impact?.pistol&&duty(e,s)===posts.sniper
  if(!bereit){absetzen(a,e);e.visible=false;continue}
  const src=eyes(e),ziel=eyes(p)
  const ton=e.akustik
  const beobachtung=ton?.art==='shot'&&ton.schuetze===-1&&ton.bis>t?ton:{x:id===17&&e.wechsel?-14:x,z:0}
  if(!e.visible)e.yaw+=clamp(angle(face(e,beobachtung)-e.yaw),-dt*1.6,dt*1.6)
  e.visible=sichtbar(s,e,src,ziel,gasClear)
  if(!e.visible){
   absetzen(a,e)
   if(e.state==='combat')e.state='patrol'
   continue
  }
  e.state='combat';e.lastSeen=t;e.goal=position(p)
  e.yaw+=clamp(angle(face(src,ziel)-e.yaw),-dt*1.8,dt*1.8)
  if(Math.abs(angle(face(e,p)-e.yaw))>.12||e.shot>t||t<a.ruhe)continue
  if(a.warnung&&a.warnung.id!==id)continue
  const warnschuss=id===14&&!a.warnschuss
  if(!e.wind){
   const dauer={easy:2.1,normal:1.5,hard:1.25}[s.difficulty]??1.5
   e.raise=t;e.wind=t+dauer;e.aim=position(ziel)
   a.warnung={id,name,ab:t,bis:e.wind}
   sound(emit,'scopeWarn',position(e),'rifle')
   continue
  }
  if(t<e.wind){
   if(e.wind-t>.24)e.aim=position(ziel)
   continue
  }
  const aim=e.aim
  absetzen(a,e)
  if(warnschuss){
   const hit=beton(s,src,p)
   if(!hit||!freieSchussbahn(s,e,src,hit.at)){e.shot=t+1;continue}
   a.warnschuss=true
   emit({type:'hostile',pos:src,end:hit.at,id:'rifle',time:t,attacker:id})
   impact(s,hit,{id:'rifle'},emit,true)
   sound(emit,'whiz',hit.at,{id:'rifle',miss:1,side:Math.sign(hit.at.x-p.x)})
  }else{
   if(fireBack(s,e,src,aim,false,emit,{...posts.sniper,range:reichweite,damage:18})===false){e.shot=t+.25;continue}
   if(id===17)e.wechsel=true
  }
  e.shotAt=t;e.shot=t+posts.sniper.delay;e.attacks++;a.ruhe=t+1.15
  e.ammo=(e.ammo??posts.sniper.ammo)-1
  if(!e.ammo){
   e.reload=t+posts.sniper.reload;e.ammo=posts.sniper.ammo
   sound(emit,'enemyReload',position(e),'rifle')
  }
 }
}
