import {angle,dist,cone,impulse,state,clamp} from './rules.js';
import {chainTechnique,techniqueStep as playTechnique} from './weaponAction.js';
export {startTechnique} from './weaponAction.js';
import {activate} from './props.js';
import {damagePlayer} from './opponents.js';

export const specialMoves=[
  // Erstkontakt, Abstand zwischen Impulsen, Anzahl, Dauer, Radius, Schaden, Schub
  [.29,.16,1,.88,6.85,68,17],
  [.1,.178,4,.94,3.9,22,11],
  [.145,.246,3,1.06,4.65,29,13],
  [.26,.37,2,1.15,7.35,35,19]
];
export const finishers=[
  {name:'Feierabendhammer',duration:.92,radius:3.65,damage:31,kick:12,lift:3.7},
  {name:'Doppelzündung',duration:.73,radius:3.12,damage:24,kick:19,lift:2.6},
  {name:'Luftpost',duration:.86,radius:3.25,damage:21,kick:4,lift:7.85},
  {name:'Feindliche Übernahme',duration:1.05,radius:4.75,damage:18,kick:-11,lift:1.85}
];

export function finishGrab(g) {
  const p=g.player, victim=g.held, profile=finishers[g.hero];
  if(!victim||victim.hp<=0||victim.boss)return;
  state(p,'finisher',profile.duration);
  p.active=p.duration*.5;p.end=p.duration*.66;p.inv=p.duration;
  p.move={name:'finisher',victim,profile,used:false};
  if(p.hero===2)p.vy=5.15;
  g.emit('swing',{kind:'finisher',weapon:-1,hero:p.hero});
}

export function finishContact(g,p) {
  const m=p.move,{victim:e,profile:f}=m;
  if(m.used||!e||e.hp<=0||g.held!==e)return;
  m.used=true;g.held=null;g.throwAim=g.throwLock=null;g.trapCycle=false;
  g.stats.finishers++;
  const yaw=p.yaw+(p.hero===1?Math.PI*.48:0);
  g.emit('finisher',{name:f.name,hero:p.hero,x:e.x,y:e.y,z:e.z,yaw,enemy:e.type});
  g.strike(e,'finisher',e.hp,yaw,p.hero===3?4:f.kick,.94,.12,950);
  e.vy=p.hero===0?-8:p.hero===3?8:f.lift;
  if(p.hero===3)p.energy=Math.min(100,p.energy+20);
  if(p.hero===2)p.vy=6.55;
  for(const foe of g.enemies) {
    if(foe.hp<=0||foe===e||dist(p,foe)>f.radius||!g.floor.clear(p,foe))continue;
    // Diana schickt die Nebenfiguren quer in Kulissen. Lara hebt sie für die Luftkette an.
    const dir=p.hero===1?yaw:angle(p,foe);
    g.strike(foe,'aftershock',f.damage,dir,f.kick,.67,.052);
    if(!foe.boss)foe.vy=f.lift;
    if(p.hero===2&&foe.hp>0)p.juggle=foe;
  }
}

export function prepareSpecial(g,p,branch='base') {
  let [start,gap,pulses,duration,reach,damage,kick]=specialMoves[p.hero];
  const total=damage*pulses;
  if(branch==='rush'){
    // Mehr Impulse, engere Führung zum Ziel, weniger Flächendeckung.
    pulses+=2;gap=.145;start=.135;duration=start+gap*(pulses-1)+.275;
    reach*=.81;damage=total*1.09/pulses;kick*=.64;
  }else if(branch==='power'){
    start=.365;gap=.278;pulses=p.hero===1||p.hero===2?2:1;
    duration=start+gap*(pulses-1)+.48;reach+=1.16;damage=total*1.2/pulses;kick+=7;
  }else if(branch==='sky'){
    start=.14;gap=.235;pulses=p.hero===2?4:3;duration=start+gap*(pulses-1)+.34;
    reach*=.91;damage=total*1.16/pulses;kick=14;p.vy=6.9;
  }
  Object.assign(p,{pulse:0,active:start,end:start+.10,duration,specialBranch:branch});
  Object.assign(p.move,{gap,pulses,reach,damage:damage*g.c.power*(1+g.mods.special*.2),
    kick:kick*(1+.25*g.mods.kick),w:null,fired:false});
  if(p.hero===2){g.slowTime=duration;if(branch!=='sky')p.vy=5.85;}
  p.inv=Math.max(0,duration-p.t);
}

