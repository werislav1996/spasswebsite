'use strict';
L4.input=function input(pause,options) {
  const screen=document.querySelector('#screen'),hud=document.querySelector('#hud'),pad=document.querySelector('#pad');
  const coarse=matchMedia('(pointer:coarse)');
  const bindings={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'left',ArrowRight:'right',
    KeyR:'reload',KeyE:'use',KeyF:'light',KeyZ:'zoom',Space:'jump',ControlLeft:'crouch',KeyC:'crouch'};
  const buttons=['fire','zoom','shove'];
  let active=false,locked=false,look=null,stick=null,x=0,y=0,yaw=0,pitch=0,slot=0,zoom=false;
  const down=new Map(),taps=new Map(),pointers=new Map();
  let handoff=null;
  let preferred=null;
  const touchMode=enable=>hud.classList.toggle('touch',enable);
  function useTouch(){
    if(hud.classList.contains('touch'))return;
    reset();preferred='touch';touchMode(true);
    if(document.pointerLockElement===screen)document.exitPointerLock?.();
  }
  const clamp=n=>Math.min(1,Math.max(-1,n));
  // Mehrere Finger und Tasten können dieselbe Aktion halten. Ein Abbruch
  // verwirft auch den noch nicht abgetasteten Druck genau dieser Quelle.
  function press(source,key){
    if(!key||down.has(source))return;
    taps.set(source,key);down.set(source,key);
  }
  function lift(source,cancel=false){
    down.delete(source);
    if(cancel)taps.delete(source);
  }
  function turn(dx,dy,mobile){
    const rate=options.sense*.000024*(zoom?.33:1)*(mobile?3:1);
    yaw+=dx*rate;pitch=Math.max(-1.47,Math.min(1.47,pitch-dy*rate));
  }
  function release(id,cancel){
    const target=pointers.get(id);
    if(!target)return;
    pointers.delete(id);lift(id,cancel);
    if(handoff===id)handoff=null;
    if(target!==screen&&![...pointers.values()].includes(target))target.classList.remove('held');
    if(target.hasPointerCapture?.(id))target.releasePointerCapture(id);
    if(stick?.id===id){stick=null;x=y=0;pad.firstElementChild.style.transform='';}
    if(look?.id===id)look=null;
  }
  let wasHeld=false,neutral=false;
  function reset(){
    for(const id of pointers.keys())release(id,true);
    down.clear();taps.clear();slot=0;
    // Der Spielkern erkennt unter anderem Zoomen an der steigenden Flanke.
    // Vor neu gedrückten Tasten einmal das Loslassen an ihn weiterreichen.
    neutral=wasHeld;
  }
  function lock(){
    if(!active||locked||hud.classList.contains('touch'))return;
    try{screen.requestPointerLock?.()?.catch(()=>{});}catch{}
  }
  function interrupt(){
    reset();
    if(active)pause();
  }
  document.addEventListener('pointerlockchange',()=>{
    const lost=locked&&document.pointerLockElement!==screen;locked=document.pointerLockElement===screen;
    // Ein Finger kann den Zeiger absichtlich freigeben. Escape dagegen pausiert.
    const touch=hud.classList.contains('touch');
    if(locked&&(!active||touch))document.exitPointerLock?.();
    if(lost&&active&&!touch)interrupt();
  });
  document.addEventListener('keydown',e=>{
    if(!active||e.altKey||e.metaKey||e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();interrupt();return;}
    if(/^Digit[1-5]$/.test(e.code))slot=+e.code.at(-1);
    if(bindings[e.code]){e.preventDefault();press(e.code,bindings[e.code]);}
  });
  document.addEventListener('keyup',e=>lift(e.code));
  document.addEventListener('contextmenu',e=>{if(active)e.preventDefault();});
  screen.addEventListener('wheel',e=>{
    if(!active)return;
    e.preventDefault();
    const slots=[...document.querySelectorAll('#slots button:not(:disabled)')];
    if(!slots.length)return;
    const i=slots.findIndex(el=>el.ariaPressed==='true');
    slot=+slots[(i+(e.deltaY>0?1:-1)+slots.length)%slots.length].dataset.slot;
  },{passive:false});
  // Bei gleichzeitig gedrückten Maustasten kommt pointerup erst mit der
  // letzten Taste. mousedown und mouseup liefern jede Taste einzeln.
  document.addEventListener('mousedown',e=>{
    if(!active||e.target!==screen||e.sourceCapabilities?.firesTouchEvents)return;
    e.preventDefault();
    if(hud.classList.contains('touch')&&options.control!=='touch'){
      // Der erste Klick nach dem Wechsel bindet nur den Zeiger.
      reset();preferred='mouse';touchMode(false);lock();return;
    }
    lock();press('mouse'+e.button,buttons[e.button]);
  });
  document.addEventListener('mouseup',e=>lift('mouse'+e.button));
  document.addEventListener('pointerdown',e=>{
    if(!active)return;
    const key=e.target.closest('[data-key]'),item=e.target.closest('[data-slot]');
    if(item){
      if(!item.disabled)slot=+item.dataset.slot;
      return;
    }
    if(e.target!==screen&&!key||e.pointerType==='mouse'&&!key)return;
    e.preventDefault();
    if(key?.hidden||key?.disabled)return;
    if(key?.dataset.key==='pause'){interrupt();return;}
    if(options.control==='mouse'&&!key){
      // Auch auf einem Telefon bleibt das Menü nach manueller Mauswahl erreichbar.
      if(!locked)interrupt();
      return;
    }
    const wasLocked=document.pointerLockElement===screen;
    useTouch();
    const id=e.pointerId,k=key?.dataset.key,target=key||screen;
    pointers.set(id,target);
    try{target.setPointerCapture(id);}catch{}
    if(k){
      key.classList.add('held');press(id,k);
      if(k!=='fire')return;
    }
    // Bei der ersten Berührung unter Pointer Lock meldet Chrome für
    // pointerdown noch die Mausposition. touchstart kennt bereits den Finger.
    if(wasLocked&&e.pointerType==='touch'&&!key){handoff=id;return;}
    beginDrag(id,e,!!key);
  });
  function beginDrag(id,e,onButton){
    const start={id,x:e.clientX,y:e.clientY};
    if(!onButton&&start.x<innerWidth*.43&&!stick)stick=start;
    else if(!look)look=start;
  }
  document.addEventListener('touchstart',e=>{
    if(handoff==null||!e.changedTouches.length)return;
    beginDrag(handoff,e.changedTouches[0],false);handoff=null;
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(!active)return;
    if(handoff===e.pointerId){beginDrag(handoff,e,false);handoff=null;return;}
    if(e.pointerType==='mouse'&&(locked||buttons.some((_,i)=>down.has('mouse'+i))))turn(e.movementX,e.movementY,false);
    else if(look?.id===e.pointerId){
      turn(e.clientX-look.x,e.clientY-look.y,true);look.x=e.clientX;look.y=e.clientY;
    }else if(stick?.id===e.pointerId){
      const r=pad.offsetWidth*.36||40;
      x=clamp((e.clientX-stick.x)/r);y=clamp((stick.y-e.clientY)/r);
      const m=Math.max(1,Math.hypot(x,y));
      pad.firstElementChild.style.transform='translate('+(x*r/m)+'px,'+(-y*r/m)+'px)';
    }
  });
  document.addEventListener('pointerup',e=>release(e.pointerId,false));
  document.addEventListener('pointercancel',e=>{
    release(e.pointerId,true);
    if(e.pointerType==='mouse')buttons.forEach((_,i)=>lift('mouse'+i,true));
  });
  document.addEventListener('lostpointercapture',e=>release(e.pointerId,true));
  addEventListener('blur',interrupt);
  addEventListener('pagehide',interrupt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
  let portrait=innerHeight>innerWidth;
  addEventListener('resize',()=>{
    const now=innerHeight>innerWidth;
    if(portrait!==now)reset();
    portrait=now;
  });
  window.screen.orientation?.addEventListener('change',reset);
  function aim(p){yaw=p.yaw;pitch=p.pitch;zoom=p.zoom;}
  function sample(dt,p){
    zoom=p.zoom;
    if(neutral){
      neutral=wasHeld=false;
      return {yaw,pitch,forward:0,right:0,slot:0};
    }
    for(const [id,target] of pointers)if(target.hidden)release(id,true);
    const held=new Set(down.values());
    for(const k of taps.values())held.add(k);
    yaw+=(Number(held.has('right'))-Number(held.has('left')))*dt*2.45;
    const result={yaw,pitch,forward:clamp(y+Number(held.has('w'))-Number(held.has('s'))),
      right:clamp(x+Number(held.has('d'))-Number(held.has('a'))),slot};
    for(const k of ['fire','use','jump','reload','light','shove','crouch','zoom'])result[k]=held.has(k);
    wasHeld=held.size>0||!!slot;
    taps.clear();slot=0;
    return result;
  }
  return {sample,aim,lock,reset,
    get yaw(){return yaw;},get pitch(){return pitch;},
    start(p){
      reset();aim(p);active=true;
      const automatic=preferred?preferred==='touch':coarse.matches;
      touchMode(options.control==='touch'||options.control!=='mouse'&&automatic);
      screen.focus({preventScroll:true});lock();
    },
    stop(){active=false;reset();if(document.pointerLockElement===screen)document.exitPointerLock?.();}};
};
