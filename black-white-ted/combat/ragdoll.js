// Positionsbasierte Dynamik in Weltkoordinaten. Das Spiel behält den Schwerpunkt
// für Treffer und Laufwege. Die Glieder haben eigene Masse, Impulse und Kontakte.
import {dist,clamp} from './rules.js'
import {scatter} from './scenery.js'
import {proportions,shoulder,clavicle,arm,forearm,thigh,shin,hip} from '../characters/dimensions.js'

const {sin,cos,sqrt,hypot,abs,min,max}=Math
const active=new Set(['fall','dead','thrown'])
const separation=(p,q)=>hypot(p.x-q.x,p.y-q.y,p.z-q.z)
const MAX_DOLLS=4, REACH=14
const move=(p,x,y,z)=>{p.x+=x;p.y+=y;p.z+=z}

function create(e,dt){
  const [w,h]=proportions(e.type)
  const c=cos(e.yaw),s=sin(e.yaw)
  const force=1/sqrt(max(.55,e.mass||1)),speed=hypot(e.vx,e.vz)
  const dx=speed>.01?e.vx/speed:-s,dz=speed>.01?e.vz/speed:-c
  const spin=clamp((2.1+speed*.37)*force,1.5,8.2)
  // Die erste Gliederpose behält die Neigung aus dem Griff bzw. vom
  // Ausstoss. Der Schwerpunkt des Handwurfs hat diesen Schritt schon hinter sich.
  const hand=e.state==='thrown'&&e.trapChain===0&&!e.pushed
  const eject=e.trapChain&&e.reaction?.eject
  const tilt=eject==='fan'?.94:eject==='spring'?.57:hand?.36:0
  const back=hand&&e.t<=dt+.0001?dt:0
  const points=[],links=[],braces=[],limits=[],pairs=[]
  function point(x,y,z,radius,mass){
    if(tilt){
      const dy=y-.88
      y=.88+dy*cos(tilt)-z*sin(tilt)
      z=dy*sin(tilt)+z*cos(tilt)
    }
    x*=w; y*=h; z*=h
    // Die Füsse bleiben bei einem Schlag zurück, Kopf und Schultern eilen voraus.
    const kick=(y-.71*h)*spin
    points.push({x:e.x-e.vx*back+c*x+s*z,y:e.y-e.vy*back+y,z:e.z-e.vz*back-s*x+c*z,radius:radius*h,
      weight:1/mass,vx:e.vx+kick*dx,vy:e.vy-(x*.91+z*.4)*spin,vz:e.vz+kick*dz})
  }
  point(0,.88,0,.19,5.2)
  point(0,.88+clavicle,0,.222,4.6)
  point(0,1.759,.041,.219,2.1)
  for(const a of [-1,1]){
    point(a*shoulder,1.429,0,.146,1.4)
    point(a*(shoulder+.055),1.429-arm+.009,.049,.111,.86)
    point(a*(shoulder+.08),1.429-arm-forearm+.078,.247,.128,.68)
  }
  for(const a of [-1,1]){
    point(a*hip,.88,0,.119,1.9)
    point(a*(hip+.025),.88-thigh+.006,.058,.122,1.34)
    point(a*(hip+.055),.88-thigh-shin+.019,.011,.151,.89)
  }
  function link(i,j,radius,length=separation(points[i],points[j])){
    links.push({i,j,radius:radius*h,length})
  }
  link(0,1,.212);link(1,2,.146)
  for(const i of [3,6]){
    link(1,i,.131);link(i,i+1,.113,arm*h);link(i+1,i+2,.106,forearm*h)
  }
  for(const i of [9,12]){
    link(0,i,.12);link(i,i+1,.109,thigh*h);link(i+1,i+2,.1,shin*h)
  }
  // Zwei Dreiecke bestimmen Schulterlinie und Becken. Diagonalen begrenzen Torsion.
  for(const [i,j] of [[3,6],[9,12],[0,3],[0,6],[1,9],[1,12],[3,9],[6,12],[3,12],[6,9]]){
    braces.push({i,j,length:separation(points[i],points[j])})
  }
  // Gelenkwinkel über den Kosinussatz. Winkel am mittleren Punkt, 180° = gestreckt.
  function limit(i,j,k,low,high){
    const length=(n,m)=>links.find(l=>l.i===n&&l.j===m||l.i===m&&l.j===n).length
    const a=length(i,j),b=length(j,k)
    const span=angle=>sqrt(a*a+b*b-2*a*b*cos(Math.PI*angle/180))
    limits.push({i,j,k,low:span(low),high:span(high)})
  }
  limit(0,1,2,117,179)
  for(const i of [3,6]){
    limit(1,i,i+1,39,163)
    limit(i,i+1,i+2,28,172)
  }
  for(const i of [9,12]){
    limit(0,i,i+1,58,141)
    limit(i,i+1,i+2,34,176)
  }
  // Nicht benachbarte distale Körper dürfen nicht durcheinander schlagen.
  for(const i of [4,5,7,8,10,11,13,14]){
    for(let j=0;j<points.length;j++){
      if(j===i||j===i-1||j===i+1||j>i&&[4,5,7,8,10,11,13,14].includes(j))continue
      const bound=(points[i].radius+points[j].radius)*.89
      if(separation(points[i],points[j])>=bound)pairs.push({i,j,bound})
    }
  }
  return {points,links,braces,limits,pairs,h,age:0,nearby:[],sample:{},cooldown:0,
    contacts:{floor:0,wall:0,body:0,self:0},maxImpact:0}
}

