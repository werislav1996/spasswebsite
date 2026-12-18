import {fire} from './arsenal.js';
import {danger} from '../levels/danger.js';
import {bossPattern,nextPhase} from './patterns.js';
import {state,angle,dist,cone,impulse,enemies} from './rules.js';
import {activate} from './props.js';
import {contactDevice,holdInMachine} from './machines.js';

export function damagePlayer(g,e,damage,yaw) {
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
  const guarded=p.state==='block'&&cone(p,e)>-.05;
  const amount=Math.max(1,Math.round(damage*[.63,1,1.2,1.45][g.difficulty]*(guarded?.15:1)));
  p.hp=Math.max(g.mode==='sandbox'?1:0,p.hp-amount);
  g.stats.damage+=amount;
  p.flash=.14;p.inv=guarded?.29:.68;
  if(!guarded) {
    if(g.held){state(g.held,'stun',.35);g.held=null;}
    state(p,'hurt',.21);impulse(p,yaw,5);g.style=Math.max(0,g.style-2.5);g.comboTime-=1;
  }
  g.hitstop=Math.max(g.hitstop,.045);
  g.emit('hit',{x:p.x,y:p.y+1,z:p.z,yaw,amount,heavy:amount>=12,kill:p.hp<=0,kind:e.pattern,weapon:-1,enemy:e.type,player:true});
  if(p.hp<=p.maxHp*.23&&p.hp+amount>p.maxHp*.23)g.emit('low',{});
  if(!p.hp)g.end(false);
}

