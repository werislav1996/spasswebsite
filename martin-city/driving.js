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
const bike=Object.freeze({mass:.52,brake:1120,grip:23});
function profile(spec){
 return spec.bike?bike:profiles[spec.family??spec.id??spec.type]||profiles[1]
}
function reset(c){
 c.speed=0;c.course=c.angle;c.slip=0;c.slide=0;c.contacts=[];
}
function repair(c){
 c.health=100;c.dents={};c.repair=0;c.stun=0;c.damageCooldown=0;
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
 c.health=Math.max(0,c.health-amount);
 if(c.health>0)return;
 (s.wrecks||(s.wrecks=[])).push({x:c.x,y:c.y,angle:c.angle,type:c.type,color:c.color,at:s.time});
 game.emit('wreck');
 game.exitCar(true);
 c.active=false;c.repair=14;reset(c);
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
   repair(c);Object.assign(c,{active:true,x:2550,y:355,owned:false});
   game.phase('classic');game.msg('Lara hat den Oldtimer zum Polizeihof gebracht.')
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
 game.damage(amount,sideAt(c,nx,ny))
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
 if(!c.speed)reset(c);
 // Older checkpoints store speed and heading but have no tyre state.
 if(!Number.isFinite(c.course)){c.course=c.angle;c.slide=0;c.contacts=[]}
 const braking=!!input.brake;
 const drift=braking&&Math.abs(turn)>.22&&c.speed>72;
 c.slide+=(Number(drift)-c.slide)*(1-Math.exp(-dt*(drift?17:5)));
 const steer=spec.turn*(1+.24*c.slide)*(1-.12*c.speed/spec.max);
 c.angle+=clamp(turn,-dt*steer,dt*steer);
 const target=active?spec.max*mag*(Math.abs(turn)>1?.29:Math.abs(turn)>.52?.69:1):0;
 const tune=c.tuned&&target>c.speed?1.10:1;
 if(braking)c.speed=Math.max(0,c.speed-phys.brake*(drift?.53:1)*dt);
 else c.speed+=(target-c.speed)*Math.min(1,dt*(active?spec.acc*tune:2.42));
 if(c.speed<1)c.speed=0;
 // The chassis can turn ahead of its velocity. Releasing the brake progressively
 // restores traction instead of snapping the trajectory to the nose of the car.
 const wet=s.weather===0?clamp((Math.cos(s.time/24)-.15)*1.25,0,1):Number(s.weather===1||s.weather===4);
 const grip=phys.grip*(1-.14*wet)*(1-.88*c.slide);
 const lag=angleDiff(c.angle,c.course);
 c.course=c.angle-clamp(lag*Math.exp(-dt*grip),-1.35,1.35)*Math.min(1,c.speed/90);
 const vx=Math.cos(c.course)*c.speed,vy=Math.sin(c.course)*c.speed;
 c.slip=clamp((Math.abs(Math.sin(c.angle-c.course))+(braking?.32:0))*c.speed/188,0,1);
 skid(game,c,spec,c.slip);
 const sx=c.x,sy=c.y;
 const contacts=[];
 if(game.moveBody(c,vx*dt,vy*dt,c.radius)){
   const hitX=Math.abs(c.x-sx-vx*dt)>.0001,hitY=Math.abs(c.y-sy-vy*dt)>.0001;
   const ix=hitX?vx:0,iy=hitY?vy:0,speed=Math.hypot(ix,iy);
   if(speed>0){
     const id='wall:'+Math.sign(ix)+':'+Math.sign(iy);
     contacts.push(id);
     if(!c.contacts.includes(id))impact(game,c,phys.mass,ix/speed,iy/speed,speed,12);
     if(!p.inCar)return;
     c.speed=Math.hypot(vx-ix,vy-iy)*.89;
   }
 }
 Object.assign(p,{x:c.x,y:c.y,angle:c.angle});
 for(const b of s.barriers){
   if(Math.hypot(c.x-b.x,c.y-b.y)>=43)continue;
   const id='barrier:'+b.x+':'+b.y;
   contacts.push(id);
   if(c.contacts.includes(id)||c.speed<80)continue;
   impact(game,c,phys.mass,Math.cos(c.course),Math.sin(c.course),c.speed,4);
   if(!p.inCar)return;
   c.speed*=.25
 }
 for(const o of s.cars){
   if(o===c||!o.active)continue;
   const dx=o.x-c.x,dy=o.y-c.y,d=Math.hypot(dx,dy);
   if(d>=c.radius+o.radius-4)continue;
   contacts.push(o.id);
   if(o.stun>0)continue;
   const nx=d?dx/d:Math.cos(c.angle),ny=d?dy/d:Math.sin(c.angle);
   const otherMass=profile(models?.[o.type]||o).mass;
   const closing=(vx-o.speed*Math.cos(o.angle))*nx+(vy-o.speed*Math.sin(o.angle))*ny;
   if(!c.contacts.includes(o.id)&&closing>75){
     impact(game,c,phys.mass,nx,ny,closing,otherMass,o);
     if(!p.inCar)return;
     c.speed=Math.max(0,c.speed-.62*Math.min(c.speed,closing)*otherMass/(otherMass+phys.mass));
     o.stun=.76
   }
   if(!o.officer){
     const push=dt*clamp(98*phys.mass/otherMass,32,138);
     game.moveBody(o,nx*push,ny*push,o.radius)
   }
 }
 c.contacts=contacts
}
MC.Driving=Object.freeze({profile,step,damage,reset,repair});
})(typeof window==='undefined'?module.exports:window);
