/* World coordinates deliberately preserve the 2.6 waterfront and all story anchors. */
(function(root){
'use strict';
root.installMetro=function(MC){
 const width=MC.CONFIG.worldWidth,height=MC.CONFIG.worldHeight,maxY=2400,minY=maxY-height;
 const covers=[[3050,273,300,174],[4850,1044,230,152],[1750,-1500,450,180],[365,-920,160,220],[3670,1785,290,190]];
 // Walk-through entrances occupy a narrow band right through the footprint.
 const steps=[[5360,1455,147],[475,-1075,456]];
 const stops=[
   ['Seebad Ost',4820,1880],['Rosenhang',1200,-1410],['Messepark',3180,-660],['Sihlauen',5200,-1410],
   ['Kiosk',400,538],['Nachtmarkt',817,1062],['Hauptbahnhof',2430,797],['Werkhof',1200,1525],['Pier 9',2800,2200]
 ].map(([label,x,y])=>({label,x,y}));
 const routes=[
   [1,400,-2120,0,120],[1,1200,-2120,0,114],[1,2000,-2120,0,134],[1,2800,-2120,-1410,140],[1,2800,-660,0,140],
   [1,3570,-2120,2190,140],[1,4370,-2120,2190,120],[1,5200,-2120,2190,136],[1,6060,-2120,2190,120],
   [0,-2120,400,6060,112],[0,-1410,400,6060,130],[0,-660,400,6060,142],
   [0,-80,3570,6060,98],[0,360,3200,6060,150],[0,1120,3200,6060,136],
   [0,1880,3200,6060,152],[0,2190,3570,6060,100],
   [1,3950,-2120,-660,88],[0,-1040,4370,5200,94],[0,734,5200,6060,95],
   [1,5620,1120,1880,95],[0,1520,3570,4370,92],[0,-1760,1200,2000,92]
 ];
 const bends={
   v400:[[-2060,-1510,177],[-1340,-770,-201],[-570,-66,100]],
   v1200:[[-1370,-812,134],[-604,-53,-149]],v2000:[[-600,-55,103]],
   v2800:[[-2090,-1490,-120],[-568,-42,-106]],
   v3570:[[-2040,-1470,103],[439,1024,-99],[1580,1810,35]],
   v4370:[[-2040,-1500,144],[-581,-110,100],[462,1058,110]],
   v5200:[[-2070,-1480,-149],[-613,-123,135],[1169,1800,-123]],
   v6060:[[-2060,-1480,142],[-1330,-712,-114],[1190,1810,160]],
   'h-2120':[[460,1160,-113],[1310,1920,95],[4450,5130,-18],[5330,5970,103]],
   'h-1410':[[452,1140,94],[5280,5950,-117]],
   'h-660':[[495,1090,-130],[1330,1910,107],[2870,3510,100],[4490,5100,-21]],
   'h-80':[[3610,4290,92],[5320,6010,-117]],
   h360:[[3310,3500,13],[3650,4290,119],[4480,5080,-132],[5310,5950,78]],
   h1120:[[3620,4260,-101],[5310,5970,0]],h1880:[[4460,5120,-83],[5300,5540,-24],[5710,6000,62]],
   h2190:[[3680,4250,45],[5320,5910,86]]
 };
 // Line, sample, location, heading, bay label and the one scheduled service.
 const bays=[
  [0,48,1090,-1906,90,'BUS',7],[1,48,1890,-1196,90,'POST',5],
  [2,44,2917,-2010,0,'POST',5],[3,44,2917,-1300,0,'BUS',7],
  [4,224,2910,146,-90,'TAXI',3],[5,81,4260,-1279,90,'POST',5],
  [8,190,5310,-788,-90,'P',1],[10,172,4480,1666,-90,'BUS',7],
  [11,90,5846,1010,180,'TAXI',3],[12,142,3680,1400,-90,'POST',5],
  [14,19,4012,1990,0,'POST',5],[15,125,3356,1770,180,'TAXI',3]
 ];
 routes.push(...MC.Region.roads);
 stops.push(...MC.Region.stops);
 covers.push(...MC.Region.shelter);
 for(const [key,list] of Object.entries(MC.Region.bends))bends[key]=[...(bends[key]||[]),...list];
 const styles={
   'MINI MART':'awning','WESTHOF':'gable','VINYL & VIBES':'record','TED POLICE':'precinct','CAFFÈ':'patio',
   'SPITAL':'hospital','KIOSK 24':'awning','MARTIN LOFTS':'garden','NACHTMARKT':'market','ALPENHOF':'gable',
   'NOODLE BAR':'pagoda','HAUPTBAHNHOF':'glass','HOT DOGS':'awning','PARK RESIDENCE':'garden','BAY HOTEL':'pool',
   'LAGER 7':'saw','CAFÉ CHAOS':'patio','WESTTURM':'tower','AUTO RADIO':'record','STADTDEPOT':'saw',
   'SOLAR HOUSE':'solar','LARAS GARAGE':'garage','VISTA COURT':'garden','HAFENLAGER':'cargo','FISCH & SO':'market',
   'AFTER HOURS':'record','DIANAS CLUB':'dance','HAFENWERK':'saw','PIER 9':'cargo'
 };
 const landmarks=[
   [4615,1282,370,347,'SEEBAD OST','pool'],[3780,586,385,275,'HOTEL SEEBLICK','garden'],
   [5360,1290,147,338,'GARDEROBE','awning'],[4580,1990,427,108,'BOOTSVERLEIH','gable'],
   [5550,856,270,125,'VILLA SEEROSE','pagoda'],[5470,533,300,113,'AQUARIUM','glass'],
   [3720,1254,440,142,'FISCHHALLE','market'],[3810,1641,330,115,'BAD CAFÉ','patio'],
   [2480,-1280,620,487,'MESSE ARENA','arena'],[3160,-1240,250,366,'FORUM','glass'],
   [2980,-1900,330,286,'MESSE NORD','saw'],[2330,-1880,240,300,'RANG 4','tower'],
   [2980,-393,396,245,'MESSEHOTEL','tower'],[475,-1198,456,226,'BERGBAHN','gable'],
   [659,-1900,352,202,'WEINGUT','solar'],[1440,-1302,344,258,'ROSENHOF','garden'],
   [1435,-1936,301,115,'BELLEVUE','patio'],[5410,-1950,361,300,'WASSERWERK','reservoir'],
   [5510,-1270,242,295,'WALDHAUS','gable'],
   [4550,-531,358,255,'GLACE AM FLUSS','patio'],[4100,-1940,135,348,'WERFT','cargo']
 ];
 const palette=['#bb6546','#657f77','#ceb271','#96704c','#975649','#507a84','#788059','#a5826c','#526579'];
 function district(p){
   const area=MC.Region.zone(p);if(area)return area;
   if(p.y<0)return p.x<2000?'Rosenhang':p.x<4040?'Messepark':'Sihlauen';
   return p.x>=3200?'Seebad Ost':p.y>=1880?'Hafen':p.y>1120?'Werkhof':p.x>=1600?'Bahnhof':'Markt'
 }
 function river(y){return 4790+112*Math.sin((y+340)*.004)}
 function water(x,y,r){
   if(x>7920-r&&x<8960+r&&y>2015-r&&y<2081+r)return true;
   if(y< -2900&&Math.hypot((x-2490)/(232+r),(y+3260)/(168+r))<1)return true;
   return y< -657&&y> -2400&&Math.abs(x-river(y))<64+r&&
     ![-2120,-1410,-1040,-660].some(a=>Math.abs(y-a)<(a===-1040?69:87)-r)
 }
 let template;
 function build(s){
   if(template){s.buildings=template.map(b=>({...b}));return}
   const a=s.buildings;
   for(const b of a)b.style=styles[b.name]||'gable';
   const add=(x,y,w,h,name,style)=>a.push({x,y,w,h,name,style,type:style==='tower'?'apartments':style==='glass'?'mall':'shop',metro:true});
   for(const [x,y,w,h,name,style] of landmarks){
     add(x,y,w,h,name,style)
   }
   // Small groups of houses around shared gardens. Leave orchards and river banks open.
   const xs=[400,1200,2000,2800,3570,4370,5200,6060],ys=[-2120,-1410,-660,0,360,1120,1880];
   let n=0;
   for(const [i,x] of xs.entries())for(const [j,y] of ys.entries()){
     if((x<3200&&y>=0)||x===6060||y===1880||x>=4370&&y<0)continue;
     for(let k=0;k<4;k++){
       const X=x+136+(k%2)*307+(j*53+i*11)%45,Y=y+147+Math.floor(k/2)*261+(i*27+j*31)%38;
       const w=155+(k*89+j*17)%95,h=125+(i*13+k*47)%87;
       if(Y+h>ys[j+1]-123||X+w>xs[i+1]-110)continue;
       if(a.some(b=>b.x<X+w+50&&b.x+b.w>X-50&&b.y<Y+h+45&&b.y+b.h>Y-45))continue;
       let fits=true;
       for(let p=X-38;p<X+w+80;p+=30)for(let q=Y-38;q<Y+h+66;q+=30)if(MC.Layout.asphalt(s,p,q,10))fits=false;
       if(!fits)continue;
       const list=x<2000?['gable','garden','solar','pagoda']:['tower','gable','garden','patio','solar','glass'];
       add(X,Y,w,h,'',list[(n++ +i+j)%list.length])
     }
   }
   // Each local street has a different setback. Reserve its pedestrian approaches.
   const promenades=[[3130,-770],[4630,1670],[3840,952],[5300,-1020],[4900,1705],[4650,-670]];
   for(let i=0;i<3400;i++){
     const X=95+(i*1517)%6070,Y=-2290+((i*863)%4350);
     if(X<3200&&Y>-215||X>4240&&Y<0&&X<5500||X<2050&&Y<0&&i%4)continue;
     if(promenades.some(([x,y])=>Math.abs(x-X-72)<205&&Math.abs(y-Y-57)<154))continue;
     const w=84+i*31%87,h=73+i*37%67;
     if(a.some(b=>b.x<X+w+43&&b.x+b.w>X-43&&b.y<Y+h+55&&b.y+b.h>Y-55))continue;
     let free=true;
     for(let dx=-24;dx<w+44;dx+=20)for(let dy=-24;dy<h+44;dy+=20)if(MC.Layout.asphalt(s,X+dx,Y+dy,14))free=false;
     if(free)add(X,Y,w,h,'',['gable','garden','solar','patio','tower','gable','awning'][i%7])
   }
   MC.Region.init(s);
   a.forEach((b,i)=>{
     const stair=steps.find(([x,y])=>x===b.x&&y>b.y&&y<b.y+b.h);
     if(stair)b.stepY=stair[1];
     b.color=palette[(i*5+Math.floor(b.x/47))%palette.length];b.height=b.style==='tower'?82:b.style==='arena'?55:b.style==='awning'?18:25+(i*17)%30})
 }
 function init(g){
   const s=g.s,map=s.oldTown?s.offmap:s;
   s.assets.outings??=[];s.townVersion=40;
   if(!map.buildings.some(b=>b.region)){
     map.buildings=map.buildings.filter(b=>!b.metro);
     build(map);
     template??=map.buildings.map(b=>({...b}))
   }
   for(const [x,y,kind] of [[450,-1284,'aid'],[1000,-1410,3],[2190,-1410,'vest'],[3180,-655,'ammo'],[4370,-270,2],[5200,-910,'cash'],[5030,-1410,'aid'],[4030,361,1],[4450,1120,'aid'],[4670,1811,'ammo'],[5650,1120,'cash'],[5800,2190,4]]){
     if(!map.pickups.some(q=>q.x===x&&q.y===y))map.pickups.push({x,y,kind,wait:0})
   }
   if(!s.oldTown)for(const v of s.cars){
     if(!v.active||v.traffic||v.type===8||v.id===s.player.inCar||v.x<3200&&v.y>=0)continue;
     if(!g.isClear(v.x,v.y,v.radius))Object.assign(v,g.safePlace(v,v.radius))
   }
 }
 function nodes(s){
   if(s.oldTown)return [];
   return routes.filter(r=>r[0]).flatMap(([,x,y,z])=>routes.filter(([v,b,l,h])=>!v&&x>=l&&x<=h&&b>=y&&b<=z).map(([,a])=>({x,y:a})))
 }
 return {minY,maxY,width,height,steps,bays,routes,bends,stops,covers,district,water,river,init,nodes}
}
})(typeof window==='undefined'?module.exports:window);
