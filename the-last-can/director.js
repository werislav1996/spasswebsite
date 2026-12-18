import {angle,clamp,dist,fx,near,sound} from './common.js';
import {strike} from './combat.js';
import {clearLine,obstacle,steer,terrainBlocked,followsTerrain,routeDistance,footprint} from './maps.js';
import {difficulty} from './threats.js';
import {spawnDue,freePoint,available,summon} from './waves.js';
import {breakCover,environment,hazards,warn} from './hazards.js';
import {phaseBoss,bossAttack,releaseVolley} from './bosses.js';
export {enemies,bosses,waves} from './threats.js';
export {startWave,spawn} from './waves.js';

function statuses(s,e,dt) {
  e.age+=dt;
  e.cd-=dt;
  e.support-=dt;
  e.buff=Math.max(0,e.buff-dt);
  e.dot-=dt;
  if(e.dot<=0){
    e.dot+=.5;
    if(e.burn>0)strike(s,e,e.burnDmg||6,e.burnSource||'w6',e);
    if(e.poison>0)strike(s,e,e.poisonDmg||4,e.poisonSource||'w14',e);
  }
  if(e.flash>0)e.flash=Math.max(0,e.flash-dt);
  if(e.burn>0)e.burn=Math.max(0,e.burn-dt);
  if(e.poison>0)e.poison=Math.max(0,e.poison-dt);
  if(e.slow>0)e.slow=Math.max(0,e.slow-dt);
  if(e.stun>0)e.stun=Math.max(0,e.stun-dt);
  if(e.freeze>0)e.freeze=Math.max(0,e.freeze-dt);
  if(e.marked>0)e.marked=Math.max(0,e.marked-dt);
  if(e.stun>0||e.freeze>0){
    if(!e.underground){e.volley=null;e.windup=0}
    return false;
  }
  if(e.windup>0){
    e.windup=Math.max(0,e.windup-dt);
    if(e.windup>0)return false;
    if(e.relocate){
      const pos=freePoint(s,e.relocate.x,e.relocate.y,e.r,65);
      e.x=pos.x;e.y=pos.y;e.underground=false;e.relocate=null;
      fx(s,'blast',e.x,e.y,{r:63,color:'#efb876'});
    }
    if(e.cover!=null){
      const p=s.props[e.cover];
      if(p&&dist(e,p)<p.r+e.r+18)breakCover(s,p,Math.max(32,e.damage*4));
      e.cover=null;
    }
    releaseVolley(s,e);
  }
  return e.hp>0;
}
function support(s,e) {
  const type=e.type;
  if(e.support>0||e.boss!==null)return;
  if(type===18){
    if((e.brood||0)<2){
      summon(s,e,2,3);e.brood=(e.brood||0)+1; e.support=5;
      fx(s,'ring',e.x,e.y,{r:88,color:'#bfea78'});
    }
    return;
  }
  if(type!==10&&type!==11&&type!==21)return;
  e.support=type===10?2.1:2.85;
  const friends=near(s,e.x,e.y,164);
  let patient=null;
  for(const a of friends){
    if(a===e||a.underground||a.part||a.hp<=0)continue;
    if(type===10&&a.hp<a.max&&(!patient||a.max-a.hp>patient.max-patient.hp))patient=a;
    if(type===11)a.buff=2.2;
    if(type===21)a.shield=Math.max(a.shield,Math.min(e.max*.24,a.max*.31));
  }
  if(type===10&&patient){
    patient.hp=Math.min(patient.max,patient.hp+Math.min(e.max*.7,patient.max*.19));
    fx(s,'beam',e.x,e.y,{x2:patient.x,y2:patient.y,color:'#8affe2',life:.4});
  }
  if(type!==10)fx(s,'ring',e.x,e.y,{r:164,color:type===11?'#ffad5c':'#72dfff',life:.63});
}
function target(s,e,dh,dc) {
  if(e.boss!==null)return dh<331&&e.cycle%3!==2?s.hero:s.core;
  if(e.type===15||e.type===23||e.type===1&&dh<276||e.type===16&&dh<404||dh<51)return s.hero;
  if(e.type===7||e.underground)return s.core;
  const siege=e.type===8||e.type===17||e.type===22;
  let t=s.core,best=Math.min(dc-s.core.r,siege?440:e.range+8);
  for(const b of s.buildings){
    if(b.hp<=0||Math.abs(b.x-e.x)>best+50||Math.abs(b.y-e.y)>best+50)continue;
    if(e.type===22&&!b.powered)continue;
    let d=dist(e,b)-b.r;
    if(e.type===22&&b.need>0)d-=86;
    if(d<best){best=d;t=b}
  }
  if(t===s.core&&dh<Math.min(dc,162)&&e.type!==8&&e.type!==17&&e.type!==22)t=s.hero;
  return t;
}
function attack(s,e,t){
  const a=angle(e,t),damage=e.damage,type=e.type;
  const reaction=difficulty[s.diff].reaction;
  e.angle=a;e.cycle++;e.hidden=false;e.revealedUntil=e.age+2.2;
  e.cd=1.54;e.windup=.44*reaction;
  const zone=(kind,at,r,time,mul=1,extra={})=>warn(s,e,kind,at,r,time,damage*mul,{channel:true,...extra});
  function beam(kind,r,time,length){
    zone(kind,e,r,time,1,{x2:e.x+Math.cos(a)*length,y2:e.y+Math.sin(a)*length});
    e.windup=time*reaction;e.cd=time*reaction+1.32;
  }
  switch(type){
    case 5:case 7:case 13:{
      const kind=type===13?'Frost':'Schrott';
      e.volley={kind,count:1,spread:0,velocity:type===7?240:264,damage,dir:a};
      zone('Spur',e,4,.44,0,{x2:t.x,y2:t.y});
      e.cd=2;break;
    }
    case 6:
      zone('Sprengladung',e,87,.86);e.windup=.86*reaction;break;
    case 8:
      zone('Belagerung',t,66,1.4,1,{channel:false});e.cd=3.24;break;
    case 12:
      zone('Gift',t,66,.84,.75,{persist:2.35});e.cd=2.75;break;
    case 14:
      zone('Blitz',t,89,.7);e.cd=2.35;break;
    case 16:
      beam('Präzisionsschuss',9,1.06,480);break;
    case 17:case 23:
      beam('Ramme',e.r+4,type===17?.95:.64,Math.min(237,dist(e,t)+30));
      if(type===23&&e.cycle%2===1)e.cd=e.windup+.39;
      break;
    case 20:
      zone('Panzergranate',t,45,.89,.78);
      zone('Panzergranate',{x:t.x+42,y:t.y-26},47,1.42,.78);
      e.cd=2.85;break;
    case 22:
      zone('Strom',t,61,.88,1,{disable:2.45});e.cd=3.95;break;
    default:{
      const reach=e.r+e.range+9;
      const delay=type===3?.72:type===15?.65:.45;
      zone('Hieb',{x:e.x+Math.cos(a)*reach,y:e.y+Math.sin(a)*reach},23,delay);
      e.windup=delay*reaction;e.cd=type===2?1.23:1.58;
    }
  }
  sound(s,'enemy',e,type);
}
function specialMove(s,e,dc) {
  if(e.type===9&&e.underground&&(dc<199||e.age>7)){
    const pos=freePoint(s,e.x,e.y,e.r,90);
    e.windup=1.08*difficulty[s.diff].reaction;e.relocate=pos;
    warn(s,e,'Bohrkopf',pos,54,1.16,e.damage*.72);return true;
  }
  if(e.type===19&&e.age>1.85&&!e.jumped){
    const a=angle(s.core,e)+2.72;
    const pos=freePoint(s,Math.cos(a)*274,Math.sin(a)*274,e.r,135);
    e.jumped=true;e.windup=.93*difficulty[s.diff].reaction;e.relocate=pos;
    warn(s,e,'Portal',pos,48,.93,0);return true;
  }
  return false;
}
function walk(s,e,t,dt,cleanup){
  const chief=e.boss!==null;
  const flying=e.flying||e.underground;
  let a=angle(e,t);
  if(!flying&&(e.detour>0||t===s.core&&followsTerrain(s,e))){
    e.detour=Math.max(0,e.detour-dt);
    a=steer(s,e);
  }
  if(!chief&&e.type===2&&dist(e,t)>77)a+=Math.sin(e.age*8+e.id)*.59;
  const sprint=e.type===1&&e.age%3.3<.83?1.65:1;
  const phase=chief?1+(e.phase-1)*.17:1;
  const pace=e.speed*(e.slow>0?.48:1)*(e.buff>0?1.38:1)*(cleanup&&!chief?1.5:1)*sprint*phase*dt;
  let dx=Math.cos(a)*pace,dy=Math.sin(a)*pace;
  if(!flying&&s.map===3){
    if(Math.abs(e.y+174)<34&&e.x<611)dx+=dt*32;
    if(Math.abs(e.y-162)<34&&e.x>-619)dx-=dt*32;
  }
  const r=e.r;
  let x=e.x+dx,y=e.y+dy;
  if(!flying){
    // Breakable barricades intercept even hunters who otherwise pursue the hero.
    for(const b of s.buildings){
      if(b.hp<=0||(b.x-x)**2+(b.y-y)**2>(b.r+r)**2)continue;
      if(e.cd<=0)chief?bossAttack(s,e,b):attack(s,e,b);
      return;
    }
    const p=obstacle(s,x,y,footprint(e));
    if(p||terrainBlocked(s.map,x,y,r)){
      if(p?.max) {
        if(e.cd<=0){
          e.cover=s.props.indexOf(p);e.cd=1.18;e.windup=.42;
          warn(s,e,'Spur',p,p.r,.42,0);
        }
        return;
      }
      e.detour=1.12;
      a=steer(s,e);
      const side=e.id%2?1:-1;
      for(const offset of [0,.72*side,-.72*side,1.38*side,-1.38*side,2.14*side,-2.14*side]){
        x=e.x+Math.cos(a+offset)*pace;y=e.y+Math.sin(a+offset)*pace;
        if(!terrainBlocked(s.map,x,y,r)&&!obstacle(s,x,y,footprint(e)))break;
        x=e.x;y=e.y;
      }
    }
  }
  if(!e.underground&&Math.hypot(x,y)<s.core.r+e.r){
    if(e.cd<=0)chief?bossAttack(s,e,s.core):attack(s,e,s.core);
    return;
  }
  e.angle=a;
  e.x=clamp(x,-980,980);e.y=clamp(y,-980,980);
}
function unstick(s,e,dt){
  if((e.check-=dt)>0)return;
  e.check=1.65;
  // Compare with the closest approach so that a pendulum between two trees
  // cannot reset the counter by shuttling back and forth every check.
  const radiusNow=routeDistance(s,e);
  if(e.cycle===(e.lastCycle||0)&&radiusNow>(e.bestRadius??1e9)-12&&!e.underground&&!e.part)e.stuck++;
  else {
    e.stuck=0;
    e.bestRadius=radiusNow;
  }
  e.lastCycle=e.cycle;
  if(e.stuck===1)e.detour=2.4;
  if(e.stuck>=3){
    // Recover behind the obstructing bend with a visible, harmless warning.
    const radius=Math.max(182,Math.hypot(e.x,e.y)-205);
    const a=angle(s.core,e)+.26;
    let p=freePoint(s,Math.cos(a)*radius,Math.sin(a)*radius,e.r,144);
    // Am anderen Ufer kann ein kürzerer Luftweg den Laufweg stark verlängern.
    // Im Schlussangriff die Umgebung nach einem tatsächlich kürzeren Weg absuchen.
    if(s.director.push&&!e.flying&&followsTerrain(s,e)&&routeDistance(s,{...e,...p})>=e.bestRadius-12){
      search:for(let r=radius;r>=182;r-=64){
        for(let j=0;j<24;j++){
          const theta=a+Math.ceil(j/2)*(j%2?1:-1)*Math.PI/12;
          const x=Math.cos(theta)*r,y=Math.sin(theta)*r;
          if(!available(s,x,y,e.r,144))continue;
          if(routeDistance(s,{...e,x,y})<=e.bestRadius-60){
            p={x,y};break search;
          }
        }
      }
    }
    e.relocate=p;e.windup=1.08*difficulty[s.diff].reaction;e.stuck=0;
    warn(s,e,'Portal',p,51,1.08,0);
  }
}
function think(s,e,dt,byId,cleanup){
  if(e.hp<=0||!statuses(s,e,dt))return;
  if(e.part){
    const parent=byId.get(e.parent);
    if(!parent||parent.hp<=0){e.hp=0;return}
    const a=parent.angle+e.offset;
    e.x=parent.x+Math.cos(a)*61;e.y=parent.y+Math.sin(a)*61;e.angle=parent.angle;
    return;
  }
  const dh=dist(e,s.hero),dc=dist(e,s.core),chief=e.boss!==null;
  if(!chief&&specialMove(s,e,dc))return;
  // An isolated sniper must not exchange fire forever with a self-healing
  // outpost. Finish the assault at the core and break intervening walls.
  const push=cleanup&&s.director.time>s.director.duration+6;
  const t=push&&dc>160?s.core:target(s,e,dh,dc),d=dist(e,t);
  const reach=push?Math.min(e.range,90):e.range;
  const fog=s.map===4&&dh>327&&dc>295;
  const cloaked=e.type===15&&dh>128&&dc>154;
  e.hidden=!cleanup&&!chief&&!(e.revealedUntil>e.age)&&(fog||cloaked)&&d>e.range+t.r+e.r+56&&!e.marked&&!e.flash&&
    !(s.radar>0&&s.buildings.some(b=>b.type===17&&b.powered&&dist(e,b)<b.range));
  if(chief)phaseBoss(s,e);
  support(s,e);
  if(!e.underground && d<=reach+t.r+e.r &&
     (chief||e.flying||e.type===8||e.range<30||clearLine(s,e,t))){
    e.angle=angle(e,t);
    if(e.cd<=0)chief?bossAttack(s,e,t):attack(s,e,t);
    return;
  }
  unstick(s,e,dt);
  if(!e.windup)walk(s,e,t,dt,cleanup);
}
const caches=new WeakMap();
export function director(s,dt) {
  const d=s.director;
  d.time+=dt;
  environment(s,dt);
  spawnDue(s);
  let byId=caches.get(s);
  if(!byId){byId=new Map();caches.set(s,byId)}
  byId.clear();
  for(const e of s.enemies)byId.set(e.id,e);
  const cleanup=!d.remaining&&d.time>d.duration+2;
  if(cleanup&&d.time>d.duration+6&&!d.push){
    d.push=true;
    s.mapWarning='Letzter Vorstoss zum Kern';
    s.warningLeft=2;
  }
  const count=s.enemies.length;
  for(let i=0;i<count;i++)think(s,s.enemies[i],dt,byId,cleanup);
  hazards(s,dt,byId);
  return !d.remaining&&!s.enemies.some(e=>e.hp>0);
}
