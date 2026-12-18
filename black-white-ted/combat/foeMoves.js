import {angle,clamp,dist,cone,state} from './rules.js';
import {ground} from '../levels/data.js';

const P=Math.PI;
// Abstand, Ausholen, Kontakte, Ende des gefährlichen Abschnitts, Erholung,
// Kraft. Die Abklingzeit beginnt erst nach der ungeschützten Erholung.
export const variants=[
  ['sweep','Bodensichel','Springen',0,2.37,.71,[.12],.26,.46,7],
  ['vault','Überschlag','Landefläche räumen',1.1,4.4,.83,[.47],.58,.43,8],
  ['wave','Wandernde Druckwelle','Über den Ring springen',2.1,5.5,.89,[.06],.79,.53,12],
  ['edge','Kantenschlag','Zur offenen Seite rollen',0,2.65,.77,[.13],.27,.5,9],
  ['lob','Bogenwurf','Landekreis verlassen',2.45,10,.88,[.76],.83,.51,10],
  ['riposte','Parade mit Rückschlag','Schwer brechen oder warten',0,2.85,.68,[.15],.27,.43,10],
  ['clamp','Klammergriff','Zur Seite ausweichen',0,2.7,.94,[.17],.32,.69,11],
  ['curve','Kurvenfahrt','Zur Innenseite treten',1.24,6.12,.86,[.11],.59,.46,9],
  ['feint','Finte mit Haken','Zweites Signal abwarten',0,2.4,.76,[.23],.34,.44,8],
  ['fault','Bodenriss','Seitlich treten',1.7,6.2,.92,[.16],.29,.61,14],
  ['highJump','Steilsprung','Zielkreis verlassen',2.05,5.95,.89,[.59],.69,.52,11],
  ['laserSweep','Laserschwenk','Springen oder Deckung nutzen',2.1,9.7,.88,[.09],.69,.58,8],
  ['returnCut','Rückschnitt','Beide Bahnen räumen',2.1,5.02,.94,[.07,.56],.94,.43,9],
  ['linkBeam','Verbindungsstrahl','Leitung durchqueren',0,8,.93,[.17,.71],.78,.46,0],
  ['flank','Flankenstich','Markierten Punkt verlassen',1.65,4.65,.82,[.48],.6,.48,10],
  ['mortar','Doppelmörser','Zwischen die Kreise laufen',2.85,8.3,.95,[.77,1.19],1.25,.61,12],
].map(([id,name,hint,min,reach,tell,beats,end,recovery,damage])=>({id,name,cue:name+' · '+hint,min,reach,tell,beats,end,recovery,damage}));

