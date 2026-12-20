import {ground} from '../levels/data.js';
import {clamp,cone,dist,state} from './rules.js';

// Links und rechts der Hauptachse. Der direkte Weg zwischen Tor und
// Bossstart bleibt auch bei zwei unversehrten Seitenwänden benutzbar.
const layouts=[
 ['Tramblende',[-5,-20.5,.58,3.7,1.88],[4.2,-18.6,.58,4.3,1.88]],
 ['Kranblech',[-2.3,-18.6,.65,4,2.18],[8.1,-18.6,.65,3.8,2.18]],
 ['Schranke',[-6.1,-27.5,.52,4,1.55],[0,-27.1,.52,4,1.55]],
 ['Kassenbarriere',[-13,-17.5,.72,3.3,1.79],[-7.5,-16.6,.72,3.2,1.79]],
 ['Manege',[-1.3,-20.9,.63,4.3,1.84],[5,-19.1,.63,4.3,1.84]],
 ['Zellengitter',[4,-24.3,.51,4.1,2.19],[9.3,-23.7,.51,3.55,2.19]],
 ['Kühlwand',[-8.75,-17.5,.66,4.1,2.07],[-3,-18.2,.66,4.1,2.07]],
 ['Sendewand',[-2.9,-19,.54,4.3,2.21],[2.9,-20,.54,4.3,2.21]],
];
// Zusätzliche Geräte werden nur der Story angehängt. Die ursprünglichen
// Indizes bleiben für Aufträge, Training und beide Nebenaufgaben stabil.
export function prepareDevices(g){
 const f=g.floor;
 g.chainChoice=null;f.machines=g.props;
 if(g.mode!=='story')return;
 const support=[
  null,null,[23,.6,-15.1,'spring'],[32,-13.7,-5.7,'jaws'],null,
  [41,4.5,-12,'fan'],[14,-3.5,-6.8,'press'],[53,-4,-8.25,'screen']
 ][g.level];
 if(support){
  const [type,x,z,trapStyle]=support,[u,v]=g.plan.areaGate;
  g.item({kind:'prop',type,x,z,trap:true,trapStyle,mountYaw:Math.atan2(u-x,v+5.6-z)});
 }
 if(g.level===6)g.item({kind:'prop',type:13,x:-12.8,z:-16.6});
}
export function coverFor(level){
 const row=layouts[level];
 if(!row)return [];
 return row.slice(1).map((wall,i)=>({
  name:row[0],wall,bit:1<<i,index:i,x:wall[0],z:wall[1],y:ground(level,wall[0],wall[1]),
  active:!i,broken:false,opening:0,lit:0
 }));
}
export function coverDistance(c,p){
 const [x,z,w,d]=c.wall;
 return Math.hypot(Math.max(0,Math.abs(p.x-x)-w/2),Math.max(0,Math.abs(p.z-z)-d/2));
}
const clampToWall=(c,p)=>({x:clamp(p.x,c.x-c.wall[2]*.5,c.x+c.wall[2]*.5),
 z:clamp(p.z,c.z-c.wall[3]*.5,c.z+c.wall[3]*.5),y:c.y});
function impact(g,c){
 for(const a of [g.player,...g.enemies]){
  if(!a.hp||g.held===a||Math.abs(a.y-c.y)>1.8)continue;
  if(coverDistance(c,a)>a.radius+.16)continue;
  // Für Würfe meldet Floor.resolve den echten Eintritt mit c.struck.
  // Ein Auslösen im Vorfeld würde die Blende vor dem Aufprall entfernen.
  if(a.state==='thrown')continue;
  if(a.boss&&a.rush&&a.state==='attack'||Math.hypot(a.vx,a.vz)>9.3)return true;
 }
 return g.props.some(o=>o.flight>0&&Math.abs(o.y-c.y)<1.7&&coverDistance(c,o)<(o.radius||.52)+.19);
}

