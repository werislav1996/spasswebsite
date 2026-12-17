/* Passenger and freight trips. Geometry is cached, only trip progress is saved. */
(function(root){
'use strict';
root.installTransit=function(MC){
 const {Layout:L,Region:R,distance,clamp,models}=MC,pi=Math.PI;
 const clock=s=>((s.time+(s.clockOffset??360))%1440+1440)%1440;
 function time(s){const t=clock(s);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
 const weekday=s=>((Math.floor((s.time+(s.clockOffset??360))/1440)%7)+7)%7;
 const days=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
 const schedule=[
  ['Marktaufbau','Markt',325,151,820,1010],['Fährankunft','Hafen',400,85,2800,2190],
  ['Panne','Werkhof',492,123,1830,1791],['Baustelle','Güterbahnhof',605,157,8080,456],
  ['Umzug','Seedorf',728,82,8630,1745],['Hochzeitskorso','Auenhof',827,95,7420,-1510],
  ['Strassenmusik','Bahnhof',957,98,2280,477],['Gewitter','Seebad Ost',1060,56,4850,1675],
  ['Matchende','Messepark',1192,148,2800,-742],['Clubschluss','Hafen',92,100,1610,2030],
  ['Schulschluss','Schulhaus',890,65,2690,793],['Strassenfest','Clubmeile',810,360,1530,2001],
  ['Demo für mehr Bänke','Bankenviertel',980,95,1580,270],['Flohmarkt','Parkhaus West',445,265,1087,1540],
  ['Frühschicht','Industriepark',345,95,7210,689]
 ].map(([name,area,at,len,x,y],id)=>({id,name,area,at,len,x,y}));
 function event(s,area){const t=clock(s);return schedule.find(e=>(!area||e.area===area)&&(![11,13].includes(e.id)||weekday(s)>=5)&&(![10,12,14].includes(e.id)||weekday(s)<5)&&t>=e.at&&t<e.at+e.len)}
 function setHour(g,h){
   const s=g.s;if(!MC.Work.ready(s)||!Number.isInteger(h)||h<0||h>23)return false;s.clockOffset=Math.floor((s.time+s.clockOffset)/1440)*1440+h*60-s.time;s.notice=null;g.msg(time(s)+' Uhr');g.save()
 }
 // Directed streets use the same bend profiles as the scenery. A reversed trip
 // has its own right lane. Services select their stops by stable bay id.
 const lines=[
   ['Milchrunde',[13,24,5,1],[[400,360],[104,360],[1200,360],[1200,1120],[400,1120],[400,1880],[2800,1880],[2800,2260],[2800,1880],[2000,1880],[2000,360]],['dairy','stalls','wharf']],
   ['Kiosk – HB',[0,3,9,12,17],[[400,360],[400,1120],[2000,1120],[2000,360]],['hotel']],
   ['Fährtaxi',[3,17,25,12,0],[[2800,2250],[2800,360],[1200,360],[1200,1880],[2800,1880]],['ranks']],
   ['Promenade',[18,11,2,27,3],[[2800,2260],[2800,1880],[4370,1880],[4370,1120],[3570,1120],[3570,1880],[2800,1880]],['wharf']],
   ['Bergpost',[20,32,0,1,13],[[400,360],[400,-2120],[1200,-2120],[1200,-660],[2000,-660],[2000,360]],['green','vine']],
   ['Rosenhang',[12,24,19,3],[[400,-660],[1200,-660],[1200,-1410],[400,-1410]],['green','vine']],
   ['Passhöhe',[32,12,0,19,20],[[400,-2120],[400,-3600],[2000,-3600],[2000,-2890],[400,-2890]],['peak']],
   ['Flughafenbus',[7,25,26,17,3],[[3570,-2890],[6060,-2890],[6060,-2120],[3570,-2120]],['gate']],
   ['Nordpass',[32,26,1,5,25],[[2000,-3600],[6060,-3600],[6060,-2890],[2000,-2890]],[]],
   ['Landstrasse',[13,6,0,2,24],[[6800,-3600],[9070,-3600],[9070,-2890],[7850,-2890],[7850,-2120],[6800,-2120]],[]],
   ['Hofexpress',[13,6,1,5,9],[[6060,-2120],[7850,-2120],[7850,-660],[6800,-660],[6800,-1410],[6060,-1410]],[]],
   ['Mühle',[9,13,6,23],[[7850,-2120],[9070,-2120],[9070,-660],[7850,-660]],[]],
   ['Kieswerk',[29,23,22,14],[[6800,-660],[7850,-660],[7850,360],[6800,360]],[]],
   ['Spedition',[5,14,23,29,2],[[7850,360],[9070,360],[9070,1120],[7850,1120]],['freight']],
   ['Seedorf',[31,27,3,25,18],[[6800,1120],[9070,1120],[9070,1880],[6800,1880]],['camp']],
   ['Seelinie',[27,20,12,31,18],[[4370,1880],[9070,1880],[9070,2190],[4370,2190]],['camp','lido']],
   ['Querverbindung',[5,3,11,24],[[5200,360],[7850,360],[7850,1120],[5200,1120]],['freight']],
   ['Auenhof',[6,13,1,0],[[7850,-2890],[6800,-2890],[6800,-1410],[7850,-1410]],[]],
   ['Talstation',[32,19,9,20],[[1200,-660],[1200,-2120],[2000,-2120],[2000,-660]],['green']],
   ['Frühschicht',[2,22,5,0],[[400,360],[400,1880],[1200,1880],[1200,360]],[]]
 ];
 const paths=new Map();
 function path(i,reverse=false){
   const key=i*2+Number(reverse);
   if(paths.has(key))return paths.get(key);
   const raw=lines[i][2],points=reverse?[...raw].reverse():raw,N=points.length,a=[];
   for(let j=0;j<N;j++){
     const [x,y]=points[j],[X,Y]=points[(j+1)%N],[u,v]=points[(j+2)%N];
     const dx=Math.sign(X-x),dy=Math.sign(Y-y),nx=Math.sign(u-X),ny=Math.sign(v-Y);
     const length=Math.abs(X-x)+Math.abs(Y-y),lane=32;
     const sample=d=>L.point({vertical:!!dy,axis:dy?x:y},dy?y+d*dy:x+d*dx,lane*(dx-dy));
     for(let d=69;d<length-69;d+=17)a.push(sample(d));
     const q=sample(length-69),end={x:X+69*nx-lane*ny,y:Y+69*ny+lane*nx};
     const back=dx*nx+dy*ny<0;
     const bend=back?{x:X+dx*91,y:Y+dy*91}:{x:X-(dy+ny)*lane,y:Y+(dx+nx)*lane};
     for(let k=0;k<10;k++){
       const t=k/10,r=1-t;
       a.push({x:r*r*q.x+2*t*r*bend.x+t*t*end.x,y:r*r*q.y+2*t*r*bend.y+t*t*end.y,turn:Math.sign(dx*ny-dy*nx)||1})
     }
   }
   for(const [j,p] of a.entries()){
     const next=a[(j+1)%a.length];p.angle=Math.atan2(next.y-p.y,next.x-p.x);
     if(p.x<3000&&p.y>200&&p.y<2020){
       const x=400+800*Math.round((p.x-400)/800),y=360+760*Math.round((p.y-360)/760);
       const vertical=Math.abs(Math.sin(p.angle))>.72;
       const d=vertical?(y-p.y)*Math.sign(Math.sin(p.angle)):(x-p.x)*Math.sign(Math.cos(p.angle));
       if(d>132&&d<156&&Math.abs(vertical?p.x-x:p.y-y)<67)p.light={x,y,vertical}
     }
   }
   // Each destination is anchored to the nearest stretch travelling on its side.
   for(const name of lines[i][3]){
     const b=L.byID.get('stop-'+name);
     let best=146,index=-1;
     for(const [k,p] of a.entries()){
       const d=distance(p,b),side=(b.y-p.y)*Math.cos(p.angle)-(b.x-p.x)*Math.sin(p.angle);
       if(d<best&&side>26&&Math.abs(Math.cos(p.angle-b.angle))>.85){index=k;best=d}
     }
     if(index>=0)a[(index-7+a.length)%a.length].bay=b.id
   }
   paths.set(key,a);return a
 }
 const palette=['#9d493d','#c4bb97','#628280','#61778b','#515762','#c9a454','#905455'];
 // Each connection is a short, tangent continuation onto another destination.
 // A vehicle can change itinerary only where both lines share a directed lane.
 let joins;
 function connections(){
   if(joins)return joins;
   joins=new Map();const grid=new Map();
   for(const [i] of lines.entries())for(const reverse of [false,true]){
     const a=path(i,reverse);
     for(let k=0;k<a.length;k++){
       const p=a[k];if(p.turn||p.bay||p.light)continue;
       const key=Math.round(p.x/21)*1024+Math.round(p.y/21);
       if(!grid.has(key))grid.set(key,[]);
       const slot=grid.get(key);
       const link=(a,b)=>{if(!joins.has(a.p))joins.set(a.p,[]);joins.get(a.p).push(b)};
       const entry={i,k,reverse,p};
       for(const other of slot){
         if(other.i===i||distance(other.p,p)>9||Math.cos(p.angle-other.p.angle)<.995)continue;
         link(other,entry);link(entry,other)
       }
       slot.push(entry)
     }
   }
   return joins
 }
 function transfer(s,c,p){
   if(c.pattern===0||c.trip===0||[7,20,13,32].includes(c.type)||c.nextChange>s.time)return false;
   const list=connections().get(p);if(!list)return false;
   const candidates=list.filter(q=>q.i!==0&&lines[q.i][1].includes(c.type));
   if(!candidates.length)return false;
   const h=clock(s),picked=candidates.find(q=>(h<290?[2,3]:h<590?[1,7]:h<1030?[14,15]:[16,19]).includes(q.i))||
     candidates[(Math.floor(h/60)+c.pattern)%candidates.length];
   c.origin=c.serviceName;c.serviceName=lines[picked.i][0];c.trip=picked.i;c.reverse=picked.reverse;
   c.routeIndex=(picked.k+1)%path(c.trip,c.reverse).length;c.nextChange=s.time+56+c.style*9;
   return true
 }
 const reactions=[
   ['martin','Die ersten Äpfel sind da. Bevor Ted alle prüft, kauf ich zwei.'],
   ['diana','Das Schiff ist da. Gleich wollen alle gleichzeitig ein Taxi.'],
   ['lara','Das Geräusch kenn ich. Ich hol die Plattform.'],
   ['martin','Schon wieder Umleitung. Da vorne geht’s am Stellwerk vorbei.'],
   ['ted','Miau! Die leere Schachtel gehört mir.'],
   ['diana','Alle hupen. Ich hoffe, sie weiss, worauf sie sich einlässt.'],
   ['martin','Der spielt sogar beim letzten Zug noch.'],
   ['lara','Schirm zu, ab ins Café. Die Glace läuft uns nicht weg.'],
   ['diana','Nachspielzeit vorbei. Wer hat den Extrabus bestellt?'],
   ['ted','Mrr. Der Nachtbus ist mein Bett.'],
   ['martin','Schule aus. Wenn ich das meinem Chef so erklären könnte.'],['diana','Tanzfläche bis zur Randsteinkante!'],
   ['lara','Sie wollen Sitzbänke. Die Pfotenbank hat das falsch verstanden.'],['ted','Karton mit zwei Vorbesitzern? Gekauft.'],['martin','Die erste Dose läuft vom Band. Ted läuft mit.']
 ];
 // Sample motion independently of speed, which may be non-zero against an obstacle.
 // Unseen queues can rejoin their own route beyond a blockage. Preserve car identity.
 const samples=new WeakMap();
 function recover(g){
   const s=g.s;if(s.oldTown)return;
   let record=samples.get(s);
   if(!record){record={at:-1,last:new WeakMap()};samples.set(s,record)}
   if(s.time<record.at)return;
   record.at=s.time+2;
   const visible=p=>g.viewport?Math.abs(g.viewport.x-p.x)<g.viewport.hw+130&&Math.abs(g.viewport.y-p.y)<g.viewport.hh+130:distance(s.player,p)<850;
   for(const c of s.cars){
     if(!c.traffic||!c.active||c.directed||c.id===s.player.inCar||c.town)continue;
     const prev=record.last.get(c);
     if(!prev||distance(prev,c)>12){record.last.set(c,{x:c.x,y:c.y,at:s.time});continue}
     if(s.time-prev.at<30)continue;
     const trip=c.trip!=null,line=c.line!=null;
     const points=trip?path(c.trip,c.reverse):line?MC.Outings.path(c.line):c.route;
     if(!points?.length)continue;
     if(visible(c)){
       // An occupied exit must stay solid. Signal a detour and turn back to a clear link.
       if(s.time-prev.at>34&&!c.detour){
         const indices=trip||line?[7,10,14,19,25,32]:[1,2];
         for(const n of indices){
           const idx=(c.routeIndex+n)%points.length,p=points[idx];
           if(distance(c,p)<90||!g.segmentClear(c,p,c.radius||24)||s.cars.some(v=>v!==c&&v.active&&distance(v,p)<95))continue;
           const a=Math.atan2(p.y-c.y,p.x-c.x);
           const via={x:c.x+Math.cos(a)*26-Math.sin(a)*59,y:c.y+Math.sin(a)*26+Math.cos(a)*59};
           if(!g.segmentClear(c,via,c.radius||24)||!g.segmentClear(via,p,c.radius||24))continue;
           const sweep=(from,to)=>{
             const angle=Math.atan2(to.y-from.y,to.x-from.x),len=distance(from,to);
             for(let x=0;x<len;x+=11){
               const body={x:from.x+x*Math.cos(angle),y:from.y+x*Math.sin(angle),angle,type:c.type};
               if(s.cars.some(v=>!v.traffic&&v.active&&v!==c&&L.overlaps(body,v,6)))return false
             }
             return true
           };
           if(!sweep(c,via)||!sweep(via,p))continue;
           c.detour={via,idx,at:s.time};c.blink=1;break
         }
       }
       continue
     }
     for(let n=trip||line?8:1;n<points.length;n++){
       const idx=(c.routeIndex+n)%points.length,p=points[idx],next=points[(idx+1)%points.length];
       if(visible(p)||p.turn||distance(p,c)<100||!g.isClear(p.x,p.y,c.radius||24)||s.cars.some(v=>v!==c&&v.active&&distance(v,p)<126))continue;
       Object.assign(c,{x:p.x,y:p.y,angle:Math.atan2(next.y-p.y,next.x-p.x),speed:44,routeIndex:(idx+1)%points.length,held:0,waited:0,delay:0,
         pull:null,stop:null,pass:null,docking:false,phase:null,detour:null,skip:false});
       if(!trip&&!line)MC.Flow.start(c);
       record.last.delete(c);break
     }
   }
 }
 function detour(g,c,dt){
   const d=c.detour;if(!d)return false;
   const s=g.s,points=c.trip!=null?path(c.trip,c.reverse):c.line!=null?MC.Outings.path(c.line):c.route;
   const p=d.via||points[d.idx];
   if(!p||s.time-d.at>10){delete c.detour;return false}
   if(distance(c,p)<8){
     if(d.via)delete d.via;
     else{Object.assign(c,{routeIndex:d.idx,pull:null,stop:null,phase:null,pass:null,docking:false,skip:false});delete c.detour}
     return true
   }
   const angle=Math.atan2(p.y-c.y,p.x-c.x),step=dt*46;
   const at={x:c.x+Math.cos(angle)*step,y:c.y+Math.sin(angle)*step};
   const blocked=nearby(s,c).some(v=>v.active&&v!==c&&(v.traffic?distance(at,v)<(models[v.type].w+models[c.type].w)*.5+13&&distance(at,v)<distance(c,v):L.overlaps({...at,type:c.type,angle},v,4)));
   c.speed=blocked?0:46;
   if(!blocked){c.angle=angle;g.moveBody(c,at.x-c.x,at.y-c.y,c.radius||24)}
   return true
 }
 function tick(g){
   const s=g.s;if(s.call||s.oldTown||s.talk||s.scene||s.work||s.wanted||!s.freePlay||s.outing||s.job||s.contract)return;
   const a=s.agenda??={seen:{},last:{}},day=Math.floor((s.time+s.clockOffset)/1440);
   for(const e of schedule)if(event(s,e.area)===e&&distance(e,s.player)<385&&a.seen[e.id]!==day){
     const [who,text]=reactions[e.id];if(s.time-(a.last[who]??-90)<55)continue;
     a.seen[e.id]=day;a.last[who]=s.time;g.say(who,text);return
   }
 }
 function init(g){
   const s=g.s,map=s.oldTown?s.offmap:s;
   s.clockOffset??=360;s.regionVersion=4;s.assets.regional??=[];
   const have=new Set(s.cars.map(c=>c.id));
   for(const [i,[name,types]] of lines.entries()){
     for(let k=0;k<types.length;k++){
       const id='trip-'+i+'-'+k;
       if(have.has(id))continue;
       const type=types[k],m=models[type],reverse=i!==0&&k%2===1;
       const a=path(i,reverse);
       let n=i===0&&k===0?0:Math.floor(a.length*(k+.34)/types.length),p;
       for(let j=0;j<a.length;j++){
         p=a[n];
         if(!p.turn&&distance(p,{x:2800,y:2260})>290&&distance(p,{x:835,y:395})>120&&!s.cars.some(v=>v.type!==8&&!v.town&&distance(p,v)<114)&&!L.blocked(map.buildings,p.x,p.y,27))break;
         n=(n+1)%a.length
       }
       const color=m.color||([3,7].includes(type)?['#dbb444','#9d4534'][+(type===7)]:palette[(k+i*3)%palette.length]);
       s.cars.push({id,type,x:p.x,y:p.y,angle:p.angle,radius:m.bike?13:m.len>=90?30:23,kind:'civil',active:!s.oldTown,away:!!s.oldTown,
         traffic:true,occupied:true,owned:false,color,health:100,damageCooldown:0,stun:0,speed:86,brakeAt:0,route:[],
         trip:i,origin:name,nextChange:s.time+52+k*13,pattern:k,routeIndex:(n+1)%a.length,reverse,style:(k+i)%3,serviceName:name})
     }
   }
   for(const [n,b] of map.buildings.entries()){
     if(!b.region)continue;
     const count=n%3===0?3:2;
     for(let j=0;j<count;j++){
       const id=1200+3*n+j;if(map.pedestrians.some(p=>p.id===id))continue;
       const x=b.x+18+(j+.4)*(b.w-32)/count,y=b.y+b.h+23+j%2*12;
       if(MC.Metro.water(x,y,12)||L.asphalt(map,x,y,2)||L.blocked(map.buildings,x,y,11))continue;
       map.pedestrians.push({id,x,y,homeX:x,homeY:y,step:0,angle:0,scared:0,down:0,color:palette[id%7],local:b.uid,
         walkTo:{x:b.x+b.w+24,y:b.y+b.h+26},commute:((n+j)*7)%49})
     }
   }
   for(let i=0;i<12;i++){
     const id=2000+i;if(map.pedestrians.some(p=>p.id===id))continue;
     const x=1106-i%2*36,y=-1495-Math.floor(i/2)*48;
     map.pedestrians.push({id,x,y,homeX:x,homeY:y,step:0,angle:0,scared:0,down:0,color:palette[i%7],local:'bahn',walkTo:{x:931-i*23,y:-1487-i%3*14},commute:i*3})
   }
 }
 // A bucket on the current map is valid for one simulation step only.
 const buckets=new WeakMap();
 function index(s){
   let grid=buckets.get(s);if(!grid){grid=new Map();buckets.set(s,grid)}
   for(const a of grid.values())a.length=0;
   for(const v of s.cars)if(v.active){
     const key=Math.floor(v.x/230)*128+Math.floor(v.y/230);
     if(!grid.has(key))grid.set(key,[]);
     grid.get(key).push(v)
   }
 }
 function nearby(s,p){
   const grid=buckets.get(s);if(!grid)return s.cars;
   const x=Math.floor(p.x/230),y=Math.floor(p.y/230),out=[];
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const a=grid.get((x+i)*128+y+j);if(a)out.push(...a)
   }
   return out
 }
 function local(g,v,dt){
   const s=g.s,phase=(clock(s)+v.commute)%67;
   const hour=clock(s),rush=hour>=405&&hour<540||hour>=960&&hour<1120;
   const shopping=!rush&&phase>=43&&phase<55&&v.id%3===0;
   const retreat=shopping||hour<330||hour>1260||[1,4].includes(s.weather);
   const goal=phase<33&&!retreat?v.walkTo:{x:v.homeX,y:v.homeY};
   const d=distance(v,goal);
   if(d<4){
     v.step=0;v.inside=retreat&&v.local!=='bahn'&&v.id%3!==1;
     if(v.inside)v.shopNext=s.time+.65;
     return
   }
   v.inside=false;const speed=dt*(rush?1.28:1)*(v.id%4===0?71:38+v.id%11);
   v.angle=Math.atan2(goal.y-v.y,goal.x-v.x);
   if(nearby(s,v).some(c=>c.speed>15&&distance(v,c)<65))return;
   if(!g.moveBody(v,speed*Math.cos(v.angle),speed*Math.sin(v.angle),10))v.step+=speed*.13
 }
 function pullIn(g,c,a,p,dt){
   const s=g.s;
   if(!c.stop&&p.bay&&!c.skip){
     const b=L.byID.get(p.bay);
     // The first milk run has a booked berth. Wait for traffic instead of skipping its delivery.
     const booked=c.id==='trip-0-0'&&p.bay==='stop-wharf';
     const left=nearby(s,c).some(v=>v!==c&&(v.stop===p.bay||distance(v,b)<95));
     if(booked&&left){
       c.berthWait??=s.time;
       if(s.time-c.berthWait<8){c.speed=0;return true}
     }
     delete c.berthWait;
     if(!left&&g.segmentClear(c,b,c.radius)&&g.segmentClear(b,a[(c.routeIndex+14)%a.length],c.radius)){
       c.stop=p.bay;c.phase='arrive';c.bayIndex=c.routeIndex
     }else{
       c.skip=true;
       // A second berth is usable only on the same side of the road.
       const alt=L.byID.get(p.bay+'-2');
       if(alt&&!nearby(s,c).some(v=>v!==c&&(v.stop===alt.id||distance(v,alt)<95))&&
          g.segmentClear(c,alt,c.radius)&&g.segmentClear(alt,a[(c.routeIndex+14)%a.length],c.radius)){
         c.stop=alt.id;c.phase='arrive';c.bayIndex=c.routeIndex
       }
     }
   }
   if(!c.stop)return false;
   const b=L.byID.get(c.stop),j=(c.bayIndex+14)%a.length,exit=a[j];
   if(c.phase==='wait'){
     c.speed=0;c.wait-=dt;
     if(c.wait<0&&!nearby(s,c).some(v=>v!==c&&distance(v,exit)<101)){c.phase='depart';c.occupied=true}
     return true
   }
   const q=c.phase==='arrive'?b:exit,d=distance(q,c),k=Math.min(1,dt*64/Math.max(.001,d));
   c.speed=Math.min(64,d*6);c.angle=Math.atan2(q.y-c.y,q.x-c.x);c.x+=(q.x-c.x)*k;c.y+=(q.y-c.y)*k;
   if(d<3){
     if(c.phase==='arrive'){
       c.angle=b.angle+(Math.cos(b.angle-p.angle)<0?pi:0);c.phase='wait';const h=clock(s),night=h<320||h>1340;
       c.wait=night&&![3,17,7,20].includes(c.type)?14.5:[7,20].includes(c.type)?4+(8-h%8):4.8+c.style*.9;
       c.occupied=false;c.speed=0;c.stopCount=(c.stopCount||0)+1
     }else{c.phase=null;c.stop=null;c.routeIndex=(j+1)%a.length}
   }
   return true
 }
 function closed(s,c){
   if(s.oldTown)return false;
   if(c.x>8930&&c.x<9190&&s.time%42<7&&Math.abs(c.y-68)>56&&Math.abs(c.y-68)<196&&
      (68-c.y)*Math.sin(c.angle)>0)return true;
   return !!((s.weather===6||s.work?.snow)&&c.x>1850&&c.x<2300&&Math.abs(c.y+2480)<116&&
     (-2480-c.y)*Math.sin(c.angle)>0)
 }
 function rush(s){
   const t=clock(s);
   return s.call?.id===14&&s.call.part>0||weekday(s)<5&&(t>400&&t<540||t>960&&t<1120)
 }
 function siren(s,c){
   if(s.priorityUntil>s.time&&s.priorityCar===s.player.inCar&&distance(s.player,c)<210)return true;
   if(!s.wanted&&!s.responses.length)return false;
   const near=v=>v.active&&v.speed>25&&Math.abs(v.x-c.x)<205&&Math.abs(v.y-c.y)<205&&distance(c,v)<205;
   return s.wanted&&s.police.some(near)||s.responses.some(q=>near(q.car))
 }
 function drive(g,c,dt){
   const s=g.s,a=path(c.trip,c.reverse);
   if(c.brakeAt>0||c.stun>0||closed(s,c)&&c.x>8900){c.brakeAt=Math.max(0,c.brakeAt-dt);c.speed=0;return}
   let p=a[c.routeIndex];if(!p){c.routeIndex=0;p=a[0]}
   if(pullIn(g,c,a,p,dt))return;
   const active=distance(c,s.player)<1200;
   const slow=s.shower||(s.weather===0&&Math.cos(s.time/24)>.44)||s.weather===1||s.weather===4||s.weather===6;
   const t=clock(s);
   let target=Math.min(models[c.type].max*.62,[123,149,104][c.style])*(slow?.81:rush(s)?.91:1);
   if(active&&siren(s,c))target=Math.min(target,43);
   if(p.turn)target=Math.min(target,70);
   if((t<320||t>1340)&&![3,17,7,20].includes(c.type))target*=.71;
   if(c.style===2&&a[(c.routeIndex+6)%a.length].turn)target*=.72;
   const d=distance(p,c);
   const ux=Math.cos(c.angle),uy=Math.sin(c.angle);
   let hold=false;
   if(p.light){
     const q=p.light,sig=MC.City.signal(s.time,q.x,q.y);
     hold=(q.vertical?sig.vertical:sig.horizontal)!=='go'
   }
   if(!hold){
     const other=nearby(s,c).find(v=>{
       if(v===c||v.phase==='wait'||v.pull==='wait')return false;
       const x=v.x-c.x,y=v.y-c.y,along=x*ux+y*uy;
       return along>1&&along<(models[v.type].len+models[c.type].len)*.5+16+c.style*5&&Math.abs(y*ux-x*uy)<35
     });
     hold=other&&(!other.traffic||Math.cos(c.angle-other.angle)>.5||other.id<c.id);
     if(hold&&other.traffic&&c.held>3&&other.speed<3&&Math.cos(c.angle-other.angle)<.45){
       c.priorityUntil=s.time+1.45;hold=false
     }
     if(hold&&other.traffic&&c.priorityUntil>s.time&&Math.cos(c.angle-other.angle)<.45)hold=false;
     if(active&&!hold&&!(c.yieldUntil>s.time)&&s.pedestrians.some(v=>!v.inside&&!v.down&&Math.abs(v.x-c.x)<100&&Math.abs(v.y-c.y)<100&&
       Math.abs((v.x-c.x)*uy-(v.y-c.y)*ux)<25&&(v.x-c.x)*ux+(v.y-c.y)*uy>10)){if(c.held>1.6)c.yieldUntil=s.time+3;else hold=true}
   }
   if(hold){
     c.held=(c.held||0)+dt;c.speed=0;return
   }
   c.held=0;c.speed=Math.min(target,c.speed+dt*(s.shower?.75:1)*[159,192,129][c.style]);
   const angle=Math.atan2(p.y-c.y,p.x-c.x);
   c.angle+=clamp(Math.atan2(Math.sin(angle-c.angle),Math.cos(angle-c.angle)),-(s.shower?4:5)*dt,(s.shower?4:5)*dt);
   const m=Math.min(1,dt*c.speed/Math.max(.001,d));c.x+=(p.x-c.x)*m;c.y+=(p.y-c.y)*m;
   c.blink=a[(c.routeIndex+4)%a.length].turn||0;
   if(d<6||m===1){
     if(transfer(s,c,p))return;
     c.routeIndex=(c.routeIndex+1)%a.length;c.skip=false;
     if(c.routeIndex===0&&c.trip>0&&c.pattern>0)c.laps=(c.laps||0)+1
   }
 }
 return {rush,siren,recover,detour,weekday,days,tick,closed,init,drive,index,nearby,path,lines,local,event,schedule,clock,time,setHour}
}
})(typeof window==='undefined'?module.exports:window);
