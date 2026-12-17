/* Traffic follows the surveyed lane centre, then a tangent quarter-turn.
 * All progress is measured from actual position, including after a collision. */
(function(root){
'use strict';
root.installFlow=function(MC){
 const {models,Layout:L,clamp,City}=MC,abs=Math.abs;
 const radius=c=>models[c.type].len>=90?68:52;
 function approach(c){
   const n=c.route.length,b=c.route[c.routeIndex],a=c.route[(c.routeIndex+n-1)%n];
   const u=Math.sign(b.x-a.x),v=Math.sign(b.y-a.y);
   return {b,u,v,d:(b.x-c.x)*u+(b.y-c.y)*v,x:b.x+35*(u+v),y:b.y+35*(v-u)}
 }
 function at(r,d,side=0){
   const {b,u,v}=r,x=b.x-u*d,y=b.y-v*d;
   return {x:x-v*side+(v?L.offset(true,r.x,y):0),y:y+u*side+(u?L.offset(false,r.y,x):0)}
 }
 function start(c){
   const r=approach(c),p=at(r,r.d),ahead=at(r,r.d-4);
   Object.assign(c,p,{angle:Math.atan2(ahead.y-p.y,ahead.x-p.x)})
 }
 function bend(r,R,t){
   const f=R*(Math.sin(t)-1),h=R*(1-Math.cos(t));
   return {x:r.b.x+r.u*f-r.v*h,y:r.b.y+r.v*f+r.u*h}
 }
 function gapAtExit(s,c,r){
   const R=radius(c);
   for(const other of MC.Transit.nearby(s,c)){
     if(!other.active||other===c||abs(other.x-r.x)>260||abs(other.y-r.y)>260)continue;
     const x=other.x-r.b.x,y=other.y-r.b.y;
     const along=-x*r.v+y*r.u,side=x*r.u+y*r.v;
     if(along>R*.55&&along<105+(models[c.type].len+models[other.type].len)/2&&abs(side)<42)return false
   }
   return true
 }
 function bypass(s,c,r,obstacle){
   const size=models[c.type],other=models[obstacle.type];
   const w=abs(Math.cos(obstacle.angle)*r.u+Math.sin(obstacle.angle)*r.v);
   const span=other.w*w+other.len*Math.sqrt(Math.max(0,1-w*w));
   const d=(r.b.x-obstacle.x)*r.u+(r.b.y-obstacle.y)*r.v,center=at(r,d);
   const side=(obstacle.y-center.y)*r.u-(obstacle.x-center.x)*r.v;
   const shift=side-(size.w+span)/2-10;
   if(shift<-86||shift>=0||d<radius(c)+45||r.d-d<(size.len+other.len)/2+62)return;
   // Reserve room to pass and rejoin. A moving or opposing vehicle always wins.
   for(const v of s.cars){
     if(!v.active||v===c||v===obstacle)continue;
     const t=(r.b.x-v.x)*r.u+(r.b.y-v.y)*r.v;
     const opposing=v.traffic&&Math.cos(v.angle)*r.u+Math.sin(v.angle)*r.v<-.6;
     if(t>r.d+64||t<d-115-(opposing?830:v.traffic?190:0))continue;
     const q=at(r,t,shift);
     if(MC.distance(v,q)<(models[v.type].w+size.w)/2+18)return
   }
   return {id:obstacle.id,shift,end:d-(size.len+other.len)/2-14}
 }
 function wait(s,c,dt,kind){
   c.speed=0;c.hold=kind;c.waited=(c.waited||0)+dt;
   if(c.waited<40)return;
   const reports=s.city.delays??=[];
   reports.push({at:s.time,id:c.id,from:c.routeIndex,reason:kind,x:c.x,y:c.y});
   if(reports.length>12)reports.shift();
   // Drop a stale pass or turn and reproject onto the nearest forward link.
   let best=c.routeIndex,error=Infinity;
   for(let i=0;i<c.route.length;i++){
     const r=approach({...c,routeIndex:i});
     if(r.d<0||r.d>770)continue;
     const score=MC.distance(c,at(r,r.d))+90*(1-r.u*Math.cos(c.angle)-r.v*Math.sin(c.angle));
     if(score<error){best=i;error=score}
   }
   c.routeIndex=best;c.pass=null;c.waited=0
 }
 function drive(game,c,dt){
   const s=game.s;
   if(s.oldTown||!c.active||!c.traffic)return;
   if(c.stun>0){c.speed=0;c.hold='impact';return}
   if(c.brakeAt>0){c.brakeAt-=dt;c.speed*=Math.exp(-dt*6);c.hold='braking';return}
   if(c.serviceWait>0){c.serviceWait-=dt;c.speed=0;c.hold='delivery';return}
   const r=approach(c),{u,v,b,d}=r,R=radius(c);
   const half=models[c.type].len/2,gate=119+half-35;
   const phase=City.signal(s.time,r.x,r.y)[u?'horizontal':'vertical'];
   let limit=Infinity,reason='',speed=c.service?91:c.type===7?98:110+10*(c.routeIndex%3);
   if(MC.Transit.rush(s)&&c.x>1320&&c.y<1320)speed*=.77;
   const failed=s.street?.id==='lights'&&s.street.staged&&!s.street.resolved&&s.street.x===r.x&&s.street.y===r.y;
   if(failed&&d<245)speed=35;
   if(d>=gate-1.5){
     if(failed?(Math.floor(s.time/4)%2!==+!!u):phase!=='go'){limit=Math.max(0,d-gate);reason='signal'}
     else if(d<gate+75&&!gapAtExit(s,c,r)){limit=Math.max(0,d-gate);reason='exit'}
   }
   const ev=s.city.event;
   if(ev&&!ev.paused&&!ev.covered&&MC.distance(c,ev)<255)speed=Math.min(speed,ev.kind==='market'?40:61);
   let shift=0,dock=null;
   if(c.service){
     const stop=L.byID.get(c.service);
     if((c.service==='parcel'&&v===1||c.service==='waste'&&u===1)&&!c.passedStop){
       const left=(stop.x-c.x)*u+(stop.y-c.y)*v;
       if(left<184&&left>0&&!c.docking){
         const goal=game.target();
         if((goal&&MC.distance(goal,stop)<160)||!L.available(s,stop,c.type,c))c.passedStop=true;
         else c.docking=true
       }
       if(c.docking){
         const center=at(r,d-left);
         shift=((stop.y-center.y)*u-(stop.x-center.x)*v)*clamp((184-left)/100,0,1);
         if(left<102)dock={x:u?c.x+u*25:stop.x,y:v?c.y+v*25:stop.y};
         speed=Math.min(speed,56,Math.max(16,left*1.3));
         if(left<=1){
           c.docking=false;c.passedStop=true;c.serviceWait=c.service==='waste'?4.6:3.2;
           c.speed=0;c.hold='delivery';return
         }
       }
     }
   }
   if(c.pass&&(d<=c.pass.end||!s.cars.some(v=>v.id===c.pass.id&&v.active&&v.speed<8)))c.pass=null;
   const center=at(r,d);
   const lateral=(c.y-center.y)*u-(c.x-center.x)*v;
   if(c.pass)shift=c.pass.shift;
   else if(!c.docking&&d>gate+54&&MC.Transit.siren(s,c)){
     const edge=at(r,d-36,10);
     if(game.isClear(edge.x,edge.y,models[c.type].w/2+3)){shift=10;speed=Math.min(speed,41)}
   }
   for(const other of MC.Transit.nearby(s,c)){
     if(other===c||!other.active||abs(c.x-other.x)>210||abs(c.y-other.y)>210)continue;
     const dx=other.x-c.x,dy=other.y-c.y,ahead=dx*u+dy*v;
     if(other.trip!=null&&d<gate&&Math.cos(other.angle)*u+Math.sin(other.angle)*v<.3&&
          (ahead>R+3||other.speed<4))continue;
     if(ahead<=0||ahead>d+8||ahead>184)continue;
     // On a bend the two centres have different offsets. Compare each car
     // to the centre of its own lane at that longitudinal position.
     if(other.traffic&&!c.pass&&Math.cos(other.angle)*u+Math.sin(other.angle)*v<-.72){
       const lane=at(r,d-ahead);
       if(Math.abs((other.y-lane.y)*u-(other.x-lane.x)*v)>(models[c.type].w+models[other.type].w)/2+3)continue
     }
     const model=models[other.type],aligned=abs(Math.cos(other.angle)*u+Math.sin(other.angle)*v);
     const cross=Math.sqrt(Math.max(0,1-aligned*aligned));
     const delta=(dy*u-dx*v)+lateral;
     if(abs(delta-shift)>(models[c.type].w+model.w*aligned+model.len*cross)*.5+6)continue;
     const gap=ahead-half-Math.max(other.traffic?model.len:0,model.len*aligned+model.w*cross)/2-11;
     if(!other.traffic&&!c.pass&&!c.docking&&other.speed<5&&d>gate+32){
       const pass=bypass(s,c,r,other);
       if(pass){c.pass=pass;shift=pass.shift;continue}
     }
     const clearance=gap-(!other.traffic&&other.speed<5&&!c.pass?64:0);
     if(clearance<limit){limit=Math.max(0,clearance);reason=other.traffic?'queue':'obstacle'}
   }
   for(const q of s.responses){
     const vehicle=q.car;
     if(Math.abs(vehicle.x-c.x)>180||Math.abs(vehicle.y-c.y)>180)continue;
     const along=(vehicle.x-c.x)*u+(vehicle.y-c.y)*v;
     if(along<0||along>d+12)continue;
     const next=at(r,d-along,shift);
     if(MC.distance(vehicle,next)<(models[vehicle.type].w+models[c.type].w)/2+9){
       const clearance=along-half-models[vehicle.type].len/2-14;
       if(clearance<limit){limit=Math.max(0,clearance);reason='rescue'}
     }
   }
   if(limit<.15){
     wait(s,c,dt,reason);
     if(['obstacle','exit'].includes(reason)&&c.waited>1.8&&!(s.beep>s.time)&&MC.distance(c,s.player)<390){
       s.beep=s.time+4.6;c.beep=s.time+.65;game.emit('trafficHorn')
     }
     return
   }
   const corner=d<R+22;
   let target;
   if(corner){
     const forward=(c.x-b.x)*u+(c.y-b.y)*v,side=(c.y-b.y)*u-(c.x-b.x)*v;
     const t=Math.atan2(forward+R,R-side);
     if(side>=R-2){
       c.routeIndex=(c.routeIndex+1)%c.route.length;c.passedStop=false;c.pass=null;c.docking=false;
       const next=approach(c);target=at(next,next.d-54)
     }else if(t<-.28)target=at(r,d-20);
     else target=bend(r,R,Math.min(Math.PI/2,t+20/R));
     speed=Math.min(speed,74)
   }else{
     const ahead=Math.min(d-R,shift||abs(lateral)>10?50:65);
     target=at(r,d-Math.max(19,ahead),shift);
     if(shift||abs(lateral)>10)speed=Math.min(speed,63)
   }
   if(s.shower)speed*=.79;
   if(limit<80)speed=Math.min(speed,Math.sqrt(440*limit));
   const previous={x:c.x,y:c.y,angle:c.angle};
   c.speed=Math.min(c.speed,limit/dt);
   const moved=game.driveToward(c,dock||target,dt,speed);
   for(const v of s.cars){
     if(v===c||!v.active||v.traffic||abs(c.x-v.x)>130||abs(c.y-v.y)>130)continue;
     if(L.overlaps(c,v,3)&&!L.overlaps({...previous,type:c.type},v,3)){
       Object.assign(c,previous);wait(s,c,dt,'obstacle');return
     }
   }
   // The swept rear of a long vehicle can touch the kerb before its centre does.
   if(corner&&half>=38&&L.hull(c).some(p=>!game.isClear(p.x,p.y,2))){
     Object.assign(c,previous);wait(s,c,dt,'corner');return
   }
   c.hold=null;c.waited=0;
   if(limit<=moved+.1){c.speed=0;c.hold=reason}
 }
 return {start,drive,approach,at,bend}
};
})(typeof window==='undefined'?module.exports:window);
