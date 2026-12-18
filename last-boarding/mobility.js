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
  const hand=new T.Group();camera.add(hand);
  let use='press';
  const cloth=new T.MeshLambertMaterial({color:0x5c6250}),leather=new T.MeshLambertMaterial({color:0x322e29});
  const shape=new T.SphereGeometry(.5,10,7);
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
    toggle(false);hand.visible=false;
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
  function pose(dt,action,hide,point=null){
    const want=hide?0:Math.max(gesture>0?Math.sin(gesture/(use==='ticket'?.89:.42)*Math.PI):0,action?Math.min(1,action*5):0);
    reach=calm?0:reach+(want-reach)*Math.min(1,dt*15);
    hand.visible=reach>.035&&!hide;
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
      for(let i=0;i<4;i++){
        const digit=hand.children[i+2],bend=(i?1.03:.28)*reach;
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

// Keep the hips in world space, so pitching the camera down reveals boots instead of moving the body.
window.boardingLegs=function(T,scene){
  const rig=new T.Group(),joints=[],cloth=new T.MeshLambertMaterial({color:0x485447}),rubber=new T.MeshPhongMaterial({color:0x252925});
  const round=new T.SphereGeometry(.5,12,8);
  const add=(parent,x,y,z,w,h,d,material)=>{
    const m=new T.Mesh(round,material);
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);
  };
  for(const s of [-1,1]){
    const hip=new T.Group(),knee=new T.Group();rig.add(hip);hip.add(knee);
    hip.position.x=s*.139;knee.position.y=-.412;
    add(hip,0,-.23,0,.238,.54,.257,cloth);add(knee,0,-.185,0,.187,.468,.196,cloth);
    add(knee,0,0,-.094,.189,.18,.1,rubber);
    add(knee,0,-.366,-.062,.208,.187,.342,rubber);
    add(knee,0,-.293,.017,.189,.19,.206,rubber);
    joints.push({s,hip,knee});
  }
  scene.add(rig);rig.visible=false;
  return (p,eye,show,calm)=>{
    rig.visible=show&&p.pitch<-.54;
    if(!rig.visible)return;
    const crouch=eye.crouching;
    rig.position.set(p.x,eye.top-.705+crouch*.18,p.z);
    rig.rotation.y=-p.yaw;
    for(const {s,hip,knee} of joints){
      const swing=calm?0:s*Math.sin(p.stride)*p.moving;
      hip.rotation.x=.19+.54*swing+.79*crouch;
      hip.rotation.z=s*.084;
      knee.rotation.x=-.16-.56*Math.max(0,swing)-1.43*crouch;
    }
  };
};
