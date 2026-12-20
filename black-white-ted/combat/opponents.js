import {placeHeld} from './throws.js';
import {fire} from './arsenal.js';
import {danger} from '../levels/danger.js';
import {hitStructure} from './roomCombat.js';
import {bossPattern,nextPhase} from './patterns.js';
import {bossOption,beginBossAction,stepBossAction,rememberFloor,makeRoom} from './encounters.js';
import {delay,lead,choose,record,release,reposition} from './tactics.js';
import {variants,heal,startVariant,stepVariant,cutBeam} from './foeMoves.js';
import {state,angle,dist,cone,impulse,enemies} from './rules.js';
import {activate} from './props.js';
import {contactDevice,holdInMachine} from './machines.js';

export function damagePlayer(g,e,damage,yaw,clampGrip=false,tally=e.tally) {
  const p=g.player;
  if(p.hp<=0 || g.phase!=='play')return;
  if(p.state==='dodge'&&p.t<=p.parry&&!p.parried){
    p.parried=true;p.perfectUntil=g.time+1.25;g.stats.perfect++;g.stats.counters++;
    g.emit('perfect',{});g.emit('counter',{});
    if(g.enemies.includes(e)&&e.hp>0) {
      g.target=e;p.yaw=angle(p,e);g.attack('counter');
    }
    return;
  }
  if(p.inv>0||p.state==='dodge')return;
  const guarded=!clampGrip&&p.state==='block'&&cone(p,e)>-.05;
  const amount=Math.max(1,Math.round(damage*[.63,1,1.2,1.45][g.difficulty]*(guarded?.15:1)));
  p.hp=Math.max(g.mode==='sandbox'?1:0,p.hp-amount);
  g.stats.damage+=amount;
  if(tally)tally.hits++;
  p.reaction={yaw,heavy:amount>=12,blocked:guarded};p.flash=.14;p.inv=guarded?.29:.68;
  if(!guarded) {
    if(g.held){state(g.held,'stun',.35);g.held=null;}
    state(p,'hurt',.21);impulse(p,yaw,5);g.style=Math.max(0,g.style-2.5);g.comboTime-=1;
  }
  g.hitstop=Math.max(g.hitstop,.045);
  g.emit('hit',{x:p.x,y:p.y+1,z:p.z,yaw,amount,heavy:amount>=12,kill:p.hp<=0,kind:e.pattern,weapon:-1,enemy:e.type,player:true,blocked:guarded});
  if(p.hp<=p.maxHp*.23&&p.hp+amount>p.maxHp*.23)g.emit('low',{});
  if(!p.hp)g.end(false);
}

