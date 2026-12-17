/* MC_STREET_EVENTS · Actors are temporary. Only the district cooldowns survive a save. */
(function(root){
'use strict';
root.installEncounters=function(MC){
 const {distance,clamp,Night:N}=MC,pi=Math.PI;
 const pt=(x,y)=>({x,y});
 const sites=[
   ['taxi','Bahnhof',2520,797,'Taxi schert aus · Fahrgast winkt'],
   ['ferry','Hafen',2800,2100,'Fähre legt an · drei Fahrzeuge fahren ab'],
   ['tow','Werkhof',1850,1870,'Panne · Abschleppdienst unterwegs'],
   ['shunt','Güterbahnhof',8070,360,'Rangierfahrt · Hupen zum Anhalten'],
   ['fans','Messepark',3150,-660,'Abpfiff · Bus und Taxi halten rechts'],
   ['rain','Seebad Ost',4820,1880,'Wolkenbruch · gleich wird es glatt'],
   ['market','Markt',820,1085,'Eine Kiste miaut'],
   ['tram','Altstadt',795,560,'Gleis zugeparkt · Hupe hilft'],
   ['depot','Güterbahnhof',8190,360,'Streit am Laderampenplatz · Abstand halten'],
   ['chase','Hafen',2490,1880,'Zwei Wagen rasen am Kai entlang']
 ].map(([id,area,x,y,line],i)=>({id,area,x,y,line,combat:i>7}));
 function init(s){
   s.street=null;s.shower=false;
   s.streetClock??={next:s.time+17,until:{},last:null,turn:0};
   s.streetClock.next=Math.max(s.time+12,s.streetClock.next);s.quietUntil=s.time+82
 }
 function snapshot(data){
   return {...data,cars:data.cars.filter(c=>c.directed!=='street'),criminals:data.criminals.filter(v=>!v.encounter)}
 }
 function clear(g){
   const s=g.s;if(!s.street)return;
   s.cars=s.cars.filter(v=>v.directed!=='street');s.criminals=s.criminals.filter(v=>!v.encounter);
   s.shots=s.shots.filter(q=>!['red','blue'].includes(q.team));
   s.street=null;s.shower=false
 }
 function available(s){
   return !s.call&&s.pin?.grand==null&&s.pin?.lap==null&&!s.night.active&&!s.contract&&!s.outing&&!s.tour&&!s.job&&!s.work&&!s.travelGoal&&!s.passenger&&!s.bag&&!s.scene&&!s.vault&&!s.serviceStop&&(s.freePlay||['pickup','cab','meet'].includes(s.mission.phase)&&!s.wanted&&!s.criminals.length)
 }
 function suitable(g,v){
   const s=g.s;
   if(s.freePlay)return true;
   const goal=g.target();
   return !v.combat&&(!goal||distance(v,goal)>405)&&!s.pin?.night
 }
 function schedule(g){
   const s=g.s,k=s.streetClock;
   if(s.time<k.next)return;
   k.next=s.time+5;
   if(!available(s))return;
   const choices=sites.filter(v=>{
     if(!suitable(g,v)||!!s.oldTown!==(v.id==='tram')||v.id===k.last||k.until[v.id]>s.time||distance(v,s.player)>1250)return false;
     if(v.combat&&(s.time<s.quietUntil||s.wanted||s.time<(k.peace||0)||k.turn%4!==3||s.criminals.length))return false;
     if(v.id==='rain'&&s.weather===6)return false;
     if(v.combat&&Object.keys(MC.jobs).some(id=>distance(v,MC.loc(MC.jobs[id][1]))<165))return false;
     return true
   });
   const score=v=>distance(v,s.player)-(MC.Transit.event(s,v.area)?400:0)-(v.combat?640:0)-
     (v.id==='rain'&&[1,4].includes(s.weather)?250:0);
   const v=choices.sort((a,b)=>score(a)-score(b))[0];
   if(v)begin(g,v)
 }
 function begin(g,v){
   const s=g.s,k=s.streetClock;
   if(s.street||!available(s)||!suitable(g,v)||v.combat&&(s.time<s.quietUntil||s.wanted))return false;
   // Announce before introducing traffic. Never stage a vehicle in the driver's stopping distance.
   const moving=g.currentCar();
   if(moving?.speed>65&&distance(moving,v)<460&&Math.cos(moving.angle)*(v.x-moving.x)+Math.sin(moving.angle)*(v.y-moving.y)>0)return false;
   k.turn++;k.last=v.id;k.until[v.id]=s.time+96;k.next=s.time+36+(k.turn*13)%22;
   if(v.combat)k.peace=s.time+235;
   s.street={...v,at:s.time,actors:[],warn:2.4,age:0};
   if(distance(v,s.player)<805)N.radio(g,v.line);
   return true
 }
 function stage(g,q){
   const s=g.s;
   const add=(type,x,y,angle,color,extras={})=>{
     const id='street-'+q.actors.length;
     const v=N.spawn(g,id,type,pt(x,y),angle,color,{directed:'street',locked:true,occupied:true,town:!!s.oldTown,...extras});
     if(!v||distance(v,pt(x,y))>96||distance(v,s.player)<(g.currentCar()?.speed>60?255:53))return false;
     q.actors.push(v);return true
   };
   switch(q.id){
     case 'taxi':return add(3,2440,805,0,'#e0ae41')&&add(1,2290,800,0,'#47878e');
     case 'ferry':return add(0,2754,2240,-pi/2,'#be6547')&&add(2,2840,2260,-pi/2,'#578897')&&add(23,2700,2270,-pi/2,'#d4aa50');
     case 'tow':return add(1,1770,1875,0,'#967458',{occupied:false})&&add(22,2130,1875,pi,'#d99b3f');
     case 'shunt':return add(23,8210,360,0,'#cd8f43');
     case 'fans':return add(7,3240,-610,0,'#c77337')&&add(3,3025,-610,0,'#e4af47');
     case 'rain':return add(12,4620,1880,0,'#56b1a6')&&add(24,4720,1900,0,'#bb6a3c');
     case 'market':return add(5,715,1120,0,'#d5b374');
     case 'tram':return add(5,795,560,-pi/2,'#cab483');
     // MC_COMBAT_ENCOUNTERS · No dispatch record for Martin. Each side has a finite roster.
     case 'depot':
       if(!add(5,8190,383,0,'#b08755',{occupied:false}))return false;
       for(let i=0;i<4;i++)s.criminals.push({...g.safePlace(pt(8050+(i%2)*273,310+Math.floor(i/2)*80),13),id:70+i,angle:i%2*pi,team:i%2?'red':'blue',
         step:0,hp:4,cool:1+i*.8,encounter:true,enemy:true,color:i%2?'#b74948':'#4c96bf'});
       return true;
     case 'chase':return add(4,2470,1850,pi,'#c35846',{team:'red'})&&add(1,2680,1860,pi,'#476499',{team:'blue'})
   }
 }
 function horn(g){
   const s=g.s,q=s.street;
   if(!q||distance(q,s.player)>360)return;
   if(q.id==='tram'){q.signal=true;g.msg('Der Fahrer hat dich gehört')}
   if(q.id==='shunt'){q.wait=s.time+3;g.msg('Einweiser gibt Halt')}
 }
 function label(g){
   const s=g.s,q=s.street,c=g.currentCar();
   if(!s.freePlay||!q?.staged||!c||!available(s)||distance(c,q)>200||c.speed>55)return '';
   if(q.id==='taxi'&&q.age<11&&MC.Extra.services.taxi.types.includes(c.type))return 'Winkenden Gast mitnehmen';
   if(q.id==='tow'&&q.age<8&&c.type===22)return 'Pannendienst übernehmen';
   return ''
 }
 function act(g){
   if(!label(g))return false;
   const s=g.s,q=s.street,taxi=q.id==='taxi';
   clear(g);MC.Extra.takeJob(g);
   if(taxi){
     Object.assign(s.contract,{part:1,announced:'club',redirect:s.time+3.4,route:['station','dock']});
     s.passenger='gast';g.say('martin','Zum Club? Gut. Hinten links liegt noch Ted.')
   }
   else{s.contract.route=['yard','garage'];s.contract.pickup=pt(q.x,q.y);g.msg('Kollege abgelöst · Pannenwagen sichern')}
   return true
 }
 function combat(g,q,dt){
   const s=g.s,age=q.age,foot=q.id==='depot',units=foot?s.criminals.filter(v=>v.encounter):q.actors.slice(0,2);
   for(const [i,v] of units.entries()){
     const other=units.filter(o=>o.team!==v.team&&o.active!==false&&!(o.hp<=0)).sort((a,b)=>distance(a,v)-distance(b,v))[0];
     if(!v.active&&!foot||!other)continue;
     if(!foot)N.move(g,v,pt(1560,1845+i*35),dt,125+i*5);
     if(age>11||!g.segmentClear(v,other,4)||distance(v,other)>410){v.wind=null;continue}
     if(foot){
       v.angle=Math.atan2(other.y-v.y,other.x-v.x);v.step+=dt*4;
       g.moveBody(v,0,dt*15*Math.sin(age*.95+v.id),12)
     }
     if(!(v.fireAt>s.time)){v.wind=s.time+.56;v.fireAt=s.time+2.8+i*.37;g.emit('cock')}
     if(v.wind&&s.time>=v.wind){
       MC.Combat.launch(g,v,other,v.team,v.id,foot?null:v.id);v.wind=null
     }
   }
   const target=units.find(v=>v.active!==false&&v.hp!==0);
   if(age>5&&target&&!q.called){
     q.called=true;
     const patrol=N.spawn(g,'street-police',1,pt(q.x+455,q.y),pi,'#658fac',{locked:true,occupied:true,directed:'street',livery:'patrol'});
     if(patrol){q.patrol=patrol;g.emit('dispatch')}
   }
   if(q.patrol&&target){
     const cop=q.patrol;
     N.move(g,cop,target,dt,177,100);
     if(distance(cop,target)<140||age>11){
       for(const v of units){v.wind=null;v.surrender=true}
       q.resolved=true
     }
   }
 }
 function run(g,q,dt){
   const s=g.s,t=q.age,[a,b,c]=q.actors;
   if(q.combat){if(!q.resolved)combat(g,q,dt);return}
   switch(q.id){
     case 'taxi':
       a.blink=1;if(t>2)N.move(g,a,pt(2780,821),dt,99);
       if(t<4){b.speed=0;b.handbrake=true}else N.move(g,b,pt(2610,798),dt,73);break;
     case 'ferry':
       for(const [i,v] of [a,b,c].entries())if(t>i*3.1)N.move(g,v,pt(2770+i*34,1510),dt,119-i*7);
       break;
     case 'tow':
       if(t<8)N.move(g,b,pt(a.x+96,a.y),dt,84);
       else{N.move(g,b,pt(2400,1880),dt,132);N.tow(g,a,b,dt)}
       break;
     case 'shunt':{
       const hold=q.wait>s.time||s.pedestrians.some(v=>!v.inside&&!v.down&&Math.abs(v.y-a.y)<46&&v.x<a.x&&a.x-v.x<160);
       q.hold=hold;a.speed=hold||t<2||a.x<7930?0:36;
       g.moveBody(a,-a.speed*dt,0,29);break
     }
     case 'fans':
       if(t>9)N.move(g,b,pt(3480,-625),dt,110);
       if(t>13)N.move(g,a,pt(3570,-625),dt,92);break;
     case 'rain':
       s.shower=t>1&&t<18&&distance(s.player,q)<925;
       N.move(g,a,pt(4860,1810),dt,74);N.move(g,b,pt(4960,1808),dt,95);break;
     case 'market':
       if(t<4||t>14)N.move(g,a,pt(t<4?976:1210,1120),dt,90);
       a.occupied=t<4||t>14;
       if(t>9&&!q.meow){q.meow=true;g.emit('voice',{who:'ted'});if(!s.talk)g.say('martin','Die leere Kiste schnurrt. Das ist neu.')}
       break;
     case 'tram':{
       const tram=s.oldTransit.tram;
       if(tram.blocked>.1||q.signal||t>12)q.go??=t+(q.signal?.1:2);
       if(q.signal)q.go=Math.min(q.go,t+.1);
       if(t>q.go){a.occupied=true;N.move(g,a,pt(800,300),dt,108)}
       else a.occupied=false;
       break
     }
   }
   for(const v of s.cars)if(v.traffic&&v.active&&distance(v,q)<145&&t<7)v.brakeAt=Math.max(v.brakeAt||0,.15)
 }
 function tick(g,dt){
   const s=g.s,q=s.street;
   if(!q){schedule(g);return}
   if(!available(s)||!suitable(g,q)||q.combat&&s.wanted){clear(g);return}
   q.age=s.time-q.at-q.warn;
   if(q.age>21||q.resolved&&q.age>14||q.combat&&distance(s.player,q)>1450){clear(g);return}
   if(q.age<0||distance(s.player,q)>1540)return;
   if(!q.staged){
     if(!stage(g,q)){clear(g);return}
     q.staged=true
   }
   run(g,q,dt)
 }
 function draw(ctx,view,g){
   const s=g.s,q=s.street;if(!q||!view.visible(q.x,q.y,740))return;
   const [a,b]=q.actors,t=q.age;ctx.save();
   const person=(x,y,color='#e7bb55',angle=pi/2)=>view.person({x,y,color,angle,step:view.still?0:t*6});
   const badge=(x,y,text)=>N.badge(ctx,pt(x,y),text);
   if(!q.staged||t<3)badge(q.x,q.y-80,q.line);
   if(q.staged){
     if(q.id==='taxi'&&t<11){
       person(2565,842);
       ctx.strokeStyle='#f8cd79';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(2571,838);ctx.lineTo(2584+6*Math.sin(t*6),826);ctx.stroke();badge(2565,808,'TAXI!');
       if(t<3&&t%1<.5){ctx.fillStyle='#ffba2b';ctx.fillRect(a.x+18,a.y+15,14,6)}
     }
     if(q.id==='shunt'){person(7910,418);badge(7910,380,q.hold?'HALT':'← LANGSAM')}
     if(q.id==='tow'&&t<9)badge(a.x,a.y-46,'⚠  PANNE');
     if(q.id==='fans')for(let j=0;j<12;j++){
       const f=clamp((t-j*.28)/5,0,1),v=j%2?a:b;if(f===1)continue;
       person(3100+(v.x-3100)*f+j*4,-558-f*33,j%2?'#c85c40':'#62aaa1')
     }
     if(q.id==='rain'&&t<16)badge(4830,1790,'⚠ NASS');
     if(q.id==='market'&&t>2&&t<14){
       const jump=clamp((t-3)/1.3,0,1);
       N.box(ctx,pt(838,1110));if(t<10)N.box(ctx,pt(897,1102));
       if(t>4)person(967-64*Math.sin((t-4)*pi/10),1080);
       const x=780+58*jump,y=1087+16*jump-31*Math.sin(pi*jump);
       ctx.fillStyle='#3e3935';ctx.beginPath();ctx.arc(x,y,9,0,pi*2);ctx.fill();
       for(const j of [-1,1]){ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+9*j,y-14);ctx.lineTo(x+8*j,y);ctx.fill();ctx.fillStyle='#ffe981';ctx.fillRect(x+j*4-1,y-2,2,3);ctx.fillStyle='#3e3935'}
     }
     if(q.id==='tram'&&!a.occupied)person(706+84*clamp(t/6,0,1),483+46*clamp(t/6,0,1));
     if(q.patrol)badge(q.patrol.x,q.patrol.y-42,'POLIZEI');
     if(q.combat&&q.resolved)badge(q.x,q.y-60,'Einsatz beendet')
   }
   ctx.restore()
 }
 return {sites,available,schedule,init,clear,snapshot,tick,begin,horn,label,act,draw}
}
})(typeof window==='undefined'?module.exports:window);
