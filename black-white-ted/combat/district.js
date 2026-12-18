import {scatter} from './scenery.js';
import {posts,targetPost,startPost,securePost} from './outposts.js';
import {dist,angle,cone,state} from './rules.js';
import {propTypes} from '../levels/data.js';
import {damagePlayer} from './opponents.js';

// Zwei vorhandene Geräte, zwei Wege, eine Ortswache und der Eingriff vor dem Boss.
// Die Nummern bezeichnen nur die Wurfgeräte der jeweiligen Karte.
export const districts=[
 [0,3,'Nachtperron','Unterführung','Perronchef',3,8,'Weiche umlegen','Doppelstempel'],
 [1,2,'Giesserei','Containerhof','Vorarbeiter',2,8,'Kran lösen','Schrottstoss'],
 [0,2,'Pannenstreifen','Brückenrampe','Räumkommando',9,9,'Spur umleiten','Räumfahrt'],
 [0,2,'Parkdeck','Regalgang','Sicherheitschef',3,8,'Kasse entsichern','Preisschock'],
 [1,0,'Hochseil','Autoscooter','Ringmeister',7,8,'Rad einrasten','Drehschlag'],
 [2,1,'Freigang','Zellentrakt','Wachchef',4,8,'Licht umlenken','Schleusenstoss'],
 [2,1,'Katzensteg','Fliessband','Prüfroboter',15,9,'Band umkehren','Kühlstoss'],
 [0,3,'Pressebalkon','Sitzungssaal','Sicherheitsmech',15,10,'Signal kapern','Sendestoss']
];

export function setupDistrict(g){
 g.district=null;
 if(g.mode!=='story')return;
 const [fast,backup,high,low,name,type,boss,lever,cue]=districts[g.level];
 const traps=g.props.filter(o=>o.trap),[x,z]=g.plan.areaGate,[gx,gz]=g.plan.gate;
 const [left,right,front,back,h]=g.floor.bridge;
 const point=(x,z,label,y=g.floor.height({x,z}))=>({x,z,y,label});
 const device=(i,label)=>{const o=traps[i];return {...point(o.x,o.z,label||o.mountName||propTypes[o.type].name,o.y),device:o}};
 const centre=(left+right)/2;
 const record=g.config.district||{};
 const d=g.district={name,type,cue,fast:device(fast),backup:device(backup),
  high:point(centre,(front+back)/2,high,h),low:point(centre,(front+back)/2,low),
  post:point(x,z+5.6,name),lever:device(boss,lever),exit:point(gx,gz,'Bossruf'),
  posts:posts(g.level,device),postIndex:0,lastThrow:0,engaged:false,route:record.route||'',diverted:g.checkpoint>=4,mini:null,cleared:false,shown:-1};
 if(g.checkpoint){
  g.floor.restoreCover?.(record.broken||0);
  if(g.checkpoint===1)d.route='';
  if(Array.isArray(record.rewarded))g.rewarded=[...record.rewarded];
  const a=[null,d.backup,d.route==='high'?d.high:d.low,d.post,d.lever,d.exit][g.checkpoint];
  const p=g.player;
  if(g.floor.free(a,.52))Object.assign(p,{x:a.x,y:a.y,z:a.z});
  if(g.checkpoint===5)p.yaw=0;
 }
 refresh(g);
}
export function at(g,point,r=2.25){
 const p=g.player;
 return !!point&&dist(p,point)<r&&Math.abs(p.y-point.y)<1.55&&g.floor.clear(p,point,.04);
}
export function refresh(g){
 const d=g.district;
 if(!d||g.boss||g.challenge)return;
 const n=g.unlocked;
 const post=n===2&&d.postIndex<2?targetPost(g):null;
 d.markers=d.cleared&&n<5?[]:n===0?[d.backup,d.fast]:n===1?[d.low,d.high]:n===2?[post||d.mini||d.post]:n===3?[d.lever]:[d.exit];
 d.switch=n===0?d.backup:n===3?d.lever:(!d.engaged?post:null);
 d.inRange=!!d.switch&&!g.held&&at(g,d.switch);
 if(n===5)g.bossReady=at(g,d.exit,3.65);
}
export function useSwitch(g){
 const d=g.district;
 if(!d||g.held||g.challenge||g.boss||!d.switch||!at(g,d.switch))return false;
 if(g.unlocked===2&&!d.cleared){startPost(g);return true}
 const o=d.switch.device;
 if(!d.cleared){
  d.cleared=true;o.flash=.75;o.trip=.94;
  state(g.player,'pickup',.16);
  g.emit('district',{name:d.switch.label+' · aktiv'});
  if(g.unlocked===3){g.player.energy=100;d.diverted=true;}
  return true;
 }
 return false;
}
export function checkpointReached(g){
 const d=g.district;
 if(!d)return;
 d.cleared=false;d.mini=null;d.shown=-1;d.lastThrow=g.stats.aimedTrapHits||0;
 g.player.hp=Math.min(g.player.maxHp,g.player.hp+[12,12,22,10,0][g.unlocked-1]);
 refresh(g);
}
export function districtObjective(g){
 const d=g.district,n=g.unlocked,p=g.player;
 if(!d||g.challenge||g.boss)return false;
 refresh(g);
 if(n===5)return false;
 if(!d.cleared){
  if(n===0&&g.stats.throws>0&&g.stats.aimedTrapHits>0){
   d.cleared=true;g.emit('district',{name:'Wurfweg frei!'});
  }
  if(n===1){
   const up=at(g,d.high,3.1),down=at(g,d.low,3.1);
   if(up||down){
    d.route=up?'high':'low';d.cleared=true;
    if(up){p.energy=100;g.score+=1200;}
    else p.hp=Math.min(p.maxHp,p.hp+14);
    const guard=g.spawn(up?[11,5,10,7,1,14,5,11][g.level]:[0,3,9,4,7,8,2,13][g.level]);
    guard.cooldown=1.15;
    g.emit('district',{name:d[d.route].label+(up?' · Spezial bereit':' · Patrouille!')});
   }
  }
  if(n===2){
   if(d.postIndex<2){securePost(g,at);return false}
   if(!d.mini&&at(g,d.post,4.6)){
    const a=g.spawn(d.type,[d.post.x,d.post.z-2.9]);
    const hp=150+g.level*10+g.difficulty*15;
    Object.assign(a,{mini:true,name:d.name,hp,maxHp:hp,shield:true,driveIn:1.35,mass:1.48,cooldown:.8});
    d.mini=a;g.emit('district',{name:d.name+' · Ansturm ausweichen!'});
    if(g.level===2)g.spawn(9);
   }
   if(d.mini&&d.mini.hp<=0){d.cleared=true;d.mini=null;}
  }
  if(n===4)d.cleared=at(g,d.exit,3.65);
 }
 if(d.cleared)d.markers=[];
 return d.cleared;
}