// Eine Längenkorrektur wird im Verhältnis der inversen Massen verteilt.
function constrain(p,q,lo,hi,stiffness=1){
  const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z,d2=x*x+y*y+z*z
  if(d2<1e-12||d2>=lo*lo&&d2<=hi*hi)return false
  const d=sqrt(d2),k=(d-clamp(d,lo,hi))*stiffness/(d*(p.weight+q.weight))
  move(p,x*k*p.weight,y*k*p.weight,z*k*p.weight)
  move(q,-x*k*q.weight,-y*k*q.weight,-z*k*q.weight)
  return true
}

// Die normale Kollision wird auf eine Kugel am Gelenk oder in der Segmentmitte
// angewandt. Die Schiene wird dabei durch zwei Endkugeln und den Mittelkontakt gestützt.
function contact(g,r,p,q,radius){
  const x=q?(p.x+q.x)*.5:p.x,y=q?(p.y+q.y)*.5:p.y,z=q?(p.z+q.z)*.5:p.z
  const v=r.sample
  v.x=x;v.y=y-radius;v.z=z;v.radius=radius;v.vx=0;v.vz=0
  let touched=false
  if(r.below&&g.floor.underpass(v)&&v.y+2*radius>g.floor.bridge[4]-.43){
    v.y=g.floor.bridge[4]-.43-2*radius
    r.contacts.wall++;touched=true
  }
  if(g.floor.resolve(v)){
    r.contacts.wall++
    touched=true
  }
  v.y+=radius
  if(v.y>y+1e-6){
    r.contacts.floor++
    r.maxImpact=max(r.maxImpact,-p.vy,q?-q.vy:0)
    p.ground=true
    if(q)q.ground=true
    touched=true
  }
  for(const other of r.nearby){
    const rr=other.radius+radius
    if(abs(v.x-other.x)>=rr||abs(v.z-other.z)>=rr)continue
    // Kapsel eines stehenden Gegners oder Kugel eines anderen losen Glieds.
    const dy=v.y-clamp(v.y,other.bottom,other.top)
    let dx=v.x-other.x,dz=v.z-other.z,d=dx*dx+dy*dy+dz*dz
    if(d>=rr*rr)continue
    if(d<1e-10){dx=.001;dz=0;d=1e-6}
    const k=(rr/sqrt(d)-1)*.93
    move(v,dx*k,dy*k,dz*k)
    r.contacts.body++
    touched=true
  }
  if(!touched)return
  const sx=v.x-x,sy=v.y-y,sz=v.z-z
  if(!q)move(p,sx,sy,sz)
  else {
    const ratio=2*p.weight/(p.weight+q.weight)
    move(p,sx*ratio,sy*ratio,sz*ratio)
    move(q,sx*(2-ratio),sy*(2-ratio),sz*(2-ratio))
  }
}

