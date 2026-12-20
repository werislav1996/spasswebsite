import {dist} from '../combat/rules.js';
import {at} from '../combat/district.js';

// Keine Positions-, Punkte- oder Zustandsänderungen. Der Navigator speichert nur den eigenen Weg.
const tracks=new WeakMap();
export function drive(g,i,branch='low'){
 const p=g.player,q=g.district;
 let e=g.target;
 if(!e||e.hp<=0)e=g.enemies.find(a=>a.hp>0);
 const d=e?dist(p,e):0;
 const danger=g.enemies.find(o=>o.state==='windup'&&o.t+.13>=o.duration&&o.t<o.duration&&dist(o,p)<=o.reach+.4);
 const attack={light:!danger,heavy:i%81===0,dodge:!!danger,special:!danger&&p.energy===100&&d<5,boss:g.bossReady};
 let dest=d>1.77?e:null;
 if(q&&!g.boss&&!q.cleared){
  if(q.inRange)return {grab:i%2===0};
  if(!q.mini&&!(q.engaged&&dist(p,q.markers[0])<5.3&&g.stats.kills-q.kills<4)){
   dest=[q.backup,q[branch],q.markers[0],q.lever,q.exit,q.exit][g.unlocked];
   if(g.unlocked===5&&g.bossReady)return {boss:true};
   if(!at(g,dest,1.6)){
    attack.light=d>0&&d<1.5&&!danger;
    attack.heavy=false;
   }
  }else if(q.mini?.shield&&q.mini.state==='windup'){
   const a=q.mini.yaw+Math.PI/2;
   return {x:Math.sin(a),z:Math.cos(a),dodge:q.mini.t>.66};
  }
 }
 if(!dest)return attack;
 let t=tracks.get(g);
 if(!t||t.dest!==dest||i%15===0||dist(p,t.way)<.32){
  const a={x:p.x,y:p.y,z:p.z,radius:p.radius};
  const way=g.floor.steer(a,dest);
  t={dest,way};tracks.set(g,t);
 }
 const delta=dist(p,t.way)||.001;
 return {...attack,x:(t.way.x-p.x)/delta,z:(t.way.z-p.z)/delta};
}

export function playThrough(g,branch='low'){
 let code='',last=0,section=-1,start=0,reason='';
 for(let i=0;i<60*1200&&g.phase==='play';i++){
  if(g.unlocked!==section){section=g.unlocked;start=i;}
  const d=g.district;
  const next=[g.unlocked,d?.cleared,d?.route,d?.postIndex,d?.engaged,d?.mini?.hp,g.boss?.hp,g.objective?.kills,g.objective?.progress,Math.min(g.score,g.plan.thresholds[g.unlocked]||0)].join('/');
  if(next!==code){code=next;last=i;}
  if(i-last>60*38||i-start>60*200){reason='Stillstand '+code;break;}
  g.step(1/60,drive(g,i,branch));
 }
 return reason;
}