// Nur visuelle Teile mit begrenzter Lebenszeit. Sie erzeugen keine weiteren
// Treffer, lösen keine Maschinen aus und blockieren keine Wege.
export function scatter(g,a,count,style='panel',owner=null){
 const pieces=g.floor.fragments;
 if(!pieces)return;
 const turn=(a.x+a.z)*1.42;
 for(let k=0;k<count;k++){
  const phi=k*2.399+turn,v=2.4+(k%5)*.89,dx=Math.sin(phi),dz=Math.cos(phi);
  const q={x:a.x+dx*.24,y:a.y+.48+.21*(k%4),z:a.z+dz*.24,vx:v*dx,vy:1.65+(k%6)*.71,vz:v*dz,
   life:1.14+(k%7)*.19,radius:.082+.029*(k%3),spin:turn+k,style,owner,colour:k%3,deflections:0};
  if(pieces.length===54)pieces.shift();
  pieces.push(q);
 }
}
function stepPieces(g,dt){
 const parts=g.floor.fragments;
 if(!parts.length)return;
 const steps=Math.min(6,Math.ceil(dt*100)),slice=dt/(steps||1);
 for(let i=parts.length-1;i>=0;i--){
  const d=parts[i];
  d.life-=dt;
  if(d.life<=0){parts.splice(i,1);continue;}
  for(let k=0;k<steps;k++){
   const r=d.radius;
   d.x+=d.vx*slice;d.z+=d.vz*slice;d.y+=(d.vy-=17.6*slice)*slice;
   const old=d.y;
   if(g.floor.resolve(d,.58))d.deflections++;
   if(d.y>old+.00001){d.vy=Math.abs(d.vy)*.39;d.vx*=.83;d.vz*=.83;}
   if(g.floor.underpass(d)&&d.y<g.floor.bridge[4]-.25&&d.y+2*r>g.floor.bridge[4]-.43){
    d.y=g.floor.bridge[4]-.43-2*r;d.vy=-Math.abs(d.vy)*.57;
   }
   for(let n=-1;n<g.enemies.length;n++){
    const a=n<0?g.player:g.enemies[n];
    if(d.owner===a||!a.hp||d.y>a.y+2||d.y+2*r<a.y)continue;
    const length=a.radius+r,dx=d.x-a.x,dz=d.z-a.z;
    if(dx*dx+dz*dz>=length*length)continue;
    const len=Math.hypot(dx,dz)||1,nx=dx/len,nz=dz/len,kick=nx*d.vx+nz*d.vz;
    d.x=a.x+nx*length;d.z=a.z+nz*length;
    if(kick<0){d.vx-=1.63*kick*nx;d.vz-=1.63*kick*nz;d.deflections++;}
   }
   d.spin+=slice*(2+Math.hypot(d.vx,d.vy,d.vz));
  }
 }
}
export function smash(g,c,reason='hit'){
 if(!c?.active||c.broken)return false;
 c.broken=true;c.active=false;c.opening=0;c.lit=.3;
 g.floor.broken|=c.bit;
 g.floor.rebuild();
 scatter(g,c,12);
 g.emit('coverBreak',{name:c.name,x:c.x,y:c.y+.68,z:c.z,level:g.level,phase:g.boss?.phase||0,reason});
 return true;
}
export function hitCover(g,p,m){
 if(!m||m.wallHit||g.challenge||!['heavy','charged','special','finish','plunge','route'].includes(m.name))return;
 for(const c of g.floor.cover){
  if(!c.active||Math.abs(p.y-c.y)>2.15||coverDistance(c,p)>Math.min(4.6,m.reach||2.25))continue;
  const q=clampToWall(c,p),d=dist(p,q);
  if(cone(p,q)<(m.arc??.06))continue;
  if(d>.01){
   q.x+=(p.x-q.x)*.09/d;q.z+=(p.z-q.z)*.09/d;
   if(!g.floor.clear(p,q))continue;
  }
  if(smash(g,c)){m.wallHit=true;return;}
 }
}

