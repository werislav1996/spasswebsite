/* MC_VEHICLE_AIM · One aim channel, independent of movement and vehicle heading. */
(function(root){
'use strict';
root.installCombat=function(MC){
 const {models,gear,Kit,distance}=MC,old=new WeakMap();
 const pos=v=>({x:v.x,y:v.y});
 const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 function equip(g,loading=false){
   const s=g.s;s.aim=null;s.reticle=null;
   if(s.player.inCar){
     if(!loading)s.footGear=s.selected;
     else if(Kit.compatible(s,s.selected))return;
     s.selected=[s.driveGear,s.selected,...gear.map(v=>v.id)].find(id=>id!=null&&Kit.owns(s,id)&&Kit.compatible(s,id)&&(id===s.driveGear||id!==0))||0
   }else if(!loading){
     s.driveGear=s.selected;s.selected=Kit.owns(s,s.footGear)?s.footGear:0
   }
   s.pose=null;s.spin=0
 }
 function muzzle(c,a){
   const m=models[c.type],side=Math.sign(Math.sin(a-c.angle))||1;
   const open=m.bike||c.type===12||c.type===18;
   const forward=open?1:m.len*.13,lateral=side*(open?m.w*.24:m.w*.5+1);
   return {x:c.x+Math.cos(c.angle)*forward-Math.sin(c.angle)*lateral,
     y:c.y+Math.sin(c.angle)*forward+Math.cos(c.angle)*lateral,side}
 }
 function clear(g,a,b){
   const n=Math.max(1,Math.ceil(distance(a,b)/3));
   for(let i=1;i<=n;i++)if(!g.isClear(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,2))return false;
   return true
 }
 function aim(g,a,mark){
   const c=g.currentCar(),p=g.s.player,origin=c?muzzle(c,a):pos(p);
   if(mark&&c)a=angle(origin,mark);
   const x=Math.cos(a),y=Math.sin(a),d=Math.min(gear[g.s.selected].reach||180,mark?distance(origin,mark):174);
   const blocked=!clear(g,p,origin)||!clear(g,origin,{x:origin.x+x*8,y:origin.y+y*8});
   return {a,origin,blocked,x:origin.x+x*d,y:origin.y+y*d}
 }
 // MC_VEHICLE_SHOTS · Sweep the relative displacement against the target in its own frame.
 function track(s){
   if(!s.shots.length)return;
   const remember=v=>{
     if(v.active===false)return;
     let p=old.get(v);
     if(!p){p={};old.set(v,p)}
     p.x=v.x;p.y=v.y;p.at=s.time
   };
   for(const group of [s.cars,s.pedestrians,s.criminals,s.walkCops])for(const v of group)remember(v);
   for(const v of s.police)if(v.officer)remember(v.officer);
   remember(s.player);if(s.chopper)remember(s.chopper)
 }
 function contact(a,b,v,r,at){
   const prior=old.get(v),o=prior&&prior.at===at?prior:v;
   const x=a.x-o.x,y=a.y-o.y,dx=b.x-v.x-x,dy=b.y-v.y-y;
   if(Math.abs(x)>Math.abs(dx)+Math.max(r,70)||Math.abs(y)>Math.abs(dy)+Math.max(r,70))return;
   if(!r){
     const m=models[v.type],co=Math.cos(v.angle),si=Math.sin(v.angle);
     let lo=0,hi=1,side;
     for(const [u,d,w,l,h] of [[x*co+y*si,dx*co+dy*si,m.len/2,'rear','front'],[y*co-x*si,dy*co-dx*si,m.w/2,'left','right']]){
       if(Math.abs(d)<1e-7){if(Math.abs(u)>w)return;continue}
       const first=(-w-u)/d,last=(w-u)/d,t=Math.min(first,last);
       if(t>=lo){lo=t;side=d>0?l:h}hi=Math.min(hi,Math.max(first,last));
       if(lo>hi)return
     }
     return {t:lo,side}
   }
   const d=dx*dx+dy*dy,k=x*dx+y*dy,l=x*x+y*y-r*r;
   if(l<=0)return {t:0};
   if(!d||k>=0||k*k<d*l)return;
   const t=(-k-Math.sqrt(k*k-d*l))/d;if(t<=1)return {t}
 }
 function first(g,q,end,wallOnly=false){
   const s=g.s,n=Math.ceil(distance(q,end)/2);let best;
   for(let i=1;i<=n;i++){
     const t=i/n;
     if(!g.isClear(q.x+(end.x-q.x)*t,q.y+(end.y-q.y)*t,2)){best={kind:'wall',t};break}
   }
   if(wallOnly)return best;
   const check=(v,r,kind,target)=>{
     const hit=contact(q,end,v,r,q.born===s.time?null:s.time);
     if(hit&&(!best||hit.t<best.t))best={...hit,kind,v,target}
   };
   for(const c of s.cars){
     if(!c.active||c.id===q.source||c.type===8&&!c.out)continue;
     check(c,0,'car')
   }
   for(const t of MC.Pursuit.targets(s)){
     if(t.v.id===q.source||t.kind==='rival'&&t.v.id===q.owner&&q.team!=='martin')continue;
     if(q.team!=='martin'&&(t.kind!=='rival'||(t.v.team||'rival')===q.team))continue;
     check(t.v,t.kind==='patrol'?0:t.r,'unit',t)
   }
   if(q.team!=='martin'&&!s.player.inCar)check(s.player,15,'player');
   for(const v of s.pedestrians)if(!v.inside&&!(v.down>0))check(v,13,'person');
   for(const v of MC.Spectacle.props)if(MC.Spectacle.visible(s,v)&&!MC.Spectacle.broken(s,v))check(v,v.kind==='sign'?15:26,'prop');
   return best
 }
 function visible(g,v,from=g.focus()){
   const s=g.s,a=angle(from,v),o=from.type!=null?muzzle(from,a):from;
   if(!g.segmentClear(o,v,3)||!clear(g,from,o)||!clear(g,o,v))return false;
   for(const c of s.cars)if(c.active&&c!==from&&c!==v&&c.id!==from.inCar&&contact(o,v,c,0))return false;
   return true
 }
 function launch(g,from,target,team,owner,source=null){
   const s=g.s,a=angle(from,target),o=source?muzzle(from,a):pos(from);
   s.shots.push({...o,born:s.time,owner,source,team,a:angle(o,target),left:440,type:-1});
   g.emit('rival',o);disturb(s,o)
 }
 function disturb(s,p){
   for(const v of s.pedestrians)if(!v.down&&!v.inside&&!(v.watchUntil>s.time)&&distance(v,p)<240)v.startle={...pos(p),at:s.time+.08};
   for(const v of s.cars)if(v.active&&v.traffic&&distance(v,p)<154)v.brakeAt=Math.max(v.brakeAt||0,.65)
 }
 function shoot(g,i,dt){
   const s=g.s,p=s.player,item=gear[s.selected],c=g.currentCar();
   s.cool=Math.max(0,s.cool-dt);
   if(c&&(i.horn||!item.id&&i.shortHorn)&&!(s.hornAt>s.time)){
     const service=[15,16,34].includes(c.type)&&!s.call&&!s.night.active;
     s.hornAt=s.time+(service?1.5:.55);s.siren=.83;
     if(service){s.priorityCar=c.id;s.priorityUntil=s.time+1.5}
     g.emit(service?'priority':'horn');MC.Encounters.horn(g);MC.Calls.horn(g)
   }
   const manual=Number.isFinite(i.aim);
   if(manual)s.aim=aim(g,i.aim,i.mark);
   else if(!(s.aim?.until>s.time))s.aim=null;
   if(!i.attack||s.cool||c&&!item.id&&i.shortHorn)return;
   if(c?.disabledUntil)return;
   if(!item.id||!Kit.available(s,item.id)){
     g.emit('empty');g.msg(item.id?'Vorrat leer':'Ausrüstung auf der Karte suchen');s.cool=.55;return
   }
   const nearest=!manual&&MC.Pursuit.select(g,item.reach,null);
   if(!manual&&!nearest&&(item.vehicle||i.shortHorn&&!item.close&&!item.toss)){g.msg('Ziehen zum Zielen');s.cool=.2;return}
   if(!manual){
     let a=nearest?angle(p,nearest):p.angle;
     if(nearest&&c)a=angle(muzzle(c,a),nearest);
     s.aim={...aim(g,a,nearest),until:s.time+.29}
   }
   if(s.aim.blocked){g.msg('Fenster blockiert');return}
   const {a,origin}=s.aim;
   s.cool=item.period;if(!item.free)s.ammo[item.id]--;
   if(item.id===1&&s.night.active?.loan)s.night.active.loan.left=Math.max(0,s.night.active.loan.left-1);
   s.siren=1.3;
   const recharge=item.beat&&s.ammo[item.id]>0&&s.ammo[item.id]%item.beat===0;
   s.pose={kind:item.toss?'throw':item.close?'swing':recharge?'charge':'pulse',id:item.id,started:s.time,duration:item.toss?.45:item.close?.36:recharge?.46:Math.min(.28,item.period)};
   if(recharge){s.cool=Math.max(.46,s.cool);g.emit('reload',{id:item.id,...origin})}
   g.emit('pulse',{id:item.id,...origin});MC.Spectacle.begin(g,item,a,origin);
   s.shots.push({...origin,born:s.time,owner:'martin',team:'martin',source:p.inCar,a,left:item.reach,type:item.id});
   if(!item.secret&&!item.close){
     disturb(s,origin);
     if(!(s.gunQuiet>s.time)){
       MC.Life.report(g,'shot',p)
     }
     s.gunQuiet=s.time+3
   }
 }
 function rivals(g,dt){
   const s=g.s;
   for(const v of s.criminals){
     if(v.hp<=0||v.encounter)continue;
     const target=g.focus(),d=distance(target,v);if(d>620)continue;
     v.angle=angle(v,target);v.cool-=dt;
     if(!(v.moveAt>s.time)){
       v.moveAt=s.time+2.7;
       const car=s.cars.find(c=>c.active&&c!==target&&!c.traffic&&distance(c,v)<140&&distance(c,target)>70);
       const a=car?angle(target,car):v.angle,flank=(v.id%2?1:-1)*(v.cool>1?0:60);
       const point=car?{x:car.x+Math.cos(a)*47-Math.sin(a)*flank,y:car.y+Math.sin(a)*47+Math.cos(a)*flank}:null;
       v.cover=point&&g.segmentClear(v,point,12)?point:null
     }
     const line=d<380&&visible(g,target,v);
     if(!line)v.wind=null;
     if(line&&v.cool<=.35&&!v.wind){v.wind=s.time+.35;g.emit('cock',pos(v))}
     if(line&&v.wind&&s.time>=v.wind){
       launch(g,v,target,'rival',v.id);v.cool=2.15+v.id%3*.19;v.wind=null;v.moveAt=0
     }
     if(!v.wind){
       const to=v.cover&&v.cool>.62?v.cover:d>156?target:null;
       const a=to?angle(v,to):v.angle+Math.PI/2*(v.id%2?1:-1);
       const stride=to?Math.min(distance(v,to),dt*65):line?0:dt*64;
       if(!s.cars.some(c=>c.active&&distance(v,c)<c.radius+15&&Math.cos(angle(v,c)-a)>.2))g.moveBody(v,Math.cos(a)*stride,Math.sin(a)*stride,12);
       v.step+=stride*.12
     }
   }
 }
 function advance(g,q,dt){
   const s=g.s,item=gear[q.type],step=Math.min(q.left,(q.type===-1?270:item.toss?382:742)*dt);
   const end={x:q.x+Math.cos(q.a)*step,y:q.y+Math.sin(q.a)*step};
   const hit=first(g,q,end,item?.toss&&q.left>step),t=hit?.t??1;
   q.x+=(end.x-q.x)*t;q.y+=(end.y-q.y)*t;q.left-=step;
   if(!hit&&q.left>0)return;
   q.left=0;
   if(item?.power!==0&&hit){
     const {v,kind,target}=hit;
     if(kind==='unit')MC.Pursuit.hit(g,q,item?.power||1,target);
     if(kind==='player')g.damage(10);
     if(kind==='person'&&q.team==='martin'&&v.role!=='crew')g.fall(v);
     if(kind==='car'||kind==='prop')MC.Spectacle.touch(g,q,hit);
     if(q.type===4)for(const r of s.criminals)if(r!==v&&distance(r,q)<90&&g.segmentClear(r,q,3))r.hp-=2
   }
   MC.Spectacle.land(g,q,hit?.kind==='wall');
   if(hit)s.fx.push({x:q.x,y:q.y,life:.32,type:q.type})
 }
 function tick(g,dt,i){
   const s=g.s;MC.Spectacle.tick(g,dt,i);shoot(g,i,dt);rivals(g,dt);
   for(const q of s.shots)advance(g,q,dt);
   s.criminals=s.criminals.filter(v=>v.hp>0);s.shots=s.shots.filter(q=>q.left>0)
 }
 function draw(ctx,view,g){
   const s=g.s;ctx.save();
   for(const v of s.criminals)if(v.wind||v.spark>s.time){
     ctx.fillStyle=v.wind?'#ff8857':'#fff3be';ctx.font='bold 21px sans-serif';ctx.fillText(v.wind?'!':'✦',v.x-4,v.y-22)
   }
   const a=s.aim;
   if(a&&s.selected&&!gear[s.selected].close){
     const {x,y,origin:o}=a;ctx.strokeStyle=a.blocked?'#ff654d':'#fff4c3';ctx.lineWidth=2;
     ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.stroke();
     for(let j=0;j<4;j++){const u=j*Math.PI/2;ctx.beginPath();ctx.moveTo(x+6*Math.cos(u),y+6*Math.sin(u));ctx.lineTo(x+15*Math.cos(u),y+15*Math.sin(u));ctx.stroke()}
     if(!s.player.inCar){ctx.restore();return}
     ctx.translate(o.x,o.y);ctx.rotate(a.a);ctx.fillStyle='#20272c';
     ctx.fillRect(0,-3,s.pose?.kind==='charge'?8:16,6);ctx.fillStyle='#fac572';ctx.fillRect(3,-2,7,2)
   }
   ctx.restore()
 }
 return {tick,track,first,equip,muzzle,aim,visible,launch,draw}
}
})(typeof window==='undefined'?module.exports:window);
