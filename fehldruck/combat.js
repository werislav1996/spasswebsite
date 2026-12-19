import {impact,blastDamage} from './environment.js'
import {patrols,spots,floorAt,lamps} from './layout.js'
import {point,dist,len,face,angle,vec,eyes,clear,wall,smokeFree,add,move,clamp,path,ground,sound,stand,yardLight} from './space.js'

const copy=({x,y,z})=>({x,y,z})
export function enemies(groups=patrols){
 let n=0
 return groups.flatMap((group,k)=>group.map(([x,y,z,kind,trigger])=>{
  const id=n++,boss=kind==='boss',shield=boss||kind==='shield'
  return {id,x,y,z,kind,...(trigger?{trigger}:{}),group:k+1,home:{x,y,z},yaw:k===0?Math.PI:k===1&&y?-1.57:Math.PI*.65,
   hp:boss?300:shield?118:85,shield:shield?[1,1]:null,state:'patrol',route:[],suspicion:0,
   check:0,checkBody:1,think:0,shot:0,reload:0,stun:0,lastSeen:-10,attacks:0,step:0,phase:id,hit:-8,
   dead:-1,walk:0,raise:0,wind:0,aim:null,direction:1}
 }))
}
export const active=(s,e)=>e.hp>0&&e.group<=s.stage&&(e.group!==5||s.flags.swap)
export function notice(s,where,radius,quiet=false){
 for(const e of s.enemies){
  if(!active(s,e)||e.state==='combat'||e.state==='report')continue
  const d=dist(e,where)
  if(d>radius||Math.abs(e.y-where.y)>5.6)continue
  if(d>radius*.48&&!clear(s,eyes(e),{...where,y:where.y+1},.3))continue
  e.goal=copy(where);e.state='inspect';e.until=s.t+(quiet?3.5:6);e.think=0
  e.suspicion=Math.max(e.suspicion,quiet?.2:.69)
  if(!quiet)e.heardUntil=s.t+2.5
 }
}
export function hurt(s,amount,src,emit){
 const p=s.p
 if(s.practice||p.hp<=0||s.flags.bossDead||s.mode!=='play')return
 if(s.held==='chair'&&Math.abs(angle(face(p,src)-p.yaw))<1.18){
  if(--s.durability<=0){s.held=null;sound(emit,'wood',p)}
  else sound(emit,'punch',p)
  return
 }
 const armor=Math.min(amount,p.armor)
 p.armor-=armor;p.hp=Math.max(0,p.hp-amount+armor);p.hurt=s.t;p.from=face(p,src)
 sound(emit,'hurt')
 if(!p.hp){s.mode='dead';s.died=s.t;sound(emit,'death');emit({type:'dead'})}
}
function breakShield(s,e,emit){
 e.shield=null;e.breakAt=s.t;e.stun=s.t+(e.kind==='boss'?.18:.59);e.wind=0;e.aim=null
 sound(emit,'shield',e);emit({type:'impact',pos:eyes(e),mat:'metal',force:9})
 if(e.kind==='boss'){
  emit({type:'say',key:'shield'});s.flags.broken=true;e.think=0
  e.state='combat';e.goal=copy(s.p);e.lastSeen=s.t;e.route=[]
 }
}
export function injure(s,e,amount,at,id,emit,options={}){
 if(!active(s,e))return
 const p=s.p,front=Math.abs(angle(face(e,options.source||p)-e.yaw))<1.23
 const head=at.y-e.y>1.48,heavy=['pump','rifle','revolver','grenade','chair','roll','bundle'].includes(id)
 const boss=e.kind==='boss'
 if(e.shield){
  const offset=(at.x-e.x)*Math.cos(e.yaw)+(at.z-e.z)*Math.sin(e.yaw)
  const hinge=Math.abs(Math.abs(offset)-(boss?.527:.46))<.175&&Math.abs(at.y-e.y-(boss?1.472:1.275))<.225
  if(!front||id==='bundle'||id==='roll'||id==='fall'||heavy&&!boss)breakShield(s,e,emit)
  else{
   if(hinge)e.shield[offset<0?0:1]=0
   if(id==='grenade')e.shield=[0,0]
   if(!e.shield.some(Boolean))breakShield(s,e,emit)
   else{sound(emit,'metal',at);emit({type:'impact',mat:'metal',pos:at,force:4})
    if(boss&&s.t>(e.helpAt??0)){emit({type:'hint',text:hinge?'Noch ein helles Scharnier.':'Helle Scharniere treffen oder flankieren.'});e.helpAt=s.t+2.4}}
   return
  }
 }
 // Der massive Stempel deckt beim Anlaufen Kopf und Brust. Die Flanke,
 // Beine und das ganze Ausholen bleiben offen. Auch ein Streifer schadet.
 if(boss&&e.braced&&!e.wind&&front&&at.y-e.y>.9&&at.y-e.y<2.16&&!options.environment){
  amount*=head?.19:.42;sound(emit,'metal',at);emit({type:'impact',pos:at,mat:'metal',force:3})
 }
 const side=(at.x-e.x)*Math.cos(e.yaw)+(at.z-e.z)*Math.sin(e.yaw)
 e.hit=s.t;e.zone=head?'head':at.y-e.y<.77?'leg':Math.abs(side)>.235?'arm':'torso'
 e.direction=Math.sign(Math.abs(side)>.11?side:Math.sin(face(e,options.source||p)-e.yaw))||1
 e.hp=options.ko?0:Math.max(0,e.hp-amount*(head?2.6:1))
 e.stun=Math.max(e.stun,s.t+(boss?.08:heavy?.47:.19));e.state='combat'
 e.goal=copy(p);e.lastSeen=s.t;e.suspicion=1
 if(!boss){e.wind=0;e.seekAt=0;e.think=0}
 s.stats.hits++;s.hit=s.t
 const info={id,head,heavy,ko:!!options.ko,boss,at:copy(at),dir:face(options.source||p,e),target:e.id,press:id==='press'}
 emit({type:'blood',...info});sound(emit,options.ko?'punch':'flesh',at)
 if(e.hp)return
 e.dead=s.t;e.ko=info.ko;e.state=e.ko?'ko':'dead';e.wind=0;e.fall=info.dir
 e.sever=heavy&&!boss;e.push=id==='fall'?0:heavy?4.8:1.5;e.fallFrom=Math.max(e.fallFrom??0,e.y);e.braced=false
 if(!s.op&&!e.id&&!s.flags.card&&!s.practice)s.dropCard={x:e.x,y:e.y+.23,z:e.z}
 if(e.ko)s.stats.ko++;else s.stats.kills++
 if(head)s.stats.heads++
 emit({type:'kill',...info,fall:id==='fall',special:boss||head||id==='bow'||options.environment})
 if(boss){
  s.flags.bossDead=true;s.flags.crushed=info.press;s.victoryAt=s.t
  for(const m of s.enemies)if(m.hp>0){m.state='flee';m.wind=0}
  emit({type:'say',key:'win'});s.checkpoint=6;emit({type:'save'})
 }
}
export function aimHit(s,start,v,range){
 const stop=wall(s,start,v,range)
 let d=stop.d,victim=null
 for(const e of s.enemies){
  if(!active(s,e))continue
  if(e.shield){
   // Die Scharnierposition liegt in der Ebene des Schilds, vor dem Körper.
   const normal=vec(e.yaw),dot=v.x*normal.x+v.z*normal.z,arm=e.kind==='boss'?.70:.613
   const plane=((e.x-start.x)*normal.x+(e.z-start.z)*normal.z+arm)/dot
   if(dot<-.28&&plane>=0&&plane<d){
    const q=add(start,v,plane),offset=(q.x-e.x)*Math.cos(e.yaw)+(q.z-e.z)*Math.sin(e.yaw)
    if(Math.abs(offset)<arm+.09&&q.y-e.y>.27&&q.y-e.y<(e.kind==='boss'?2.14:1.89)){d=plane;victim=e;continue}
   }
  }
  const flat=v.x*v.x+v.z*v.z,t=((e.x-start.x)*v.x+(e.z-start.z)*v.z)/(flat||.0001)
  const u=clamp(t,0,d)
  if(t<-.1||t>d+.8)continue
  const y=start.y+v.y*u-e.y,dx=start.x+v.x*u-e.x,dz=start.z+v.z*u-e.z
  const radius=e.kind==='boss'?.47:y>1.5?.245:.36
  if(y<-.025||y>(e.kind==='boss'?2.12:1.92)||dx*dx+dz*dz>radius*radius)continue
  const near=Math.max(0,t-Math.sqrt(Math.max(0,radius*radius-(start.x+v.x*t-e.x)**2-(start.z+v.z*t-e.z)**2))/Math.sqrt(flat||1))
  if(near<d){victim=e;d=near}
 }
 return {at:add(start,v,d),d,victim,body:victim?null:stop.body}
}
export function push(s,emit,force=1){
 const p=s.p
 sound(emit,'punch')
 for(const e of s.enemies)if(active(s,e)&&len(p,e)<2.65&&Math.abs(angle(face(p,e)-p.yaw))<1.02&&clear(s,eyes(p),eyes(e))){
  if(e.kind==='boss'&&e.hp<=115&&dist(e,point(spots.press))<4.6){
   injure(s,e,999,eyes(e),'press',emit,{environment:true});sound(emit,'press',e);return
  }
  const dir=face(p,e)
  injure(s,e,33*force,{...e,y:e.y+1},s.held==='chair'?'chair':'punch',emit)
  if(e.kind!=='boss'||!e.shield){e.fall=dir;e.push=6.12*force*(e.kind==='boss'?.42:1);e.fallFrom=e.y;e.route=[];e.think=0}
  e.stun=s.t+(e.kind==='boss'?.21:.6)
  if(s.held==='chair'&&--s.durability<=0){s.held=null;sound(emit,'wood',e)}
  break
 }
}
export function shot(s,a,emit){
 const p=s.p,start=eyes(p),origin=a.origin
 emit(a);s.stats.shots++;notice(s,p,a.silent?3.5:38)
 let seed=a.seed
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296-.5)*2
 if(!clear(s,start,origin,0)){
  const d=len(start,origin),q=wall(s,start,{x:(origin.x-start.x)/d,y:(origin.y-start.y)/d,z:(origin.z-start.z)/d},d)
  if(q.body)impact(s,q,a,emit)
  return
 }
 for(let i=0;i<a.pellets;i++){
  const dir=vec(a.yaw+a.spread*random(),a.pitch+a.spread*random()),hit=aimHit(s,start,dir,a.range),target=hit.at
  if(!clear(s,origin,target,.05)){const delta=len(origin,target),q=wall(s,origin,{x:(target.x-origin.x)/delta,y:(target.y-origin.y)/delta,z:(target.z-origin.z)/delta},delta)
   if(q.body){impact(s,q,a,emit,i<4);continue}}
  if(a.id==='bow'){
   const n=52/Math.max(.2,len(origin,target))
   s.projectiles.push({...origin,vx:(target.x-origin.x)*n,vy:(target.y-origin.y)*n+.64,vz:(target.z-origin.z)*n,born:s.t,item:'bow',damage:a.damage})
  }else if(hit.victim){
   if(!i)emit({type:'trace',start:origin,end:target})
   injure(s,hit.victim,a.damage,target,a.id,emit)
  }else if(hit.body)impact(s,hit,a,emit,i<4)
 }
}
export function toss(s,item,high,emit){
 const p=s.p,v=vec(p.yaw,p.pitch+(high?.39:.14)),speed=high?15:7
 const eye=eyes(p),hand=add(add(eye,vec(p.yaw,p.pitch),.52),vec(p.yaw+Math.PI/2),.035)
 hand.y-=.055
 const from=clear(s,eye,hand,0)?hand:eye
 s.projectiles.push({...from,vx:v.x*speed,vy:v.y*speed+1,vz:v.z*speed,born:s.t,bounces:0,item})
 sound(emit,'throw')
}
export function fly(s,dt,emit){
 s.projectiles=s.projectiles.filter(q=>{
  const age=s.t-q.born,bow=q.item==='bow',bomb=q.item==='grenade'
  if(!bow&&age<=0)return true
  q.vy-=(bow?5.5:15)*dt
  const speed=Math.hypot(q.vx,q.vy,q.vz),v={x:q.vx/(speed||1),y:q.vy/(speed||1),z:q.vz/(speed||1)}
  const hit=aimHit(s,q,v,speed*dt),at=hit.at
  if(bow&&(hit.victim||hit.body)){
   if(hit.victim)injure(s,hit.victim,q.damage,at,'bow',emit)
   else impact(s,hit,{id:'bow'},emit)
   return false
  }
  if(!bow&&(hit.body||hit.victim||at.y<=floorAt(at.x,at.z,q.y,s)+.06)){
   if(!bomb){
    if(hit.victim)injure(s,hit.victim,21,at,q.item,emit)
    else if(hit.body?.damageId)impact(s,hit,{id:q.item},emit,false)
    sound(emit,q.item==='ashtray'?'metal':'glass',at);notice(s,at,15,true)
    emit({type:'impact',pos:at,mat:'glass',force:11});return false
   }
   if(q.bounces<2){sound(emit,'bounce',q);q.bounces++}
   if(hit.body&&hit.body.high>q.y+.1||hit.victim){q.vx*=-.32;q.vz*=-.32}
   else{q.vy=q.bounces>=2?0:Math.abs(q.vy)*.43;q.vx*=.62;q.vz*=.62}
  }else Object.assign(q,at)
  if(bomb&&age>2.12){
   const src={...q,y:q.y+.23}
   sound(emit,'explode',q);notice(s,q,35);emit({type:'boom',pos:src})
   for(const e of s.enemies)if(active(s,e)&&len(q,e)<6&&clear(s,src,eyes(e)))injure(s,e,220-25*len(q,e),{...e,y:e.y+1},'grenade',emit,{environment:true,source:q})
   if(len(q,s.p)<5&&clear(s,src,eyes(s.p)))hurt(s,Math.round(75-13*len(q,s.p)),q,emit)
   blastDamage(s,src,emit)
   return false
  }
  return age<4
 })
 s.clouds=s.clouds.filter(q=>q.until>s.t)
}

