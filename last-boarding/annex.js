'use strict';
// The staff corridor is a contiguous part of the upper concourse.
window.buildStaffWing=function({T,scene,contacts,box,round,block,sign,lamp,navy,cream,gold,steel,teal,rise,windowWall}){
  const west=Math.PI/2;
  const charcoal=0x213741,metal=0x788d97,slate=0x344c5b;
  const strip=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,false);
  box(-22.5,rise-.16,-12,13,.32,12,0x53666c);
  box(-22.5,7.19,-12,13,.3,12,slate);
  for(let i=0;i<13;i++){
    box(-16.5-i,rise+.008,-12,.976,.012,11.94,i%2?0x6b7b7d:0x748486);
    for(const z of [-9,-11.82])box(-16.5-i,rise+.02,z,.93,.012,.074,gold);
    if(i%3===0)lamp(-16.55-i,6.97,-10.44,1.35,.16);
  }
  for(const x of [-28.07,-24.8,-21.14,-17.6])lamp(x,6.99,-15.31,.16,3.66);
  for(const z of [-6,-18]){
    box(-22.48,4.93,z,13.1,4.54,.17,charcoal);
    for(let x=-28.6;x< -16;x+=1.5)box(x,4.83,z,1.41,4.18,.2,slate);
    strip(-22.5,3.71,z,13,.094,.23,gold);
  }
  box(-29,4.94,-12,.22,4.58,12.15,navy);
  const sx=window.boardingField.service.exitX;
  box(sx,4.03,-17.77,2.02,2.66,.17,steel);
  for(const side of [-1,1])strip(sx+side*.94,4.03,-17.66,.052,2.66,.06,gold);
  sign('SERVICE  /  NUR AUSGANG',sx,5.65,-17.63,2.49,.4,'#132d38','#ffdc81');
  for(const z of [-15.19,-7.22]){
    const len=z<-10?5.65:2.5;
    box(-16.07,4.91,z,.22,4.43,len,slate);
    strip(-16.2,4.07,z,.04,.13,len,gold);
  }
  for(const z of [-12.28,-8.56]){
    box(-15.97,4.46,z,.44,3.52,.27,charcoal);
    strip(-15.72,4.51,z,.05,3.13,.12,gold);
  }
  box(-16,6.5,-10.43,.32,1.3,3.99,navy);
  sign('↑   TOWER   /   PERSONAL',-15.76,5.93,-10.43,4.18,.77,'#172e3d','#ffe080',west);
  sign('←  B7     /     GATES',-16.31,5.91,-10.43,3.77,.58,'#143840','#f6f9db',-west);
  for(const x of [-18,-20,-22,-24,-26]){
    const m=sign('❯',x,rise+.044,-10.4,.54,.62,'#596a70','#ffca56');
    m.rotation.set(-west,0,Math.PI);
  }
  const panel=new T.BoxGeometry(.12,3.17,1.62);
  const liftDoors=[-1,1].map(side=>{
    const m=new T.Mesh(panel,new T.MeshPhongMaterial({color:0x73868b,shininess:38}));
    scene.add(m);m.position.set(-28.47,4.32,-10.42+side*.814);
    const bar=new T.Mesh(new T.BoxGeometry(.025,2.83,.04),new T.MeshBasicMaterial({color:0xb8ffcf}));
    m.add(bar);bar.position.set(.066,0,-side*.71);return m;
  });
  box(-28.69,4.33,-10.42,.18,3.24,3.55,navy);
  sign('▲    09    /    TOWER',-28.36,6.04,-10.4,3.62,.58,'#0a1e29','#afffe5',west);
  sign('LEVEL  01',-28.4,4.45,-13.21,1.28,.39,'#293e49','#ffdc87',west);
  sign('↓    SORTIERUNG    /    141',-21.2,5.33,-17.8,5.94,.77,'#d3a43f','#151d27');
  sign('02   BAGGAGE',-21.26,4.37,-17.83,3.4,.54,'#1d3543','#e0f0ef');
  block(-21.23,-17.02,5.65,1.28,.69,navy,rise);
  box(-21.23,3.47,-17.02,5.58,.09,1.28,steel);
  for(let i=0;i<25;i++)box(-23.88+.22*i,3.54,-17.02,.193,.057,1.18,0x243744);
  const beltBags=[teal,gold,0x9e3836].map(c=>{
    const bag=new T.Group();scene.add(bag);
    for(const [y,z,w,h,d,color] of [[3.83,0,.94,.54,.63,c],[4.14,0,.28,.095,.105,navy],[3.91,.33,.29,.18,.04,cream]]){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
      m.position.set(0,y,z);bag.add(m);
    }
    return bag;
  });
  let travel=0;
  for(const x of [-27.35,-26.24,-25.13,-24.02,-22.91,-21.8]){
    box(x,4.01,-6.55,1.04,2.6,.73,metal);
    box(x,4.06,-6.95,.94,2.37,.085,teal);
    for(let k=0;k<4;k++)box(x,5-k*.065,-7.01,.57,.029,.04,navy);
    box(x-.28,3.94,-7.04,.1,.23,.09,cream);
  }
  block(-24.58,-6.55,6.68,.92,.2,charcoal,rise);
  sign('CREW   /   TED AIRWAYS',-23.6,5.69,-6.28,5.1,.56,'#263d49','#e8ecf0',Math.PI);
  // Indicator for the door, with the same accessible opening as the collision model.
  const gate=new T.Mesh(new T.BoxGeometry(.14,3.08,3.5),new T.MeshLambertMaterial({color:0x284551}));
  gate.position.set(-16,4.25,-10.42);scene.add(gate);contacts.track(gate);
  const status=sign('NUR MIT BORDPASS',-15.85,4.3,-10.42,2.91,.53,'#812c2c','#fff1d5',west);
  const reader=new T.Mesh(new T.BoxGeometry(.08,.12,.38),new T.MeshBasicMaterial({color:0xff8657}));
  reader.position.set(-15.53,3.85,-10.75);scene.add(reader);
  box(-15.62,3.32,-10.75,.15,1.25,.43,navy);
  box(-15.62,3.95,-10.75,.18,.06,.46,steel);
  let wasOpen=false;
  return (pass,p,calm,dt,ted,story,sound,storyTime)=>{
    const inRoom=pass&&p.x<-10;
    const liftOpen=inRoom&&!story.towerDone&&Math.hypot(p.x+27.22,p.z+10.42)<3.7;
    liftDoors.forEach((m,i)=>{
      m.visible=inRoom;
      const target=-10.42+(i?1:-1)*(liftOpen?2.38:.814);
      m.position.z+=(target-m.position.z)*(calm?1:1-Math.exp(-dt*7));
    });
    if(inRoom&&!story.beltJam&&!calm)travel=(travel+dt*.68)%5.58;
    beltBags.forEach((bag,i)=>{
      bag.visible=inRoom;
      const k=(travel+i*1.86+.88)%5.58;
      bag.position.set(-24.02+k,0,-17);
      bag.scale.x=Math.max(.001,Math.min(1,k*2,(5.58-k)*2));
    });
    const open=pass&&!!story.doorGreen;
    reader.material.color.setHex(open?0x6cfec1:pass?0xffcb54:0xe65e42);
    if(open&&!wasOpen&&Math.abs(p.x+16)<9){
      sound(715,1050,.088,.031);sound(124,48,.41,.047);
    }
    wasOpen=open;
    gate.position.z=-10.42+(open?3.84*(calm?1:Math.min(1,(storyTime-story.doorGreen)*5)):0);
    status.position.z=gate.position.z;
    gate.visible=status.visible=gate.position.z< -6.8;
  };
};

