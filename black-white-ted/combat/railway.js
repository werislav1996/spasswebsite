import {travel,motion} from './flight.js';
import {clamp,state,dist} from './rules.js';
import {damagePlayer} from './opponents.js';
import {scatter} from './scenery.js';

// Dieselben Masse gelten für Wagenkasten, Vorschau, Fahrdraht und Bühnenbild.
// Die beiden Portale begrenzen den Teil des Gleises, der betreten werden kann.
export const track={x:12.5,width:2.8,length:9.6,base:-.55,roof:2.84,wire:3.96,south:12.5,
  first:-3,second:-18,gate:-12,door:.97,lead:2.65,tunnel:5};
const X=track.x,B=track.width/2,L=track.length/2,H=track.wire;
const ids=[0,1,2,11];
const names={0:'Zugfront',1:'Tramtür',2:'Fahrdraht',11:'Wagenflanke'};
const seat=n=>({railSlot:n,type:n===2?8:5,id:-130-n,kind:'prop',active:false});
const smooth=u=>u*u*(3-2*u);
const moving=r=>r.phase==='einfahrt'||r.phase==='fahrt'||r.phase==='ausfahrt';
const south=track.south+L+.08;

function say(g,phase,detail={}){
  const r=g.railway;
  g.emit('rail',{phase,x:X,y:1,z:r.z,direction:r.dir,...detail});
}

export function initRailway(g){
  g.railway=null;
  g.floor.railBlock=null;
  if(g.level!==0||g.mode==='sandbox'||g.mode==='challenge')return;
  const r=g.railway={
    phase:'frei',z:south,t:0,span:3.8,speed:0,dir:-1,door:0,visible:false,
    north:g.plan.bounds[2],crossing:false,pass:0,blocked:new WeakSet(),previous:new WeakMap(),
    captured:null,flash:0,splash:0,hat:null,relay:false,targets:{},last:g.time,clock:0
  };
  for(const n of ids){
    const o=g.roomProps?.find(p=>p.railSlot===n)||seat(n);
    Object.assign(o,{railSlot:n,railName:names[n],active:false,trap:true,cooldown:0});
    r.targets[n]=o;
  }
  g.floor.railBlock=(a,b,radius=0)=>{
    if(!r.visible||g.challenge||a.railSlot!=null||b.railSlot!=null)return false;
    if(Math.min(a.y??0,b.y??0)>track.roof+.04)return false;
    return boxEntry(a.x-X,a.z-r.z,b.x-X,b.z-r.z,B+radius,L+radius)!==null;
  };
  targets(g,r);
}

// Eintrittszeit eines Segments in ein Rechteck im Bezugssystem des fahrenden Wagens.
// So können zwei schnelle Körper einander zwischen zwei Schritten nicht verfehlen.
function boxEntry(x,z,u,v,w,l){
  let lo=0,hi=1;
  const dx=u-x,dz=v-z;
  if(Math.abs(dx)<1e-8){if(Math.abs(x)>w)return null;}
  else{
    const a=(-w-x)/dx,b=(w-x)/dx;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    if(lo>hi)return null;
  }
  if(Math.abs(dz)<1e-8){if(Math.abs(z)>l)return null;}
  else{
    const a=(-l-z)/dz,b=(l-z)/dz;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
  }
  return lo<=hi?lo:null;
}

function position(r,after=0){
  if(!moving(r))return r.z;
  const u=clamp((r.t+after)/r.span,0,1);
  const k=r.phase==='einfahrt'?1-(1-u)**2:r.phase==='fahrt'?smooth(u):u*u*(2-u);
  return r.from+(r.to-r.from)*k;
}
const occupied=(r,z,after=0,pad=0)=>Math.abs(z-position(r,after))<=L+pad;
const live=(r,z)=>z>r.north+.9&&z<track.south-.83&&Math.abs(z-track.gate)>.46;

