const keys={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',KeyJ:'light',KeyK:'heavy',KeyE:'grab',Space:'dodge',KeyQ:'special',Tab:'target',KeyF:'jump',ShiftLeft:'block',ShiftRight:'block',KeyT:'formation',KeyR:'boss',Digit1:'challenge1',Digit2:'challenge2'};
export class Input {
 constructor(active,pause,turn,wake){
  this.clear();
  const listen=(name,fn)=>window.addEventListener(name,fn,{passive:false});
  const press=(id,k)=>{if(!this.down.has(id))this.tap.add(k);this.down.set(id,k)};
  listen('keydown',e=>{
   if(e.code==='Escape'&&!e.repeat){pause();return}
   if(!active()||!keys[e.code])return;
   e.preventDefault();if(!e.repeat)press(e.code,keys[e.code]);
  });
  listen('keyup',e=>this.down.delete(e.code));
  listen('contextmenu',e=>{if(active())e.preventDefault()});
  listen('pointerdown',e=>{
   wake();
   if(!active())return;
   const el=e.target.closest('[data-key]');
   if(!el && e.target.closest('button,a,input,select'))return;
   e.preventDefault();
   const id=e.pointerId; e.target.setPointerCapture(id);
   if(el){press(id,el.dataset.key);return}
   if(e.pointerType==='mouse'){press('mouse'+e.button,e.button===2?'heavy':'light');return}
   document.body.classList.add('touch');
   if((e.clientX<innerWidth/2)!==document.body.classList.contains('lefty')&&!this.pad){
    this.pad={id,x:e.clientX,y:e.clientY};document.querySelector('#stick i').style.transform='none';
    Object.assign(document.querySelector('#stick').style,{display:'block',left:e.clientX+'px',top:e.clientY+'px'});
   }else this.orbit={id,x:e.clientX,y:e.clientY};
  });
  listen('pointermove',e=>{
   if(!active())return;
   if(e.pointerType==='mouse'){if(e.target.id==='field' && Math.abs(e.movementX)<180)turn(e.movementX,e.movementY);return}
   if(this.pad?.id===e.pointerId){
    const dx=e.clientX-this.pad.x,dy=e.clientY-this.pad.y,len=Math.max(40,Math.hypot(dx,dy));
    this.x=dx/len;this.z=dy/len;
    document.querySelector('#stick i').style.transform='translate('+this.x*37+'px,'+this.z*37+'px)';
   }else if(this.orbit?.id===e.pointerId){
    turn(e.clientX-this.orbit.x,e.clientY-this.orbit.y);
    this.orbit.x=e.clientX;this.orbit.y=e.clientY;
   }
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,e=>{
   this.down.delete(e.pointerId);
   if(e.pointerType==='mouse')this.down.delete('mouse'+e.button);
   if(this.pad?.id===e.pointerId){this.pad=null;this.x=this.z=0;document.querySelector('#stick').style.display='none'}
   if(this.orbit?.id===e.pointerId)this.orbit=null;
  });
  this.pollPad=dt=>{
   const gp=navigator.getGamepads?.()?.[0];if(!gp){this.connected=false;this.padX=this.padZ=0;this.start=false;for(const key of this.down.keys())if(String(key).startsWith('gp'))this.down.delete(key);return}
   const yes=i=>gp.buttons[i]?.pressed,axis=i=>Math.abs(gp.axes[i])>.16?gp.axes[i]:0;
   if(yes(9)&&!this.start)pause();this.start=yes(9);
   if(!active())return;
   this.connected=true;this.padX=axis(0);this.padZ=axis(1);
   if(axis(2)||axis(3))turn(axis(2)*dt*510,axis(3)*dt*350);
   ['jump','dodge','light','heavy','target','grab','block','special',null,null,null,null,'boss','formation','challenge1','challenge2'].forEach((k,i)=>{
    if(!k)return;
    if(yes(i))press('gp'+i,k);else this.down.delete('gp'+i);
   });
  };
 }
 clear(){
  this.pad=this.orbit=null;this.x=this.z=this.padX=this.padZ=0;this.down=new Map();this.tap=new Set();
  document.querySelector('#stick').style.display='none';
 }
 read(yaw){
  const input={};
  for(const k of this.down.values())input[k]=true;
  for(const k of this.tap)input[k]=true;
  this.tap.clear();
  const x=this.x+this.padX+(input.right?1:0)-(input.left?1:0),z=this.z+this.padZ+(input.down?1:0)-(input.up?1:0),len=Math.max(1,Math.hypot(x,z));
  const s=Math.sin(yaw),c=Math.cos(yaw);
  return {...input,x:(x*c+z*s)/len,z:(z*c-x*s)/len,aimX:-s,aimZ:-c};
 }
}