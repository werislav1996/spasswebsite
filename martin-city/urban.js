/* Static cartography for both districts. Curbs and overlays share the road survey. */
(function(MC){
'use strict';
const L=MC.Layout,pi=Math.PI,tau=pi*2;
MC.inspectStreets=new URLSearchParams(location.search).has('strassen');
function path(g,points,closed=false,dx=0,dy=0){
 g.beginPath();for(const p of points)g.lineTo(p.x+dx,p.y+dy);if(closed)g.closePath()
}
function stroke(g,color,w){g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function fill(g,color){g.fillStyle=color;g.fill()}
function line(g,x,y,u,v,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);stroke(g,c,w)}
function oval(g,x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,tau);fill(g,c)}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function label(g,x,y,v,size,c){g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.font='bold '+size+'px Arial';g.fillText(v,x,y)}
function island(g,x,y,rx,ry,seed){
 oval(g,x+2,y+4,rx+5,ry+5,'#222e2e99');oval(g,x,y,rx+4,ry+4,'#bfb498');
 oval(g,x,y,rx+1,ry+1,'#303f37');oval(g,x,y,rx,ry,'#596949');
 const count=Math.max(1,Math.floor(Math.max(rx,ry)/22));
 for(let j=0;j<count;j++){
   const t=2*(j+.5)/count-1,a=x+(rx>ry?rx*t:0),b=y+(ry>rx?ry*t:0);
   oval(g,a+4,b+5,17,16,'#1b2d28aa');
   for(let k=0;k<9;k++){
     const p=a+Math.cos(k*2.4+seed)*10,q=b+Math.sin(k*2.4+seed)*8;
     oval(g,p,q,10,10,['#334e3d','#415f45','#536b42'][k%3]);oval(g,p-3,q-4,6,5,'#8fa15b65')
   }
   oval(g,a-2,b-2,10,9,'#687f4c')
 }
}
function plaza(g,s){
 if(s.oldTown){
   // Fan of contrasting cobbles around the fountain and a diagonal cut through the square.
   for(let r=152;r>=44;r-=12){
     g.beginPath();g.arc(491,407,r,.12,pi-.14);stroke(g,r%24>10?'#6c5c4e':'#b6a488',11);
     g.setLineDash([1,13]);stroke(g,'#4a433a99',11);g.setLineDash([])
   }
   for(const [x,y,a,b] of [[315,468,17,32],[659,495,26,11],[116,856,11,29],[1253,951,41,14]])island(g,x,y,a,b,x);
   return
 }
 // Broad pedestrian apron at the market with a skewed access lane.
 path(g,[{x:448,y:763},{x:1131,y:773},{x:1104,y:1091},{x:486,y:1067}],true);fill(g,'#645b50');
 for(let i=0;i<31;i++)line(g,491,780+i*9,1109,790+i*9,'#938572',7);
 g.beginPath();g.moveTo(400,734);g.bezierCurveTo(704,822,896,747,1200,805);stroke(g,'#c2b8a3',51);stroke(g,'#595858',44);
 g.beginPath();g.moveTo(659,785);g.bezierCurveTo(524,800,582,965,490,1118);stroke(g,'#b5a98d',59);stroke(g,'#505452',51);
 for(const [x,y,a,b] of [[180,524,47,16],[202,580,23,16],[563,495,27,14],[710,488,57,15],[1068,804,18,29],[1002,1015,36,12],[610,1026,19,12],[1104,1540,17,39],[1882,758,16,45],[3025,1236,70,18],[1500,1273,57,14],[2875,2077,14,33]])island(g,x,y,a,b,y);
 // Bus and taxi loop across the north face of the station.
 g.beginPath();g.moveTo(2000,355);g.bezierCurveTo(2165,378,2110,485,2250,485);
 g.lineTo(2520,485);g.bezierCurveTo(2657,480,2646,369,2800,360);
 stroke(g,'#242c2e',85);stroke(g,'#c5bda8',79);stroke(g,'#515758',69);
 // Forecourt, garage apron and angled quays.
 for(const [x,y,w,h] of [[2027,1230,109,560],[2120,1421,532,76],[1840,1238,114,514],[2210,1965,357,96]]){
   rect(g,x,y,w,h,'#5c5f5b');for(let n=10;n<w;n+=35)line(g,x+n,y,x+n,y+h,'#44464066',1)
 }
 const edge=[{x:0,y:2346},{x:278,y:2346},{x:392,y:2367},{x:903,y:2367},{x:1050,y:2357},{x:1710,y:2357},{x:1870,y:2358},{x:2190,y:2358},{x:2370,y:2357},{x:2650,y:2355},{x:2790,y:2360},{x:3000,y:2360},{x:3200,y:2342}];
 path(g,[...edge,{x:3200,y:2400},{x:0,y:2400}],true);fill(g,'#304a54');
 path(g,edge);stroke(g,'#202e32',12);stroke(g,'#93785a',7);g.setLineDash([17,5]);stroke(g,'#beb293',3);g.setLineDash([]);
 for(let i=0;i<114;i++){const x=i*29%3200,y=2370+(i*47%30);line(g,x,y,x+13,y,'#9fbdc444',2)}
}
function streets(g,s,map=false){
 const old=s.oldTown,roads=L.roads(s),r=s.roads,grid=r.width/2;
 g.save();g.lineJoin='round';
 for(const [extra,c] of map?[[0,'#71756c']]:[[18,'#424843'],[14,'#b4ae98'],[5,'#222b2c'],[0,old?'#494d4d':'#43494a']]){
   for(const road of roads){
     path(g,road.points);stroke(g,road.kind==='passage'&&!map?'#505656':c,road.width+extra)
   }
   for(const x of r.vertical)for(const y of r.horizontal){
     if(old&&y===560)continue;
     const radius=old?25:38,e=grid+extra/2;
     for(const sx of [-1,1])for(const sy of [-1,1]){
       g.save();g.translate(x,y);g.scale(sx,sy);g.beginPath();g.moveTo(e-1,e-1);
       g.lineTo(e+radius,e-1);g.quadraticCurveTo(e,e,e-1,e+radius);g.closePath();fill(g,c);g.restore()
     }
   }
 }
 if(map){g.restore();return}
 for(const road of roads){
   if(road.kind==='tram')continue;
   const v=road.vertical,cross=roads.filter(q=>q.vertical!==v&&road.axis>=q.start&&road.axis<=q.end).map(q=>q.axis);
   if(road.oneway){
     for(let x=road.start+136;x<road.end-80;x+=184){
       const y=road.axis,dir=road.oneway;
       line(g,x-15*dir,y,x+14*dir,y,'#e7d7a1',4);
       for(const sign of [-1,1])line(g,x+1*dir,y+sign*10,x+14*dir,y,'#e7d7a1',4)
     }
     continue
   }
   for(let a=road.start+9;a<road.end-10;a+=36){
     if(cross.some(t=>Math.abs(t-a-10)<grid+35))continue;
     const p=L.point(road,a),q=L.point(road,Math.min(a+20,road.end));
     line(g,p.x,p.y,q.x,q.y,'#d5c693ab',2);
     for(const sign of [-1,1]){
       const k=(road.width/2-9)*sign,b=L.point(road,a,k),d=L.point(road,Math.min(a+36,road.end),k);
       line(g,b.x,b.y,d.x,d.y,'#dad4b9a0',1.5)
     }
     if(Math.floor(a/36)%6===0){
       const b=L.point(road,a,road.width*.32);oval(g,b.x,b.y,7,7,'#2e3433');oval(g,b.x,b.y,5,5,'#626961');
       for(let j=-3;j<4;j+=3)line(g,b.x+j,b.y-4,b.x+j,b.y+4,'#303733',1)
     }
   }
 }
 for(const x of r.vertical)for(const y of r.horizontal){
   if(old&&y===560)continue;
   for(let i=0;i<4;i++){
     g.save();g.translate(x,y);g.rotate(i*pi/2);
     for(let j=-grid+13;j<grid-7;j+=14)rect(g,grid+11,j,14,7,old?'#dbbd72ad':'#c6c4adad');
     rect(g,grid+34,-grid+11,3,grid-15,'#d8d3baaf');g.restore()
   }
 }
 g.restore()
}
function bays(g,s){
 g.save();
 if(!s.oldTown){
   island(g,2330,454,63,12,4);
   for(const [x,w,tag] of [[2210,65,'TAXI'],[2460,87,'BUS']]){
     rect(g,x-w,518,w*2,17,'#273e41');rect(g,x-w,517,w*2,2,'#d6b466');
     label(g,x,527,tag+'  •  HB',11,'#f4e2b9')
   }
 }
 for(const b of L.bays){
   if(b.old!==!!s.oldTown)continue;
   const l=b.len/2,w=b.w/2;
   const near=L.nearest(s,b,true),side=Math.sign((near.y-b.y)*Math.cos(b.angle)-(near.x-b.x)*Math.sin(b.angle))||b.side;
   g.save();g.translate(b.x,b.y);g.rotate(b.angle);g.scale(1,side);
   const apron=Math.max(w+2,Math.min(w+30,near.d-(s.oldTown?69:80)+3));
   g.beginPath();g.moveTo(-l-19,apron);g.lineTo(-l-3,-w);g.quadraticCurveTo(-l,-w-5,-l+6,-w-5);
   g.lineTo(l-5,-w-5);g.quadraticCurveTo(l,-w-5,l+3,-w);g.lineTo(l+18,apron);
   fill(g,'#545c5b');stroke(g,'#343d3e',3);stroke(g,'#c5bca4',1);
   const color=b.use==='P'?'#dbdac2':'#e8be67';
   line(g,-l,-w+1,l,-w+1,color,2);
   for(const k of [-l,l])line(g,k,-w,k,w-1,color,2);
   g.setLineDash([7,6]);line(g,-l,w,l,w,color,1.5);g.setLineDash([]);
   g.scale(1,side);label(g,0,0,b.use,14,color);
   if(b.len>=96){
     const px=-l+7,py=-side*(w-3);g.translate(px,py);g.rotate(-b.angle);rect(g,-9,-9,18,18,'#e9e7d2');rect(g,-7,-7,14,14,'#305875');label(g,0,0,'P',12,'#f4efdc')
   }
   g.restore()
 }
 g.restore()
}
function ground(g,s){
 g.save();plaza(g,s);streets(g,s);bays(g,s);g.restore()
}
function debug(g,s){
 if(!MC.inspectStreets)return;
 g.save();
 for(const b of L.bays)if(b.old===!!s.oldTown){
   path(g,L.hull(b),true);stroke(g,'#86f4be',2)
 }
 for(const c of s.cars)if(c.active&&!c.traffic&&c.type!==8){
   path(g,L.hull(c,3),true);stroke(g,L.clear(s,c)?'#7bf9e0':'#ff583d',3)
 }
 g.restore()
}
MC.Urban={path,stroke,fill,ground,streets,debug};
})(window.MC);
