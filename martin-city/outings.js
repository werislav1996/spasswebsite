/* Local jobs, schedules and public transport on the extended street survey. */
(function(root){
'use strict';
root.installOutings=function(MC){
 const M=MC.Metro,{distance,clamp}=MC;
 const point=(x,y,label)=>({x,y,label});
 const lap=[[400,360],[400,-2120],[6060,-2120],[6060,2190],[3570,2190],[3570,1120],[5200,1120],[5200,-660],[2000,-660],[2000,360],[400,360]].map(([x,y],i)=>({x,y,lap:i,label:i?'Rundfahrt '+i+'/10':'Start am Kiosk'}));
 const grand=[[400,360],[1200,-1410],[400,-2120],[400,-3600],[1180,-3600],[2000,-3600],
   [2000,-2890],[4930,-2890],[6060,-2890],[6800,-3600],[9070,-3600],[9070,-2120],[7850,-1410],
   [6800,-1410],[6800,360],[7850,360],[9070,360],[9070,1120],[8500,1880],[6800,1880],
   [4820,1799],[2800,1880],[2000,1120],[400,1120],[400,360]].map(([x,y],i,a)=>({x,y,lap:i,grand:true,label:i?'Panorama '+i+'/'+(a.length-1):'Start am Kiosk'}));
 const classic=c=>c?.id==='classic'||c?.type===19;
 const jobs=[
  {title:'Die letzte Kugel',who:'martin',pay:550,line:'Bis zur Badi hält das Glace. Wenn du dich beeilst.',steps:[
   [4370,-260,'Glace am Fluss','Hol die Kühlbox am Fluss ab.'],
   [4820,1880,'Seebad Ost','Liefere das Glace in 75 Sekunden ans Seebad.']]},
  {title:'Der Berg ruft',who:'lara',pay:750,line:'Mal sehen, was der alte Rigi am Berg noch kann.',steps:[
   [2520,251,'Rigi 61','Steig in Laras markierten Oldtimer.'],
   [1200,-1410,'Bergbahn','Fahr mit dem Rigi über den Rosenhang.'],
   [400,-2120,'Aussicht','Park den Rigi am Aussichtspunkt.']]},
  {title:'Nach dem Match',who:'diana',pay:860,line:'Ich hab vier Plätze versprochen. Dein Töff bleibt heute da.',steps:[
   [3180,-660,'Messepark','Hol die Fans im Taxi oder Nachtbus ab.'],
   [2400,360,'Hauptbahnhof','Halt am Bahnhof und lass die erste Gruppe raus.'],
   [3570,740,'Seehotel','Bring die letzten Gäste ins Hotel.']]},
  {title:'Pfoten im Kies',who:'ted',pay:620,line:'Ich habe den Hund genau eine Sekunde aus den Augen gelassen!',steps:[
   [5200,-1410,'Holzbrücke','Untersuche die Spur zu Fuss an der Brücke.'],
   [5200,-1040,'Kiesbank','Lauf zum Hund an der Kiesbank.'],
   [5200,-660,'Auenweg','Bring ihn zu Fuss zu Ted.']]}
 ];
 function target(s){
   const o=s.outing;
   if(!o)return s.pin;
   const step=jobs[o.id].steps[o.part];
   if(o.id===1&&(!o.part||!classic(s.cars.find(c=>c.id===s.player.inCar)))){
     const options=s.cars.filter(c=>classic(c)&&c.active);
     const car=options.find(c=>c.id===s.player.inCar)||options.find(c=>c.type===19)||options[0];
     if(car)return point(car.x,car.y,MC.models[car.type].name)
   }
   return point(...step)
 }
 function busy(s){return s.boat||s.call||s.night?.active||s.work||!s.freePlay||s.oldTown||s.contract||s.tour||s.job||s.travelGoal||s.serviceStop}
 function start(g,id){
   const s=g.s;if(busy(s)||s.outing||!jobs[id])return false;
   if(id===1&&!s.cars.some(c=>classic(c)&&c.active)){g.msg('Hol zuerst einen Oldtimer aus der Garage oder der Altstadt.');return false}
   const j=jobs[id];s.pin=null;s.outing={id,part:0};g.say(j.who,j.line);g.save();return true
 }
 function task(s){
   const o=s.outing;
   return jobs[o.id].steps[o.part][3]+(o.end?' · '+Math.ceil(Math.max(0,o.end-s.time))+' s':'')
 }
 function tick(g,dt=MC.CONFIG.step){
   const s=g.s;
   if(s.oldTown)return;
   const p=s.player,c=g.currentCar(),o=s.outing;
   if(s.pin&&!s.job&&!s.contract&&distance(p,s.pin)<(s.pin.lap!=null?122:70)){
     const i=s.pin.lap,course=s.pin.grand?grand:lap;
     if(i==null){g.msg(s.pin.label+' erreicht');s.pin=null}
     else if(i===course.length-1){
       const time=s.time-(s.lapStart??s.time);
       const best=s.pin.grand?'umland':'panorama';
       s.assets.best[best]=Math.min(s.assets.best[best]||Infinity,time);
       s.pin=null;g.msg('Rundfahrt · '+time.toFixed(1)+' s');g.emit('mission');g.save()
     }else{
       if(i===0)s.lapStart=s.time;
       s.pin={...course[i+1]};g.msg(s.pin.label)
     }
   }
   if(!o)return;
   if(o.end&&s.wanted)o.end+=dt;
   if(o.end&&s.time>=o.end){s.outing=null;g.msg('Das Glace ist geschmolzen. Neuer Versuch im Stadtplan.');g.save();return}
   if(s.wanted||distance(p,target(s))>82)return;
   if(o.id===1&&!classic(c)||o.id===2&&![3,7,17].includes(c?.type)||o.id===3&&c||c&&Math.abs(c.speed)>42&&!(o.id===1&&o.part===1))return;
   const j=jobs[o.id];
   if(!o.id&&!o.part)o.end=s.time+75;
   if(++o.part===j.steps.length){
     s.outing=null;s.cash+=j.pay;
     if(!s.assets.outings.includes(o.id))s.assets.outings.push(o.id);
     g.msg(j.title+' · +'+j.pay+' CHF');g.emit('payout');
     g.say(j.who,['Noch gefroren. Sogar das Cornet ist heil!','Kein Klappern, keine Delle. Der Rigi bleibt.','Alle da. Wer hat die Fahne im Taxi vergessen?','Da bist du ja! Wir üben morgen nochmals Sitz.'][o.id])
   }else{g.msg(j.steps[o.part][3]);g.emit('mission')}
   g.save()
 }
 // Clockwise bus routes, taxi ranks, delivery and riverside services.
 const circuits=[
   [400,-2120,1200,-660,0,7,3],[1200,-1410,2000,360,2,5,1],
   [2000,-2120,3570,-1410,1,5,6],[2000,-1410,3570,-660,7,3,2],
   [2800,-660,4370,360,3,3,2],[3570,-2120,4370,-660,5,0,6],
   [4370,-2120,6060,-1410,0,2,5],[4370,-1410,5200,-660,3,2,4],
   [5200,-1410,6060,-80,6,1,2],[3570,360,4370,1120,3,2,1],
   [4370,360,5200,1880,2,7,1],[5200,360,6060,1120,0,1,3],
   [3570,1120,4370,1880,5,2,1],[5200,1120,6060,1880,4,0,3],
   [3570,1880,5200,2190,5,2,6],[2800,360,3570,1880,3,5,0]
 ];
 const paths=[];
 function path(id){
   if(paths[id])return paths[id];
   const [l,t,r,b]=circuits[id],corners=[[l,t],[r,t],[r,b],[l,b]],list=[];
   for(const [k,[x,y]] of corners.entries()){
     const [u,v]=corners[(k+1)%4],dx=Math.sign(u-x),dy=Math.sign(v-y),n=Math.abs(u-x)+Math.abs(v-y);
     const line={vertical:!!dy,axis:dy?x:y};
     const lane=d=>MC.Layout.point(line,dy?y+d*dy:x+d*dx,27*(dx-dy));
     for(let a=81;a<n-81;a+=19)list.push(lane(a));
     for(let j=0;j<=6;j++){
       const a=j*Math.PI/12,along=n-81+54*Math.sin(a),side=81-54*Math.cos(a);
       list.push({x:x+along*dx-dy*side,y:y+along*dy+dx*side})
     }
   }
   return paths[id]=list
 }
 const walks=[
  [[2142,503],[2166,476],[2261,481],[2317,495]],
  [[2554,494],[2633,497],[2681,474],[2682,355],[2684,245]],
  [[567,997],[707,1000],[896,1007],[1050,999]],
  [[2681,2262],[2683,2117],[2668,2010],[2490,2005]],
  [[3158,-785],[3119,-726],[3241,-745],[3450,-784],[3456,-1030]],
  [[2755,-766],[2620,-755],[2470,-744],[2354,-777]],
  [[4554,1283],[4556,1664],[4711,1665],[4880,1660]],
  [[5245,-1305],[5354,-1266],[5361,-1060],[5451,-993]],
  [[886,-931],[665,-943],[427,-936],[421,-1168]],
  [[391,750],[499,764],[501,607],[504,566]],
  [[1580,2046],[1751,2039],[1904,2022],[1970,1988]],
  [[3759,939],[3989,948],[4240,949],[4277,845]]
 ];
 function waypoint(id,leg,i){
   const [x,y]=walks[id][leg],n=id*13+i*17+leg;
   if(id===4||id===5){
     if(!leg)return {x:id===4?3123+(i%3)*36+9*Math.sin(n):2510+38*i,y:id===4?-846+Math.floor(i/3)*35+12*Math.cos(n):-765+13*Math.cos(n)};
     return {x:x+(i%3-1)*38+9*Math.sin(n),y:y+Math.floor(i/3)*34+11*Math.cos(n)}
   }
   return {x:x+(i%3-1)*32+6*Math.sin(n),y:y+Math.floor(i/3)*32+5*Math.cos(n)}
 }
 function init(g){
   const s=g.s,world=s.oldTown?s.offmap:s;
   if(s.outing&&!jobs[s.outing.id]?.steps[s.outing.part])s.outing=null;
   if(world.pedestrians.some(v=>v.walkId!=null))return;
   for(const [id,loop] of circuits.entries()){
     const a=path(id);
     for(let n=0;n<3;n++){
       const i=Math.floor(a.length*(.11+n/3)),q=a[i],next=a[i+1],type=loop[n+4];
       const c={id:'line-'+id+'-'+n,type,kind:'civil',line:id,route:[],routeIndex:i+1,
         ...q,angle:Math.atan2(next.y-q.y,next.x-q.x),color:['#ac8358','#b99042','#778b80','#dfb443','#903f35','#b99973','#496859','#a4593c'][type],
         health:100,stun:0,brakeAt:0,damageCooldown:0,radius:type===7?32:23,speed:75,traffic:true,active:!s.oldTown,away:!!s.oldTown,occupied:true};
       if(!s.cars.some(v=>v.id===c.id||v.active&&MC.Layout.overlaps(v,c,4)))s.cars.push(c)
     }
   }
   for(const [id,trail] of walks.entries())for(let i=0;i<(id===4||id===5?9:5);i++){
     const {x,y}=waypoint(id,0,i);
     world.pedestrians.push({x,y,homeX:x,homeY:y,walkId:id,order:i,id:700+id*12+i,
       color:['#a35547','#516870','#a18851','#59463c','#698270'][i%5],step:0,angle:0,scared:0,down:0})
   }
 }
 // A shared reservation prevents two taxis from occupying one pocket.
 const services=new Map(M.bays.map(([line,,x,y,deg,,type])=>{
   const b='halt-'+x+'-'+y+'-'+deg,a=path(line);
   const i=a.reduce((best,q,k)=>distance(q,{x,y})<distance(a[best],{x,y})?k:best,0);
   return [line,{b,i,type}]
 }));
 function layover(g,c,dt,a){
   const stop=services.get(c.line);
   if(!stop||c.type!==stop.type)return false;
   const s=g.s,b=MC.Layout.byID.get(stop.b),i=stop.i;
   if(!c.pull&&c.routeIndex===i-8&&!s.cars.some(q=>q!==c&&q.active&&
      (q.pull&&q.line===c.line||MC.Layout.overlaps(q,{...b,type:c.type},10))))c.pull='in';
   if(!c.pull)return false;
   const exit=a[i+8];
   if(c.pull==='wait'){
     c.speed=0;c.pause=Math.max(0,c.pause-dt);
     if(!c.pause&&!s.cars.some(q=>{
       if(!q.active||q===c)return false;
       if(q.line===c.line){
         const gap=(i+8-q.routeIndex+a.length)%a.length;
         if(gap<=28||gap>=a.length-5)return true
       }
       return distance(q,exit)<118
     }))c.pull='out';
     return true
   }
   const to=c.pull==='in'?b:exit,d=distance(c,to);
   const angle=Math.atan2(to.y-c.y,to.x-c.x);
   c.angle+=clamp(Math.atan2(Math.sin(angle-c.angle),Math.cos(angle-c.angle)),-3*dt,3*dt);
   c.speed=Math.min(73,d*3+8);
   const m=Math.min(1,c.speed*dt/Math.max(d,.001));
   c.x+=(to.x-c.x)*m;c.y+=(to.y-c.y)*m;
   if(d<2){
     if(c.pull==='in'){c.pull='wait';c.pause=c.type===7?5:3.5;c.angle=b.angle;c.speed=0}
     else{c.routeIndex=i+9;delete c.pull}
   }
   return true
 }
 function drive(g,c,dt){
   const a=path(c.line),s=g.s;
   let p=a[c.routeIndex];
   if(!p)return;
   const near=distance(s.player,c)<1100;
   if(c.brakeAt>0){c.brakeAt-=dt;c.speed=0;return}
   if(layover(g,c,dt,a))return;
   if(distance(c,p)<7){
     c.routeIndex=(c.routeIndex+1)%a.length;
     p=a[c.routeIndex]
   }
   if(c.stun>0){c.speed=0;return}
   const d=distance(c,p),angle=Math.atan2(p.y-c.y,p.x-c.x);
   const avoid=near||MC.Transit.nearby(s,c).some(q=>q!==c&&q.active&&!q.traffic&&Math.abs(q.x-c.x)<122&&Math.abs(q.y-c.y)<122);
   {
     const dx=Math.cos(angle),dy=Math.sin(angle);
     const other=MC.Transit.nearby(s,c).find(q=>{
       if(!q.active||q===c||q.pull==='wait'||!avoid&&q.line!==c.line||Math.abs(q.x-c.x)>116||Math.abs(q.y-c.y)>116)return false;
       if(q.line===c.line){
         if(q.pull==='out'&&distance(c,q)<145)return true;
         const gap=(q.routeIndex-c.routeIndex+a.length)%a.length;
         if(gap>0&&gap<=8&&distance(q,c)<(MC.models[q.type].len+MC.models[c.type].len)/2+24)return true
       }
       const x=q.x-c.x,y=q.y-c.y,front=x*dx+y*dy;
       return front>0&&front<(MC.models[q.type].len+MC.models[c.type].len)/2+13&&Math.abs(y*dx-x*dy)<39
     });
     if(other&&(!other.traffic||other.line===c.line||other.id<c.id)){
       c.speed=0;c.delay=(c.delay||0)+dt;
       if(c.delay>2&&other.traffic&&other.line!==c.line)c.delay=-.8;
       else return
     }
   }
   c.delay=0;
   c.angle+=clamp(Math.atan2(Math.sin(angle-c.angle),Math.cos(angle-c.angle)),-dt*5,dt*5);
   const wet=[1,4,6].includes(s.weather),cruise=(c.type===7?94:c.type===3?147:119)*(wet?.84:1);
   c.speed=Math.min(cruise,c.speed+dt*136);
   const k=Math.min(1,c.speed*dt/Math.max(d,.001));
   c.x+=(p.x-c.x)*k;c.y+=(p.y-c.y)*k
 }
 // A pedestrian who ran around a corner finds a short clear return via a building edge.
 function returnPath(g,v,goal){
   let best=null,cost=Infinity;
   for(const b of g.s.buildings){
     if(v.x<b.x-620||v.x>b.x+b.w+620||v.y<b.y-620||v.y>b.y+b.h+620)continue;
     const corners=[[b.x-18,b.y-18],[b.x+b.w+18,b.y-18],[b.x+b.w+18,b.y+b.h+18],[b.x-18,b.y+b.h+18]].map(([x,y])=>({x,y}));
     for(const p of corners){
       const d=distance(v,p)+distance(p,goal);
       if(d>=cost||!g.segmentClear(v,p,10)||!g.segmentClear(p,goal,10))continue;
       best=p;cost=d
     }
   }
   return best
 }
 function walk(g,v,dt){
   const s=g.s,id=v.walkId,trail=walks[id],order=v.order;
   if(!trail)return false;
   const wet=s.weather===1||s.weather===4||!s.weather&&Math.cos(s.time/24)>.55;
   const phase=(id===0||id===1?s.city.life.train:id===3?s.time:s.time+id*1.85)%(id===4||id===5?48:39);
   const end=trail.length-1;
   const go=phase>order*.91+1&&phase<22+order*.6;
   const dest=go&&!(wet&&[2,6,7,9].includes(id))?end:0;
   v.leg??=0;
   const goal=waypoint(id,v.leg,order);
   if(v.delay>.5&&!v.around){
     v.around=returnPath(g,v,goal);v.delay=v.around?0:1.5
   }
   if(v.around&&distance(v,v.around)<8)delete v.around;
   const {x,y}=v.around||goal,dx=x-v.x,dy=y-v.y;
   if(Math.abs(dx)+Math.abs(dy)<7||v.delay>1.4){
     if(v.delay>1.4&&v.leg===dest&&distance(v,goal)>44){v.leg=dest?end-1:1;delete v.around;v.delay=0;return true}
     v.delay=0;v.leg+=Math.sign(dest-v.leg);v.step=0;return true
   }
   const d=Math.hypot(dx,dy);if(d<4){v.step=0;return true}
   if(id===1&&v.x>2610&&Math.abs(v.y-360)>80&&(v.y-360)*dy<0&&!MC.City.signal(s.time,2800,360).walk)return true;
   if(s.responses.some(q=>distance(q.subject,v)<132&&q.phase==='out')){v.step=0;return true}
   if(MC.Transit.nearby(s,v).some(c=>c.active&&Math.abs(c.x-v.x)<68&&Math.abs(c.y-v.y)<55&&c.speed>10))return true;
   const a=Math.atan2(dy,dx),step=Math.min(d,dt*(wet?63:46));
   v.angle=a;v.step+=step*.13;
   if(g.moveBody(v,Math.cos(a)*step,Math.sin(a)*step,10))v.delay=(v.delay||0)+dt;
   else v.delay=0;
   return true
 }
 // The existing narrow marina in Seedorf has sheltered water below the piers.
 const buoys=[[8370,2070],[8560,2055],[8780,2070],[8900,2056],[8160,2061]].map(([x,y],i)=>point(x,y,i===4?'Zurück zum Steg':'Boje '+(i+1)));
 function boatValid(s){
   const b=s.boat,p=s.player;
   return !b||!!(s.freePlay&&!s.oldTown&&!s.wanted&&!p.inCar&&!s.call&&!s.outing&&!s.night?.active&&!s.work&&!s.contract&&!s.job&&
     Number.isInteger(b.leg)&&buoys[b.leg]&&Number.isFinite(b.at)&&b.at>=0&&b.at<=s.time&&Number.isFinite(b.speed)&&Math.abs(b.speed)<=195&&p.x>=7950&&p.x<=8930&&p.y>=2053&&p.y<=2072)
 }
 function dock(g){
   const s=g.s;
   return !busy(s)&&!s.outing&&!s.wanted&&!s.player.inCar&&distance(s.player,MC.loc('marina'))<68
 }
 function launch(g){
   if(!dock(g))return false;
   const s=g.s;
   MC.Encounters.clear(g);s.pin=null;s.companion=null;s.boat={leg:0,at:s.time,speed:0};
   Object.assign(s.player,{x:8160,y:2061,angle:0});g.msg('Fahre durch vier Bojen · E zurück zum Steg');g.save();return true
 }
 function sail(g,dt,input){
   const s=g.s,b=s.boat,p=s.player;
   const leave=()=>{
     const {x,y}=MC.loc('marina');Object.assign(p,{x,y,safe:2});s.boat=null;g.emit('door');g.save()
   };
   if(input.interactPressed){leave();return}
   const x=input.moveX||0,y=input.moveY||0;
   b.speed+=((input.brake?0:x*195)-b.speed)*Math.min(1,dt*(input.brake?7:2.7));
   p.x=clamp(p.x+b.speed*dt,7950,8930);p.y=clamp(p.y+y*dt*52,2053,2072);
   if(Math.abs(b.speed)>3)p.angle=b.speed>0?0:Math.PI;
   const goal=buoys[b.leg];
   if(Math.abs(p.x-goal.x)<27&&Math.abs(p.y-goal.y)<9){
     if(++b.leg===buoys.length){
       const t=+(s.time-b.at).toFixed(2);
       s.assets.best.boat=Math.min(t,s.assets.best.boat??Infinity);s.assets.career.boatRuns++;
       s.cash+=260;g.msg('Hafenrunde · '+t+' s · +260 CHF');g.emit('payout');leave()
     }else g.emit('item')
   }
 }
 function drawBoat(ctx,g){
   const s=g.s,b=s.boat,p=s.player,mark=MC.Night.badge;
   if(!b){if(dock(g))mark(ctx,MC.loc('marina'),'F · BOOT');return}
   const q=buoys[b.leg];ctx.save();
   for(const v of buoys){ctx.fillStyle=v===q?'#fff4a7':'#da7550';ctx.fillRect(v.x-3,v.y-6,6,12)}
   ctx.translate(p.x,p.y);ctx.rotate(p.angle);
   for(const i of [-1,1]){ctx.fillStyle='#cee9e7a8';ctx.fillRect(-22-Math.abs(b.speed)*.22,i*7,Math.abs(b.speed)*.22,2)}
   ctx.beginPath();ctx.moveTo(-22,-9);ctx.lineTo(9,-9);ctx.lineTo(25,0);ctx.lineTo(9,9);ctx.lineTo(-22,9);ctx.closePath();
   ctx.fillStyle='#efddaf';ctx.fill();ctx.fillStyle='#a74827';ctx.fillRect(-18,-6,26,12);ctx.fillStyle='#273b45';ctx.fillRect(-26,-5,8,10);ctx.fillRect(6,-7,5,14);
   ctx.fillStyle='#5c3826';ctx.beginPath();ctx.arc(-1,0,5,0,Math.PI*2);ctx.fill();ctx.restore()
 }
 return {returnPath,buoys,boatValid,dock,launch,sail,drawBoat,init,jobs,start,target,task,tick,drive,walk,path,circuits,busy,lap,grand}
}
})(typeof window==='undefined'?module.exports:window);
