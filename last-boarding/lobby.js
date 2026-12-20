// Baggage reclaim, departure desks and the B7 boarding doors.
window.buildLobby=function({T,scene,contacts,box,round,block,sign,picture,paper,shadow,lamp,steel,cream,navy,teal,gold,rise}){
  const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D();
  const tags=[];
  for(let i=0;i<4;i++){
    const x=-11+i*2.43;
    box(x-.36,1.4,9.22,.65,.39,.018,0x153c52);
    box(x-.36,1.21,9.21,.084,.17,.09,steel);
    box(x-.36,1.17,9.52,.64,.043,.23,navy);
    box(x+.68,1.2,9.23,.73,.08,.72,steel);
    box(x+.68,1.26,9.23,.58,.055,.59,0xaab5b9);
    for(let j=0;j<3;j++)box(x+.03,1.17+j*.024,9.62,.24,.025,.26,j===2?gold:cream,0,.22*j);
    if(i===2)sign('TED   141',x,.74,9.825,1.52,.44,'#fabe3f','#0a293b');
  }
  for(let x of [-12,-9.5,-3.7]){
    for(const z of [11.8,13.1]){
      round(x,.53,z,.066,1.06,.066,steel);round(x,.07,z,.42,.075,.42,navy);
      round(x,1.04,z,.13,.13,.13,gold);
    }
    box(x,.96,12.45,.038,.096,1.32,teal);
  }
  // Branch the gold floor strip around the rail. Both lines join in the
  // clear gap between the end of the carousel and the last queue post.
  function stripe(x,z,u,v){
    box((u+x)/2,.021,(v+z)/2,.095,.005,Math.hypot(u-x,v-z)+.026,0xd69a2e,0,Math.atan2(u-x,v-z));
  }
  stripe(-2.45,17.71,-2.45,16.68);
  stripe(-2.45,17.6,-3.9,17.6);
  stripe(-3.9,17.6,-4.44,17.06);
  stripe(-4.44,17.06,-4.44,14.32);
  stripe(-2.45,15.58,-4.44,14.32);
  stripe(-4.44,14.32,-6.14,12.62);
  stripe(-6.14,12.62,-6.14,11.43);
  block(-9.5,15.6,8.15,2.36,.45,steel);
  shadow(-9.5,0,15.6,10,3.8);
  box(-9.5,.48,15.6,8.1,.09,2.29,0x1c2833);
  box(-9.5,.56,15.6,6,.095,.38,steel);
  for(let i=0;i<36;i++)box(-13.45+i*.224,.53,15.6,.019,.01,2.25,steel);
  sign('01    GEPÄCKAUSGABE',-9.5,2.97,15.6,5.5,.81);
  for(let x of [-11.8,-7.2])box(x,5.9,15.55,.036,5,.036,steel);
  const bags=new T.InstancedMesh(cube,mat,8*5);contacts.track(bags);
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
    return picture(g,12.62,1.65,4.16,5.4,2.25);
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
    m.position.set(x,rise+.268,z);scene.add(m);contacts.track(m);tags.push(m);
  }
  let last=-1;
  const update=(time,p,calm,low,search,gateOpen,ted)=>{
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
    const gap=gateOpen?(calm?1:Math.max(0,Math.min(1,4.6-Math.min(Math.hypot(p.x+6,p.z+19),ted?Math.hypot(ted.x+6,ted.z+19):Infinity)))):0;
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
