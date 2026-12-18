'use strict';
// Movement in world units. Derive head movement from the distance actually travelled.
window.boardingStride=function(){
  const damp=(from,to,rate,dt)=>from+(to-from)*-Math.expm1(-rate*dt);
  let lastYaw=null,turn=0,drive=0,stretch=0,brake=0;
  function reset(){lastYaw=null;turn=drive=stretch=brake=0;}
  function steer(p,dt,x,z,running){
    const dot=x*p.vx+z*p.vz;
    const rate=dot<0?25:x||z?(running?11:16):27;
    p.vx=damp(p.vx,x,rate,dt);p.vz=damp(p.vz,z,rate,dt);
    if(Math.abs(p.vx)<.003)p.vx=0;
    if(Math.abs(p.vz)<.003)p.vz=0;
  }
  function track(p,dt,distance,running){
    const speed=distance/Math.max(.00001,dt);
    p.moving=damp(p.moving,Math.min(1,speed/3),17,dt);
    const goal=running?Math.min(1,speed/4.2):0;
    p.sprint=damp(p.sprint,goal,goal>p.sprint?6.6:12.8,dt);
    stretch=damp(stretch,p.sprint,9,dt);
    const spin=lastYaw===null?0:Math.max(-1,Math.min(1,(p.yaw-lastYaw)/Math.max(.001,dt*4)));
    lastYaw=p.yaw;turn=damp(turn,spin,11,dt);
    const forward=(p.vx*Math.sin(p.yaw)-p.vz*Math.cos(p.yaw))/7;
    drive=damp(drive,forward,7,dt);
    brake=damp(brake,drive-forward,15,dt);
  }
  return {reset,steer,track,get roll(){return -.013*turn;},get pitch(){return -.031*brake;},get stretch(){return stretch;}};
};

