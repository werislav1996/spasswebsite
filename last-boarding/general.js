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
  const ears=[-1,1].map(side=>{
    const ear=joint(head,side*.348,.17,.028);
    part(ear,1,fur,0,.034,0,.162,.266,.148);
    part(ear,1,0xdb9c86,0,.047,.054,.091,.164,.053);
    return ear;
  });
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
  let flinch=0,recover=0,lastLook=-1,turn=0,glance=0;
  function place(x,y,z,yaw,t,walk,wave,talk,scan=false,look=0,listen=0,a={}){
    root.visible=foot.visible=true;root.position.set(x,y,z);root.rotation.y=yaw;
    foot.position.set(x,y+.037,z);
    const tick=calm?0:t,stride=Math.sin(a.phase||0)*walk,run=Math.max(0,Math.min(1,((a.speed||0)-3)/2));
    const duck=a.crouch||0,point=a.gesture||0;
    body.position.x=.034*stride;
    for(let j=0;j<2;j++){
      const side=j?1:-1;
      ears[j].rotation.z=side*(.26+.22*flinch+.1*Math.sin(tick*3+j)+.22*listen);
      legs[j].position.y=.38+.08*Math.max(0,side*Math.cos(a.phase||0))*walk;
      legs[j].scale.y=1-.46*duck;
    }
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
    body.rotation.y=.078*stride+turn;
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

    head.rotation.x+=flinch*.167+(a.look||0)+duck*.26;
    body.position.y-=.167*duck;
    body.rotation.x+=.19*run+.14*duck;
    if(a.state==='WAIT')paws[1].rotation.z+=.25*Math.max(0,Math.sin(tick*5));
    if(a.state==='RESCUE')arms[1].rotation.x-=.83;
    if(a.state==='LOOK_BACK')head.rotation.z-=.16;
    if(a.state==='SALUTE'){arms[1].rotation.z=2.9;arms[1].rotation.x=-.44;paws[1].rotation.z=1.15;}
    tail.rotation.y=.41*Math.sin(tick*3.1)+.16*stride;
    arms[1].rotation.x-=1.29*point;
    if(a.guide){
      // A lowered palm asks Mia to duck. The other paw sweeps her towards
      // the sheltered side of the desks, without dragging her world position.
      const sweep=calm?.5:.5+.5*Math.sin(5*t);
      arms[0].rotation.x-=1.19*a.guide;
      arms[1].rotation.x-=(1.54-.32*sweep)*a.guide;
      arms[1].rotation.z+=(.18+.88*sweep)*a.guide;
      paws[0].rotation.x-=.52*a.guide;
      paws[1].rotation.z+=.62*a.guide;
    }
    if(a.state==='CELEBRATE'&&!hasKitten)arms[0].rotation.z=-2.52+.28*Math.sin(tick*6);
    if(a.state==='DRIVE'){arms[0].rotation.x=-1.1;arms[1].rotation.x=-1.1;}
    if(a.task==='SHOCK'){head.rotation.z+=.3;arms[1].rotation.z+=.8;}
    arms[0].rotation.z-=flinch*.82;
    arms[1].rotation.z+=flinch*.69;
    tail.rotation.z+=flinch*.62;
    legs[0].rotation.x=-stride*(.66+.14*run);legs[1].rotation.x=-legs[0].rotation.x;
    if(a.state==='DRIVE')legs[0].rotation.x=legs[1].rotation.x=-1.33;
    for(let j=0;j<2;j++){
      const leg=legs[j],swing=leg.rotation.x;
      if(a.state!=='DRIVE')leg.position.y-=(1-Math.cos(swing))*.27;
    }
    root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert();
    parts.forEach((items,i)=>{
      for(let n=0;n<items.length;n++){
        const p=items[n];matrix.multiplyMatrices(inverse,p.parent.matrixWorld).multiply(p.local);
        groups[i].setMatrixAt(n,matrix);
      }
      groups[i].instanceMatrix.needsUpdate=true;
    });
  }
  function hide(){root.visible=foot.visible=hasKitten=false;lastLook=-1;turn=glance=0;}
  // Rendering is a pure consumer of the world pose, including timeline poses.
  function update(a,time,s={},talking=false,reaction={},player=null){
    flinch=reaction.flinch||0;recover=reaction.recover||0;
    // Meet Martin's gaze during nearby dialogue. Navigation, combat attention,
    // film poses and the driver's heading remain owned by their simulations.
    if(a.film||time<lastLook||time-lastLook>.4)turn=glance=0;
    const blend=calm?1:1-Math.exp(-Math.max(0,time-lastLook)*9);
    lastLook=time;
    let shoulders=0,eyes=0;
    if(player&&talking&&!a.film&&!(time<s.laraUntil)&&a.state!=='ENGAGE'&&
       a.state!=='DRIVE'&&a.state!=='INTERACT'&&a.state!=='TAKE_COVER'&&a.state!=='GUIDE'&&a.state!=='ALERT'){
      const dx=player.x-a.x,dz=player.z-a.z,distance=dx*dx+dz*dz;
      if(distance>.06&&distance<81){
        const target=Math.atan2(dx,dz)-a.yaw;
        const bearing=Math.atan2(Math.sin(target),Math.cos(target));
        const limit=(a.walk||0)>.3?.14:.63;
        shoulders=Math.max(-limit,Math.min(limit,bearing*.43));
        eyes=Math.max(-.85,Math.min(.85,bearing-shoulders))-(a.head||0);
      }
    }
    turn+=(shoulders-turn)*blend;glance+=(eyes-glance)*blend;
    if(s.rescued&&!hasKitten)rescueAt=time-.18;
    hasKitten=!!s.rescued;card=a.task==='SCAN'&&a.state==='INTERACT';
    badge.visible=a.state!=='CINEMATIC'&&a.state!=='DRIVE'&&!a.film&&!a.close;
    const signal=a.state==='SALUTE'?Math.sin(Math.PI*Math.min(1,(time-s.salute)/1.75)):0;
    const wave=signal||a.wave||(a.state==='LOOK_BACK'||a.state==='CELEBRATE'?.88:
      a.state==='WAIT'&&a.stationary>3?.42+.35*Math.sin(time*3):0);
    place(a.x,a.y,a.z,a.yaw,time,a.walk||0,wave,talking,
      a.state==='INTERACT'||a.state==='DRIVE'||a.scan,(a.head||0)+glance,time<s.laraUntil?1:0,a);
  }
  function portrait(t){
    flinch=recover=turn=glance=0;lastLook=-1;hasKitten=card=false;badge.visible=false;place(-6.89,0,-39.7,Math.PI+.045*Math.sin(t*.64),t,0,calm?0:Math.max(0,Math.sin(t*.67)-.67)*3,false);
  }
  return {update,hide,portrait,uniform,position:root.position,get visible(){return root.visible;}};
};