const devices=['bell','crane','brake','discount','carousel','gate','stack','fanvote','rerun'];
function freeDevice(g,e,o) {
  return o.kind==='prop'&&o.active&&!o.cooldown&&!o.flight&&dist(e,o)<11&&Math.abs(o.y-e.y)<2.4&&g.floor.clear(e,o);
}
function prepare(g,e,s,choice) {
  const p=g.player;
  e.variant=null;e.plan=null;e.deviceId=null;e.repairId=null;
  if(e.boss&&choice){
    beginBossAction(g,e,choice);g.attackDelay=delay(g.difficulty);return;
  }
  const data=e.boss?bossPattern(g,e):choice.plan?variants[e.type]:s;
  e.pattern=data.id||s.style;e.cue=data.cue;e.attacks++;
  e.yaw=angle(e,p);e.reach=data.reach;e.power=data.damage+(e.boss?e.phase*3:0);
  e.tech=e.boss?data.tech:choice.tech;e.rush=false;e.ring=false;
  e.shots=data.count||1;e.spread=data.spread||0;
  e.startRange=Math.min(dist(e,p),e.reach);
  e.baseAim={x:p.x,y:p.y,z:p.z};
  if(!e.boss){
    record(g,e,choice);
    e.ambush=!!choice.ambush;e.breaker=!!choice.breaker;
    if(e.breaker){
      e.cue='Deckungsbrecher · Seitlich treten';e.pattern='guardBreak';
      e.reach=choice.zones[0].r;e.power=Math.min(12,s.damage+2);e.vx=e.vz=0;
    }else if(choice.plan){
      e.variant=data.id;e.plan=choice.plan;e.vx=e.vz=0;
      if(e.type===3)e.shieldUntil=0;
      if(e.type===13)e.yaw=angle(e,g.enemies.find(o=>o.id===e.plan.allyId));
    }else if(e.tech==='heal'){
      e.repairId=choice.allyId;e.cue='Reparatur · unterbrechen';
      const ally=g.enemies.find(a=>a.id===e.repairId);
      if(ally)e.yaw=angle(e,ally);
    }
    if(e.ambush)e.cue='Hinter dir! '+(e.cue||'Zur Seite rollen');
  }else if(devices.includes(e.pattern)){
    const items=g.props.filter(o=>freeDevice(g,e,o));
    const selected=items[Math.floor(g.random()*items.length)];
    if(selected){
      e.deviceId=selected.id;e.deviceYaw=angle(selected,p);
      selected.flash=Math.max(selected.flash||0,.29);
    }
  }
  state(e,'windup',e.boss?lead(g,data.tell-.078*(e.phase-1)):choice.tell);
  g.attackDelay=delay(g.difficulty);
  if(!e.boss)g.emit('tell',{type:e.type,variant:e.variant,kind:e.tech,x:e.x,y:e.y,z:e.z,cue:e.cue,
    ambush:e.ambush,breaker:e.breaker,role:e.role});
  if(!e.boss&&(e.ambush||e.breaker))g.emit('hazard',{name:e.cue,x:e.x,y:e.y,z:e.z});
}
function act(g,e) {
  const p=g.player,tech=e.tech;
  e.arming=false;e.interruptions=0;
  if(!e.boss&&e.tally)e.tally.executed++;
  if(e.breaker){
    state(e,'attack',.78);e.active=.16;e.end=.29;e.fired=false;e.rush=e.ring=false;
    return;
  }
  if(e.variant){startVariant(e);return;}
  if(e.boss)rememberFloor(g,e);
  const rush=tech==='charge'||tech==='leap';
  state(e,'attack',rush?.5:.36);e.active=rush?.05:.09;e.end=rush?.45:.24;e.fired=false;
  if(rush){
    // Über 27 feste Schritte legt ein Körper bei Bodendämpfung 7,7 etwa
    // 0,134 * Startimpuls zurück. Die Bewegung endet am angekündigten Ziel.
    const speed=Math.min(51,Math.max(5.1,(e.startRange-1.16)*7.71));
    impulse(e,e.yaw,speed,tech==='leap'?4.6:0);
  }else if(['stamp','opener','pound','baton','boxing','guard'].includes(e.pattern)){
    impulse(e,e.yaw,e.phase===2?13:6);
  }
  if(tech==='pull'){
    const ok=dist(p,e)<=e.reach+.001&&cone(e,p)>.61&&Math.abs(p.y-e.y)<1.51
      &&g.floor.clear(p,e,.12)&&p.inv<=0&&p.state!=='dodge';
    if(ok)impulse(p,angle(p,e),24);
    else e.fired=true;
  }
  if(e.boss&&e.deviceId!=null){
    const o=g.props.find(v=>v.id===e.deviceId);
    if(o&&freeDevice(g,e,o))activate(g,o,e.deviceYaw,true);
    e.deviceId=null;
  }
  e.ring=tech==='ring';e.rush=rush;
}
function launch(g,e) {
  if(e.tech==='heal'){
    const ally=g.enemies.find(a=>a.id===e.repairId);
    if(ally&&ally.hp>0&&ally.hp<ally.maxHp&&ally!==g.held&&!ally.caught&&ally.state!=='thrown'
        &&dist(e,ally)<8.05&&Math.abs(ally.y-e.y)<1.65&&g.floor.clear(e,ally,.06))heal(g,ally,14,e.tally);
    return;
  }
  const first=g.shots.length,speed=e.pattern==='scan'?16:e.type===4?7:10.5;
  fire(g,e,e.pattern,e.yaw,e.power,speed,e.spread,e.shots+(e.boss&&e.phase>1?1:0));
  for(let j=first;j<g.shots.length;j++){
    const shot=g.shots[j];
    if(e.tally)shot.tally=e.tally;
    shot.vy=(e.baseAim.y+.98-shot.y)/Math.max(.3,dist(e,e.baseAim)/speed);
  }
}
function thrown(g,e,dt) {
  const {vx,vz}=e;
  const wall=g.floor.integrate(e,dt,true);
  const speed=Math.hypot(e.vx,e.vz);
  // Nach einer Sperre endet die Zielmarkierung. Der bereits übernommene
  // Impuls bleibt unverändert, auch wenn das Gerät wegrückt oder ausfällt.
  const target=e.trapTarget;
  if(wall||target&&target.railSlot==null&&(!target.active||target.cooldown||target.spent||target.wreck||target.moving||target.flight))e.trapTarget=null;
  if(contactDevice(g,e,dt,true))return;
  for(const other of g.enemies) {
    if(other===e||other===g.held||other.hp<=0||!g.floor.clear(e,other)||e.collided.has(other)||dist(e,other)>1.32||Math.abs(e.y-other.y)>2.2)continue;
    e.collided.add(other);
    g.strike(other,e.pushed?'ricochet':'throw',28,angle(e,other),12,.67,.066,500);
  }
  const item=!e.trapTarget&&g.props.find(o=>o.active&&!o.trap&&o.kind==='prop'&&!o.cooldown&&Math.abs(e.y-o.y)<2&&dist(e,o)<1.38&&g.floor.clear(e,o));
  if(item)activate(g,item,Math.atan2(e.vx,e.vz));
  if(e.state!=='thrown')return;
  if(wall&&hitStructure(g,e,vx,vz,true))return;
  if(wall||speed<3||e.t>=e.duration)g.strike(e,e.pushed?'ricochet':'throw',wall?38:26,Math.atan2(e.vx,e.vz),speed*.29,.81,.07,wall?500:0);
}
export function opponent(g,e,dt) {
  const p=g.player,s=enemies[e.type];
  if(!e.boss)release(g,e);
  if(e.hp<=0){g.floor.integrate(e,dt,true);return;}
  if(holdInMachine(e,dt))return;
  if(e===g.held){placeHeld(g);return;}
  if(e.state==='thrown'){thrown(g,e,dt);return;}
  const {vx,vz}=e,collision=g.floor.integrate(e,dt);
  if(contactDevice(g,e,dt,false))return;
  if(collision&&hitStructure(g,e,vx,vz,false))return;
  if(e.partner)return;
  const d=dist(e,p);
  if(e.type===11&&e.state!=='fall'){
    e.y=g.floor.height(e)+.84+.18*Math.sin(g.time*3+e.id);e.vy=0;
  }
  if(e.type===14)e.hiddenCoat=e.state==='run'&&d>3&&e.flash<=0?.78:0;
  if(e.boss) {
    const phase=nextPhase(g,e);
    if(e.phase!==phase){
      e.variant=null;e.plan=null;e.deviceId=null;e.phase=phase;g.emit('phase',{phase});e.cooldown=.45;state(e,'idle');
      if(g.level===7){
        e.attacks=0;g.shots=[];
        // Der Aufsichtsrat setzt mit jeder Abstimmung die Bürostühle neu in Fahrt.
        const [x,z]=g.plan.gate;
        for(const side of [-1,1]){
          const prop=g.item({kind:'prop',type:phase===2?49:53,x:x+side*(phase===2?7:5),z:z+3});
          if(phase===2)activate(g,prop,angle(prop,p),true);
        }
      }
    }
    danger(g,e,dt);
    e.exposed=Math.max(0,(e.exposed||0)-dt);
  }
  if(e.boss&&e.variant&&stepBossAction(g,e,dt,damagePlayer))return;
  if(e.state==='windup'){
    if(e.boss&&e.t<e.duration*.44){e.yaw=angle(e,p);e.baseAim={x:p.x,y:p.y,z:p.z};}
    if(e.variant==='linkBeam'&&cutBeam(g,e)){
      state(e,'idle');e.cooldown=.81;release(g,e);return;
    }
    if(e.t>=e.duration)act(g,e);
    return;
  }
  if(e.state==='attack'){
    if(e.variant){stepVariant(g,e,damagePlayer);return;}
    if(!e.fired&&e.t>=e.active&&['shot','heal'].includes(e.tech)){e.fired=true;launch(g,e);}
    if(!e.fired && e.t>=e.active && e.t<=e.end && d<=(e.rush?1.98:e.tech==='pull'?3:e.reach)+1e-6
      && (e.ring||cone(e,p)>(e.breaker?Math.cos(.64):.12))&&Math.abs(p.y-e.y)<(e.ring?.8:1.7)&&g.floor.clear(e,p)){
      e.fired=true;damagePlayer(g,e,e.power,angle(e,p),e.breaker);
    }
    if(e.t>=e.duration) {
      state(e,'idle');e.cooldown=e.type===8&&e.attacks%2===1?.16:(e.boss?1.11-.15*e.phase:1.06+g.random()*.48)*[1.08,1,.88,.78][g.difficulty];
      e.exposed=e.boss?e.cooldown:0;
    }
    return;
  }
  if(e.boss&&e.exposed>.18)return;
  if(e.boss&&makeRoom(g,e,dt))return;
  if(e.state!=='idle'&&e.state!=='run') {
    if(e.t<e.duration)return;
    if(e.state==='fall'){state(e,'rise',.24);return;}
    state(e,'idle');
  }
  if(e.assembleUntil>g.time||e.drill==='hold'||e.drill==='counter'&&g.attackDelay>0)return;
  if(e.drill==='follow'){
    const dir=angle(e,p);e.yaw=dir;
    if(d>1.45&&g.floor.clear(e,p,.38)){
      const stride=Math.min(4.8*dt,d-1.45);
      e.x+=Math.sin(dir)*stride;e.z+=Math.cos(dir)*stride;
      if(e.state!=='run')state(e,'run');
      e.speed=stride/dt;
    }else if(e.state!=='idle')state(e,'idle');
    return;
  }
  e.pathTime-=dt;
  const goal=!e.boss&&reposition(g,e);
  const target=g.floor.steer(e,goal||p);
  const available=e.cooldown<=0&&g.attackDelay<=0;
  const bossMove=e.boss&&available?bossOption(g,e):null;
  const reach=e.boss?(bossMove?.reach??bossPattern(g,e).reach):s.reach;
  const slots=g.enemies.filter(o=>o.hp>0&&(o.state==='windup'||o.state==='attack')).length;
  if(available&&slots<(g.difficulty>=2?2:1)){
    if(e.boss&&target===p&&d<=reach+1e-6){
      prepare(g,e,s,bossMove);return;
    }
    if(!e.boss){
      const decision=g.foeFrame===g.time?(g.nextFoe?.e===e?g.nextFoe.c:null):choose(g,e);
      if(decision){prepare(g,e,s,decision);return;}
    }
  }
  const angleTo=angle(e,target),circle=target===p&&d<(e.cooldown>0||slots?2.5:reach*.85);
  const backing=goal&&goal===e.retreat?.q;
  e.yaw=backing?angle(e,p):angleTo;
  const sidestep=e.type===1||e.type===7||e.type===12;
  const retreat=([4,11,13].includes(e.type)||e.type===7&&e.lastBase>0)&&target===p&&d<3.8&&e.cooldown>.38;
  const turn=circle?e.slot*(1.55+.055*g.difficulty):sidestep&&target===p&&d>3?.4*e.slot*Math.sin(g.time*4):0;
  const heading=angleTo+(retreat?Math.PI:turn);
  const speed=(backing?Math.max(3.95,s.speed):e.boss?2.25+e.phase*.32:s.speed)*(circle?.32:1)*(e.slow>0?.38:1)*[.91,1,1.08,1.16][g.difficulty];
  if(e.state!=='run')state(e,'run');
  e.speed=speed;e.side=circle?e.slot:0;e.forward=backing?-1:circle?0:1;
  e.x+=Math.sin(heading)*speed*dt;e.z+=Math.cos(heading)*speed*dt;
}