function change(g,r,phase,span,to=r.z){
  r.phase=phase;r.t=0;r.span=span;r.from=r.z;r.to=to;
  if(moving(r)){
    r.dir=Math.sign(to-r.z);
    say(g,phase==='einfahrt'?'arrival':'depart');
  }
  if(phase==='warnung'){
    r.dir=-1;r.pass++;r.blocked=new WeakSet();
    say(g,'warning');
    g.emit('hazard',{name:'Gleis 13 · Zug von Süden',x:X,y:1,z:track.south});
  }
  if(phase==='schliessen')say(g,'closing');
}
function transition(g,r){
  switch(r.phase){
    case 'frei':return change(g,r,'warnung',track.lead);
    case 'warnung':return change(g,r,'einfahrt',3.74,track.first);
    case 'einfahrt':case 'fahrt':return change(g,r,'oeffnen',.62);
    case 'oeffnen':return change(g,r,'halt',r.z===track.first?5.1:6.4);
    case 'halt':
      if(r.captured||g.enemies.some(e=>e.state==='thrown'&&e.trapTarget===r.targets[1]))return;
      r.dir=r.z===track.first&&!g.floor.open?1:-1;
      if(r.z===track.first){
        r.relay=r.dir<0&&!!g.district?.diverted;
        g.emit('hazard',{name:r.dir>0?'Gleis 13 · Rückfahrt':'Gleis 13 · Richtung Werkstatt',x:X,y:1,z:r.z});
      }
      return change(g,r,'schliessen',track.lead);
    case 'schliessen':
      if(r.dir>0)return change(g,r,'ausfahrt',3.2,south);
      if(r.z===track.first&&r.relay)return change(g,r,'fahrt',3.3,track.second);
      return change(g,r,'ausfahrt',r.z===track.first?5.2:3.82,r.north-track.tunnel-L-.12);
    case 'ausfahrt':
      r.z=south;r.dir=-1;r.relay=false;
      return change(g,r,'frei',5.1);
  }
}
function drive(g,r,dt){
  r.t+=dt;r.clock+=dt;
  const old=r.z;
  r.z=position(r);
  r.speed=(r.z-old)/Math.max(.00001,dt);
  if(r.phase==='oeffnen')r.door=smooth(clamp(r.t/r.span,0,1));
  if(r.phase==='schliessen')r.door=1-smooth(clamp((r.t-.38)/.77,0,1));
  if(r.t+1e-8>=r.span){
    const out=r.phase==='ausfahrt';
    transition(g,r);
    if(out||!moving(r))r.speed=0;
  }
  r.visible=r.z-L<track.south&&r.z+L>r.north-track.tunnel;
  r.crossing=r.visible&&r.z+L>r.north&&r.dir<0&&
    (r.phase==='schliessen'&&r.t>r.span-.34||moving(r)&&r.phase!=='einfahrt');
  return old;
}

