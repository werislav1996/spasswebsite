// Baggage reclaim, departure desks and the B7 boarding doors.
window.buildLobby=function(facilities){
  const {T,scene,box,round,block,sign,picture,paper,shadow,lamp,steel,cream,navy,teal,gold,rise}=facilities;
  const sort=buildSortation(facilities);
  const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D();
  const tags=[];
  for(let i=0;i<4;i++){
    const x=-11+i*2.43;
    box(x-.36,1.4,9.22,.65,.39,.018,0x153c52);
    for(let j=0;j<5;j++)box(x-.4,1.51-j*.056,9.235,.3+(j%2)*.17,.017,.012,j===1?gold:0x82ced7);
    box(x-.36,1.17,9.52,.64,.043,.23,navy);
    box(x+.68,1.2,9.23,.73,.08,.72,steel);
    box(x+.68,1.26,9.23,.58,.055,.59,0xaab5b9);
    for(let j=0;j<3;j++)box(x+.03,1.17+j*.024,9.62,.24,.025,.26,j===2?gold:cream,0,.22*j);
    if(i===2)sign('TED   141',x,.74,9.82,1.52,.44,'#fabe3f','#0a293b');
  }
  for(let x of [-12,-9.5,-3.7]){
    for(const z of [11.8,13.1]){
      round(x,.53,z,.066,1.06,.066,steel);round(x,.07,z,.42,.075,.42,navy);
      round(x,1.04,z,.13,.13,.13,gold);
    }
    box(x,.96,12.45,.038,.096,1.32,teal);
  }
  block(-9.5,15.6,8.15,2.36,.45,steel);
  shadow(-9.5,0,15.6,10,3.8);
  box(-9.5,.48,15.6,8.1,.09,2.29,0x1c2833);
  box(-9.5,.56,15.6,6,.095,.38,steel);
  for(let i=0;i<36;i++)box(-13.45+i*.224,.53,15.6,.019,.01,2.25,steel);
  sign('01    GEPÄCKAUSGABE',-9.5,2.97,15.6,5.5,.81);
  for(let x of [-11.8,-7.2])box(x,5.9,15.55,.036,5,.036,steel);
  const bags=new T.InstancedMesh(cube,mat,8*5);
  bags.frustumCulled=false;scene.add(bags);
  const colors=[0xcb562c,0x19656f,0xe3b745,0x29557c,0x8e4233,0x733947,0x424955,0x22928c];
  for(let i=0;i<8;i++)[colors[i],navy,cream,steel,steel].forEach((c,j)=>bags.setColorAt(i*5+j,new T.Color(c)));
  const claim=sign('TED  141',0,1.56,0,1.05,.36,'#17382c','#dbff87');
  claim.visible=false;
  const luggage={x:0,z:0};
  function bagAt(i,time){
    const a=(i*1.82+time*.67)%14.56,half=a<7.28?1:-1,t=a%7.28;
    const u=Math.max(0,t-5.6)*Math.PI/1.68;
    luggage.x=-9.5+half*(Math.min(5.6,t)-2.8+.55*Math.sin(u));
    luggage.z=15.6+half*.61*Math.cos(u);
    return luggage;
  }
  function belt(time){
    let idx=0;
    function piece(x,y,z,w,h,d){
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();bags.setMatrixAt(idx++,dummy.matrix);
    }
    for(let i=0;i<8;i++){
      const {x,z}=bagAt(i,time);
      const h=.49+i%3*.075;
      piece(x,.54+h/2,z,.82,h,.56);piece(x,h+.586,z,.26,.083,.09);
      piece(x+.2,h+.476,z+.287,.13,.1,.014);
      for(const offset of [-.31,.31])piece(x+offset,.54+h/2,z,.047,h+.016,.58);
    }
    bags.instanceMatrix.needsUpdate=true;
  }
  belt(0);
  // Timetabled ads on the back of the ticket hall.
  const ads=[['CATGPT LOUNGE','WLAN · MILCH · RUHE','#123a4b'],['NASSFUTTER EXPRESS','IN 9 MINUTEN AM NAPF','#9c4431'],['TED AIRWAYS','NEUN LEBEN. EIN TICKET.','#006858']];
  const posters=ads.map(([name,copy,c])=>{
    const g=paper(768,320);
    g.fillStyle=c;g.fillRect(0,0,768,320);g.fillStyle='#ffffff16';
    for(let i=0;i<4;i++){g.beginPath();g.arc(688,22,180-i*35,0,Math.PI*2);g.fill();}
    g.fillStyle='#ffd061';g.font='bold 27px monospace';g.fillText('B7   /   TED 141',40,65);
    g.font='900 61px Arial';g.fillStyle='#ffffff';g.fillText(name,38,158,692);
    g.fillStyle='#ffe5a6';g.font='bold 34px monospace';g.fillText(copy,40,230);
    return picture(g,10.8,1.82,19.96,5.4,2.25,Math.PI);
  });
  posters.forEach((p,i)=>p.visible=i===0);
  // Automatic glass doors are decoration; collision never traps a player on rotation.
  const doors=[-1,1].map(side=>{
    const g=paper(192,384);
    g.fillStyle='#58bcd448';g.fillRect(0,0,192,384);
    g.fillStyle='#164153';g.fillRect(0,0,8,384);g.fillRect(184,0,8,384);
    g.fillRect(0,235,192,35);g.fillStyle='#fff8d9';g.font='bold 20px Arial';g.fillText('TED  AIRWAYS',20,259);
    g.fillStyle='#ffcd59';g.fillRect(0,225,192,5);
    const m=picture(g,-6+.77*side,4.21,-18.91,1.54,3.02,0,true);
    m.material.side=T.DoubleSide;return m;
  });
  // Lightweight knock-over props on the upper concourse.
  for(const [x,z] of [[-4.4,-9],[-7.68,-12.8],[1.2,-14.8],[-3.6,-17.6]]){
    const m=new T.Mesh(new T.CylinderGeometry(.055,.165,.53,8),new T.MeshLambertMaterial({color:0xe77731}));
    m.position.set(x,rise+.268,z);scene.add(m);tags.push(m);
  }
  let last=-1;
  const update=(time,p,calm,low,search,gateOpen)=>{
    sort(time,p,calm,low);
    claim.visible=search;
    if(search){
      const {x,z}=bagAt(2,calm?0:time);
      claim.position.set(x,1.61,z);claim.rotation.y=Math.atan2(p.x-x,p.z-z);
    }
    if(!calm&&p.z>0&&(!low||Math.floor(time*12)!==last)){
      belt(time);last=Math.floor(time*12);
    }
    const ad=calm?0:Math.floor(time/6)%ads.length;
    posters.forEach((m,i)=>m.visible=i===ad);
    const gap=gateOpen?(calm?1:Math.max(0,Math.min(1,4.6-Math.hypot(p.x+6,p.z+19)))):0;
    doors.forEach((m,i)=>m.position.x=-6+(i?1:-1)*(.77+gap*1.56));
    for(const m of tags){
      if(time<.12)m.userData.down=undefined;
      if(!calm&&Math.hypot(p.x-m.position.x,p.z-m.position.z)<.54)m.userData.down??=time;
      const t=m.userData.down===undefined?0:Math.min(1,(time-m.userData.down)*4);
      m.rotation.z=t*1.58;m.position.y=rise+.268-t*.105;
    }
  };
  update.bagAt=time=>bagAt(2,time);
  return update;
};

