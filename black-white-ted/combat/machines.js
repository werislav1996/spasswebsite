import {contactRoom} from './roomCombat.js';
import {operate,scatter} from './scenery.js';
import {throwDecision,launchAt,connections,relayRoute,offerFourth,finishMachine} from './throws.js';
import {hardware,deviceAt} from './devices.js';
import {clamp,state,impulse} from './rules.js';

export {hardware} from './devices.js';
export {trajectory,aimThrow} from './throws.js';

export function hurl(g,i={}){
 const p=g.player,e=g.held;
 // Vor state() auswerten. Es löscht das Lauftempo und damit den Anlauf.
 const {from,target:goal,flight}=throwDecision(g,i,g.trapCycle);
 const {yaw,speed,lift}=flight;
 g.held=g.throwPlan=g.throwAim=g.throwLock=null;g.trapCycle=false;
 state(p,'throw',.31);p.yaw=yaw;
 e.trapRest=0;e.roomSetup=null;e.aimedId=goal?.id;e.chainClosed=0;e.relay=null;e.pushed=false;
 if(goal)g.stats.aimedThrows=(g.stats.aimedThrows||0)+1;
 e.rag=null;e.catchTime=0;e.trapChain=0;e.trapTarget=goal;e.trapHistory=new Set();
 Object.assign(e,from);
 state(e,'thrown',1.12);e.collided=new Set();
 impulse(e,yaw,speed);e.vy=lift;
 g.stats.throws++;g.emit('throw',{yaw,lock:goal?.type});
}
export function contactDevice(g,e,dt,fromThrow){
 if(e.boss||e===g.held||!e.hp||e.trapRest>g.time||e.chainClosed>g.time||fromThrow&&e.trapChain>=4||g.challenge)return false;
 const speed=Math.hypot(e.vx,e.vz);
 if(!fromThrow&&e.trapTarget)e.trapTarget=null;
 if(!fromThrow&&!(speed>5.5&&['hurt','stun','fall'].includes(e.state)))return false;
 if(e.trapTarget?.railSlot!=null)return false;
 if(e.trapTarget?.furnishing)return contactRoom(g,e,fromThrow);
 const o=deviceAt(g,e,e.trapTarget,fromThrow?e.trapHistory:null);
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
 if(launch&&!e.caught&&e.reaction){
  e.reaction.eject=o.trapStyle;
  e.yaw=Math.atan2(e.vx,e.vz);
 }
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
 e.x=c.o.x;e.z=c.o.z;
 e.y=c.o.y+(c.choose?.18:.09);
 e.vx=e.vy=e.vz=0;
 return true;
}
