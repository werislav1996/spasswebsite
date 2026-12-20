import {angle,dist,impulse,state} from './rules.js';
import {railTarget,railTrace} from './railway.js';
import {scatter} from './scenery.js';
import {STEP,sample,trajectory} from './flight.js';
import {roomTargets,roomAt,touches} from './roomCombat.js';
import {readyDevice,deviceAt} from './devices.js';
export {sample,trajectory} from './flight.js';

// Hand und Wurfkörper teilen die Unterkante. Von der Spielerachse nach
// aussen prüfen, damit die Last nie durch eine dünne Blende gesetzt wird.
export function carryPosition(g,e=g.held){
 const p=g.player,f=g.floor,r=e.radius,dx=Math.sin(p.yaw),dz=Math.cos(p.yaw);
 const point=d=>({x:p.x+dx*d,y:p.y+.6,z:p.z+dz*d});
 const base=point(0);
 // Einen kleinen Spielraum vor der Öffnung lassen. Ein bereits am Körper
 // anliegendes Möbel darf die Last beim Wegdrehen wieder freigeben.
 const near=g.roomInventory===g.props?g.roomProps.filter(o=>o.railSlot==null&&o.active&&!o.spent&&
  Math.abs(o.x-p.x)<3&&Math.abs(o.z-p.z)<3):[];
 const nearTraps=g.props.filter(o=>o.trap&&o.railSlot==null&&o.active&&!o.wreck&&
  Math.abs(o.x-p.x)<2.6&&Math.abs(o.z-p.z)<2.6&&Math.abs(o.y-p.y)<1.5);
 const clear=q=>f.clear(base,q,r)&&
  !near.some(o=>dist(q,o)<dist(base,o)&&touches(o,{...q,radius:r+.10}))&&
  !nearTraps.some(o=>dist(q,o)<dist(base,o)&&dist(q,o)<r+.59);
 let q=point(.92);
 if(!clear(q)){
  let lo=0,hi=.92;
  for(let i=0;i<10;i++){
   const mid=(lo+hi)/2;
   if(clear(point(mid)))lo=mid;else hi=mid;
  }
  q=point(lo);
 }
 const probe={...q,radius:r,vx:0,vz:0};
 f.resolve(probe);
 const {x,z}=probe,h=f.height(probe);
 const y=f.underpass(probe)&&h<f.bridge[4]-.3?Math.min(probe.y,f.bridge[4]-.94):probe.y;
 return {x,y,z};
}
export function placeHeld(g){
 const e=g.held,p=g.player;
 Object.assign(e,carryPosition(g,e));
 e.yaw=p.yaw+Math.PI;p.carryReach=dist(e,p);
}

export function unobstructed(g,a,b,r=.38,t=0){
 const f=g.floor;
 if(!f.clear(a,b,r))return false;
 if(f.cover.some(c=>!c.active&&!c.broken&&c.opening>0&&c.opening<=t&&
  Math.min(a.y,b.y)<c.y+c.wall[4]&&f.wallBetween(a,b,r,c.wall)))return false;
 const ceiling=f.bridge[4];
 if(f.underpass(b)&&b.y<ceiling&&b.y+.94>ceiling)return false;
 return b.y>=f.height(b)-1e-7;
}
function outlet(a){return {x:a.x,y:a.y+.18,z:a.z};}
export function openArc(g,a,b,r=.38,from){
 if(!from)from=a===g.player&&g.held?carryPosition(g):a.state?a:outlet(a);
 if(b.railSlot!=null)return railTarget(g,from,b,r);
 if(Math.abs(a.y-b.y)>2.25||!g.floor.clear(a,b,r)||!g.floor.clear(from,b,r))return false;
 // Bei der ersten Wahl und beim vierten Kontakt können andere bereite
 // Maschinen im Weg liegen. Eine automatische Staffel kennt erst beim
 // echten Aufprall die bis dann ausgelösten und wieder freien Geräte.
 const choice=g.chainChoice;
 if(a===g.player||choice?.o===a)
  return trace(g,from,trajectory(from,b),b,r,choice?.o===a?choice.e.trapHistory:null).reached;
 if(Math.max(from.z,b.z)<g.floor.annex.start&&(!g.railway||Math.max(from.x,b.x)<10)&&
    !g.floor.cover.some(c=>!c.active&&c.opening>0))return true;
 return trace(g,from,trajectory(from,b),b,r,null,true).reached;
}
export function freeFlight(g,e,yaw){
 return {time:.84,yaw,lift:5.2,speed:Math.min(25,(13+g.player.speed*.4)*g.c.grip*(1+g.mods.grip*.25)/Math.sqrt(e.mass))};
}
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t));
// Input.read liefert bereits den normierten Weltvektor. Dieselbe Schwelle
// wie beim Gehen, keine zweite Schwelle in Metern pro Sekunde.
export function throwDirection(p,i){
 const x=i.x||0,z=i.z||0,manual=Math.hypot(x,z)>.06;
 return {manual,dir:manual?Math.atan2(x,z):p.yaw};
}
function select(g,from,dir,manual,cycle){
 const p=g.player,held=g.held;
 const reach=Math.min(16,11.5*g.c.grip*(1+.2*g.mods.grip)/Math.sqrt(held.mass)+p.speed*.3);
 const visible=g.props.filter(o=>o.trap&&readyDevice(o)&&dist(p,o)<=reach&&openArc(g,p,o,held.radius,from));
 const fixtures=roomTargets(g,p,reach,held.radius,from);
 visible.push(...fixtures);
 let lock=visible.includes(g.throwLock)?g.throwLock:null;
 if(cycle&&visible.length){
  visible.sort((a,b)=>a.id-b.id);
  lock=visible[(visible.indexOf(g.throwAim)+1)%visible.length];
 }
 if(lock)return {lock,target:lock};
 if(g.roomPin&&fixtures.includes(g.roomPin))return {lock,target:g.roomPin};
 const cost=o=>Math.abs(wrap(angle(p,o)-dir))*5.9+dist(p,o)*.21+(o.furnishing?.18:0)-(o===g.throwAim ? .1 : 0);
 const cone=g.autoAim?(manual?.71:1.56):.16;
 const target=visible.filter(o=>Math.abs(wrap(angle(p,o)-dir))<=cone||dist(p,o)<1.15)
  .sort((a,b)=>cost(a)-cost(b)||a.id-b.id)[0]||null;
 return {lock,target};
}
export function aimThrow(g,dir,manual=false){
 return g.held?select(g,carryPosition(g),dir,manual,false).target:null;
}
export function throwDecision(g,input,cycle=false){
 const {dir,manual}=throwDirection(g.player,input),from=carryPosition(g);
 const {lock,target}=select(g,from,dir,manual||g.held.steered,cycle);
 const flight=target?trajectory(from,target):freeFlight(g,g.held,dir);
 return {from,target,lock,flight};
}
// Nur die Simulation bestätigt einen Zielwechsel. Der Renderer kann den
// letzten Entscheid beliebig oft lesen, selbst im Trefferstopp.
export function updateThrow(g){
 if(g.player.state==='grab')g.held.steered=false;
 else if(throwDirection(g.player,g.previous).manual)g.held.steered=true;
 const plan=throwDecision(g,g.previous,g.trapCycle);
 g.trapCycle=false;g.throwLock=plan.lock;g.throwAim=plan.target;g.throwPlan=plan;
}

