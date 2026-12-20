/* The edge list drives collision, the 3D shell, doors and the pause map.
   Coordinates are [x,z], clockwise on the north-up map. */
(function(root){
'use strict';
const outlines=[
  [[-34,-20],[-32,-25],[-28,-29],[-22,-31],[-13,-31],[-11,-27],[-11,-17],[-16,-13],[-27,-13],[-34,-15]],
  [[-8,-26],[1,-28],[9,-25],[9,-17],[5,-13],[-5,-13],[-8,-16]],
  [[12,-26],[25,-32],[32,-29],[36,-23],[29,-14],[19,-14],[12,-18]],
  [[-31,-7],[-26,-9],[-16,-9],[-13,-6],[-13,2],[-18,2],[-18,7],[-28,7],[-31,3]],
  [[-6,-8],[6,-8],[8,-5],[11,-1],[11,5],[8,8],[4,9],[-4,9],[-9,8],[-11,5],[-11,-3]],
  [[17,-10],[28,-10],[33,-5],[33,4],[29,9],[21,9],[17,6],[13,6],[13,0],[19,0]],
  [[-34,11],[-18,11],[-18,16],[-12,16],[-12,24],[-16,28],[-29,28],[-34,23]],
  [[-7,12],[7,12],[10,15],[10,24],[8,27],[4,29],[-4,29],[-8,27],[-10,24],[-10,16]],
  [[13,16],[21,12],[30,12],[36,16],[36,22],[31,27],[24,30],[17,30],[13,26]],
  [[-52,2],[-49,-4],[-44,-5],[-37,-5],[-37,23],[-43,24],[-51,18],[-54,10]],
  [[-52,-18],[-47,-23],[-37,-23],[-37,-8],[-48,-8],[-52,-12]],
  [[39,16],[46,16],[49,19],[49,23],[44,25],[39,23]],
  [[39,-4],[47,-4],[51,1],[50,9],[46,12],[39,12]]
];
const centers=[[-21,-21],[0,-20],[23,-22],[-22,-1],[0,0],[23,1],[-23,20],[0,20],[22,21],[-42,8],[-44,-15],[44,20],[44,4]];
const center=r=>({x:centers[r][0],z:centers[r][1]});
const outdoor=r=>r===0||r===2||r===8||r===9;
const floors=[2.4,2.4,2.4,0,0,0,0,0,.55,0,1.2,.55,0];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const gateSpecs=[
  // from, to, first jamb centre, second jamb centre, clear width, lock
  [7,6,-10,20,-12,20,3.6], [6,3,-23,11,-23,7,4.8], [3,4,-13,-.5,-11,-.5,3.4],
  [7,8,10,21,13,21,5.8], [8,5,24,12,24,9,4.2], [5,4,13,3,11,3,3.5],
  [7,4,0,12,0,9,6,'power'], [4,1,0,-8,0,-13,3.8,'power'],
  [1,0,-8,-21,-11,-21,3.2,'power'],[1,2,9,-21,12,-21,3.8,'power'],
  [0,3,-21,-13,-21,-9,3.6,'return'],[2,5,24,-14,24,-10,3.6,'return'],
  [6,9,-34,17.7,-37,17.7,2.8], [9,3,-37,0,-31,0,3.2,'return'],
  [9,10,-42,-5,-42,-8,3.4],[10,0,-37,-17.5,-34,-17.5,3,'return'],
  [8,11,36,20.5,39,20.5,2.5],[11,12,42,16,42,12,3],
  [12,5,39,-.5,33,-.5,2.8,'return']
];
const gates=[],corridors=[],edges=[],windows=[],sites=[],props=[];
gateSpecs.forEach(([r,to,x,z,X,Z,width,lock=''],i)=>{
  const dx=Math.sign(X-x),dz=Math.sign(Z-z),length=Math.hypot(X-x,Z-z);
  const g={r,to,i,kind:'door',x,z,dx,dz,width,length,lock,face:Math.atan2(-dx,-dz)};
  edges.push([r,to]);corridors.push(g);
  gates.push(g,{...g,r:to,to:r,x:X,z:Z,dx:-dx,dz:-dz,face:Math.atan2(dx,dz)});
});
const bounds=outlines.map(poly=>{
  const xs=poly.map(q=>q[0]),zs=poly.map(q=>q[1]);
  return {x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
});
function inside(r,x,z){
  const b=bounds[r];
  if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)return false;
  const poly=outlines[r];let yes=false;
  for(let j=poly.length-1,i=0;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;
  }
  return yes;
}
function passage(x,z,pad=0){
  for(const g of corridors){
    const u=(x-g.x)*g.dx+(z-g.z)*g.dz;
    if(u>=-pad&&u<=g.length+pad&&Math.abs((x-g.x)*g.dz-(z-g.z)*g.dx)<=g.width/2)return g;
  }
}
function roomAt(x,z){
  for(let r=0;r<outlines.length;r++)if(inside(r,x,z))return r;
  const g=passage(x,z);
  return !g?-1:(x-g.x)*g.dx+(z-g.z)*g.dz<g.length/2?g.r:g.to;
}
// The rear balcony shares x/z with the stalls. Only the two foot landings
// connect the layers. The walkable polygons below the deck stay independent.
const gallery={inner:5.55,outer:7.55,foot:-2.5,front:4.45,back:7.25,rise:3.95};
function stair(x,z,pad=0){
  const g=gallery,a=Math.abs(x);
  return z>=g.foot&&z<g.front+pad&&a>g.inner-pad&&a<g.outer+pad;
}
function balcony(x,z,pad=.32){
  const g=gallery,a=Math.abs(x);
  return z>=g.foot&&z<=g.back-pad&&a<=g.outer-pad&&(z>=g.front+pad||a>=g.inner+pad);
}
function nextLayer(p,x,z){
  if(p.upper)return z>=gallery.foot;
  return p.z<gallery.foot&&stair(x,z);
}
function altitude(p){return height(p.z,p.x,p.upper)+(p.lift||0)}
function height(z,x=0,upper=false){
  if(upper)return gallery.rise*clamp((z-gallery.foot)/(gallery.front-gallery.foot),0,1);
  if(z>=1.55&&z<=8&&Math.abs(x)<=8)return clamp(Math.min((Math.abs(x)-2.15)*.48,(z-1.55)*.48,(8-Math.abs(x))*.9,(8-z)*.9),0,1.2);
  const g=passage(x,z);
  if(g)return floors[g.r]+(floors[g.to]-floors[g.r])*((x-g.x)*g.dx+(z-g.z)*g.dz)/g.length;
  return floors[roomAt(x,z)]||0;
}
// Split perimeter segments at the openings. All wall normals point inwards.
const walls=outlines.map((poly,r)=>{
  const segments=[];
  poly.forEach(([x,z],i)=>{
    const [X,Z]=poly[(i+1)%poly.length],len=Math.hypot(X-x,Z-z),tx=(X-x)/len,tz=(Z-z)/len;
    function segment(lo,hi){
      if(hi-lo<.01)return;
      segments.push({x:x+lo*tx,z:z+lo*tz,tx,tz,len:hi-lo,face:Math.atan2(-tz,tx)});
    }
    const doors=gates.filter(g=>g.r===r&&Math.abs(g.dx-tz)<.001&&Math.abs(g.dz+tx)<.001&&
      Math.abs((g.x-x)*tz-(g.z-z)*tx)<.001&&(g.x-x)*tx+(g.z-z)*tz>=0&&(g.x-x)*tx+(g.z-z)*tz<=len);
    const at=g=>(g.x-x)*tx+(g.z-z)*tz;
    let from=0;
    for(const g of doors.sort((a,b)=>at(a)-at(b))){
      segment(from,at(g)-g.width/2);from=at(g)+g.width/2;
    }
    segment(from,len);
  });
  return segments;
});
function contains(r,x,z,pad){
  if(!inside(r,x,z))return false;
  for(const w of walls[r]){
    const dx=x-w.x,dz=z-w.z;
    if(Math.abs(dx*w.tz-dz*w.tx)>=pad)continue;
    const t=clamp(dx*w.tx+dz*w.tz,0,w.len);
    if((dx-t*w.tx)**2+(dz-t*w.tz)**2<pad*pad)return false;
  }
  return true;
}
// Attach each fixture to its actual wall, including diagonal balcony edges.
function mount(r,edge,t,kind,id=0){
  const poly=outlines[r],[x,z]=poly[edge],[X,Z]=poly[(edge+1)%poly.length];
  const len=Math.hypot(X-x,Z-z),dx=(Z-z)/len,dz=(x-X)/len;
  const offset=kind==='window'?.11:kind==='wall'?.14:kind==='box'?.78:kind==='cable'?1.3:.67;
  const obj={r,kind,id,x:x+(X-x)*t-dx*offset,z:z+(Z-z)*t-dz*offset,dx,dz,face:Math.atan2(-dx,-dz)};
  if(kind==='window'){
    // Measure the opening on its wall segment, between any door jambs.
    const along=w=>(obj.x-w.x)*w.tx+(obj.z-w.z)*w.tz;
    const wall=walls[r].find(w=>Math.abs(dx-w.tz)<.001&&Math.abs(dz+w.tx)<.001&&
      Math.abs((obj.x-w.x)*w.tz-(obj.z-w.z)*w.tx+offset)<.001&&along(w)>0&&along(w)<w.len);
    const at=along(wall);
    obj.half=Math.min(1.1,at-.15,wall.len-at-.15);
    obj.ledge=r===6?.42:r===3?.26:.135;
    obj.id=windows.length;windows.push(obj);
  }else sites.push(obj);
}
const placement=[
  [7,0,.13,'wall',18],[7,0,.87,'perk'],[7,5,.23,'refill'],[7,5,.78,'phone'],
  [6,7,.78,'wall',19],[6,0,.2,'perk',1],[6,5,.76,'phone',1],[6,5,.24,'trap'],[6,2,.5,'wall',20],
  [8,3,.22,'wall',21],[8,0,.48,'perk',2],[8,6,.5,'phone',2],[8,5,.4,'wall',22],
  [3,7,.51,'wall',23],[3,1,.16,'reel'],[3,5,.52,'wall',24],[3,2,.45,'box'],
  [5,2,.15,'wall',25],[5,5,.5,'reel',2],[5,2,.85,'wall',26],[5,9,.52,'box'],
  [4,0,.13,'power'],[4,0,.87,'perk',3],[4,7,.44,'wall',27],[4,5,.35,'trap',1],
  [0,0,.48,'reel',1],[0,7,.85,'perk',4],[0,6,.54,'snow'],[0,3,.44,'box'],
  [1,0,.5,'upgrade'],[1,1,.48,'music'],[1,3,.5,'wall',28],
  [2,0,.72,'cable'],[2,5,.5,'wall',29]
];
placement.forEach(a=>mount(...a));
for(const [r,edge,t] of [[7,1,.5],[7,3,.5],[7,7,.5],[7,9,.5],[6,7,.15],[6,6,.55],[8,2,.5],[8,4,.5],
  [3,8,.74],[3,4,.5],[5,1,.5],[5,3,.4],[4,1,.5],[4,2,.66],[4,8,.48],[4,10,.56],
  [0,2,.48],[0,8,.5],[1,5,.5],[1,2,.12],[2,1,.5],[2,3,.48],[9,6,.48],[10,0,.53],[11,2,.45],[12,1,.52]])mount(r,edge,t,'window');
function prop(r,x,z,w,d,kind,h=1,angle=0){props.push({r,x,z,w,d,kind,h,angle})}
prop(7,-3.45,20.4,2.7,2.4,'kiosk',2.65,-.18);
prop(7,4.6,18.1,3.3,1.15,'seats',1.05,.26);
for(const k of [-1,1]){
  for(const z of [-3.6,-1.65,.45])prop(4,k*(3.58+z*.13),z,3.32,1.18,'seats',1.05,k*.11);
  prop(1,k*3.4,-20,2,2.6,'projector',2.25);
}
prop(6,-26.1,19.35,1.6,6.3,'bar');prop(6,-23.2,21.83,4.35,1.38,'bar');
prop(6,-17.6,24,2.8,1.35,'seats',1.05,-.28);
prop(3,-25,-1,2.7,4.9,'shelf',2.55,-.38);prop(3,-18.4,-4.1,3.7,1.4,'bench');
prop(5,25.8,-1,3.4,4.75,'motor',2.18);prop(5,25.7,-5.4,2.6,1.42,'pipe',2.45);
prop(8,26,22.9,4.35,2.65,'cabin',3.1,.4);
prop(0,-27.6,-22.5,3.3,1.22,'seats',1.05,.58);prop(0,-15.7,-19,3.9,1.2,'seats',1.05,-.39);
prop(2,26.7,-21.7,1.32,5.3,'cargo',1.4,.51);prop(2,19.2,-21.8,1.5,3.8,'cargo',1.4,.51);
prop(9,-45.9,8,3.2,6.8,'fountain',1.05,0);
prop(9,-40.4,11.8,3.1,.8,'seats',1.05,.28);
prop(10,-48,-15.2,3,1,'seats',1.05,.21);
prop(10,-40.65,-15.2,2.7,1,'seats',1.05,-.12);
prop(11,45,17,2.7,1.1,'wash',1.12);
prop(11,43,24.1,5.4,2.2,'stalls',2.32);
prop(12,43.55,-3.71,7.54,.44,'lockers',2.7);
prop(12,47.4,6.6,2.6,1.4,'bench',1.2,.18);
const cabinets=sites.filter(s=>['perk','upgrade','power','cable','refill','box','music','snow','trap'].includes(s.kind));
const blocks=outlines.map((_,i)=>[...props,...cabinets].filter(o=>o.r===i).map(o=>{
  const w=o.w||({upgrade:3.68,box:2.66,cable:4.9}[o.kind]||1.68);
  return {...o,hw:w/2,hd:o.d?o.d/2:o.kind==='cable'?1.1:.61,cos:Math.cos(o.angle||o.face||0),sin:Math.sin(o.angle||o.face||0)};
}));
function blocker(r,x,z,pad,solid,boxRoom,elevation=1.28){
  for(const o of blocks[r]){
    if(o.kind==='box'&&r!==boxRoom||!solid&&o.h<=elevation)continue;
    const a=x-o.x,b=z-o.z;
    if(Math.abs(a*o.cos-b*o.sin)<o.hw+pad&&Math.abs(b*o.cos+a*o.sin)<o.hd+pad)return o;
  }
}
const free=(...args)=>!blocker(...args);
const minX=Math.min(...bounds.map(b=>b.x0))-2,minZ=Math.min(...bounds.map(b=>b.z0))-2;
const stride=Math.max(...bounds.map(b=>b.x1))-minX+3,rows=Math.max(...bounds.map(b=>b.z1))-minZ+3;
const layerSize=stride*rows;
const cell=(x,z,upper=false)=>(upper?layerSize:0)+(Math.round(z)-minZ)*stride+Math.round(x)-minX;
const gridPos=i=>({x:i%stride+minX,z:Math.floor((i%layerSize)/stride)+minZ,upper:i>=layerSize});
// REX_THRESHOLD_BLEND — metres from the first jamb, independent of facing.
// Keep roomAt, walk, height and the navigation graph strictly discrete.
const surfaces=['snow','wood','metal','concrete','tile','concrete','tile','tile','concrete','snow','carpet','tile','lino'];
const treads=[
  ['carpet','terrazzo'],['tile','concrete'],['concrete','carpet'],['carpet','metal'],['metal'],['metal','carpet'],
  ['carpet'],['wood'],['metal'],['wood','metal'],['metal'],['metal'],['tile','concrete'],['concrete'],
  ['concrete','carpet'],['metal'],['concrete','tile'],['tile','lino'],['lino','concrete']
];
function treadAt(g,fraction){
  const pair=treads[g.i];
  return fraction>=.5&&pair.length>1?pair[1]:pair[0]
}
function threshold(m){
  const p=m.player,r=m.room;
  let a=r,b=r,u=0,material=surfaces[r],gate=null;
  if(!p.upper)for(const g of corridors){
    if(g.r!==r&&g.to!==r)continue;
    const x=p.x-g.x,z=p.z-g.z,d=x*g.dx+z*g.dz,side=Math.abs(x*g.dz-z*g.dx);
    const lead=Math.min(1.15,3.2/g.length);
    if(d< -lead||d>g.length+lead||side>g.width/2||!m.pass(g))continue;
    const t=clamp((d+lead)/(g.length+2*lead),0,1);
    a=g.r;b=g.to;u=t*t*(3-2*t);gate=g;
    // Ease the preview away at the wall edge outside the navigable lane.
    const edge=clamp((g.width/2-side)/.31,0,1);
    if(d<0)u*=edge;
    if(d>g.length)u=1-(1-u)*edge;
    if(d>=0&&d<=g.length)material=treadAt(g,d/g.length);
    if((g.i===2||g.i===5)&&d>g.length&&d<=g.length+.98&&side<g.width/2-.085)material='carpet';
    break;
  }
  if(r===7&&p.z>=12&&(Math.abs(p.x)<2.81&&p.z<17.24||p.x>=-10&&p.x< -7.9&&Math.abs(p.z-20)<1.68))material='carpet';
  if(r===4&&p.z>=3.12&&p.z<=9&&Math.abs(p.x)<2.08)material='carpet';
  if(r===4&&Math.abs(p.x)>2.15&&Math.abs(p.x)<8&&p.z>=1.55&&p.z<8)material='wood';
  if(p.upper)material='wood';
  const mix=(x,y)=>x+(y-x)*u,weight=id=>mix(+(a===id),+(b===id));
  return {a,b,u,gate,material,mix,weight,outside:mix(+outdoor(a),+outdoor(b))};
}
root.RexFloor={threshold,treadAt,treads,surfaces,gallery,stair,balcony,nextLayer,altitude,layerSize,blocker,outlines,center,outdoor,floors,dist,clamp,edges,gates,corridors,inside,passage,roomAt,height,walls,contains,free,windows,sites,props,cell,gridPos,stride,rows};
})(typeof window==='undefined'?module.exports:window);
