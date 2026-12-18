import {clamp,V,mix,PI} from '../ted/fur.js';
import {isSleeping} from '../ted/model.js';
const T=THREE;
export const modes={follow:'Ted folgen',room:'Raumansicht',close:'Nahaufnahme',eyes:'Katzenperspektive',free:'Freie Kamera',photo:'Fotomodus',quiet:'Ruhemodus'};
export function createView(canvas,scene,ted,world,state){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const camera=new T.PerspectiveCamera(36,1,.018,42);
  const sun=new T.DirectionalLight(0xffe1b5,2.15),fill=new T.DirectionalLight(0xffeee2,.65);
  const sky=new T.HemisphereLight(0xfff8ed,0xcab2bd,1.75);
  const dayColor=new T.Color(0xf6e8cb),nightColor=new T.Color(0x48536e);
  scene.background=dayColor.clone();scene.add(sun,sun.target,sky,fill);fill.position.set(-2,3,4);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.006;
  Object.assign(sun.shadow.camera,{left:-3.1,right:3.1,top:3.1,bottom:-3.1,near:.05,far:18});
  sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.type=T.PCFSoftShadowMap;
  const texture=document.createElement('canvas');texture.width=texture.height=128;
  const c=texture.getContext('2d'),grad=c.createRadialGradient(64,64,2,64,64,64);
  grad.addColorStop(0,'#301b20bc');grad.addColorStop(.58,'#301b2050');grad.addColorStop(1,'#301b2000');
  c.fillStyle=grad;c.fillRect(0,0,128,128);
  const shadow=new T.Mesh(new T.PlaneGeometry(.56,1.06),new T.MeshBasicMaterial({map:new T.CanvasTexture(texture),transparent:true,depthWrite:false}));
  shadow.rotation.x=-PI/2;ted.root.add(shadow);shadow.position.y=.009;
  const contacts=ted.legs.map(()=>{
    const o=new T.Mesh(new T.PlaneGeometry(.16,.21),shadow.material.clone());
    o.rotation.x=-PI/2;ted.root.add(o);return o;
  });
  const target=V(),pan=V(),ideal=V(),eye=V(),pivot=V(),lookAt=V(),offset=V();
  const view={camera,renderer,target,pan,mode:'follow',angle:.34,pitch:.19,zoom:1,room:null,quality:'high',fps:0,scale:1,
    set,resize,draw,orbit,slide,zoomBy,adapt,frame:0};
  const cat=ted.root.position;
  let sample=0,elapsed=0,first=true,manual=false,restAngle=0;
  function set(mode,room=null){
    manual=false;restAngle=0;view.mode=mode;view.room=room;view.zoom=1;pan.set(0,0,0);
    view.angle=mode==='room'?.08:mode==='close'?ted.root.rotation.y:mode==='quiet'?.45:.24;
    view.pitch=mode==='room'?.67:mode==='close'?.11:.29;
    if(mode==='free')pivot.copy(target);
  }
  function orbit(dx,dy){if(!manual){view.angle+=restAngle;restAngle=0;}manual=true;view.angle-=dx*.008;view.pitch=clamp(view.pitch+dy*.006,view.decorating?.24:-.19,1.38);}
  function slide(dx,dy){
    const k=camera.position.distanceTo(target)*.00093;
    pan.x=clamp(pan.x-k*(dx*Math.cos(view.angle)+dy*Math.sin(view.angle)),-3.1,3.1);
    pan.z=clamp(pan.z+k*(dx*Math.sin(view.angle)-dy*Math.cos(view.angle)),-2.55,2.55);
  }
  function zoomBy(ratio){view.zoom=clamp(view.zoom*ratio,view.decorating?.35:.51,view.decorating?1.35:3.3);}
  function resize(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    const q=state.settings.quality;
    view.quality=q==='auto'?(view.scale<.68?'low':view.scale<.9?'medium':'high'):q;
    renderer.shadowMap.enabled=view.quality==='high';
    renderer.setPixelRatio(Math.min(devicePixelRatio,{high:1.85,medium:1.38,low:1}[view.quality])* (q==='auto'?view.scale:1));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function adapt(dt){
    sample++;elapsed+=dt;
    if(elapsed<2.75)return;
    view.fps=sample/elapsed;elapsed=sample=0;
    if(state.settings.quality!=='auto')return;
    const next=clamp(view.scale+(view.fps<26?-.16:view.fps>52?.07:0),.58,1);
    if(next!==view.scale){view.scale=next;resize();}
  }
  function draw({dt,t,hour,weather,actor,play,intro,menu,dev}){
    const m=view.mode,editing=view.decorating,serving=!editing&&actor.fill&&!intro&&!menu,room=serving?1:view.room??world.roomAt(cat),aspect=camera.aspect;
    const day=clamp(Math.sin((hour-6)*PI/12)),cloud=weather==='Sonne'?1:.62;
    const warmth=1-Math.abs(day-.36);
    scene.background.copy(nightColor).lerp(dayColor,.3+.7*day);
    if(editing)scene.background.setHex(0xe7ead8);
    sky.intensity=1.15+day*.6;sun.intensity=(.57+1.67*day)*cloud;
    fill.intensity=.74+.28*(1-day);sun.color.setRGB(1,.91-.125*warmth,.82-.25*warmth);
    const lit=editing?world.centers[room]:cat;
    sun.target.position.copy(lit);sun.position.copy(lit).add(offset.set(4.8*Math.sin((hour-12)*.26)+1.4,3.6+day*3,-2.6));
    const surfaceY=cat.y<.02&&world.surface(cat)==='carpet'?.018:.006;
    shadow.visible=actor.air<.1;shadow.material.opacity=.88;shadow.position.y=surfaceY+.001;
    for(let i=0;i<contacts.length;i++){
      const o=contacts[i],paw=ted.legs[i].paw;
      paw.getWorldPosition(offset);ted.root.worldToLocal(offset);
      o.visible=shadow.visible&&offset.y<.1;
      o.position.set(offset.x,surfaceY,offset.z);
      o.material.opacity=clamp((.1-offset.y)*13);
    }
    const lying=isSleeping(actor.action)||['lie','side','cuddle'].includes(actor.action);

    let angle=view.angle, pitch=view.pitch;
    let dist=1.97*Math.max(1,.81/aspect), alpha=first||dev?.snap?1:1-Math.exp(-dt*(actor.moving?9:5));
    ideal.copy(cat);ideal.y+=lying?.232:.375;ideal.z+=.048;
    if(serving){
      ideal.copy(world.spots[actor.fill.key]);ideal.z+=.42;ideal.y=.344;
      pitch=.306;angle=.06;dist=1.405*Math.max(1,.72/aspect);alpha=1;
    }else if(intro||menu){
      angle=intro?.49:.21;pitch=intro?.165:.119;
      dist=(intro?1.335:1.68)*Math.max(1,.68/aspect);
      if(menu&&aspect<=1.03)dist=Math.max(dist,2.45);
      ideal.y=cat.y+(intro?.204:.392);ideal.z+=intro?.201:.015;
      if(aspect>1.03)ideal.x-=dist*aspect*.11;
      else {ideal.y-=intro?.005:.134;if(intro)ideal.x-=.049;}
    }else if(m==='free')ideal.copy(pivot);
    else if(m==='room'){
      ideal.copy(world.centers[room]);ideal.y=.53;
      if(editing){
        ideal.y=.98;
        dist=Math.max(13.2+clamp((590-canvas.clientHeight)/260)*1.38,15.75/aspect);
        alpha=1;
      }else dist=7.45*Math.max(1,.93/aspect);
    }else if(m==='close'){
      ted.head.getWorldPosition(ideal);dist=.81*Math.max(1,.85/aspect);
    }else if(m==='quiet'){
      dist=1.54*Math.max(1,.76/aspect);angle+=.24*Math.sin(t*.116);
    }else if(m==='eyes'){
      ted.head.localToWorld(eye.set(0,.025,.18));ted.head.localToWorld(ideal.set(0,-.09,1));
      ideal.x+=Math.sin(angle)*.67;ideal.y+=.25-pitch;
    }else if(play.framing&&room===play.framing.room&&m!=='photo'){
      const f=play.framing;ideal.copy(f);pitch=Math.max(pitch,.51);
      dist=Math.max(2.1,f.radius*2.56/Math.min(1,aspect));
      if(play.mode===4&&world.spots.tunnel&&Math.abs(f.x-world.spots.tunnel.x)<.08){
        // The first marker sits beyond the tube. Aim through its open end.
        angle-=.20;pitch=clamp(view.pitch-.235,.035,.42);
        dist=Math.max(3.68,2.36/aspect);
        ideal.y=.40;
      }
    }else if(actor.moving)dist=Math.max(2.86,dist);
    else if(m==='follow'&&actor.greeting){
      ted.head.getWorldPosition(ideal);
      const sniff=actor.action==='handSniff'?Math.sin(PI*clamp(actor.time/2.05))**2:0;
      dist=(1.14-.39*sniff)*Math.max(1,.86/aspect);pitch=.075;
    }else if(m==='follow'&&actor.surprise?.kind===13){
      angle+=.92;pitch=.14;ideal.y=cat.y+.25;ideal.z-=.19;
      dist=1.77*Math.max(1,.74/aspect);
    }
    else if(['box','carton','sofa','food','water'].includes(actor.spot))pitch=Math.max(.48,pitch);
    if(!intro&&!menu&&!serving){
      if(m==='follow'&&!play.active&&!manual&&!dev?.snap){
        const resting=ted.rest?.amount||0;
        const goal=resting*1.09;
        restAngle=mix(restAngle,goal,1-Math.exp(-dt*1.9));
        angle+=restAngle;
        pitch=mix(pitch,.69,clamp(restAngle/1.09));
      }
      ideal.add(pan);
      if(m==='follow'&&!play.active&&['table','underBed','cave'].includes(actor.spot)){
        pitch=.069;ideal.y=cat.y+.214;if(actor.spot==='cave')angle+=PI;
      }
    }
    target.lerp(ideal,alpha);
    const radius=Math.max(.55,dist*(serving?1:view.zoom));
    if(m!=='eyes'||intro||menu){
      const r=radius*Math.cos(pitch);
      eye.set(Math.sin(angle)*r,Math.sin(pitch)*radius,Math.cos(angle)*r).add(target);
      eye.y=Math.max(.095,eye.y);
    }
    camera.position.lerp(eye,alpha);lookAt.copy(target);camera.lookAt(lookAt);camera.updateMatrixWorld();
    world.update({viewportHeight:canvas.clientHeight,dt:dev?.snap?0:dt,t,hour,weather,room,camera,target,cat,fill:actor.fill,foodType:state.foodType,litter:state.litter,food:state.food,water:state.water,quality:view.quality});
    ted.root.visible=editing?world.roomAt(cat)===room:m!=='eyes'||intro||menu;
    renderer.render(scene,camera);first=false;view.frame++;
    view.currentRoom=room;
  }
  resize();window.addEventListener('resize',resize);
  return view;
}