// Dedicated east route. Static rollers, rails and equipment join the existing
// instanced batches. All moving cases share one extra draw call.
function buildSortation({T,scene,box,block,round,sign,lamp,shadow,steel,cream,navy,gold,teal,rise,sorter,floorAt}){
  const {x,half}=sorter,left=x-half,right=x+half,lane=(16+right)/2;
  const pitch=Math.atan(rise/9),span=Math.hypot(9,rise),graphite=0x202e36,amber=0xe89827;
  const light=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,false);
  // Two X-ray stations replace the rows of identical seats in the east hall.
  for(const [cx,cz,side] of [[8.95,12.35,-1],[14.32,11.06,1]]){
    block(cx,cz,1.6,5.42,.8,steel);
    shadow(cx,0,cz,3,6.4);
    for(let i=-10;i<=10;i++)round(cx,.82,cz+.25*i,.19,1.48,.19,0x767f86,0,0,Math.PI/2);
    block(cx,cz,1.87,1.91,2.09,teal);
    box(cx,1.96,cz,1.97,.15,1.98,navy);
    for(const s of [-1,1]){
      box(cx,.86,cz+s*2.67,1.7,.16,.1,amber);
      box(cx,1.35,cz+s*.96,1.47,1.02,.04,graphite);
      for(let j=-4;j<=4;j++)box(cx+j*.158,1.48,cz+s*.99,.122,.74,.04,steel);
      light(cx,1.86,cz+s,1.42,.045,.07,0x78f1cc);
      box(cx,.98,cz+s*2.13,.87,.31,.62,s*side>0?0xbd4d31:navy);
    }
    for(let i=0;i<3;i++)light(cx-side*.94,1.61,cz-.5+i*.28,.025,.2,.19,i===0?gold:0x80f4cf);
  }
  // Service deck, ribbed conveyor and the handrails all use the same incline.
  box(x,rise/2-.12,-.5,2*half,.24,span,graphite,pitch);
  box(lane,rise/2+.34,-.5,16-right,.74,span,navy,pitch);
  for(let i=0;i<34;i++){
    const z=3.875-i*8.75/33,y=floorAt(z);
    box(x,y+.003,z,2*half,.015,.045,0x536272,pitch);
    box(lane,y+.767,z,2.23,.066,.223,graphite,pitch);
  }
  for(const u of [left,right]){
    box(u,rise/2+.15,-.5,.14,.32,span,steel,pitch);
    box(u,rise/2+.6,-.5,.094,.083,span,steel,pitch);
    box(u,rise/2+1,-.5,.13,.12,span,gold,pitch);
    box(u+(u<x?.19:-.19),rise/2+.02,-.5,.096,.025,span,gold,pitch,0,0,false);
    for(let i=0;i<=6;i++){
      const z=4-i*1.5;
      box(u,floorAt(z)+.54,z,.11,1.05,.11,steel);
    }
  }
  // Marker chevrons repeat on the upper landing and turn towards Gate B7.
  for(const z of [6.8,3,.5,-2,-6.3]){
    const y=floorAt(z),slope=z>-5&&z<4?pitch:0;
    for(const s of [-1,1])box(x+s*.25,y+.04,z,.61,.018,.112,gold,slope,-s*.56,0,false);
  }
  for(const u of [8.3,5.3,2.3])for(const s of [-1,1])
    box(u,rise+.04,-7.3+s*.25,.115,.018,.64,gold,0,s*.55,0,false);
  // Exit and entry hoods conceal the case loop. The footway stays open.
  for(const z of [4,-5]){
    const y=floorAt(z),out=z>0?1:-1;
    block(lane,z+out*.18,2.88,.82,2.17,steel,y);
    box(lane,y+1.25,z-out*.27,2.46,1.45,.1,graphite);
    for(const u of [left,right,15.91]){
      box(u,y+1.69,z,.17,3.41,.23,navy);
      light(u,y+1.48,z+out*.13,.095,1.81,.03,0xffba47);
    }
    box((left+16)/2,y+3.12,z,16-left,.86,.31,navy);
    lamp(x,y+2.65,z,2.52,.22);
  }
  sign('↑   B7   /   SORTIERUNG',12.98,3.12,4.17,5.74,.78,'#f4b12e','#152637');
  sign('←   B7    /    TED 141',13,6.09,-4.82,5.66,.66);
  sign('↓   CHECK-IN',13,5.83,-5.18,5.76,.72,'#122a40','#ffd57d',Math.PI);
  // The dispatch island splits the upper hall into an express lane and an
  // apron-side route. Keep the direct diagonal from the ramp to Ted clear.
  block(8.05,-14.24,6.5,1.65,.76,steel,rise);
  shadow(8.05,rise,-14.24,8.1,3.1);
  box(8.05,rise+.79,-14.24,6.54,.083,1.7,graphite);
  for(let i=0;i<6;i++){
    const u=5.49+i*1.02,h=.43+(i%3)*.16;
    box(u,rise+.82+h/2,-14.24,.86,h,.72,[amber,teal,0xa93b27][i%3]);
    box(u,rise+.86+h,-14.24,.31,.075,.08,navy);
    box(u+.26,rise+.74+h,-13.87,.17,.098,.048,cream);
  }
  for(const s of [-1,1])box(8.05+s*3.14,rise+2.83,-14.24,.13,5.61,.13,navy);
  sign('←   B7      |      SHOPS   →',8.05,5.63,-14.16,6.13,.78,'#09283c','#ffc45f');
  const bags=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),4*6);
  const transform=new T.Object3D();
  bags.frustumCulled=false;scene.add(bags);
  for(let i=0;i<4;i++){
    const color=[0xde6336,0x15a2a4,0xeeb63c,0x456fb7][i];
    [color,navy,cream,cream,steel,steel].forEach((c,j)=>bags.setColorAt(6*i+j,new T.Color(c)));
  }
  const sin=Math.sin(pitch),cos=Math.cos(pitch);
  let last=-1;
  return (time,p,calm,low)=>{
    bags.visible=p.x>-9&&p.z>-19;
    const frame=calm?0:low?Math.floor(time*15):time;
    if(!bags.visible||last===frame)return;
    last=frame;
    for(let i=0;i<4;i++){
      const z=4-(i*2.25+(calm?1:time*.86))%9,y=floorAt(z)+.8;
      const u=lane+(i%2?.36:-.36);
      let k=6*i;
      function piece(a,b,c,w,h,d){
        transform.position.set(u+a,y+b*cos-c*sin,z+b*sin+c*cos);
        transform.rotation.x=pitch;transform.scale.set(w,h,d);transform.updateMatrix();
        bags.setMatrixAt(k++,transform.matrix);
      }
      piece(0,.27,0,1.04,.49,.74);piece(0,.565,0,.35,.087,.093);
      piece(.22,.35,.38,.13,.15,.021);piece(.22,.55,.26,.13,.03,.23);
      for(const a of [-.38,.38])piece(a,.27,0,.056,.52,.77);
    }
    bags.instanceMatrix.needsUpdate=true;
  };
}
