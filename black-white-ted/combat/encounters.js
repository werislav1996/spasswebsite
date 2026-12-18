// Ein Manöver ersetzt einen regulären Zug. Die markierten Koordinaten stehen
// beim Ausholen fest und werden später für Bewegung UND Kontakt verwendet.
import {inside as inZone} from './foeMoves.js';
import {angle,clamp,dist,state} from './rules.js';

export const manoeuvres=[
 ['platforms','Anschluss verpasst','Spur wechseln',.94,[.10,.64],15],
 ['hookLine','Schrottangel','Quer aus der Linie',.87,[.46],17],
 ['merge','Spurwechsel','In die Kurve',.98,[.29,.62],18],
 ['checkout','Kassenschluss','Durch die Lücke',1.02,[.69],16],
 ['encoreLeap','Zugabe','Beide Sterne verlassen',1.02,[.67,1.39],16],
 ['searchlight','Hofgang','Hinter den Strahl',.83,[.78],14],
 ['rejects','Ausschuss','Springen oder Lücke',1.06,[.84],17],
 ['echo','Zeitversetzte Sendung','Alte Fläche verlassen',.91,[.13],18]
].map(([id,name,tip,tell,beats,damage])=>({id,name,tip,tell,beats,damage}));

const dot=(o,yaw,z,x=0)=>({x:o.x+Math.sin(yaw)*z+Math.cos(yaw)*x,z:o.z+Math.cos(yaw)*z-Math.sin(yaw)*x,y:o.y});
const copy=({x,y,z})=>({x,y,z});
const circle=(o,r,n=1)=>({...copy(o),kind:'circle',r,n});
const line=(a,b,r,n=1)=>({...copy(a),kind:'line',x2:b.x,z2:b.z,r,n});
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t});
const freePath=(g,a,b,r)=>g.floor.free(b,r)&&g.floor.clear(a,b,r)&&Math.abs(g.floor.height(b)-a.y)<1.6;

// Das Finale merkt sich den letzten räumlichen Abdruck. Ein Echo erzeugt
// weder neue Projektile noch eine weitere Kopie von sich selbst.
export function rememberFloor(g,e){
 if(!e.boss)return;
 e.openedPhase=e.phase;
 if(g.level!==7||e.variant)return;
 const d=Math.min(9,e.reach);
 e.lastFloor=e.tech==='ring'?circle(e,d):
  e.tech==='leap'?circle(dot(e,e.yaw,Math.min(4.7,d)),1.98):
  e.tech==='close'?{...circle(e,d),kind:'arc',yaw:e.yaw,half:Math.acos(.12)}:
  line(e,dot(e,e.yaw,d),e.tech==='charge'?1.98:1.12);
}