// A second moving partition reveals the flight deck during the final call.
window.buildFlightDeck=function({T,scene,box,round,lamp,sign,navy,cream,steel,teal,gold,rise,jetZ,deckPlan}){
  const side=-Math.PI/2,wood=0x9c6652,door=deckPlan.door;
  const metal=new T.MeshLambertMaterial({color:0x264456});
  const doors=[];
  for(const dir of [-1,1]){
    box(door,4.08,jetZ+1.68*dir,.24,2.86,1.44,navy);
    box(door-.16,4.08,jetZ+1.46*dir,.085,2.86,.038,gold);
    box(door-.13,4.08,jetZ+.99*dir,.09,2.86,.072,steel);
    const m=new T.Mesh(new T.BoxGeometry(.12,2.64,.99),metal);
    m.position.set(door+.02,4.06,jetZ+dir*.49);
    scene.add(m);doors.push(m);
    // Wider, high-backed seats and walnut trim for the forward cabin.
    for(let i=0;i<4;i++){
      const x=3.46+i*1.28,z=jetZ+dir*1.32;
      box(x,3.65,z,.165,1.45,1.07,wood,0,0,.105);
      box(x-.107,3.81,z,.14,1.1,1.02,0x17364a,0,0,.105);
      box(x-.176,4.13,z,.155,.27,.7,0xf3d9a7);
      box(x+.44,3.39,z-dir*.46,1.04,.153,.128,wood);
      box(x-.19,3.82,z,.025,.38,.54,0x142636,0,0,.105);
    }
    const z=jetZ+dir*1.32;
    box(10.17,3.21,z,.91,.28,.84,teal);
    box(9.71,3.74,z,.19,1.47,.84,navy,0,0,.12);
    box(9.61,4.3,z,.2,.42,.68,steel);
    round(10.17,2.98,z,.29,.48,.29,steel);
    box(11.84,4.9,z,.6,.09,.94,navy);
    lamp(11.7,4.84,z,.24,.66);
    for(let i=0;i<7;i++)box(12.15,3.26,z-.56+i*.16,.14,.06,.09,i%3===0?gold:teal);
  }
  box(door,5.34,jetZ,.38,.66,3.02,navy);
  sign('01   /   COCKPIT',door-.23,5.1,jetZ,1.8,.34,'#132133','#ffcc61',side);
  sign('KABINE   /   03',door+.226,5.1,jetZ,1.8,.34,'#132133','#ffcc61',-side);
  for(const dir of [-1,1]){
    box(door-.224,4.027,jetZ+dir*1.105,.071,2.671,.115,0x839593);
    box(door-.274,4.721,jetZ+dir*1.105,.025,.616,.068,0xffdb86,0,0,0,false);
    for(let j=0;j<4;j++)box(door-.224,3.006+.081*j,jetZ+dir*1.56,.062,.034,.483,0x132332);
  }
  sign('BUSINESS    /    TED AIRWAYS',door-.19,4.26,jetZ+1.38,.74,.25,'#063748','#ffde85',side);
  const go=sign('↑   BOARDING',door-.1,4.3,jetZ,1.52,.36,'#392231','#ffbd64',side);
  const path=new T.MeshBasicMaterial({color:0xe8b741});
  // Run the guide all the way to the suitcase. The last section is hidden
  // until the cockpit opens, so it never points through the locked door.
  const start=-5.6,spacing=.9;
  const marks=1+Math.floor((deckPlan.caseX-start)/spacing);
  const cabinMarks=1+Math.floor((door-.24-start)/spacing);
  const lights=new T.InstancedMesh(new T.BoxGeometry(.3,.026,.05),path,marks*2);
  const o=new T.Object3D();let k=0;
  for(let i=0;i<marks;i++)for(const dir of [-1,1]){
    o.position.set(start+i*spacing,rise+.068,jetZ+dir*.54);o.updateMatrix();
    lights.setMatrixAt(k++,o.matrix);
  }
  scene.add(lights);lights.visible=false;
  return (stage,story,clock,calm,dt)=>{
    const open=story.lastCall||stage>6;
    go.visible=!open;
    let i=0;
    for(const m of doors){
      const z=jetZ+(i++?1:-1)*(open?1.57:.49);
      m.position.z+=(z-m.position.z)*(calm?1:Math.min(1,dt*6.8));
    }
    lights.visible=stage>=6;
    lights.count=2*(open?marks:cabinMarks);
    if(lights.visible)path.color.setHex(stage===8?0x76fff1:open?0xff702b:0xffcd64).multiplyScalar(calm?1:.8+.2*Math.cos(clock*4));
  };
};
