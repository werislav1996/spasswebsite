/* Persistent city changes, local witnesses and Ted. No extra crowds or dispatch slots. */
(function(root){
'use strict';
root.installCityLife=function(MC){
 const {distance,models}=MC;
 const groups=['Martins Burger AG','Dianas Netzwerk','Laras Ermittlungen','Teds Pfotenbund','Krokett & Co.'];
 const crews=[
   ['market','Markt','Mara vom Grill','#f39b3d','M','trip-0-0',4,'Halber Preis für Essen','Krokett hat unsere Sauce abgeworben.'],
   ['club','Clubmeile','Diana','#f06f8a','D','traffic-10',2,'150 CHF extra im Taxidienst','Lara will wieder meine Gästeliste.'],
   ['garage','Werkhof','Lara','#5acdc7','L','traffic-17',1,'Sportpaket für 360 CHF','Dianas Alibi hat vier Reifen.'],
   ['cats','Fischhalle','Ted','#a794ed','P','traffic-4',4,'Nassfutter aufs Haus','Krokett knuspert viel zu laut.'],
   ['depot','Industriepark','Kuno Krokett','#b8d65c','K','trip-13-0',3,'Schutzweste für 45 CHF','Der Pfotenbund blockiert unsere Rampe.']
 ].map(([hq,area,contact,color,mark,car,rival,perk,line],id)=>({id,hq,area,contact,color,mark,car,rival,perk,line}));
 const members=[['Mara','Samir'],['Nina','Remo'],['Lea','Miro'],['Fischli','Minka'],['Kuno','Luzia']];
 function reaction(s,i){
   const a=s.assets.cityLife,k=s.assets.career;
   if(k.decisions[18]!=null&&[0,4].includes(i))return (k.decisions[18]?0:4)===i?'Der Zuschlag hat uns gerettet.':'Wir erinnern uns an deine andere Offerte.';
   if(a.invoice&&[1,2].includes(i))return a.invoice===(i===1?'diana':'lara')?'Danke für die Rechnung. Wir sind quitt.':'Der Beleg wäre bei mir sicherer gewesen.';
   if(s.branch&&[1,2].includes(i))return s.branch===(i===1?'pier':'garage')?'Die Kasse kam sicher an.':'Ich weiss, wem du die Kasse gegeben hast.';
   if(i===3&&k.fed)return 'Noch so ein Menü und du bist Vizedirektor.';
   return a.rep[i]<0?'Zeig erst, dass wir dir wieder trauen können.':a.rep[i]>=3?'Auf dich ist Verlass. Dein Vorteil gilt ab sofort.':crews[i].line
 }
 function reward(s,i,id){
   const a=s.assets.cityLife;
   favour(s,i,id===18?2:1);
   if(i>=3||id===18||a.rep[i]>=3&&a.rep[i]%3===0)favour(s,crews[i].rival,-1)
 }
 function news(s,text){s.cityNews={text,until:s.time+65}}
 const places=[
   ['Downtown',1200,920],['Bankenviertel',1600,490],['Rosenhang',1200,-1410],
   ['Hafen',2800,1880],['Flughafen',4930,-2890],['Zürichsee-Promenade',4370,2190],
   ['Clubmeile',1400,1880],['Nassfutter-Industriepark',7660,360],['Parkhaus West',938,1506],
   ['Laras Garage',2000,1285],['Martins Burger',794,1028],['Nudelbar',1850,805]
 ].map(([label,x,y])=>({label,x,y}));
 const hideouts=[
   [835,1458,220,96,'Parkhaus West'],[2140,1308,460,96,'Laras Garage'],
   [795,753,252,62,'Markthof'],[1360,1486,284,65,'Depothof'],[2200,1420,252,75,'Werkhof']
 ];
 const inside=(p,r)=>p.x>r[0]&&p.x<r[0]+r[2]&&p.y>r[1]&&p.y<r[1]+r[3];
 function shelter(s,p){return !s.oldTown&&hideouts.find(a=>inside(p,a))}
 function area(s){
   const p=s.player;
   if(s.oldTown)return p.y>890?'Altstadt · Seeufer':'Altstadt';
   if(p.y< -2400&&p.x>=3250&&p.x<6800)return 'Flughafen';
   if(p.x>=6400&&p.y>=-590&&p.y<1050)return p.x<8000?'Nassfutter-Industriepark':'Güterbahnhof';
   if(p.y>=1820&&p.x<1950)return 'Clubmeile';
   if(p.y>2000&&p.x>3150&&p.x<6400)return 'Zürichsee-Promenade';
   if(p.y>=0&&p.y<1040&&p.x>1300&&p.x<2020)return 'Bankenviertel';
   if(p.y>=0&&p.y<1220&&p.x<1300)return 'Downtown';
   return MC.district(p)
 }
 function valid(s){
   const a=s.assets?.cityLife;
   if(a==null)return true;
   return [1,2].includes(a.version)&&Array.isArray(a.rep)&&a.rep.length===groups.length&&a.rep.every(n=>Number.isInteger(n)&&n>=-5&&n<=20)&&
     Array.isArray(a.runs)&&a.runs.length===(a.version===1?10:MC.Calls.jobs.length)&&a.runs.every(n=>Number.isSafeInteger(n)&&n>=0)&&
     [null,'lara','diana'].includes(a.invoice)&&Number.isFinite(a.dividend)&&typeof a.ted==='boolean'
 }
 function favour(s,i,n=1){const a=s.assets.cityLife;a.rep[i]=MC.clamp(a.rep[i]+n,-5,20)}
 function init(g){
   const s=g.s,legacy=!s.assets.cityLife,m=s.oldTown?s.offmap:s;
   s.assets.cityLife??={version:1,rep:[0,0,0,0,0],runs:Array(10).fill(0),invoice:null,ted:true,dividend:s.time};
   const life=s.assets.cityLife;
   while(life.runs.length<MC.Calls.jobs.length)life.runs.push(0);
   life.version=2;MC.Career.init(s);
   for(const team of crews){
     const car=s.cars.find(v=>v.id===team.car);
     if(car?.traffic)Object.assign(car,{company:team.id,color:team.color})
   }
   for(const v of m.pedestrians)if(!v.role&&v.id>=23&&v.id<=59&&!v.driver&&!v.routine){
     const pair=v.id-23,team=crews[pair>>1],route=routes[Math.floor((pair-10)/3)];
     const hq=team&&MC.loc(team.hq);
     const [x,y]=team?[hq.x,hq.y]:route?route.path[0]:[4440+(v.id-57)*18,1610];
     const home={x:x+(team?(pair%2?29:-29):0),y:y+(team?0:(pair%3)*8)};
     Object.assign(v,home,{homeX:home.x,homeY:home.y,routine:true,leg:0,dir:1});
     if(team)Object.assign(v,{company:team.id,color:team.color});
     else if(route)v.itinerary=routes.indexOf(route);
     else v.busStop=true
   }
   for(const b of m.buildings){
     if(b.name==='WESTTURM')Object.assign(b,{name:'PARKHAUS WEST',style:'garage',pass:1506,height:49,color:'#406571'});
     if(b.name==='LARAS GARAGE')b.pass=1356;
     if(b.name==='ALPENHOF')Object.assign(b,{name:'PFOTENBANK',style:'tower',height:94,color:'#405a63'});
     if(b.name==='VINYL & VIBES')Object.assign(b,{name:'BÖRSE 24',style:'glass',height:69});
     if(b.name==='HAFENLAGER')Object.assign(b,{name:'SILO 09',style:'cargo'});
     if(b.name==='STADTDEPOT'&&!b.nightPass)b.secret=1342;
     if(b.name==='VISTA COURT')b.secret=1640;
     if(b.x>6430&&b.x<7950&&b.y> -510&&b.y<980&&b.region&&!b.name){
       b.style=b.x%2?'saw':'cargo';b.color=b.y%2?'#ad5538':'#4f7873';
       b.name=({7563:'DOSENWERK',7143:'NASSFUTTER AG',7526:'FILET 7',7034:'PORTION 24',7550:'KATZENKAI',6835:'SAUCEN AG',6968:'DAMPFKESSEL',6476:'RECYCLING',6918:'LAGER 8',6461:'FISCHÖL'})[b.x]||''
     }
   }
   for(const c of s.cars)if(c.traffic&&['traffic-8','traffic-15'].includes(c.id)){
     Object.assign(c,{beat:true,locked:true,livery:'patrol',color:'#ecede3'})
   }
   s.companion=null;
   if(s.episode&&s.episode.at==null)MC.Campaign.prepare(g);
   // Early 4.4 checkpoints recorded the loan as a theft on the exact boarding frame.
   if(legacy&&s.mission.phase==='pickup'&&s.stats.cars===1&&s.player.inCar==='park-0'&&s.wanted===1&&
      s.trace?.at===s.time&&!s.trace.confirmed&&!s.completed.length&&s.trace.vehicle===null&&!s.night.active)g.setWanted(0);
   if(!s.stats.cars&&!s.oldTown&&s.mission.phase==='car')s.mission.objective=MC.book.car[1]
 }
 function permitted(s,c){
   return MC.Errands.allowed(s,c)||c.owned||c.type===34||c.id==='park-0'||s.work?.car===c.id||s.call?.loan===c.id||
     !c.occupied&&(s.mission.phase==='cab'&&[3,17].includes(c.type)||s.mission.phase==='episode'&&MC.Extra.needs[MC.Extra.currentStep(s)[2]]?.includes(c.type))
 }
 function patrols(s){return s.cars.filter(c=>c.beat&&c.active)}
 function react(g,where,kind){
   const s=g.s;
   for(const v of s.pedestrians){
     if(v.inside||v.down||v.driver||distance(v,where)>222||!g.segmentClear(v,where,4))continue;
     if(v.id%3===0||distance(v,where)<58){v.scared=2.1;v.recoil=Math.atan2(v.y-where.y,v.x-where.x);continue}
     delete v.startle;v.watchUntil=s.time+3.6;v.comment=v.id%2?'● REC':({theft:'Das ist meiner!',crash:'144 ist unterwegs!',shot:'Runter!',bump:'Das wird teuer!'})[kind]
   }
 }
 function report(g,kind,where,driver=false){
   const s=g.s,range=kind==='shot'?310:185;
   const visible=(v,d)=>!v.inside&&!v.down&&!(v.out>s.time)&&distance(v,where)<d&&g.segmentClear(v,where,4);
   const police=s.walkCops.some(v=>visible(v,range+90))||s.cars.some(v=>v.active&&(v.beat||v.type===8)&&visible(v,range+96));
   const seen=driver||s.pedestrians.some(v=>visible(v,range));
   react(g,where,kind);
   if(!police&&!seen)return '';
   const why=police?'Streife vor Ort':driver?'Fahrer meldet Diebstahl':'Zeuge ruft die Polizei';
   if(!s.wanted||s.rest<=0){g.crime(kind==='crash'?2:1);g.msg(why)}
   return why
 }
 function accident(g,c,other,amount=0){
   const s=g.s;
   s.assets.career.collisions++;
   if(amount>=6&&!(s.newsLock>s.time)){
     s.newsLock=s.time+24;news(s,area(s)+' · Martin testet die Knautschzone. Die Geschäftsleitung geht zu Fuss.');
     for(const v of MC.Transit.nearby(s,c))if(v.traffic&&v.active&&distance(v,c)<150)v.brakeAt=1.1
   }
   if(other?.beat)report(g,'crash',c);
   else if(!(s.reactionUntil>s.time)){s.reactionUntil=s.time+2;react(g,c,'bump')}
   if(s.companion&&!s.companion.out)startle(g,'Die Knautschzone sitzt auf meinem Platz!')
 }
 function startle(g,text){
   const s=g.s,t=s.companion;
   if(t.alert>s.time)return;
   t.alert=s.time+3;t.rest=0;g.emit('meow');
   if(!s.talk)g.say('ted',text)
 }
 function riding(s,c){
   return c&&s.assets.cityLife.ted&&!s.passenger&&!s.call?.guest&&!s.night.active&&!s.wanted&&!models[c.type].bike&&
     models[c.type].seats!==1&&(['free','car','pickup','cab','meet'].includes(s.mission.phase)||s.episode?.index===7||s.episode?.index===8&&!s.episode.part)
 }
 // Short, surveyed pavement routes. The same resident resumes a leg after a scare.
 const routes=[
   ['Einkaufen',360,1260,[[510,533],[510,659],[510,787],[731,787],[978,787],[1091,787],[1091,1000],[825,1001]]],
   ['Büroschicht',410,1080,[[1100,693],[1100,489],[1100,274],[1340,275],[1580,272]]],
   ['Mittagspause',665,845,[[1870,476],[1880,750],[1810,780],[1735,789]]],
   ['Schulschluss',890,1020,[[2701,580],[2693,794],[2470,792],[2152,792],[2080,706]]],
   ['Clubnacht',1180,208,[[1881,1724],[1895,1784],[1895,1995],[1714,2013],[1590,2014]]],
   ['Morgenlieferung',300,640,[[488,1697],[487,1493],[488,1222],[494,1022],[678,1020]]],
   ['Feierabend',980,1210,[[2133,1473],[2656,1465],[2707,1770],[2710,1982],[2580,2010]]],
   ['Schaufenster',540,1160,[[2903,986],[2906,745],[2902,499],[2840,470]]]
 ].map(([label,from,to,path])=>({label,from,to,path}));
 const between=(h,a,b)=>a<b?h>=a&&h<b:h>=a||h<b;
 const hours={office:[7,19],club:[18,4],noodle:[6,23],factory:[5,22],depot:[6,20],ally:[5,23]};
 function open(s,id){
   const h=hours[id],p=MC.Career.at(id);
   return !h||between(MC.Transit.clock(s)/60,...h)||p&&s.assets.homes.includes(p.id)
 }
 function walk(g,v,dt){
   const s=g.s;
   if(v.company!=null){
     const p=MC.loc(crews[v.company].hq);
     v.activity=members[v.company][(v.id-23)%2];
     const x=v.homeX+Math.sin((s.time+v.id)*.41)*11,y=v.homeY+Math.cos(v.id+s.time*.38)*13;
     move(g,v,{x,y},dt,37);if(distance(v,p)<48)v.angle=Math.atan2(s.player.y-v.y,s.player.x-v.x);
     return
   }
   if(v.busStop){
     const bus=s.cars.find(c=>c.line===10&&c.type===7&&c.active&&c.traffic);
     if(v.onBus){
       if(bus&&s.time<v.onBus&&!(s.time>v.boarded+6&&bus.pull==='wait')){v.x=bus.x;v.y=bus.y;return}
       Object.assign(v,{inside:false,onBus:0,nextBus:s.time+9},g.safePlace({x:bus?.x-42||v.homeX,y:bus?.y||v.homeY},11))
     }
     const wait=bus?.pull==='wait'&&!(v.nextBus>s.time);
     const q=wait?bus:{x:v.homeX,y:v.homeY+(s.time%12<6?17:0)};
     v.activity=wait?'Einsteigen':'Bus · Seebad';
     if(move(g,v,q,dt,59)&&wait){v.inside=true;v.boarded=s.time;v.onBus=s.time+115}
     return
   }
   const route=routes[v.itinerary];if(!route)return;
   const h=MC.Transit.clock(s),active=between(h,route.from,route.to)&&!(v.itinerary===3&&MC.Transit.weekday(s)>=5);
   if(v.pause>s.time){v.step=0;return}
   if(v.inside){v.inside=false;v.dir=-1}
   if(!active&&v.leg)v.dir=-1;
   if(!active&&v.leg===0&&distance(v,{x:v.homeX,y:v.homeY})<5){v.step=0;v.activity='';return}
   const [x,y]=route.path[v.leg],dest={x,y:y+((v.id-33)%3)*8};
   v.activity=v.dir===1?route.label:'Heimweg';
   if(!move(g,v,dest,dt,active?52:29))return;
   if(v.leg===route.path.length-1){
     v.inside=true;v.pause=s.time+8+v.id%6;v.dir=-1
   }else if(!v.leg){
     v.dir=1;v.pause=s.time+(active?2+v.id%4:13+v.id%12);v.activity='Bis später!'
   }else if(v.leg===2&&v.id%3===0){
     v.pause=s.time+2.3;v.activity='Kommst du mit?'
   }
   if(active||v.leg)v.leg+=v.dir
 }
 function move(g,v,p,dt,speed){
   const d=distance(v,p);if(d<3){v.step=0;return true}
   const a=Math.atan2(p.y-v.y,p.x-v.x),len=Math.min(speed*dt,d);
   v.angle=a;v.step+=len*.13;
   if(g.moveBody(v,Math.cos(a)*len,Math.sin(a)*len,10)){
     v.delay=(v.delay||0)+dt;
     if(v.delay>.6)g.moveBody(v,Math.sin(a)*len,-Math.cos(a)*len,10);
     if(v.delay>3){v.delay=0;if(v.itinerary!=null)v.dir=v.leg?-1:1;return true}
   }else v.delay=0;
   return false
 }
 // Breadcrumbs follow the actual turn round a building. Each cat owns its trail.
 function follow(g,t,p,dt,speed,gap){
   const trail=t.trail??=[];
   if(!trail.length||distance(trail.at(-1),p)>10)trail.push({x:p.x,y:p.y});
   if(trail.length>280)trail.shift();
   if(distance(t,p)<=gap){t.step=0;trail.length=0;return}
   while(trail.length>1&&distance(t,trail[0])<9)trail.shift();
   const q=trail[0],a=Math.atan2(q.y-t.y,q.x-t.x),stride=Math.min(distance(t,q),dt*speed);
   t.angle=a;t.step+=stride*.19;
   const hit=g.moveBody(t,Math.cos(a)*stride,Math.sin(a)*stride,6);
   t.stuck=hit?(t.stuck||0)+dt:0;
   if(t.stuck>.6){t.stuck=0;trail.shift();const bend=MC.Outings.returnPath(g,t,p);if(bend)trail.splice(0,trail.length,bend)}
   if(distance(t,p)>620&&!g.segmentClear(t,p,5)){Object.assign(t,g.safePlace(p,7));trail.length=0}
 }
 const favourites=['market','pier','cats'];
 function stroll(g,t,dt){
   const s=g.s,p=s.player,k=s.assets.career;
   if(t.step==null)Object.assign(t,g.safePlace({x:p.x-21,y:p.y+9},7),{angle:p.angle,step:0});
   if(!s.oldTown&&!(t.look>s.time)){
     t.look=s.time+.45;
     const i=favourites.findIndex(id=>distance(p,MC.loc(id))<104);
     if(i>=0&&!k.friends.includes(i)){
       t.visit=MC.loc(favourites[i]);t.where=i;t.visitUntil=s.time+4
     }else if(!(t.greet>s.time)){
       const v=s.pedestrians.find(v=>!v.inside&&!v.scared&&!v.down&&distance(t,v)<56&&g.segmentClear(t,v,7));
       if(v){v.comment='Hoi, Ted!';v.watchUntil=s.time+2;t.greet=s.time+19;t.visit={x:v.x,y:v.y};t.visitUntil=s.time+1.5;t.where=-1}
     }
   }
   const target=t.visitUntil>s.time&&distance(p,t.visit)<144?t.visit:p;
   follow(g,t,target,dt,268,target===p?32:16);
   if(target!==p&&t.where>=0&&distance(target,t)<26&&!k.friends.includes(t.where)){
     k.friends.push(t.where);s.cash+=95;g.emit('meow');g.msg('Ted · '+target.label+' · '+k.friends.length+'/3 · +95 CHF');g.save()
   }
   t.mode='walk'
 }
 function tick(g,dt){
   const s=g.s,c=g.currentCar(),k=s.assets.career;
   if(!s.oldTown&&!k.hideout&&distance(s.player,MC.loc('cats'))<100){
     k.hideout=true;g.msg('Geheime Katzenzentrale entdeckt · Pfotenbund');g.save()
   }
   if(s.pin?.city&&!['free','pickup','cab','meet'].includes(s.mission.phase))s.pin=null;
   if(c){
     k.maxSpeed=Math.max(k.maxSpeed,Math.round(c.speed*.36));
     if(c.slide>.28&&c.slip>.26){s.driftTime=(s.driftTime||0)+dt;if(s.driftTime>=.48&&!s.driftPaid){k.drifts++;s.driftPaid=true}}
     else{s.driftTime=0;s.driftPaid=false}
   }
   if(!riding(s,c||{type:0})||s.boat){s.companion=null;return}
   const t=s.companion??={rest:0,next:s.time+11,alert:0};
   if(!c||t.out>s.time&&c.speed<18){
     stroll(g,t,dt)
   }else{
   if(t.mode==='walk'){delete t.step;t.trail=[];t.rest=0;t.out=0}
   t.rest=c.speed<154?t.rest+dt:0;
   if(c.speed>330&&!(t.fast>s.time)){startle(g,'MIAU! Ich habe neun Leben. Der GT hat eins.');t.fast=s.time+25}
   if(s.time>t.next&&c.speed>35&&c.speed<290){
     t.dash=s.time+2;t.next=s.time+18+Math.floor(s.time)%13
   }
   t.mode=t.alert>s.time?'alert':t.dash>s.time?'dash':t.rest>6?'sleep':'ride';
   if(c.speed<3&&t.rest>16&&!(t.breakUntil>s.time)&&!s.call&&!s.outing&&!s.work&&!s.contract){
     t.out=s.time+4;t.breakUntil=s.time+60;t.rest=0;stroll(g,t,dt)
   }
   }
   if(!s.oldTown&&!(t.sniff>s.time)){
     t.sniff=s.time+.55;
     const i=MC.Extra.secrets.findIndex(([x,y],j)=>!s.assets.secrets.includes(j)&&Math.hypot(x-s.player.x,y-s.player.y)<157);
     if(i>=0&&i!==t.found){
       t.found=i;t.mark=s.time+8;g.emit('meow');
       if(!s.talk)g.say('ted',c?'Da glitzert eine Pfote. Aussteigen. Ich bewache die Polster.':'Da glitzert etwas. Ich habe es zuerst gerochen!')
     }
   }
 }
 function cat(ctx,t,still,colour='#818f9e'){
   ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.angle);
   const step=still?0:Math.sin(t.step);
   ctx.fillStyle='#0b152088';ctx.beginPath();ctx.ellipse(-1,2,15,9,0,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=colour;ctx.lineCap='round';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-19,step*7,-22,-5+step*4);ctx.stroke();
   for(const j of [-1,1]){ctx.fillStyle='#d2d9d6';ctx.fillRect(-7+j*step*3,j*6-2,6,4);ctx.fillRect(5-j*step*3,j*6-2,5,4)}
   ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(-2,0,10,7,0,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.arc(7,0,8,0,Math.PI*2);ctx.fill();
   for(const j of [-1,1]){
     ctx.fillStyle=colour;ctx.beginPath();ctx.moveTo(2,j*4);ctx.lineTo(0,j*10);ctx.lineTo(9,j*6);ctx.fill();
     ctx.fillStyle='#f9e482';ctx.fillRect(10,3*j-1,3,2)
   }
   ctx.fillStyle='#dee1db';ctx.fillRect(13,-2,3,4);ctx.restore()
 }
 function draw(ctx,view,g){
   const s=g.s,t=s.companion;
   if(t?.mode==='walk')cat(ctx,t,view.still);
   if(t?.mark>s.time&&!s.oldTown){
     const [x,y]=MC.Extra.secrets[t.found];MC.Night.badge(ctx,{x,y:y-29},'TED ↓')
   }
   if(t?.mode==='sleep')MC.Night.badge(ctx,{x:s.player.x+29,y:s.player.y-27},'zZ');
   for(const v of s.pedestrians){
     if(v.inside||v.down||!view.visible(v.x,v.y,60))continue;
     if(v.watchUntil>s.time&&!v.scared){
       if(v.comment==='● REC'){ctx.fillStyle='#72edff';ctx.fillRect(v.x+9,v.y-8,6,10)}
       MC.Night.badge(ctx,{x:v.x,y:v.y-25},v.comment,'#f4ece1')
     }else if(v.activity&&!v.scared&&distance(v,s.player)<160&&(v.company!=null?v.id%2===Math.floor(s.time/3)%2:((s.time+v.id)%12<3))){
       MC.Night.badge(ctx,{x:v.x,y:v.y-29},v.activity,crews[v.company]?.color||'#fff0c4')
     }else if((v.role==='kiosk'||v.role==='crew')&&v.id%2===0&&(s.time+v.id)%29<3&&distance(s.player,v)<240){
       MC.Night.badge(ctx,{x:v.x,y:v.y-26},v.role==='kiosk'?'Noch einen Kaffee?':'Letzter Zug?')
     }
   }
 }
 return {area,groups,crews,hours,open,reaction,reward,news,follow,cat,routes,walk,places,init,valid,favour,shelter,hideouts,permitted,patrols,report,accident,tick,draw}
}
})(typeof window==='undefined'?module.exports:window);
