'use strict';
// Local coordinates in centimetres. Bore along -Z, grip directly under the origin.
// Bake the fixed parts of each joint together. The two slides, cylinder, pump,
// loader and other moving assemblies retain their own independent transforms.
House.armory = function(world){
  const {T,group}=world,pi=Math.PI;
  const black=0x141922,grip=0x292729,blue=0x354453,iron=0x57636a,nickel=0xb0b4b2,
    receiver=0x39414a,alloy=0x617784,bronze=0xa47438,
    gold=0xd3a14d,brass=0xf1c869,copper=0xad582b,red=0xd93723,cyan=0x59faff,lime=0xcfff49;
  const finishes=[
    new T.MeshPhongMaterial({vertexColors:true,specular:0x757d85,shininess:39}),
    new T.MeshPhongMaterial({vertexColors:true,specular:0x1e2127,shininess:7}),
    new T.MeshBasicMaterial({vertexColors:true})
  ];
  // Fine longitudinal brush marks and worn patches. Keep the game's random
  // stream (pellet spread and encounters) independent of cosmetic variation.
  const tile=document.createElement('canvas');tile.width=256;tile.height=256;
  const pen=tile.getContext('2d');
  pen.fillStyle='#ededed';pen.fillRect(0,0,256,256);
  for(let i=0;i<3800;i++){
    pen.fillStyle=i%3?'#24212629':'#ffffff99';
    pen.fillRect(i*67.383%256,Math.sin(i*322)*127+128,i%43+1,.3+i%4*.18);
  }
  for(let i=0;i<260;i++){
    pen.fillStyle=i%2?'#2f241e33':'#ffffff9e';
    pen.fillRect(i*162.764%256,Math.cos(i*55)*127+128,i%35+4,1.75);
  }
  const grain=new T.CanvasTexture(tile);grain.colorSpace=T.SRGBColorSpace;
  finishes[0].map=grain;finishes[0].bumpMap=grain;finishes[0].bumpScale=.045;
  // Plate only the metalwork. The grips, wood, sights, glowing cells, shells
  // and both players' gloves keep their original colours and materials.
  const plate=new Map([[blue,0xc48119],[iron,0xefad2d],[nickel,0xffdc79],
    [receiver,0xe7a124],[alloy,0xfaba36],[bronze,0xfaba36]]);
  const polished=finishes[0].clone();
  polished.specular.set(0xffdc88);polished.shininess=62;
  let gilded=false;
  const profile=new T.Shape();
  profile.moveTo(-.34,-.5);
  for(const [x,y] of [[.34,-.5],[.5,-.34],[.5,.34],[.34,.5],[-.34,.5],[-.5,.34],[-.5,-.34]])
    profile.lineTo(x,y);
  profile.closePath();
  const block=new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false}).translate(0,0,-.5);
  const round=new T.CylinderGeometry(.5,.5,1,16).rotateX(pi/2).toNonIndexed();
  const curved=new T.SphereGeometry(.5,12,8).toNonIndexed();
  const batches=new Map(),matrix=new T.Matrix4(),normal=new T.Matrix3(),point=new T.Vector3(),paint=new T.Color();
  function part(parent,shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,finish=0){
    const key=parent.id*3+finish;
    if(!batches.has(key))batches.set(key,{parent,finish,position:[],color:[],normals:[],uv:[]});
    const batch=batches.get(key),a=shape.attributes;
    matrix.makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(point.set(w,h,d)).setPosition(x,y,z);
    normal.getNormalMatrix(matrix);paint.set(gilded&&!finish?plate.get(color)??color:color);
    for(let i=0;i<a.position.count;i++){
      point.fromBufferAttribute(a.position,i);
      if(shape===block)batch.uv.push(point.z+.5,point.x*.46+point.y*.5+.5);
      else batch.uv.push(a.uv.getX(i),a.uv.getY(i));
      point.applyMatrix4(matrix);
      batch.position.push(point.x,point.y,point.z);
      point.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      batch.normals.push(point.x,point.y,point.z);
      batch.color.push(paint.r,paint.g,paint.b);
    }
  }
  const box=(p,...args)=>part(p,block,...args),tube=(p,...args)=>part(p,round,...args);
  const pad=(p,c,x,y,z,w,h,d,a=0,b=0,r=0)=>part(p,curved,c,x,y,z,w,h,d,a,b,r,1);
  const light=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d,0,0,0,2);
  function finish(){
    for(const b of batches.values()){
      const geo=new T.BufferGeometry();
      for(const [name,array,size] of [['position',b.position,3],['normal',b.normals,3],['uv',b.uv,2],['color',b.color,3]])
        geo.setAttribute(name,new T.Float32BufferAttribute(array,size));
      b.parent.add(new T.Mesh(geo,gilded&&!b.finish?polished:finishes[b.finish]));
    }
    batches.clear();gilded=false;
  }
  function screw(p,x,y,z,r=.48){
    tube(p,black,x,y,z,r,r,.2);box(p,nickel,x,y,z+.11,r*.64,.073,.07,0,0,.74);
  }
  function sight(p,z,y,w,color){
    box(p,black,0,y,z,w,.57,1.42);
    for(const s of [-1,1]){
      box(p,blue,s*w*.355,y+.36,z,w*.29,.84,1.12);
      light(p,0xfcffc3,s*w*.355,y+.36,z+.59,.27,.27,.1);
    }
    box(p,black,0,y,z+.768,w*.28,.39,.16);
    light(p,color,0,y,z+.871,w*.18,.13,.1);
  }
  function blade(p,z,y,color){
    box(p,black,0,y,z,.8,1,1.24);light(p,color,0,y+.23,z+.63,.44,.55,.14);
  }
  function ribs(p,c,z,y,w,h,n,gap){
    for(let i=0;i<n;i++)box(p,c,0,y,z-i*gap,w,h,gap*.46);
  }
  function bore(p,x,y,start,end,width,color){
    tube(p,color,x,y,(start+end)/2,width,width,start-end);
    tube(p,black,x,y,end+.88,width*1.12,width*1.12,1.62);
    tube(p,nickel,x,y,end+.12,width*1.14,width*1.14,.24);
  }
  // Leather shooting glove. The trigger finger pivots separately at the knuckle.
  function hand(root,side,accent){
    const palm=group(root,0,-5.92,.85),index=group(palm,side*2.05,1.38,-1.78);
    pad(palm,0x322c29,side*1.2,-.56,1.42,6.1,8.9,7,.43,side*.29,-side*.28);
    pad(palm,0x493934,side*2,-.8,2.9,5.1,6.9,4.9,.12,side*.19,-side*.54);
    for(let i=0;i<3;i++){
      pad(palm,grip,side*1.56,-i*1.72-.58,-1.05,3.72,2,5.72,-.11,-side*.32,-side*.14);
      pad(palm,0x493934,-side*.8,-i*1.72-.59,-2.64,4.6,1.99,3.27,-.16,0,-side*.12);
      pad(palm,0x3f3530,-side*1.81,-i*1.75-.48,-.74,2.2,1.89,3.91,-.13,side*.17);
      box(palm,0x756357,-side*2.89,-i*1.75-.42,-.78,.092,.142,2.01,-.11,side*.16,0,1);
      pad(palm,black,side*3,-i*1.53-.42,.55,1.55,1.76,2.3);
    }
    pad(index,0x453934,side*.33,.27,-1.19,1.78,1.85,4.75,.29,side*.2);
    pad(index,grip,-side*.96,.6,-3.12,3.7,1.72,1.96,.12,-side*.41);
    pad(palm,0x51423a,-side*1.72,1,1.86,2.96,3,6.36,.13,-side*.53,.2);
    pad(palm,grip,-side*2.9,1.03,-.52,2.08,2.32,3.6,.12,side*.06);
    box(palm,black,side*2.82,-1.4,4.55,4.14,4.95,1.74,.22,side*.36,-side*.56,1);
    for(let i=0;i<3;i++)box(palm,0x554740,side*(2.3+i*.52),-.37-i*.97,5.53,3.23,.42,.4,.24,side*.25,-side*.5,1);
    const arm=new T.Group();
    tube(arm,0x26343a,0,0,.49,10.3,9.63,1,0,0,0,1);
    tube(arm,0x15181c,0,0,.057,10.8,10,.115,0,0,0,1);
    tube(arm,accent,0,0,.114,10.87,10.1,.021);
    tube(arm,0x414647,0,0,.161,10.6,9.9,.045,0,0,0,1);
    for(let j=0;j<4;j++)tube(arm,0x1b282f,0,0,.23+j*.047,10.68,9.81,.021,.016,0,0,1);
    return {palm,index,arm,wrist:group(palm,side*3.74,-3.55,4.49)};
  }
  function gripFrame(root,side){
    box(root,black,0,-6.62,.87,3.61,10.8,5.17,-.26);
    for(const s of [-1,1])box(root,0x4a3729,s*1.73,-6.54,.84,.6,8.04,4.4,-.26,0,0,1);
    box(root,blue,0,-5.42,-4.31,1.41,.65,5.67);
    box(root,blue,0,-3.79,-6.76,1.32,3.43,.71,.16);
    box(root,gold,0,-3.46,-3.75,.65,2.57,.72,-.32);
    tube(root,black,side*1.94,-2.4,.61,.92,.92,.45,0,pi/2);
  }
  function mag(parent,large=false){
    const m=group(parent),w=large?4.1:3.2;
    box(m,iron,0,-7.3,0,w,10.78,large?6:4.6);
    box(m,black,0,-12.52,0,w+.93,1.41,large?6.5:5.5);
    for(let i=0;i<4;i++)tube(m,gold,0,-4-i*1.97,large?3.05:2.35,.57,.57,.18);
    tube(m,brass,0,-1.8,0,1.58,1.58,4.8);
    return m;
  }
  function pistol(r,dual){
    const {root,side}=r,c=dual?nickel:iron,len=dual?17:19;
    const slide=r.slide=group(root);
    box(root,black,0,-1.83,-6.86,4.32,2.43,19.8);
    box(root,blue,0,-1.57,-12.54,4.39,1.67,8.92);
    ribs(root,black,-10.5,-2.66,3.7,.61,5,1.18);
    bore(root,0,.31,-4,-len,2.57,black);
    box(slide,c,0,.51,-(len-3.8)/2,4.38,3.73,len+1.88);
    box(slide,blue,0,2.33,-6.81,2.92,.31,19.19);
    for(const s of [-1,1]){
      for(let j=0;j<7;j++)box(slide,black,s*2.152,.44,2.08-j*.63,.27,2.64,.32,-.25);
      box(slide,dual?gold:nickel,s*2.04,1.85,-8.31,.21,.21,15.17);
    }
    box(slide,black,0,2.46,-12.26,1.63,.12,5.34);
    for(let i=0;i<4;i++)box(slide,iron,0,2.53,-10.61-i*1.12,1.47,.14,.64);
    for(const s of [-1,1]){
      box(slide,blue,s*2.21,.27,-9.25,.125,1.23,6.46);
      box(slide,gold,s*2.29,.27,-7.39,.07,.53,.74);
      for(let j=0;j<3;j++)box(slide,nickel,s*2.29,.26,-8.42-j*.69,.073,.46,.23,-.26);
    }
    box(slide,black,0,2.48,-6.26,2.95,.28,5.86);
    box(root,nickel,0,2.58,-6.3,2.27,.35,5.28);
    box(slide,black,0,.39,2.97,3.44,2.95,.43);
    box(slide,blue,0,.43,3.23,2.62,2.32,.25);
    screw(slide,0,.58,3.39,.78);
    box(root,black,0,-1.3,3.41,4.58,.84,2.31);
    box(root,gold,-side*2.32,-.92,.24,.64,.45,3.61);
    sight(slide,1.47,2.65,3.7,red);blade(slide,-len+2.1,2.81,dual?0xffb632:0xff4f35);
    r.mag=mag(root);r.mag.rotation.x=-.26;
    r.tip=group(root,0,.31,-len);r.port=group(root,side*1.9,2.2,-5.9);
  }
  function support(parent,z,y,side){
    const palm=group(parent,-side*1.65,y,z);
    pad(palm,grip,-side*1.2,-1.57,1.8,7.8,5.7,9.33,.23,side*.32);
    pad(palm,0x51423a,-side*2.48,.35,.9,3.22,4.65,7.73,.49,side*.15);
    for(let i=0;i<4;i++){
      pad(palm,0x473933,side*2.8,-1.73,2.66-i*1.88,5.57,3.63,2.21,0,.1,side*.43);
      pad(palm,grip,side*4.65,.07,2.66-i*1.88,2.38,3.66,2.09,.08,.08,-side*.32);
    }
    pad(palm,black,-side*2.2,-3,3.91,7.5,6.9,5.5,.28,-side*.51);
    return group(palm,-side*2.4,-3,4.41);
  }
  function pumpGun(r){
    const {root,side}=r,pump=r.pump=group(root);
    box(root,receiver,0,-.92,-6,6.9,7.2,21);
    box(root,black,0,2.42,-5.81,4.9,.91,20.8);
    box(root,0x78412c,0,-2.55,4.04,6.65,5.39,3,.2);
    box(root,black,0,-.43,5.73,5.33,4.15,.55);
    screw(root,0,-.41,6.09,.93);
    bore(root,0,.72,-15,-46,3.74,blue);
    tube(root,iron,0,-3.67,-28,3.16,3.16,29.5);
    box(root,black,0,2.61,-30,1.81,.58,29);
    box(root,iron,0,-1.48,-39.84,4.33,8,1.41);
    blade(root,-43,3.19,0xff571a);sight(root,1.45,3.12,5.35,0xff981b);
    box(root,black,0,2.93,-8.46,4.89,.4,7.62);
    r.slide=group(root);
    box(r.slide,nickel,0,3.06,-8.33,4.04,.38,7.46);
    box(pump,0x8b4320,0,-3.53,-28,6.18,5.99,13.42);
    ribs(pump,0x562610,-22.4,-3.39,6.66,6.22,10,1.24);
    for(const s of [-1,1])box(pump,iron,s*2.12,-1.61,-19,.67,1.08,14.55);
    r.support=support(pump,-26,-4.75,side);
    for(let j=0;j<4;j++){
      const z=-2.68-j*2.56;
      tube(root,red,-side*3.94,-.38,z,2.16,2.16,5.68,pi/2);
      tube(root,brass,-side*3.94,2.13,z,2.24,2.24,1.16,pi/2);
      tube(root,copper,-side*3.94,2.76,z,.79,.79,.23,pi/2);
    }
    r.feed=group(root);tube(r.feed,red,0,0,0,2,2,6.2);tube(r.feed,brass,0,0,2.78,2.2,2.2,1.08);
    r.port=group(root,side*2.6,2,-8);r.tip=group(root,0,.72,-46);
  }
  function smg(r){
    const {root,side}=r;
    box(root,blue,0,-.4,-6.91,5.42,6.64,22.18);
    box(root,black,0,-.71,4.2,5.9,6.89,1.61);
    box(root,iron,0,-.25,5.01,4.93,5.52,.62);
    box(root,blue,0,-.18,5.36,4.12,4.81,.24);
    for(const s of [-1,1])screw(root,s*1.19,-1.53,5.57,.6);
    box(root,black,0,2.94,-6.08,4.41,1.04,18.59);
    ribs(root,iron,1.76,3.44,4.66,.45,13,1.28);
    r.slide=group(root);
    box(root,black,-side*2.71,1.1,-6.04,.29,1.94,13.44);
    box(r.slide,nickel,-side*2.84,1.1,-6.48,.38,1.38,7.85);
    tube(r.slide,black,-side*3.91,1.1,-5.32,1.32,1.32,3.14,0,pi/2);
    tube(r.slide,nickel,-side*5.35,1.1,-5.32,1.78,1.78,.77,0,pi/2);
    box(root,black,0,-4.3,-11,5.1,4.43,7.33,.19);
    r.mag=mag(root,true);r.mag.rotation.x=.19;
    bore(root,0,.32,-14,-31,3.12,iron);
    ribs(root,black,-17,.39,5.16,5.42,7,1.36);
    tube(root,blue,0,.32,-28.66,4.79,4.79,3.46);
    sight(root,1.28,3.99,4.33,red);blade(root,-23,3.11,0x90ffc7);
    r.support=support(root,-19,-2.85,side);
    r.port=group(root,side*2.57,1.68,-6);r.tip=group(root,0,.32,-31);
  }
  function revolver(r){
    const {root,side}=r;
    box(root,iron,0,-1.45,1,4.6,5.5,6.31);
    box(root,nickel,0,-3.01,-5.61,3.6,2.65,14.89);
    box(root,iron,0,3.13,-4.46,3.94,1.49,14.63);
    bore(root,0,1.64,-9,-29,4.22,nickel);
    box(root,nickel,0,-1.22,-19.05,3.89,3.85,18.21);
    box(root,blue,0,3.94,-15.78,2.68,.79,23.88);ribs(root,iron,-9,4.26,2.5,.47,7,2.39);
    sight(root,1.56,4.31,4.67,red);blade(root,-26.6,4.76,red);
    const crane=r.crane=group(root,0,-3.1,-4.92),drum=r.drum=group(crane,0,2.88,0);
    tube(drum,iron,0,0,0,8.7,8.7,7.9);
    tube(drum,blue,0,0,3.93,8.92,8.92,.47);
    tube(drum,nickel,0,0,4.27,2.43,2.43,.63);screw(drum,0,0,4.61,1.19);
    r.rounds=group(drum);
    for(let i=0;i<6;i++){
      const a=i*pi/3,x=Math.sin(a),y=Math.cos(a);
      tube(drum,blue,x*4.08,y*4.08,-.4,1.43,1.43,5.7);
      tube(drum,black,x*2.75,y*2.75,4.18,2.28,2.28,.32);
      tube(r.rounds,brass,x*2.75,y*2.75,4.42,1.97,1.97,.35);
      tube(r.rounds,copper,x*2.75,y*2.75,4.65,.78,.78,.13);
      tube(r.rounds,gold,x*2.75,y*2.75,1.97,1.59,1.59,4.7);
    }
    const hammer=r.hammer=group(root,0,.01,3.81);
    box(hammer,black,0,1.24,.52,1.66,4.44,1.67,.43);
    box(hammer,iron,0,2.54,1.65,2.13,.74,3.15,.32);
    ribs(hammer,black,2.99,2.97,2.15,.28,5,.37);
    tube(root,black,-side*2.32,-.31,1.08,1.32,1.32,.88,0,pi/2);
    r.tip=group(root,0,1.64,-29);
  }
  function experimental(r,ted){
    const {root,side}=r,metal=ted?bronze:alloy,tint=ted?lime:cyan;
    box(root,black,0,-.27,-9.8,9.6,8.81,28);
    box(root,metal,0,.2,4.76,9.35,8,1.61);
    box(root,blue,0,.25,5.62,8.21,6.71,.7);
    for(const s of [-1,1])for(const h of [-1,1])screw(root,3.38*s,2.69*h,6.02,.73);
    box(root,black,0,3.7,-8,5.01,2.67,22);
    sight(root,1.98,5,5.78,tint);
    r.cell=group(root);box(r.cell,iron,0,0,0,5.79,4.47,14.87);
    box(r.cell,black,0,0,7.34,5.34,3.57,.92);
    for(let j=0;j<6;j++){
      box(r.cell,black,0,0,5.63-2.18*j,6.03,4.67,1.21);
      light(r.cell,tint,0,0,5.42-2.18*j,6.15,4.78,.38);
    }
    r.coil=group(r.cell,0,0,7.86);
    light(r.coil,tint,0,0,0,4.07,1.68,.23);
    for(let i=-1;i<=1;i++)box(r.cell,black,i*1.16,0,8.07,.32,2.14,.29);
    r.rails=[];
    for(const s of [-1,1]){
      const rail=group(root,s*5,0,-9);
      r.rails.push(rail);
      box(rail,metal,0,.41,-1,3.57,7.44,24);
      box(rail,black,0,.63,10.81,3.72,6.92,1.61);
      light(rail,tint,0,1.66,11.68,1.37,2.81,.24);
      for(let j=0;j<7;j++){
        box(rail,black,0,4.1,7-2.45*j,3.4,.57,1.68);
        light(rail,tint,0,4.39,7-2.45*j,2.41,.15,.61);
      }
      tube(rail,blue,0,.47,-15.29,3.31,3.31,11.71);
    }
    r.slide=group(root);
    if(ted){
      const rotor=r.rotor=group(r.slide,0,.55,-18);
      for(let j=0;j<3;j++){
        const x=2.89*Math.sin(j*2*pi/3),y=2.89*Math.cos(j*2*pi/3);
        bore(rotor,x,y,0,-21,4.65,iron);
        tube(rotor,copper,x,y,-17,4.89,4.89,2.25);
      }
      // Firing station stays at twelve o’clock as the next bore indexes into place.
      r.tip=group(r.slide,0,3.44,-39);
      tube(rotor,black,0,0,-12,10.92,10.92,2.47);
      tube(rotor,gold,0,0,-13.29,10.94,10.94,.41);
      // Exposed feed chain and the gearbox on the left of Ted's prototype.
      for(let i=0;i<6;i++){
        const x=-side*(7.45+i*.66),y=.71-i*1.62;
        tube(root,brass,x,y,-7,2,2,8);tube(root,red,x,y,-4.75,2.15,2.15,.9);
      }
      r.gear=group(root,-side*6.31,1,3.64);
      tube(r.gear,metal,0,0,0,5.56,5.56,2.31);
      for(let i=0;i<6;i++)box(r.gear,black,0,0,.51,1.08,6.35,1.6,0,0,i*pi/6);
      tube(r.gear,iron,0,0,1.61,3.51,3.51,.66);screw(r.gear,0,0,2.08,1.55);
    }else{
      tube(r.slide,iron,0,.19,-26,7.46,7.46,20.64);
      for(let j=0;j<7;j++){
        tube(r.slide,black,0,.19,-21.6-j*2.14,9.1,9.1,.92);
        part(r.slide,round,cyan,0,.19,-22.51-j*2.14,8.4,8.4,.68,0,0,0,2);
      }
      r.tip=group(r.slide,0,.19,-36.4);
    }
    r.support=support(root,-17,-4.12,side);
  }
  function kit(r){
    const {id,root}=r,trim=House.mods[id].trim;
    if(id<=1){
      const length=id?17:19;
      for(const s of [-1,1]){
        box(r.slide,trim,1.98*s,1.63,-6,.57,.61,16);
        box(r.slide,blue,1.91*s,2.04,-2,.55,.5,5);
        for(let j=0;j<4;j++)box(r.slide,black,2*s,1.83,-7-j*1.7,.59,.61,.8);
      }
      tube(root,iron,0,.31,-length-1.23,4.13,4.13,3.53);
      for(let j=0;j<3;j++)tube(root,j===1?trim:black,0,.31,-length-j*1.07,4.36,4.36,.52);
      r.tip.position.z-=3.07;
    }else if(id===2){
      tube(root,iron,0,.72,-47,5.21,5.21,9);
      ribs(root,trim,-44,.72,5.34,5.34,5,1.34);
      for(const s of [-1,1])box(r.pump,trim,3.14*s,-3.1,-28,.72,1.14,11.7);
      r.tip.position.z=-51.5;
    }else if(id===3){
      tube(r.mag,blue,0,-9.2,0,11.93,11.93,6.3);
      tube(r.mag,trim,0,-9.2,3.25,10.67,10.67,.43);
      tube(r.mag,black,0,-9.2,3.57,8.04,8.04,.75);
      box(root,trim,0,2.32,4.8,5.25,.59,1.87);
      for(const s of [-1,1])box(root,trim,s*2.61,1.62,-8,.59,.59,17.8);
    }else if(id===4){
      tube(r.drum,trim,0,0,-2.53,9.32,9.32,.72);
      for(const s of [-1,1]){
        box(root,black,s*2.22,1.18,-19,1.15,2.64,16.19);
        box(root,trim,s*2.53,1.8,-19,.81,.88,15.82);
      }
      ribs(root,trim,-10,4.66,2.12,.34,6,2.39);
    }else{
      for(const [i,rail] of r.rails.entries()){
        const s=i?1:-1;
        tube(rail,black,s*2.36,1.17,-3,3.44,3.44,19);
        for(let j=0;j<6;j++)tube(rail,trim,s*2.36,1.17,5-j*2.9,4.06,4.06,1.08);
        light(rail,trim,s*2.36,1.17,6.72,2.56,2.56,.62);
        box(rail,trim,0,4.24,9.8,3.04,.61,2.86);
      }
      if(id===6)for(const s of [-1,1])bore(r.slide,s*5.2,-.61,-22,-37,3.91,copper);
    }
  }
  function build(id,side,player,variant=false,plated=false){
    gilded=plated;
    const root=new T.Group(),r={root,side,id,variant,gilded,...hand(root,side,player?0xff4c29:0x2ba6c6)};
    gripFrame(root,side);
    if(id<2)pistol(r,id===1);
    if(id===2)pumpGun(r);
    if(id===3)smg(r);
    if(id===4)revolver(r);
    if(id>=5)experimental(r,id===6);
    if(id!==1){
      if(!r.support)r.support=support(root,2,-34,side);
      r.rest=r.support.parent.position.clone();
    }
    if(variant)kit(r);
    finish();
    if(r.support)r.sleeve=r.arm.clone();
    return r;
  }
  function casing(shell){
    const c=new T.Group(),w=shell?2.22:1.14,d=shell?5.87:2.57;
    tube(c,shell?red:gold,0,0,0,w,w,d);
    tube(c,brass,0,0,d*.43,w*1.13,w*1.13,d*.27);
    tube(c,black,0,0,-d*.51,w*.71,w*.71,.2);
    finish();return c;
  }
  return {build,casing};
};
