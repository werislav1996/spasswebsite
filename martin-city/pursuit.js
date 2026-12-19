/* Arcade pursuit. A dispatch record is a snapshot, never a live player reference. */
(function(root){
'use strict';
root.installPursuit=function(MC){
 const {distance}=MC, duration=[0,6,10,15,21,28];
 const pos=p=>({x:p.x,y:p.y});
 const barrier=Object.freeze({halfLength:36,halfWidth:6,contact:barrierContact});
 // Sweep the car's capsule in the local frame of the painted beam. At each
 // pose the largest separating gap gives the surface normal, including at
 // rounded contacts between a bumper and either tip of the beam.
 function barrierContact(b,spec,from,c,time,dt){
   if(time<b.opens||time>b.end)return null;
   const {halfLength:l,halfWidth:w}=barrier,r=spec.w/2,h=spec.len/2-r;
   const a=b.angle||0,cos=Math.cos(a),sin=Math.sin(a);
   const x=(from.x-b.x)*cos+(from.y-b.y)*sin,y=(from.y-b.y)*cos-(from.x-b.x)*sin;
   const dx=(c.x-from.x)*cos+(c.y-from.y)*sin,dy=(c.y-from.y)*cos-(c.x-from.x)*sin;
   if(Math.abs(x)>l+h+r+Math.abs(dx)||Math.abs(y)>w+h+r+Math.abs(dy))return null;
   const turn=Math.atan2(Math.sin(c.angle-from.angle),Math.cos(c.angle-from.angle));
   let t=Math.max(0,1-(time-b.opens)/dt);
   for(let i=0;t<=1;i++){
     // Grazing turns can converge slowly. Always check the final pose too.
     if(i===32)t=1;
     const px=x+t*dx,py=y+t*dy,heading=from.angle-a+t*turn,u=Math.cos(heading),v=Math.sin(heading);
     let gap=-Infinity,nx,ny;
     function axis(ax,ay){
       const d=ax*px+ay*py;
       const g=Math.abs(d)-l*Math.abs(ax)-w*Math.abs(ay)-h*Math.abs(ax*u+ay*v)-r;
       if(g>gap){gap=g;nx=d>0?-ax:ax;ny=d>0?-ay:ay}
     }
     axis(1,0);axis(0,1);axis(-v,u);
     for(const end of [-h,h]){
       const ex=px+end*u,ey=py+end*v;
       const qx=ex-MC.clamp(ex,-l,l),qy=ey-MC.clamp(ey,-w,w);
       if(qx&&qy){const d=Math.hypot(qx,qy);axis(qx/d,qy/d)}
     }
     const approach=dx*nx+dy*ny;
     if(gap<=.0001){
       const velocity=c.speed*(nx*Math.cos(c.course-a)+ny*Math.sin(c.course-a));
       const closing=approach>0&&px*nx+py*ny<0?Math.max(0,velocity):0;
       return {nx:cos*nx-sin*ny,ny:sin*nx+cos*ny,closing}
     }
     // Project tip travel on this separating axis. The second derivative of
     // its rotation is bounded by h*turn² over the remainder of the tick.
     const bound=approach+h*(Math.abs(turn*(u*ny-v*nx))+.5*(1-t)*turn*turn);
     if(bound<=0||t===1)return null;
     t+=gap/bound
   }
   return null
 }
 // MC_WANTED_RESPONSE · Shared last sighting, direction and time-limited diversion.
 function record(s){
   return {point:pos(s.player),at:s.time,level:s.wanted,seen:0,vehicle:s.player.inCar,confirmed:false}
 }
 function init(g){
   const s=g.s;
   if(s.wanted&&!s.trace){s.trace=record(s);s.heat=duration[s.wanted]}
   s.cooldowns??={};
   for(const [i,o] of s.walkCops.entries()){
     o.badge=(s.oldTown?'west':'east')+i;
     o.out=s.cooldowns[o.badge]||0
   }
 }
 function covered(s,p){
   return !s.oldTown&&(!!MC.Life.shelter(s,p)||MC.Metro.covers.some(([x,y,w,h])=>p.x>x&&p.y>y&&p.x<x+w&&p.y<y+h)||
     MC.Metro.steps.some(([x,y,w])=>p.x>x&&p.x<x+w&&Math.abs(p.y-y)<19))
 }
 function sees(g,o,range=265){
   const s=g.s,p=s.player;
   if(!o||o.out>s.time||o.phase==='down'||!s.wanted)return false;
   const d=distance(o,p);
   if(d>range||d>85&&(covered(s,p)&&!(MC.Life.shelter(s,p)&&MC.Life.shelter(s,p)===MC.Life.shelter(s,o))||s.trace?.disguise===p.inCar&&p.inCar))return false;
   return g.segmentClear(o,p,5)
 }
 function aim(g,v){
   const s=g.s,t=s.trace||record(s);
   if(v.unit>0&&t.direction&&s.time-t.at<2.6){
     const ahead=v.unit===2?365:v.unit===1?146:0;
     if(ahead){
       const p={x:t.point.x+t.direction.x*ahead,y:t.point.y+t.direction.y*ahead};
       const road=g.roadProjection(p);
       if(road&&g.isClear(road.x,road.y,29)&&distance(road,p)<135)return pos(road)
     }
   }
   if(sees(g,v))return g.focus();
   const spill=Math.min(1,(s.time-t.at)/2.3);
   if(v.report&&v.report.at===t.at&&s.time-t.at<.75)return v.report;
   if(!spill||!v.unit)return t.point;
   if(!v.sweep||v.sweep.at!==t.at){
     const nodes=g.roadNodes().sort((a,b)=>distance(a,t.point)-distance(b,t.point));
     const node=nodes[(v.unit-1)%nodes.length];
     const k=Math.min(1,390/Math.max(1,distance(t.point,node)));
     const p={x:t.point.x+(node.x-t.point.x)*k,y:t.point.y+(node.y-t.point.y)*k};
     v.sweep={...(g.isClear(p.x,p.y,32)?p:node),at:t.at}
   }
   return v.sweep
 }
 function place(g,v,i){
   const s=g.s;
   const nodes=g.roadNodes().filter(p=>distance(p,s.player)>(s.oldTown?580:850)&&g.isClear(p.x,p.y,28)&&
     !s.cars.some(c=>c!==v&&c.active&&distance(c,p)<85)).sort((a,b)=>distance(a,s.trace.point)-distance(b,s.trace.point));
   const box=g.viewport;
   const q=nodes.find(p=>!box||Math.abs(p.x-box.x)>box.hw+95||Math.abs(p.y-box.y)>box.hh+95);
   if(!q)return;
   MC.Driving.reset(v);
   Object.assign(v,pos(q),{active:true,officer:null,health:100,out:0,path:[],pathTimer:0,stun:0,speed:0,report:null,sweep:null,unit:i})
 }
 function sync(g,n,lower=false){
   const s=g.s,before=s.wanted;s.wanted=n;
   if(!lower){
     s.trace=n?record(s):null;s.heat=duration[n];s.rest=1;s.searching=false
   }
   s.police.forEach((v,i)=>{
     if(i<n){
       if(!v.active&&!(v.out>s.time))place(g,v,i)
     }else{
       if(v.active&&s.time>0&&distance(v,s.player)<650&&!v.out){
         (s.departures??=[]).push({...pos(v),angle:v.angle,type:v.type,color:v.color,livery:v.livery,life:1.6})
       }
       v.active=false;v.officer=null
     }
   });
   if(!n){
     s.heat=0;s.pressure=0;s.searching=false;s.trace=null;
     if(s.talk?.who==='ted')s.talk=null;
     if(before&&lower){s.assets.career.escapes++;MC.Life.news(s,'Martin ist der Streife entkommen. Letzte Spur im Quartier '+MC.Life.area(s)+'.');s.escaped=s.time+2.4;g.emit('clear');g.msg('Entkommen · Funkstille')}
   }
   if(n<4)s.barriers=[];
   else if(before<4||s.barriers.some(b=>b.town!==!!s.oldTown)){
     const nodes=g.roadNodes().filter(p=>distance(p,s.trace.point)>340&&g.isClear(p.x,p.y,45)&&
       !s.cars.some(c=>c.active&&distance(p,c)<100)).sort((a,b)=>distance(a,s.trace.point)-distance(b,s.trace.point));
     const p=nodes[0];
     if(p){
       s.barriers=[{x:p.x+26,y:p.y,angle:0,opens:s.time+2.7,end:s.time+13,town:!!s.oldTown}];
       MC.Night.radio(g,'Polizeifunk · Sperre am roten Kreuz. Westliche Spur frei.')
     }
   }
   if(n>before&&n>=2)MC.Life.news(s,'Fahndung in '+MC.Life.area(s)+' · Martin sammelt Sterne. Stand bei Eingang der Meldung '+n+'.');
   if(before!==n){g.emit('wanted',{n});if(n===3&&!lower&&!s.talk)g.say('ted','Alle Pfoten auf die Strasse!')}
 }
 function transfer(g){
   const s=g.s;if(!s.wanted)return;
   s.trace=record(s);s.searching=true;
   for(const v of s.police){v.active=false;v.officer=null}
   s.departures=[];sync(g,s.wanted,true)
 }
 function count(g,dt){
   const s=g.s,t=s.trace??=record(s),p=s.player,h=s.chopper;
   const air=h&&!h.fall&&s.wanted===5&&h.lit;
   let contact=air;
   for(const u of [...s.walkCops,...s.police,...MC.Life.patrols(s)]){
     if(u.active===false)continue;
     const o=u.officer||u;
     if(!sees(g,o,u.badge?215:u.officer?225:265))continue;
     contact=true;
     const previous=u.report,step=previous?s.time-previous.at:0;
     const d=step>0&&step<.25?Math.min(.3/step,75/Math.max(1,Math.hypot(p.x-previous.lastX,p.y-previous.lastY))):0;
     const ahead=d?{x:p.x+d*(p.x-previous.lastX),y:p.y+d*(p.y-previous.lastY)}:p;
     u.report={...pos(g.segmentClear(p,ahead,9)?ahead:p),lastX:p.x,lastY:p.y,at:s.time}
   }
   if(contact){
     if(p.inCar&&g.currentCar()?.speed>48)t.direction={x:Math.cos(p.angle),y:Math.sin(p.angle)};
     else t.direction=null;
     t.seen+=dt;t.at=s.time;t.point=pos(p);t.vehicle=p.inCar;t.disguise=null;
     if(t.seen>.48&&!t.confirmed){
       if(s.searching)s.heat=Math.min(duration[s.wanted],s.heat+2.5);
       t.confirmed=true;s.searching=false;
       if(s.wanted===5)s.airConfirmed=s.time
     }
     if(t.confirmed&&s.wanted===5)s.airConfirmed=s.time;
     return
   }
   if(!s.searching&&t.confirmed&&s.wanted>=2&&!s.talk)g.say('ted','Spur verloren. Wer hat den Wagen noch im Blick?');
   t.confirmed=false;t.seen=0;s.searching=true;s.heat=Math.max(0,s.heat-dt);
   let level=s.wanted;
   while(level>0&&s.heat<=duration[level-1]+1e-7)level--;
   if(level!==s.wanted)sync(g,level,true)
 }
 function tick(g,dt){
   const s=g.s;
   if(s.barriers.length&&(!s.barriers[0].end||s.barriers[0].end<s.time))s.barriers=[];
   if(s.departures)s.departures=s.departures.filter(q=>{
     q.life-=dt;g.moveBody(q,Math.cos(q.angle)*dt*130,Math.sin(q.angle)*dt*130,22);return q.life>0
   });
   for(const v of s.police){
     if(v.out){
       if(v.active&&(s.time>v.out-12||distance(v,s.player)>1100)){v.active=false;v.officer=null}
       if(s.time>=v.out){v.health=100;v.out=0;v.active=false;v.officer=null}
     }
     if(!v.active&&v.unit<s.wanted&&!v.out)place(g,v,v.unit)
   }
   if(s.reticle&&s.reticle.until<s.time)s.reticle=null;
   const h=s.chopper;
   if(h?.fall){
     h.fall+=dt;h.angle+=dt*6;h.x+=dt*74;h.y+=dt*51;
     if(h.fall>1.55){s.chopper=null;g.emit('arcOut');s.fx.push({...pos(h),type:4,life:.33})}
     return
   }
   if(!h&&s.wanted===5&&(!s.airBack||s.time>=s.airBack&&s.airConfirmed>=s.airBack)){
     const p=s.trace.point;
     s.chopper={x:p.x+960,y:p.y-330,hp:7,angle:0};s.airBack=0
   }
   const a=s.chopper;if(!a)return;
   const live=s.wanted===5,b=s.trace?.point||a;
   const target=live?{x:b.x+149*Math.cos(s.time*.74),y:b.y+105*Math.sin(s.time*.74)-71}:{x:a.x+650,y:a.y-300};
   a.angle=Math.atan2(target.y-a.y,target.x-a.x);
   const step=Math.min(distance(a,target),dt*385);
   a.x+=step*Math.cos(a.angle);a.y+=step*Math.sin(a.angle);
   a.lit=live&&!covered(s,s.player)&&Math.hypot(a.x-s.player.x,a.y+71-s.player.y)<132&&s.time%5<3.5;
   if(!live&&(a.exit=(a.exit||0)+dt)>2.1)s.chopper=null;
   if(live)a.exit=0
 }
 function targets(s){
   const list=[];
   for(const v of s.criminals)if(v.hp>0)list.push({v,r:20,kind:'rival'});
   for(const o of s.walkCops)if(!(o.out>s.time))list.push({v:o,r:16,kind:'foot'});
   for(const v of s.police)if(v.active){
     if(v.officer&&v.officer.phase!=='down')list.push({v:v.officer,r:17,kind:'unit',car:v});
     if(!v.out)list.push({v,r:26,kind:'patrol'})
   }
   if(s.chopper&&!s.chopper.fall&&s.wanted===5)list.push({v:s.chopper,r:32,kind:'air'});
   return list
 }
 function select(g,reach,angle){
   const s=g.s,p=s.player;
   let best=Infinity,pick;
   const list=targets(s);
   for(const c of s.cars)if(c.rival&&c.active&&!c.surrender)list.push({v:c,r:23,kind:'rival'});
   for(const t of list){
     if(distance(t.v,p)>reach)continue;
     if(angle==null&&(['foot','unit'].includes(t.kind)&&t.v.phase!=='chase'||t.v.encounter||t.v.ally||t.v.phase==='down'||t.kind!=='rival'&&!s.wanted||!MC.Combat.visible(g,t.v)))continue;
     const d=distance(t.v,p);if(d>reach||!g.segmentClear(p,t.v,3))continue;
     const a=Math.atan2(t.v.y-p.y,t.v.x-p.x),err=angle==null?0:Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)));
     if(err>Math.asin(Math.min(1,t.r/Math.max(d,1)))+.045||angle==null&&t.kind==='foot'&&!s.wanted)continue;
     const score=d+(angle==null&&t.kind!=='rival'?reach:0);
     if(score<best){pick=t;best=score}
   }
   if(pick)s.reticle={...pos(pick.v),r:pick.r,until:s.time+.26};
   return pick?.v
 }
 function hit(g,q,power,contact){
   const s=g.s,t=contact||targets(s).find(o=>distance(o.v,q)<o.r);
   if(!t)return false;
   const {v,kind}=t;
   if(kind==='rival'){v.hp-=power;v.spark=s.time+.2;v.cool=Math.max(.48,v.cool);v.wind=null;g.emit('arcHit');return true}
   if(!s.wanted)g.crime(2);
   const hp=kind==='patrol'?'health':'hp';
   v[hp]=(v[hp]??(kind==='air'?7:2))-power*(kind==='patrol'?20:1);
   v[hp]=Math.max(0,v[hp]);v.spark=s.time+.19;g.emit('arcHit');
   if(v[hp]>0)return true;
   if(kind==='air'){
     v.fall=.01;v.lit=false;s.airBack=s.time+45;s.airConfirmed=-1;g.msg('Heli ausgefallen')
   }else if(kind==='patrol'){
     v.out=s.time+22;MC.Streets.dispatch(g,'fire',v);v.path=[];v.speed=Math.min(v.speed,90);g.msg('Streife ausser Dienst')
   }else{
     v.phase='down';v.down=12;v.out=s.time+18;delete v.dog;
     if(t.car)t.car.out=s.time+22;
     if(v.badge)s.cooldowns[v.badge]=v.out;
     g.msg('Einsatz unterbrochen')
   }
   g.emit('arcOut');return true
 }
 return {targets,duration,init,aim,sees,sync,transfer,count,tick,select,hit,covered,barrier}
}
})(typeof window==='undefined'?module.exports:window);
