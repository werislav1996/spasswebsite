/* Shared street survey. Coordinates are in world units, angles run clockwise from east. */
(function(root){
'use strict';
root.installLayout=function(MC){
 const pi=Math.PI,abs=Math.abs,clamp=MC.clamp;
 // Each offset returns to the original alignment before the next intersection.
 // This keeps the signal grid, crossings and mission anchors stable.
 const bends={
   v400:[[520,956,21],[1280,1710,-8],[2030,2350,36]],
   v1200:[[510,963,-37],[1280,1720,38],[2040,2360,-35]],
   v2000:[[514,954,-28],[1270,1725,-27]],
   v2800:[[502,975,14],[1275,1730,36],[2010,2325,-52]],
   h360:[[1380,1815,25],[2160,2610,-7]],
   h1120:[[540,1050,29],[1340,1850,-34],[2140,2670,-26]],
   h1880:[[548,1045,-34],[1340,1860,37],[2150,2660,-36]],
   h2319:[[1130,1870,-14],[1880,2640,-15]],
   v190:[[25,213,15],[381,727,-12]],v800:[[60,212,-12],[376,743,17]],
   v1360:[[389,766,-15],[920,1080,15]],h300:[[300,695,-29],[926,1270,27]],
   h850:[[310,693,24],[921,1260,-6]]
 };
 for(const [key,extra] of Object.entries(MC.Metro.bends))bends[key]=[...(bends[key]||[]),...extra];
 function offset(vertical,axis,t){
   const lobes=bends[(vertical?'v':'h')+axis];
   if(lobes)for(const [start,end,amt] of lobes)if(t>start&&t<end)return amt*.5*(1-Math.cos(2*pi*(t-start)/(end-start)));
   return 0
 }
 function point(line,t,lateral=0){
   const {vertical:v,axis}=line,k=axis+offset(v,axis,t)+lateral;
   return v?{x:k,y:t}:{x:t,y:k}
 }
 const cache=new WeakMap();
 function roads(s){
   const r=s.roads;if(cache.has(r))return cache.get(r);
   const old=r.width===138;
   const all=[];
   function add(vertical,axis,start,end,width,kind='road'){
     const line={vertical,axis,start,end,width,kind,oneway:vertical?0:axis===-1760?1:axis===734?-1:0,points:[]};
     for(let t=start;t<end;t+=12)line.points.push(point(line,t));
     line.points.push(point(line,end));all.push(line)
   }
   for(const x of r.vertical)add(true,x,0,old?1090:2360,r.width);
   for(const y of r.horizontal)add(false,y,0,old?1600:3200,old&&y===560?55:r.width,old&&y===560?'tram':'road');
   for(const q of r.passages)add(false,q.y===2325?2319:q.y,q.y===797?1690:q.x-q.length/2,2800,q.y===797?90:62,'passage');
   if(!old)for(const [v,a,x,y,w] of MC.Metro.routes)add(!!v,a,x,y,w);
   cache.set(r,all);return all
 }
 function projection(line,p){
   const t=clamp(line.vertical?p.y:p.x,line.start,line.end);
   const q=point(line,t);
   return {...q,vertical:line.vertical,axis:line.axis,d:MC.distance(p,q)}
 }
 function nearest(s,p,main=false){
   let best;
   for(const line of roads(s)){
     if(main&&line.kind!=='road')continue;
     const q=projection(line,p);if(!best||q.d<best.d)best=q
   }
   return best
 }
 function asphalt(s,x,y,margin=0){
   for(const line of roads(s)){
     const a=line.vertical?y:x,b=line.vertical?x:y;
     if(a>=line.start-margin&&a<=line.end+margin&&abs(b-line.axis-offset(line.vertical,line.axis,a))<line.width/2+margin)return true
   }
   return false
 }
 // Cut corners and recessed courtyards. The same vertices are used for collision,
 // facade extrusion, roof clipping, shadows and the minimap.
 const shapes=new WeakMap();
 function outline(b){
   if(shapes.has(b))return shapes.get(b);
   const {x,y,w,h,name}=b;
   const points=[],put=(a,c)=>points.push({x:x+a,y:y+c});
   const cut=Math.min(36,w*.17,h*.2);
   function arc(cx,cy,r,first){
     for(let i=0;i<=6;i++){const a=(first+i/6)*pi/2;put(cx+r*Math.cos(a),cy+r*Math.sin(a))}
   }
   const round=['KIOSK 24','BAY HOTEL','HOTEL RIGI','ZUNFTHAUS','CAFÉ LIDO','DIANAS CLUB','CAFFÈ','SPITAL'].includes(name);
   const yard=['LARAS GARAGE','HAFENWERK','STADTDEPOT','WESTHOF','AFTER HOURS'].includes(name);
   if(name==='Brunnen'){
     for(let i=0;i<16;i++)put(w/2+w/2*Math.cos(i*pi/8),h/2+h/2*Math.sin(i*pi/8))
   }else if(b.style==='arena'||b.style==='reservoir'){
     for(let j=0;j<36;j++)put(w/2+w/2*Math.cos(j*pi/18),h/2+h/2*Math.sin(j*pi/18))
   }else if(name==='NACHTMARKT'){
     put(70,0);put(w-34,0);put(w,35);put(w-23,h);put(0,h-8);put(0,86)
   }else if(name==='HAUPTBAHNHOF'){
     put(52,0);put(w-52,0);put(w,52);put(w,h-30);put(w-92,h-30);put(w-114,h);put(114,h);put(92,h-30);put(0,h-30);put(0,52)
   }else if(name==='SEEGALERIE'){
     put(0,18);put(w,18);put(w,h);put(222,h);put(222,h-60);put(152,h-60);put(152,h);put(0,h)
   }else if(name==='HAFENLAGER'||name==='PIER 9'){
     put(0,48);put(w*.54,0);put(w,0);put(w,h-52);put(w*.4,h);put(0,h-38)
   }else if(yard){
     const foot=name==='AFTER HOURS'?h-12:h;
     put(0,cut);put(cut,0);put(w-cut,0);put(w,cut);put(w,foot);put(w*.72,foot);
     put(w*.72,h*.64);put(w*.43,h*.64);put(w*.43,foot);put(0,foot)
   }else if(round){
     const r=Math.min(w*.33,h*.37,76);
     arc(r,r,r,2);put(w-cut,0);put(w,cut);arc(w-r,h-r,r,0);put(cut,h);put(0,h-cut)
   }else{
     put(0,cut);put(cut,0);put(w,0);put(w,h-cut*1.45);put(w-cut*1.45,h);put(0,h)
   }
   shapes.set(b,points);return points
 }
 const blocks=new WeakMap();
 function blocker(buildings,x,y,r){
   let grid=blocks.get(buildings);
   if(!grid||grid.length!==buildings.length){
     grid=new Map();grid.length=buildings.length;
     for(const b of buildings){
       for(let i=Math.floor((b.x-70)/400);i<=Math.floor((b.x+b.w+70)/400);i++)
         for(let j=Math.floor((b.y-70)/400);j<=Math.floor((b.y+b.h+70)/400);j++){
           const k=i*128+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b)
         }
     }
     blocks.set(buildings,grid)
   }
   const list=r>70?buildings:grid.get(Math.floor(x/400)*128+Math.floor(y/400));
   return list?.find(b=>solid(b,x,y,r))
 }
 function blocked(buildings,x,y,r){return !!blocker(buildings,x,y,r)}
 function solid(b,x,y,r){
   if(x<=b.x-r||y<=b.y-r||x>=b.x+b.w+r||y>=b.y+b.h+r)return false;
   if(b.pass&&Math.abs(y-b.pass)+r<48||b.secret&&Math.abs(y-b.secret)+r<19)return false;
   if(b.nightPass&&Math.abs(y-b.nightPass)+r<48)return false;
   if(b.stepY!==undefined&&Math.abs(y-b.stepY)+r<19)return false;
   const ring=outline(b);let inside=false;
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
     const a=ring[j],v=ring[i],dx=v.x-a.x,dy=v.y-a.y;
     if((a.y>y)!==(v.y>y)&&x<a.x+dx*(y-a.y)/dy)inside=!inside;
     const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
     if((x-a.x-t*dx)**2+(y-a.y-t*dy)**2<r*r)return true
   }
   return inside
 }
 // Bay centre, heading, painted length and width, access side and use.
 const bays=[];
 function bay(id,x,y,degrees,len=99,w=48,side=1,use='P'){
   const angle=degrees*pi/180;
   bays.push({id,x,y,angle,len,w,side,use,old:id.startsWith('town-'),maxLength:len-10,maxWidth:w-6})
 }
 const main=[
 [291,549,90],[295,663,90],[523,842,270],[1067,922,90],
 [2108,919,270],[2114,1555,270],[2104,654,270,110,49,1,'TAXI'],[2460,483,0,151,53,-1,'BUS'],
 [2460,1995,0,124,50,-1,'KAI'],[1305,2152,270,108,50,1,'TAXI'],[286,1520,90],
 [2920,699,270],[1888,176,90],[934,1750,0],[1560,2020,180,108,49,1,'TAXI'],[3030,1005,0]
 ];
 main.forEach((a,i)=>bay('park-'+i,...a));
 bay('classic',2520,251,0,103,44);
 const extra=[
 [286,901,90,62,33],[1740,1001,180,69,34],[2674,914,270],[1535,500,180,104,48],
 [516,1535,270,113,52],[2694,1572,90,120,52],[750,250,0,126,53],
 [290,799,90,112,49],[2210,475,0,110,48,-1,'TAXI'],[2640,2200,270],
 [1342,1772,0],[2913,917,270,133,54,1,'BUS']
 ];
 extra.forEach((a,i)=>bay('fleet-'+(i+9),...a));
 bay('waste',780,1260,0,112,52,-1,'POST');
 bay('parcel',2691,685,90,112,52,-1,'POST');
 bay('town-classic',1100,221,0,112,46);
 bay('town-post',335,995,0,135,50,1,'BUS');
 bay('town-rally',544,1032,-12,97,49);
 bay('town-bike',1266,1012,270,76,40);
 for(const y of [1305,1441,1698])bay('garage-'+y,2111,y,270,126,52,1,'LARA');
 for(const y of [1328,1473,1620])bay('depot-'+y,1858,y,90,125,53,1,'P');
 bay('town-spare',1000,995,0,142,54);
 for(const [route,,x,y,angle,name] of MC.Metro.bays){
   bay('halt-'+x+'-'+y+'-'+angle,x,y,angle,146,56,1,name);bays.at(-1).legacy='line-'+route
 }
 MC.Region.bays(bay);
 const byID=new Map(bays.map(b=>[b.id,b]));
 for(const b of bays)if(b.legacy)byID.set(b.legacy,b);
 function hull(c,pad=0){
   const m=MC.models[c.type]||c,dx=Math.cos(c.angle),dy=Math.sin(c.angle),l=m.len/2+pad,w=m.w/2+pad;
   return [[-l,-w],[l,-w],[l,w],[-l,w]].map(([a,b])=>({x:c.x+a*dx-b*dy,y:c.y+a*dy+b*dx}))
 }
 function trailer(c){
   const m=MC.models[c.type];if(!m?.tail)return;
   const angle=c.tailAngle??c.angle,hitch=m.len/2+4,d=m.tail/2+4;
   return {x:c.x-hitch*Math.cos(c.angle)-d*Math.cos(angle),y:c.y-hitch*Math.sin(c.angle)-d*Math.sin(angle),angle,len:m.tail,w:m.w-2}
 }
 function overlaps(a,b,gap=0){
   const ta=trailer(a),tb=trailer(b);
   return intersects(a,b,gap)||!!(ta&&intersects(ta,b,gap)||tb&&intersects(a,tb,gap)||ta&&tb&&intersects(ta,tb,gap))
 }
 function intersects(a,b,gap=0){
   if(abs(a.x-b.x)>133+gap||abs(a.y-b.y)>133+gap)return false;
   const u=MC.models[a.type]||a,v=MC.models[b.type]||b;
   const cs=abs(Math.cos(a.angle-b.angle)),sn=abs(Math.sin(a.angle-b.angle));
   for(const c of [a,b]){
     const m=c===a?u:v,n=c===a?v:u,dx=a.x-b.x,dy=a.y-b.y,x=Math.cos(c.angle),y=Math.sin(c.angle);
     if(abs(dx*x+dy*y)*2>=m.len+cs*n.len+sn*n.w+gap*2||abs(dy*x-dx*y)*2>=m.w+sn*n.len+cs*n.w+gap*2)return false
   }
   return true
 }
 function clear(map,c,avoidRoad=true){
   const back=trailer(c);if(back&&!clear(map,back,avoidRoad))return false;
   const ring=hull(c,3);
   for(let i=0;i<4;i++){
     const a=ring[i],v=ring[(i+1)%4];
     for(let j=0;j<=12;j++){
       const x=a.x+(v.x-a.x)*j/12,y=a.y+(v.y-a.y)*j/12;
       if(x<29||y<(map.roads.width===138?29:MC.Metro.minY+29)||x>(map.roads.width===138?1571:MC.Metro.width-29)||y>(map.roads.width===138?1087:2357)||
        map.roads.width!==138&&MC.Metro.water(x,y,1)||avoidRoad&&asphalt(map,x,y,2)||blocked(map.buildings,x,y,1))return false
     }
   }
   return true
 }
 function available(s,b,type,skip,avoidRoad=true){
   const town=!!b.old,map=town===!!s.oldTown?s:s.offmap;
   const m=MC.models[type],c={x:b.x,y:b.y,angle:b.angle,type};
   if(!map||m.len+(m.tail?m.tail+8:0)>b.maxLength||m.w>b.maxWidth||!clear(map,c,avoidRoad))return false;
   const nearby=s.cars.filter(v=>v!==skip&&!!v.town===town&&(map===s?v.active:v.away)&&MC.distance(c,v)<150);
   if(nearby.some(v=>overlaps(c,v,7)))return false;
   return [1,-1].some(d=>{
     const x=c.x-Math.sin(c.angle)*d*(m.w/2+19),y=c.y+Math.cos(c.angle)*d*(m.w/2+19);
     return !map.buildings.some(h=>solid(h,x,y,13))&&!nearby.some(v=>MC.distance({x,y},v)<v.radius+12)
   })
 }
 // Search the kerb first, then the outside of a lane if the pavement is too narrow.
 function incident(game,subject,type){
   const s=game.s,truck=MC.models[type],lanes=roads(s).filter(l=>l.kind==='road')
     .sort((a,b)=>projection(a,subject).d-projection(b,subject).d);
   let best,score=Infinity;
   for(const line of lanes.slice(0,3)){
     const v=line.vertical,origin=v?subject.y:subject.x;
     const junctions=v?s.roads.horizontal:s.roads.vertical;
     for(const distance of [0,58,-58,103,-103,155,-155,210,-210,266,-266,325,-325]){
       const t=origin+distance;
       if(t<line.start+85||t>line.end-85||junctions.some(i=>abs(t-i)<line.width/2+29+truck.len/2))continue;
       for(const side of [1,-1])for(const gap of [23,0,-18,-35]){
         const park=point(line,t,side*(line.width/2+gap));
         const merit=MC.distance(park,subject)+Math.max(0,20-gap)*1.7;
         if(merit>=score)continue;
         const dir=v?-side:side;
         const from=clamp(t-dir*375,line.start+55,line.end-55);
         const start=point(line,from,side*33);
         if(abs(t-from)<95||!game.segmentClear(park,start,21)||!game.segmentClear(park,subject,7))continue;
         const angle=Math.atan2(park.y-start.y,park.x-start.x),body={...park,type,angle};
         if(!clear(s,body,false)||s.cars.some(c=>c.active&&overlaps(c,body,9))||
           s.responses.some(q=>overlaps({...q.park,type:q.car.type,angle:q.car.angle},body,14)))continue;
         best={start,park,angle};score=merit
       }
     }
   }
   return best
 }
 function arrival(s,car,dest,angle){
   const map=s.offmap;
   for(let d=0;d<=250;d+=42){
     const p={x:dest.x+Math.cos(angle)*d,y:dest.y+Math.sin(angle)*d,angle};
     const body=car?{...p,type:car.type}:{...p,len:28,w:28};
     if(clear(map,body,false)&&!s.cars.some(v=>v!==car&&v.away&&!!v.town!==!!s.oldTown&&overlaps(v,body,10)))return p
   }
 }
 function park(c,b){
   delete c.course;delete c.tailAngle;Object.assign(c,{x:b.x,y:b.y,angle:b.angle,town:b.old,speed:0,bay:b.id})
 }
 function spare(s,c,preferred){
   const options=bays.filter(b=>b.old===!!s.oldTown&&(b.id===preferred||/^(garage-|depot-|town-spare)/.test(b.id)));
   options.sort((a,b)=>Number(b.id===preferred)-Number(a.id===preferred));
   return options.find(b=>available(s,b,c.type,c))
 }
 const originals=new Map([['town-classic',{x:1220,y:240,angle:0}],['town-post',{x:190,y:150,angle:0}],['town-rally',{x:680,y:798,angle:0}],['town-bike',{x:1400,y:988,angle:0}]]);
 function init(s,fresh=false){
   if(!fresh&&s.streetVersion>=26)return;
   const moves=[];
   for(const c of s.cars){
     const b=byID.get(c.id);
     if(!b||c.traffic)continue;
     if(fresh){
       if(!originals.has(c.id))originals.set(c.id,{x:c.x,y:c.y,angle:c.angle});
       park(c,b);continue
     }
     const old=originals.get(c.id);
     if(!old||c.owned&&!b.old||c.purchased||c.id===s.player.inCar||c.id===s.garageSlot?.id||
       s.assets.cars.includes(c.id)||c.health!==100||c.speed||c.repair||c.motion||c.revision||
       c.id==='classic'&&['classic','returnCar'].includes(s.mission.phase)||c.id==='town-classic'&&s.tour?.id==='lack')continue;
     if(c.x===old.x&&c.y===old.y&&c.angle===old.angle)moves.push([c,b])
   }
   // A bay can be temporarily occupied by another unmodified 2.5 original.
   for(let n=moves.length;n>0&&moves.length;n--){
     const count=moves.length;
     for(let i=count-1;i>=0;i--){
       const [c,b]=moves[i];
       if(available(s,b,c.type,c)){park(c,b);moves.splice(i,1)}
     }
     if(moves.length===count)break
   }
   s.streetVersion=26
 }
 // Network vertices include every junction, the passages and short access alleys.
 // Cache the immutable network by map, never the player's route or positions.
 const networks=new WeakMap();
 function network(game){
   const s=game.s,r=s.roads;
   if(networks.has(r))return networks.get(r);
   const nodes=[],ids=new Map();
   function vertex(p){
     const key=p.x+','+p.y;
     if(ids.has(key))return ids.get(key);
     const v={...p,index:nodes.length,links:[]};
     ids.set(key,v);nodes.push(v);return v
   }
   function link(a,b,dir=0){
     if(a===b||!game.segmentClear(a,b,9))return;
     const d=MC.distance(a,b);if(dir>=0)a.links.push([b.index,d]);if(dir<=0)b.links.push([a.index,d])
   }
   for(const l of roads(s)){
     if(l.kind==='tram')continue;
     const cuts=roads(s).filter(c=>c.vertical!==l.vertical&&l.axis>=c.start&&l.axis<=c.end).map(c=>c.axis).sort((a,b)=>a-b);
     const low=Math.max(l.start,l.vertical&&!s.oldTown?MC.Metro.minY+58:58),high=Math.min(l.end,l.vertical?(s.oldTown?1048:2325):(s.oldTown?1558:MC.Metro.width-58));
     const samples=[low,...new Set(cuts.filter(t=>t>low&&t<high)),high];
     let prev;
     for(let i=1;i<samples.length;i++){
       const a=samples[i-1],b=samples[i],n=Math.max(1,Math.ceil((b-a)/60));
       for(let j=0;j<=n;j++){
         const p=vertex(point(l,a+(b-a)*j/n));
         if(prev)link(prev,p,l.oneway);prev=p
       }
     }
   }
   // A bent avenue intersects a straight passage between its nominal grid vertices.
   // Connect both sides at the physical crossing rather than assuming exact equality.
   for(const line of roads(s).filter(l=>l.kind==='passage')){
     const q={y:line.axis};
     for(const x of r.vertical){
       const joint={x:x+offset(true,x,q.y),y:q.y+offset(false,q.y,x)};
       if(x<line.start||x>line.end)continue;
       const n=vertex(joint);
       for(const v of nodes)if(MC.distance(v,joint)<85)link(v,n)
     }
   }
   const alleys=s.oldTown?[
    [[190,450],[340,449],[489,466],[580,485],[788,499]],
    [[210,975],[470,998],[800,998],[1150,1035],[1360,1000]],
    [[335,618],[535,615],[800,617],[1070,627],[1360,619]]
   ]:[
    [[405,746],[604,783],[798,784],[994,786],[1180,791]],
    [[564,775],[552,875],[530,1009],[540,1118]],
    [[1200,1516],[1415,1528],[1718,1525],[1980,1514]],
    [[1986,1445],[2136,1454],[2646,1464],[2815,1479]]
   ];
   for(const set of alleys){
     let prev;
     for(const [x,y] of set){
       const v=vertex({x,y});
       if(prev)link(prev,v);prev=v;
       for(const node of nodes)if(MC.distance(node,v)<96)link(node,v)
     }
   }
   networks.set(r,nodes);return nodes
 }
 function route(game,a,b){
   if(MC.distance(a,b)<175&&game.segmentClear(a,b,9))return [{x:b.x,y:b.y}];
   const nodes=network(game),s=game.s;
   const long=!!MC.models[game.currentCar()?.type]?.tail,snow=!s.oldTown&&(s.weather===6||s.work?.snow);
   const barrier=!s.oldTown&&s.time%42<7;
   function blockedEdge(a,b){
     if(snow&&a.x>1840&&a.x<2350&&(a.y+2480)*(b.y+2480)<=0)return true;
     if(barrier&&a.x>8950&&(a.y-68)*(b.y-68)<=0)return true;
     return long&&a.x>410&&a.x<2790&&a.y>600&&a.y<1820&&!asphalt(s,a.x,a.y,-35)
   }
   const closest=p=>{
     const sorted=nodes.map(n=>[n,MC.distance(p,n)]).sort((a,b)=>a[1]-b[1]);
     const choices=[];
     for(const [n,d] of sorted){
       if(choices.length&&(d>choices[0][1]+90||choices.length===5))break;
       if(game.segmentClear(p,n,8))choices.push([n,d])
     }
     return choices
   };
   const start=closest(a),end=closest(b);if(!start.length||!end.length)return [];
   const cost=new Float64Array(nodes.length).fill(Infinity),parent=new Int32Array(nodes.length).fill(-1);
   const open=new Set();
   for(const [n,d] of start){cost[n.index]=d;open.add(n.index)}
   while(open.size){
     let i=-1;
     for(const k of open)if(i<0||cost[k]<cost[i])i=k;
     open.delete(i);
     for(const [j,d] of nodes[i].links)if(cost[j]>cost[i]+d&&(!(snow||long||barrier)||!blockedEdge(nodes[i],nodes[j]))){
       cost[j]=cost[i]+d;parent[j]=i;open.add(j)
     }
   }
   let best=-1,score=Infinity;
   for(const [n,d] of end)if(cost[n.index]+d<score){best=n.index;score=cost[best]+d}
   if(best===-1)return [];
   const steps=[{x:b.x,y:b.y}];
   for(let k=best;k>=0;k=parent[k])steps.push({x:nodes[k].x,y:nodes[k].y});
   return steps.reverse()
 }
 return {trailer,blocked,blocker,incident,route,arrival,roads,point,offset,nearest,projection,asphalt,outline,solid,bays,byID,hull,overlaps,clear,available,park,spare,init}
};
})(typeof window==='undefined'?module.exports:window);
