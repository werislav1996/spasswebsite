import {V,clamp} from '../ted/fur.js';
const T=THREE;
export function installInput(g){
  const {canvas,view,actor,ted,world,play,audio,scene}=g;
  const pointers=new Map(),ray=new T.Raycaster(),ndc=new T.Vector2(),floor=new T.Plane(V(0,1,0),0);
  const brush=document.querySelector('#brush'),fur=new T.BufferGeometry(),bits=new Float32Array(3*22);
  fur.setAttribute('position',new T.BufferAttribute(bits,3));
  const dust=new T.Points(fur,new T.PointsMaterial({size:.005,color:0xe2dbcc,transparent:true,depthWrite:false}));
  dust.frustumCulled=false;dust.visible=false;scene.add(dust);
  let current=null,gesture,priorTap=null,nextBrush=0,fade=0;
  function project(e){
    const rect=canvas.getBoundingClientRect();
    ndc.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
    ray.setFromCamera(ndc,view.camera);
    return rect;
  }
  function hit(){
    if(!ted.root.visible||view.currentRoom!==world.roomAt(actor.cat))return null;
    // The skinned rib cage changes bounds with every pose.
    ted.body.body.computeBoundingSphere();
    return ray.intersectObjects(ted.hits,false)[0];
  }
  function paint(e,h,dt){
    // Compare both screen rays at the same depth. Changes of pose and
    // crossing a whisker or an ear must not count as a fast finger stroke.
    const zone=ted.zone(h);
    const delta=V();
    if(current.last){
      const depth=h.point.distanceTo(ray.ray.origin);
      delta.subVectors(ray.ray.direction,current.last).multiplyScalar(depth);
      delta.applyQuaternion(ted.root.quaternion.clone().invert());
    }
    current.last=ray.ray.direction.clone();current.zone=zone;g.lastZone=zone;
    actor.focus=null;g.focusFor=0;
    const length=delta.length(),speed=length/Math.max(.008,dt);
    const blend=1-Math.exp(-Math.min(.06,dt)*14);
    current.speed=(current.speed||0)*(1-blend)+blend*Math.min(3.6,speed);
    // Use Ted's own left and right even when he is resting on his back.
    const side=ted.body.body.worldToLocal(h.point.clone()).x;
    const dir=zone==='cheekL'?-1:zone==='cheekR'?1:clamp(side/.126,-1,1);
    actor.stroke(zone,current.speed*(g.brush==='massage'?1.27:1),-delta.z/(.001+length),dir,!!g.brush);
    if(g.brush){
      brush.hidden=false;brush.style.left=e.clientX+'px';brush.style.top=e.clientY+'px';
      if(performance.now()>nextBrush&&speed>.02){
        audio.play('brush');nextBrush=performance.now()+315;
        dust.position.copy(h.point);fade=.55;dust.visible=true;
        for(let i=0;i<bits.length;i++)bits[i]=(Math.random()-.5)*.09;
        fur.attributes.position.needsUpdate=true;
      }
    }
  }
  function pair(){
    const [p,q]=pointers.values();
    return {x:(p.x+q.x)*.5,y:(p.y+q.y)*.5,d:Math.max(8,Math.hypot(p.x-q.x,p.y-q.y))};
  }
  function clear(){
    play.pointer('cancel',ray,0,0);brush.hidden=true;current=gesture=priorTap=null;
  }
  function update(dt){
    if(fade>0){
      fade-=dt;dust.position.y+=dt*.065;dust.material.opacity=clamp(fade/.55);
      if(fade<=0)dust.visible=false;
    }
    if(current?.type==='pet'&&current.zone&&actor.pet){
      // A held finger may rest briefly. Sustained affection needs another stroke.
      const quiet=performance.now()-current.time;
      if(quiet>90&&quiet<440)actor.stroke(current.zone,0,0,actor.pet.dir,!!g.brush);
    }
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(g.mode!=='game'||g.panels.current||e.button!==0&&e.button!==2)return;
    if(!canvas.hasPointerCapture(e.pointerId))canvas.setPointerCapture(e.pointerId);
    const x=e.clientX,y=e.clientY;pointers.set(e.pointerId,{x,y});
    if(pointers.size>1){clear();gesture=pair();return;}
    const rect=project(e);
    current={x,y,startX:x,startY:y,time:performance.now(),startTime:e.timeStamp,moved:false,type:'orbit'};
    if(e.button===2||e.shiftKey){current.type='pan';return;}
    if(g.editor.active)return;
    if(!g.paused&&play.pointer('down',ray,x,y,e.timeStamp,rect)){
      current.type=play.mode===7?'photoTap':'game';
      return;
    }
    const h=hit();
    if(h&&!g.paused&&!play.active){
      current.type='pet';paint(e,h,.02);
    }
  });
  canvas.addEventListener('pointermove',e=>{
    if(g.mode!=='game')return;
    const x=e.clientX,y=e.clientY;
    if(!pointers.has(e.pointerId)){
      if(e.pointerType==='mouse'&&!g.panels.current&&!g.editor.active&&!play.active&&!g.paused){
        project(e);actor.focus=ray.ray.at(Math.max(.1,view.camera.position.distanceTo(actor.cat)-.55),V());g.focusFor=.84;
      }
      return;
    }
    pointers.set(e.pointerId,{x,y});
    if(pointers.size>1){
      const pairNow=pair();
      if(gesture){view.zoomBy(gesture.d/pairNow.d);view.slide(pairNow.x-gesture.x,pairNow.y-gesture.y);}
      gesture=pairNow;return;
    }
    if(!current)return;
    const now=performance.now(),dx=x-current.x,dy=y-current.y,rect=project(e);
    if(Math.hypot(x-current.startX,y-current.startY)>7)current.moved=true;
    if(current.type==='photoTap'&&current.moved){
      play.pointer('cancel',ray,x,y);
      current.type='orbit';
    }
    if(current.type==='game')play.pointer('move',ray,x,y,e.timeStamp,rect);
    else if(current.type==='photoTap')return;
    else if(current.type==='pan')view.slide(dx,dy);
    else if(current.type==='pet'){
      const h=hit();
      if(h)paint(e,h,(now-current.time)/1000);
      else{current.zone=current.last=null;brush.hidden=true;}
    }else if(current.moved)view.orbit(dx,dy);
    Object.assign(current,{x,y,time:now});
  });
  function end(e){
    if(!pointers.delete(e.pointerId))return;
    if(current&&e.type==='pointerup'&&!g.panels.current&&g.mode==='game'){
      const rect=project(e);
      const tap=!current.moved&&Math.hypot(e.clientX-current.startX,e.clientY-current.startY)<8;
      if(current.type==='game'||current.type==='photoTap'){
        play.pointer(g.paused?'cancel':'up',ray,e.clientX,e.clientY,e.timeStamp,rect);
      }else if(current.type==='pet'&&tap&&e.timeStamp-current.startTime<275){
        if(priorTap && e.timeStamp-priorTap.time<320 && Math.hypot(e.clientX-priorTap.x,e.clientY-priorTap.y)<45){
          if(view.mode==='photo')view.zoom=.62;else view.set('close');
          priorTap=null;
        }else priorTap={time:e.timeStamp,x:e.clientX,y:e.clientY};
      }else if(current.type==='orbit'&&tap){
        const p=ray.ray.intersectPlane(floor,V());
        if(g.editor.active)g.editor.tap(ray,p);
        else if(!play.active&&!g.paused&&view.mode!=='photo'&&!g.hidden){
          const key=world.pick(ray);
          if(key)g.visitSpot(key);
          else if(p&&world.free(p)&&world.roomAt(p)===view.currentRoom)actor.go(p,'sit',6);
        }
      }
    }else {play.pointer('cancel',ray,0,0);priorTap=null;}
    gesture=pointers.size>=2?pair():null;
    current=null;brush.hidden=true;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  const cancel=()=>{
    for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    pointers.clear();clear();actor.focus=null;g.focusFor=0;
  };
  // Eine beim Drehen des Geräts begonnene Bewegung darf nach dem Wechsel
  // der Kameraprojektion weder einen Wurf noch eine Platzierung auslösen.
  window.addEventListener('blur',cancel);
  window.addEventListener('orientationchange',cancel);
  window.addEventListener('resize',cancel);
  canvas.addEventListener('wheel',e=>{e.preventDefault();view.zoomBy(Math.exp(clamp(e.deltaY,-180,180)*.0011));},{passive:false});
  return {update,cancel};
}