export function specialPulse(g,p) {
  const m=p.move;
  if(p.t>p.end&&p.pulse+1<m.pulses) {
    p.pulse++;p.active+=m.gap;p.end=p.active+.1;m.hit.clear();m.fired=false;
  }
  if(p.t>=p.active-.078&&!m.fired) {
    const last=p.pulse+1===m.pulses;
    m.fired=true;m.stop=last?.118:.032;
    if(p.hero===1||p.hero===2||p.specialBranch==='rush') {
      const e=g.target;
      if(e&&e.hp>0){p.yaw=angle(p,e);impulse(p,p.yaw,Math.min(21,Math.max(0,dist(p,e)-1)*7.5));}
      if(p.hero===2&&p.pulse===1)p.vy=3.3;
    }
    if(p.specialBranch==='sky')p.vy=last?-14:Math.max(p.vy,2.25);
    if(p.pulse>0)g.emit('swing',{kind:'special',weapon:-1,hero:p.hero});
  }
}

// Eine Kontaktserie zählt pro Fenster höchstens einen Luftschritt, auch im Pulk.
// Mit dem Boden endet sie. Die letzte Fortsetzung führt automatisch nach unten.
export const airLimit=[3,4,5,3];
export function airContact(g,p,e,m) {
  if(m.name==='plunge'){
    if(!m.landed){g.stats.plunges++;m.landed=true;}
    if(!e.boss)e.vy=-13;
    p.vy=-15;
    return;
  }
  if(!m.landed){
    m.landed=true;
    if(m.name==='launch'){
      p.aerial=0;p.vy=7.95;
    }else{
      p.aerial++;
      if(p.aerial===2)g.stats.juggles++;
      p.vy=clamp(4.8-1.75*(p.y-g.floor.height(p)),1.6,4.3);
      g.emit('airchain',{hero:p.hero,count:p.aerial});
    }
    p.juggle=e.hp>0?e:null;
  }
  if(e.boss||!e.hp)return;
  e.vy=m.name==='launch'?8.35:clamp(p.vy+(p.y-e.y)*3,1.5,6);
  // Die Gegner bleiben kurz im kontrollierten Rückstoss statt hinter dem Spieler zu landen.
  if(e.state==='hurt'||e.state==='stun')e.duration=Math.max(e.duration,.36);
}

export function styleWeapon(g,p,m) {
  const w=m.w;
  if(!w)return;
  // Die Bewegungsbahn eines Abschlusses bleibt auch mit Haken und Magnet
  // dieselbe. Nur die Dauer einer passenden Trefferreaktion ändert sich.
  if(m.route){
    if(w.effect==='quake')m.stun+=.31;
    if(w.effect==='rhythm')m.stun+=.18;
    if(w.effect==='gold')m.stun=Math.max(m.stun,.76);
    return;
  }
  if(m.name==='finish'){
    chainTechnique(g,p,m);
    return;
  }
  if(['stab','punch','hook','foam','airgun'].includes(w.effect))m.arc=.55;
  if(['sweep','slap','shield'].includes(w.effect))m.arc=-.73;
  if(['quake','sonic','chord','gold'].includes(w.effect)&&p.state!=='light')m.arc=-1;
  if(w.effect==='cart')impulse(p,p.yaw,13);
  if(w.effect==='punch')m.kick+=8;
  if(w.effect==='quake')m.stun+=.31;
  if(w.effect==='rhythm')m.stun+=.18;
  if(w.effect==='shield')p.inv=Math.max(p.inv,p.active+.05);
  if(['magnet','hook'].includes(w.effect))m.kick=-14;
  if(w.effect==='gold')m.stun=.76;
}

