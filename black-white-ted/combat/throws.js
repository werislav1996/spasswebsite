import {angle,dist,clamp,impulse,state} from './rules.js';
import {railTarget,railTrace} from './railway.js';
import {scatter} from './scenery.js';

// Der Wurfmittelpunkt ist die Unterkante des Trefferkörpers. Die Vorschau
// versetzt nur ihre Leuchtpunkte um 38 cm nach oben.
export function trajectory(origin,goal){
 const d=Math.max(.2,dist(origin,goal)),time=clamp(d/16+.13,.27,.91);
 const range=(1-Math.exp(-.59*time))/.59;
 return {time,speed:d/range,lift:(goal.y+.46-origin.y)/time+10.5*(time+1/60),yaw:angle(origin,goal)};
}
export function sample(origin,arc,t){
 const l=arc.speed*(1-Math.exp(-.59*t))/.59;
 return {x:origin.x+Math.sin(arc.yaw)*l,y:origin.y+arc.lift*t-10.5*t*(t+1/60),z:origin.z+Math.cos(arc.yaw)*l};
}
export function unobstructed(g,a,b,r=.38){
 if(!g.floor.clear(a,b,r))return false;
 const ceiling=g.floor.bridge[4];
 if(g.floor.underpass(b)&&b.y<ceiling&&b.y+.94>ceiling-.02)return false;
 return true;
}
export function openArc(g,a,b,r=.38){
 if(b.railSlot!=null)return railTarget(g,a,b,r);
 if(Math.abs(a.y-b.y)>2.25||!g.floor.clear(a,b,r))return false;
 const start={x:a.x,y:a.y+(a===g.player?1:.18),z:a.z},arc=trajectory(start,b);
 if(Math.max(a.z,b.z)<g.floor.annex.start)return true;
 let prev=start;
 for(let j=1;j<=20;j++){
  const q=sample(start,arc,j*arc.time/20);
  if(!unobstructed(g,prev,q,r))return false;
  prev=q;
 }
 return true;
}
export function freeFlight(g,e,yaw){
 return {time:.84,yaw,lift:5.2,speed:Math.min(25,(13+g.player.speed*.4)*g.c.grip*(1+g.mods.grip*.25)/Math.sqrt(e.mass))};
}
// Die Kamera zeichnet genau die freie Teilstrecke. Auch bei ungezieltem
// Wurf und bei einer sich schliessenden Blende bleibt der Rest verborgen.
export function preview(g){
 const choice=g.chainChoice,target=choice?.target||g.throwAim;
 if(!choice&&(!g.held||g.player.state==='finisher'))return null;
 const a=choice?.o||g.player,from={x:a.x,y:a.y+(choice?.18:1),z:a.z};
 const flight=target?trajectory(from,target):freeFlight(g,g.held,g.player.yaw);
 const points=[];let prev=from;
 for(let i=1;i<=20;i++){
  const q=sample(from,flight,flight.time*i/20);
  if(g.railway&&!railTrace(g,prev,q,flight.time*i/20,target))break;
  if((target?.railSlot==null&&!unobstructed(g,prev,q,(choice?.e||g.held)?.radius))||q.y<g.floor.height(q)-.02)break;
  points.push(q);prev=q;
 }
 return {points,flight,target:points.length===20?target:null};
}
export function launchAt(e,target){
 e.caught=null;e.trapTarget=target||null;e.collided??=new Set();
 state(e,'thrown',1.16);
 if(!target)return;
 const arc=trajectory(e,target);
 impulse(e,arc.yaw,arc.speed);
 e.vy=arc.lift;
}
const eligible=(g,e,a,o)=>o.railSlot==null&&o.trap&&o.active&&!o.cooldown&&!o.flight&&!e.trapHistory.has(o.id)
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
 const input=g.previous||{},x=input.x||0,z=input.z||0;
 const steer=Math.hypot(x,z)>.33;
 if(!steer)c.armed=true;
 if(steer&&k.left<1.08){
  const yaw=Math.atan2(x,z);
  c.angle??=yaw;
  if(Math.cos(yaw-c.angle)<.9)c.armed=true;
  // Wer die Richtung durchgängig hält, bestätigt nach einem längeren
  // Moment. Wer die Steuerung loslässt, kann bewusst auf Treffer vier verzichten.
  const nearest=c.targets.filter(t=>eligible(g,e,o,t)).sort((a,b)=>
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