// Freie Würfe behalten ihre Zeitskala bis zum ersten Hindernis. Bei einem
// gewählten Ziel endet die Linie an der Eintrittsfläche, vor dem Einziehen.
function trace(g,from,flight,target,radius,history,geometryOnly=false){
 let previous=from;
 for(let j=1;j<=Math.ceil(flight.time/STEP);j++){
  const t=Math.min(j*STEP,flight.time),before=(j-1)*STEP,q=sample(from,flight,t);
  const rail=railTrace(g,previous,q,before,t,radius);
  if(rail!=null)return {end:before+rail*(t-before),reached:target?.railSlot!=null&&target.railSlot!==2};
  if(target?.railSlot==null){
   if(!unobstructed(g,previous,q,radius,t))return {end:before,reached:false};
   const machine=!geometryOnly&&!target?.furnishing&&deviceAt(g,q,target,history);
   const room=!geometryOnly&&(!target||target.furnishing)&&roomAt(g,{...q,radius,state:'thrown'},target,history);
   const hit=machine||room;
   if(hit)return {end:t,reached:hit===target};
  }
  previous=q;
 }
 return {end:flight.time,reached:true};
}
export function preview(g){
 const c=g.chainChoice;
 if(!c&&(!g.held||g.player.state==='finisher'))return null;
 if(c&&!c.target)return null;
 let plan=c?{from:outlet(c.o),target:c.target}:g.throwPlan||{from:carryPosition(g),target:g.throwAim};
 const goal=plan.target;
 if(goal&&(!goal.active||goal.cooldown||goal.spent||goal.moving||goal.flight||goal.wreck)){
  if(c)return null;
  plan=throwDecision(g,g.previous);
 }
 const {from,target}=plan;
 const arc=plan.flight||(target?trajectory(from,target):freeFlight(g,g.held,g.player.yaw));
 const {end,reached}=trace(g,from,arc,target,(c?.e||g.held).radius,c?.e.trapHistory);
 const flight=target&&reached?{...arc,time:end}:arc;
 const points=[];
 for(let i=1;i<=20;i++){
  const t=flight.time*i/20;
  if(t>end+1e-9)break;
  points.push(sample(from,flight,t));
 }
 return {from,points,flight,target:reached?target:null};
}
export function launchAt(e,target){
 e.caught=null;e.trapTarget=target||null;e.collided??=new Set();
 state(e,'thrown',1.16);
 if(!target)return;
 const arc=trajectory(e,target);
 impulse(e,arc.yaw,arc.speed);
 e.vy=arc.lift;
}
const eligible=(g,e,a,o)=>o.railSlot==null&&o.trap&&readyDevice(o)&&!e.trapHistory.has(o.id)
 &&dist(a,o)<11.5&&dist(a,o)>1.5&&openArc(g,a,o,e.radius);
