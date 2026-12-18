import {dist,angle,cone,enemies} from './rules.js';
import {advanceShells,variants,offset,inside,line,friendFor,buildVariant} from './foeMoves.js';
export {variants} from './foeMoves.js';

import {prepareSquad,assignRoles,priority,noticeStrike,stepAside,flankCover,guardBreak,announce,account} from './squad.js';

const P=Math.PI;
const ready=e=>e.hp>0&&!e.caught&&!e.partner&&(!e.drill||e.drill==='counter')&&(e.state==='idle'||e.state==='run');
export const delay=d=>[1.03,.72,.54,.36][d];
export const lead=(g,tell)=>tell*[1.2,1,.93,.84][g.difficulty];
export const ordinary=s=>({can:'shot',laser:'shot',cannon:'shot',repair:'heal',slam:'ring',
  pound:'ring',leap:'leap',jump:'leap',skate:'charge',duel:'charge'})[s.style]||'close';

// Ausschliesslich Beobachtbares merken. Die KI liest weder Tasten noch die
// Eingabewarteschlange und tauscht angekündigte Angriffe nicht nachträglich.
export function defend(g,e,kind,heavy,w,blocked){
  if(e.boss)return blocked;
  if(e.mini)return false;
  noticeStrike(g,e,kind);
  const light=kind==='light'||kind==='link';
  if(light){
    if(e.quickAt+.95>=g.time||kind==='link')e.quickUntil=g.time+2.8;
    e.quickAt=g.time;
    if(e.type===3&&blocked)e.shieldUntil=g.time+3.15;
  }
  if(e.variant==='edge'&&e.plan&&(e.state==='windup'||e.state==='attack')){
    const side=e.plan.side;
    return !heavy&&w?.effect!=='pierce'&&Math.cos(angle(e,g.player)-e.plan.yaw-side*.66)>.48;
  }
  if(e.variant==='riposte'&&e.state==='windup'&&e.plan&&light&&w?.effect!=='pierce'&&cone(e,g.player)>.18){
    e.plan.parried=true;return true;
  }
  // Ein schwerer Durchbruch trennt den Schutz bis zum Ende der Erholung.
  if(e.variant==='clamp'&&e.state==='attack'&&e.t>e.end&&cone(e,g.player)<.12)return false;
  return blocked;
}

function observe(g,dt){
  const p=g.player,o=g.observed??={x:p.x,z:p.z,dx:0,dz:0,still:0,guard:0};
  const inv=1/Math.max(.001,dt),dx=(p.x-o.x)*inv,dz=(p.z-o.z)*inv;
  o.dx+=(dx-o.dx)*.31;o.dz+=(dz-o.dz)*.31;
  o.x=p.x;o.z=p.z;
  o.still=Math.hypot(dx,dz)<.34?o.still+dt:0;
  o.guard=p.state==='block'?o.guard+dt:0;
}
function alternate(g,e){
  if(!g.training?.lesson&&g.mode==='sandbox'&&g.config.foeMode==='alternate')return true;
  return false;
}
function partner(g){
  if(g.mode!=='sandbox'||g.config.foeMode!=='alternate'||g.training?.lesson)return;
  const healer=g.enemies.find(e=>e.type===13&&e.hp>0);
  if(!healer)return;
  const old=g.enemies.find(e=>e!==healer&&e.hp>0);
  if(old){
    if(old.hp>=old.maxHp&&(old.partner&&healer.cooldown>0||old.type===13&&!healer.attacks))old.hp=Math.max(1,old.maxHp-22);
    return;
  }
  for(let n=0;n<12;n++){
    const spot=offset(healer,n*P/6,3.3);
    spot.y=g.floor.height(spot);
    if(dist(spot,g.player)<2.45||!g.floor.free(spot,.53)||!g.floor.clear(healer,spot,.32))continue;
    const aide=g.spawn(0,[spot.x,spot.z]);
    aide.y=spot.y;aide.hp=aide.maxHp-28;aide.partner=true;return;
  }
}

