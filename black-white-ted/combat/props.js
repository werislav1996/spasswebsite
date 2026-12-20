import {hardware as propTypes,hurl} from './machines.js';
import {state,angle,dist,cone,impulse,weapons} from './rules.js';
import {damagePlayer} from './opponents.js';
import {scenery,operate} from './scenery.js';
import {roomAction,kickFurnishing,hitWithProp} from './roomCombat.js';
import {tickMachines,updateThrow} from './throws.js';
import {moveToContact,occupiedOrigin} from './propContacts.js';

export function contextAction(g) {
  if(g.held&&g.player.state!=='finisher'){
    updateThrow(g);
    return {label:g.throwAim?(g.throwAim.railName||g.throwAim.name||g.throwAim.mountName||propTypes[g.throwAim.type].name):'Werfen',action:'throw',item:g.throwAim};
  }
  g.throwPlan=g.throwAim=g.throwLock=null;g.trapCycle=false;
  if(g.held)return {label:'Finisher',action:null};
  const p=g.player,candidates=[];
  for(const o of g.props)if(o.active&&!o.cooldown&&['weapon','prop'].includes(o.kind)&&dist(o,p)<2.25&&Math.abs(o.y-p.y)<1.65&&g.floor.clear(p,o)) {
    const w=o.kind==='weapon';
    candidates.push({label:w?weapons[o.type].name:o.mountName||propTypes[o.type].name,action:o.kind,item:o,cost:dist(p,o)-.45*cone(p,o)});
  }
  for(const e of g.enemies)if(!e.boss&&e.hp>0&&dist(e,p)<2.08&&!e.caught&&e.state!=='thrown'&&Math.abs(e.y-p.y)<1.75&&g.floor.clear(p,e)) {
    if(e.mass>1.5 && e.hp>e.maxHp*.64 && e.state!=='stun')continue;
    candidates.push({label:'Greifen',action:'grab',item:e,cost:dist(e,p)-.88*cone(p,e)-.27-(e.gift?1:0)});
  }
  if(!candidates.length){const site=roomAction(g);if(site)return site;}
  return candidates.sort((a,b)=>a.cost-b.cost)[0]||{label:'Greifen',action:null};
}
export function interact(g,i) {
  if(g.held)return hurl(g,i);
  const p=g.player,{action,item:o}=contextAction(g);
  if(action==='grab'){
    g.held=o;g.throwLock=null;g.trapCycle=false;g.lock=g.target=null;o.trapHistory=null;
    state(p,'grab',.18);state(o,'held');p.yaw=angle(p,o);o.vx=o.vy=o.vz=0;
    g.emit('grab',{enemy:o.type});
  }else if(action==='weapon'){
    state(p,'pickup',.16);g.equip(o.type);o.active=false;o.cooldown=18;
  }else if(action==='room'){
    state(p,'throw',.28);p.yaw=angle(p,o);
    kickFurnishing(g,o,i);
  }else if(action==='prop'){
    state(p,'throw',.27);p.yaw=angle(p,o);
    activate(g,o,g.target?angle(o,g.target):p.yaw);
  }
}

