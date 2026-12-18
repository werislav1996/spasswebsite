import {angle,clamp,dist,forgetRoute,routes,state,weapons} from './rules.js';
import {ranged,styleWeapon} from './arsenal.js';

// Die schnelle Dreierfolge zählt auch Fehlschläge. Nur direkte, nicht
// abgewehrte Treffer der beiden ersten Bodenangriffe öffnen einen Weg.
export function confirmBlow(g,p,m,e){
  if(p.t>p.end||g.challenge||g.held||p.move!==m)return;
  if(m.name==='light'){
    if(!p.follow||!p.follow.target.hp||e===g.target&&e.hp>0){
      p.follow={route:'single',target:e,until:p.chainUntil};
    }
  }else if(m.name==='link'&&m.firstHit){
    p.follow={route:'group',until:p.chainUntil};
  }
}

const alive=(g,e)=>e?.hp>0&&!e.caught&&e!==g.held&&e.state!=='thrown'&&g.enemies.includes(e);
const usable=(g,c)=>c&&(c.route!=='single'||alive(g,c.target));
export function currentRoute(g,p){
  if(g.challenge||g.held||p.hp<=0||g.phase!=='play'||g.boss?.state==='dead')return null;
  if(p.state==='dodge'){
    return !p.parried&&p.t>=.11&&p.t<=p.duration+1e-8?p.rollOrigin:null;
  }
  if(p.state==='charge')return p.t<.38&&usable(g,p.chargeRoute)?p.chargeRoute:null;
  if(!['light','idle','run'].includes(p.state)||!(p.follow?.until>g.time))return null;
  // Auch bei einer langsamen Bowlingkugel muss die angezeigte Eingabe
  // innerhalb des 175-ms-Puffers bis zur nächsten Aktion gelangen.
  if(p.state==='light'&&Math.max(p.end,p.duration*.68)-p.t>10/60)return null;
  return usable(g,p.follow)?p.follow:null;
}

// Ein kurzer Tastendruck während der Rolle muss deren restliche 240 ms
// überleben. Beim perfekten Ausweichen löscht der Zustandswechsel die Wahl.
export function queueAction(g,p,pressed,key){
  if(g.queue?.until<g.time)g.queue=null;
  if(key){
    const choice=key==='heavy'&&!pressed.light?currentRoute(g,p):null;
    p.rollChoice=choice?.route==='evade'?choice:null;
    g.queue={key,until:g.time+.175,choice};
  }
  if(p.state==='dodge'&&p.rollChoice&&p.t+1e-8>=p.duration&&!p.parried){
    g.queue={key:'heavy',until:g.time+.175,choice:p.rollChoice};
  }
}

export function beginCharge(g,p){
  const choice=g.queue?.choice;
  const selected=choice&&(choice.route==='evade'?choice===p.rollChoice&&!p.parried:
    choice===p.follow&&g.time<choice.until);
  forgetRoute(p);
  p.chargeRoute=selected?choice:null;
  state(p,'charge',.8);
}

export function releaseCharge(g,p,input){
  const c=currentRoute(g,p);
  if(p.t>=.38)g.attack('charged');
  else if(c)startRoute(g,p,c,input);
  else g.attack('heavy');
}

// Kleine, überprüfte Schritte verhindern Sprünge durch Ecken, über
// Geländer oder von der Bühne auf die darunter liegende Fahrbahn.
function freePath(g,p,dir,length){
  const dx=Math.sin(dir),dz=Math.cos(dir),r=p.radius;
  let from={x:p.x,y:g.floor.height(p),z:p.z};
  const n=Math.ceil(length/.16);
  for(let i=1;i<=n;i++){
    const d=length*i/n;
    const next={x:p.x+dx*d,z:p.z+dz*d,y:from.y};
    next.y=g.floor.height(next);
    if(Math.abs(next.y-from.y)>.3||!g.floor.free(next,r)||!g.floor.clear(from,next,r*.9)||
      g.enemies.some(e=>e.hp>0&&Math.abs(e.y-next.y)<1.5&&dist(e,next)<e.radius+r-.04&&dist(e,next)<dist(e,from)))
      return length*(i-1)/n;
    from=next;
  }
  return length;
}

function travel(g,p,m,dir,length,start,end){
  const span=freePath(g,p,dir,length);
  m.travel=span>.01?{dir,span,start,end,last:0}:null;
}

function flank(g,p,m,length){
  const left=freePath(g,p,m.aim-Math.PI/2,length);
  const right=freePath(g,p,m.aim+Math.PI/2,length);
  m.side=left>right?-1:1;
  travel(g,p,m,m.aim+m.side*Math.PI/2,length,0,p.active);
}

function advance(g,p,m){
  const path=m.travel;
  if(!path)return;
  const t=clamp((p.t-path.start)/(path.end-path.start),0,1);
  const d=path.span*(t-path.last);
  if(d<=0)return;
  const safe=freePath(g,p,path.dir,d);
  p.x+=Math.sin(path.dir)*safe;p.z+=Math.cos(path.dir)*safe;
  path.last=t;
  if(safe<d||t===1)m.travel=null;
}

function inSight(g,p,m,e,radius,height=2.05){
  return e.hp>0&&!e.caught&&e!==g.held&&e.state!=='thrown'&&!m.hit.has(e)&&dist(p,e)<=radius+e.radius&&
    Math.abs(e.y-p.y)<=height&&g.floor.clear(p,e,.09);
}