function targets(g,r){
  const p=g.held||g.player,o=r.targets,side=p.x>X?1:-1;
  const set=(i,x,y,z,active)=>Object.assign(o[i],{x,y,z,active:!!active,cooldown:0});
  const face={x:X,z:r.z+r.dir*L};
  // Drei Näherungsschritte lösen den Vorhalt für die bewegte Stirnfläche.
  for(let j=0;j<3;j++)face.z=position(r,travel(p,face))+r.dir*(L+.13);
  const running=r.visible&&moving(r)&&Math.abs(r.speed)>.65;
  set(0,X,track.base,face.z,running&&face.z>r.north+.45&&face.z<track.south-.45&&
    (p.z-face.z)*r.dir>-.5&&r.span-r.t>travel(p,face));
  set(1,X-B,track.base,r.z,r.phase==='halt'&&!r.captured&&p.x<X-B&&r.door>.94);
  let flank={x:X+side*B,z:r.z};
  for(let j=0;j<3;j++){
    const middle=position(r,travel(p,flank));
    let z=clamp(p.z-middle,-L+.82,L-.82);
    if(o[1].active&&Math.abs(z)<1.64)z=z<0?-1.64:1.64;
    flank.z=middle+z;
  }
  set(11,flank.x,track.base,flank.z,r.visible&&flank.z>r.north+.5&&flank.z<track.south-.5&&
    (!moving(r)||r.span-r.t>travel(p,flank)));
  const z=p.z>track.gate?clamp(p.z,track.gate+1.1,track.south-1.16):clamp(p.z,r.north+1.2,track.gate-1.2);
  // trajectory addiert .46 m zum Ziel. Der Körper berührt den Draht mit
  // der oberen Kante, nicht mit den Füssen oder einem unsichtbaren Bodenpunkt.
  set(2,X,H-1.34,z,canWire(r,z));
}
function canWire(r,z){
  if(!live(r,z)||occupied(r,z,0,.64)||r.phase==='schliessen'&&r.span-r.t<1.1||
    r.phase==='warnung'&&r.span-r.t<1.08)return false;
  for(let k=1;k<=12;k++)if(occupied(r,z,k/12,.64))return false;
  return true;
}
// Zielmitte und erster Körperkontakt unterscheiden sich bei einem schrägen
// Wurf. Nur anbieten, was der Körper vor der Front bzw. dem Türrahmen erreicht.
function sideContact(r,a,b,radius){
  const gap=Math.abs(a.x-X)-B;
  if(gap<radius-.01)return false;
  const u=clamp(1-radius/gap,0,1);
  let lo=0,hi=travel(a,b);
  const range=u*motion(hi).range;
  for(let j=0;j<12;j++){
    const mid=(lo+hi)/2;
    if(motion(mid).range<range)lo=mid;else hi=mid;
  }
  const t=(lo+hi)/2;
  const local=a.z+(b.z-a.z)*u-position(r,t);
  if(b.railSlot===1)return Math.abs(local)<track.door-.08;
  return Math.abs(local)<L-.25&&!(a.x<X&&r.phase==='halt'&&Math.abs(local)<track.door+.08);
}
export function railTarget(g,a,b,radius=.38){
  const r=g.railway;
  if(!r||g.challenge||!b.active||r.targets[b.railSlot]!==b||!g.floor.clear(a,b,radius))return false;
  if(b.railSlot===2)return canWire(r,b.z)&&Math.abs(a.x-X)<15.98;
  if(b.railSlot===1)return r.phase==='halt'&&!r.captured&&r.door>.94&&a.x<X-B&&sideContact(r,a,b,radius);
  if(b.railSlot===11)return r.visible&&sideContact(r,a,b,radius);
  return r.visible;
}
// Wie beim Aufprall bewegen sich Wache und Wagen im selben Zeitabschnitt.
export function railTrace(g,a,b,before,after,radius){
  const r=g.railway;
  if(!r||g.challenge)return null;
  const prior=position(r,before),z=position(r,after);
  if(z-L>=track.south||z+L<=r.north)return null;
  const u=boxEntry(a.x-X,a.z-prior,b.x-X,b.z-z,B+radius,L+radius);
  if(u===null)return null;
  const hitZ=a.z+(b.z-a.z)*u;
  return hitZ>track.south+.06||hitZ<r.north-.06?null:u;
}

function railDamage(g,r,a,slot,yaw,raw){
  const o=r.targets[slot],wire=slot===2,kind=['front','door','wire'][slot]||'side';
  const player=a===g.player;
  if(player){
    if(a.inv>0||a.state==='dodge')return;
    damagePlayer(g,{type:-1,x:X,y:a.y,z:r.z,pattern:'rail'},raw,yaw,true);
    a.inv=Math.max(a.inv,.9);
  }else{
    const thrown=a.state==='thrown',aimed=thrown&&a.aimedId===o.id;
    const combo=slot===1&&a.roomSetup?.room===2&&a.roomSetup.until>=g.time;
    const name=combo?'Umsteigen':names[slot];
    if(g.held===a){g.held=null;state(g.player,'idle');}
    if(thrown&&!a.pushed&&!combo)g.stats.throwHits++;
    const stat=aimed?'aimedTrapHits':'incidentalTrapHits';
    g.stats[stat]=(g.stats[stat]||0)+1;
    g.stats.roomHits++;g.stats.trapHits++;g.stats.props++;
    g.roomHits?.add(o.id);
    if(g.roomPin===o)g.roomPin=null;
    if(combo){g.stats.roomCombos++;g.roomPairs?.add(2);a.roomSetup=null;}
    a.trapTarget=a.relay=null;a.trapRest=g.time+.65;
    a.trapChain=(thrown?a.trapChain||0:0)+1;
    (a.trapHistory??=new Set()).add(o.id);
    g.strike(a,'prop:'+(wire?8:5),raw,yaw,wire?2:slot===1?0:7,.91,.076,combo?2350:aimed?1150:620);
    if(!a.hp)g.stats.roomKills++;
    const d={x:a.x,y:a.y+.94,z:a.z,room:2,slot,name,kind,enemy:a.type,kill:a.hp===0,
      id:o.id,type:o.type,fromThrow:thrown,aimed,chain:a.trapChain,combo};
    g.emit('roomHit',d);g.emit('trap',{...d,style:wire?'arc':slot===1?'press':'screen'});
    if(!wire&&!a.hp){
      r.splash=.85;r.stain=clamp(a.z-r.z,-L+.8,L-.8);
      r.hat={x:a.x,y:a.y+.8,z:a.z,left:2.5};
    }
  }
  if(wire){
    a.vy=-2.4;a.railSafe=g.time+1.15;r.flash=.36;r.sparkZ=a.z;
    scatter(g,a,4,!player&&[5,6,9,11,15].includes(a.type)?'steel':'kit',a);
  }
  say(g,kind,{z:a.z,enemy:a.type,player});
}

