/* Temporary street events live in simulation time. Rendering never pays, dispatches or changes a save. */
(function(root){
'use strict';
root.installStreets=function(MC){
 const {distance,clamp}=MC,pi=Math.PI;
 const stops=[{x:1914,y:1198,label:'Wäsche',cost:24},{x:2864,y:1470,label:'Tankstelle',cost:39}];
 const obstacles=[{x:485,y:935,kind:'Kiste'},{x:1180,y:970,kind:'Poller'}];
 function reset(game){
   const s=game.s;
   for(const p of s.pedestrians)delete p.awaiting;
   Object.assign(s,{responses:[],rescue:null,chopper:null,pose:null,vault:null,serviceStop:null,debris:[]});
   const beats=s.oldTown?[[800,335,795],[1360,349,805]]:[[1990,448,952],[2850,1060,1700],[1160,1250,1690],[3512,-1320,-765],[5244,-1287,-750],[4305,1330,1820],[1972,-1200,-710]];
   s.walkCops=beats.map(([x,y,end])=>({x,y,home:x,start:y,end,dir:1,angle:pi/2,uniform:true,color:'#385d7d',step:0}));MC.Pursuit.init(game)
 }
 function obstacle(s){return !s.oldTown&&!s.player.inCar&&!s.vault&&obstacles.find(o=>distance(o,s.player)<54)}
 function jump(game){
   const s=game.s,p=s.player,o=obstacle(s);if(!o)return false;
   const a=Math.atan2(o.y-p.y,o.x-p.x),x=o.x+40*Math.cos(a),y=o.y+40*Math.sin(a);
   if(!game.isClear(x,y,15)||!game.segmentClear(p,{x,y},10)||s.cars.some(v=>v.active&&distance(v,{x,y})<v.radius+12)){
     game.msg('Landefläche blockiert');return false
   }
   s.vault={at:s.time,duration:.43,fromX:p.x,fromY:p.y,x,y};p.angle=a;game.emit('jump');return true
 }
 function advance(game){
   const s=game.s,p=s.player,v=s.vault;
   if(!v)return false;
   const u=clamp((s.time-v.at)/v.duration,0,1);
   p.x=v.fromX+(v.x-v.fromX)*u;p.y=v.fromY+(v.y-v.fromY)*u;
   if(u>=1)s.vault=null;
   return true
 }
 function station(game){
   const s=game.s,c=game.currentCar();
   return c&&!s.oldTown&&c.speed<34&&!s.serviceStop&&stops.find(q=>distance(q,c)<59)
 }
 function label(game){
   const q=station(game);return q?q.label+' · '+q.cost+' CHF':obstacle(game.s)?'Überspringen':''
 }
 function service(game,write){
   const q=station(game),s=game.s,c=game.currentCar();if(!q)return;
   const wash=q===stops[0];
   if(s.wanted||s.contract){game.msg('Stopp nach dem Einsatz möglich.');return}
   if(!wash&&c.fueledUntil>s.time){game.msg('Tank noch voll');return}
   const err=MC.Extra.transaction(game,{owner:s.assets,label:q.label,cost:q.cost,apply(state){
     const v=state.cars.find(v=>v.id===c.id);
     if(wash)v.dirt=0;else v.fueledUntil=s.time+180
   }},write);
   if(err){game.msg(err);return}
   s.serviceStop={at:s.time,id:c.id,wash};c.speed=0;MC.Driving.reset(c);game.emit('repair')
 }
 function dispatch(game,kind,subject){
   const s=game.s,fire=kind==='fire';
   if(s.responses.length>=8||s.responses.some(q=>q.subject===subject))return;
   const site=MC.Layout.incident(game,subject,fire?15:16);
   if(!site)return;
   if(!fire)subject.awaiting=true;
   const {park,start,angle}=site;
   const car={...start,id:'help-'+kind+'-'+s.time,type:fire?15:16,color:fire?'#bb4639':'#e9eee5',angle,health:100,
     active:true,kind:'service',speed:0,occupied:true};
   const door=game.safePlace({x:park.x-Math.sin(angle)*31,y:park.y+Math.cos(angle)*31},10);
   const crew={...door,color:fire?'#df8133':'#ece7dd',angle,step:0};
   s.responses.push({kind,subject,car,park,start,door,crew,phase:'arrive',age:0,clock:0});
 }
 function walk(game,v,to,speed,dt,r=8){
   const a=Math.atan2(to.y-v.y,to.x-v.x),step=Math.min(speed*dt,distance(v,to));
   if(step>.01){v.angle=a;v.step=(v.step||0)+step*.13;game.moveBody(v,Math.cos(a)*step,Math.sin(a)*step,r)}
   return distance(v,to)<3
 }
 function respond(game,q,dt){
   const {crew,car,park,subject,door,phase}=q,fire=q.kind==='fire';
   q.age+=dt;q.clock+=dt;
   function next(phase){q.phase=phase;q.clock=0}
   if(phase==='arrive'||phase==='leave'){
     const to=phase==='arrive'?park:q.start;
     car.speed=Math.min(208,62+distance(car,to)*2);
     if(walk(game,car,to,car.speed,dt,18)||q.clock>3.5){
       if(phase==='leave')return false;
       car.speed=0;car.occupied=false;next('out')
     }
   }else if(phase==='out'){
     if(distance(crew,subject)<(fire?85:14)||walk(game,crew,subject,105,dt)||q.clock>3)next('help')
   }else if(phase==='help'){
     if(q.clock>1.65){if(fire&&subject.kind==='fire')subject.end=game.s.time;if(!fire){subject.down=0;delete subject.awaiting}next('back')}
   }else if(phase==='back'){
     const done=walk(game,crew,door,83,dt);
     if(!fire)walk(game,subject,crew,103,dt);
     if(done||q.clock>3){if(!fire)subject.down=6;car.occupied=true;next('leave')}
   }
   return q.age<15
 }
 function tick(game,dt){
   const s=game.s,c=game.currentCar(),p=s.player;
   if(s.pose&&s.time>s.pose.started+s.pose.duration)s.pose=null;
   if(s.serviceStop&&(!c||s.time-s.serviceStop.at>2.25)){
     if(c)game.msg(s.serviceStop.wash?'Blitzblank · freie Ausfahrt':'Tank voll · 3 Minuten kräftigerer Antritt');
     s.serviceStop=null
   }
   if(c&&!s.serviceStop)c.dirt=Math.min(1,(c.dirt||0)+Math.abs(c.speed)*dt*(s.weather===1?.00014:.00005));
   for(const w of s.wrecks)if(!w.called){w.called=true;if(w.cold){dispatch(game,'fire',w);continue}const fire=MC.Spectacle.ignite(game,w);if(fire){fire.type=w.type;fire.angle=w.angle;dispatch(game,'fire',fire)}}
   if(s.responses.length)s.responses=s.responses.filter(q=>respond(game,q,dt));
   for(const o of s.walkCops){
     if(o.out>s.time){o.phase='down';continue}
     if(o.out){o.out=0;o.down=0;o.hp=2}
     const focus=s.wanted&&game.footTarget(o),chase=focus&&MC.Pursuit.sees(game,o,215)&&game.segmentClear(o,focus,9);
     o.phase=chase?'chase':'walk';
     if(chase)walk(game,o,focus,119,dt);
     else if(walk(game,o,{x:o.home,y:o.dir===1?o.end:o.start},37,dt))o.dir*=-1
   }
   MC.Pursuit.tick(game,dt)
 }
 function paint(g){
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const oval=(x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fillStyle=c;g.fill()};
   const line=(x,y,a,b,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
   return {rect,oval,line}
 }
 function ground(g,view,game){
   const s=game.s;if(s.oldTown)return;
   g.save();
   const {rect,line,oval}=paint(g);
   for(const q of stops){
     const wash=q===stops[0],x=q.x,y=q.y;
     rect(x-42,y-65,84,130,'#314649b0');
     for(const k of [-1,1]){
       rect(x+k*41-4,y-62,9,124,'#e3cc91');
       rect(x+k*41-7,y-30,15,60,wash?'#609daf':'#c66944');
       for(let i=-2;i<=2;i++)rect(x+k*41-6,y+i*11,13,5,'#f9ebcc')
     }
     for(const j of [-46,46])for(const k of [-1,1])line(x+14*k,y+j+5,x,y+j-6,'#f6eed6',4);
     rect(x-52,y-83,104,19,'#172c32');g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle='#ffeeae';g.fillText(q.label.toUpperCase(),x,y-69)
   }
   for(const o of obstacles){
     const {x,y}=o;oval(x+3,y+8,17,8,'#1118');
     if(o.kind==='Kiste'){
       rect(x-14,y-15,28,30,'#68442a');rect(x-12,y-13,24,23,'#b78148');
       for(const i of [-1,1])line(x-10*i,y-11,x+10*i,y+8,'#e6bf80',3)
     }else{oval(x,y,10,11,'#515657');rect(x-8,y-8,16,13,'#bd4d36');oval(x,y-8,8,5,'#fee4bf')}
     for(const k of [-1,1])line(x+k*8,y-22,x,y-29,'#fcd776',3)
   }
   g.restore()
 }
 function draw(g,view,game){
   const s=game.s,t=view.still?0:s.time,{oval,rect,line}=paint(g);
   if(s.oldTown&&s.tour){
     const a=MC.Altstadt.places;
     if(s.tour.id==='tram'&&!s.tour.part)view.person({...a.tramWest,angle:1.6,step:0},'diana');
     if(s.tour.id==='lack'&&!s.tour.part)view.person({x:a.classic.x-49,y:a.classic.y+16,angle:.28,step:0},'lara');
     if(s.tour.id==='wimpel'){
       const stage=s.tour.part;
       const q=[a.fountain,a.promenade,a.ferry][stage];
       if(!stage)view.person({x:q.x-34,y:q.y-10,angle:0,chief:true,step:0,phase:'walk'});
       if(stage<2)for(let i=0;i<6;i++){
         const x=q.x+(i-3)*12,y=q.y+(i%2)*9;
         oval(x,y,3.2,3.8,'#4d342a');for(let k=-1;k<=1;k++)oval(x+4,y+k*3,1.4,1.4,'#513127')
       }
       if(stage===2){
         const x=q.x+30,y=q.y;
         line(x,y,x,y-60,'#533421',4);
         g.fillStyle='#cb4b37';g.beginPath();g.moveTo(x,y-60);g.lineTo(x+36,y-48+Math.sin(3*t)*4);g.lineTo(x,y-35);g.fill();
         rect(x+6,y-49,12,4,'#ffedc3');rect(x+10,y-53,4,12,'#ffedc3')
       }
     }
   }
   for(const o of s.walkCops)if(view.visible(o.x,o.y,45))view.person(o);
   for(const q of s.responses){
     const {car,crew,subject,phase}=q;
     if(view.visible(car.x,car.y,100)){view.shadowCar(car);view.car(car,s)}
     if(!['arrive','leave'].includes(phase))view.person(crew);
     if(q.kind!=='fire')continue;
     const fade=phase==='help'?1-q.clock/1.65:['out','arrive'].includes(phase)?1:0;
     if(fade>0){
       g.save();g.globalAlpha=fade;
       if(s.time-subject.at>1.8){
         g.save();g.translate(subject.x,subject.y);g.rotate(subject.angle||0);
         const model=MC.models[subject.type];
         if(model){
           rect(-model.len/2,-model.w/2,model.len,model.w,'#352f2c');
           rect(-14,-model.w*.42,27,model.w*.84,'#554039')
         }
         g.restore()
       }
       if(!subject.kind)for(let i=0;i<8;i++){
         const u=(t*.75+i/8)%1;
         oval(subject.x+Math.sin(i*5+u)*13,subject.y-55*u,9+u*12,9+u*11,u>.35?'#48434299':'#f89144')
       }
       g.restore();
       if(phase==='help')for(let i=0;i<16;i++){
         const u=(i/16+t*1.7)%1;
         oval(crew.x+(subject.x-crew.x)*u,crew.y+(subject.y-crew.y)*u-19*Math.sin(pi*u),4,3,'#b7eaffce')
       }
     }
   }
   const job=s.serviceStop,c=game.currentCar();
   if(job&&c){
     const u=(s.time-job.at)/2.25;
     if(job.wash)for(let i=0;i<18;i++)oval(c.x+Math.sin(i*17+t)*35,c.y+Math.cos(i*13)*13+70*u-35,7,7,'#bcf1ffcb');
     else{line(stops[1].x+38,stops[1].y,c.x,c.y,'#1a2624',5);rect(c.x-25,c.y-41,50*u,6,'#c9ee8a')}
   }
 }
 function effects(g,view,game){
   const s=game.s,{oval,line,rect}=paint(g),t=view.still?0:s.time;
   for(const q of s.shots){
     const item=MC.gear[q.type];if(item?.toss||item?.secret||item?.close||item?.cue==='flame')continue;
     g.save();g.translate(q.x,q.y);g.rotate(q.a);
     const k=q.type,color=MC.tokens[k]?.trim||'#fb785c';
     if(item?.cue==='spark')for(let j=0;j<5;j++)rect(-j*7,(j%2)*5-3,4,4,'#99d9ff');
     else if(item?.cue==='wide')for(let j=0;j<3;j++){g.beginPath();g.arc(-17-j*9,0,13+j*3,-1,1);g.strokeStyle='#c9edff';g.lineWidth=2;g.stroke()}
     else{line(-14,0,1,0,color,3);if(!view.still)oval(0,0,6,5,'#ffde9277')}
     g.restore()
   }
   const h=s.chopper;if(!h)return;
   g.save();g.translate(h.x,h.y);oval(27,75,55,23,'#101a254d');
   if(h.fall){
     const z=Math.max(.12,1-h.fall*.53);g.scale(z,z);
     for(let i=0;i<7;i++)oval(-i*13,-i*14,18+i*3,16+i*2,i%2?'#302d2d9c':'#656260a0')
   }else if(!view.still&&t%5<3.5)oval(0,71,106,102,h.lit?'#fff1a354':'#f4f7e329');
   g.rotate(h.angle);
   rect(-70,-5,72,10,'#293947');rect(-66,-16,8,32,'#c69554');
   oval(0,0,37,20,'#142638');oval(4,0,32,17,'#b7c4bd');oval(18,0,14,15,'#405c72');rect(-11,-19,13,38,'#416586');
   for(const k of [-1,1])line(-25,k*22,23,k*22,'#14222d',3);
   g.rotate(t*22);for(let i=0;i<4;i++){g.rotate(pi/2);rect(0,-3,65,6,'#151a20bc');rect(59,-3,6,6,'#ead699')}
   oval(0,0,6,6,'#223238');g.restore()
 }
 return {reset,stops,obstacles,obstacle,jump,advance,station,service,label,dispatch,tick,draw,ground,effects}
};
})(typeof window==='undefined'?module.exports:window);