export function reposition(g,e){
  const d=dist(e,g.player);
  const backing=stepAside(g,e);
  if(backing)return backing;
  if(e.flankUntil>g.time&&dist(e,e.flankPoint)>.5)return e.flankPoint;
  if(alternate(g,e)&&d<variants[e.type].min+.12){
    const yaw=angle(g.player,e);
    for(const rot of [0,.62,-.62,1.16,-1.16]){
      const to=offset(g.player,yaw+rot,variants[e.type].min+.88);
      if(g.floor.free(to,e.radius)&&g.floor.clear(e,to,.34))return to;
    }
  }
  return flankCover(g,e);
}
function changeFlank(g,e){
  const p=g.player,dir=angle(p,e);
  for(const s of [-e.slot,e.slot]){
    const q=offset(p,dir+s*.91,Math.min(3.6,Math.max(2.34,dist(e,p))));
    q.y=g.floor.height(q);
    if(!g.floor.free(q,e.radius+.12)||!g.floor.clear(e,q,e.radius*.83))continue;
    if(g.enemies.some(o=>o!==e&&o.hp>0&&dist(o,q)<o.radius+e.radius))continue;
    e.flankPoint=q;e.flankUntil=g.time+.72;e.slot=s;return;
  }
}
export function release(g,e){
  if(e.boss||e.state==='windup'&&e.hp>0||e.state==='attack'&&e.hp>0)return;
  if(e.arming){
    if(e.tally)e.tally.interrupted++;
    e.arming=false;e.interruptions=(e.interruptions||0)+1;
    if(e.interruptions>=2){changeFlank(g,e);e.interruptions=0;}
  }
  e.booking=null;e.variant=null;e.plan=null;e.ambush=e.breaker=false;
}

// Erreichbare Grundaktion und passende Variante unabhängig ermitteln.
// Wenn beides möglich ist, gewinnt die länger nicht gezeigte Aktion.
function normal(g,e){
  const p=g.player,s=enemies[e.type],tech=ordinary(s),d=dist(e,p);
  const ally=tech==='heal'?friendFor(g,e):null;
  const shot=tech==='shot'||tech==='heal'&&!ally,rush=['charge','leap'].includes(tech);
  if(!ally&&(d>s.reach+1e-6||!g.floor.clear(e,p,rush?.34:.06)))return null;
  if(!ally&&!shot&&Math.abs(e.y-p.y)>(tech==='ring'?.78:1.64))return null;
  const zones=ally?[]:shot||rush?[line(e,p,rush?1.06:.75)]:
    [{kind:tech==='ring'?'circle':'arc',x:e.x,z:e.z,y:e.y,r:s.reach,yaw:angle(e,p),half:1.42}];
  const eta=shot?.09+d/(e.type===4?7:10.5):rush?Math.max(.05,(d-1.8)*.11):.09;
  return {tech:tech==='heal'&&!ally?'shot':tech,allyId:ally?.id,zones,beats:ally?[]:[eta],tell:lead(g,s.tell)};
}
export function choose(g,e){
  if(e.drill==='counter')return normal(g,e);
  if(e.drill||e.assembleUntil>g.time)return null;
  const breaker=guardBreak(g,e);
  if(breaker)return breaker;
  const force=alternate(g,e),base=force?null:normal(g,e);
  if(!force&&((g.mode==='sandbox'&&g.config.foeMode==='base')||(!e.attacks&&base)))return base;
  const f=buildVariant(g,e,force);
  if(!f)return base;
  if(base&&((e.lastAlt||0)>(e.lastBase||0)||e.lastAlt===e.lastBase&&e.lastAlt&&g.random()<.5))return base;
  const s=variants[e.type];
  let beats=f.beats;
  if(e.type===2)beats=[.06+.73*Math.max(0,f.d-.35)/5.53];
  if(e.type===7)beats=[.47];
  if(e.type===11)beats=[.39];
  if(e.type===12)beats=[.32,.63];
  return {tech:'variant',plan:f,tell:lead(g,s.tell),beats:e.type===13?[]:beats,zones:f.zones};
}
export function record(g,e,c){
  account(g,e,c);
  e.arming=true;e.waiting=0;e.booking={zones:c.zones,beats:c.beats};
  if(c.plan)e.lastAlt=e.attacks;else e.lastBase=e.attacks;
  e.flankUntil=0;
}