function wireContact(g,r,a,old){
  if(a.boss||a.hp<=0||a.railSafe>g.time||!live(r,a.z)||occupied(r,a.z,0,.1))return;
  const p=g.player,player=a===p,thrown=a.state==='thrown';
  // Der zweite tatsächliche Luftkontakt über dem Gleis kann die Wache
  // weiter nach oben befördern. Die Figur wird dabei nicht zum Draht gezogen.
  if(!player&&p.juggle===a&&p.aerial&&p.state==='air'&&p.move?.hit.has(a)&&
      a.railLift!==p.move&&Math.abs(a.x-X)<.64&&canWire(r,a.z)){
    a.railLift=p.move;
    a.vy=Math.max(a.vy,Math.sqrt(Math.max(0,42*(H-1.16-a.y)))+.72);
  }
  if(player&&['jump','dodge'].includes(a.state))return;
  const upper=thrown?.96:player?1.54:1.47;
  if(Math.max(a.y,old.y)+upper<H||Math.min(a.y,old.y)>H+.16)return;
  if(boxEntry(old.x-X,old.y-H+upper/2,a.x-X,a.y-H+upper/2,a.radius+.045,upper/2)===null)return;
  railDamage(g,r,a,2,a.x>X?Math.PI/2:-Math.PI/2,player?12:90);
}
function release(r,g,dt){
  const c=r.captured;
  if(!c)return;
  const a=c.actor;
  c.left-=dt;
  const u=clamp(c.left/.52,0,1);
  // Beide Flügel schnappen kurz an der getroffenen Wache zusammen.
  r.door=1-.85*Math.sin(Math.PI*u);
  a.x=X-B-.23;a.z=r.z;a.y=track.base+.05;
  a.vx=a.vy=a.vz=0;
  if(c.left<=0||!g.enemies.includes(a)){
    r.door=1;r.captured=null;a.caught=null;
    a.x=X-B-a.radius-.19;a.vx=-5.4;a.vy=2.8;
    a.y=Math.max(a.y,g.floor.height(a));
    if(a.hp>0)state(a,'fall',.57);
  }
}

