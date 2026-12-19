/* Martin City – fixed-step handling. Physics and damage are independent of rendering. */
(function(root){
'use strict';
const MC=root.MC=root.MC||{};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Relative mass, braking deceleration (world units/s²) and lateral grip (1/s).
const profiles=[
 [ .78,1090,22], // Bergfloh
 [1.15, 920,16], // Zürisee
 [1.39, 798,15], // Kombi
 [1.14, 975,18], // Taxi
 [1.09,1035,14], // GT
 [1.76, 728,13], // Kurier
 [1.56, 830,14], // Pick-up
 [3.20, 605,11], // Bus
 [1.24, 960,18]  // Patrouille
].map(([mass,brake,grip])=>Object.freeze({mass,brake,grip}));
const luxury=Object.freeze({mass:1.95,brake:819,grip:17});
const bike=Object.freeze({mass:.52,brake:1120,grip:23});
// Transient samples belong to this incarnation of the car, never to a save.
const positions=new WeakMap(),impulses=new WeakMap();
function rebase(c){
 positions.delete(c);impulses.delete(c)
}
function profile(spec){
 return spec.body==='luxury'?luxury:spec.bike?bike:profiles[spec.family??spec.id??spec.type]||profiles[1]
}
function reset(c){
 rebase(c);
 c.speed=0;c.course=c.angle;c.slip=0;c.slide=0;c.contacts=[];
 c.handbrake=false;c.motion=null
}
function repair(c){
 rebase(c);
 c.health=100;c.dents={};delete c.glass;delete c.disabledUntil;c.repair=0;c.stun=0;c.damageCooldown=0;
 c.revision=(c.revision||0)+1;
 if(c.motion)c.motion.hood=0
}
function dent(c,amount,side){
 const d=c.dents||(c.dents={});
 d[side]=clamp((d[side]||0)+amount/24,0,1)
}
// Exit before removing the wreck. Keep the passenger, bag and mission in game state.
function damage(game,c,amount,side='front'){
 if(!c.active||amount<=0)return;
 const s=game.s;
 dent(c,amount,side);
 if(s.player.inCar===c.id){
   game.cargoImpact?.(amount)
 }
 if(c.directed)game.nightImpact?.(c,amount,side);
 c.health=Math.max(0,c.health-amount);
 if(amount>=12||c.health<54)c.glass=side;
 fragments(s,c,side,amount);
 if(c.health>0)return;
 (s.wrecks||(s.wrecks=[])).push({id:c.id,revision:c.revision||0,x:c.x,y:c.y,angle:c.angle,type:c.type,color:c.color,at:s.time,cold:amount<10});
 game.emit(amount<10?'collision':'wreck');
 const occupied=s.player.inCar===c.id;
 if(occupied)game.exitCar(true);
 c.active=false;c.repair=14;reset(c);
 if(!occupied)return;
 // The normal forced exit falls back to the car centre in a blocked alley.
 // Find a free place outside the wreck before the short fire animation starts.
 const p=s.player;
 if(Math.hypot(p.x-c.x,p.y-c.y)<c.radius+13){
   search:for(let radius=c.radius+21;radius<=180;radius+=15)for(let i=0;i<16;i++){
     const a=c.angle+(i+4)*Math.PI/8,x=c.x+radius*Math.cos(a),y=c.y+radius*Math.sin(a);
     if(game.isClear(x,y,14)&&!s.cars.some(v=>v.active&&Math.hypot(v.x-x,v.y-y)<v.radius+13)){
       Object.assign(p,{x,y});break search
     }
   }
 }
 p.safe=Math.max(2,p.safe);
 if(c.id==='classic'&&['classic','returnCar'].includes(s.mission.phase)){
   const ready=game.provide(c,'classic',false);
   if(!ready)c.repair=2;
   game.phase('classic');game.msg(ready?'Lara hat den Oldtimer bereitgestellt.':'Lara wartet auf einen freien Stellplatz.')
 }else game.msg('Totalschaden · Ersatzwagen suchen')
}
function sideAt(c,nx,ny){
 const cos=Math.cos(c.angle),sin=Math.sin(c.angle);
 const f=cos*nx+sin*ny,r=cos*ny-sin*nx;
 return Math.abs(f)>=Math.abs(r)?(f>=0?'front':'rear'):(r>=0?'right':'left')
}
// Only closing velocity along the contact normal contributes to impact damage.
function impact(game,c,mass,nx,ny,closing,otherMass,object){
 if(closing<76)return;
 const ratio=otherMass/(mass+otherMass);
 const severity=clamp((closing-60)/340,0,1.25);
 const amount=Math.max(1,Math.round(17*Math.pow(severity,1.28)*ratio));
 if(object&&object.type!==8)dent(object,Math.max(1,Math.round(amount*mass/otherMass)),sideAt(object,-nx,-ny));
 const cos=Math.cos(c.angle),sin=Math.sin(c.angle);
 impulses.set(c,{at:game.s.time,force:Math.min(1,closing/270),x:cos*nx+sin*ny,y:cos*ny-sin*nx});
 game.damage(amount,sideAt(c,nx,ny),closing);
 if(amount>=3)game.impact?.(c,amount,object)
}
// The wheels stay planted. Only the sprung body compresses, then settles.
function recoil(c,time){
 const hit=impulses.get(c);
 if(!hit)return null;
 const t=time-hit.at;
 if(t<0||t>=.21)return null;
 const wave=t<.075?Math.sin(t/.075*Math.PI/2):
   t<.15?.38+.62*Math.cos((t-.075)/.075*Math.PI):-.12*(1+Math.cos((t-.15)/.06*Math.PI));
 return {x:hit.x*wave*hit.force*3,y:hit.y*wave*hit.force*2.6}
}
// Resolve the same two probes as moveBody, including its X-before-Y order.
// Both faces of a recessed corner can belong to the same continuous contact.
function wallContact(game,c,sx,sy,vx,vy,dt,mass,contacts){
 const dx=vx*dt,dy=vy*dt;
 const ix=Math.abs(c.x-sx-dx)>.0001?vx:0,iy=Math.abs(c.y-sy-dy)>.0001?vy:0;
 const normal=Math.hypot(ix,iy);
 if(!normal)return false;
 function wall(x,y,edge){
   const b=game.layout.blocker(game.s.buildings,x,y,c.radius);
   const id='wall:'+(b?b.uid??(b.x+','+b.y):edge);
   if(!contacts.includes(id))contacts.push(id);
   return !c.contacts.includes(id)
 }
 const newX=ix&&wall(sx+dx,sy,'x'+Math.sign(ix));
 const newY=iy&&wall(c.x,sy+dy,'y'+Math.sign(iy));
 const first=newX||newY;
 if(first){
   const x=newX?ix:0,y=newY?iy:0,closing=Math.hypot(x,y);
   impact(game,c,mass,x/closing,y/closing,closing,12);
   if(!game.s.player.inCar)return false
 }
 const tx=vx-ix,ty=vy-iy,tangent=Math.hypot(tx,ty);
 // A residual below two percent at a head-on hit is steering noise.
 c.speed=tangent<Math.max(1,.02*normal)?0:tangent*Math.exp(-dt*(.4+1.2*normal/300));
 if(c.speed)c.course+=angleDiff(Math.atan2(ty,tx),c.course);
 return first&&c.speed>45
}
function skid(game,c,spec,intensity){
 const s=game.s;
 if(intensity<.13||s.time<(s.skidAt||0))return;
 s.skidAt=s.time+.043;
 const axle=spec.len*.32;
 s.skids.push({x:c.x-Math.cos(c.angle)*axle,y:c.y-Math.sin(c.angle)*axle,a:c.course,
   life:4,intensity,width:spec.bike?0:spec.w*.38});
 if(s.time>=(s.squealAt||0)){
   s.squealAt=s.time+.21;
   game.emit('skid',{intensity})
 }
}
function step(game,c,spec,dt,input,models=MC.models){
 const s=game.s,p=s.player,phys=profile(spec);
 const x=input.moveX||0,y=input.moveY||0,mag=Math.min(1,Math.hypot(x,y));
 const active=mag>.08,turn=active?angleDiff(Math.atan2(y,x),c.angle):0;
 if(!c.speed){c.course=c.angle;c.slip=0;c.slide=0}
 c.contacts??=[];
 // Older checkpoints store speed and heading but have no tyre state.
 if(!Number.isFinite(c.course)){c.course=c.angle;c.slide=0;c.contacts=[]}
 const oldAngle=c.angle,oldTail=c.tailAngle??c.angle;
 if(c.pullSide&&c.speed>60)c.angle+=c.pullSide*dt*.38;
 const braking=!!input.brake||game.closed(c);
 c.handbrake=braking;
 const drift=braking&&Math.abs(turn)>.22&&c.speed>72;
 c.slide+=(Number(drift)-c.slide)*(1-Math.exp(-dt*(drift?17:5)));
 const wear=clamp((85-c.health)/85,0,1);
 const steer=(1-.21*wear)*spec.turn*(1+.24*c.slide)*(1-.12*c.speed/spec.max);
 c.angle+=clamp(turn,-dt*steer,dt*steer);
 const target=active?spec.max*(1-.33*wear)*mag*(Math.abs(turn)>1?.29:Math.abs(turn)>.52?.69:1):0;
 let tune=target>c.speed?(c.tuned?1.10:1)*(c.fueledUntil>s.time?1.08:1):1;
 // While sliding, throttle only contributes its component along the wall.
 if(target>c.speed&&c.contacts.some(id=>id.startsWith('wall:')))tune*=Math.max(0,Math.cos(c.angle-c.course));
 if(braking)c.speed=Math.max(0,c.speed-phys.brake*(drift?.53:1)*dt);
 else c.speed+=(target-c.speed)*Math.min(1,dt*(active?spec.acc*tune:2.42));
 if(c.speed<1)c.speed=0;
 // The chassis can turn ahead of its velocity. Releasing the brake progressively
 // restores traction instead of snapping the trajectory to the nose of the car.
 const wet=s.shower?1:s.weather===0?clamp((Math.cos(s.time/24)-.15)*1.25,0,1):Number(s.weather===1||s.weather===4);
 const grip=phys.grip*(1-.25*wear)*(spec.id!==32&&(s.weather===6||s.work?.snow)?.77:1)*(1-.14*wet)*(1-.88*c.slide);
 const lag=angleDiff(c.angle,c.course);
 c.course=c.angle-clamp(lag*Math.exp(-dt*grip),-1.35,1.35)*Math.min(1,c.speed/90);
 const vx=Math.cos(c.course)*c.speed,vy=Math.sin(c.course)*c.speed;
 const sx=c.x,sy=c.y;
 samplePosition(c);
 const contacts=[];
 let scrape=game.moveBody(c,vx*dt,vy*dt,c.radius)&&wallContact(game,c,sx,sy,vx,vy,dt,phys.mass,contacts);
 if(!p.inCar)return;
 if(spec.tail){
   const offset=angleDiff(c.angle,oldTail);
   c.tailAngle=c.angle-clamp(offset*Math.exp(-dt*c.speed/(spec.tail*.82)),-1.19,1.19);
   const back=game.layout.trailer(c);
   if(!game.layout.clear(s,back,false)||s.cars.some(v=>v!==c&&v.active&&game.layout.overlaps(back,v))){
     c.x=sx;c.y=sy;c.angle=oldAngle;c.tailAngle=oldTail;c.speed=0;c.course=c.angle
   }
 }
 Object.assign(p,{x:c.x,y:c.y,angle:c.angle});
 for(const b of s.barriers){
   const hit=game.barrier.contact(b,spec,{x:sx,y:sy,angle:oldAngle},c,s.time,dt);
   if(!hit)continue;
   const id='barrier:'+b.x+':'+b.y+':'+b.opens;
   contacts.push(id);
   if(c.contacts.includes(id))continue;
   const {nx,ny,closing}=hit;
   if(closing>0&&Math.abs(Math.cos(c.course)*ny-Math.sin(c.course)*nx)*c.speed>45)scrape=true;
   if(closing<80)continue;
   impact(game,c,phys.mass,nx,ny,closing,4);
   if(!p.inCar)return;
   c.speed*=1-.75*Math.min(1,closing/c.speed)**2
 }
 for(const o of s.cars){
   if(o===c||!o.active)continue;
   const dx=o.x-c.x,dy=o.y-c.y,d=Math.hypot(dx,dy);
   if(d>=c.radius+o.radius-4)continue;
   contacts.push(o.id);
   if(o.stun>0)continue;
   const nx=d?dx/d:Math.cos(c.angle),ny=d?dy/d:Math.sin(c.angle);
   const otherMass=profile(models?.[o.type]||o).mass;
   const closing=(c.speed*Math.cos(c.course)-o.speed*Math.cos(o.angle))*nx+
     (c.speed*Math.sin(c.course)-o.speed*Math.sin(o.angle))*ny;
   if(!c.contacts.includes(o.id)&&closing>75){
     impact(game,c,phys.mass,nx,ny,closing,otherMass,o);
     if(!p.inCar)return;
     c.speed=Math.max(0,c.speed-.62*Math.min(c.speed,closing)*otherMass/(otherMass+phys.mass));
     o.stun=.76;
     if(!o.directed&&o.type!==8&&closing>150)damage(game,o,Math.round(clamp((closing-100)*.058*phys.mass/otherMass,2,27)),sideAt(o,-nx,-ny));
     if(o.rival)damage(game,o,Math.round(clamp(closing*.13,5,38)),sideAt(o,-nx,-ny));
     if(closing>180)c.course+=Math.sign(ny*Math.cos(c.angle)-nx*Math.sin(c.angle)||1)*Math.min(.58,closing/750);
     game.moveBody(c,-nx*Math.min(9,closing*.023),-ny*Math.min(9,closing*.023),c.radius)
   }
   if(!o.officer){
     const push=dt*clamp(98*phys.mass/otherMass,32,138);
     game.moveBody(o,nx*push,ny*push,o.radius)
   }
 }
 c.contacts=contacts;Object.assign(p,{x:c.x,y:c.y,angle:c.angle});
 const moved=c.x!==sx||c.y!==sy;
 const pos=positions.get(c);
 if(scrape&&moved&&c.speed>45&&!(pos.scrapeUntil>s.time)){
   pos.scrapeUntil=s.time+.16;
   game.emit('scrape',{intensity:Math.min(1,c.speed/275)})
 }
 c.slip=moved?clamp((Math.abs(Math.sin(c.angle-c.course))+(braking?.32:0))*c.speed/188,0,1):0;
 skid(game,c,spec,c.slip)
}
function samplePosition(v){
 let pos=positions.get(v);
 if(!pos){pos={};positions.set(v,pos)}
 pos.x=v.x;pos.y=v.y
}
// Wheel phase follows distance travelled. The signal is armed before a turn
// and held through it, independently of the player's controls.
function wheelMotion(v,dt,wet,spec){
 const m=v.motion??={angle:v.angle,speed:v.speed,roll:0,steer:0,brake:0,
  indicator:0,signalLeft:0,wiper:0,lean:0,load:0,hood:0};
 const moving=v.speed>1,rate=angleDiff(v.angle,m.angle)/dt;
 const accel=(v.speed-m.speed)/dt;
 const turn=moving?clamp(rate/4.2,-1,1):0;
 m.angle=v.angle;m.speed=v.speed;
 const pos=positions.get(v);
 if(pos){
   const travel=Math.hypot(v.x-pos.x,v.y-pos.y);
   // Allow pushback and batched traffic updates, ignore a relocation across town.
   if(travel<=spec.max*Math.max(.067,dt)+9)m.roll=(m.roll+travel)%9
 }
 samplePosition(v);
 m.load+=(clamp(accel/620,-1,1)-m.load)*Math.min(1,dt*10);
 m.steer+=(turn*.46-m.steer)*Math.min(1,dt*13);
 const bike=spec.bike||v.livery==='motor'||v.type===8&&v.unit===3;
 m.lean=bike&&moving?m.lean+(turn*clamp(v.speed/172,0,1)-m.lean)*Math.min(1,dt*9):0;
 m.brake=v.handbrake||accel < -55?.24:Math.max(0,m.brake-dt);
 m.signalLeft=Math.max(0,m.signalLeft-dt);
 if(v.traffic&&v.route?.length>1){
   const n=v.routeIndex,p=v.route[n],next=v.route[(n+1)%v.route.length];
   if(p&&next&&Math.hypot(v.x-p.x,v.y-p.y)<166){
     const upcoming=angleDiff(Math.atan2(next.y-p.y,next.x-p.x),v.angle);
     if(Math.abs(upcoming)>.55){m.indicator=Math.sign(upcoming);m.signalLeft=.8}
   }
   if(Math.abs(turn)>.35){m.indicator=Math.sign(turn);m.signalLeft=.48}
 }
 if(!m.signalLeft)m.indicator=0;
 const covered=!bike&&v.type!==12&&v.type!==18;
 if(covered&&wet>.08&&(moving||v.occupied||v.driverPresent)){
   m.wiper=(m.wiper+dt*(.38+wet*1.17))%1
 }else if(m.wiper)m.wiper=Math.min(1,m.wiper+dt*1.25)%1;
 const raised=covered&&(v.dents?.front||0)>.58&&v.health<75;
 m.hood+=((raised?1:0)-m.hood)*Math.min(1,dt*12);
}
function tick(game,dt,models){
 if(dt<=0)return;
 const s=game.s,wet=s.weather===0?clamp((Math.cos(s.time/24)-.15)*1.25,0,1):
   s.weather===6?.35:Number(s.weather===1||s.weather===4);
 for(const v of s.cars){
   if(!v.active||!models[v.type])continue;
   v.driverPresent=s.player.inCar===v.id||v.kind==='police'&&!v.officer;
   if(v.motion||v.driverPresent||v.traffic||v.speed>0||v.dents?.front)wheelMotion(v,dt,wet,models[v.type]);
   if(s.player.inCar!==v.id)v.handbrake=false
 }
 const keep=(part,seconds)=>{
   if(s.time-part.at>=seconds||Math.hypot(s.player.x-part.x,s.player.y-part.y)>850)return false;
   if(!part.id)return true;
   const v=s.cars.find(c=>c.id===part.id);
   return !!v&&(v.revision||0)===part.revision
 };
 if(s.debris?.length)s.debris=s.debris.filter(part=>keep(part,1.55));
 if(s.wrecks?.length)s.wrecks=s.wrecks.filter(w=>keep(w,2.3))
}
function fragments(s,c,side,amount){
 if(amount<10&&c.health>0)return;
 const face=c.angle+({front:0,rear:Math.PI,left:-Math.PI/2,right:Math.PI/2}[side]||0);
 const pieces=s.debris??=[];
 for(let i=0;i<(c.health?3:7);i++){
   const a=face+Math.sin(31*i+s.time)*1.52;
   pieces.push({id:c.id,revision:c.revision||0,x:c.x+Math.cos(face)*c.radius,y:c.y+Math.sin(face)*c.radius,
     at:s.time,angle:a,spin:(i%2?-1:1)*(5+i),speed:28+(i*29)%78,color:i%3===0?c.color:i%3===1?'#a2b8b9':'#2a3031'})
 }
 if(pieces.length>64)pieces.splice(0,pieces.length-64)
}
MC.Driving=Object.freeze({sideAt,profile,step,damage,reset,repair,tick,recoil});
})(typeof window==='undefined'?module.exports:window);
