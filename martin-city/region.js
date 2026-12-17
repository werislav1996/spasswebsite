/* Survey for the northern pass and the eastern shore. Coordinates in the old town stay local. */
(function(root){
'use strict';
root.installRegion=function(MC){
 const fleet=[
 // name, handling, body, paint, parking, heading, speed, steering, acceleration, length, width
 ['Gelenkbus',7,'artBus','#cf8035',3300,-2009,0,238,3.2,2.35,95,41],
 ['Abschleppwagen',6,'tow','#e9ad3e',6688,675,90,293,3.9,3.2,101,41],
 ['Kipper',6,'tipper','#c16939',7638,697,90,246,3.6,2.8,95,42],
 ['Kleinroller',0,'scooter','#73b4a3',6920,1228,0,302,7.7,5.7,42,19],
 ['Familienvan',2,'shuttle','#577d93',5470,-2768,0,316,4.4,3.8,83,39],
 ['Sportcoupé',4,'coupe','#bb4631',2500,-2770,0,466,5.9,5.5,73,34],
 ['Wohnmobil',7,'camper','#e4ddba',8510,1770,180,258,3.4,2.7,104,43],
 ['Hoftraktor',6,'tractor','#6f8748',7580,-2228,180,176,3.55,2.3,67,40],
 ['Betonmischer',6,'mixer','#9dafa9',8620,469,0,240,3.4,2.6,100,42],
 ['Kehrmaschine',5,'sweeper','#df823e',8960,951,90,173,5.1,3.2,66,34],
 ['Glacewagen',5,'ice','#e9c780',7360,1990,0,269,4,3,82,39],
 ['Bergtaxi',3,'alpine','#e1b449',1040,-2988,180,348,5.1,4.3,78,36],
 ['Helvetia L',1,'luxury','#253e48',5450,1000,0,391,4.15,3.85,89,39],
 ['Quartierstreife',8,'patrol','#e8e5d5',2170,256,180,368,5.35,4.65,76,36]
 ];
 for(const [i,[name,family,body,color,x,y,deg,max,turn,acc,len,w]] of fleet.entries()){
   const id=i+21;
   MC.models.push({id,name,family,body,color,x,y,deg,max,turn,acc,len,w,bike:id===24,seats:id===24||id===30?1:id===21?28:id===25?6:3,
     tail:id===21?81:id===28?76:0})
 }
 const roads=[
  [1,400,-3600,-2120,109],[1,2000,-3600,-2120,123],[1,3570,-3600,-2120,138],
  [1,6060,-3600,-2120,146],[1,6800,-3600,2190,138],[1,7850,-2890,2190,128],[1,9070,-3600,2190,150],
  [0,-3600,400,9070,119],[0,-2890,400,9070,139],
  [0,-2120,6060,9070,122],[0,-1410,6060,9070,115],[0,-660,6060,9070,136],
  [0,360,6060,9070,143],[0,1120,6060,9070,125],[0,1880,6060,9070,134],[0,2190,6060,9070,92],
  [1,7290,-1410,360,96],[1,8390,-2120,-660,103],[1,8340,1120,1880,88],
  [0,-115,7850,9070,99],[0,1520,6800,7850,93],[1,2800,-3600,-2890,94]
 ];
 const bends={
   v400:[[-3540,-2990,205],[-2810,-2230,-173]],v2000:[[-3530,-2990,-215],[-2770,-2220,192]],
   v3570:[[-3500,-3020,-78]],v6060:[[-3510,-2950,112]],
   v6800:[[-3520,-3000,214],[-2800,-2220,-125],[-2040,-1500,109],[-1310,-775,-92],[-550,259,-170],[433,1040,52]],
   v7850:[[-2790,-2220,187],[-1335,-742,-93],[-520,-205,92],[443,1010,-112],[1580,1810,43]],
   v9070:[[-3490,-2990,-191],[-2750,-2240,105],[-2060,-1485,220],[-1350,-760,-169],[441,1000,132],[1200,1820,-125]],
   'h-3600':[[510,1080,-204],[1120,1860,183],[3700,5880,-148],[6990,8940,-158]],
   'h-2890':[[530,920,151],[1190,1910,-177],[2860,3500,74],[7000,7680,203],[8050,8990,-240]],
   'h-2120':[[6910,7760,-25],[8500,9000,129]],'h-1410':[[6140,6650,-124],[7370,7740,85]],
   'h-660':[[6160,6730,121],[8530,8990,111]],h360:[[6160,6710,-75]],
   h1120:[[6880,7740,-134],[8460,8970,82]],h1880:[[6110,6700,-65],[7070,7520,-90],[7930,8270,-70]],h2190:[[6880,7760,95],[7970,8990,-34]]
 };
 const places=[
   ['Passhöhe',1180,-3600,'Berghaus','Stube',978,-3292,314,181,'lodge'],
   ['Flugplatz',4930,-2890,'Terminal','Ankunft',4580,-3280,647,215,'terminal'],
   ['Auenhof',7850,-1410,'Hofladen','Hofmarkt',7430,-1770,287,214,'barn'],
   ['Güterbahnhof',7850,360,'Stellwerk','Disposition',8020,519,316,174,'depot'],
   ['Seedorf',8500,1880,'Bootshaus','Hafenbüro',8430,1450,338,263,'marina']
 ].map(([label,x,y,name,desk,X,Y,w,h,style],i)=>({label,x,y,id:'visit'+i,name,desk,X,Y,w,h,style,door:{x:X+w/2,y:Y+h+34}}));
 const stops=places.map(({label,x,y})=>({label,x,y}));
 const zone=p=>p.y< -2400?(p.x<3250?'Passhöhe':p.x<6800?'Flugplatz':'Auenhof'):p.x<6400?null:p.y< -590?'Auenhof':p.y<1050?'Güterbahnhof':'Seedorf';
 const shelter=[[330,-2750,200,250],[2950,-3670,320,140],[8550,263,230,194]];
 const pockets=[
   ['dairy-2',94,469,0,'POST'],['dairy',214,469,0,'MILCH'],['stalls',904,1018,180,'MARKT'],['wharf',2878,2160,90,'FÄHRE'],
   ['ranks-2',2942,2168,90,'TAXI'],['ranks',2910,2035,90,'TAXI'],['hotel',1877,904,90,'TAXI'],['green',1305,-1600,90,'BUS'],
   ['peak',1512,-2939,0,'POST'],['lido',4760,1916,0,'KURZ'],['freight',8140,253,0,'GUT'],
   ['gate',4560,-2780,0,'FLUG'],['vine',852,-1434,0,'HOF'],['camp',8770,1982,0,'CAMP']
 ];
 function bays(bay){
   for(const m of MC.models.slice(21))bay('fleet-'+m.id,m.x,m.y,m.deg,m.tail?208:130,56,1,'P');
   for(const [key,x,y,a,sign] of pockets)bay('stop-'+key,x,y,a,110,48,1,sign)
 }
 function init(s){
   const reserved=[...pockets.map(([,x,y])=>({x,y})),...MC.models.slice(21),...places.map(p=>p.door)];
   const add=(x,y,w,h,name,style)=>s.buildings.push({x,y,w,h,name,style,type:'shop',metro:true,region:4});
   for(const p of places)add(p.X,p.Y,p.w,p.h,p.name.toUpperCase(),p.style);
   const skins={
    Passhöhe:['lodge','gable','solar'],Flugplatz:['glass','saw','terminal'],
    Auenhof:['barn','gable','garden','solar'],Güterbahnhof:['cargo','saw','garage','tower'],Seedorf:['gable','patio','garden','awning','marina']
   };
   const counts={};
   for(let i=0;i<7200;i++){
     const x=95+i*1867%9210,y=-3880+i*979%5870,area=zone({x,y});
     if(!area||x<6400&&y> -2640||x>3750&&x<6000&&y< -3040||x>8070&&x<8960&&y> -140&&y<300)continue;
     if((counts[area]||0)>=({Passhöhe:14,Flugplatz:13,Auenhof:20,Güterbahnhof:24,Seedorf:28})[area])continue;
     const w=91+i*47%114,h=76+i*31%78;
     if(x+w>9420||y+h>2275||reserved.some(p=>p.x>x-150&&p.x<x+w+150&&p.y>y-120&&p.y<y+h+120))continue;
     if(s.buildings.some(b=>x+w+43>b.x&&b.x+b.w+43>x&&y+h+42>b.y&&b.y+b.h+42>y))continue;
     let ok=true;
     for(let u=x-38;ok&&u<x+w+58;u+=24)for(let v=y-38;v<y+h+58;v+=24)if(MC.Layout.asphalt(s,u,v,9)){ok=false;break}
     if(!ok)continue;
     const types=skins[area];counts[area]=(counts[area]||0)+1;
     add(x,y,w,h,'',types[(counts[area]+i)%types.length])
   }
   s.buildings.forEach((b,i)=>{b.uid='b'+b.x+'_'+b.y;if(!b.name&&b.region)b.lot=i})
 }
 function room(g){
   const s=g.s;if(s.oldTown||s.player.inCar)return;
   return places.find(p=>MC.distance(s.player,p.door)<63)
 }
 return {roads,bends,places,stops,zone,shelter,pockets,bays,init,room}
}
})(typeof window==='undefined'?module.exports:window);