// Freigabe auf dieselbe Seite, wenn möglich. Direkt am Tor niemals von der
// Perronseite in die gesperrte Halle oder durch eine massive Seitenwand setzen.
function eject(g,r,a,side){
  const radius=a.radius||.4,original=a.z,gate=track.gate;
  for(const s of [side,-side]){
    const x=X+s*(B+radius+.055);
    for(const shift of [0,.36,-.36,.75,-.75,1.26,-1.26,1.9,-1.9,2.8,-2.8]){
      const z=clamp(original+shift,r.north+radius+.05,track.south-radius-.03);
      if(!g.floor.open&&(z-gate)*(original-gate)<0)continue;
      const pos={x,z,y:a.y};
      if(!g.floor.free(pos,radius))continue;
      a.x=x;a.z=z;a.y=Math.max(a.y,g.floor.height(a));
      if(a.vx*s<0)a.vx=0;
      return;
    }
  }
  a.x=X+side*(B+radius+.055);g.floor.resolve(a);
}
function contact(g,r,a,old,prior){
  if(!r.visible||a===r.captured?.actor||a.z>track.south+a.radius||a.z<r.north-a.radius)return;
  const rad=a.radius,dir=r.dir;
  const u=boxEntry(old.x-X,old.z-prior,a.x-X,a.z-r.z,B+rad,L+rad);
  if(u===null)return;
  const hitZ=old.z+(a.z-old.z)*u,local=hitZ-prior-(r.z-prior)*u;
  if(hitZ>track.south+.06||hitZ<r.north-.06)return;
  // Die Dachkante stoppt auch eine hohe Flugbahn, bevor sie den Fahrdraht erreicht.
  const side=(old.x<X||old.x===X&&a.x<=X)?-1:1;
  const front=moving(r)&&dir*local>L-.12&&Math.abs(r.speed)>.22;
  const player=a===g.player,thrown=a.state==='thrown';
  const thrownIn=thrown||['fall','stun','hurt'].includes(a.state)&&Math.hypot(a.vx,a.vz)>3.7;
  const possible=!a.boss&&a.hp>0&&!r.blocked.has(a)&&!(a.railSafe>g.time);
  const door=possible&&!player&&side<0&&thrownIn&&r.phase==='halt'&&r.door>.92&&!r.captured&&
    Math.abs(local)<track.door&&a.y<track.base+2.2;
  if(door){
    a.x=X-B-.23;a.z=r.z;
    railDamage(g,r,a,1,-Math.PI/2,88);
    r.blocked.add(a);r.captured={actor:a,left:.52};r.targets[1].active=false;
    if(a.hp>0)a.caught={o:{x:a.x,z:r.z,y:track.base},left:.6,yaw:-Math.PI/2,kick:6,lift:2.7};
    return;
  }
  if(possible&&(front||thrownIn||moving(r)&&Math.abs(r.speed)>.85)){
    r.blocked.add(a);
    const hazard=front?0:11;
    railDamage(g,r,a,hazard,side*Math.PI/2,player?(front?22:7):(front?130:thrownIn?65:18));
  }
  // Verletzungsfreiheit während einer Rolle ist keine Erlaubnis zum Durchqueren.
  eject(g,r,a,side);
}

// Beim Ausstossen folgt der ganze Körper der Seitenbewegung. Sonst würde
// das Becken hinter dem Wagen bleiben, während die Füsse schon am Perron sind.
function limbs(r,a,x,z){
  if(!a.rag||!r.visible)return;
  const dx=a.x-x,dz=a.z-z;
  const side=a.x<X?-1:1;
  for(const p of a.rag.points){
    p.x+=dx;p.z+=dz;
    if(p.y-p.radius>track.roof)continue;
    const across=B+p.radius-Math.abs(p.x-X),length=L+p.radius-Math.abs(p.z-r.z);
    if(across<=0||length<=0)continue;
    if(length<across){
      const s=p.z<r.z?-1:1;
      p.z=r.z+s*(L+p.radius);
      if(p.vz*s<0)p.vz=0;
    }else{
      p.x=X+side*(B+p.radius);
      if(p.vx*side<0)p.vx=0;
    }
    a.rag.contacts.wall++;
  }
}

export function tickRailway(g,dt){
  const r=g.railway;
  if(!r||g.challenge||g.phase!=='play'||!dt)return;
  if(g.time-r.last>.5)r.previous=new WeakMap();
  r.last=g.time;
  r.flash=Math.max(0,r.flash-dt);r.splash=Math.max(0,r.splash-dt);
  if(r.hat)r.hat.left-=dt;
  const prior=drive(g,r,dt);
  release(r,g,dt);
  targets(g,r);
  for(const a of [g.player,...g.enemies]){
    if(g.phase!=='play')break;
    if(a===r.captured?.actor)continue;
    const old=r.previous.get(a)||{x:a.x,y:a.y,z:a.z};
    if(dist(a,old)>3.5&&a.state!=='thrown')Object.assign(old,{x:a.x,y:a.y,z:a.z});
    if(a.hp>0||a.state==='dead'){
      const {x,z}=a;
      contact(g,r,a,old,prior);
      limbs(r,a,x,z);
      if(a!==r.captured?.actor&&a!==g.held)wireContact(g,r,a,old);
    }
    old.x=a.x;old.y=a.y;old.z=a.z;r.previous.set(a,old);
  }
  if(r.visible){
    for(const o of g.props){
      if(!o.flight||!o.active||Math.abs(o.z-r.z)>L+.25||Math.abs(o.x-X)>B+.36)continue;
      eject(g,r,o,o.x<X?-1:1);
    }
    g.shots=g.shots.filter(o=>o.y>track.roof||!occupied(r,o.z)||Math.abs(o.x-X)>B);
  }
}