function order(s,e,dest,speed,dt,emit){
 if(dist(e,dest)<.32&&Math.abs(e.y-dest.y)<.5){e.walk=0;return}
 if(s.t>=e.think){
  e.think=s.t+.8+e.id%4*.09
  e.route=clear(s,{...e,y:e.y+.44},{...dest,y:dest.y+.44})&&Math.abs(e.y-dest.y)<.35?[]:path(s,e,dest,320)
 }
 while(e.route.length&&dist(e,e.route[0])<.28)e.route.shift()
 const toward=e.route[0]||dest,a=face(e,toward),dx=Math.sin(a),dz=-Math.cos(a)
 const old=copy(e)
 move(s,e,dx*dt*speed,dz*dt*speed,.3)
 const delta=dist(e,old)
 e.walk=delta/dt;e.phase+=delta*4.5;e.step+=delta
 if(e.state!=='combat'||s.t-e.lastSeen>.4)e.yaw+=clamp(angle(a-e.yaw),-dt*4,dt*4)
 if(e.step>1.38){
  e.step=0
  if(dist(e,s.p)<17){sound(emit,'step',e,ground(e,s));if(dist(e,s.p)<9&&!clear(s,eyes(s.p),eyes(e)))emit({type:'word',pos:eyes(e),word:'TAPP'})}
 }
}
const shout=(s,key,e,emit)=>{if(s.t>s.nextBark){s.nextBark=s.t+4;emit({type:'say',key,pos:copy(e),ambient:true})}}
function sense(s,e,dt,emit){
 const p=s.p,f=s.flags,t=s.t,d=dist(e,p),boss=e.kind==='boss'
 const unlit=!boss&&lamps.some(b=>s.damage?.[b.damageId]&&dist(b,p)<b.radius&&b.y>p.y&&b.y-p.y<9)
 const beam=!s.op&&e.group===1&&p.y<1&&p.z<61&&p.z>41?yardLight(s):null
 const lit=beam&&!beam.blocked&&((p.x-beam.x)/3.6)**2+((p.z-beam.z)/2.65)**2<1
 const dark=!lit&&(f.power&&e.group===3||unlit&&p.speed<3.8),alerted=e.state==='combat'||t<e.heardUntil
 const limit=(dark?10:e.kind==='sniper'?46:alerted?39:33)*(p.crouch&&!alerted?.60:1)
 const looking=Math.abs(angle(face(e,p)-e.yaw))<(alerted?1.75:1.14)
 const a=eyes(e),b=eyes(p)
 e.visible=!!f.shot&&(d<1.7||looking&&d<limit)&&smokeFree(s,a,b)&&clear(s,a,b)
 if(!e.visible&&e.state==='patrol'&&t>e.checkBody){
  e.checkBody=t+1
  const body=s.enemies.find(q=>q.ko&&!q.found&&dist(e,q)<8&&clear(s,a,{...q,y:q.y+.3}))
  if(body){body.found=true;shout(s,'down',e,emit);notice(s,body,13)}
 }
 if(e.visible){
  // Nur aus zwei Sichtproben vorhalten. Rauch, Wände und Sichtverlust
  // löschen die Beobachtung. Ein Richtungswechsel schlägt den Vorhalt.
  const elapsed=t-e.lastSeen
  if(e.goal&&elapsed>.02&&elapsed<.19){
   e.leadX=clamp((p.x-e.goal.x)/elapsed,-5.8,5.8)
   e.leadZ=clamp((p.z-e.goal.z)/elapsed,-5.8,5.8)
  }else e.leadX=e.leadZ=0
  e.goal=copy(p);e.lastSeen=t
  e.suspicion=clamp(e.suspicion+dt*(boss?10:alerted?5.4:p.speed>4?3.5:2.45)*(p.crouch?.43:1)*(d<6?2:1)*(lit?1.5:dark?.63:1))
  if(e.state==='report'){
   if(t>=e.until){e.state='combat';s.stats.alarms++;notice(s,e,29);sound(emit,'alarm',e)}
  }else if(e.suspicion>=.995&&e.state!=='combat'){
   e.state=e.kind==='radio'&&!dark?'report':'combat'
   if(e.state==='report'){e.until=t+1.3;sound(emit,'radio',e);shout(s,'radio',e,emit)}
   else if(!boss){shout(s,'found',e,emit);notice(s,e,11)}
   e.shot=t+(alerted?.025:.11)
  }else if(e.state!=='combat')e.state='suspect'
 }else{
  e.leadX=e.leadZ=0
  if(e.state==='report'&&t>=e.until){e.state='combat';s.stats.alarms++;notice(s,e,29);sound(emit,'alarm',e)}
  if(e.state==='suspect'){e.state='inspect';e.until=t+3.6}
  if(e.state==='combat'&&t-e.lastSeen>3.5){e.state='search';e.until=t+5;e.think=0;e.flank=null;e.cover=null;shout(s,'lost',e,emit)}
  if(['inspect','search'].includes(e.state)&&t>e.until){e.state='return';e.think=0}
  e.suspicion=clamp(e.suspicion-dt*.21)
 }
}
// Impuls und Schwerkraft gelten auch vor dem K.o. Die Fallhöhe bleibt
// für die nachlaufende Bilderfolge erhalten, der Aufprall wird nur einmal gewertet.
function displacement(s,e,dt,emit){
 if(e.push>.01){
  const v=vec(e.fall),dx=v.x*dt*e.push,dz=v.z*dt*e.push
  move(s,e,dx,dz,.26,true)
  e.push*=Math.exp(-dt*3.5)
 }
 const floor=floorAt(e.x,e.z,e.y,s)
 if(e.y<=floor+.002&&!e.vy){e.y=floor;return false}
 if(!e.vy){e.fallFrom=e.y;e.wind=0;e.aim=null;e.walk=0;e.braced=false}
 e.vy=(e.vy||0)-16.8*dt
 e.y+=e.vy*dt
 if(e.y>floor)return true
 const height=e.fallFrom-floor
 e.y=floor;e.vy=0;e.route=[];e.think=0
 if(height>1.3){
  sound(emit,'punch',e);emit({type:'impact',mat:ground(e,s),pos:copy(e),force:6})
  if(e.hp>0){
   injure(s,e,Math.round((height-1.25)*16),{...e,y:floor+.45},'fall',emit,{environment:true})
   e.stun=s.t+.72
  }
 }
 return false
}
// Seitliche Position mit freiem Anmarsch, Sichtschutz und Abstand zum Partner.
function position(s,e,cover){
 const side=e.id%2?1:-1,a=eyes(s.p),b=copy(e)
 for(const n of [side,-side])for(const r of [1.35,2.35,3.6,4.75]){
  const q=add(b,vec(e.yaw+n*(cover?1.65:1.08)),r)
  if(!stand(s,q.x,q.y,q.z,.34)||Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)>.39||
     !clear(s,{...b,y:b.y+.38},{...q,y:q.y+.38})||
     s.enemies.some(o=>o!==e&&o.hp>0&&dist(o.cover||o,q)<1.14))continue
  if(clear(s,a,{...q,y:q.y+(cover?1.07:1.52)})!==cover)return q
 }
 return null
}
function track(e,p,delay){
 const goal=eyes(p),time=delay*(e.kind==='sniper'?.95:e.kind==='boss'?.69:.86)
 goal.x+=time*(e.leadX||0);goal.z+=time*(e.leadZ||0)
 return goal
}
function fireBack(s,e,src,aim,boss,emit){
 const p=eyes(s.p),d=len(src,aim),v={x:(aim.x-src.x)/(d||1),y:(aim.y-src.y)/(d||1),z:(aim.z-src.z)/(d||1)}
 const hit=wall(s,src,v,Math.max(d+6,12)),delta=clamp((p.x-src.x)*v.x+(p.y-src.y)*v.y+(p.z-src.z)*v.z,0,hit.d)
 const at=add(src,v,delta),caught=dist(at,p)<(boss?.48:.34)&&at.y>p.y-s.p.eye&&at.y<p.y+.24&&clear(s,src,p)&&smokeFree(s,src,p)
 emit({type:'hostile',pos:src,end:caught?at:hit.at,id:boss?'rifle':e.kind==='sniper'?'carbine':'pistol',time:s.t,attacker:e.id})
 if(caught)hurt(s,boss?22:e.kind==='sniper'?13:7,e,emit)
 else if(hit.body)impact(s,hit,{id:boss?'rifle':e.kind==='sniper'?'carbine':'pistol'},emit)
}
function partnerOf(s,e){
 let nearest=null,best=15
 for(const q of s.enemies){
  if(q===e||q.group!==e.group||q.hp<=0||q.state!=='combat'||Math.abs(q.y-e.y)>.85||
     ['melee','boss','sniper'].includes(q.kind)||s.t-q.lastSeen>3.5)continue
  const d=dist(e,q)
  if(d<best){best=d;nearest=q}
 }
 return nearest
}
function reloadBehindCover(s,e,emit){
 e.reload=s.t+2.2;e.volley=0;e.flank=null;e.cover=position(s,e,true);e.think=0
 sound(emit,'magOut',e)
}
// Der Schlag bleibt an die beim Ausholen vorgemerkte Stelle gebunden.
// Nur eine echte Tischkante innerhalb der Reichweite fängt den Stempel.
function tableUnderStamp(s,e,aim){
 const d=dist(e,aim)
 if(d<.05)return null
 const v={x:(aim.x-e.x)/d,y:0,z:(aim.z-e.z)/d}
 const hit=wall(s,{x:e.x,y:e.y+.78,z:e.z},v,Math.min(1.71,d+.83))
 if(hit.body?.kind!=='cart'||hit.body.high-e.y>1.1)return null
 const b=hit.body
 const contact={x:clamp(hit.at.x+v.x*.22,b.left+.1,b.right-.1),y:b.high,z:clamp(hit.at.z+v.z*.22,b.back+.1,b.front-.1)}
 return dist(e,contact)<=1.94?contact:null
}
export function ai(s,dt,emit){
 const {p,t}=s
 let count=s.enemies.reduce((n,e)=>n+Number(active(s,e)&&e.wind>0),0);s.alert=0;s.reporting=null
 for(const e of s.enemies){
  if(e.hp<=0){displacement(s,e,dt,emit);continue}
  if(!active(s,e)||displacement(s,e,dt,emit)||e.hp<=0)continue
  if(s.practice){if(e.id===1)e.x=22+3*Math.sin(t);if(e.id===2)e.x=20+2.8*Math.sin(t*.6);continue}
  if(s.flags.bossDead){if(t-s.victoryAt<5)order(s,e,e.home,3,dt,emit);continue}
  if(dist(e,p)>46&&e.state==='patrol')continue
  const boss=e.kind==='boss',melee=e.kind==='melee'||boss&&!e.shield,d=dist(e,p)
  if(boss)e.braced=!e.shield&&!e.wind&&t>=e.stun&&d>2.95
  if(e.stun>t){e.walk=0;continue}
  if(t>=e.check){
   sense(s,e,Math.min(.16,t-(e.sensed??t-.08)),emit)
   e.check=t+.075+.007*(e.id%5);e.sensed=t
  }
  if(boss&&e.shield&&!e.visible&&!e.wind&&e.y>=4.95){
   const watch={x:51.89,y:5,z:39.53}
   if(dist(e,watch)>.33)order(s,e,watch,2.5,dt,emit)
   else{e.walk=0;e.yaw+=clamp(angle(Math.PI+.19*Math.sin(t*1.3)-e.yaw),-dt*2.4,dt*2.4)}
   continue
  }
  if(boss&&!e.shield&&e.y>.01&&(e.goal?.y??0)<2&&!e.wind){
   // Durchgehender Abstieg über den realen Westlauf. Die letzte
   // Sichtung bleibt gespeichert, auch wenn die Brüstung sie verdeckt.
   e.state='combat';e.until=t+4
   const next=e.x>47.55?{x:47.12,y:5,z:38.24}:{x:36.45,y:0,z:38.24}
   order(s,e,next,4.36,dt,emit)
   if(e.visible||e.goal)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*7,dt*7)
   if(e.y<.02){e.lastSeen=t;e.think=0;e.route=[]}
   continue
  }
  if(e.state==='report'){s.reporting=e;s.alert=Math.max(1,s.alert);continue}
  e.walk=0
  if(e.state==='combat'||e.state==='suspect'){
   s.alert=Math.max(s.alert,e.state==='combat'?2:1)
   if(e.visible&&!e.wind)e.yaw+=clamp(angle(face(e,p)-e.yaw),-dt*(boss?2.32:5),dt*(boss?2.32:5))
   if(e.state==='suspect')continue
   if(e.reload>t){if(e.cover)order(s,e,e.cover,2.81,dt,emit);continue}
   if(!melee&&!boss&&!e.wind&&e.volley>=4){
    const partner=partnerOf(s,e)
    if(!partner||partner.reload<=t)reloadBehindCover(s,e,emit)
    else if(e.cover)order(s,e,e.cover,2.81,dt,emit)
    continue
   }
   if(!melee&&!boss&&e.kind!=='sniper'&&!e.wind&&e.visible&&t>=(e.seekAt??0)){
    e.seekAt=t+2.1+(e.id%3)*.37
    e.cover=position(s,e,true)
    const partner=partnerOf(s,e)
    const flank=partner&&partner.visible&&partner.reload<=t&&!e.shield&&
      (partner.shield||e.id<partner.id)
    e.flank=flank?position(s,e,false):null
    e.think=0
    if(e.flank)shout(s,'flank',e,emit)
    e.peekAt=t+(e.flank?1.08:.78)
   }
   const inRange=melee?d<(boss?2.95:1.84)&&Math.abs(e.y-p.y)<1.3:d<42
   if(e.wind){
    if(t>=e.wind){
     const aim=e.aim,src=eyes(e)
     e.wind=0;e.shot=t+(boss?1.02:melee?1.2:e.kind==='sniper'?1.95:1.13)
     const line=clear(s,src,eyes(p))&&smokeFree(s,src,eyes(p))&&Math.abs(angle(face(e,p)-e.yaw))<(melee?.94:.43)
     if(melee){
      e.slam=t
      if(line&&inRange&&dist(aim,p)<1.35){sound(emit,'stamp',e);hurt(s,boss?28:15,e,emit)}
      else {
       e.stun=t+1.23;e.missedAt=t;e.tableHit=boss?tableUnderStamp(s,e,aim):null
       const contact=e.tableHit||{x:aim.x,y:floorAt(aim.x,aim.z,e.y,s),z:aim.z}
       sound(emit,e.tableHit?'stampTable':'stampMiss',contact);emit({type:'word',word:'KLONK',pos:contact})
      }
     }else{
      fireBack(s,e,src,aim,boss,emit)
      e.attacks++
      if(!boss){
       const partner=partnerOf(s,e)
       e.volley=(e.volley??((e.attacks-1)%4))+1
       // Das erste Magazin wird versetzt gewechselt. Ist die andere Wache
       // noch beschäftigt, bleibt die leere Waffe unten, bis sie bereit ist.
       if((!partner||partner.reload<=t)&&(e.volley>=4||
          e.volley===3&&partner?.visible&&e.id<partner.id))reloadBehindCover(s,e,emit)
      }
     }
    }
   }else if(e.visible&&inRange&&t>=e.shot&&count<4&&Math.abs(angle(face(e,p)-e.yaw))<.21){
    e.raise=t;e.wind=t+(boss?melee?.78:.89:melee?.52:e.kind==='sniper'?.66:.35)
    e.aim=melee?eyes(p):track(e,p,e.wind-t);e.braced=false
    if(melee)e.tableHit=null
    if(melee||boss)sound(emit,'windup',e)
    count++
   }else if(e.peekAt>t&&(e.flank||e.cover)&&e.shot>t){
    order(s,e,e.flank||e.cover,2.72,dt,emit)
   }else if(!e.visible||melee&&!inRange||!boss&&d>13&&e.kind!=='sniper'){
    order(s,e,e.goal||e.home,melee?boss?4.47:3.59:2.16,dt,emit)
   }
  }else if(e.state==='inspect'||e.state==='search'){
   s.alert=Math.max(s.alert,1)
   if(e.goal&&dist(e,e.goal)>.8){
    if(e.heardUntil>t)e.yaw+=clamp(angle(face(e,e.goal)-e.yaw),-dt*5.2,dt*5.2)
    order(s,e,e.goal,e.heardUntil>t?2.72:1.63,dt,emit)
   }
   else e.yaw+=Math.sin(t*2.4)*dt*1.55
  }else if(e.state==='return'){
   if(dist(e,e.home)<.67)e.state='patrol'
   else order(s,e,e.home,1.15,dt,emit)
  }else if(!boss){
   const target={...e.home}
   if(e.kind==='sniper'||e.kind==='radio'){e.yaw+=Math.cos(t*.91+e.id)*dt*.6;continue}
   const dir=e.id%2?'x':'z'
   target[dir]+=Math.sin(t*.38+e.id)*2.95
   order(s,e,target,.81,dt,emit)
  }
 }
}
