/* Martin City · right-hand traffic, pedestrian crossings and neighbourhood life.
 * The clock and all moving actors live in the saved game. Rendering never advances them. */
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const corners=[];
for(const x of [400,1200,2000,2800])for(const y of [360,1120,1880])corners.push({x,y});
const works=[{x:702,y:456},{x:2225,y:1014},{x:1310,y:1470,vertical:true}];
const scenes=[
 {kind:'breakdown',name:'Pannenhilfe',x:509,y:714},
 {kind:'market',name:'Markttag',x:718,y:1008},
 {kind:'late',name:'Lieferung verspätet',x:2536,y:2001}
];
// The offset is shared by the signal heads, drivers, cyclists and pedestrians.
function signal(t,x,y){
 const phase=(t+Math.round((x-400)/800)*3+Math.round((y-360)/760)*5)%20;
 return {phase,vertical:phase<5.6?'go':phase<6.6?'amber':'stop',
   horizontal:phase>=7.5&&phase<13.1?'go':phase>=13.1&&phase<14.1?'amber':'stop',
   walk:phase>=15.2&&phase<19.6}
}
function rider(x,y,i){
 const route=[{x:x+57,y:y+57},{x:x+743,y:y+57},{x:x+743,y:y+703},{x:x+57,y:y+703}];
 const a=route[i],b=route[(i+1)%4];
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,route,routeIndex:(i+1)%4,
   angle:i*PI/2,speed:0,crank:0,color:['#bb613b','#7ba698','#dbad64','#96a9cf'][i]}
}
// Keep campaign metadata in extra.js. Node resolves it lazily after game.js has installed the extras.
function campaign(){
 return typeof window==='undefined'?require('./game.js').MC.Extra:root.MC.Extra
}
const meetingPoints=[
 {x:2390,y:643,curbX:2558,curbY:839},
 {x:2424,y:2118,curbX:2355,curbY:2044},
 {x:1590,y:1347,curbX:1560,curbY:1514}
];
const contacts={
 shop:[518,747],garage:[2100,1333],station:[2628,758],club:[1462,2042],
 phone:[1311,1019],pier:[2923,2175],yard:[1822,1527],dock:[2219,2015],
 shelter:[293,997],key:[294,935],noodle:[1889,699],police:[2186,262],
 ally:[512,1593],case:[790,786]
};
const reactions=[
 ['Der Stecker ist da!','Lara wartet schon.'],
 ['Gleis 3, Postwagen!','Dreh die Bässe auf!'],
 ['Taxi für den Kater!','Die Fähre wartet.'],
 ['Beleg mitnehmen!','Jetzt sind wir quitt.'],
 ['Die erste Schicht!','Noch zwei hier!','Leinen los!'],
 ['Hier ist der Patient!','Danke für die Fahrt!'],
 ['Ein Halsband!','Unter der Serviette!','Ted! Da bist du!'],
 ['Die Teile sind da.','Rampe sieben!','Das Depot läuft!'],
 ['Diana ist hinten.','Da ist die Kasse!','Das Telefon klingelt!']
];
function locals(game){
 const groups=campaign().factions;
 // Reassign residents from the existing pool. Restoring a save never clones them.
 for(const [index,hub] of meetingPoints.entries())for(let j=0;j<2;j++){
   const v=game.s.pedestrians.find(p=>p.id===17+index*2+j);
   if(!v||v.driver)continue;
   v.color=groups[index][2];
   if(v.role==='crew')continue;
   const x=hub.curbX+(j?23:-23),y=hub.curbY;
   Object.assign(v,{role:'crew',group:index,homeX:x,homeY:y});
   if(!v.down)Object.assign(v,{x,y,scared:0,angle:j?PI:0})
 }
}
function meet(s){
 if(s.mission.phase!=='episode'||!s.episode){s.city.contact=null;return}
 const {index,part}=s.episode,key=index+'-'+part;
 if(s.city.contact?.key!==key){
   const position=contacts[s.goal?.id],text=reactions[index]?.[part];
   if(!position||!text){s.city.contact=null;return}
   s.city.contact={key,x:position[0],y:position[1],text,group:campaign().episodes[index][4],start:null}
 }
 const v=s.city.contact;
 if(v.start===null&&dist(v,s.player)<355)v.start=s.time
}
const furniture=[
 ['bin',461,646],['sign',338,751],['barrier',803,1004],
 ['bin',1902,639],['barrier',2604,1022],['sign',2861,1439],
 ['bin',1142,1300],['sign',609,1808],['barrier',2098,1650],
 ['sign',1283,2162],['bin',1878,2062],['barrier',2280,1972]
];
function ensureLife(city){
 if(city.life)return city.life;
 return city.life={train:0,depot:0,trainPaused:false,depotPaused:false,shelter:0,day:0,
   props:furniture.map(([kind,x,y])=>({kind,x,y,hit:null,angle:0}))}
}
function advanceLife(game,dt){
 const s=game.s,life=ensureLife(s.city),t=s.time,car=game.currentCar();
 const flood=s.weather===1||s.weather===4||s.weather===6||(!s.weather&&Math.cos(t/24)>.44);
 life.day=s.weather===2?1:s.weather===5?0:.5-.5*Math.cos((t+(s.clockOffset??360))*Math.PI/720);
 life.shelter=clamp(life.shelter+dt*(flood?.52:-.42),0,1);
 const goal=game.target();
 const near=(x,y,n)=>goal&&Math.abs(goal.x-x)<n&&Math.abs(goal.y-y)<n;
 life.trainPaused=!!near(2420,488,110);
 life.depotPaused=!!near(1820,1516,182);
 if(!life.trainPaused)life.train=(life.train+dt)%43;
 if(!life.depotPaused)life.depot=(life.depot+dt)%38;
 if(s.city.event?.kind==='market'&&(life.day<.21||life.shelter>.6)){
   // Close the stalls at night or in a storm. The event's original expiry still applies.
   s.city.event.covered=true
 }else if(s.city.event)s.city.event.covered=false;
 for(const prop of life.props){
   if(prop.hit!=null){
     if(t-prop.hit>23&&dist(s.player,prop)>140&&!s.cars.some(v=>v.active&&dist(v,prop)<58)){
       prop.hit=null;prop.angle=0
     }
   }else if(car&&car.speed>53&&dist(car,prop)<car.radius+9&&!near(prop.x,prop.y,61)){
     prop.hit=t;prop.angle=car.angle;game.emit('prop',{kind:prop.kind})
   }
 }
}
function oldMap(){return typeof window==='undefined'?require('./altstadt.js'):root.MC.Altstadt}
function init(game){
 if(game.s.oldTown)return;
 locals(game);
 const s=game.s;
 if(s.city?.version===1){ensureLife(s.city);return}
 s.city={version:1,next:9,turn:0,event:null,
   bikes:[rider(400,360,0),rider(1200,1120,1),rider(2000,360,2),rider(2000,1120,3)]};
 ensureLife(s.city);
 const cast=[
   ['kiosk',515,568],['kiosk',513,601],['taxi',2153,623],['taxi',2152,694],
   ...Array.from({length:5},(_,i)=>['club',1640+i*31,2050+(i%2)*6]),
   ['cross',292,459],['cross',1092,1021],['cross',1892,459],['cross',2692,1781],
   ['stall',644,1002],['stall',780,997],['port',2455,2030],['port',2607,2034]
 ];
 for(const [i,[role,x,y]] of cast.entries()){
   const v=s.pedestrians.find(p=>p.id===i);
   if(!v||v.driver)continue;
   Object.assign(v,{role,homeX:x,homeY:y});
   if(!v.down)Object.assign(v,{x,y,scared:0})
 }
 // Reuse two occupied vans so they remain ordinary, obtainable civilian vehicles.
 for(const c of s.cars)if(c.active&&c.traffic){
   if(c.id==='traffic-5'){c.service='waste';c.color='#537564'}
   if(c.id==='traffic-13'){c.service='parcel';c.color='#bd8638'}
 }
}
function tick(game,dt){
 if(game.s.oldTown)return oldMap().tick(game,dt);
 const s=game.s,city=s.city,t=s.time;
 advanceLife(game,dt);
 meet(s);
 if(t>=city.next&&!city.event){
   const def=scenes[city.turn%scenes.length];
   city.event={...def,left:29,paused:false};
   city.turn++;city.next=t+48+Math.floor((t*7+city.turn*13)%17)
 }
 const e=city.event;
 if(e){
   // Do not cover objectives. No temporary vehicles or props are inserted in collision lists.
   const target=game.target();
   e.paused=!!target&&dist(e,target)<176;
   if(!e.paused)e.left-=dt;
   if(e.left<=0){city.event=null;city.next=Math.max(city.next,t+12)}
 }
 for(const bike of city.bikes)cycle(game,bike,dt)
}
function approach(c,offset){
 const b=c.route[c.routeIndex],a=c.route[(c.routeIndex+c.route.length-1)%c.route.length];
 const ux=Math.sign(b.x-a.x),uy=Math.sign(b.y-a.y);
 // For clockwise right turns the intersection lies ahead and to the left of the corner.
 return {b,ux,uy,d:(b.x-c.x)*ux+(b.y-c.y)*uy,
   x:b.x+offset*(ux+uy),y:b.y+offset*(uy-ux)}
}
function cycle(game,b,dt){
 const s=game.s,r=approach(b,57);
 const light=signal(s.time,r.x,r.y);
 const stop=r.d>=68.9&&(r.ux?light.horizontal:light.vertical)!=='go';
 const gap=dist(b,s.player);
 const target=gap<45?0:stop?clamp((r.d-69)*3,0,71):71;
 b.speed+=(target-b.speed)*Math.min(1,dt*6);
 if(stop)b.speed=Math.min(b.speed,Math.max(0,r.d-69)/dt);
 if(r.d<12)b.routeIndex=(b.routeIndex+1)%4;
 const q=b.route[b.routeIndex],angle=Math.atan2(q.y-b.y,q.x-b.x),diff=angle-b.angle;
 b.angle+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-5*dt,5*dt);
 b.crank+=b.speed*dt*.13;
 b.x+=Math.cos(b.angle)*b.speed*dt;b.y+=Math.sin(b.angle)*b.speed*dt
}
// A reserved gap before the crossing lets turning traffic and pedestrians clear it.
function drive(game,c,dt){
 if(!game.s.oldTown&&c.active&&c.traffic)game.driveLane(c,dt)
}
// Named actors use the same health, collision and reaction logic as the existing crowd.
function walk(game,v,dt){
 if(game.s.oldTown)return oldMap().walk(game,v,dt);
 const s=game.s,t=s.time,role=v.role;
 if(v.driver)return false;
 if(!v.scared&&role!=='cross'&&t>=(v.lookAt||0)){
   v.lookAt=t+.24;
   const near=s.cars.find(c=>c.active&&c.traffic&&c.speed>80&&Math.abs(c.x-v.x)<57&&Math.abs(c.y-v.y)<57);
   if(near){v.scared=.77;v.recoil=Math.atan2(v.y-near.y,v.x-near.x)}
   else if(s.city.event?.kind==='market'&&!s.city.event.paused&&!s.city.event.covered&&role==='stall'&&s.city.event.left<13&&s.city.event.left>12){
     v.scared=.7;v.recoil=v.id%2?PI:0
   }
 }
 if(v.scared>0){
   v.scared=Math.max(0,v.scared-dt);
   const a=v.recoil??Math.atan2(v.y-s.player.y,v.x-s.player.x);
   if(!v.scared)delete v.recoil;
   v.angle=a;v.step+=dt*12;
   if(game.moveBody(v,Math.cos(a)*dt*95,Math.sin(a)*dt*95,11))v.recoil=a+(v.id%2?1:-1)*PI/2;
   return true
 }
 if(!role)return false;
 const event=s.city.event;
 let x=v.homeX,y=v.homeY,speed=31,face=0;
 switch(role){
   case 'crew':{
     const active=s.city.contact?.group===v.group;
     x+=Math.sin(t*.64+v.id)*7;
     face=active&&dist(v,s.player)<245?Math.atan2(s.player.y-v.y,s.player.x-v.x):v.id%2?0:PI;
     break
   }
   case 'kiosk':
     face=v.id? -PI/2:PI/2;x+=Math.sin(t*.4+v.id)*5;
     if(v.id===1){
       if(v.inside){v.inside=false;v.nextShop=t+21}
       if(t>=(v.nextShop??9)){
         x=537;y=635;
         if(Math.hypot(x-v.x,y-v.y)<4){v.inside=true;v.shopUntil=t+6;return true}
       }
     }
     break;
   case 'club':
     if((t+s.clockOffset)%1440>=1250||(t+s.clockOffset)%1440<270){
       x+=36*Math.sin(t*.83+v.id);y-=57+38*Math.cos(t*.71+v.id);speed=22;face=t
     }else{x+=Math.floor(t*.35)%2?8:0;face=PI/2+Math.sin(v.id+t*.6)*.3}
     break;
   case 'taxi':{
     const taxi=s.cars.find(c=>c.id==='park-6'&&c.active&&!c.owned&&c.speed<3);
     v.boarding=false;
     if(taxi&&dist(taxi,v)<170&&(Math.floor(t/9)+v.id)%2===0){
       const elapsed=t%9;
       // Wait by the kerb, step into the taxi, and leave through the same door.
       x=taxi.x+(elapsed>=2.4&&elapsed<7.2?1:24);y=taxi.y;speed=48;
       v.boarding=elapsed>=1.9&&elapsed<3.15||elapsed>6.85&&elapsed<8.1
     }
     face=PI;break
   }
   case 'cross':{
     const junction=signal(t,v.homeX+108,v.homeY+(v.id%2? -99:99));
     if(!junction.walk)v.crossed=false;
     if(junction.walk&&!v.crossed&&junction.phase<15.6){
       v.crossed=true;v.east=!v.east
     }
     if(v.east)x+=216;
     speed=61;face=v.east?PI:0;break
   }
   case 'stall':
   case 'port':{
     const open=event&&!event.paused&&!event.covered&&event.kind===(role==='port'?'late':'market');
     x+=open?(v.id%2?39:-39):Math.sin(.6*t+v.id)*24;
     face=v.id%2?0:PI;break
   }
 }
 const d=Math.hypot(x-v.x,y-v.y);
 if(d<2){v.angle=face;v.step=0;return true}
 const len=Math.min(speed*dt,d);
 v.angle=Math.atan2(y-v.y,x-v.x);v.step+=len*.15;
 const hit=game.moveBody(v,Math.cos(v.angle)*len,Math.sin(v.angle)*len,11);
 if(hit){
   // Slide along a facade after a fright instead of walking into a wall forever.
   v.angle+=(v.id%2?1:-1)*PI/2;
   game.moveBody(v,Math.cos(v.angle)*len,Math.sin(v.angle)*len,11)
 }
 return true
}
// street is drawn below moving actors. Roof fittings and speech sit above them.
function draw(g,view,game,layer){
 if(game.s.oldTown)return;
 const s=game.s,city=s.city;
 if(!city)return;
 const visible=(x,y,r=120)=>view.visible(x,y,r);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const line=(x,y,a,b,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
 const label=(x,y,str,n,color='#faedce')=>{
   g.font='bold '+n+'px Consolas,monospace';g.textBaseline='middle';g.textAlign='center';g.fillStyle=color;g.fillText(str,x,y)
 };
 const local=(x,y,a,fn)=>{g.save();g.translate(x,y);if(a)g.rotate(a);fn();g.restore()};
 const t=s.time,m=view.still?0:t;
 const circle=dot;
 const red='#b4452e',ivory='#f1e1bf';
 const amber=Math.sin(m*8)>0?'#ffc045':'#bd6826',ink='#162026';
 g.save();
 if(layer==='street'){
   for(const cross of corners){
     const {x,y}=cross;
     if(!visible(x,y,172))continue;
     const dark=s.street?.id==='lights'&&s.street.staged&&!s.street.resolved&&s.street.x===x&&s.street.y===y;
     const light=signal(t,x,y);
     for(let i=0;i<4;i++)local(x,y,i*PI/2,()=>{
       const phase=i%2?light.horizontal:light.vertical;
       rect(-72,-120,66,3,'#e7d5acaf');
       for(let j=0;j<10;j++)rect(j*14-66,-105,7,13,'#e7bb5260');
       // Small lane chevrons point toward the near-side turn.
       rect(-37,-165,3,19,'#dfdcc098');rect(-47,-148,12,3,'#dfdcc098');
       line(-42,-152,-49,-147,'#dfdcc098',3);line(-42,-142,-49,-147,'#dfdcc098',3);
       local(-85,-122,-i*PI/2,()=>{
         rect(-5,-10,16,34,'#12151a63');rect(-7,-15,14,31,'#9b9b83');rect(-6,-14,12,29,ink);
         const colors=['#fc6541','#ffc753','#74dfac'];
         const active=dark?(t%1<.55?1:-1):phase==='go'?2:phase==='amber'?1:0;
         for(let k=0;k<3;k++){
           const y=k*9-9;
           dot(0,y,4,k===active?colors[k]:'#343b40');
           if(k===active){dot(0,y,7,colors[k]+'3c');dot(-1,y-1,1.6,'#fff4d8')}
         }
       });
       if(light.walk){rect(-82,-104,7,12,'#91e1b3');rect(75,-104,7,12,'#91e1b3')}
     })
   }
   for(const w of works)if(visible(w.x,w.y))local(w.x,w.y,w.vertical?PI/2:0,()=>{
     rect(-43,-12,86,25,'#403b37');rect(-40,-8,80,15,'#282726');
     for(let j=-36;j<39;j+=9)rect(j,-9,5,18,'#5d5145');
     for(const k of [-1,1]){
       rect(k*54-3,-15,7,30,'#ece7ce');
       for(let j=-14;j<15;j+=10)rect(k*54-3,j,7,5,'#b4432e');
       dot(k*54,-15,3.4,amber);dot(k*54,15,3.4,amber)
     }
     for(let j=-35;j<40;j+=23){rect(j-5,-21,10,9,'#33302c');dot(j,-17,4,'#d8652b');dot(j,-17,2,'#eee2bb')}
   });
   for(const b of city.bikes)if(visible(b.x,b.y,40))local(b.x,b.y,b.angle,()=>{
     rect(-18,1,40,5,'#15211e61');rect(-19,-2,38,4,ink);rect(-10,-1,20,2,'#d1b575');
     rect(10,-9,2,18,'#373f41');dot(16,0,2.5,'#e9e3b1');
     for(const k of [-1,1]){
       const x=Math.cos(b.crank)*5*k;
       line(-9,0,x,k*5,'#142125',4);line(-2,k*5,10,k*7,b.color,4)
     }
     rect(-9,-7,13,14,b.color);dot(4,0,6,ink);dot(4,0,5,'#ddd3b8');rect(2,-5,3,10,b.color)
   });
   const groups=campaign().factions;
   for(const [index,hub] of meetingPoints.entries())if(visible(hub.x,hub.y,160)){
     const [name,symbol,color]=groups[index];
     local(hub.x,hub.y,[.05,-.07,.03][index],()=>{
       // A hand-painted roof sign with a recognisable mark, even in greyscale.
       rect(-94,-18,188,36,'#192323d9');rect(-94,15,188,3,color);
       for(let j=0;j<7;j++)rect(-87+j*9,17,2,2+Math.abs(Math.sin(j*3.9))*7,color);
       rect(-90,-14,30,27,color);
       label(-75,0,symbol,21,ink);label(15,-1,name.toUpperCase(),15,'#ede5cf');
       for(const k of [-1,1])rect(87*k-2,-17,3,2,'#fff3d076')
     })
   }
   const visitor=city.contact;
   if(visitor&&visible(visitor.x,visitor.y,160)&&dist(visitor,s.player)>23){
     const group=groups[visitor.group],angle=Math.atan2(s.player.y-visitor.y,s.player.x-visitor.x);
     view.person({x:visitor.x,y:visitor.y,angle,step:.4*Math.sin(m*2),color:group[2]});
     local(visitor.x,visitor.y-25,0,()=>{
       rect(-10,-10,20,20,ink);label(0,0,group[1],15,group[2])
     })
   }
   const life=city.life;
   if(life){
     const smooth=x=>{const k=clamp(x,0,1);return k*k*(3-2*k)};
     const actor=(x,y,angle,color,step=0)=>view.person({x,y,angle,color,step:view.still?0:step});
     // A short regional train stops on its own siding behind the station.
     if(visible(2418,581,480)){
       // Recess the siding into the train hall, clear of the new bus loop.
       g.save();g.translate(2403,588);g.scale(.64,1);g.translate(-2442,-489);
       rect(2130,469,636,44,'#5e584e');
       for(let x=2130;x<2764;x+=12)rect(x,468,6,46,'#453e37');
       for(const y of [476,505]){rect(2130,y,636,5,ink);rect(2130,y,636,2,'#cfccbb')}
       for(const x of [2130,2680]){
         rect(x,465,80,53,'#2f393c');rect(x+5,470,70,43,'#687472');
         for(let j=0;j<5;j++)rect(x+8+j*13,474,7,32,'#899390')
       }
       if(!life.trainPaused){
         const u=life.train;
         const travel=u<6?smooth(u/6)-1:smooth((u-21)/6);
         const open=smooth((u-6.3)*1.6)-smooth((u-19.9)*1.6);
         g.save();g.beginPath();g.rect(2205,455,478,100);g.clip();
         for(let j=-1;j<=1;j++){
           const x=2442+travel*479+j*137;
           local(x,489,0,()=>{
             rect(-66,-23,135,49,'#152329');rect(-64,-21,129,42,'#dad9c9');rect(-64,-17,129,9,'#b6392b');
             rect(-63,12,127,8,'#b6392b');rect(-18,-10,36,20,'#586162');
             for(let l=-13;l<18;l+=6)rect(l,-8,3,16,'#959e95');
             for(let l=-53;l<60;l+=20)rect(l,-15,14,5,'#2b3d43');
             rect(-12,9,24,13,ink);rect(-11-10*open,9,11,13,red);rect(10*open,9,11,13,red);
             if(j===1){rect(51,-18,11,35,'#22343c');rect(61,-12,4,24,'#e5be73')}
           });
           if(open>.08){
             const leave=smooth((u-6.8-Math.abs(j)*.5)/2.5),board=smooth((u-13.5-j*.62)/3);
             if(leave>0)actor(x+leave*43,500+leave*25,0,'#8d4940',leave<1?m*9:0);
             if(board<1)actor(x-40+board*40,524-board*24,-.7,'#486f76',board?m*9:0)
           }
         }
         g.restore()
       }
       g.restore()
     }
     // Forklift, driver and van share one service cycle. All remain cosmetic in the loading bay.
     if(!life.depotPaused&&visible(1815,1510,277)){
       const u=life.depot,atBay=smooth(u/5)-smooth((u-24)/5);
       const van=1820-16*atBay,haul=smooth((u-7)/5)-smooth((u-15)/6);
       if(u<29){
         local(van,1512,0,()=>{
           rect(-42,-20,87,44,ink);rect(-40,-18,82,39,'#d7cdb4');rect(22,-15,12,32,'#243743');
           rect(-36,-15,52,33,'#8b7250');rect(-31,-9,42,21,'#f2e2bf');label(-10,1,'DEPOT',11,ink);
           rect(-45,-15,5,6,amber);rect(-45,11,5,6,amber)
         });
       }
       local(1694+haul*83,1512,0,()=>{
         rect(-18,-14,39,31,ink);rect(-16,-12,30,27,'#de9e3d');
         for(const k of [-1,1])rect(14,k*8,22,3,'#344043');
         rect(11,-14,5,30,ink);circle(-6,-1,8,'#f4c367');rect(-10,-7,9,4,'#92753d');
         if(u>=12&&u<21){rect(18,-11,23,25,'#8a6041');rect(20,-9,19,20,'#bb905e');rect(27,-9,5,20,'#e4c79e')}
       });
       if(u>21&&u<32)rect(1710,1500,26,25,'#b38b5c');
       actor(1750+25*Math.sin(m*.75),1540,PI*1.5,'#ae7131',m*4)
     }
     // Awnings cover tables when it rains. The band packs away at closing time.
     if(visible(701,1524,220)){
       const rain=life.shelter;
       rect(591,1477,198,22+22*rain,'#6e3936');
       for(let x=593;x<784;x+=20)rect(x,1478,9,19+22*rain,'#f3d7b1');
       for(let j=0;j<3;j++){
         const x=625+j*63;
         circle(x+3,1531,15,'#1c1f2177');circle(x,1528,14,'#ae8054');circle(x,1528,11,'#e2bf8b');
         circle(x-4,1529,4,ivory);circle(x-4,1529,2,'#694631');circle(x+6,1526,3,ivory);
         if(life.day>.15||j===1)actor(x-19+rain*18,1531-rain*31,rain?PI/2:0,['#ac5b3c','#517279','#ad844b'][j],0)
       }
       if(life.day>.2&&rain<.8){
         actor(556+34*rain,1540-30*rain,0,'#9f6441',m*7);
         circle(567+34*rain,1545-30*rain,7,'#d49950');line(567+34*rain,1545-30*rain,579+34*rain,1529-30*rain,ink,3);
         label(553,1518+3*Math.sin(m*4),'♫',16,ivory)
       }
     }
     for(const prop of life.props)if(visible(prop.x,prop.y,80)){
       const k=prop.hit==null?0:view.still?1:smooth((t-prop.hit)*3.3);
       local(prop.x+16*Math.cos(prop.angle)*k,prop.y+16*Math.sin(prop.angle)*k,k*(prop.angle+1.12),()=>{
         rect(-7,-3,21,12,'#20262566');
         if(prop.kind==='bin'){
           rect(-10,-10,20,21,ink);rect(-8,-9,16,18,'#4c7169');rect(-11,-10,22,5,'#a3ad91');
           if(k>.6)for(let i=0;i<4;i++)rect(-17+i*7,-16-i%2*5,5,4,i%2?'#e8dbbe':'#aa7847')
         }else if(prop.kind==='sign'){
           rect(-3,-16,6,19,ink);circle(0,-16,10,ivory);circle(0,-16,8,'#446b84');label(0,-16,'P',12)
         }else{
           rect(-18,-6,36,11,ink);for(let j=0;j<6;j++)rect(-18+j*6,-5,6,8,j%2?red:ivory)
         }
       })
     }
   }
   oldMap()?.gatesArt(g,view,game,false);
   // Kiosk and evening queue.
   if(visible(591,609,150)){
     rect(541,552,32,123,'#1e292a');rect(544,556,28,115,'#c3b598');
     for(let i=0;i<10;i++)rect(545,558+i*11,25,9,i%2?'#a33e32':'#eee7cb');
     rect(572,552,20,20,'#bc4639');rect(576,560,12,4,'#f0eedf');rect(580,556,4,12,'#f0eedf');
     for(let i=0;i<3;i++){
       const x=575+i*29;rect(x,689,26,21,'#563d29');rect(x+2,691,22,17,'#a87943');
       for(let j=0;j<6;j++)dot(x+6+(j%3)*7,696+Math.floor(j/3)*7,3,['#912e20','#dc9c37','#8ea44c'][i])
     }
   }
   if(visible(1680,2055,180)){
     line(1615,2073,1783,2073,'#842d22',3);
     for(let x=1615;x<1800;x+=42){dot(x+2,2075,5,ink);dot(x,2073,4,'#bca76d')}
     rect(1582,2080,74,13,'#792e28');rect(1584,2082,70,2,'#ee9d4f');
   }
   // Clock and departure board in front of the main hall.
   if(visible(2433,704,184)){
     const minutes=22*60+Math.floor(t/7),stamp=i=>String((Math.floor((minutes+i)/60))%24).padStart(2,'0')+':'+String((minutes+i)%60).padStart(2,'0');
     rect(2291,675,193,49,'#10181775');rect(2286,671,192,48,'#a2a496');rect(2289,674,186,42,'#15232e');
     label(2382,686,stamp(3)+'    Luzern      3',12,'#ffca70');
     label(2382,705,stamp(8)+'    Zürich HB   1',12,'#d4e2e7');
     dot(2507,697,22,ink);dot(2507,697,19,'#e3dfc8');
     for(let j=0;j<12;j++)dot(2507+Math.sin(j*PI/6)*16,697+Math.cos(j*PI/6)*16,1.3,ink);
     const hand=(a,n,c,w)=>line(2507,697,2507+Math.sin(a)*n,697-Math.cos(a)*n,c,w);
     hand(minutes*PI/360,10,ink,3);hand(minutes*PI/30,14,ink,2);hand(m*TAU/7,16,'#c64234',1.7)
   }
   if(visible(2200,1300,160)){
     // The hoist raises a compact chassis inside Lara's open service bay.
     rect(2145,1238,117,136,'#1d2728');rect(2148,1241,111,130,'#384041');
     for(let j=0;j<12;j++)rect(2154+j*9,1362,5,6,j%2?'#cfa851':'#1a2122');
     rect(2155,1293,97,15,'#888985');
     for(const x of [2154,2240]){rect(x,1261,13,83,'#954336');rect(x+2,1261,4,83,'#db7553')}
     rect(2183,1270,44,78,'#111a1d72');
     const y=1260-6*Math.sin(m*1.6);
     rect(2181,y,43,78,ink);rect(2184,y+2,37,74,'#ac8b56');
     rect(2186,y+17,33,44,'#131d25');rect(2187,y+28,31,23,'#9b7b49');
     rect(2189,y+31,27,2,'#dfc084');rect(2179,y+8,3,16,ink);rect(2223,y+8,3,16,ink)
   }
   for(const x of [675,2230,2990])if(visible(x,2326,205)){
     const boarding=oldMap()?.ferry(s.time).ramp||0;
     const slew=x===2990?1.4-.5*boarding:.26*Math.sin(m*.37+x)-.85;
     local(x,2326,slew,()=>{
       rect(-21,-24,43,54,'#302e2c');rect(-18,-21,36,48,'#696a60');
       for(const k of [-1,1])rect(k*8-2,-47,4,198,'#ce8947');
       for(let j=-42;j<140;j+=14)line(-8,j,8,j+14,'#82532b',3);
       rect(-14,-49,28,27,'#384246');rect(-20,-6,40,31,'#bf6e2e');rect(-16,-2,32,13,'#324047');
       rect(-11,141,22,12,'#e4a246');dot(0,149,3.7,amber);
       if(x===2990&&boarding>.01){rect(-13,150,26,25,'#9f6841');rect(-3,150,6,25,ivory)}
     })
   }
   const e=city.event;
   if(e&&!e.paused&&!e.covered&&visible(e.x,e.y,205))local(e.x,e.y,0,()=>{
     if(e.kind==='breakdown'){
       rect(-19,-36,40,76,'#192326');rect(-16,-33,34,69,'#6b7e87');rect(-14,-17,30,42,ink);
       rect(-13,-7,28,23,'#617584');rect(-18,-42,38,17,'#424c52');
       for(const k of [-1,1])dot(k*13,32,4,amber);
       for(let j=0;j<3;j++){const u=(m*.65+j/3)%1;dot(-5+10*Math.sin(7*u),-45-u*27,5+6*u,'#c8c7b888')}
     }else{
       for(let i=-1;i<=1;i++){
         const x=i*39;rect(x-19,-16,37,33,'#392817');rect(x-17,-14,34,29,'#b9844f');
         if(e.kind==='market'){
           for(let k=0;k<12;k++)dot(x-12+k%4*8,-8+Math.floor(k/4)*8,4,i===0?'#df9c41':i>0?'#829647':'#b44331')
         }else{
           line(x-16,-12,x+15,12,'#745137',3);line(x-16,12,x+15,-12,'#745137',3);rect(x+2,-8,11,6,'#e5d6ac')
         }
       }
     }
     const y=e.kind==='breakdown'?-84:-30;
     rect(-82,y-10,164,20,'#141b1bef');label(0,y,e.name,12,'#f3ca7c')
   })
 }else if(layer==='above'){
   for(const c of s.cars)if(c.service&&c.active&&visible(c.x,c.y,70))local(c.x,c.y,c.angle,()=>{
     if(c.service==='waste'){
       rect(-32,-14,39,28,'#37483f');for(let j=0;j<6;j++)rect(-30+j*6,-13,4,26,'#9aa189');
       for(const y of [-13,13])dot(-30,y,3,amber);
       if(c.traffic&&c.serviceWait>0){const x=-35-Math.sin(PI*c.serviceWait/4.6)*12;rect(x-6,-10,10,20,'#a0a580')}
     }else{
       rect(-30,-12,34,24,'#9f642e');rect(-29,-11,32,22,'#d29a50');
       rect(-16,-11,5,22,'#f3deaa');rect(-28,-2,30,4,'#f3deaa')
     }
   });
   const contact=city.contact;
   if(contact&&contact.start!==null&&t-contact.start<4&&visible(contact.x,contact.y,130)&&dist(contact,s.player)>58){
     const group=campaign().factions[contact.group];
     const width=contact.text.length*7.7+22;
     const side=s.goal&&s.goal.x>contact.x?-1:1;
     // Offset the bubble away from the objective's own caption.
     local(contact.x+side*width*.29,contact.y-53,0,()=>{
       rect(-width/2,-12,width,24,ink);rect(-width/2,10,width,3,group[2]);
       rect(-side*width*.29-3,12,7,4,group[2]);
       label(0,-1,contact.text,12,'#ffefd4')
     })
   }
   for(const v of s.pedestrians)if(v.role&&!v.down&&!v.scared&&visible(v.x,v.y,80)&&dist(v,s.player)>69){
     const n=Math.floor(t/4);
     if(v.role==='crew'){
       const group=campaign().factions[v.group];
       rect(v.x-8,v.y-30,16,15,ink);label(v.x,v.y-22,group[1],13,group[2])
     }
     if(v.role==='kiosk'&&v.id===n%2&&t%4<2.65){
       const words=['Grüezi!','Hoi zäme!','Zwei Weggli!','Und de Kafi?'];
       const text=words[n%4],w=text.length*7+12;
       rect(v.x-w/2,v.y-32,w,17,'#e8dec7');rect(v.x-2,v.y-16,5,4,'#e8dec7');
       label(v.x,v.y-23,text,11,ink)
     }
     if(v.role==='taxi'){
       if(v.boarding){
         const cab=s.cars.find(c=>c.id==='park-6'&&c.active&&!c.owned);
         if(cab)local(cab.x+16,cab.y+9,Math.sin(PI*((t%9)-(t%9>6?6.85:1.9))/1.25)*1.1,()=>{
           rect(-3,-26,7,26,ink);rect(-2,-25,4,25,'#d9ac58')
         })
       }
       if(v.x>2110&&v.x<2142&&t%9<2.4){rect(v.x-15,v.y-29,30,14,'#e2b250');label(v.x,v.y-22,'TAXI',10,ink)}
     }
     if(v.role==='stall'&&city.event?.kind==='market'&&!city.event.paused&&!city.event.covered&&city.event.left>12&&city.event.left<16){
       const text=v.id%2?'I bi zerscht gsi!':'Sicher nöd!';
       rect(v.x-55,v.y-31,110,16,'#ebc6a3');label(v.x,v.y-23,text,10,ink)
     }
   }
 }
 g.restore()
}
const City={meetingPoints,init,tick,drive,walk,draw,signal};
if(typeof module!=='undefined'&&module.exports)module.exports=City;
else (root.MC=root.MC||{}).City=City
})(typeof window!=='undefined'?window:globalThis);