window.boardingMovement=function({$,calm,T,camera,blocks,sound}){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let height=0,lift=0,crouch=0,duck=false,stepUp=0,land=0,reach=0,gesture=0,breath=0;
  const hand=new T.Group();camera.add(hand);hand.name='Martins Stützhand';
  const railPoint=new T.Vector3(),worldTurn=new T.Quaternion(),flat=new T.Quaternion(),yawAxis=new T.Vector3(0,1,0);
  let use='press';
  const cloth=new T.MeshLambertMaterial({color:0x5c6250}),leather=new T.MeshLambertMaterial({color:0x322e29});
  const shape=new T.SphereGeometry(.5,10,7);
  const sleeve=new T.Mesh(new T.CylinderGeometry(.079,.11,1,12),new T.MeshLambertMaterial({color:0x977c53}));
  const cuff=new T.Vector3(),elbow=new T.Vector3(),up=new T.Vector3(0,1,0);
  camera.add(sleeve);sleeve.visible=false;
  function palm(x,y,z,w,h,d,mat,tilt=0){
    const mesh=new T.Mesh(shape,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.rotation.x=tilt;hand.add(mesh);
  }
  palm(0,-.105,.12,.106,.12,.36,cloth,.54);
  palm(0,0,-.03,.113,.062,.15,leather);
  for(let i=0;i<4;i++)palm(.035-i*.024,0,-.115,.024,.034,.122-i*.009,leather,.19);
  palm(.056,.005,-.045,.042,.049,.09,leather,.4);
  const card=document.createElement('canvas');card.width=256;card.height=144;
  const ink=card.getContext('2d');
  ink.fillStyle='#fff3cd';ink.fillRect(0,0,256,144);ink.fillStyle='#0d424a';ink.fillRect(0,0,256,42);
  ink.fillStyle='#ffcf6b';ink.font='bold 26px Arial';ink.fillText('TED AIRWAYS',10,31);
  ink.fillStyle='#132b34';ink.font='bold 39px monospace';ink.fillText('141   B7',10,86);
  for(let i=0;i<45;i++)ink.fillRect(10+5*i,95,i%3+1,36);
  const map=new T.CanvasTexture(card);map.colorSpace=T.SRGBColorSpace;
  const pass=new T.Mesh(new T.PlaneGeometry(.168,.094),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  pass.rotation.set(-.43,.16,-.32);pass.position.set(.055,.066,-.137);hand.add(pass);
  hand.visible=false;
  function toggle(value=!duck){duck=value;$('duck').setAttribute('aria-pressed',String(duck));}
  function jump(){
    if(lift||height||stepUp)return;
    if(duck){toggle(false);return;}
    lift=3.45;sound(132,88,.08,.024);
  }
  function reset(){
    height=lift=crouch=stepUp=land=reach=gesture=breath=0;
    toggle(false);sleeve.visible=hand.visible=false;
  }
  function tick(dt,p){
    crouch+=(Number(duck)-crouch)*Math.min(1,dt*12);
    if(lift||height){
      lift-=12*dt;height+=lift*dt;
      if(height<=0){height=lift=0;land=1;sound(126,42,.125,.059);}
    }
    land=Math.max(0,land-dt*3.75);gesture=Math.max(0,gesture-dt);
    if(p.sprint>.6){
      breath-=dt;
      if(breath<=0){breath=.84;sound(89,65,.28,.012);}
    }
    return 1-.49*crouch;
  }
  function footing(x,z,dt){
    let top=0;
    for(const b of blocks)if(b.low&&Math.abs(x-b.x)<b.w+.29&&Math.abs(z-b.z)<b.d+.29)top=b.low;
    stepUp+=(top-stepUp)*Math.min(1,dt*17);
    if(!top&&stepUp<.002)stepUp=0;
  }
  function pose(dt,action,hide,point=null,rail=null,vault=0){
    const brace=rail&&vault>0?Math.min(1,vault/.19):0;
    const want=hide?0:Math.max(brace,gesture>0?Math.sin(gesture/(use==='ticket'?.89:.42)*Math.PI):0,action?Math.min(1,action*5):0);
    reach=calm?0:reach+(want-reach)*Math.min(1,dt*15);
    hand.visible=reach>.035&&!hide;sleeve.visible=false;
    if(hand.visible){
      hand.position.set(-.102-(1-reach)*.09,-.066-(1-reach)*.34,-.36-.095*reach);
      if(point){
        hand.position.x+=(point.x-.035-hand.position.x)*reach;
        hand.position.y+=(point.y-.03-hand.position.y)*reach;
        hand.position.z+=(Math.min(-.2,point.z+.12)-hand.position.z)*reach;
      }
      pass.visible=use==='ticket'&&gesture>0;
      hand.rotation.set(.24,-.28,.43+.14*reach);
      if(pass.visible)hand.rotation.z=.11;
      if(gesture>0&&use==='lift')hand.rotation.x-=.45*reach;
      if(brace){
        // Pin the palm to the near half of the painted cap, in world space.
        // It slips below the frame naturally when looking straight ahead.
        const dir=Math.cos(camera.rotation.y)>0?1:-1;
        const x=clamp(camera.position.x-dir*.385,rail.x-rail.w+.09,rail.x+rail.w-.09);
        railPoint.set(x,.802,rail.z+dir*.086);camera.worldToLocal(railPoint);
        hand.position.lerp(railPoint,brace);
        flat.setFromAxisAngle(yawAxis,dir===1?0:Math.PI);
        camera.getWorldQuaternion(worldTurn).invert().multiply(flat);
        hand.quaternion.slerp(worldTurn,brace);pass.visible=false;
        cuff.set(0,-.054,.08).applyQuaternion(hand.quaternion).add(hand.position);
        elbow.set(-.47,-.47,.056);
        sleeve.position.lerpVectors(elbow,cuff,.5);
        elbow.subVectors(cuff,elbow);sleeve.scale.y=elbow.length();
        sleeve.quaternion.setFromUnitVectors(up,elbow.normalize());sleeve.visible=true;
      }
      for(let i=0;i<4;i++){
        const digit=hand.children[i+2],bend=(i?1.03:.28)*reach*(1-brace*.95);
        digit.rotation.x=.19-bend;digit.position.y=-.031*Math.sin(bend);
        digit.position.z=-.06-.055*Math.cos(bend);
      }
    }
  }
  return {jump,toggle,reset,tick,footing,pose,grab:(type='press')=>{use=type;gesture=type==='ticket'?.89:.42;},
    get y(){return height+stepUp-.47*crouch;},
    get impact(){return calm?0:Math.sin((1-land)*Math.PI*2)*land*land;},
    get reaching(){return reach;},get airborne(){return height>0;},
    get crouching(){return crouch;},get low(){return duck;}};
};

window.boardingLayout=function($){
  const extras=$('extras'),lefty=$('leftHanded');
  const ids=['pad','aim','fire','switch','load','jump','duck','pop','star','inspectGear'];
  const touch=$('touch'),book=$('logbook'),panel=document.createElement('div');
  panel.id='placeKeys';panel.hidden=true;
  panel.innerHTML='<span>Tasten verschieben</span><button>Standard</button><button>Fertig</button>';
  document.body.append(panel);
  const key=()=> 'ted.boarding.touch.'+(innerWidth>innerHeight?'wide':'tall')+(lefty.checked?'.left':'');
  let editing=false,previous=false,drag=null;
  function position(el,x,y){
    const r=el.getBoundingClientRect();
    const px=Math.min(innerWidth-r.width-5,Math.max(5,x-r.width/2));
    const py=Math.min(innerHeight-r.height-5,Math.max(5,y-r.height/2));
    const offsetX=el.id==='pad'?0:(r.width-el.offsetWidth)/2;
    const offsetY=(r.height-el.offsetHeight)*(el.id==='pad'?1:.5);
    Object.assign(el.style,{left:(px+offsetX)+'px',top:(py+offsetY)+'px',bottom:'auto',right:'auto'});
  }
  function refresh(){
    let layout={};
    try{layout=JSON.parse(localStorage.getItem(key())||'{}')||{};}catch{}
    document.body.classList.toggle('lefty',lefty.checked);
    for(const id of ids)for(const k of ['left','top','bottom','right'])$(id).style.removeProperty(k);
    if(touch.hidden)return;
    const rects=ids.map(id=>$(id).getBoundingClientRect());
    ids.forEach((id,i)=>{
      const el=$(id),p=layout[id],r=rects[i];
      if(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))position(el,p[0]*innerWidth,p[1]*innerHeight);
      else if(lefty.checked)position(el,innerWidth-r.x-r.width/2,r.y+r.height/2);
    });
  }
  $('adjustTouch').onclick=()=>{
    book.close();editing=true;previous=touch.hidden;
    extras.hidden=false;
    for(const b of extras.children)b.disabled=false;
    touch.hidden=panel.hidden=false;document.body.classList.add('adjusting');refresh();
  };
  for(const host of [touch,extras]){
  host.addEventListener('pointerdown',e=>{
    if(!editing)return;
    e.preventDefault();e.stopImmediatePropagation();
    const target=e.target.closest('button,#pad');if(!target)return;
    drag=target;target.setPointerCapture(e.pointerId);
  },true);
  host.addEventListener('pointermove',e=>{if(drag)position(drag,e.clientX,e.clientY);});
  host.addEventListener('lostpointercapture',()=>{drag=null;});
  }
  panel.querySelector('button').onclick=()=>{try{localStorage.removeItem(key());}catch{}refresh();};
  function finish(){
    const layout={};
    for(const id of ids){
      const r=$(id).getBoundingClientRect();
      layout[id]=[(r.x+r.width/2)/innerWidth,(r.y+r.height/2)/innerHeight];
    }
    try{localStorage.setItem(key(),JSON.stringify(layout));}catch{}
    editing=false;drag=null;touch.hidden=previous;extras.hidden=true;panel.hidden=true;
    document.body.classList.remove('adjusting');book.showModal();
  }
  panel.lastElementChild.onclick=finish;
  window.addEventListener('keydown',e=>{
    if(editing){e.stopImmediatePropagation();if(e.code==='Escape')finish();}
  },true);
  window.addEventListener('resize',refresh);
  lefty.addEventListener('change',refresh);
  $('buttons').addEventListener('input',()=>requestAnimationFrame(refresh));
  new MutationObserver(refresh).observe(touch,{attributes:true,attributeFilter:['hidden']});
  return refresh;
};

// Use the browser's standard gamepad mapping, including menus and the two stations.
window.boardingPad=function({$,state,step,aim,duck,jump,swap,load,take,trigger,pause,extra,inspect,talk,peek}){
  const axis=v=>Math.abs(v||0)>.17?Math.sign(v)*(Math.abs(v)-.17)/.83:0;
  let old=[],held=false,seen=false;
  function release(){
    if(held){trigger(false);held=false;}
    if(old[6])aim(false);
    old=[];step(0,0,0,0);peek?.(0);
  }
  return dt=>{
    if(!navigator.getGamepads||document.hidden)return;
    let pad;
    try{pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard');}catch{return;}
    if(!pad){if(seen){release();seen=false;}return;}
    seen=true;
    const press=pad.buttons.map(b=>b.pressed),hit=i=>press[i]&&!old[i];
    const running=state()==='play'&&!document.querySelector('dialog[open]');
    if(running){
      step(axis(pad.axes[0]),axis(pad.axes[1]),axis(pad.axes[2])*dt,axis(pad.axes[3])*dt);
      peek?.(Number(!!press[11])-Number(!!press[10]));
      if(hit(0))jump();if(hit(1))duck();if(hit(2))load();if(hit(3))swap();
      if(hit(4))take();
      if(hit(5))extra?.('pop');
      if(hit(12))extra?.('star');
      if(hit(13))inspect?.();
      if(hit(14))talk?.();
      if(!!press[6]!==!!old[6])aim(!!press[6]);
      if(!!press[7]!==held){held=!!press[7];trigger(held);}
      if(hit(9))pause();
    }else{
      step(0,0,0,0);held=false;
      const dialog=document.querySelector('dialog[open]');
      const scope=dialog||document.querySelector('#panel:not([hidden]),#brief:not([hidden])');
      if(scope&&(hit(12)||hit(13)||hit(14)||hit(15)||hit(0)||hit(9)||hit(1))){
        const items=[...scope.querySelectorAll('button:not(:disabled),select,input')].filter(b=>!b.closest('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
        const current=items.indexOf(document.activeElement);
        if(hit(1)&&dialog)dialog.close();
        else if(hit(9)&&state()==='pause')$('go').click();
        else if(hit(9)&&!dialog)items.find(b=>['twResume','twPause','sortingNext'].includes(b.id)||b.matches('.sort-pause'))?.click();
        else if(hit(0))(items[current]||items[0])?.click();
        else if(items.length){
          const dir=hit(12)||hit(14)?-1:1;
          const selected=items[current<0?0:(current+dir+items.length)%items.length];
          if(selected)selected.focus();
        }
      }
    }
    old=press;
  };
};

// Body and feet are attached to the player, independent of the view pitch.
// Two batches cover the clothing and boots while the camera is looking down.
window.boardingLegs=function(T,scene,floorAt=()=>0){
  const rig=new T.Group(),joints=[],pieces=[];
  const mat=new T.MeshLambertMaterial(),tint=new T.Color();
  // Local fabric grain moves with each leg. Resolve the weave only when
  // the projected thread spacing is large enough to avoid aliasing.
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 uniformPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n uniformPoint=position;');
    shader.fragmentShader='varying vec3 uniformPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 u=uniformPoint;
      float warp=(u.x+.27*u.y+.37*u.z)*94.;
      float weft=(u.y-.21*u.x-.45*u.z)*133.;
      float tooth=(1.-smoothstep(.14,.56,max(fwidth(warp),fwidth(weft))));
      float thread=cos(warp*6.283)*cos(weft*6.283);
      float fold=sin(u.y*28.+u.z*3.4+sin(u.x*7.))*sin(u.x*6.+u.z*3.);
      float seam=1.-smoothstep(.003,.014,abs(abs(u.x)-.318));
      float stitch=step(.43,fract((u.y+u.z)*34.));
      diffuseColor.rgb*=1.+tooth*.16*thread+.057*fold+seam*(.19*stitch-.09);
    `);
  };
  const soft=new T.InstancedMesh(new T.SphereGeometry(.5,16,10),mat,24);
  const hard=new T.InstancedMesh(new T.BoxGeometry(),mat,56);
  soft.name='Martin · Bekleidung';hard.name='Martin · Gurt und Stiefel';
  soft.count=hard.count=0;soft.visible=hard.visible=false;
  soft.frustumCulled=hard.frustumCulled=false;scene.add(soft,hard);
  const cloth=0x687257,dark=0x394338,strap=0x535941,rubber=0x282c2a,leather=0x6c5740;
  function add(batch,parent,x,y,z,w,h,d,hex){
    const index=batch.count++,bind=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
    batch.setColorAt(index,tint.setHex(hex));pieces.push({batch,parent,index,bind});
  }
  const waist=new T.Group();rig.add(waist);
  add(soft,waist,0,.024,.032,.512,.276,.342,cloth);
  add(soft,waist,0,.255,.112,.52,.53,.335,0x977c53);
  add(hard,waist,0,.191,.038,.39,.242,.224,0x465042);
  add(hard,waist,0,.297,.014,.292,.058,.116,0x262e28);
  add(hard,waist,0,.328,.014,.238,.008,.023,0xdda548);
  add(hard,waist,0,.32,-.038,.041,.028,.075,0x171c1a);
  add(hard,waist,0,.334,-.058,.022,.008,.035,0xb5a066);
  for(let i=0;i<5;i++)add(hard,waist,(i-2)*.052,.321,-.015,.036,.013,.046,0x505749);
  add(hard,waist,0,.055,.023,.485,.078,.329,dark);
  add(hard,waist,0,.057,-.154,.103,.057,.032,0x877859);
  add(hard,waist,0,.058,-.172,.057,.031,.01,0x36352c);
  for(const side of [-1,1]){
    const hip=new T.Group(),knee=new T.Group(),ankle=new T.Group();
    rig.add(hip);hip.add(knee);knee.add(ankle);
    hip.position.x=side*.138;knee.position.y=ankle.position.y=-.437;
    add(hard,waist,side*.207,.083,-.092,.096,.153,.094,strap);
    add(hard,waist,side*.207,.159,-.1,.096,.018,.096,0x777558);
    add(hard,waist,side*.207,.171,-.1,.033,.01,.096,0x30382b);
    add(hard,waist,side*.166,.321,.028,.037,.019,.149,0x7b795c);
    for(const z of [-.03,.054])add(hard,waist,side*.166,.332,z,.044,.008,.015,0x2d3027);
    add(hard,waist,side*.207,.113,-.148,.096,.064,.022,0x60654e);
    add(hard,waist,side*.207,.084,-.156,.029,.065,.018,0x2c302a);
    add(soft,hip,0,-.22,0,.236,.531,.26,cloth);
    add(soft,hip,0,-.289,0,.246,.083,.264,dark);
    add(soft,hip,0,-.289,0,.249,.036,.27,0x76775c);
    add(hard,hip,side*.035,-.275,-.131,.053,.056,.022,0x353d36);
    add(hard,hip,side*.035,-.278,-.144,.039,.025,.008,0x858061);
    add(hard,hip,side*.082,-.228,-.02,.09,.154,.183,0x465144);
    add(hard,hip,side*.095,-.196,-.022,.087,.047,.193,0x5e6752);
    add(soft,knee,0,0,-.018,.212,.223,.198,dark);
    add(soft,knee,0,-.013,-.084,.189,.175,.098,0x30362d);
    add(hard,knee,0,-.018,-.134,.112,.02,.009,0x515344);
    add(soft,knee,0,-.178,0,.187,.396,.192,cloth);
    add(soft,ankle,0,.064,.012,.175,.245,.184,leather);
    add(soft,ankle,0,-.015,-.086,.189,.153,.369,leather);
    add(soft,ankle,0,-.025,-.178,.188,.128,.192,rubber);
    add(hard,ankle,0,-.085,-.084,.166,.038,.321,rubber);
    for(let i=0;i<3;i++)add(hard,ankle,0,.038+i*.022,-.103+i*.01,.129,.01,.019,0x171b17);
    joints.push({side,hip,knee,ankle});
  }
  const world=new T.Matrix4();
  return (p,eye,show,calm)=>{
    soft.visible=hard.visible=!!(show&&p.pitch<-.51);
    if(!soft.visible)return;
    const crouch=eye.crouching,vault=eye.vault||0,lean=eye.lean||0;
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw),base=floorAt(p.z,p.x);
    const hipHeight=eye.top-.606+.08*crouch;
    const back=.008+.059*crouch;
    rig.position.set(p.x-s*back,hipHeight,p.z+c*back);
    rig.rotation.y=-p.yaw;
    waist.position.z=.145-.034*crouch;waist.position.x=lean*.17;waist.rotation.z=-lean*.57;waist.rotation.x=-.14*crouch;
    const speed=calm?0:p.moving,phase=p.stride||0;
    for(const {side,hip,knee,ankle} of joints){
      const swing=Math.sin(phase)*side*speed;
      const lift=Math.max(0,Math.cos(phase)*side)*speed;
      const z=-.106-side*.055-swing*(.233-.096*crouch)-vault*(side===1?.205:.078);
      const ground=floorAt(rig.position.z+hip.position.x*s+z*c,rig.position.x+hip.position.x*c-z*s);
      const footY=(eye.airborne||vault?base+Math.max(0,eye.top-base-1.57):ground)
        +.104+.085*lift+vault*(side===1?.27:.155);
      // Two equal links solve the knee bend, keeping each sole level on
      // the sloping escalator even when one foot is higher than the other.
      const down=Math.max(.14,hipHeight-footY),bend=Math.acos(Math.min(1,Math.hypot(down,z)/.874));
      hip.rotation.x=Math.atan2(-z,down)+bend;knee.rotation.x=-2*bend;
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x;ankle.rotation.y=-.09*side;
    }
    rig.updateMatrixWorld(true);
    for(const part of pieces)part.batch.setMatrixAt(part.index,world.multiplyMatrices(part.parent.matrixWorld,part.bind));
    soft.instanceMatrix.needsUpdate=hard.instanceMatrix.needsUpdate=true;
  };
};
