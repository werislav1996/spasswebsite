import {roomTargets,contactRoom} from './roomCombat.js';
import {operate,scatter} from './scenery.js';
import {trajectory,openArc as canReach,freeFlight,launchAt,connections,relayRoute,offerFourth,finishMachine} from './throws.js';
import {propTypes} from '../levels/data.js';
import {angle,dist,clamp,state,impulse} from './rules.js';

// Kilogramm, Kontaktbreite ab Mittelpunkt, Aufprall, Ausstoss, Flughöhe,
// Abprallanteil, Verzögerung auf dem Boden und Rückstellzeit in Sekunden.
// Die Reihenfolge entspricht dem Bauplan. Beim Wurf zählt die Masse beider Körper.
const settings=[
 [44,1.12,32,15,0,.39,.35,6], [165,.96,35,4,1.5,.08,3,4.6], [94,1.1,19,23,4,.36,2,3.2],
 [82,1.04,24,14,2,.55,1.2,5], [23,1.3,33,10,3,.09,2,13],[330,1.14,78,4,1,.13,6,4.8],
 [420,1.32,22,18,0,.2,2,3.2],[2,.65,15,9,4.7,.14,2.3,4],[16,.84,29,13,4,.44,1.8,5.2],
 [71,1.24,19,16,9.8,.83,.6,3.3],[74,1.23,21,3,1,.13,2,5],[54,.95,52,18,5.6,.42,.8,18],
 [610,1.21,23,14,5,.24,6,5.4],[480,1.34,28,19,0,.25,.28,3.8],[880,1.19,92,2,0,.04,9,6.1],
 [27,1.12,41,15,3.7,.22,2,7],[128,1.09,43,6,1.4,.2,4,5.3],[92,.99,50,17,0,.62,.25,7.1],
 [13,.98,30,17,6,.27,1.2,5.1],[32,1.36,38,10,2.5,.1,3,11],[590,1.32,73,22,0,.15,.16,9.6],
 [51,.88,46,7,6,.33,1.2,3.2],[1.8,.56,14,8,6.7,.68,1.5,2.9],[68,1.38,17,19,8.6,.79,.41,2.8],
 [36,1.21,39,18,0,.46,.39,5.1],[179,1.05,39,8,3,.15,3,5.7],[88,1.48,42,11,2,.19,3,16],
 [240,1.2,33,0,0,.19,2,6.2],[147,.97,24,2,1,.21,2,22],[218,1.11,20,21,1,.25,.34,4.3],
 [32,1.45,13,14,11.6,.94,.28,2.5],[134,1.26,45,21,0,.91,.55,6.8],[210,1.20,36,14,6,.31,3,4.9],
 [118,1.3,26,20,3.8,.51,1,4.6],[85,1.03,31,13,12,.77,.8,4.7],[1.1,.84,11,4,7.8,.52,2.1,3.2],
 [405,1.26,84,5,0,.12,7,5.3],[119,.92,38,5,1,.1,3,4.1],[98,1.06,27,3,1,.18,3,4.2],
 [52,1.13,37,15,0,.6,.46,6.4],[130,1.44,46,13,3.5,.14,3,17],[115,1.14,30,19,3,.49,1.1,3.6],
 [154,1.24,54,20,0,.71,.28,7.4],[270,1.08,39,16,4.6,.18,5,4.3],[3,.73,31,1,0,.09,2,24],
 [68,1.31,40,13,4,.46,1.5,12],[86,1.05,29,1,0,.03,.09,5.8],[2.7,.62,19,11,6.3,.21,.85,3.6],
 [138,1.12,41,6,2,.14,3,4.9],[18,.94,27,13,0,.72,.49,4.2],[4,.71,23,11,5.6,.12,2,3.8],
 [227,1.13,88,3,1,.05,5,5.9],[145,1.41,28,22,2,.18,2.2,4.7],[317,1.43,56,21,6.4,.33,4,17.4]
];
export const hardware=settings.map(([kg,radius,damage,kick,lift,bounce,drag,reset],i)=>
 ({...propTypes[i],kg,radius,damage,kick,lift,bounce,drag,reset}));
