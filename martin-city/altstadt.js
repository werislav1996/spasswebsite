/* Seequartier · local coordinates, independent of the 3200 × 2400 main map. */
(function(root){
'use strict';
const width=1600,height=1200,shore=1090,PI=Math.PI;
const gates=[
 {id:'north',label:'Nordbrücke',main:{x:90,y:360},old:{x:1500,y:300}},
 {id:'south',label:'Südbrücke',main:{x:90,y:1120},old:{x:1500,y:850}},
 {id:'ferry',label:'Autofähre',main:{x:2800,y:2320},old:{x:1160,y:1030}}
];
const point=(id,x,y,label)=>({id,x,y,label});
const places={
 market:point('market',345,424,'Marktplatz'),fountain:point('fountain',495,467,'Stadtbrunnen'),
 tramWest:point('tramWest',415,627,'Tram · Markt'),tramEast:point('tramEast',1070,627,'Tram · Arkaden'),
 exhibition:point('exhibition',910,979,'Oldtimerschau'),promenade:point('promenade',451,1007,'Seepromenade'),
 ferry:point('ferry',1160,1030,'Autofähre'),classic:point('classic',1100,221,'Oldtimer')
};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function world(){
 const roads={vertical:[190,800,1360],horizontal:[300,560,850],width:138,passages:[]};
 const buildings=[];
 function house(x,y,w,h,name,color,type='shop'){buildings.push({x,y,w,h,name,color,type})}
 house(38,45,69,164,'P','#75594b');
 house(283,40,192,169,'ZUNFTHAUS','#8c5544');
 house(487,34,220,171,'HOTEL RIGI','#626654');
 house(884,36,167,158,'ZÜRI BÄCKT','#905343');
 house(1064,44,196,144,'POST','#a07542');
 house(1444,42,121,157,'KINO','#7b5248');
 house(31,391,75,81,'BADI','#75594b');
 house(491-31,408-29,62,58,'Brunnen','#8a9586','fountain');
 house(616,380,96,94,'ZUNFT','#70473d');
 house(884,376,395,106,'SEEGALERIE','#96614c','arcades');
 house(1442,383,126,94,'BANK','#635d57');
 house(37,641,69,126,'UHR','#756353');
 house(287,652,203,118,'CAFÉ LIDO','#874c41');
 house(542,652,166,118,'KÄSEREI','#83654a');
 house(885,654,145,116,'RADHAUS','#9c6548');
 house(1084,652,195,118,'WIRTSHAUS','#745644');
 house(1031,687,53,29,'Wochenmarkt','#cc8b47','market');
 house(1444,648,121,112,'ZOLL','#7b4e3f');
 house(41,935,78,73,'P','#526b6b');
 house(590,934,119,80,'BISTRO','#725646');
 house(1464,930,96,77,'SEE','#6f6150');
 const pedestrians=[];
 function local(role,x,y,color,offset=0){
   pedestrians.push({id:310+pedestrians.length,role,x,y,color,offset,homeX:x,homeY:y,step:0,angle:0,scared:0,down:0})
 }
 const colors=['#ab7452','#557970','#936360','#537087','#b8964d','#746383'];
 for(let i=0;i<12;i++){
   const q=[[327,380],[382,383],[557,443],[584,394],[958,499],[1152,498],[1240,504],[966,957],[274,1001],[535,969],[780,1015],[1298,1001]][i];
   local('local',...q,colors[i%colors.length],i)
 }
 for(const id of ['tramWest','tramEast'])for(let i=0;i<3;i++)local(id,places[id].x-53+i*42,609,colors[i+(id==='tramWest'?0:3)],i);
 return {roads,buildings,pedestrians,pickups:[]}
}
function tramOpen(s,id){
 const tram=s.oldTransit?.tram;
 return !!tram&&tram.stop===id&&tram.door>.75
}
// The two terminals share a 16-second timetable, offset by half a trip.
function ferry(time,old=false){
 const t=(time*2+(old?16:0))%32;
 const arrival=t<8?0:t<16?(t-8)/8:t<24?1:(32-t)/8;
 return {phase:t,offset:arrival*arrival*(3-2*arrival),ramp:clamp(Math.min(t,8-t)/.75,0,1),open:t>=.75&&t<=7.25}
}
function ferryOpen(s){return ferry(s.time,s.oldTown).open}
function initTransit(s){
 if(!s.oldTransit?.tram?.direction){
   s.oldTransit={tram:{x:415,y:560,direction:1,speed:0,stop:'tramWest',door:0,dwell:0,blocked:0},
     bikes:[{x:742,y:322,dir:1},{x:860,y:796,dir:-1}]}
 }
 return s.oldTransit
}
function tick(game,dt){
 const s=game.s,{tram,bikes}=initTransit(s);
 for(const b of bikes){
   // Cyclists wait at the line when a tram occupies the junction.
   const crossing=(560-b.y)*b.dir,approach=Math.abs(b.x-tram.x)<182;
   if(crossing>42&&crossing<53&&approach||distance(s.player,b)<32)continue;
   b.y+=b.dir*dt*77;
   if(b.y<265||b.y>846)b.dir*=-1
 }
 if(tram.stop){
   tram.speed=0;tram.dwell+=dt;
   tram.door=clamp(Math.min(tram.dwell-.22,5.9-tram.dwell)*1.75,0,1);
   if(tram.dwell>=6.3){tram.door=0;tram.stop=null;tram.dwell=0}
   return
 }
 const end=tram.direction===1?'tramEast':'tramWest';
 const delta=Math.abs(places[end].x-tram.x);
 const obstructs=v=>{
   const dx=(v.x-tram.x)*tram.direction,r=v.radius||13;
   return Math.abs(v.y-560)<r+23&&dx>-12&&dx<105+r
 };
 const waiting=obstructs(s.player)||s.cars.some(c=>c.active&&obstructs(c))||bikes.some(obstructs);
 if(waiting){
   tram.speed=0;tram.blocked+=dt;
   if(tram.blocked>=4){
     // Back to the last platform if a vehicle has been left across the line.
     tram.direction*=-1;tram.blocked=0
   }
   return
 }
 tram.blocked=0;
 tram.speed=Math.min(145,tram.speed+90*dt,Math.sqrt(190*delta));
 tram.x+=tram.direction*Math.min(delta,tram.speed*dt);
 if(delta<1){
   tram.x=places[end].x;tram.stop=end;tram.speed=0;tram.direction*=-1
 }
}
function walk(game,v,dt){
 if(!['local','tramWest','tramEast'].includes(v.role))return false;
 const s=game.s,tram=initTransit(s).tram;
 let x=v.homeX,y=v.homeY,speed=32;
 if(v.scared>0){
   v.scared=Math.max(0,v.scared-dt);speed=88;
   const a=Math.atan2(v.y-s.player.y,v.x-s.player.x);
   x=v.x+Math.cos(a)*20;y=v.y+Math.sin(a)*20
 }else if(v.role==='local'){
   x+=Math.sin(s.time*.46+v.offset)*24;
   y+=Math.cos(s.time*.57+v.offset)*11
 }else if(tram.stop===v.role&&tram.door>0){
   // A pair of exchanged riders meet at each of the three doors.
   const z=clamp((tram.dwell-.8-v.offset*.21)/3.9,0,1);
   const u=1-Math.abs(2*z-1);
   x=places[v.role].x+(v.offset-1)*52;
   y=v.homeY+(565-v.homeY)*u;
   speed=65
 }
 const d=Math.hypot(x-v.x,y-v.y);
 if(d>1){
   const length=Math.min(d,speed*dt);
   v.angle=Math.atan2(y-v.y,x-v.x);v.step+=length*.14;
   game.moveBody(v,length*Math.cos(v.angle),length*Math.sin(v.angle),10)
 }else v.step=0;
 return true
}
const ink='#19252a',ivory='#f5e4bf',red='#b44332',gold='#dea958';
function brush(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
 const line=(x,y,a,b,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
 const poly=(points,c)=>{g.fillStyle=c;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill()};
 const label=(x,y,text,n=12,c=ivory)=>{
   g.font='bold '+n+'px Consolas,monospace';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y)
 };
 function plaque(x,y,text,n=12){
   const w=text.length*n*.63+20;
   rect(x-w/2,y-n*.82,w,n*1.67,ink);rect(x-w/2+2,y+n*.8-2,w-4,2,gold);label(x,y-1,text,n)
 }
 return {rect,circle,line,poly,label,plaque}
}
function paintDistrict(g,s){
 const {rect,circle,line,poly,label,plaque}=brush(g);
 let seed=821;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 // Prepaint the paving, roofs, tracks and arcade only once for each viewport.
 rect(0,0,width,shore,'#746c60');
 for(let j=0;j<shore;j+=10)for(let i=j%20?-10:0;i<width;i+=20){
   const tone=rand();
   rect(i,j,19,9,tone<.2?'#938676':tone<.7?'#8c8171':'#867963')
 }
 window.MC.Urban.ground(g,s);
 for(let i=0;i<12000;i++)rect(rand()*width,rand()*shore,rand()*4+1,1.4,i%2?'#111a1e2c':'#f1e9da26');
 // Two covered walkways and their recessed doorways.
 for(const b of s.buildings){
   const {x,y,w,h,color,name,type}=b;
   if(type==='fountain'||type==='market')continue;
   const ring=window.MC.Layout.outline(b),inkwork=window.MC.Urban;
   inkwork.path(g,ring,true,10,11);inkwork.fill(g,'#291f1c65');
   g.save();inkwork.path(g,ring,true);inkwork.stroke(g,ink,6);g.clip();
   rect(x-3,y-3,w+6,h+6,ink);rect(x,y,w,h,'#d2b78c');
   const low=y+h-29;
   rect(x+2,y+2,w-4,h-33,color);
   poly([[x+1,y+1],[x+w-1,y+1],[x+w-1,low],[x+w*.82,(y+low)/2],[x+w*.2,(y+low)/2]],'#f9da9b20');
   const gap=Math.min(w*.2,44),ridge=(y+low)/2;
   for(let j=y+4;j<low;j+=6){
     line(x+2,j,x+w-2,j,'#291a1b55',1.5);line(x+2,j+1,x+w-2,j+1,'#f2c99a44')
   }
   line(x+gap,ridge,x+w-gap,ridge,'#271b17',4);
   line(x+gap,ridge-2,x+w-gap,ridge-2,'#d9a878',2);
   for(const k of [0,1]){
     const px=x+k*w;line(px,y,px+(k?-gap:gap),ridge,'#3b3129',3);line(px,low,px+(k?-gap:gap),ridge,'#dbaa79',2)
   }
   if(w>110){
     rect(x+21,y+21,19,24,'#0e141a5e');rect(x+15,y+15,19,24,'#c0987d');
     rect(x+18,y+17,13,18,'#352822');
     for(let j=x+50;j<x+w-20;j+=46){
       rect(j,y+18,24,17,'#251f1c');rect(j+2,y+20,20,12,'#82928f');rect(j+12,y+20,2,12,'#322a26')
     }
   }
   if(name==='UHR'||name==='KINO'||name==='BANK'){
     const cx=x+w/2,cy=y+(h-30)/2,r=Math.min(38,w*.39,(h-33)*.43);
     for(let j=0;j<8;j++){
       const a=j*PI/4,b=a+PI/4;
       poly([[cx,cy],[cx+Math.cos(a)*r,cy+Math.sin(a)*r],[cx+Math.cos(b)*r,cy+Math.sin(b)*r]],j%2?'#588576':'#365d50')
     }
     circle(cx,cy,6,gold)
   }else if(name==='CAFÉ LIDO'||name==='WIRTSHAUS'){
     rect(x+3,y+4,w-6,52,'#695e45');
     for(let j=x+22;j<x+w-8;j+=40){circle(j+4,y+32,18,ink);circle(j,y+28,18,ivory);circle(j,y+28,12,red);circle(j,y+28,4,ivory)}
   }else if(name==='POST'){
     rect(x+26,y+19,w-52,52,gold);
     line(x+26,y+19,x+w/2,y+56,ink,4);line(x+w-26,y+19,x+w/2,y+56,ink,4)
   }
   const awning=type==='arcades'?'#836c4f':color;
   for(let j=x+4;j<x+w-17;j+=21){
     rect(j,low+6,17,20,'#4d382c');rect(j+2,low+8,12,14,'#f3ce84');
     rect(j+7,low+7,2,16,'#6a4737')
   }
   for(let j=x;j<x+w-8;j+=9)rect(j,low-3,9,10,Math.floor((j-x)/9)%2?awning:ivory);
   if(type==='arcades'){
     rect(x,y+h-22,w,25,'#423b32');
     for(let j=x+8;j<x+w-18;j+=40){
       circle(j+14,y+h-3,14,'#c5b08c');rect(j,y+h-3,28,6,'#c5b08c');
       rect(j-8,y+h-21,7,26,ivory)
     }
   }
   g.restore();inkwork.path(g,ring,true);inkwork.stroke(g,'#d2b78c',2);
   plaque(x+w/2,type==='arcades'?y+32:low-16,name,w<125?10:14)
 }
 // A clock tower at the guildhall and striped Swiss shop flags.
 rect(338,47,77,79,'#663c32');rect(344,51,65,68,'#dbc092');
 circle(376,85,28,ink);circle(376,85,25,'#f6e3b9');
 for(let i=0;i<12;i++)circle(376+Math.cos(i*PI/6)*21,85+Math.sin(i*PI/6)*21,1.7,ink);
 for(const [x,y] of [[282,195],[1260,165],[708,715],[1263,444]]){
   line(x-1,y+4,x-1,y+33,ink,3);rect(x,y+4,23,21,red);
   rect(x+9,y+7,5,15,ivory);rect(x+4,y+12,15,5,ivory)
 }
 for(const x of [326,392,585]){
   rect(x-23,360,46,21,'#302720a0');
   for(let i=0;i<7;i++)rect(x-25+i*7,351,7,21,i%2?ivory:x===392?'#497668':red);
   for(let j=-18;j<22;j+=9)circle(x+j,376,4,x===326?'#ae4126':'#d6a442')
 }
 for(const x of [480,511,535]){
   circle(x,965,13,'#45383294');circle(x-2,962,13,x===511?ivory:red);
   line(x-13,962,x+9,962,'#97654b',1.3);line(x-2,951,x-2,974,'#97654b',1.3)
 }
 // Protected rail corridor and platform edging.
 rect(0,535,1600,50,'#4a4a438d');
 for(let x=0;x<1600;x+=12)rect(x,539,5,42,'#302d27a5');
 for(const y of [547,573]){
   rect(0,y-3,width,7,'#292c2c');rect(0,y-1,width,3,'#bdb6a4')
 }
 for(const x of [164,781,1344])for(let j=0;j<7;j++)rect(x+j*9,531,4,58,'#ece2bd65');
 for(const id of ['tramWest','tramEast']){
   const {x}=places[id];
   rect(x-94,591,188,22,'#b0ad9c');rect(x-94,591,188,4,'#f3c966');
   rect(x-98,482,196,29,'#224c4c');rect(x-96,483,192,4,'#749886');
   label(x,497,id==='tramWest'?'2   MARKT':'2   ARKADEN',14);
   rect(x+79,574,7,39,ink);circle(x+82,572,11,'#e1c158');label(x+82,572,'T',15,ink)
 }
 plaque(1100,179,'CLASSIC • P',11);
 for(let x=0;x<width;x+=40){
   rect(x,1074,38,10,'#dbbd91');rect(x,1084,39,6,'#45382d');
   if(x%200===0){circle(x+7,1074,7,ink);circle(x+7,1074,4,'#747a71')}
 }
 // The through route is 138 units wide. Buses should skirt both alleys.
 for(const x of [242,855,1414])for(const y of [248,801]){
   rect(x-46,y-10,94,20,'#254d49');label(x,y,'← BUS →',13);
 }
 for(let j=0;j<6;j++)rect(1031+j*9,687,9,29,j%2?'#c34c35':ivory);
 plaque(1057,670,'MARKT · ZU',10)
}
function gatesArt(g,view,game,old){
 const {rect,line,circle,label,plaque,poly}=brush(g),s=game.s;
 for(const gate of gates){
   const pos=old?gate.old:gate.main,{x,y}=pos;
   if(!view.visible(x,y,350))continue;
   if(gate.id!=='ferry'){
     g.save();g.translate(x,y);
     if(!old)g.scale(-1,1);
     for(let i=-60;i<100;i+=9)rect(i,-67,8,134,'#6c6558');
     for(const k of [-1,1]){
       rect(-61,k*66-3,166,7,'#314a51');
       for(let j=-60;j<96;j+=24){
         rect(j,k*66-7,9,14,'#21353b');circle(j+4,k*66,3,'#f3c873')
       }
       for(let j=-45;j<80;j+=32){
         line(j,k*26-9,j+9,k*26,gold,4);line(j+9,k*26,j,k*26+9,gold,4)
       }
     }
     g.restore();
     plaque(x,y-53,old?'MARTIN CITY →':'← ALTSTADT',13);
     plaque(x,y+49,gate.label.toUpperCase(),10);continue
   }
   const trip=ferry(s.time,old),dy=old?shore:2394;
   g.save();g.translate(x,dy);
   for(let j=-96;j<96;j+=12)rect(j,-34,11,44,'#735947');
   for(const k of [-1,1]){
     rect(k*70-6,-47,13,124,'#433931');
     for(let j=-46;j<80;j+=14)rect(k*70-6,j,13,12,'#9a7752');
     circle(k*70,68,5,ink);circle(k*70,68,3,'#fac46b')
   }
   if(trip.offset<.98){
     // Enter from the lake on a shallow angle. At rest the bow meets the ramp.
     g.save();g.translate(-trip.offset*364,trip.offset*96+39);
     rect(-116,-30,232,65,'#12272c');
     poly([[-119,-11],[-96,-33],[96,-33],[119,-11],[119,26],[-119,26]],ivory);
     rect(-111,-12,222,33,'#526968');rect(-109,-26,218,9,red);
     rect(-50,-21,100,45,'#594e3f');
     for(let j=-44;j<45;j+=11)rect(j,-20,8,43,'#8d8066');
     for(const side of [-1,1]){
       rect(side*79-23,-8,46,26,'#1f3841');rect(side*79-21,-6,42,22,ivory);
       for(let j=-16;j<14;j+=10)rect(side*79+j,-3,7,10,'#2d454a');
       circle(side*114,14,4,side<0?'#ef7450':'#73c69d')
     }
     label(0,2,'MS TED',14);g.restore();
     if(trip.ramp>0){
       rect(-42,-25,84,46*trip.ramp,'#807967');
       for(let j=-37;j<38;j+=9)rect(j,-25,3,46*trip.ramp,'#cec5a0');
     }
   }
   const destination=old?'HAFEN':'ALTSTADT';
   plaque(0,-39,trip.open?'AN BORD · '+destination:'FÄHRE · '+destination,12);
   for(const k of [-1,1])circle(k*85,-38,5,trip.open?'#78dda8':'#ffb83c');
   g.restore()
 }
}
let backdrop;
function draw(g,view,game,layer){
 const s=game.s,transit=s.oldTransit,m=view.still?0:s.time;
 const {rect,line,circle,label,plaque,poly}=brush(g);
 g.save();
 if(layer==='street'){
   if(!backdrop){
     backdrop=document.createElement('canvas');backdrop.width=width;backdrop.height=height;
     paintDistrict(backdrop.getContext('2d'),s)
   }
   g.drawImage(backdrop,0,0);
   if(view.cy+view.h/view.zoom/2>shore){
     rect(0,shore,width,height-shore,'#2c505c');
     for(let i=0;i<240;i++){
       const x=(i*113)%width+Math.sin(m+i)*5,y=shore+((i*53)%111);
       if(view.visible(x,y,48))rect(x,y,8+(i*7)%28,1.6,i%4?'#6e909455':'#debe8466')
     }
     for(let i=0;i<6;i++){
       const x=240+i*112,y=1142+9*Math.sin(i*1.5)+2*Math.sin(m+i);
       rect(x,1084,13,79,'#8b7152');poly([[x+19,y-21],[x+30,y-6],[x+30,y+23],[x+8,y+23],[x+8,y-6]],ivory);
       rect(x+12,y-2,14,19,i%2?'#985041':'#536d83')
     }
   }
   if(view.visible(376,85)){
     const h=s.time/52+2;
     line(376,85,376+Math.sin(h)*14,85-Math.cos(h)*14,ink,4);
     line(376,85,376+Math.sin(12*h)*19,85-Math.cos(12*h)*19,red,2)
   }
   if(view.visible(491,408)){
     circle(495,415,35,'#413b3166');circle(491,408,34,'#4b504b');circle(491,408,30,'#c7be9d');circle(491,408,26,'#4b8185');
     for(let j=0;j<7;j++){
       const a=j*2*PI/7,r=18+2*Math.sin(j+m*4);
       const x=491+Math.cos(a)*r,y=408+Math.sin(a)*r;
       circle(x,y,4,'#90bfd4');line(491,399,x,y,'#d2edeccc',1.8)
     }
     circle(491,405,9,'#8c7961');circle(491,400,6,'#efda90');
   }
   for(const b of transit?.bikes||[]){
     rect(b.x-2,b.y-17,4,34,ink);rect(b.x-7,b.y+9*b.dir,14,3,ink);
     circle(b.x,b.y,8,'#b88a49');circle(b.x,b.y+b.dir*4,5,'#e5d7b7')
   }
   for(const x of [718,880])for(const y of [520,596]){
     rect(x-7,y-7,14,14,ink);
     const t=transit?.tram;
     circle(x,y,4.5,t&&Math.abs(t.x-800)<165?'#ff6238':'#88d9a6')
   }
   if(s.tour?.id==='lack'){
     // The market stall owns the same collision strip in both map versions.
     // Temporary detour boards are outside the carriageway.
     for(const side of [-1,1]){
       rect(1040,702+side*17,35,5,'#533626');
       for(let j=0;j<4;j++)rect(1042+j*9,702+side*17,4,5,gold)
     }
     plaque(1092,511,'UMFAHRUNG →',13);
     plaque(1322,745,'↓ SEE',13);
     plaque(1268,906,'← SCHAU',13);
     for(let j=0;j<6;j++)circle(1036+j*8,704,4,j%2?'#8d4d23':'#dfbf68')
   }
   gatesArt(g,view,game,true)
 }else if(layer==='above'&&transit){
   const tram=transit.tram,{x,y,door}=tram;
   if(view.visible(x,y,152)){
     g.translate(x,y);
     rect(-80,-16,169,49,'#25221f69');rect(-85,-22,170,44,ink);rect(-83,-20,166,40,red);
     rect(-77,-18,154,36,ivory);
     for(const k of [-1,1]){
       rect(k*76-4,-15,8,30,'#2a4249');
       rect(k*23-14,-11,28,22,'#857968');rect(k*23-12,-9,24,18,'#bfafa0');
       for(let j=-7;j<=8;j+=5)rect(k*23-9,j,18,2,'#615c55');
       for(const side of [-1,1])circle(k*82,side*15,3,k===tram.direction?'#fff7bd':'#ff7552')
     }
     for(let j=-2;j<=2;j+=2){
       const a=j*26;rect(a-10,12,20,9,ink);
       rect(a-10-8*door,12,9,9,red);rect(a+1+8*door,12,9,9,red);
       if(door>.5)rect(a-7,19,14,4,'#f7c761')
     }
     rect(-6,-8,12,16,ink);label(0,0,'2',14);
     if(tram.blocked>.35)plaque(0,-38,'BIM · BIM!',12)
   }
 }
 g.restore()
}
const Altstadt={width,height,shore,gates,places,world,tramOpen,tick,walk,draw,ferry,ferryOpen,initTransit,gatesArt};
if(typeof module!=='undefined'&&module.exports)module.exports=Altstadt;
else (root.MC=root.MC||{}).Altstadt=Altstadt
})(typeof window!=='undefined'?window:globalThis);