function slalom(g,p,m){
  // Die erste Bahn liegt vor Diana. Von jedem Treffer geht es zum
  // nächsten freien Ziel, nie nochmals zum selben Körper.
  const visible=g.enemies.filter(e=>inSight(g,p,m,e,m.reach+.95)&&
    (p.pulse>0||Math.cos(angle(p,e)-p.yaw)>=m.arc));
  m.target=visible.sort((a,b)=>dist(p,a)-dist(p,b)||a.id-b.id)[0];
  if(!m.target)return false;
  p.yaw=m.aim=angle(p,m.target);
  travel(g,p,m,m.aim,Math.min(.95,Math.max(0,dist(p,m.target)-1.12)),p.t,p.active);
  return true;
}

function startRoute(g,p,c,input){
  const route=c.route,profile=routes[p.hero][route],w=weapons[p.weapon];
  const factor=Math.max(.46,(w?.tempo||1)/(1+.12*g.mods.tempo));
  state(p,'route',profile.duration*factor);
  p.pulse=0;p.active=profile.active*factor;p.end=profile.end*factor;
  p.vx=p.vz=0;
  const m=p.move={...profile,name:'route',route,w,factor,hit:new Set(),target:c.target,
    side:1,aim:p.yaw,used:false,damage:(profile.damage+(w?.damage||0))*g.c.power,
    reach:profile.reach+Math.min(1.4,(w?.reach||2.18)-2.18),kick:profile.kick*(1+.25*g.mods.kick)};
  styleWeapon(g,p,m);
  if(route==='single'){
    if(g.floor.clear(p,c.target,.1))p.yaw=m.aim=angle(p,c.target);
    if(p.hero===0)travel(g,p,m,m.aim,.7,0,p.active);
    if(p.hero===1)flank(g,p,m,1.08);
  }else if(route==='group'){
    if(p.hero===1){m.slalom=true;slalom(g,p,m);}
    if(p.hero===2){flank(g,p,m,.84);p.vy=3.3;}
  }else{
    if(p.hero===0)p.yaw=m.aim=Math.hypot(input.x||0,input.z||0)>.1?Math.atan2(input.x,input.z):c.yaw;
    else if(p.hero===1){
      p.yaw=m.aim=dist(p,c)>.12?angle(p,c):c.yaw;
    }else{p.yaw=c.roll;m.aim=p.yaw+Math.PI;}
  }
  g.emit('route',{hero:p.hero,route,name:m.title});
  g.emit('swing',{kind:'route',route,weapon:p.weapon,hero:p.hero});
}

function inShape(g,p,m,e){
  const single=m.route==='single',rearKick=p.hero===2&&m.route==='evade';
  if((single||m.slalom)&&e!==m.target)return false;
  if(!inSight(g,p,m,e,m.reach,rearKick?2.95:single&&p.hero===2?1.12:2.05))return false;
  if(p.hero===3&&m.route==='group'){
    const x=e.x-p.x,z=e.z-p.z;
    const ahead=x*Math.sin(m.aim)+z*Math.cos(m.aim);
    const lateral=Math.abs(x*Math.cos(m.aim)-z*Math.sin(m.aim));
    return ahead>.13&&lateral>=.47&&lateral<=1.92;
  }
  return Math.cos(angle(p,e)-m.aim)>=m.arc;
}

function connect(g,p,m,e){
  m.hit.add(e);m.connected=true;
  let yaw=angle(p,e),kick=m.kick,lift=0;
  if(m.route==='single'){
    if(p.hero===0)yaw=m.aim;
    if(p.hero===1)yaw=m.aim-m.side*Math.PI/2;
    if(p.hero===2){
      travel(g,p,m,m.aim+Math.PI,1.17,p.t,p.duration*.87);
      p.vy=3.45;
    }
    if(p.hero===3){
      // Exponentielle Bodenreibung der Arena. Keine Beschleunigung durch
      // die eigene Figur hindurch, auch nicht mit dem Magneten.
      kick=-Math.min(26,Math.max(0,dist(p,e)-1.13)*7.1)*e.mass;
    }
  }else if(m.route==='group'){
    if(p.hero===2&&e.mass<=1.3)lift=7.8;
    if(p.hero===3)yaw=m.aim;
  }else{
    if(p.hero===0)lift=4.3;
    if(p.hero===1){
      const side=Math.sin(angle(p,e)-m.aim)<0?-1:1;
      const end={x:p.x+Math.cos(m.aim)*1.3*side,z:p.z-Math.sin(m.aim)*1.3*side};
      yaw=angle(e,end);kick=Math.min(26,7.6*dist(e,end))*e.mass;
    }
    if(p.hero===2)lift=4.8;
  }
  g.strike(e,'route',m.damage,yaw,kick,m.stun,m.stop,m.hit.size===2?750:0,m.w,m);
  if(e.boss||!e.hp||e.reaction?.blocked)return;
  if(p.hero===1&&m.route==='single')e.yaw=yaw;
  if(lift)e.vy=Math.max(lift,e.vy);
}

export function playRoute(g,p){
  const m=p.move;
  if(m.slalom&&p.t>p.end&&!m.finished){
    if(m.connected&&p.pulse<2){
      p.pulse++;
      const start=p.active+.192*m.factor;
      const hold=p.end-p.active;
      const previous=p.active;
      p.active=start;p.end=start+hold;
      if(slalom(g,p,m)){
        p.duration+=start-previous;m.connected=false;
        g.emit('swing',{kind:'route',route:m.route,weapon:p.weapon,hero:p.hero});
      }else{
        p.pulse--;p.active=previous;p.end=previous+hold;m.finished=true;
      }
    }else m.finished=true;
  }
  advance(g,p,m);
  if(p.t<p.active||p.t>p.end)return;
  ranged(g,p,m);
  for(const e of g.enemies)if(inShape(g,p,m,e))connect(g,p,m,e);
  if(m.w&&!m.used&&(m.hit.size||m.launched)){
    m.used=true;
    if(--p.durability<=0){g.emit('break',{weapon:p.weapon});p.weapon=-1;}
  }
}