export function bossOption(g,e){
 if(!e.boss||e.phase<2||e.openedPhase!==e.phase||e.hp<=0||g.phase!=='play'||g.railway?.crossing||
    e.hazard||e.variant||e.cooldown>0||e.attacks<(e.nextManoeuvre||0)||
    !['idle','run'].includes(e.state))return null;
 const p=g.player,d=dist(e,p),yaw=angle(e,p),id=g.level;
 if(d>10||!g.floor.clear(e,p,.08)||Math.abs(p.y-e.y)>2.35)return null;
 const origin=copy(e),a={...copy(p),y:g.floor.height(p)},side=e.attacks%2?1:-1;
 const pt=(z,x=0)=>dot(origin,yaw,z,x);
 const escape=[1,-1].some(s=>freePath(g,a,dot(a,yaw,0,s*2.2),p.radius));
 if(!escape)return null;
 const data=manoeuvres[id],zones=[];
 const plan={...data,phase:e.phase,origin,side,yaw,zones,reach:10};
 switch(id){
  case 0:{
   if(d<2.45)return null;
   const shift=[side,-side].find(s=>freePath(g,a,dot(a,yaw,0,s*2.55),p.radius));
   if(!shift)return null;
   plan.side=shift;
   // Nach der zweiten Entwertung fährt der Kontrolleur in die vorher
   // markierte erste Spur zurück. Während der Erholung kann man ihn stellen.
   const back=pt(Math.min(3.7,d-1.58));
   if(freePath(g,e,back,e.radius))plan.returnTo=back;
   for(let j=0;j<2;j++)zones.push(line(pt(.65,j*2.55*shift),pt(d+1.35,j*2.55*shift),1.02,j+1));
   break;
  }
  case 1:{
   const hardware=g.props.filter(o=>o.trap&&o.active&&!o.cooldown&&!o.flight&&dist(e,o)<11&&dist(e,o)>1.65&&Math.abs(o.y-e.y)<1.8&&g.floor.clear(e,o,.2));
   const machine=hardware.sort((u,v)=>dist(u,p)-dist(v,p)||u.id-v.id)[0];
   if(!machine)return null;
   // Unbewegliche Geräte bleiben in ihrer Verankerung.
   plan.anchor=machine.id;plan.yaw=angle(e,machine);
   const path=line(machine,e,1.26);
   if(!inZone({...path,r:2.65},p))return null;
   zones.push(path);break;
  }
  case 2:{
   if(d<2.6||d>8.8)return null;
   const end=pt(d+.55);
   if(!g.floor.free(end,e.radius))return null;
   for(const s of [side,-side]){
    const bend=pt(d*.52,Math.min(2,d*.43)*s);
    if(freePath(g,e,bend,e.radius)&&freePath(g,bend,end,e.radius)){
     plan.side=s;plan.path=[origin,bend,end];break;
    }
   }
   if(!plan.path)return null;
   zones.push(line(e,plan.path[1],1.34),line(plan.path[1],end,1.34,2));break;
  }
  case 3:case 6:{
   if(d<2.2||d>8.2)return null;
   const dir=[side,-side].find(s=>freePath(g,a,dot(a,yaw,0,s*1.75),p.radius));
   if(!dir)return null;
   plan.side=dir;
   const length=d+1.3;
   if(id===3){
    // Zwei breite Bahnen mit 2,5 m freiem Durchgang.
    for(const [x,r] of [[-1.65,2.15],[3.9,.90]])zones.push(line(pt(.35,x*dir),pt(length,x*dir),r));
   }else{
    for(const x of [-2.15,0,3.30])zones.push(line(pt(.38,x*dir),pt(length,x*dir),.65));
   }
   break;
  }
  case 4:{
   if(d>6.8||g.floor.underpass(a)||!freePath(g,e,a,e.radius))return null;
   const end=[side,-side].map(s=>dot(a,yaw,.15,2.95*s)).find(q=>freePath(g,a,q,e.radius));
   if(!end)return null;
   plan.path=[origin,a,end];zones.push(circle(a,1.72),circle(end,1.42,2));break;
  }
  case 5:{
   const [x,X,z,Z]=g.plan.bounds;
   if(d>8.7||Math.min(a.x-x,X-a.x,a.z-z,Z-a.z)>8.5&&g.player.speed>1.2)return null;
   zones.push({...circle(e,Math.min(9.4,d+1.6)),kind:'arc',inner:.68,yaw,half:.86});break;
  }
  case 7:{
   if(!e.lastFloor||dist(e,e.lastFloor)>10||!g.floor.clear(e.lastFloor,p,.05))return null;
   zones.push({...e.lastFloor});break;
  }
 }
 return plan;
}

export function beginBossAction(g,e,plan){
 e.attacks++;e.nextManoeuvre=e.attacks+2;
 e.variant=e.pattern=plan.id;e.plan=plan;e.tech='variant';e.ring=e.rush=false;
 e.yaw=plan.yaw;e.vx=e.vz=e.vy=0;e.cue=plan.name+' · '+plan.tip;
 e.power=plan.damage+2*e.phase;e.reach=plan.reach;
 state(e,'windup',plan.tell*[1.14,1,.96,.91][g.difficulty]);
 g.emit('bossMove',{name:plan.name,level:g.level});
}

function reset(e){
 e.variant=null;e.plan=null;e.vx=e.vz=e.vy=0;
}
const endPoint=z=>({x:z.x2,z:z.z2,y:z.y});
function pathPosition(g,e,a,b,f,jump){
 const t=clamp(f,0,1),q=mix(a,b,t);
 if(!g.floor.free(q,e.radius)||!g.floor.clear(e,q,.1))return false;
 e.x=q.x;e.z=q.z;e.y=g.floor.height(q)+(jump?2.65*4*t*(1-t):0);
 e.yaw=angle(a,b);e.vx=e.vz=e.vy=0;return true;
}

