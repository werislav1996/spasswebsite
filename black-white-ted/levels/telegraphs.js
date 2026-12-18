// Ein einziges veränderliches Netz für Warnflächen, Taktzeichen und die
// bewegten Schneiden. Die Simulation hält die Weltkoordinaten der Kontakte.
const T=window.THREE, TAU=2*Math.PI,RED=[1,0,0],WHITE=[1,1,1],INK=[.003,.003,.003],PINK=[.35,0,0];
export function telegraphs(stage){
 let mesh,pos,col,n=0,floor;
 const capacity=24576;
 function init(){
  const geom=new T.BufferGeometry(),mat=new T.MeshBasicMaterial({
   transparent:true,opacity:.88,depthWrite:false,side:T.DoubleSide,vertexColors:true,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  mat.forceSinglePass=true;
  pos=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
  col=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position',pos);geom.setAttribute('color',col);
  mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;mesh.renderOrder=3;
  stage.root.add(mesh);stage.owned.add(geom);stage.owned.add(mat);
 }
 function paint(a,b,c,d,tint){
  if(n+6>capacity)return;
  for(const v of [a,b,c,a,c,d]){pos.setXYZ(n,...v);col.setXYZ(n++,...tint)}
 }
 function ground(x,z,y,lift=.11){
  const a={x,z,y};return [x,floor.height(a)+lift,z];
 }
 function zone(z,t,hot,owner){
  const {x,z:zz,r}=z,y=z.y??owner.y;
  if(!Number.isFinite(x+zz+y+r)||r<=0)return;
  const stroke=hot?WHITE:RED,accent=hot?RED:WHITE;
  const second=(z.n||1)>1;
  const width=hot?.135:.076;
  if(z.kind==='line'){
   const L=Math.hypot(z.x2-x,z.z2-zz)||.005;
   const dx=(z.x2-x)/L,dz=(z.z2-zz)/L;
   const pt=(u,v,h)=>ground(x+dx*u+dz*v,zz+dz*u-dx*v,y,h);
   const seg=Math.max(1,Math.ceil(L/.47));
   for(let j=0;j<seg;j++){
    const a=L*j/seg,b=L*(j+1)/seg;
    const mid={x:x+dx*(a+b)/2,z:zz+dz*(a+b)/2,y};
    if(!floor.free(mid,.01)||!floor.clear(z,mid,.01))break;
    for(const s of [-1,1]){
     const k=s*r,q=s*Math.max(0,r-width);
     paint(pt(a,k),pt(b,k),pt(b,q),pt(a,q),second&&j%2?INK:stroke);
    }
    const hi=hot?accent:j%3===0?INK:RED;
    if(hot||j%2===0){
     const w=Math.min(.42,r*.76),at=a+(b-a)*.30;
     for(const side of [-1,1])paint(pt(a,side*w),pt(at,side*w),pt(b,0),pt(b-(at-a),0),hi);
    }
   }
   const u=L*t;
   paint(pt(u,-r,.14),pt(u,r,.14),pt(u+.09,r,.14),pt(u+.09,-r,.14),accent);
   if(hot&&owner.variant==='checkout'){
    for(let i=0;i<5;i++){
     const h=.16+.23*i;
     paint(pt(0,0,h),pt(L,0,h),pt(L,0,h+.095),pt(0,0,h+.095),i%2?INK:RED);
    }
   }
   if(hot&&(owner.variant==='laserSweep'||owner.variant==='linkBeam')){
    const h=owner.variant==='linkBeam'?1.16:.56;
    paint(pt(0,0,h),pt(L,0,h),pt(L,0,h+.09),pt(0,0,h+.09),accent);
   }
   return;
  }
  const arc=z.kind==='arc',half=arc?(z.half??Math.PI):Math.PI;
  const sweep=2*half,begin=(z.yaw||0)-half,steps=Math.min(56,Math.max(12,Math.ceil(sweep*r*2.7)));
  const inner=z.inner||0;
  const polar=(a,r,h)=>ground(x+Math.sin(a)*r,zz+Math.cos(a)*r,y,h);
  const band=(a,b,u,v,c)=>paint(polar(a,u),polar(b,u),polar(b,v),polar(a,v),c);
  for(let i=0;i<steps;i++){
   const a=begin+sweep*i/steps,b=begin+sweep*(i+1)/steps;
   const [px,,pz]=polar((a+b)/2,r);
   if(!floor.clear(z,{x:px,y,z:pz},.025))continue;
   band(a,b,Math.max(0,r-width),r,second&&i%2?INK:stroke);
   if(i/steps<t)band(a,b,Math.max(0,r-.19),Math.max(.02,r-.115),accent);
   if(inner>.08)band(a,b,inner,inner+.075,stroke);
   if(hot||i%4===0||arc&&(i===0||i===steps-1))
    band(a,b,Math.max(inner,.02),r*.93,hot?i%3?RED:INK:second?INK:PINK);
  }
  // Ein oder zwei Balken kennzeichnen die Reihenfolge über dem Zielpunkt.
  if(!arc&&!inner&&r>.61&&!hot){
   const a=owner.yaw||0,c=Math.cos(a),s=Math.sin(a);
   const point=(u,v)=>ground(x+u*c+v*s,zz-u*s+v*c,y,.16);
   for(const u of second?[-.14,.14]:[0])
    paint(point(u-.075,-.34),point(u+.075,-.34),point(u+.075,.34),point(u-.075,.34),WHITE);
  }
  if(hot&&['rejects','hookLine','lob','mortar'].includes(owner.variant)){
   const h=owner.variant==='hookLine'?.7:.04;
   for(let i=0;i<10;i++){
    const a=TAU*i/10,b=TAU*(i+1)/10;
    band(a,b,0,.36,INK);
    for(let j=0;j<3;j++)paint(polar(a,.35,h+j*.21),polar(b,.35,h+j*.21),polar(b,.35,h+.21+j*.21),polar(a,.35,h+.21+j*.21),j===1?WHITE:RED);
   }
  }
 }
 stage.jobs.push(g=>{
  if(!g)return;
  n=0;floor=g.floor;
  if(g.phase==='play'&&g.player.hp>0){
   for(const e of g.enemies){
    const attack=e.state==='attack',m=e.plan||(!attack&&e.booking);
    if(e.deviceId!=null&&e.state==='windup'){
     const device=g.props.find(o=>o.id===e.deviceId&&o.active);
     if(device){
      if(!mesh)init();
      zone({kind:'ring',x:device.x,y:device.y,z:device.z,r:1.41,inner:1.12},e.t/e.duration,false,e);
     }
    }
    if(!m?.zones||e.hp<=0||!(e.state==='windup'||attack)||attack&&e.t>e.end)continue;
    if(!mesh)init();
    for(const z of m.zones){
     if(attack&&m.beats?.[z.n-1]!=null&&e.t>m.beats[z.n-1]+.15)continue;
     const live=attack&&!e.boss&&['wave','laserSweep','linkBeam'].includes(e.variant);
     zone(z,attack?1:Math.min(1,e.t/e.duration),live,e);
    }
    if(attack)for(const z of m.live||[])zone(z,1,true,e);
   }
   for(const s of g.shells||[]){
    if(!mesh)init();
    if(s.zone&&s.owner?.state!=='attack')zone(s.zone,1,false,s.owner||s);
   }
  }
  if(!mesh)return;
  mesh.visible=!!n;
  if(n){
   mesh.geometry.setDrawRange(0,n);
   for(const attr of [pos,col]){attr.clearUpdateRanges();attr.addUpdateRange(0,n*3);attr.needsUpdate=true}
  }
 });
}