function dangerTimes(g){
  const threats=[],p=g.player;
  const warn=(t,zones)=>{if(t>=-.11&&t<3.4)threats.push({t,zones});};
  for(const e of g.enemies){
    if(e.hp<=0||!e.booking||!['windup','attack'].includes(e.state))continue;
    const delay=e.state==='windup'?e.duration-e.t:-e.t;
    for(const t of e.booking.beats)warn(t+delay,e.booking.zones);
  }
  for(const shell of g.shells||[])warn(shell.life,[shell.zone]);
  const projected=(o,dx,dz,r,life,drag=0)=>{
    const speed=Math.hypot(dx,dz);
    if(speed<.1||Math.abs(p.y-o.y)>2.45)return;
    const along=((p.x-o.x)*dx+(p.z-o.z)*dz)/speed;
    if(along<0||drag*along>=speed)return;
    const dt=drag?-Math.log(1-drag*along/speed)/drag:along/speed;
    if(dt>life||dt>3)return;
    const q={x:o.x+dx/speed*along,z:o.z+dz/speed*along,y:o.y};
    if(dist(q,p)>r+1.4||!g.floor.clear(o,q))return;
    warn(dt,[line(o,offset(q,Math.atan2(dx,dz),1.4),r)]);
  };
  for(const o of g.shots)if(!o.friendly)projected(o,Math.sin(o.yaw)*o.speed,Math.cos(o.yaw)*o.speed,.72,o.life);
  for(const o of g.props)if(o.hostile&&o.flight>0)projected(o,o.vx,o.vz,(o.radius||.45)+.39,o.flight);
  const field=g.boss?.hazard;
  if(field&&!field.fired)warn(field.left,[]);
  return threats;
}
function opening(g,c,threats){
  if(!c.beats.length)return true;
  const gap=g.difficulty<2?.35:.22;
  if(threats.some(a=>c.beats.some(t=>Math.abs(a.t-t-c.tell)<gap)))return false;
  if(!threats.length&&c.zones.length===1&&c.zones[0].kind==='arc'&&!c.breaker)return true;
  const p=g.player,max=Math.min(4.85,g.c.speed*(c.tell+c.beats[0]-.12));
  for(let j=0;j<16;j++){
    for(const d of [Math.min(max,1.54),Math.min(max,2.62),max]){
      const q=offset(p,p.yaw+j*P/8,d);
      q.y=g.floor.height(q);
      if(c.zones.some(z=>inside(z,q,.13))||threats.some(w=>w.zones.some(z=>inside(z,q,.1))))continue;
      if(!g.floor.free(q,p.radius)||!g.floor.clear(p,q,p.radius*.88))continue;
      if(g.enemies.some(o=>o.hp>0&&Math.abs(o.y-q.y)<1.6&&dist(o,q)<p.radius+o.radius))continue;
      if(threats.length){
        let clear=true;
        for(let k=1;k<6;k++){
          const v=offset(p,p.yaw+j*P/8,d*k/6);
          const h=g.floor.height(v);
          if(Math.abs(h-v.y)>.65||!g.floor.free(v,p.radius)||
            g.enemies.some(o=>o.hp>0&&Math.abs(o.y-h)<1.6&&dist(o,v)<p.radius+o.radius-.04)){
            clear=false;break;
          }
        }
        if(!clear)continue;
      }
      c.exit=q;return true;
    }
  }
  // Der sichere Bereich der Druckwelle liegt hinter ihrer wandernden Kante.
  return !threats.length&&c.plan?.zones[0]?.kind==='ring'&&g.floor.free(p,p.radius);
}

// Ein Gruppenentscheid pro Simulationsschritt. Die Reservierung lebt am
// Gegner, so dass ein Griff oder Treffer das zugehörige Zeitfenster freigibt.
export function planGroup(g,dt){
  if(g.tacticFloor!==g.floor){
    g.tacticFloor=g.floor;g.observed=null;g.shells=[];prepareSquad(g);
  }
  g.foeFrame=g.time;g.nextFoe=null;
  if(g.boss){g.shells.length=0;return;}
  observe(g,dt);partner(g);advanceShells(g,dt);assignRoles(g);
  const p=g.player;
  let busy=0;
  for(const e of g.enemies){
    release(g,e);
    if(e.hp<=0||e===g.held)continue;
    if(e.state==='windup'||e.state==='attack'){busy++;continue;}
    e.nearTime=dist(e,p)<2.5?(e.nearTime||0)+dt:0;
    if(ready(e)&&e.cooldown<=dt)e.waiting=(e.waiting||0)+dt;
  }
  if(g.attackDelay>0||busy>=(g.difficulty>=2?2:1))return;
  let threats,score=-Infinity;
  for(const e of g.enemies){
    if(!ready(e)||e.cooldown>dt||e===g.held||e.retreat?.until>g.time||
      e.flankUntil>g.time&&dist(e,e.flankPoint)>.5)continue;
    const c=announce(g,e,choose(g,e));
    if(!c)continue;
    threats??=dangerTimes(g);
    if(!opening(g,c,threats))continue;
    const s=priority(g,e)+(e.waiting||0)+.26*cone(p,e)+.21*Math.min(1,dist(e,p)/Math.max(1,enemies[e.type].reach));
    if(s>score||s===score&&g.random()<.5){score=s;g.nextFoe={e,c};}
  }
}
