import {current,GUNS,weaponView} from './weapons.js';
import {PI,bake,group,plateLight,glove,sleeve,join} from './arms-mesh.js';
import {firearm} from './arms-models.js';
import {props,act} from './arms-actions.js';

const T=globalThis.THREE;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const tmp=V(),attach=V(),elbow=V(),wrist=V(),q=new T.Quaternion(),basis=new T.Quaternion(),angles=new T.Euler();
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t));
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const mix=(a,b,u)=>a+(b-a)*u;

export function recoil(id,t){
  if(t<0)return 0;
  const spec=GUNS[id],u=t/spec.settle;
  if(u>=1)return 0;
  if(id==='pistol'||id==='dual')return .69*ramp(t,0,.016)+.31*ramp(t,.016,.045)-.871*ramp(t,.045,.095)-.129*ramp(t,.095,.17);
  if(id==='pump')return ramp(t,0,.060)*(1-.78*ramp(t,.060,.23)-.22*ramp(t,.23,.41));
  const peak=id==='mp'?.17:id==='revolver'?.19:.14;
  return ramp(u,0,peak)*(1-ramp(u,peak,1))*(1-.14*Math.sin(PI*u));
}
function track(g,parent,x,y,z,rx=0,ry=0,rz=0,f=1){
  attach.set(x,y,z).applyMatrix4(parent.matrixWorld);
  g.position.lerp(attach,f);
  parent.getWorldQuaternion(basis);
  q.setFromEuler(angles.set(rx,ry,rz,'YXZ')).premultiply(basis);
  g.quaternion.slerp(q,f);
}
// Jede Prüfung hat zwei eigene Ansichten. Die erste legt den zu prüfenden
// Beschlag frei, die zweite folgt der Hand beim Prüfen und Zurücksetzen.
// Griffpositionen in mm, Neigung, Schwenk und Rollwinkel in Radiant.
const poses={
  pistol:[[82,-16,-252,.11,1.22,-.08],[90,-24,-267,.03,.82,.63]],
  mp:[[93,6,-389,.14,1.18,.06],[97,24,-414,-.09,.94,-.54]],
  bow:[[48,-96,-478,.29,.28,.27],[77,-76,-502,.23,.49,.64]],
  revolver:[[109,-22,-291,.16,1.21,.13],[89,-13,-285,.06,.57,.86]],
  rifle:[[93,-57,-529,.15,1.21,.04],[86,-75,-482,.21,.96,.49]],
  pump:[[112,-24,-506,.14,1.27,-.12],[82,3,-522,-.02,1.09,-1.29]],
  carbine:[[103,-53,-492,.07,1.19,.16],[92,-55,-506,.16,.96,.54]]
};
function examine(a,g,w,t,view){
  const {id,side,body}=a,{fit}=view;
  let u,weight=1;
  if(w.inspect?.id===id){
    u=clamp((t-w.inspect.start)/w.inspect.duration);
    a.checkTime=t;a.checkPhase=u;a.checkSerial=w.serial;
  }else{
    // Beim Zielen oder Wegstecken folgt das Handgelenk noch kurz nach.
    // Ein bestätigter Schuss braucht hingegen sofort die richtige Mündung.
    if(a.checkSerial!==w.serial||t<a.checkTime||t-a.checkTime>=.089||w.reload||w.mode||view.reach)return null;
    u=a.checkPhase;weight=1-ramp(t-a.checkTime,0,.089);
  }
  const hold=weight*pulse(u,0,.222,.795,1);
  const second=pulse(u,.24,.436,.611,.81);
  const raised=id==='dual'?(side>0?pulse(u,.08,.214,.346,.53):pulse(u,.356,.526,.704,.82)):0;
  let x,y,z,rx,ry,rz;
  if(id==='dual'){
    x=side*(176-58*raised);y=-97+121*raised;z=-368+81*raised;
    rx=.155+.054*raised;ry=side*(.25+.89*raised);rz=side*(-.24+.67*raised);
  }else{
    const [from,to]=poses[id];
    x=mix(from[0],to[0],second);y=mix(from[1],to[1],second);z=mix(from[2],to[2],second);
    rx=mix(from[3],to[3],second);ry=mix(from[4],to[4],second);rz=mix(from[5],to[5],second);
    if(id==='pistol'&&g.alt){x+=38;z-=52;}
  }
  const short=id==='pistol'||id==='revolver'||id==='dual';
  const portrait=1-fit;
  x*=1-.39*portrait;
  z-=(short?440:id==='mp'?771:1170)*portrait;
  const swing=view.amount*Math.sin((u-.2)*8.7);
  tmp.set(x,y+3.3*swing-31*portrait,z);
  body.position.lerp(tmp,hold);
  q.setFromEuler(angles.set(rx+.01*swing,ry,rz+.04*swing,'YXZ'));
  body.quaternion.slerp(q,hold);
  return {u,hold,weight,raised};
}
function checkGrip(a,main,off,c){
  const {u,hold,weight}=c;
  // Der Zeigefinger liegt dabei am Rahmen, ausserhalb des Abzugsbügels.
  main.finger.rotation.y=-.56*hold;
  main.finger.rotation.x=-.19*hold;
  main.thumb.rotation.x-=.22*hold;
  if(a.id==='dual'){
    main.thumb.rotation.z=.36*c.raised*hold;
    return;
  }
  const grasp=weight*pulse(u,.175,.345,.687,.838);
  off.thumb.rotation.x=-.41*grasp;
  off.finger.rotation.x+=.34*grasp;
  switch(a.id){
  case 'pistol':
    track(off.g,a.slide,-27,-6,14,-.32,-.21,-.4,grasp);break;
  case 'mp':
    track(off.g,a.mag,-13,-168,1,.12,-.04,1.43,grasp);break;
  case 'bow':{
    const draw=pulse(u,.36,.51,.52,.63);
    track(off.g,a.body,-58,13,-136-26*draw,-.15,.31,.51,grasp);break;
  }
  case 'revolver':
    track(off.g,a.body,a.rotor.position.x-29,a.rotor.position.y-26,-71,.16,.5,.9,grasp);break;
  case 'rifle':
    track(off.g,a.knob,-29,-9,8,.22,-.03,-.32,grasp);break;
  case 'pump':
    track(off.g,a.gate,-14,-27,63,.071,-.11,1.26,grasp);break;
  case 'carbine':
    track(off.g,a.fold,-22,23,14,.06,.14,-.33,grasp);break;
  }
}
function mount(rig,s,a,view){
  const {t,w,p}=s,g=current(w),spec=GUNS[g.id],id=g.id;
  const {side,body}=a,hand=side<0?'L':'R',main=rig[hand],off=rig[side<0?'R':'L'];
  const {fit,free,amount,aim,shake,run,bob,nod,lag,step,drop,raise,reach}=view;
  const dual=id==='dual',short=dual||id==='pistol'||id==='revolver',scope=id==='rifle'||id==='bow';
  const reload=w.reload,elapsed=reload?t-reload.start:0;
  const progress=reload?clamp(elapsed/reload.duration):0;
  const rp=dual?clamp(progress*2-(side<0?1:0)):progress;
  const loading=pulse(rp,0,.19,.76,1),out=pulse(rp,.214,.38,.451,.659);
  const magazineSwap=pulse(rp,.05,.17,.756,.895);
  const loaded=side<0?g.left:g.mag;
  const heldOpen=!loaded||reload&&!(side<0?reload.initialLeft:reload.initial)&&rp<.84;
  const suppressor=w.mode?.id==='pistol'?clamp((t-w.mode.start)/w.mode.duration):0;
  const thread=pulse(suppressor,0,.18,.77,1);
  let mostRecent=null,impulse=0,compression=0;
  for(let j=w.pulses.length-1;j>=0;j--){
    const evt=w.pulses[j];
    if(evt.hand!==hand)continue;
    mostRecent??=evt;
    const age=t-evt.time;
    const f=recoil(id,age);
    impulse+=f;compression+=f*(1-clamp(age/.2));
  }
  const age=mostRecent?t-mostRecent.time:20;
  const swing=age<.18?Math.sin(PI*age/.18)*Math.exp(-age*16):0;
  const kick=impulse*spec.kick*PI/180*(1-aim*.68)*amount;
  const pump=id==='pump'?pulse(age,.23,.41,.46,.65):0;
  const charge=id==='rifle'?pulse(age,.318,.51,.55,.765):0;
  const loadRoll=id==='pump'?-1.18:id==='revolver'?.58:.76;
  const seat=loading*pulse(rp,.63,.685,.69,.76);
  const flash=mostRecent&&!mostRecent.suppress&&id!=='bow'&&age>=0&&
    (age<.028||mostRecent.serial!==a.seen&&age<.068);
  const rest=free*(short?-.049:-.023);
  body.visible=reach<.96;
  const hipX=dual?207:short?139:id==='bow'?123:151;
  const hipY=short?-113:scope?-166:-149;
  const hipZ=short?-369:-373;
  const adsZ=scope?-212:short?-325:-284;
  const fitting=(1-fit)*free;
  const pushed=(short?15:23)*compression*amount;
  body.position.set(
    side*((hipX*free+run*34)*fit+lag*31+step*9+(dual?-1:1)*loading*20+thread*15),
    hipY*free-a.sight*aim-113*fitting+bob*8+nod*21+shake*12+loading*83+thread*51+raise-drop*226-run*53-76*w.near+seat*8-275*reach,
    mix(hipZ,adsZ,aim)-106*fitting+pushed-22*drop-52*loading-51*thread+22*run-16*seat);
  body.rotation.set(
    free*(short?.118:.092)+kick+nod*.094+shake*.043-loading*.084-.33*drop-.29*w.near-.19*run-.27*reach-.06*pump,
    side*((short?.214:.17)*free*fit+lag*.14+.24*loading+.37*run-.04*thread+.026*swing),
    side*(rest+step*.019+.16*run+loadRoll*loading+.09*thread+.03*shake-.155*drop-.32*w.near+.073*charge),
    'YXZ');
  if(dual){
    // Beim Magazinwechsel bleibt die andere Pistole in der Hand.
    body.position.y-=pulse(progress,0,.079,.93,1)*(1-loading)*76;
  }
  const check=examine(a,g,w,t,view);
  const u=check?.u||0,weight=check?.weight||0;
  a.trigger.rotation.x=age<.097?.38*(1-ramp(age,.024,.097)):0;
  main.finger.rotation.x=.42*a.trigger.rotation.x;
  a.flash.visible=!!flash&&!view.reduced;
  if(flash){
    a.flash.rotation.z=(mostRecent.seed%47)/7;
    a.flash.scale.setScalar((id==='pump'?1.43:id==='mp'?.63:1)*(1-clamp(age/.075)*.75));
    rig.flash=Math.max(rig.flash,view.reduced?.025:.7);
  }
  if(mostRecent)a.seen=mostRecent.serial;
  if(a.plume){
    const hot=w.pulses.length>=5&&t-w.pulses.at(-5).time<1.58;
    a.plume.visible=hot&&age<.84&&!view.reduced;
    if(a.plume.visible){
      a.plume.position.set(0,a.height+83+38*age,-a.front-(mostRecent.suppress?149:4));
      a.plume.material.uniforms.phase.value=age;
    }
  }
  if(a.can){
    const engaged=suppressor?(g.alt?ramp(suppressor,.19,.66):1-ramp(suppressor,.3,.76)):Number(g.alt);
    a.can.position.set(-37*(1-engaged),10-154*(1-engaged),-185-75*(1-engaged));
    a.can.rotation.z=engaged*PI*4;a.can.visible=engaged>0;
    a.barrel.rotation.x=.041*pulse(age,.004,.016,.024,.067);
  }
  if(a.slide){
    const slide=heldOpen&&(!mostRecent||age>.016)?1:pulse(age,0,.016,.023,id==='mp'?.061:.079);
    a.slide.position.z=id==='pump'?pump*92:id==='rifle'?charge*101:slide*(short?37:45);
    if(id==='pistol'&&!heldOpen)a.slide.position.z+=12*weight*pulse(u,.345,.443,.51,.56);
  }
  if(a.pump){
    a.pump.position.z=134*pump;
    a.gate.rotation.x=-.29*weight*pulse(u,.358,.43,.548,.606);
    const shell=(elapsed-.33)/.46,sub=shell-Math.floor(shell);
    const insert=ramp(sub,.09,.91);
    a.shell.visible=!!reload&&elapsed>.33&&elapsed<reload.duration-.32&&sub<.92;
    a.shell.position.set(-39*(1-insert),-152+115*insert,-31-118*insert);
  }
  if(a.bolt)a.bolt.rotation.z=1.12*pulse(age,.19,.319,.747,.87);
  if(a.knob)a.knob.rotation.y=.42*weight*pulse(u,.34,.42,.488,.56);
  if(a.fold)a.fold.rotation.x=-1.5*(1-weight*pulse(u,.312,.38,.615,.67));
  if(a.mag){
    const [x,y,z]=a.magHome;
    a.mag.position.set(x-39*side*out,y-out*(short?197:224),z+out*57);
    a.mag.rotation.set(.18*out,0,.15*out);
    if(id==='mp')a.mag.position.y-=11*weight*pulse(u,.346,.43,.508,.55);
  }
  if(a.rotor){
    const open=Math.max(pulse(rp,.16,.25,.76,.86),weight*pulse(u,.26,.359,.633,.71));
    a.rotor.position.set(-74*open,-3-13*open,-92+7*open);
    join(a.crane,tmp.set(0,-28,-125),attach.set(-74*open,-3-13*open,-127+7*open));
    a.rotor.rotation.z=(g.count-1+ramp(age,0,.063))*PI/3+open*PI*.58;
    a.rotor.rotation.z+=weight*PI/3*pulse(u,.411,.52,.574,.69);
    for(let j=0;j<a.chambers.length;j++)a.chambers[j].visible=open>.015&&j<g.mag+g.spent;
    a.hammer.rotation.x=g.alt?.76*ramp(t-(w.mode?.start??-9),.035,.173):.48*(1-ramp(age,0,.022));
    const snap=pulse(rp,.38,.54,.634,.77);
    a.loader.visible=!!reload&&rp>.37&&rp<.77;
    a.loader.position.set(-83,-16-178*(1-snap),-17+95*(1-snap));
  }
  if(a.limbs){
    const tension=g.mag?1:reload?ramp(elapsed,.29,.74):1-ramp(age,0,.032);
    a.arrow.visible=!!g.mag||!!reload&&elapsed>.76;
    a.arrow.position.y=27+(g.mag?0:81*(1-ramp(elapsed,.76,.99)));
    for(let i=0;i<2;i++){
      const side=i===0?-1:1,limb=a.limbs[i];
      const released=Math.max(0,(u-.52)*2.56);
      const flex=weight*(.017*pulse(u,.37,.506,.512,.527)+.012*Math.sin(released*88)*Math.exp(-released*15));
      limb.rotation.y=-side*(tension*.24+Math.sin(age*96)*.13*Math.exp(-age*16)+flex);
      limb.updateMatrix();
      tmp.set(279,0,127).applyMatrix4(limb.matrix);
      attach.set(0,23,-403+312*tension-221*flex);
      join(a.strings[i],tmp,attach);
    }
  }
  body.updateMatrixWorld(true);
  track(main.g,body,side*3,-66,8,-.13,0,0);
  if(!dual){
    track(off.g,body,...a.off,short?-.17:.065,short?.06:.27,short?.17:1.33);
    off.finger.rotation.x=-.51;
    if(a.mag&&magazineSwap){
      const [x,y,z]=a.magHold;
      track(off.g,a.mag,x,y,z,0,.11,0,magazineSwap);
    }
    if(a.pump){
      track(off.g,body,a.off[0],a.off[1],a.off[2]+a.pump.position.z,.05,.18,1.28);
      if(reload){
        const {x,y,z}=a.shell.position;
        track(off.g,body,x-18,y-27,z+10,.39,.22,.53,pulse(elapsed,.09,.31,reload.duration-.31,reload.duration));
      }
    }
    if(a.can&&thread){
      const {x,y,z}=a.can.position;
      track(off.g,body,x-18,y-13,z-37,.026,.03,.95+.55*Math.sin(4*PI*suppressor),thread);
    }
    if(a.bolt){
      const lift=a.bolt.rotation.z;
      track(main.g,body,56*Math.cos(lift)+5,-18+56*Math.sin(lift),-5+charge*101,.18,.31,-lift,pulse(age,.12,.24,.826,.965));
    }
    if(a.rotor&&loading){
      const {x,y,z}=a.loader.position;
      const grab=pulse(rp,.32,.4,.74,.82);
      track(off.g,body,mix(a.rotor.position.x-30,x-21,grab),mix(-18,y-6,grab),mix(-74,z,grab),.24,.52,.28,loading);
    }
    if(a.limbs&&reload){
      const pull=ramp(elapsed,.29,.74),bolt=ramp(elapsed,.74,.81);
      track(off.g,body,-18,mix(28,a.arrow.position.y+11,bolt),mix(-403+312*pull,-196,bolt),-.18,.24,1.22,pulse(elapsed,.035,.244,.994,1.17));
    }
    if(id==='revolver'&&g.alt)main.thumb.rotation.x=-.52;
  }
  if(check)checkGrip(a,main,off,check);
}
export function createArms(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,16/9,4,2600),root=group(scene);
  const rig={articles:props(root),guns:{},flash:0};
  const before=[-1,1].map(()=>({at:V(),turn:new T.Quaternion()}));
  for(const id of Object.keys(GUNS))rig.guns[id]=[firearm(root,id)];
  rig.guns.dual.push(firearm(root,'dual',-1));
  for(const side of [-1,1]){
    const h=glove(root,side);
    h.g.name=side<0?'Hand-L':'Hand-R';
    rig[side<0?'L':'R']=h;
    h.sleeve=sleeve(root,side);
  }
  bake(root);
  let phase=0,yaw=0,pitch=0,prev=-1,ground=true,landed=-1,air=0,warmed=false;
  function render(renderer,s,dt,options={}){
    if(s.w.outgoing)s={...s,w:weaponView(s.w)};
    const {w,t,p}=s,id=current(w).id;
    const canvas=renderer.domElement,aspect=canvas.width/Math.max(1,canvas.height);
    if(camera.aspect!==aspect){
      camera.aspect=aspect;
      camera.fov=57+16*(1-ramp(aspect,.43,1.08));
      camera.updateProjectionMatrix();
    }
    if(!warmed){renderer.compile(scene,camera);warmed=true;}
    if(prev<0||t<prev){yaw=p.yaw;pitch=p.pitch;phase=0;landed=-1;ground=p.ground;air=+!ground;}
    prev=t;
    if(!ground&&p.ground)landed=t;
    ground=p.ground;
    const aim=smooth(w.aim),free=1-aim,amount=options.motion?.29:1;
    const fit=.49+.51*ramp(aspect,.43,1.13);
    const d=Math.min(.084,Math.max(0,dt));
    phase+=d*(p.speed||0)*3.25;
    const correction=Math.atan2(Math.sin(p.yaw-yaw),Math.cos(p.yaw-yaw));
    yaw=p.yaw-correction*Math.exp(-d*16);
    pitch+=(p.pitch-pitch)*(1-Math.exp(-d*15));
    const sway=amount*free;
    const walking=clamp((p.speed||0)/3.2)*sway;
    const step=Math.sin(phase+.11*Math.cos(phase*2))*walking;
    const bob=(.36*Math.sin(2.6*t)+.19*Math.sin(1.4*t))*sway+walking*(.54*Math.cos(2*phase)-.14*Math.sin(3*phase));
    air+=(+!ground-air)*(1-Math.exp(-d*22));
    const crouch=clamp((1.65-(p.eye??1.65))/.64);
    const raise=amount*(8*crouch-13*air-12*pulse(t-landed,0,.047,.056,.19))*free;
    const pose=s.pose,idle=s.held?1:0;
    const u=pose?clamp((t-pose.start)/pose.duration):0;
    const inHand=pose?.id==='throw'&&pose.item!=='grenade';
    const reach=idle||(inHand?1-ramp(u,.829,1):pose?pulse(u,0,.157,.829,1):0);
    const view={aim,free,amount,fit,step,bob,raise,reach,run:w.sprint*free,
      lag:(clamp((yaw-p.yaw)*2+.5)-.5)*sway,nod:(clamp((pitch-p.pitch)*2+.5)-.5)*sway,
      shake:pulse(t-(p.hurt??-1),0,.035,.062,.22)*amount,
      drop:Math.max(w.outgoing?.drop||0,1-ramp(t-w.draw,0,.14),s.practice||s.op?0:1-ramp(t,1.64,1.93)),
      reduced:!!options.flash};
    rig.flash=0;
    for(const a of Object.values(rig.articles.items))a.visible=false;
    for(const h of [rig.L,rig.R]){h.thumb.rotation.set(0,0,0);h.finger.rotation.set(0,0,0);}
    for(const [key,list] of Object.entries(rig.guns))for(const gun of list){
      if(key===id)mount(rig,s,gun,view);else gun.body.visible=false;
    }
    if(s.held||pose){
      for(const [i,h] of [rig.L,rig.R].entries()){
        before[i].at.copy(h.g.position);before[i].turn.copy(h.g.quaternion);
      }
      act(rig,s,u,reach,fit);
      for(const [i,h] of [rig.L,rig.R].entries()){
        h.g.position.lerp(before[i].at,1-reach);
        h.g.quaternion.slerp(before[i].turn,1-reach);
      }
    }
    for(const h of [rig.L,rig.R]){
      wrist.set(22*h.side,-19,42).applyQuaternion(h.g.quaternion).add(h.g.position);
      elbow.set(h.side*(216+63*fit),-294+raise*.51,-59);
      join(h.sleeve,elbow,wrist);
    }
    plateLight(canvas.width,canvas.height,rig.flash);
    const auto=renderer.autoClear;
    renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=auto;
    plateLight(canvas.width,canvas.height,0);
  }
  return {scene,camera,render};
}