function collect(g,e,r){
  let n=0
  function add(x,z,bottom,top,radius){
    const collider=r.nearby[n]??={}
    collider.x=x;collider.z=z;collider.bottom=bottom;collider.top=top;collider.radius=radius
    n++
  }
  for(let i=-1;i<g.enemies.length;i++){
    const enemy=i<0?g.player:g.enemies[i]
    if(enemy===e||dist(enemy,e)>3.7)continue
    if(enemy.rag){
      for(const part of enemy.rag.points)add(part.x,part.z,part.y,part.y,part.radius)
    }else if(enemy.hp>0){
      const radius=enemy.radius*.88
      add(enemy.x,enemy.z,enemy.y+radius,enemy.y+(enemy.boss?2.45:1.36),radius)
    }
  }
  r.below=e.y<g.floor.bridge[4]-.23
  // Die Mitte ist der Einwurf. Seitenholme, Rollen und Plattform ausserhalb
  // davon dürfen den Körper ablenken, auch wenn der Torso schon vorbeifliegt.
  for(const o of g.floor.machines){
    if(!o.trap||!o.active||o.wreck||abs(e.x-o.x)>3.4||abs(e.z-o.z)>3.4||abs(e.y-o.y)>2.6)continue
    const c=cos(o.mountYaw||0),s=sin(o.mountYaw||0),h=o.trapStyle==='spring'?.43:o.trapStyle==='jaws'?1.08:2.23
    for(const a of [-.84,.84])add(o.x+c*a-s*.14,o.z-s*a-c*.14,o.y+.18,o.y+h-.16,.17)
    if(o.trapStyle==='spring')add(o.x,o.z,o.y+.17,o.y+.29,.26)
  }
  r.nearby.length=n
}

function step(g,e,r,dt){
  const pts=r.points
  for(const p of pts){
    p.ox=p.x;p.oy=p.y;p.oz=p.z;p.ground=false
    p.vy-=22*dt
    move(p,p.vx*dt,p.vy*dt,p.vz*dt)
  }
  // Im Flug bleibt der ausgehandelte Trefferkörper massgebend. Das Becken
  // nähert sich ihm weich. Auf dem Boden kann der Oberkörper seitlich ausrollen.
  const pel=pts[0],flying=e.state==='thrown'||e.y>g.floor.height(e)+.14
  const maxOffset=flying?.25:.74,dx=e.x-pel.x,dz=e.z-pel.z
  const excess=max(0,1-maxOffset/(hypot(dx,dz)||1))
  move(pel,dx*excess,flying?(e.y+.68*r.h-pel.y)*min(.45,dt*22):0,dz*excess)
  for(let iteration=0;iteration<6;iteration++){
    for(const l of r.links)constrain(pts[l.i],pts[l.j],l.length,l.length)
    for(const l of r.braces)constrain(pts[l.i],pts[l.j],l.length,l.length,.8)
    for(const l of r.limits)constrain(pts[l.i],pts[l.k],l.low,l.high)
    for(const l of r.pairs)if(constrain(pts[l.i],pts[l.j],l.bound,Infinity,.76))r.contacts.self++
    if(iteration===1||iteration===5){
      for(const l of r.links)contact(g,r,pts[l.i],pts[l.j],l.radius)
      for(const p of pts)contact(g,r,p,null,p.radius)
    }
  }
  for(const p of pts){
    const drag=p.ground?Math.exp(-dt*11):Math.exp(-dt*.73)
    p.vx=clamp((p.x-p.ox)*drag/dt,-26,26)
    p.vz=clamp((p.z-p.oz)*drag/dt,-26,26)
    p.vy=clamp((p.y-p.oy)*.997/dt,-18,13)
    if(p.ground)p.vy=max(0,-p.vy*.17)
  }
}

export function ragdoll(g,e,dt){
  if(e.machine||e.caught&&e.hp>0){e.rag=null;return}
  if(e.state==='dead'&&!e.boss&&!e.scattered){
    e.scattered=true
    const robot=[5,6,9,11,15].includes(e.type)
    scatter(g,e,robot?6:2,robot?'steel':'kit',e)
  }
  // Die Drohne hat keine Gliedmassen, die Senderchefs haben eigene Abgänge.
  if(e.boss||e.type===11||!active.has(e.state)||dist(e,g.player)>REACH){e.rag=null;return}
  if(!(dt>0))return
  if(!e.rag){
    if(g.enemies.filter(other=>other.rag).length>=MAX_DOLLS)return
    e.rag=create(e,dt)
  }
  const r=e.rag
  r.age+=dt;r.cooldown-=dt;r.maxImpact=0
  collect(g,e,r)
  const slices=min(4,Math.ceil(dt*120))
  for(let j=0;j<slices;j++)step(g,e,r,min(dt/slices,1/90))
  if(r.maxImpact>3&&r.cooldown<=0){
    g.emit('landing',{force:min(7,r.maxImpact)})
    r.cooldown=.22
  }
}
