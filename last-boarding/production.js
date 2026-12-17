'use strict';
// A single set of visual cues for the apron, staff wing, bridge and cockpit.
window.boardingProduction=function({T,scene,box,round,orb,sign,paper,shadow,jetZ,rise,navy,teal,cream,steel,gold},camera,calm){
  const pi=Math.PI,plane=new T.PlaneGeometry(),cube=new T.BoxGeometry();
  const led=new T.MeshBasicMaterial({color:0xffc655}),graphite=0x232c32;
  const stations=[];
  for(const [x,z,title] of [[-26.2,-7.18,'02   /   RESET'],[-9.82,-18.6,'01   /   BRÜCKE'],[-2.43,-18.6,'02   /   AUFRUF']]){
    const front=z< -10?1:-1;
    box(x,3.42,z,.59,1.48,.44,graphite);
    box(x,4.05,z,.77,.78,.52,gold);
    box(x,4.06,z+.272*front,.62,.61,.042,navy);
    const m=new T.Mesh(cube,led.clone());m.scale.set(.38,.19,.115);m.position.set(x,4,z+.332*front);scene.add(m);
    const titlePlate=sign(title,x,4.74,z+.2*front,1.54,.36,'#1d3031','#ffdb82',front<0?pi:0);
    shadow(x,rise,z,1.48,1.18);stations.push({m,titlePlate});
  }
  // Gaskets, cabin reading lights, raised tray lips and cockpit dials.
  for(const side of [-1,1]){
    for(let i=-11;i<=8;i++){
      if(side>0&&i>=-7&&i<=-5)continue;
      const z=jetZ+side*2.32;
      orb(i,4.2,z,.51,.69,.12,0x798c90);
      orb(i,4.2,z-side*.063,.417,.575,.078,0xbcd8e6);
      box(i,5.015,jetZ+side*1.34,.82,.038,.28,0x596868);
      for(let j=0;j<2;j++)round(i-.17+j*.34,4.989,jetZ+side*1.33,.11,.024,.11,0xffefbc);
    }
    for(let j=0;j<7;j++){
      const x=10.11+j*.31,z=jetZ+side*1.46;
      box(x,4.72,z,.285,.21,.07,graphite);
      for(let k=0;k<3;k++)box(x-.085+k*.081,4.73,z-side*.047,.041,.047,.02,(k+j)%4?0x5ee8bd:0xffb15e,0,0,0,false);
    }
  }
  // The case lid hinges backwards; the six cans stay attached to the case base.
  const hamper=new T.Group(),lid=new T.Group();scene.add(hamper);hamper.visible=false;
  const silver=0xc8cbba;
  const can=new T.CylinderGeometry(.098,.098,.23,14);
  function part(parent,x,y,z,w,h,d,c,g=cube){
    const m=new T.Mesh(g,new T.MeshPhongMaterial({color:c,shininess:52}));
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  part(hamper,0,.147,0,1.16,.27,.73,gold);
  part(hamper,0,.294,0,1.1,.045,.664,graphite);
  hamper.add(lid);lid.position.set(0,.32,-.365);
  part(lid,0,.106,.365,1.16,.22,.73,gold);
  part(lid,0,-.012,.365,1.04,.034,.629,navy);
  for(const x of [-.382,.382]){
    part(lid,x,.217,.365,.083,.034,.745,graphite);
    part(hamper,x,.18,.38,.092,.195,.031,graphite);
  }
  for(let i=0;i<6;i++){
    const x=(i%3-1)*.31,z=i<3?-.159:.159;
    part(hamper,x,.398,z,1,.97,1,i%2?teal:0xb13731,can);
    part(hamper,x,.513,z,1.06,.09,1.06,silver,can);
    part(hamper,x,.41,z+.095,.12,.056,.011,cream);
  }
  const stamp=paper(512,220);
  stamp.fillStyle='#ffdc66';stamp.textAlign='center';stamp.font='900 62px Arial';stamp.fillText('TED AIRWAYS',256,98);
  stamp.font='bold 38px monospace';stamp.fillText('LACHS · 6 DOSEN',256,159);
  const tex=new T.CanvasTexture(stamp.canvas);tex.colorSpace=T.SRGBColorSpace;
  const decal=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}));
  lid.add(decal);decal.position.set(0,-.034,.366);decal.rotation.x=pi/2;decal.scale.set(.98,.5,1);
  const rain=new T.Group();camera.add(rain);
  const mist=paper(256,256);
  for(let i=0;i<78;i++){
    const x=Math.random()*256,y=Math.random()*256,r=.8+Math.random()*2.7;
    mist.beginPath();mist.ellipse(x,y,r*.71,r*1.18,.13,0,2*pi);
    mist.fillStyle='#73909639';mist.fill();mist.strokeStyle='#d3e8e469';mist.lineWidth=.62;mist.stroke();
    mist.fillStyle='#efffffbd';mist.fillRect(x-r*.4,y-r*.57,r*.54,.76);
  }
  const rainTex=new T.CanvasTexture(mist.canvas);rainTex.wrapS=rainTex.wrapT=T.RepeatWrapping;
  const glass=new T.Mesh(plane,new T.MeshBasicMaterial({map:rainTex,transparent:true,opacity:.37,depthWrite:false,depthTest:false}));
  rain.add(glass);glass.position.z=-.52;glass.renderOrder=800;
  const lamp=new T.PointLight(0xffbc64,7.5,6,1.7);scene.add(lamp);lamp.position.set(-7.99,1.85,-40.87);
  const ramp=new T.Group();scene.add(ramp);
  const halo=paper(128,128),fade=halo.createRadialGradient(64,64,0,64,64,63);
  fade.addColorStop(0,'#ffffff');fade.addColorStop(.09,'#ffdc8ccc');fade.addColorStop(.29,'#ffa4354f');fade.addColorStop(1,'#feb24200');
  halo.fillStyle=fade;halo.fillRect(0,0,128,128);
  const haloTex=new T.CanvasTexture(halo.canvas);
  const glow=new T.SpriteMaterial({map:haloTex,depthWrite:false,opacity:.9,blending:T.AdditiveBlending});
  for(let i=0;i<11;i++){
    const m=new T.Sprite(glow);m.position.set(-18+2*i,.25,-34.7);m.scale.setScalar(1.09);ramp.add(m);
    const streak=new T.Mesh(plane,new T.MeshBasicMaterial({map:haloTex,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}));
    streak.rotation.x=-pi/2;streak.position.set(-18+2*i,.043,-36.95);streak.scale.set(.43,5,1);ramp.add(streak);
  }
  function update(t,stage,s,p,quality,intro=false){
    const sideWindow=Math.abs(p.x)>13.45&&Math.abs(p.x)<16.2&&p.z>4.4;
    rain.visible=quality>0&&(intro||sideWindow||stage===5);
    lamp.visible=intro;ramp.visible=intro||stage>6;
    if(rain.visible){
      const k=Math.tan(camera.fov*pi/360)*1.06;
      glass.scale.set(k*camera.aspect,k,1);rainTex.repeat.set(2*camera.aspect,2);
      if(!calm)rainTex.offset.y=t*.012;
    }
    for(let i=0;i<3;i++){
      const {m,titlePlate}=stations[i];
      const done=[s.beltReady,s.unlatched,s.called][i];
      const on=stage===4&&[s.beltJam,s.gate&&!s.unlatched,s.gate&&s.unlatched&&!s.called][i];
      m.material.color.setHex(done?0x67ffc6:on?0xffad31:0x41585a);
      m.position.y=4+(done?-.098:on&&!calm?.034*Math.sin(t*6):0);
      titlePlate.visible=stage===4;
    }
  }
  function finale(t){
    hamper.visible=t>=0;
    const reveal=calm||t<0?0:Math.sin(pi*Math.max(0,Math.min(1,(t-4.62)/2.18)));
    lamp.intensity=7.5+reveal*5.3;
    if(!hamper.visible)return;
    hamper.position.set(-7.85,0,-39.56);hamper.rotation.y=.16;
    const a=calm?1:Math.min(1,Math.max(0,(t-4.65)/1.02));
    lid.rotation.x=-1.88*a*a*(3-2*a);
  }
  return {update,finale};
};
