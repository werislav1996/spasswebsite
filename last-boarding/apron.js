'use strict';
// Terminal T.E.D. | Window views, apron traffic and cabin signage.
window.buildApron=function({T,scene,box,round,picture,paper,lamp,steel,cream,navy,teal,gold,jetZ}){

  const pi=Math.PI,half=pi/2,black=0x18202a,red=0xc34835;
  // Combine the coloured pieces of each moving object into one drawable mesh.
  const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.5,.5,1,12);
  const hull=new T.SphereGeometry(.5,16,10),paint=new T.MeshLambertMaterial({vertexColors:true});
  function model(build){
    const xyz=[],rgb=[],normals=[],indices=[];
    const basis=new T.Object3D(),v=new T.Vector3(),normal=new T.Matrix3();
    function part(shape,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
      basis.position.set(x,y,z);basis.rotation.set(rx,ry,rz);basis.scale.set(w,h,d);
      basis.updateMatrix();normal.getNormalMatrix(basis.matrix);
      const offset=xyz.length/3,c=new T.Color(color),a=shape.attributes;
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyMatrix4(basis.matrix);xyz.push(v.x,v.y,v.z);
        v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z);
        rgb.push(c.r,c.g,c.b);
      }
      for(const index of shape.index.array)indices.push(offset+index);
    }
    build((...args)=>part(cube,...args),(...args)=>part(wheel,...args),(...args)=>part(hull,...args));
    const geometry=new T.BufferGeometry();
    for(const [key,data] of [['position',xyz],['normal',normals],['color',rgb]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(data,3));
    geometry.setIndex(indices);
    const mesh=new T.Mesh(geometry,paint);scene.add(mesh);return mesh;
  }
  const tug=model((b,c)=>{
    b(0,.48,0,2.45,.47,1.25,gold);
    b(.45,1.04,0,1.26,1.04,1.19,cream);
    b(.45,1.22,0,1.28,.54,1.21,navy);
    b(.22,1.22,0,.095,.57,1.23,cream);
    b(.45,1.62,0,1.42,.1,1.35,cream);
    c(.32,1.76,0,.19,.21,.19,0xff781e);
    b(-.76,.85,0,.86,.33,1.17,teal);
    b(1.23,.44,0,.08,.22,1.1,black);
    for(const side of [-1,1]){
      b(1.24,.61,.4*side,.065,.12,.27,0xffffda);
      for(const x of [-.79,.79])c(x,.29,.55*side,.57,.24,.57,black,half);
    }
    for(let i=0;i<2;i++){
      const x=-2.75-i*2.5;
      b(x+.99,.35,0,1.26,.12,.1,steel);b(x,.36,0,2.08,.2,1.35,steel);
      for(const side of [-1,1]){
        b(x,.6,.64*side,2.08,.32,.08,cream);
        for(const a of [-.67,.67])c(x+a,.2,side*.55,.41,.24,.41,black,half);
      }
      for(let n=-1;n<=1;n++){
        const y=.88+.09*n;
        b(x+n*.61,y,0,.55,.65+.18*n,.94,[teal,red,gold,navy][n+1+i]);
        b(x+n*.61,y+.37+.09*n,0,.19,.08,.13,black);
      }
    }
  });
  const service=tug.clone();scene.add(service);service.rotation.y=half;
  // Second aircraft moves across the background and climbs out over the hills.
  const liner=model((b,c,s)=>{
    c(0,0,0,2.44,13.7,2.44,cream,0,0,half);
    s(6.8,0,0,4.8,2.42,2.42,cream);
    s(-6.8,.08,0,5.8,2.3,2.36,cream);
    b(-7.55,1.65,0,1.84,3.85,.26,teal,0,0,.34);
    b(-7.99,2.88,0,1.95,.36,.3,gold,0,0,.34);
    b(-7,.26,0,1.9,.19,7.8,teal);
    for(const side of [-1,1]){
      b(-.94,-.55,side*4.72,2.89,.19,9.8,cream,0,-side*.32);
      b(-2.48,-.3,side*9.36,1.78,.75,.14,teal,0,0,.17);
      c(.35,-1.07,side*3.32,1.36,2.38,1.36,teal,0,0,half);
      c(1.55,-1.07,side*3.32,1.1,.04,1.1,navy,0,0,half);
      b(7.17,.28,side*.97,1.48,.4,.34,navy,0,side*.2);
      b(0,-.12,side*1.21,13.73,.24,.06,teal);
      for(let i=-6;i<=6;i++)b(i*.87,.32,side*1.17,.29,.29,.085,navy);
      for(let x of [-2.8,5.7])c(x,-1.55,side*.49,.4,.24,.4,black,half);
    }
  });
  const emblem=paper(256,68);
  emblem.fillStyle='#006b73';emblem.fillRect(0,0,256,68);
  emblem.fillStyle='#ffe1a1';emblem.font='900 49px Arial';emblem.fillText('TED',8,52);
  emblem.fillStyle='#fff';emblem.font='bold 27px Arial';emblem.fillText('AIRWAYS',118,45);
  liner.add(picture(emblem,3.61,-.35,1.24,3.5,.86));
  // Apron markings and guide lamps are part of the terminal's static batch.
  for(let x=-48;x<49;x+=3){
    box(x,-.022,-20.85,1.5,.012,.09,cream);
    box(x,.06,-40.8,.27,.12,.23,0x6bc5ff,0,0,0,false);
  }
  for(let z=-33;z<=34;z+=4)box(-21,-.022,z,.085,.012,2,cream);
  for(let i=0;i<3;i++){
    const x=-32+7*i;
    box(x,3.1,-42,6.92,6.2,8,steel);
    box(x,3,-37.96,5.82,5.3,.14,0x344b61);
    box(x,6.12,-37.96,6.9,.33,.18,gold);
    for(let k=0;k<4;k++)box(x,1.45+.88*k,-37.87,5.58,.09,.06,0x78909d);
  }
  for(const x of [-31,34]){
    round(x,5.8,-36,.2,11.6,.2,steel);
    box(x,11.58,-36,2.7,.47,.45,navy);
    for(let i=-1;i<=1;i++)lamp(x+i*.85,11.6,-35.74,.6,.12);
  }
  const beacon=new T.Mesh(new T.SphereGeometry(.23,8,6),new T.MeshBasicMaterial({color:0xff412e}));
  beacon.position.set(22,21.6,-44);scene.add(beacon);

  // Recessed reading lights, handles and seat IDs. Each side uses one long atlas.
  for(const side of [-1,1]){
    const strip=paper(2048,48);
    strip.fillStyle='#14445c';strip.fillRect(0,0,2048,48);
    strip.textAlign='center';strip.font='bold 31px monospace';strip.textBaseline='middle';
    for(let i=0;i<15;i++){
      const x=-11+i*1.28;
      if(x>-8.5&&x<-4.1)continue;
      const u=(.5-(x+1)*side/24.5)*2048;
      strip.fillStyle='#fff6d5';
      strip.fillText(String(16-i).padStart(2,'0')+(side===1?' A':' F'),u,25);
      strip.fillStyle='#5d8892';strip.fillRect(u+side*50,3,2,42);
      box(x,5.53,jetZ+side*1.028,.29,.054,.04,steel);
      box(x+.59,5.49,jetZ+side*1.032,.018,.56,.02,0x87959a);
      box(x,5.12,jetZ+side*1.48,.72,.05,.32,steel);
      for(const dx of [-.2,.2])lamp(x+dx,5.078,jetZ+side*1.44,.14,.13);
    }
    picture(strip,-1,5.29,jetZ+side*1.026,24.5,.225,side>0?pi:0);
  }
  for(let x=-12;x<10;x+=1.28){
    for(const s of [-1,1])lamp(x,2.707,jetZ+s*.732,.12,.053);
  }
  // Flight deck instruments are a single small display with a gently moving trace.
  const panel=paper(768,128),instruments=picture(panel,12.215,3.65,jetZ,3.72,.62,-half);
  function display(t){
    const g=panel;
    g.fillStyle='#142839';g.fillRect(0,0,768,128);
    for(let n=0;n<4;n++){
      g.save();g.translate(96+n*192,64);
      g.fillStyle='#07141e';g.fillRect(-89,-56,178,112);
      if(n===0||n===3){
        g.strokeStyle='#9fe0d8';g.lineWidth=2;
        for(const r of [17,31,45]){g.beginPath();g.arc(0,0,r,0,pi*2);g.stroke();}
        g.strokeStyle='#e8c347';g.beginPath();g.moveTo(-62,32);g.lineTo(-19,13);g.lineTo(8,-16);g.lineTo(54,-30);g.stroke();
        g.fillStyle='#ffefae';g.fillRect(-3+5*Math.sin(t),-11,7,7);
      }else{
        g.fillStyle='#267baf';g.fillRect(-82,-49,164,50);
        g.fillStyle='#8b5d39';g.fillRect(-82,1,164,48);
        g.fillStyle='#fff5d8';g.fillRect(-80,0,160,2);
        for(let i=-2;i<=2;i++)if(i)g.fillRect(-11,14*i,22,2);
        g.fillStyle='#ffcc42';g.fillRect(-46,-5,30,5);g.fillRect(16,-5,30,5);
        g.fillStyle='#0e2335';g.fillRect(-81,-48,41,26);
        g.fillStyle='#91ffb1';g.font='bold 17px monospace';g.fillText(n===1?'TED':'141',-76,-29);
      }
      g.restore();
    }
    instruments.material.map.needsUpdate=true;
  }
  display(0);
  let tick=-1;
  return (seconds,player,calm,low,approach=-1)=>{
    const t=calm?0:seconds;
    const step=Math.floor(t*(low?15:45));
    if(tick===step)return;
    const phase=(t+11)%26;
    tug.position.set((t*3.2+52)%120-60,0,-20.85);
    service.position.set(-21,0,47-(t*3.9+34)%95);
    const climb=Math.max(0,phase-4);
    liner.position.set(phase*6-78,1.77+climb*climb*.092,-53);
    liner.rotation.z=Math.min(.18,climb*.038);
    if(approach>=0){
      liner.position.set(-21+approach*30,1.77+3.7*(1-approach)**2,-53);
      liner.rotation.z=.095*(1-approach);
    }
    beacon.scale.setScalar(.6+.8*Math.pow(.5+.5*Math.cos(4*t),5));
    if(!calm&&!low&&player?.z<-27&&player.x>2&&Math.floor(t*4)!==Math.floor(tick/45*4))display(t);
    tick=step;
  };
};