function prepare(g,e,s) {
  const p=g.player;
  const data=e.boss?bossPattern(g,e):s;
  e.pattern=data.id||s.style;e.cue=data.cue;e.attacks++;
  e.yaw=angle(e,p);e.reach=data.reach;e.power=data.damage+(e.boss?e.phase*3:0);
  e.tech=data.tech||({can:'shot',laser:'shot',cannon:'shot',repair:'heal',slam:'ring',pound:'ring',leap:'leap',jump:'leap',skate:'charge',duel:'charge'})[s?.style]||'close';
  e.shots=data.count||1;e.spread=data.spread||0;
  const tell=data.tell-(e.boss?.078*(e.phase-1):0);
  state(e,'windup',tell*[1.2,1,.93,.84][g.difficulty]);
  g.attackDelay=[1.03,.72,.54,.36][g.difficulty];
}
function act(g,e) {
  const p=g.player,tech=e.tech;
  const rush=['charge','leap'].includes(tech);
  state(e,'attack',rush?.5:.36);e.active=rush?.05:.09;e.end=rush?.45:.24;e.fired=false;
  if(rush)impulse(e,e.yaw,e.boss?36:e.type===1?11:21,tech==='leap'?4.6:0);
  if(['stamp','opener','pound','baton','boxing','guard'].includes(e.pattern))impulse(e,e.yaw,e.phase===2?13:6);
  if(tech==='pull'&&g.floor.clear(p,e)&&p.inv<=0)impulse(p,angle(p,e),24);
  if(e.boss&&['bell','crane','brake','discount','carousel','gate','stack','fanvote','rerun'].includes(e.pattern)){
    const items=g.props.filter(o=>o.kind==='prop'&&o.active&&o.cooldown<=0&&dist(e,o)<11&&Math.abs(o.y-e.y)<2.4&&g.floor.clear(e,o));
    const victim=items[Math.floor(g.random()*items.length)];
    if(victim)activate(g,victim,angle(victim,p),true);
  }
  e.ring=tech==='ring';e.rush=rush;
}
function launch(g,e) {
  if(e.tech==='heal'){
    const friend=g.enemies.filter(f=>f!==e&&f.hp>0&&f.hp<f.maxHp&&dist(e,f)<8&&g.floor.clear(e,f))
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    if(friend){
      friend.hp=Math.min(friend.maxHp,friend.hp+14);friend.flash=.12;
      g.emit('prop',{...locationOf(friend),name:'Reparatur',kind:'heal'});return;
    }
  }
  fire(g,e,e.pattern,e.yaw,e.power,e.pattern==='scan'?16:e.type===4?7:10.5,
    e.spread,e.shots+(e.boss&&e.phase>1?1:0));
}
function locationOf(e){return {x:e.x,y:e.y,z:e.z};}
function thrown(g,e,dt) {
  const wall=g.floor.integrate(e,dt,true);
  const speed=Math.hypot(e.vx,e.vz);
  if(contactDevice(g,e,dt,true))return;
  for(const other of g.enemies) {
    if(other===e||other===g.held||other.hp<=0||!g.floor.clear(e,other)||e.collided.has(other)||dist(e,other)>1.32||Math.abs(e.y-other.y)>2.2)continue;
    e.collided.add(other);
    g.strike(other,'throw',28,angle(e,other),12,.67,.066,500);
  }
  const item=!e.trapTarget&&g.props.find(o=>o.active&&!o.trap&&o.kind==='prop'&&!o.cooldown&&Math.abs(e.y-o.y)<2&&dist(e,o)<1.38&&g.floor.clear(e,o));
  if(item)activate(g,item,Math.atan2(e.vx,e.vz));
  if(e.state!=='thrown')return;
  if(wall||speed<3||e.t>=e.duration)g.strike(e,'throw',wall?38:26,Math.atan2(e.vx,e.vz),speed*.29,.81,.07,wall?500:0);
}
export function opponent(g,e,dt) {
  const p=g.player,s=enemies[e.type];
  if(e.hp<=0){g.floor.integrate(e,dt,true);return;}
  if(holdInMachine(e,dt))return;
  if(e===g.held) {
    e.x=p.x+Math.sin(p.yaw)*.92;e.z=p.z+Math.cos(p.yaw)*.92;e.y=p.y+.6;e.yaw=p.yaw+Math.PI;
    g.floor.resolve(e);return;
  }
  if(e.state==='thrown'){thrown(g,e,dt);return;}
  g.floor.integrate(e,dt);
  if(contactDevice(g,e,dt,false))return;
  const d=dist(e,p);
  if(e.type===11&&e.state!=='fall'){
    e.y=g.floor.height(e)+.84+.18*Math.sin(g.time*3+e.id);e.vy=0;
  }
  if(e.type===14)e.hiddenCoat=e.state==='run'&&d>3&&e.flash<=0?.78:0;
  if(e.boss) {
    const phase=nextPhase(g,e);
    if(e.phase!==phase){
      e.phase=phase;g.emit('phase',{phase});e.cooldown=.45;state(e,'idle');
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
  if(e.state==='windup'){
    if(e.boss&&e.t<e.duration*.44)e.yaw=angle(e,p);
    if(e.t>=e.duration)act(g,e);
    return;
  }
  if(e.state==='attack'){
    if(!e.fired&&e.t>=e.active&&['shot','heal'].includes(e.tech)){e.fired=true;launch(g,e);}
    if(!e.fired && e.t>=e.active && e.t<=e.end && d<=(e.rush?1.98:e.tech==='pull'?3:e.reach)
      && (e.ring||cone(e,p)>.12)&&Math.abs(p.y-e.y)<(e.ring?.8:1.7)&&g.floor.clear(e,p)){
      e.fired=true;damagePlayer(g,e,e.power,angle(e,p));
    }
    if(e.t>=e.duration) {
      state(e,'idle');e.cooldown=e.type===8&&e.attacks%2===1?.16:(e.boss?1.11-.15*e.phase:1.06+g.random()*.48)*[1.08,1,.88,.78][g.difficulty];
      e.exposed=e.boss?e.cooldown:0;
    }
    return;
  }
  if(e.boss&&e.exposed>.18)return;
  if(e.state!=='idle'&&e.state!=='run') {
    if(e.t<e.duration)return;
    if(e.state==='fall'){state(e,'rise',.24);return;}
    state(e,'idle');
  }
  e.pathTime-=dt;
  const target=g.floor.steer(e,p);
  const reach=e.boss?bossPattern(g,e).reach:s.reach;
  const slots=g.enemies.filter(o=>o.state==='windup'||o.state==='attack').length;
  if(target===p&&e.cooldown<=0&&d<=reach&&g.attackDelay<=0&&slots<(g.difficulty>=2?2:1)){
    prepare(g,e,s);return;
  }
  const angleTo=angle(e,target),circle=target===p&&d<(e.cooldown>0||slots?2.5:reach*.85);
  e.yaw=angleTo;
  const sidestep=e.type===1||e.type===7||e.type===12;
  const retreat=[4,11,13].includes(e.type)&&target===p&&d<3.8&&e.cooldown>.38;
  const turn=circle?e.slot*(1.55+.055*g.difficulty):sidestep&&target===p&&d>3?.4*e.slot*Math.sin(g.time*4):0;
  const heading=angleTo+(retreat?Math.PI:turn);
  const speed=(e.boss?2.25+e.phase*.32:s.speed)*(circle?.32:1)*(e.slow>0?.38:1)*[.91,1,1.08,1.16][g.difficulty];
  if(e.state!=='run')state(e,'run');
  e.speed=speed;e.side=circle?e.slot:0;e.forward=circle?0:1;
  e.x+=Math.sin(heading)*speed*dt;e.z+=Math.cos(heading)*speed*dt;
}