const snap=a=>({x:a.x,y:a.y,z:a.z});
export const line=(a,b,r,n)=>({kind:'line',...snap(a),x2:b.x,z2:b.z,r,n});
const circle=(a,r,n)=>({kind:'circle',...snap(a),r,n});
export function offset(a,yaw,d,side=0){
  const u=Math.sin(yaw),v=Math.cos(yaw);
  return {x:a.x+u*d+v*side,z:a.z+v*d-u*side,y:a.y};
}
export function segment(z,p){
  const dx=z.x2-z.x,dz=z.z2-z.z;
  const t=clamp(((p.x-z.x)*dx+(p.z-z.z)*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(p.x-z.x-dx*t,p.z-z.z-dz*t);
}
export function inside(z,p,margin=0){
  if(z.kind==='line')return segment(z,p)<=z.r+margin;
  const d=dist(z,p);
  if(d>z.r+margin||d<(z.inner||0)-margin)return false;
  return z.kind!=='arc'||Math.cos(angle(z,p)-z.yaw)>=Math.cos(z.half);
}
export function friendFor(g,e,range=8) {
  let best=null;
  for(const f of g.enemies){
    if(f===e||f.hp<=0||f.hp>=f.maxHp||f===g.held||f.state==='thrown'||f.caught)continue;
    if(dist(e,f)>range||Math.abs(f.y-e.y)>1.65||!g.floor.clear(e,f,.06))continue;
    if(!best||f.hp/f.maxHp<best.hp/best.maxHp)best=f;
  }
  return best;
}
export function heal(g,ally,n,tally){
  if(tally&&ally.hp<ally.maxHp)tally.healed++;
  ally.hp=Math.min(ally.maxHp,ally.hp+n);ally.reaction=null;ally.flash=.13;
  g.emit('prop',{...snap(ally),kind:'heal',name:'Reparatur'});
}
const point=(a,b,q)=>({x:a.x+(b.x-a.x)*q,z:a.z+(b.z-a.z)*q,y:a.y+(b.y-a.y)*q});
function missile(f,q){
  return {x:f.x+(f.x2-f.x)*q,z:f.z+(f.z2-f.z)*q,y:f.y+(f.y2-f.y)*q+4*f.h*q*(1-q)};
}
function obstacle(g,m){
  const floor=g.floor;
  if(floor.underpass(m)&&m.y>floor.bridge[4]-.57&&m.y<floor.bridge[4]+.22)return true;
  if(m.y<ground(g.level,m.x,m.z)+.09)return true;
  for(const r of floor.ramps){
    const t=(m.z-r.start)*r.side;
    if(t>0&&t<r.length&&Math.abs(m.x-r.cx)<r.w+.1&&m.y<floor.deckHeight(m)+.1)return true;
  }
  return floor.near(m).some(w=>(!floor.open||w!==g.plan.areaGate)&&
    Math.abs(w[0]-m.x)<w[2]*.5+.13&&Math.abs(w[1]-m.z)<w[3]*.5+.13&&m.y<ground(g.level,w[0],w[1])+w[4]+.12);
}
function flight(g,e,t,start,end,h){
  const f={...snap(e),y:e.y+1.42,x2:t.x,z2:t.z,y2:t.y+.24,h,start,end};
  for(let j=0;j<=64;j++)if(obstacle(g,missile(f,j/64)))return null;
  return f;
}
function clearPath(g,e,pts,jump=0){
  const floor=g.floor;
  let a=pts[0];
  for(let j=1;j<pts.length;j++){
    const b=pts[j];
    b.y=floor.height(b);
    if(!floor.free(b,e.radius+.04)||Math.abs(a.y-b.y)>1.22||!floor.clear(a,b,e.radius*.91))return false;
    if(jump)for(let n=0;n<=16;n++){
      const p=point(a,b,n/16),q=(j-1+n/16)/(pts.length-1);
      if(floor.underpass(p)&&!floor.elevated(p)&&p.y+jump*4*q*(1-q)+2.12>floor.bridge[4]-.25)return false;
    }
    a=b;
  }
  return !g.enemies.some(o=>o!==e&&o.hp>0&&dist(o,a)<e.radius+o.radius&&Math.abs(o.y-a.y)<1.7);
}
function approach(g,e,f,side){
  const {origin:a,target:b,yaw,d}=f;
  const mid=offset(a,yaw,d*.51,side*Math.min(1.48,.48*d));mid.y=(a.y+b.y)*.5;
  let path,jump=0;
  switch(e.type){
    case 1:path=[a,mid,offset(b,yaw,.08,side*1.08)];jump=1.3;break;
    case 7:{
      const end=offset(b,yaw,.51,-side*.54);
      path=[a];
      for(let k=1;k<=6;k++){
        const q=k/6,loc=point(a,end,q);
        path.push(offset(loc,yaw,0,side*1.47*Math.sin(q*P)));
      }
      break;
    }
    case 10:path=[a,point(a,b,.5),offset(b,yaw,-.24)];jump=2.28;break;
    case 12:path=[a,offset(b,yaw,.86,side*.42),snap(a)];break;
    case 14:path=[a,mid,offset(b,yaw,-.26,side*.92)];break;
  }
  if(!clearPath(g,e,path,jump))return false;
  f.side=side;f.path=path;f.jump=jump;
  const end=path.at(-1);
  if(e.type===7||e.type===12){
    f.zones=path.slice(1).map((v,k)=>line(path[k],v,e.type===7?.82:.87,e.type===12?k+1:undefined));
  }else{
    f.zones=[circle(e.type===10?b:end,e.type===1?1.62:e.type===10?1.57:1.46)];
  }
  return true;
}

export function buildVariant(g,e,forced=false){
  const p=g.player,s=variants[e.type],floor=g.floor,d=dist(e,p),yaw=angle(e,p);
  const side=e.slot||1,clear=floor.clear(e,p,.05),ally=e.type===13?friendFor(g,e):null;
  if(e.type===13?!ally:(d<s.min-1e-6||d>s.reach+1e-6||Math.abs(floor.height(e)-floor.height(p))>1.75))return null;
  if(!clear&&![4,13,15].includes(e.type))return null;
  const obs=g.observed||{},lateral=Math.abs((obs.dx||0)*Math.cos(yaw)-(obs.dz||0)*Math.sin(yaw));
  const retreat=(obs.dx||0)*Math.sin(yaw)+(obs.dz||0)*Math.cos(yaw);
  if(!forced){
    switch(e.type){
      case 0:if((e.nearTime||0)<.48)return null;break;
      case 1:if(p.state!=='block'||cone(p,e)<.36)return null;break;
      case 3:if(!(e.shieldUntil>g.time))return null;break;
      case 4:
        // Über niedrige Deckung zielen oder einen ruhenden Gegner nach
        // einem geraden Wurf mit der langsameren Bogenbahn überraschen.
        if(clear&&(obs.still||0)<.28)return null;
        break;
      case 5:if(!(e.quickUntil>g.time))return null;break;
      case 6:if((obs.guard||0)<.44||cone(p,e)<.23)return null;break;
      case 10:if(retreat<.67)return null;break;
      case 11:if(lateral<.75)return null;break;
    }
  }
  const a=snap(e),b=snap(p);
  a.y=floor.height(e);b.y=floor.height(p);
  const f={origin:a,target:b,yaw,side,d,zones:[],beats:s.beats.slice()};
  const arc=(r,half,turn=0)=>({...a,kind:'arc',r,yaw:yaw+turn,half});
  switch(e.type){
    case 0:f.zones=[arc(s.reach,1.72)];break;
    case 1:case 7:case 10:case 12:case 14:
      if(!approach(g,e,f,side)&&!approach(g,e,f,-side))return null;
      break;
    case 2:f.zones=[{...a,kind:'ring',inner:.28,r:5.86}];break;
    case 3:f.zones=[arc(s.reach,.94,side*.66)];break;
    case 4:case 15:{
      const lob=e.type===4;
      f.zones=[circle(b,lob?1.47:1.02,lob?undefined:1)];
      const first=flight(g,e,b,.08,s.beats[0],lob?2.08:3.05);
      if(!first)return null;
      f.flight=[first];
      if(!lob){
        for(const dir of [side,-side]){
          const other=offset(b,yaw,0,dir*3.6);
          other.y=floor.height(other);
          if(!floor.free(other,.29)||Math.abs(other.y-b.y)>1.4||!floor.clear(b,other,.16))continue;
          const second=flight(g,e,other,.32,s.beats[1],3.28);
          if(!second)continue;
          f.flight.push(second);f.zones.push(circle(other,1.02,2));f.side=dir;break;
        }
        if(f.flight.length<2)return null;
      }
      break;
    }
    case 5:f.zones=[arc(s.reach,.97)];break;
    case 6:f.zones=[arc(s.reach,.56)];break;
    case 8:f.zones=[arc(s.reach,1.37,side*.5)];break;
    case 9:{
      const end=offset(a,yaw,Math.min(d+.52,s.reach));
      if(!floor.clear(a,b,.2))return null;
      f.zones=[line(a,end,.67)];break;
    }
    case 11:f.zones=[arc(s.reach,.61)];break;
    case 13:f.allyId=ally.id;f.zones=[line(e,ally,.48)];break;
  }
  return f;
}

function move(g,e,f,s,t){
  let q=0;
  if(e.type===12){
    if(t<.48)q=clamp(t/.43,0,1);
    else q=1+clamp((t-.52)/.42,0,1);
  }else q=clamp(t/(e.type===7?s.end:s.beats[0]),0,1)*(f.path.length-1);
  const i=Math.min(Math.floor(q),f.path.length-2),dest=point(f.path[i],f.path[i+1],q-i);
  dest.y=g.floor.height(dest);
  // Ein Tor oder ein neuer Versatz kann eine angezeigte Bahn noch versperren.
  const floor=g.floor,prev={x:e.x,z:e.z,y:floor.height(e)};
  if(!floor.free(dest,e.radius*.91)||!floor.clear(prev,dest,e.radius*.84)||dist(prev,dest)>.98){
    f.stopped=true;return;
  }
  e.x=dest.x;e.z=dest.z;e.y=dest.y;e.vx=e.vy=e.vz=0;
  if(f.jump){
    const air=q/(f.path.length-1);
    e.y+=f.jump*4*air*(1-air);
  }
  if(q<f.path.length-1)e.yaw=angle(f.path[i],f.path[i+1]);
  else e.yaw=angle(e,f.target);
}
function interrupted(g,e,f) {
  const a=g.enemies.find(o=>o.id===f.allyId);
  if(!a||a===g.held||a.hp<=0||a.state==='thrown'||a.caught||dist(e,a)>8.1||Math.abs(e.y-a.y)>1.65||!g.floor.clear(e,a,.07))return true;
  e.yaw=angle(e,a);
  f.zones[0]=line(e,a,.48);
  return segment(f.zones[0],g.player)<.53&&Math.abs(g.player.y-e.y)<1.75&&g.floor.clear(e,g.player);
}

export function cutBeam(g,e){
  if(e.variant!=='linkBeam'||e.plan.cut)return false;
  if(!interrupted(g,e,e.plan))return false;
  e.plan.cut=true;e.plan.zones=[];
  return true;
}

export function advanceShells(g,dt){
  if(!g.shells?.length)return;
  for(let i=g.shells.length-1;i>=0;i--){
    const shell=g.shells[i],{flight:f,zone,owner}=shell;
    shell.life-=dt;
    Object.assign(shell,missile(f,clamp(1-shell.life/(f.end-f.start),0,1)));
    const blocked=obstacle(g,shell);
    if(shell.life>0&&!blocked)continue;
    g.shells.splice(i,1);
    const p=g.player;
    if(!blocked&&inside(zone,p)&&Math.abs(zone.y-p.y)<.93&&g.floor.clear(zone,p,.04))
      shell.impact(g,owner,shell.power,angle(zone,p),false,shell.tally);
  }
}

export function startVariant(e){
  const s=variants[e.type];
  state(e,'attack',s.end+s.recovery);
  e.active=s.beats[0];e.end=s.end;e.fired=false;
  if(e.plan.flight)e.active=e.plan.flight[0].start;
}

export function stepVariant(g,e,damage){
  const s=variants[e.type],f=e.plan,p=g.player,t=e.t;
  if(e.type===11&&t>e.end){
    const sink=clamp((t-e.end)/.18,0,1);
    e.y=g.floor.height(e)+.84-.73*sink;
  }
  if(t>=e.duration){
    state(e,'idle');e.cooldown=(.83+g.random()*.43)*[1.07,1,.88,.78][g.difficulty];
    e.variant=null;e.plan=null;e.booking=null;
    return;
  }
  if(t>e.end||f.stopped||f.cut)return;
  if(f.path)move(g,e,f,s,t);
  if(f.stopped)return;
  if(f.flight){
    for(let i=0;i<f.flight.length;i++){
      const arc=f.flight[i];
      if(t<arc.start||arc.sent)continue;
      arc.sent=true;
      (g.shells??=[]).push({...missile(arc,0),life:arc.end-arc.start,
        owner:e,zone:f.zones[i],flight:arc,impact:damage,power:s.damage,tally:e.tally});
    }
    return;
  }
  if(e.type===13){
    if(cutBeam(g,e))return;
    const j=f.pulse||0;
    if(j<f.beats.length&&t>=f.beats[j]){
      heal(g,g.enemies.find(o=>o.id===f.allyId),9,e.tally);f.pulse=j+1;
    }
    return;
  }
  if(t<e.active)return;
  const k=clamp((t-e.active)/(e.end-e.active),0,1);
  if(e.type===2){
    const r=.35+5.53*k;
    f.zones=[{...f.origin,kind:'ring',r,inner:Math.max(0,r-.61)}];
  }
  if(e.type===11){
    const yaw=f.yaw+f.side*(k-.5)*1.22;
    const from={...f.origin,y:f.origin.y+.66};
    f.zones=[line(from,offset(from,yaw,s.reach),.42)];e.yaw=yaw;
  }
  if(e.type===5&&!f.parried)return;
  if(e.type===12&&t>.44&&t<f.beats[1])return;
  const second=e.type===12&&t>=f.beats[1],tag=second?'again':'first';
  if(f[tag])return;
  const through=g.floor.height(p)-p.y;
  if([0,2,9,10,11].includes(e.type)&&through<-(e.type===11?.65:.44))return;
  if(Math.abs(g.floor.height(e)-g.floor.height(p))>1.75||!g.floor.clear(e,p,.04))return;
  const contact=e.type===7||e.type===12?dist(p,e)<1.18&&inside(f.zones[e.type===12?+second:Math.min(5,Math.floor(t/e.end*6))],p,.2)
    :inside(f.zones[0],p);
  if(!contact||Math.abs(p.y-e.y)>(e.type===11?2.1:1.62))return;
  f[tag]=true;e.fired=true;
  damage(g,e,s.damage,angle(e,p),e.type===6);
}