export function fire(g,shooter,kind,yaw,damage,speed,spread=0,count=1,routeMove=null) {
  const friendly=shooter===g.player;
  for(let n=0;n<count;n++) {
    if(g.shots.length>=32)return;
    const a=yaw+(n-(count-1)/2)*spread;
    const y=shooter.y+(kind==='roll'?.28:shooter.boss?1.36:1);
    const pitch=friendly?0:(g.player.y+.98-y)/Math.max(.3,dist(shooter,g.player)/speed);
    g.shots.push({x:shooter.x,z:shooter.z,y,yaw:a,kind,speed,damage,life:1.65,
      friendly,vy:pitch,hit:new Set(),type:shooter.type,pattern:kind,shooter,routeMove});
  }
}
export function ranged(g,p,m) {
  if(m.released||!m.w)return;
  m.released=true;
  const fx=m.w.effect;
  if(['roll','airgun','splinter'].includes(fx)){
    const shards=fx==='splinter';
    fire(g,p,fx,m.aim??p.yaw,shards?6:fx==='roll'?32:19,fx==='roll'?13:21,.24,shards?3:1,m.route?m:null);
    m.launched=true;
  }
  if(['cart','airgun','quake','gold','sonic'].includes(fx)) {
    const item=g.props.find(o=>o.active&&o.kind==='prop'&&!o.cooldown&&(!m.route||!o.trap)&&
      dist(p,o)<m.reach&&cone(m.route?{x:p.x,z:p.z,yaw:m.aim}:p,o)>m.arc&&g.floor.clear(p,o));
    if(item)activate(g,item,p.yaw);
  }
}
// Eine Salve teilt ihre getroffenen Ziele, auch nach Waffenbruch. Das Geschoss
// behält die ursprüngliche Reichweite, Schadensquelle und Restzahl an Abprallern.
function launchTechnique(g,p,m){
  const fx=m.w.effect,special=m.special;
  const start=g.shots.length;
  const speed=fx==='roll'?13:fx==='airgun'?21:17;
  const [spread,count]=fx==='splinter'?(special?[.292,7]:[.18,3]):fx==='airgun'&&special?[.209,3]:[0,1];
  fire(g,p,fx,m.aim,m.damage,speed,spread,count);
  for(let i=start;i<g.shots.length;i++){
    const o=g.shots[i];
    o.life=m.reach/o.speed;
    o.technique=m;o.hit=m.hit;
    o.bounces=fx==='roll'&&special?1:0;
  }
  return start<g.shots.length;
}
export function techniqueStep(g,p){
  playTechnique(g,p,launchTechnique);
}
function rebound(g,o){
  if(!o.bounces)return false;
  const test={x:o.x,y:o.y-.22,z:o.z,radius:.1,vx:Math.sin(o.yaw)*o.speed,vz:Math.cos(o.yaw)*o.speed};
  if(!g.floor.resolve(test,1)||!g.floor.free(test,.095))return false;
  o.bounces--;o.yaw=Math.atan2(test.vx,test.vz);
  o.x=test.x;o.z=test.z;o.y=test.y+.22;
  g.emit('ricochet',{x:o.x,y:o.y,z:o.z,weapon:o.technique.weapon});
  return true;
}
export function projectileStep(g,dt) {
  for(const o of g.shots) {
    if(o.life<=0)continue;
    o.life-=dt;
    o.x+=Math.sin(o.yaw)*o.speed*dt;o.z+=Math.cos(o.yaw)*o.speed*dt;
    o.y=o.kind==='roll'?g.floor.height(o)+.28:o.y+o.vy*dt;
    const ceiling=g.floor.bridge[4];
    if(!g.floor.free(o,.1)&&!rebound(g,o)||g.floor.underpass(o)&&o.y<ceiling&&o.y>ceiling-.42){o.life=0;continue;}
    if(o.friendly) {
      for(const e of g.enemies) {
        if(o.hit.has(e)||o.routeMove?.hit.has(e)||e.hp<=0||dist(o,e)>e.radius+.25||o.y<e.y-.08||o.y>e.y+2.4)continue;
        if(o.technique&&(e.caught||e===g.held||e.state==='thrown'||!g.floor.clear(o,e)))continue;
        o.hit.add(e);o.routeMove?.hit.add(e);
        if(o.technique){
          const m=o.technique;
          g.strike(e,m.name,o.damage,o.yaw,m.kick,m.stun,m.stop,o.hit.size>1?370:0,m.w);
        }else g.strike(e,o.kind,o.damage,o.yaw,o.kind==='airgun'?24:9,.59,.043,o.hit.size>1?500:0,null,o.routeMove);
        if(o.kind!=='roll'){o.life=0;break;}
      }
      const item=g.props.find(a=>a.kind==='prop'&&a.active&&!a.cooldown&&(!(o.routeMove||o.technique)||!a.trap)&&dist(a,o)<.8&&Math.abs(a.y-o.y)<2.3&&g.floor.clear(o,a));
      if(item)activate(g,item,o.yaw);
    } else if(dist(o,g.player)<.72 && o.y>=g.player.y-.06 && o.y<g.player.y+2.12) {
      if(g.player.state==='block'&&g.player.weapon===18){
        o.friendly=true;o.yaw+=Math.PI;o.vy=0;g.emit('counter',{});
      }else{damagePlayer(g,o,o.damage,o.yaw);o.life=0;}
    }
  }
  g.shots=g.shots.filter(o=>o.life>0);
}