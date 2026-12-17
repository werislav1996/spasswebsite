'use strict';
L4.input=function input(pause,options) {
  const screen=document.querySelector('#screen'),hud=document.querySelector('#hud'),pad=document.querySelector('#pad');
  const coarse=matchMedia('(pointer:coarse)');
  const bindings={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'left',ArrowRight:'right',
    KeyR:'reload',KeyE:'use',KeyF:'light',KeyZ:'zoom',Space:'jump',ControlLeft:'crouch',KeyC:'crouch'};
  let active=false,locked=false,look=null,stick=null,x=0,y=0,yaw=0,pitch=0,slot=0,zoom=false,drag=false;
  const down=new Set(), taps=new Set(), touches=new Map();
  const touchMode=enable=>hud.classList.toggle('touch',enable);
  const clamp=n=>Math.min(1,Math.max(-1,n));
  const press=k=>{if(!down.has(k))taps.add(k);down.add(k);};
  const held=k=>down.has(k)||taps.has(k);
  function turn(dx,dy,mobile){
    const rate=options.sense*.000024*(zoom?.33:1)*(mobile?3:1);
    yaw+=dx*rate;pitch=Math.max(-1.47,Math.min(1.47,pitch-dy*rate));
  }
  function reset(){
    down.clear();taps.clear();touches.clear();look=stick=null;drag=false;x=y=slot=0;
    pad.firstElementChild.style.transform='';
    for(const b of hud.querySelectorAll('.held'))b.classList.remove('held');
  }
  function lock(){
    if(!active||locked||coarse.matches||hud.classList.contains('touch'))return;
    try{screen.requestPointerLock?.()?.catch(()=>{});}catch{}
  }
  document.addEventListener('pointerlockchange',()=>{
    const lost=locked&&document.pointerLockElement!==screen;locked=document.pointerLockElement===screen;
    // Bei einem schnellen Szenenwechsel kann die Freigabe vor der Antwort
    // des Browsers eintreffen. Im Menü darf die Maus nie gefangen bleiben.
    if(locked&&!active)document.exitPointerLock?.();
    if(lost&&active)pause();
  });
  document.addEventListener('keydown',e=>{
    if(!active||e.altKey||e.metaKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return;}
    if(e.repeat)return;
    if(/^Digit[1-5]$/.test(e.code))slot=+e.code.at(-1);
    if(bindings[e.code]){e.preventDefault();press(bindings[e.code]);}
  });
  document.addEventListener('keyup',e=>down.delete(bindings[e.code]));
  document.addEventListener('contextmenu',e=>{if(active)e.preventDefault();});
  screen.addEventListener('wheel',e=>{
    if(!active)return;
    e.preventDefault();
    const slots=[...document.querySelectorAll('#slots button:not(:disabled)')];
    if(!slots.length)return;
    const i=slots.findIndex(el=>el.ariaPressed==='true');
    slot=+slots[(i+(e.deltaY>0?1:-1)+slots.length)%slots.length].dataset.slot;
  },{passive:false});
  document.addEventListener('pointerdown',e=>{
    if(!active)return;
    const key=e.target.closest('[data-key]'),item=e.target.closest('[data-slot]');
    if(item){slot=+item.dataset.slot;return;}
    if(e.target!==screen&&!key&&!(locked&&e.pointerType==='mouse'))return;
    e.preventDefault();
    if(key?.dataset.key==='pause'){pause();return;}
    if(e.pointerType==='mouse'&&!key){
      lock();drag=true;
      press(['fire','zoom','shove'][e.button]);return;
    }
    touchMode(true);
    const id=e.pointerId,k=key?.dataset.key;
    try{(key||screen).setPointerCapture(id);}catch{}
    if(k){
      touches.set(id,key);key.classList.add('held');press(k);
      if(k!=='fire')return;
    }
    if(!key&&e.clientX<innerWidth*.43&&stick==null){
      stick={id,x:e.clientX,y:e.clientY};
    }else if(!look)look={id,x:e.clientX,y:e.clientY};
  });
  document.addEventListener('pointermove',e=>{
    if(!active)return;
    if(e.pointerType==='mouse'&&(locked||drag))turn(e.movementX,e.movementY,false);
    else if(look?.id===e.pointerId){
      turn(e.clientX-look.x,e.clientY-look.y,true);look.x=e.clientX;look.y=e.clientY;
    }else if(stick?.id===e.pointerId){
      const r=pad.offsetWidth*.36||40;
      x=clamp((e.clientX-stick.x)/r);y=clamp((stick.y-e.clientY)/r);
      const m=Math.max(1,Math.hypot(x,y));
      pad.firstElementChild.style.transform='translate('+(x*r/m)+'px,'+(-y*r/m)+'px)';
    }
  });
  function release(e){
    if(e.pointerType==='mouse'){drag=false;down.delete(['fire','zoom','shove'][e.button]);}
    const k=touches.get(e.pointerId);
    if(k){k.classList.remove('held');down.delete(k.dataset.key);touches.delete(e.pointerId);}
    if(stick?.id===e.pointerId){stick=null;x=y=0;pad.firstElementChild.style.transform='';}
    if(look?.id===e.pointerId)look=null;
  }
  document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
  addEventListener('blur',()=>{reset();if(active)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause();});
  function aim(p){yaw=p.yaw;pitch=p.pitch;zoom=p.zoom;}
  function sample(dt,p){
    zoom=p.zoom;
    yaw+=(Number(held('right'))-Number(held('left')))*dt*2.45;
    const result={yaw,pitch,forward:clamp(y+Number(held('w'))-Number(held('s'))),
      right:clamp(x+Number(held('d'))-Number(held('a'))),slot};
    for(const k of ['fire','use','jump','reload','light','shove','crouch','zoom'])result[k]=held(k);
    taps.clear();slot=0;
    return result;
  }
  return {sample,aim,lock,reset,
    get yaw(){return yaw;},get pitch(){return pitch;},
    start(p){aim(p);active=true;touchMode(coarse.matches||navigator.maxTouchPoints>1);screen.focus({preventScroll:true});lock();},
    stop(){active=false;reset();if(document.pointerLockElement===screen)document.exitPointerLock?.();}};
};
