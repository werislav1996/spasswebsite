import {angle,cone,dist,enemies} from './rules.js';
import {offset} from './foeMoves.js';

const ranged=new Set([4,11,13,15]);
const styles=['front','flank','range'];
const report=()=>({announced:0,executed:0,hits:0,interrupted:0,healed:0});
const regular=e=>!e.boss&&!e.mini&&!e.partner&&!e.drill;
const canAdapt=g=>g.mode!=='sandbox'||!g.training?.lesson&&(!g.config.foeMode||g.config.foeMode==='auto');

export function prepareSquad(g){
  g.squad={turn:0,last:null,exit:null,through:0,blockedUntil:0};
  g.foeStats=enemies.map(()=>({base:report(),alternate:report(),breaker:report(),retreats:0,ambushes:0}));
}

export function account(g,e,c){
  if(!g.squad)prepareSquad(g);
  const f=g.foeStats[e.type],kind=c.breaker?'breaker':c.plan?'alternate':'base';
  e.tally=f[kind];e.tally.announced++;
  if(c.ambush)f.ambushes++;
  if(e.mini)return;
  const q=g.squad;
  q.last=e.id;q.turn=(styles.indexOf(e.role)+1)%styles.length;
  q.exit=c.exit||null;q.through=g.time+c.tell+(c.beats.at(-1)||0)+.15;
  if(c.breaker)q.blockedUntil=g.time+2.05;
}

export function assignRoles(g){
  if(!g.squad)prepareSquad(g);
  const p=g.player,q=g.squad;
  if(p.state!=='block')q.blockedUntil=0;
  const available=g.enemies.filter(e=>regular(e)&&e.hp>0&&e!==g.held&&!e.caught);
  // Die Rolle bleibt während eines Angriffs erhalten. Andernfalls würde
  // der letzte Angreifer selbst zum vorgesehenen Flankenschutz werden.
  const melee=available.filter(e=>!ranged.has(e.type));
  const front=melee.find(e=>e.id===q.front&&dist(e,p)<5.5)||
    melee.sort((a,b)=>dist(a,p)-dist(b,p)||a.id-b.id)[0];
  q.front=front?.id;
  q.count=available.length;
  for(const e of available){
    e.role=ranged.has(e.type)?'range':e===front?'front':'flank';
    if((e.retreat||e.quickUntil>g.time)&&(g.time>=e.retreat?.until||['charge','heavy','charged','grab','dodge','block','special','route','jump','counter'].includes(p.state))){
      e.retreat=null;e.quickAt=undefined;e.quickUntil=0;
    }
    if(e.quickUntil&&g.time>e.quickUntil)e.quickUntil=0;
  }
}

export function priority(g,e){
  const q=g.squad;
  if(!q||q.count<2||!regular(e))return 0;
  // Auch eine Wache ausserhalb der Reihe erhält nach genügend Wartezeit
  // den Zuschlag. Eine unpassende Rolle darf kein Zeitfenster blockieren.
  return (styles[q.turn]===e.role?.68:0)-(q.last===e.id?.78:0);
}

const free=(g,e,q)=>{
  q.y=g.floor.height(q);
  return Math.abs(q.y-g.floor.height(e))<.7&&g.floor.free(q,e.radius+.1)&&g.floor.clear(e,q,e.radius*.88)&&
    !g.enemies.some(a=>a!==e&&a.hp>0&&Math.abs(a.y-q.y)<1.7&&dist(a,q)<e.radius+a.radius+.12);
};

export function noticeStrike(g,e,kind){
  if(!regular(e)||!canAdapt(g))return;
  const quick=['light','link','finish'].includes(kind);
  if(!quick){
    if(!kind.startsWith('prop:')){e.retreat=null;e.quickAt=undefined;e.quickUntil=0;}
    return;
  }
  // Zwei tatsächliche Kontakte mit derselben Wache. Ein Schlag in einer
  // Gruppe zählt je Wache einmal, die Angriffstaste selbst wird nie gelesen.
  const repeated=(e.quickAt??-10)+.95>=g.time;
  if(!repeated||e.type===5&&e.cooldown<.4&&e.attacks>0||e.retreat||e.lastRetreat>g.time||e.hp<=0)return;
  const yaw=angle(g.player,e);
  for(const turn of [.42*e.slot,-.42*e.slot,0,1.12,-1.12]){
    const q=offset(e,yaw+turn,1.54);
    if(!free(g,e,q))continue;
    e.retreat={q,until:g.time+1.26,started:false};
    e.lastRetreat=g.time+2.25;
    break;
  }
}

export function stepAside(g,e){
  const r=e.retreat;
  if(!r||r.until<=g.time||!regular(e))return null;
  if(dist(e,r.q)<.19||!free(g,e,r.q)){
    e.retreat=null;return null;
  }
  if(!r.started){
    r.started=true;
    if(g.foeStats)g.foeStats[e.type].retreats++;
    g.emit('reposition',{type:e.type,x:e.x,y:e.y,z:e.z});
  }
  return r.q;
}

export function flankCover(g,e){
  const q=g.squad;
  if(!q||q.count<2||q.through<=g.time||!regular(e)||e.id===q.last||e.role!=='flank')return null;
  const p=g.player;
  if(dist(p,e)>4.6||!g.floor.clear(p,e))return null;
  const a=g.enemies.find(a=>a.id===q.last&&a.hp>0);
  if(!a||!['windup','attack'].includes(a.state))return null;
  const yaw=angle(p,a);
  for(const side of [e.slot,-e.slot]){
    const goal=offset(p,yaw+side*1.22,2.96);
    if(q.exit&&dist(goal,q.exit)<1.58||!free(g,e,goal))continue;
    if(dist(e,goal)<.34||dist(e,goal)>4.24)continue;
    return goal;
  }
  return null;
}

export function guardBreak(g,e){
  const p=g.player;
  if(!regular(e)||!canAdapt(g)||e.type===6||ranged.has(e.type)||p.state!=='block'||
    (g.observed?.guard||0)<1.05||g.squad?.blockedUntil>g.time||dist(p,e)>2.53||
    Math.abs(p.y-e.y)>1.33||cone(p,e)<.12||!g.floor.clear(e,p,.12))return null;
  // Enger, beim Ausholen festgelegter Kegel. Seitliches Gehen reicht.
  const zone={kind:'arc',x:e.x,z:e.z,y:e.y,yaw:angle(e,p),r:2.58,half:.64};
  return {tech:'breaker',breaker:true,zones:[zone],beats:[.16],tell:[1.1,.94,.86,.78][g.difficulty]};
}

export function announce(g,e,c){
  if(!c||!regular(e)||c.tech==='heal'||c.plan?.allyId)return c;
  if(cone(g.player,e)<-.22){
    c.ambush=true;
    c.tell=Math.max(c.tell,g.difficulty<2?.8:.66);
  }
  return c;
}