// Ein eigener, unterbrechbarer Ansturm. Das Ziel friert bereits beim Ausholen ein.
export function miniStep(g,e,dt){
 if(!e.mini||e.hp<=0||e===g.held||e.state==='thrown'||e.inMachine)return false;
 const p=g.player;
 if(!e.shield){
  if(e.guardRun&&['windup','attack'].includes(e.state))state(e,'stun',.75);
  e.guardRun=null;return false;
 }
 if(e.guardRun&&e.state!=='windup'&&e.state!=='attack'){e.guardRun=null;e.driveIn=.65;}
 if(!e.guardRun){
  e.driveIn-=dt;
  if(e.driveIn>0||dist(p,e)>7||!g.floor.clear(e,p,.16)||Math.abs(e.y-p.y)>1.6)return false;
  if(!['idle','run','windup'].includes(e.state))return false;
  const heading=angle(e,p);
  e.guardRun={heading,hit:false};e.vx=e.vz=0;e.yaw=heading;
  state(e,'windup',1.05);e.reach=7;e.cue=g.district.cue;e.variant=null;e.pattern='rush';
  g.emit('tell',{type:e.type,cue:e.cue+' · Seitlich rollen!',ambush:true});
  return true;
 }
 const r=e.guardRun;
 if(e.state==='windup'){
  if(e.t>=e.duration)state(e,'attack',.53);
  return true;
 }
 const x=e.x,z=e.z;
 e.x+=Math.sin(r.heading)*dt*13;e.z+=Math.cos(r.heading)*dt*13;g.floor.resolve(e);
 e.y=g.floor.height(e);
 if(!r.hit&&dist(e,p)<1.42&&Math.abs(p.y-e.y)<1.2&&g.floor.clear(e,p)){
  r.hit=true;damagePlayer(g,e,12+g.level,r.heading);
 }
 const wall=Math.hypot(e.x-x,e.z-z)<dt*8;
 const trap=g.props.find(o=>o.trap&&o.active&&o.cooldown<=0&&dist(e,o)<1.45&&Math.abs(e.y-o.y)<1.4);
 if(wall||trap||e.t>=e.duration){
  scatter(g,e,5,'panel');e.shield=false;e.guardRun=null;e.exposed=6;e.cooldown=1.8;
  state(e,'stun',1.65);
  if(trap){trap.trip=.94;trap.cooldown=2.2;g.strike(e,'prop:'+trap.type,41,r.heading,5,.8);}
  g.emit('district',{name:trap?(trap.mountName||propTypes[trap.type].name)+' · Schild zerstört!':wall?'Aufprall · Schild gebrochen!':'Flanke frei!'});
 }
 return true;
}
export function blockMini(g,e,kind){
 if(!e.mini||!e.shield)return false;
 if(kind.startsWith('prop:')||kind==='throw'||kind==='counter'||kind==='finisher'){
  scatter(g,e,5,'panel');e.shield=false;e.exposed=6;e.guardRun=null;return false;
 }
 if(cone(e,g.player)<-.12)return false;
 e.flash=.09;e.reaction={yaw:e.yaw,heavy:false,blocked:true};
 g.player.rebound=.1;
 if((e.prompt||0)<g.time){e.prompt=g.time+2;g.emit('district',{name:'Schild! Greifen oder seitlich rollen'});}
 return true;
}