export function connections(g,e,a){
 return g.props.filter(o=>eligible(g,e,a,o)).sort((u,v)=>dist(a,u)-dist(a,v)||u.id-v.id);
}
// Ein Lüfter oder eine Feder kann auch eine Maschine ohne eigenen Antrieb
// in die Staffel einbinden. Nur weiterreichen, wenn danach eine freie Wahl
// möglich ist. Die im Flug tatsächlich getroffenen Geräte bleiben massgebend.
export function relayRoute(g,e,o){
 let route=null,best=-Infinity;
 const outgoing=connections(g,e,o);
 for(const b of outgoing){
  for(const c of connections(g,e,b)){
   const options=connections(g,e,c).filter(t=>t!==b);
   if(!options.length)continue;
   const preference=['spring','fan'].includes(b.trapStyle)?1.5:0;
   const score=Math.min(2,options.length)*3+preference-.07*(dist(o,b)+dist(b,c));
   if(score>best){best=score;route={b,c};}
  }
 }
 return route;
}
export function offerFourth(g,e,o,targets){
 const yaw=angle(o,targets[0]);
 e.caught={o,left:1.19,kick:0,lift:0,yaw,choose:true};e.vx=e.vy=e.vz=0;
 state(e,'stun',1.36);
 g.chainChoice={e,o,targets,target:targets[0],armed:false,frames:0,angle:null};
 g.emit('chainChoice',{name:'Vierter Kontakt · Richtung wählen'});
}
export function updateChoice(g,dt){
 const c=g.chainChoice;
 if(!c)return;
 const {o,e}=c,k=e.caught;
 if(g.boss&&!e.gift||g.challenge||!e.hp||!k?.choose||!g.enemies.includes(e)||!g.props.includes(o)){
  if(k?.choose)e.caught=null;
  g.chainChoice=null;return;
 }
 const valid=c.targets.filter(t=>g.props.includes(t)&&eligible(g,e,o,t));
 if(!valid.includes(c.target)){c.target=valid[0]||null;c.frames=0;}
 const input=g.previous||{},x=input.x||0,z=input.z||0;
 const steer=Math.hypot(x,z)>.33;
 if(!steer)c.armed=true;
 if(steer&&k.left<1.08){
  const yaw=Math.atan2(x,z);
  c.angle??=yaw;
  if(Math.cos(yaw-c.angle)<.9)c.armed=true;
  // Wer die Richtung durchgängig hält, bestätigt nach einem längeren
  // Moment. Wer die Steuerung loslässt, kann bewusst auf Treffer vier verzichten.
  const nearest=valid.sort((a,b)=>
   Math.cos(angle(o,b)-yaw)-Math.cos(angle(o,a)-yaw))[0];
  if(nearest){
   if(c.target!==nearest)c.frames=0;
   c.target=nearest;c.frames+=dt;
   if(c.frames>(c.armed?.16:.46)){
    e.trapRest=0;e.y=o.y+.18;launchAt(e,nearest);
    g.chainChoice=null;g.emit('throw',{yaw:angle(o,nearest),lock:nearest.type,chain:4});return;
   }
  }
 }else c.frames=0;
 if(k.left<.05){e.caught=null;e.chainClosed=g.time+.7;g.chainChoice=null;}
}

// Jeweils ein fester Maschinentyp pro Bezirk bekommt einen mechanischen
// Abgang, sobald der Kontakt die Wache tatsächlich besiegt.
export const signatures=[
 {type:5,name:'Endstation',style:'tram'},
 {type:14,name:'Versandbereit',style:'press'},
 {type:23,name:'Freiflug',style:'catapult'},
 {type:32,name:'Hauptgewinn',style:'claw'},
 {type:33,name:'Letzte Runde',style:'wheel'},
 {type:41,name:'Ausgang gesperrt',style:'bar'},
 {type:46,name:'Schockgefrostet',style:'ice'},
 {type:51,name:'Unter Verschluss',style:'mill'},
];
export function finishMachine(g,e,o,d){
 const s=signatures[g.level];
 if(!s||o.type!==s.type||e.hp>0||e.boss||e.machine)return;
 const a={...d,level:g.level,name:s.name,style:s.style};
 e.rag=null;e.machine={...s,o,left:.64,span:.64,yaw:o.mountYaw||0};
 e.vx=e.vy=e.vz=0;e.yaw=(o.mountYaw||0)+Math.PI;
 o.wreck=true;o.rebuild=o.cooldown;
 g.floor.show={...a,o,left:.92,duration:.92};
 g.stats.machineFinishes=(g.stats.machineFinishes||0)+1;
 scatter(g,o,8,'steel',e);
 g.emit('machineFinish',a);
}
export function tickMachines(g,dt){
 updateChoice(g,dt);
 const f=g.floor;
 if(f.show&&(f.show.left-=dt)<=0)f.show=null;
 for(const e of g.enemies)if(e.machine?.left>0){
  const c=e.machine;c.left=Math.max(0,c.left-dt);e.vx=e.vy=e.vz=0;
  e.x=c.o.x;e.z=c.o.z;e.y=c.o.y+.045;
 }
}