function shift(f,side){
 f.side=side;
 for(const c of f.cover)c.opening=!c.broken&&c.active!==(c.index===side)?.74:0;
}
export function operate(g,o){
 if(!g.boss||g.boss.phase<2)return;
 const f=g.floor;
 if(g.level===4&&o.type===33)shift(f,1-f.side);
 if(g.level===5&&o.type===37)f.backwards=!f.backwards;
 if(g.level===6&&o.type===13)f.backwards=!f.backwards;
}
// Zwei getrennte Förderbänder. Blocken bremst, abspringen löst den Kontakt.
export function conveyor(g,actor){
 const [x,z]=g.plan.gate;
 if(g.level!==6||g.boss?.phase!==2||Math.abs(actor.x-x)>6.2)return 0;
 const dz=actor.z-z;
 if(Math.abs(Math.abs(dz)-2.24)>.73)return 0;
 return Math.sign(dz)*(g.floor.backwards?-1:1);
}
function transport(g,dt){
 for(const a of [g.player,...g.enemies,...g.floor.fragments]){
  const dir=conveyor(g,a);
  if(!dir||a===g.held||a.state==='dodge'||a.vy>0||a.y>g.floor.height(a)+.12)continue;
  a.vx+=dir*dt*(a.state==='block'?2.7:9.4);
 }
}
// Eine betäubte Wache pro Storyduell. Sie bleibt greifbar, hat keine
// Angriffsfreigabe und gehört weder zur automatischen Zielwahl noch zum
// Körperabstand des Bosses. Die Seite mit direktem Wurfweg hat Vorrang.
function chance(g){
 const f=g.floor,p=g.player,b=g.boss;
 if(f.gift||!b||b.hp<=0||b.phase<2||g.mode!=='story')return;
 let best=Infinity,spot;
 for(const o of g.props){
  if(!o.trap||!o.active||o.cooldown||o.z>=g.plan.areaGate[1])continue;
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,q={x:o.x+Math.sin(a)*3.6,z:o.z+Math.cos(a)*3.6};
   q.y=f.height(q);
   if(dist(q,b)<2.65||dist(q,p)<1.9||Math.abs(o.y-q.y)>1.1)continue;
   if(!f.free(q,.6)||!f.clear(q,o,.47))continue;
   // Auch der Wurf aus der Hand muss nach dem Blendenwechsel frei sein.
   if(f.cover.some(c=>c.opening>0&&(coverDistance(c,q)<1||
     !c.active&&f.wallBetween(q,o,.78,c.wall))))continue;
   if(g.props.some(v=>v.active&&dist(q,v)<1.64))continue;
   const cost=dist(q,p)+(f.clear(p,q,.1)?0:8)+(cone(p,q)<.08?3:0);
   if(cost<best){spot=q;best=cost;}
  }
 }
 if(!spot)return;
 const e=g.spawn(0,[spot.x,spot.z]);
 Object.assign(e,{drill:'hold',gift:true,name:'Wurfchance',hp:16,maxHp:16});
 state(e,'stun');f.gift=e;
 g.emit('district',{name:'Wurfchance · Wache am Pfeil greifen!'});
}
export function scenery(g,dt){
 const f=g.floor;
 f.machines=g.props;
 stepPieces(g,dt);
 if(g.challenge)return;
 const phase=g.boss?.phase||0;
 if(phase!==f.coverPhase){
  f.coverPhase=phase;
  if(phase>=2){
   f.backwards=!!g.district?.diverted;
   // Das eingerastete Rad lässt je nach gewähltem Zugang den jeweils
   // anderen Sektor offen. Ein erneuter Treffer dreht die Wahl um.
   const side=phase===3?-1:g.level===4&&f.backwards&&g.district.route==='high'?0:1;
   shift(f,side);
   if(g.level===0&&f.backwards&&f.cover[1].opening)f.cover[1].opening=4.5;
  }else if(!phase&&f.side!=null){
   f.side=null;f.restoreCover(f.broken);
  }
 }
 if(g.level===6&&phase===2)transport(g,dt);
 chance(g);
 for(const c of f.cover){
  if(c.lit>0)c.lit=Math.max(0,c.lit-dt);
  if(c.active&&(c.struck||impact(g,c))){smash(g,c,'impact');continue;}
  if(c.opening<=0)continue;
  c.opening=Math.max(0,c.opening-dt);
  if(c.opening>0)continue;
  if(c.active){
   if(g.level===4){c.active=false;f.rebuild();}
   else smash(g,c,'phase');
   continue;
  }
  if(phase!==2||c.broken||f.side!==c.index)continue;
  if([g.player,...g.enemies].some(o=>o.hp>0&&Math.abs(o.y-c.y)<2.1&&coverDistance(c,o)<o.radius+.5)){
   c.opening=.16;continue;
  }
  c.active=true;f.rebuild();
 }
}