export function activate(g,o,yaw,hostile=false,depth=0) {
  if(!o.active||o.cooldown>0||depth>3)return;
  const {effect,name,damage:impact,kick:power,lift:loft,kg,reset}=propTypes[o.type];
  const p=g.player;
  o.flash=.26;o.cooldown=reset;o.hostile=hostile;
  if(o.trap)o.trip=.95;
  if(!hostile){g.stats.props++;operate(g,o);}
  g.emit('prop',{x:o.x,y:o.y,z:o.z,name,kind:effect,type:o.type});
  if(effect==='throw'||effect==='roll'){
    const roll=effect==='roll';
    o.flight=roll?1.3+kg/600:.68+loft*.066;o.touched=new Set();
    o.radius=Math.min(.82,propTypes[o.type].radius*.61);o.vy=0;
    impulse(o,yaw,(roll?1:1.12)*power/Math.pow(kg/45,.081),loft);return;
  }
  if(effect==='heal'){
    const target=hostile?g.boss:p;
    if(target?.hp>0)target.hp=Math.min(target.maxHp,target.hp+impact);
    return;
  }
  if(['bounce','launch'].includes(effect)&&dist(p,o)<2.4&&!hostile){impulse(p,yaw,power*.48,loft);state(p,'jump');}
  if(effect==='belt'&&!hostile)impulse(p,yaw,power*1.18);
  const [radius,stun]=({
    push:[6,.46],bounce:[4,.7],blast:[5.85,.82],stun:[6.6,1],pull:[7.4,.58],launch:[3.85,.59],
    break:[4.3,.7],shock:[5,1.22],crush:[3.65,.95],freeze:[5.3,2],spin:[4.65,.64],belt:[6.2,.5]
  })[effect];
  const damage=impact,kick=effect==='pull'?-power:power,lift=loft;
  if(hostile){
    if(dist(o,p)<=radius && Math.abs(p.y-o.y)<2.6&& g.floor.clear(o,p))damagePlayer(g,o,damage*.52,angle(o,p));
  } else {
    for(const e of g.enemies)if(e.hp>0&&e!==g.held&&Math.abs(o.y-e.y)<2.6&&dist(o,e)<=radius&&g.floor.clear(o,e)) {
      g.strike(e,'prop:'+o.type,damage,angle(o,e),kick,stun,.065,depth*250);
      if(!e.boss)e.vy=Math.max(e.vy,lift);
      if(effect==='freeze')e.slow=3.2;
    }
  }
  if(['break','blast'].includes(effect)){
    o.active=false;
    for(const n of g.props)if(n.kind==='prop'&&n!==o&&Math.abs(o.y-n.y)<2.35&&dist(o,n)<radius&&g.floor.clear(o,n))activate(g,n,angle(o,n),hostile,depth+1);
  }
}
function advanceProp(g,o,h,dt){
 const end={x:o.x+o.vx*dt,y:o.y,z:o.z+o.vz*dt,vx:o.vx,vz:o.vz,radius:o.radius,flight:o.flight};
 end.y=Math.max(g.floor.height(end),o.y+(o.vy-=18*dt)*dt);
 g.floor.resolve(end,h.bounce);
 const yaw=Math.hypot(end.vx,end.vz)>.01?Math.atan2(end.vx,end.vz):o.yaw;
 const hit=moveToContact(g,o,end,yaw);
 o.x=end.x;o.y=end.y;o.z=end.z;o.yaw=end.yaw;
 o.vx=end.vx;o.vz=end.vz;
 if(o.y<=g.floor.height(o)+.025){
  const drag=Math.exp(-h.drag*dt);
  o.vx*=drag;o.vz*=drag;o.vy=o.vy<-2.5?-o.vy*h.bounce:0;
 }
 const target=hit?.target;
 if(target&&!target.furnishing){
  const device=target.source||target;
  if(g.floor.clear(o,device))activate(g,device,yaw,o.hostile,1);
 }else hitWithProp(g,o,target);
 if(hit){
  // Nur die Komponente in die Kontaktfläche zurückwerfen. Die Restflugzeit
  // steuert wie zuvor das Verschwinden und die Rückkehr zum Ausgangsort.
  const {nx,ny,nz}=hit;
  const into=o.vx*nx+o.vy*ny+o.vz*nz;
  if(into<0){
   const change=into*(into< -2.5?1+h.bounce:1);
   o.vx-=change*nx;o.vy-=change*ny;o.vz-=change*nz;
  }
 }
 return yaw;
}

export function objects(g,dt) {
  scenery(g,dt);tickMachines(g,dt);
  const p=g.player;
  for(const o of g.props){
    o.flash=Math.max(0,o.flash-dt);if(o.trip)o.trip=Math.max(0,o.trip-dt);
    if(o.kind==='secret'&&o.active&&Math.abs(p.y-o.y)<1.6&&dist(p,o)<1.4&&g.floor.clear(p,o)){
      o.active=false;g.secrets.push(o.type);g.emit('secret',{index:o.type});
    }
    if(o.cooldown>0){
      o.cooldown=Math.max(0,o.cooldown-dt);
      if(!o.cooldown) {
        const [x,z]=o.origin,pos={x,z,y:g.floor.height({x,z,deck:o.deck}),yaw:o.mountYaw||0};
        if(o.kind==='prop'&&(!o.active||o.wreck)&&occupiedOrigin(g,o,pos)){
          o.cooldown=.12;continue;
        }
        Object.assign(o,pos,{wreck:false,rebuild:0,active:true,vx:0,vy:0,vz:0});
      }
    }
    if(o.flight>0){
      const h=propTypes[o.type];
      o.flight-=dt;
      const yaw=advanceProp(g,o,h,dt);
      if(Math.hypot(o.vx,o.vy,o.vz)>.1)for(const e of o.hostile?[p]:g.enemies)if(e.hp>0&&e!==g.held&&!o.touched.has(e)&&dist(o,e)<h.radius+.34&&Math.abs(e.y-o.y)<2.1&&g.floor.clear(o,e)){
        o.touched.add(e);
        if(o.hostile)damagePlayer(g,o,h.damage*.4,yaw);
        else g.strike(e,'prop:'+o.type,h.damage,yaw,h.kick,.9,.062,o.touched.size>1?750:0);
      }
      if(o.flight<=0){o.active=false;o.flight=o.vx=o.vy=o.vz=0;}
    }
  }
}
