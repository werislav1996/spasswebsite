// Fixed check-in route through the open aisle west of the queue. The player
// starts the walk once and cannot reverse it by turning or stepping backwards.
window.boardingArrival=function(){
  const route=[[-1.24,13.43],[-3.82,13.88],[-4.47,13.42],[-4.42,11.47],
    [-4.47,13.42],[-3.82,13.88],[-1.92,13.46],[-1.43,12.5],[-1.43,11.15],[-1.62,9.95],[-1.62,7.15],
    [-1.14,5.68],[4.95,5.68],[5.47,6.13]];
  const desk=3,board=route.length-1;
  const pose={x:0,z:0,walk:0,yaw:0,wave:0};
  let index=0,goal=0,last=-1;
  return function update(stage,player,time,reset){
    const restart=reset||last<0||time<last;
    const dt=restart?0:Math.min(.08,time-last);last=time;
    if(restart){
      index=goal=stage?board:0;
      [pose.x,pose.z]=route[index];pose.walk=0;
    }
    if(stage)goal=board;
    else if(Math.hypot(player.x+6.15,player.z-10.73)<7.55)goal=desk;
    let budget=dt*(stage?4.35:2.45);
    while(index<goal&&budget>0){
      const [u,v]=route[index+1],dx=u-pose.x,dz=v-pose.z;
      const distance=Math.hypot(dx,dz);
      pose.yaw=Math.atan2(dx,dz);
      if(distance<=budget){pose.x=u;pose.z=v;index++;budget-=distance;}
      else{pose.x+=dx*budget/distance;pose.z+=dz*budget/distance;break;}
    }
    const moving=index<goal;
    pose.walk+=(Number(moving)-pose.walk)*(1-Math.exp(-dt*14));
    pose.wave=moving?0:index===0?1:.35;
    if(!moving){
      const facing=index===0?.28:index===desk?-1.7:-1.35;
      const delta=Math.atan2(player.x-pose.x,player.z-pose.z)-facing;
      pose.yaw=facing+Math.max(-.42,Math.min(.42,Math.atan2(Math.sin(delta),Math.cos(delta))));
    }
    pose.done=index===board;
    return pose;
  };
};
// General Ted • the original cast portrait on a small, articulated parade uniform.
window.createGeneralTed=function({T,scene,shadow,paper,calm}){
  const root=new T.Group();scene.add(root);root.visible=false;
  const foot=shadow(0,0,0,1.13,.82);foot.visible=false;
  const body=new T.Group(),head=new T.Group();
  root.add(body);body.add(head);head.position.y=1.36;
  const tunic=0x294f42,edge=0x122f29,braid=0xffc34a,fur=0x58565a,boots=0x20272a;
  const shape=[new T.BoxGeometry(),new T.SphereGeometry(.5,14,10)];
  const paint=new T.MeshLambertMaterial(),parts=[[],[]],dummy=new T.Object3D(),matrix=new T.Matrix4();
  function part(parent,type,color,x,y,z,w,h,d,angle=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,angle);dummy.updateMatrix();
    parts[type].push({parent,color,local:dummy.matrix.clone()});
  }
  function joint(parent,x,y,z){
    const pivot=new T.Group();parent.add(pivot);pivot.position.set(x,y,z);return pivot;
  }
  const arms=[],legs=[];
  part(body,1,tunic,0,.68,0,.77,.87,.55);
  part(body,1,edge,0,.47,0,.74,.19,.55);
  part(body,0,braid,0,.47,.276,.115,.087,.035);
  for(const sign of [-1,1]){
    const arm=joint(body,sign*.32,.88,0),leg=joint(body,sign*.167,.38,0);
    arms.push(arm);legs.push(leg);
    part(arm,1,tunic,0,-.16,0,.202,.46,.225);
    part(arm,1,braid,0,-.303,0,.186,.049,.2);
    part(arm,1,fur,0,-.403,.008,.18,.21,.21);
    part(leg,1,edge,0,-.1,0,.246,.38,.256);
    part(leg,1,boots,0,-.275,.049,.26,.21,.365);
    part(body,0,braid,sign*.293,.938,.055,.214,.052,.194,-sign*.22);
    part(body,0,edge,sign*.11,.84,.227,.084,.235,.06,-sign*.6);
  }
  for(let i=0;i<3;i++){
    part(body,1,braid,0,.57+.083*i,.275,.035,.04,.027);
    part(body,0,[0xef614f,0xf9c654,0x4ca2d4][i],.11+.049*i,.79,.247,.043,.087,.034);
    part(body,1,braid,.11+.049*i,.736,.27,.055,.055,.018);
  }
  const tail=joint(body,.25,.43,-.18);
  for(let i=0;i<12;i++){
    const t=i/11;
    part(tail,1,i%4<2?0x4e4c50:0x706a69,.54*Math.sin(t*2),.8*t*t-.22*t,-.13*t,.132,.163,.132);
  }
  part(head,1,fur,0,-.02,-.09,.75,.69,.55);
  const texture=new T.TextureLoader().load('../assets/cast/ted.webp');
  texture.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(.897,.907),new T.MeshBasicMaterial({map:texture,alphaTest:.38}));
  head.add(face);face.position.set(0,0,.203);
  const jaw=joint(head,0,-.193,.211);
  part(jaw,1,0x322525,0,-.009,.004,.131,.025,.016);
  part(jaw,1,fur,0,-.03,.007,.152,.04,.025);
  const paws=[];
  for(let i=0;i<2;i++){
    const paw=joint(arms[i],0,-.415,.061);paws.push(paw);
    for(let n=-1;n<=1;n++)part(paw,1,0x747778,n*.046,-.027,.024,.066,.092,.074);
    part(arms[i],0,edge,0,-.22,.082,.14,.035,.04);
    part(arms[i],0,braid,0,-.17,.095,.13,.027,.032);
    part(legs[i],1,boots,0,-.345,.074,.278,.063,.36);
  }
  part(head,1,edge,0,.287,.075,.83,.196,.55,.047);
  part(head,1,tunic,0,.356,.045,.91,.254,.59,.06);
  part(head,1,boots,0,.241,.252,.7,.065,.328);
  part(head,0,braid,0,.278,.328,.61,.026,.024);
  part(head,1,braid,0,.369,.35,.137,.147,.045);
  part(head,1,edge,0,.366,.378,.075,.074,.018);
  // The rescued kitten travels in a sling. All parts stay in Ted’s two existing batches.
  const sling=joint(body,-.475,.598,.177),kitten=joint(sling,0,.11,0);
  part(sling,0,0xc57332,0,-.02,0,.358,.266,.337);
  part(sling,0,braid,0,.083,0,.373,.04,.351);
  for(const s of [-1,1]){
    part(sling,0,boots,.051,.189,s*.139,.037,.32,.031,-.37);
    part(kitten,1,0xe9b687,s*.087,.16,0,.076,.153,.061,s*-.28);
    part(kitten,1,boots,s*.05,.088,.108,.031,.044,.027);
    part(kitten,1,0xffe2bc,s*.063,-.016,.157,.08,.071,.078);
  }
  part(kitten,1,0xeeba86,0,.077,0,.273,.219,.227);
  part(kitten,1,0xffe2bc,0,.04,.104,.124,.072,.067);
  part(kitten,1,0x633933,0,.059,.139,.044,.03,.019);
  const passCard=joint(paws[1],0,-.023,.088);
  part(passCard,0,0xffedbc,0,0,0,.215,.036,.143);
  part(passCard,0,0x006c70,0,.021,.042,.208,.007,.034);
  part(passCard,0,braid,0,-.02,0,.18,.006,.04);
  passCard.scale.setScalar(.0001);sling.scale.setScalar(.0001);
  let rescueAt=-10,hasKitten=false,card=false;
  // Transform each solid in local space; moving the whole character costs two batches.
  const palette=[tunic,0x283f70,0x772e3b];
  let current=0;
  function uniform(i){
    if(current===i||!palette[i])return;
    current=i;
    parts.forEach((items,j)=>{
      items.forEach((item,n)=>{if(item.color===tunic)groups[j].setColorAt(n,new T.Color(palette[i]));});
      groups[j].instanceColor.needsUpdate=true;
    });
  }
  const groups=parts.map((items,i)=>{
    const mesh=new T.InstancedMesh(shape[i],paint,items.length);
    mesh.castShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    items.forEach((p,n)=>mesh.setColorAt(n,new T.Color(p.color)));root.add(mesh);return mesh;
  });
  const g=paper(384,68);g.fillStyle='#10271fea';g.fillRect(0,0,384,68);
  g.fillStyle='#d4ff99';g.fillRect(0,0,7,68);g.textAlign='center';g.font='bold 39px monospace';g.fillText('GENERAL TED',192,48);
  const badgeTex=new T.CanvasTexture(g.canvas);badgeTex.colorSpace=T.SRGBColorSpace;
  const badge=new T.Sprite(new T.SpriteMaterial({map:badgeTex,depthWrite:false}));
  badge.position.set(0,2.028,0);badge.scale.set(1.13,.2,1);root.add(badge);
  const inverse=new T.Matrix4();
  let flinch=0,recover=0,attention=0;
  function place(x,y,z,yaw,t,walk,wave,talk,scan=false,look=0,listen=0){
    root.visible=foot.visible=true;root.position.set(x,y,z);root.rotation.y=yaw;
    foot.position.set(x,y+.037,z);
    const tick=calm?0:t,stride=Math.sin(tick*11)*walk;
    const lift=calm?1:Math.min(1,Math.max(0,(t-rescueAt)/.68));
    const reach=hasKitten?Math.sin(lift*Math.PI):0;
    sling.scale.setScalar(hasKitten?.001+.999*Math.min(1,2*lift):.0001);
    sling.position.y=.598-.42*(1-lift)+.044*stride;
    sling.rotation.z=.07*stride;kitten.rotation.y=.42*Math.sin(tick*2.38);kitten.rotation.x=.06*Math.sin(tick*3);
    passCard.scale.setScalar(card?1:.0001);
    body.position.y=.012*Math.sin(tick*3)+Math.abs(stride)*.038-.113*reach;
    body.rotation.x=.22*reach;
    head.rotation.z=.046*Math.sin(tick*1.85)+(talk?.07*Math.sin(tick*7.1):0);
    head.rotation.y=look+(talk?.067:.094)*Math.sin(tick*(talk?4.4:1.38));
    head.rotation.z+=listen*.15;
    jaw.position.y=-.193-(talk&&!calm?.024*Math.abs(Math.sin(tick*15)):.001);
    jaw.scale.setScalar(talk?1:.001);
    paws[1].rotation.z=wave*.45;
    paws[0].rotation.x=0;
    body.rotation.z=.038*stride;
    body.rotation.y=.078*stride;
    head.rotation.x=.036*Math.sin(tick*4)+(talk?.048*Math.sin(tick*15):0);
    tail.rotation.z=.27*Math.sin(tick*2.25)-.12;
    arms[0].rotation.z=-.14;arms[0].rotation.x=stride*.55;
    arms[1].rotation.x=-stride*.55-wave*.37;
    arms[1].rotation.z=.15+wave*(2.24+.23*Math.sin(tick*8));
    if(talk&&!scan&&walk<.45){
      arms[0].rotation.x=-.69-.24*Math.sin(tick*4.8);arms[0].rotation.z=-.48;
      paws[0].rotation.x=-.43;
    }else paws[0].rotation.x=0;
    if(scan){
      arms[1].rotation.x=-1.36+.17*Math.sin(tick*6);
      arms[1].rotation.z=.35;head.rotation.x=.14;
      paws[1].rotation.x=.41*Math.sin(tick*5);
    }else{
      paws[1].rotation.x=0;
    }
    if(hasKitten){
      arms[0].rotation.x=-.64-.41*reach;arms[0].rotation.z=-.41;
      head.rotation.x+=.47*reach;head.rotation.y-=.35*reach;
    }
    body.position.y-=.17*flinch+.049*recover;
    body.rotation.x+=.31*flinch+.13*recover;
    head.rotation.y+=attention;
    head.rotation.x+=flinch*.167;
    arms[0].rotation.z-=flinch*.82;
    arms[1].rotation.z+=flinch*.69;
    tail.rotation.z+=flinch*.62;
    legs[0].rotation.x=-stride*.6;legs[1].rotation.x=stride*.6;
    root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert();
    parts.forEach((items,i)=>{
      for(let n=0;n<items.length;n++){
        const p=items[n];matrix.multiplyMatrices(inverse,p.parent.matrixWorld).multiply(p.local);
        groups[i].setMatrixAt(n,matrix);
      }
      groups[i].instanceMatrix.needsUpdate=true;
    });
  }
  function hide(){root.visible=foot.visible=false;}
  // Follow the walkable concourse via its open cross-aisles.
  let last=-1,lastStage=-1,turn=0;
  const routePoints=[],arrival=window.boardingArrival();
  let approachingBoard=false;
  function update({player,stage,sector,task,salute=99,reaction,listening,waiting,partner,rescued,escort,towerDone,sorted,gate,beltJam,walkable,reset,outside,evacuated,route,pass,search,searchStart,time,gateTime,carrying,talking}){
    const signal=salute>=0&&salute<1.75?(calm?.5:Math.sin(Math.PI*salute/1.75)):0;
    flinch=reaction?.flinch||0;recover=reaction?.recover||0;
    const partnerAngle=partner?Math.atan2(partner.x-root.position.x,partner.z-root.position.z)-root.rotation.y:0;
    attention=listening&&partner?Math.max(-.73,Math.min(.73,Math.atan2(Math.sin(partnerAngle),Math.cos(partnerAngle)))):0;
    if(rescued&&!hasKitten)rescueAt=reset?time-1:time;
    hasKitten=!!rescued&&stage<6;card=false;
    let x,z,y=0,walk=0,wave=0;
    if(sector){
      const offset=boardingOperation.base[sector];
      const lead=sector==='tower'?2.25:3.6;
      const dx=task[1]-player.x,dz=task[2]-player.z,d=Math.hypot(dx,dz);
      const step=Math.min(lead,Math.max(.1,d-.66))/Math.max(.01,d);
      const side=sector==='hall'?.62:sector==='tower'?.98:1.82;
      let x=player.x+dx*step+side,z=player.z+dz*step;
      if(!walkable(x,z))x-=side*2;
      if(!walkable(x,z)){x=player.x+dx*step;z=player.z+dz*step;}
      const at=root.position,dt=Math.max(0,Math.min(.08,time-last));
      const far=reset||Math.abs(at.z-offset)>40||calm;
      const k=far?1:1-Math.exp(-dt*6);
      const u=far?x:at.x+(x-at.x)*k,v=far?z:at.z+(z-at.z)*k;
      last=time;lastStage=-1;routePoints.length=0;
      if(!walkable(u,v)||Math.hypot(u-player.x,v-player.z)<1.7){root.position.set(x,2.7,z);hide();return;}
      const turnBack=talking||d<1.7||waiting||listening;
      const guide=sector==='apron'&&task[1]===boardingOperation.beats.apron.at(-1)[1];
      badge.visible=d>3.2&&sector==='apron'&&Math.hypot(u-player.x,v-player.z)>3.1;hasKitten=false;
      place(u,2.7,v,turnBack?Math.atan2(player.x-u,player.z-v):Math.atan2(dx,dz),
        time,player.moving||0,signal|| (waiting?.8:guide?.65:d<1.7?.46:0),talking,
        !talking&&!waiting&&sector==='tower'&&d<2.6,0,listening?1:0);
      return;
    }
    if(reset||stage!==2||evacuated)approachingBoard=false;
    if(stage<2||approachingBoard){
      const next=arrival(stage,player,time,reset);
      approachingBoard=stage>0&&!next.done;
      const delta=next.yaw-root.rotation.y;
      const yaw=reset||last<0||time<last?next.yaw:root.rotation.y+
        Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-Math.max(0,time-last)*9));
      last=time;lastStage=stage;routePoints.length=0;
      const dx=player.x-next.x,dz=player.z-next.z,d2=dx*dx+dz*dz;
      if(d2<.48||d2>324){root.position.set(next.x,0,next.z);hide();return;}
      badge.visible=d2>3;
      const glance=Math.atan2(dx,dz)-yaw;
      const look=calm?0:Math.max(-.46,Math.min(.46,Math.atan2(Math.sin(glance),Math.cos(glance))));
      place(next.x,0,next.z,yaw,time,calm?0:next.walk,signal||next.wave,talking,false,look,listening?1:0);
      return;
    }else if(stage===2&&!evacuated){
      x=4.05-escort*.925;z=7.18;walk=.68;wave=escort<2?.92:.05;
    }else if(stage===2){
      x=2.94;z=5.21;wave=1;
    }else if(stage===3){
      x=player.x<0?1.08:-1.08;z=Math.max(-6.42,player.z-1.1);
      y=Math.min(2.7,Math.max(0,(4-z)*.3));walk=player.moving;
    }else if(stage===4&&!pass){
      y=2.7;z=route==='cafe'?-16.21:route==='lounge'?-14.57:-7.88;
      x=route==='lounge'?-9.68:route?18.75:2.49;wave=1;
    }else if(stage===4&&pass&&!sorted){
      const atDoor=player.x>-13.45&&!towerDone;
      y=2.7;
      x=atDoor?-14.96:beltJam?-25.24:towerDone?-22.61:-27.23;
      z=atDoor?-10.42:beltJam?-8.15:towerDone?-15.6:-9.41;
      wave=1;
    }else if(stage===4||stage===5){
      y=2.7;
      x=stage===5?-6.64:-4.59;
      z=stage===5?Math.max(-29.71,Math.min(-19.4,player.z-3.3)):-17.49;
      wave=stage===4||time-gateTime<2?1:.1;
    }else if((stage===6||stage===7)&&!carrying){
      x=-6.89;z=-30.1;y=2.7;wave=talking?1:.12;
    }else if(carrying){
      x=-6.89;z=outside?-39.7:-30.1;y=outside?0:2.7;wave=1;
    }else{hide();return;}
    const dt=Math.min(.08,time-last);
    const snap=calm||reset||last<0||dt<0||stage===8||stage===6&&lastStage!==6||time-last>.6;
    last=time;
    if(snap||stage!==lastStage)routePoints.length=0;
    if(!snap){
      const here=root.position;
      if(stage===4&&here.x>14&&x<0&&routePoints.length===0&&here.z< -12){
        routePoints.push([15,-16.68],[15,-10.47],[-4.6,-10.47]);
      }
      if(stage===4&&pass&&!sorted&&x<=-14.9&&here.x>-16&&routePoints.length===0){
        if(here.z< -12)routePoints.push([-6.1,here.z],[-6.1,-10.4]);
        if(x<-16)routePoints.push([-17.4,-10.4]);
      }
      if(stage===4&&sorted&&here.x< -16&&routePoints.length===0){
        routePoints.push([-20.4,-10.4],[-14,-10.4],[-5.7,-10.4]);
      }
      if(stage===4&&x>14&&here.x<12&&routePoints.length===0){
        routePoints.push([2.5,-5.92],[15.1,-5.92],[15.1,-7.34],[19.65,-7.34]);
      }
      if(stage===4&&here.x>15&&x>15&&z<-13&&here.z>-11&&routePoints.length===0){
        routePoints.push([19.65,-7.34],[19.65,-16.72]);
      }
      if(stage===4&&route==='lounge'&&!pass&&here.z>-9&&!routePoints.length){
        routePoints.push([-6,-6.48],[-6,-14.43]);
      }
      if(stage===5&&here.z> -18.7&&!routePoints.length)routePoints.push([-6.2,-18.94]);
      if(stage===3&&here.z>4.35&&Math.abs(here.x)>1.86&&!routePoints.length)routePoints.push([x,5.15]);
      if(routePoints.length&&Math.hypot(here.x-routePoints[0][0],here.z-routePoints[0][1])<.22)routePoints.shift();
      const [u,v]=routePoints[0]||[x,z];
      const distance=Math.hypot(u-here.x,v-here.z);
      const apart=Math.hypot(player.x-here.x,player.z-here.z);
      const wait=stage===4&&!routePoints.length&&(
        apart>6.5&&Math.hypot(player.x-u,player.z-v)>apart+.35||
        waiting&&!gate&&apart>3.6&&apart<9&&distance>1.1);
      if(wait&&listening)attention*=.65;
      const pace=wait?0:stage===2&&!evacuated?3.8:stage===4?5.75:5.15;
      const k=Math.min(1,dt*pace/Math.max(.001,distance));
      x=here.x+(u-here.x)*k;z=here.z+(v-here.z)*k;
      if(walkable&&stage===4&&!walkable(x,z)){
        if(walkable(x,here.z))z=here.z;
        else if(walkable(here.x,z))x=here.x;
      }
      y=Math.max(0,Math.min(2.7,(4-z)*.3));
      walk=wait?0:Math.min(1,distance*2.9);
      if(wait)wave=calm?.6:.56+.31*Math.sin(time*3.4);
      if(walk>.5){turn=Math.atan2(u-here.x,v-here.z);wave=0;}
    }
    lastStage=stage;
    const dx=player.x-x,dz=player.z-z;
    if(dx*dx+dz*dz<.48||dx*dx+dz*dz>324){root.position.set(x,y,z);hide();return;}
    badge.visible=dx*dx+dz*dz>3;
    const atDoor=stage===4&&pass&&!towerDone&&Math.abs(x+15)<.86&&Math.abs(z+10.42)<1.05;
    const scan=stage===4&&walk<.4&&(gate||atDoor||pass&&!sorted&&x< -16);
    card=scan&&atDoor;
    if(waiting&&walk<.3&&!scan&&stage===4)wave=calm?.53:.57+.31*Math.sin(time*3.6);
    const face=scan?(atDoor?-Math.PI/2:2.82):walk>.5&&!snap?turn:Math.atan2(dx,dz);
    const delta=face-root.rotation.y;
    place(x,y,z,snap?face:root.rotation.y+Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*10),time,walk,signal||(scan?0:wave),talking,scan,
      scan||calm?0:Math.max(-.52,Math.min(.52,Math.atan2(Math.sin(Math.atan2(dx,dz)-face),Math.cos(Math.atan2(dx,dz)-face))+Math.sin(delta)*.67)),
      !talking&&!scan&&(listening||dx*dx+dz*dz<7)?1:0);
  }
  function portrait(t){
    flinch=recover=attention=0;hasKitten=card=false;badge.visible=false;place(-6.89,0,-39.7,Math.PI+.045*Math.sin(t*.64),t,0,calm?0:Math.max(0,Math.sin(t*.67)-.67)*3,false);
  }
  return {update,hide,portrait,uniform,position:root.position,get visible(){return root.visible;}};
};