export function stepBossAction(g,e,dt,hurt){
 const m=e.plan;
 if(g.railway?.crossing&&m?.id==='platforms'&&e.hp>0&&['windup','attack'].includes(e.state)){
  // Eine bereits begonnene Entwertung darf bei der Einfahrt nicht nachschlagen.
  reset(e);state(e,'idle');e.cooldown=.95;e.fieldDelay=.95;return true;
 }
 if(!m||m.phase!==e.phase||!['windup','attack'].includes(e.state)||e.hp<=0){
  reset(e);e.y=g.floor.height(e);return false;
 }
 e.vx=e.vz=0;
 if(e.state==='windup'){
  if(e.t<e.duration)return true;
  state(e,'attack',m.beats.at(-1)+.34);e.active=m.beats[0];e.end=m.beats.at(-1)+.12;
  m.visited=new Set();m.live=[];m.step=0;
 }
 const t=e.t,beat=m.beats.at(-1),u=clamp(t/beat,0,1),p=g.player;
 const test=(zone,index,high=1.72)=>{
  if(m.visited.has(index)||!inZone(zone,p)||p.y-g.floor.height(p)>high||
   Math.abs(g.floor.height(p)-m.origin.y)>1.85||!g.floor.clear(e,p,.05)||!g.floor.clear(m.origin,p,.05))return;
  m.visited.add(index);hurt(g,e,e.power,angle(e,p));
 };
 m.live.length=0;
 if(t<=e.end){
  if(m.id==='merge'||m.id==='encoreLeap'){
   const idx=t<m.beats[0]?0:1,start=idx?m.beats[0]:0;
   const jump=m.id==='encoreLeap';
   if(!pathPosition(g,e,m.path[idx],m.path[idx+1],(t-start)/(m.beats[idx]-start),jump)){
    m.stopped=true;e.t=e.duration;
   }else if(!jump&&t<=beat){
    const zone=circle(e,1.34);m.live.push(zone);test(zone,0);
   }else if(jump){
    while(m.step<2&&t>=m.beats[m.step]){
     const j=m.step++;test(m.zones[j],j,1.1);g.emit('landing',{force:1});
    }
   }
  }else if(['hookLine','checkout','rejects'].includes(m.id)){
   for(const z of m.zones){
    const front=circle(mix(z,endPoint(z),u),z.r);
    if(m.id==='checkout'){
     // Ein Querbalken fährt durch die angekündigte Bahn.
     const left=dot(front,m.yaw,0,-z.r+.44),right=dot(front,m.yaw,0,z.r-.44);
     const bar=line(left,right,.44);m.live.push(bar);test(bar,0);
    }else{
     m.live.push(front);test(front,0,m.id==='rejects'?.72:1.5);
    }
   }
   if(u===1&&m.id==='hookLine'&&!m.released){
    m.released=true;const machine=g.props.find(o=>o.id===m.anchor);
    if(machine)machine.flash=.25;
   }
  }else if(m.id==='searchlight'){
   const z=m.zones[0],sweep={...z,yaw:z.yaw+(2*u-1)*.73*m.side,half:.13};
   m.live.push(sweep);test(sweep,0);
  }else{
   while(m.step<m.beats.length&&t>=m.beats[m.step]){
    const j=m.step++;test(m.zones[j],j,m.id==='echo'?.82:1.5);
    g.emit('landing',{force:1});
   }
   m.live=m.zones.filter((z,i)=>t>=m.beats[i]&&t<m.beats[i]+.12);
  }
 }
 if(m.returnTo&&t>=beat)pathPosition(g,e,m.origin,m.returnTo,(t-beat)/.34,false);
 if(e.t>=e.duration){
  e.y=g.floor.height(e);reset(e);state(e,'idle');
  e.cooldown=e.exposed=1.06;e.fieldDelay=Math.max(e.fieldDelay||0,.75);
 }
 return true;
}
// Im Nahkampf schafft der Boss vor einem Distanzmanöver Platz. Er bleibt
// verwundbar und bricht vor Wänden ab. Höchstens ein Versuch je regulärem Zug.
export function makeRoom(g,e,dt){
 if(g.railway?.crossing||e.phase<2||e.openedPhase!==e.phase||![0,2,3,6].includes(g.level)||
   e.attacks<(e.nextManoeuvre||0)||!['idle','run'].includes(e.state)||e.variant||e.hp<=0){
   e.retreat=null;return false;
 }
 const p=g.player;
 if(!e.retreat){
  if(e.triedAt===e.attacks||dist(p,e)>3.15||e.hazard&&!e.hazard.fired)return false;
  e.triedAt=e.attacks;
  const away=angle(p,e),side=e.attacks%2?1:-1;
  for(const rot of [0,.68*side,-.68*side,1.14*side,-1.14*side]){
   const dir=away+rot,dest=dot(e,dir,3.18);
   if(freePath(g,e,dest,e.radius)&&g.floor.clear(dest,p,.18)&&dist(dest,p)>3.7){
    e.retreat={dir,left:.29};break;
   }
  }
  if(!e.retreat)return false;
 }
 const r=e.retreat,q=dot(e,r.dir,Math.min(dt,r.left)*10.95);
 if(!freePath(g,e,q,e.radius)){e.retreat=null;return false}
 if(e.state!=='run')state(e,'run');
 e.x=q.x;e.z=q.z;e.y=g.floor.height(e);e.vx=e.vz=0;e.speed=7.3;e.forward=-1;e.side=0;
 e.yaw=angle(e,p);
 if((r.left-=dt)<=0)e.retreat=null;
 return true;
}