const ready=o=>o.kind==='prop'&&o.active&&!o.cooldown&&!o.flight;
export {trajectory} from './throws.js';
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t));
const arm=(g,e)=>Math.min(16,11.5*g.c.grip*(1+.2*g.mods.grip)/Math.sqrt(e.mass)+g.player.speed*.3);
export function aimThrow(g,dir,manual=false){
 const p=g.player,held=g.held;
 if(!held)return null;
 const reach=arm(g,held);
 const visible=g.props.filter(o=>o.trap&&ready(o)&&dist(p,o)<=reach&&canReach(g,p,o,held.radius));
 const fixtures=roomTargets(g,p,reach,held.radius);
 visible.push(...fixtures);
 if(!visible.includes(g.throwLock))g.throwLock=null;
 const cost=o=>Math.abs(wrap(angle(p,o)-dir))*5.9+dist(p,o)*.21+(o.furnishing?.18:0)-(o===g.throwAim ? .1 : 0);
 visible.sort((a,b)=>cost(a)-cost(b)||a.id-b.id);
 if(g.trapCycle){
  g.trapCycle=false;
  if(visible.length){
   // Eine stabile Reihenfolge verhindert Schleifen beim Weiterdrehen der Kamera.
   visible.sort((a,b)=>a.id-b.id);
   g.throwLock=visible[(visible.indexOf(g.throwAim)+1)%visible.length];
  }
 }
 if(g.throwLock)return g.throwLock;
 if(g.roomPin&&fixtures.includes(g.roomPin))return g.roomPin;
 let cone=g.autoAim?(manual?.71:1.56):.16;
 return visible.find(o=>Math.abs(wrap(angle(p,o)-dir))<=cone||dist(p,o)<1.15)||null;
}
export function hurl(g,i){
 const p=g.player,e=g.held,manual=Math.hypot(i.x||0,i.z||0)>.25;
 const dir=manual?Math.atan2(i.x,i.z):p.yaw,goal=aimThrow(g,dir,manual);
 const yaw=goal?angle(p,goal):dir;
 g.held=null;g.throwAim=g.throwLock=null;state(p,'throw',.31);p.yaw=yaw;
 e.trapRest=0;e.roomSetup=null;e.aimedId=goal?.id;e.chainClosed=0;e.relay=null;e.pushed=false;
 if(goal)g.stats.aimedThrows=(g.stats.aimedThrows||0)+1;
 e.rag=null;e.catchTime=0;e.trapChain=0;e.vy=0;e.trapTarget=goal;e.trapHistory=new Set();
 Object.assign(e,{x:p.x,y:p.y+1,z:p.z});
 state(e,'thrown',1.12);e.collided=new Set();
 if(goal){
  const arc=trajectory(e,goal);
  impulse(e,arc.yaw,arc.speed);e.vy=arc.lift;
 }else {
  const arc=freeFlight(g,e,yaw);
  impulse(e,yaw,arc.speed,arc.lift);
 }
 g.stats.throws++;g.emit('throw',{yaw,lock:goal?.type});
}
export function contactDevice(g,e,dt,fromThrow){
 if(e.boss||e===g.held||!e.hp||e.trapRest>g.time||e.chainClosed>g.time||fromThrow&&e.trapChain>=4||g.challenge)return false;
 const speed=Math.hypot(e.vx,e.vz);
 if(!fromThrow&&e.trapTarget)e.trapTarget=null;
 if(!fromThrow&&!(speed>5.5&&['hurt','stun','fall'].includes(e.state)))return false;
 if(e.trapTarget?.railSlot!=null)return false;
 if(e.trapTarget?.furnishing)return contactRoom(g,e,fromThrow);
 const hit=o=>{
  if(!o||o.railSlot!=null||!ready(o)||!o.trap||(fromThrow&&e.trapHistory?.has(o.id)))return false;
  const def=hardware[o.type];
  return Math.abs(e.y-o.y)<(o.trapStyle==='spring'?1.18:2.24)&&dist(e,o)<=def.radius
   &&g.floor.clear(e,o,.09);
 };
 const o=hit(e.trapTarget)?e.trapTarget:g.props.find(hit);
 if(!o)return !e.trapTarget&&contactRoom(g,e,fromThrow);
 const h=hardware[o.type],dir=Math.atan2(e.vx,e.vz);
 const chain=fromThrow?(e.trapChain||0)+1:1;
 if(!fromThrow)e.trapHistory=new Set();
 (e.trapHistory??=new Set()).add(o.id);
 e.trapChain=chain;e.trapTarget=null;e.trapRest=g.time+.26;e.rag=null;
 o.trip=.95;o.cooldown=h.reset;o.flash=.36;o.hostile=false;
 if(e.mini){e.exposed=6;e.shield=false;e.rush=null;}
 if(o.trapStyle==='screen'){
  o.wreck=true;o.rebuild=o.cooldown;scatter(g,o,9,'panel',e);
 }
 const aimed=fromThrow&&chain===1&&e.aimedId===o.id;
 if(chain===1){
  if(fromThrow&&!e.pushed)g.stats.throwHits++;
  const key=aimed?'aimedTrapHits':'incidentalTrapHits';
  g.stats[key]=(g.stats[key]||0)+1;
 }
 g.stats.props++;g.stats.trapHits=(g.stats.trapHits||0)+1;
 // Die Presse nimmt den Körper in die Backen. Die Schleuder wirft ihn
 // zum nächsten Gerät. Beim dritten Kontakt kann der Spieler nachlenken.
 const launch=['spring','fan'].includes(o.trapStyle);
 const captor=['press','jaws'].includes(o.trapStyle);
 const x=o.x,z=o.z;
 e.x=x;e.z=z;e.y=o.y+(launch?.18:.02);e.vy=0;
 g.floor.resolve(e);
 const strength=clamp((speed-6)*.76,0,14);
 const impulseYaw=h.effect==='pull'?dir+Math.PI:h.effect==='spin'?dir+Math.PI/2:dir;
 const freeze=h.effect==='freeze',stun=freeze?2.15:o.trapStyle==='arc'?1.28:captor?.92:.62;
 const d={id:o.id,aimed,fromThrow,mini:!!e.mini,x,y:o.y+.8,z,yaw:impulseYaw,name:h.name,mountName:o.mountName,kind:h.effect,style:o.trapStyle,type:o.type,chain,enemy:e.type};
 operate(g,o);g.emit('trap',d);
 if(chain===1)e.relay=launch&&fromThrow&&!e.pushed?relayRoute(g,e,o):null;
 const redirect=chain===2&&o===e.relay?.b&&connections(g,e,o).includes(e.relay.c);
 const choices=chain===3&&fromThrow&&!e.pushed?connections(g,e,o):[];
 // Beim Weiterauswurf streift der Körper die Backen nur. Der erste
 // Aufprall und der gewählte Abschluss behalten den vollen Schaden.
 const damage=(redirect||choices.length)?Math.min(11,(h.damage+strength)*.3):h.damage+strength;
 g.strike(e,'prop:'+o.type,damage,impulseYaw,h.kick/Math.sqrt(e.mass),stun,.082,700+550*(chain-1));
 if(freeze)e.slow=4;
 if(!e.hp){finishMachine(g,e,o,d);return true;}
 e.vy=h.lift;
 if(captor||o.trapStyle==='arc'){
  e.caught={o,left:freeze?.91:captor?.44:.33,kick:h.kick,yaw:impulseYaw,lift:h.lift};
  e.vx=e.vz=e.vy=0;
 }
 if(redirect)launchAt(e,e.relay.c);
 else if(launch&&chain<3)launchAt(e,chain===1&&e.relay?.b||connections(g,e,o)[0]);
 else if(choices.length)offerFourth(g,e,o,choices);
 else if(fromThrow)e.chainClosed=g.time+1.45;
 return true;
}
export function holdInMachine(e,dt){
 if(!e.caught)return false;
 const c=e.caught;
 c.left-=dt;
 if(c.left<=0||!e.hp){
  e.caught=null;
  impulse(e,c.yaw,c.kick,c.lift);
  return false;
 }
 e.x=c.o.x;e.z=c.o.z;e.y=c.o.y+.09+.06*Math.sin(c.left*39);
 e.vx=e.vy=e.vz=0;
 return true;
}
