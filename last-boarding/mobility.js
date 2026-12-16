'use strict';
window.boardingMovement=function({$,calm,T,camera,blocks,sound}){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let height=0,lift=0,crouch=0,duck=false,stepUp=0,land=0,reach=0,gesture=0,breath=0;
  const hand=new T.Group();camera.add(hand);
  const cloth=new T.MeshLambertMaterial({color:0x5c6250}),leather=new T.MeshLambertMaterial({color:0x322e29});
  const shape=new T.SphereGeometry(.5,10,7);
  function palm(x,y,z,w,h,d,mat,tilt=0){
    const mesh=new T.Mesh(shape,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.rotation.x=tilt;hand.add(mesh);
  }
  palm(0,-.105,.12,.106,.12,.36,cloth,.54);
  palm(0,0,-.03,.113,.062,.15,leather);
  for(let i=0;i<4;i++)palm(.035-i*.024,0,-.115,.024,.034,.122-i*.009,leather,.19);
  palm(.056,.005,-.045,.042,.049,.09,leather,.4);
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
    land=Math.max(0,land-dt*5);gesture=Math.max(0,gesture-dt);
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
  function pose(dt,action,hide){
    const want=hide?0:Math.max(gesture>0?Math.sin(gesture/.42*Math.PI):0,action?Math.min(1,action*5):0);
    reach=calm?0:reach+(want-reach)*Math.min(1,dt*15);
    hand.visible=reach>.035&&!hide;
    if(hand.visible){
      hand.position.set(-.102-(1-reach)*.09,-.066-(1-reach)*.34,-.36-.095*reach);
      hand.rotation.set(.24,-.28,.43+.14*reach);
    }
  }
  return {jump,toggle,reset,tick,footing,pose,grab:()=>{gesture=.42;},
    get y(){return height+stepUp-.47*crouch-(calm?0:Math.sin(land*Math.PI)*.068);},
    get low(){return duck;}};
};

window.boardingLayout=function($){
  const ids=['pad','aim','fire','switch','load','jump','duck'];
  const touch=$('touch'),book=$('logbook'),panel=document.createElement('div');
  panel.id='placeKeys';panel.hidden=true;
  panel.innerHTML='<span>Tasten verschieben</span><button>Standard</button><button>Fertig</button>';
  document.body.append(panel);
  const key=()=> 'ted.boarding.touch.'+(innerWidth>innerHeight?'wide':'tall');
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
    for(const id of ids){
      const el=$(id),p=layout[id];
      for(const k of ['left','top','bottom','right'])el.style.removeProperty(k);
      if(Array.isArray(p)&&p.every(Number.isFinite)&&!touch.hidden)position(el,p[0]*innerWidth,p[1]*innerHeight);
    }
  }
  $('adjustTouch').onclick=()=>{
    book.close();editing=true;previous=touch.hidden;
    touch.hidden=panel.hidden=false;document.body.classList.add('adjusting');refresh();
  };
  touch.addEventListener('pointerdown',e=>{
    if(!editing)return;
    e.preventDefault();e.stopImmediatePropagation();
    const target=e.target.closest('button,#pad');if(!target)return;
    drag=target;target.setPointerCapture(e.pointerId);
  },true);
  touch.addEventListener('pointermove',e=>{if(drag)position(drag,e.clientX,e.clientY);});
  touch.addEventListener('lostpointercapture',()=>{drag=null;});
  panel.querySelector('button').onclick=()=>{try{localStorage.removeItem(key());}catch{}refresh();};
  function finish(){
    const layout={};
    for(const id of ids){
      const r=$(id).getBoundingClientRect();
      layout[id]=[(r.x+r.width/2)/innerWidth,(r.y+r.height/2)/innerHeight];
    }
    try{localStorage.setItem(key(),JSON.stringify(layout));}catch{}
    editing=false;drag=null;touch.hidden=previous;panel.hidden=true;
    document.body.classList.remove('adjusting');book.showModal();
  }
  panel.lastElementChild.onclick=finish;
  window.addEventListener('keydown',e=>{
    if(editing){e.stopImmediatePropagation();if(e.code==='Escape')finish();}
  },true);
  window.addEventListener('resize',refresh);
  $('buttons').addEventListener('input',()=>requestAnimationFrame(refresh));
  new MutationObserver(refresh).observe(touch,{attributes:true,attributeFilter:['hidden']});
  return refresh;
};
