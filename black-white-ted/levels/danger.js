// Das gleiche Raster bildet die sichtbare Warnung und den Trefferbereich.
// Die Markierung bleibt ab Beginn der Warnung am Boden verankert.
export const spacing=.30, half=22, stride=half*2+1;
const P=Math.PI;
const names=['Stromschienen','Stanzpresse','Geisterfahrer','Kassenband',
  'Drehkreuz','Suchkegel','Kühlmittel','Bildstörung','Sendekreuz'];

function template(n,x,z,side){
  const a=Math.abs(x),b=Math.abs(z);
  switch(n){
    case 0:return b<5.8&&(a<.69||Math.abs(x-side*2.85)<.69);
    case 1:return Math.max(a,b)<1.93;
    case 2:return b<6.55&&Math.abs(x-.36*side*z)<1.27;
    case 3:return a<6.3&&b<1.13;
    case 4:{
      const d=z+2.4, r=x*x+d*d;
      return r>1.12&&r<16.6&&(a<.74||Math.abs(d)<.74);
    }
    case 5:return z>-3.5&&z<2.65&&a<(z+3.5)*.54+.13;
    case 6:return x*x+z*z<5.67;
    case 7:return a<5.84&&(b<.72||Math.abs(b-2.83)<.62);
    case 8:return Math.max(a,b)<4.24&&Math.abs(a-b)<1.09;
  }
}

function mark(g,boss,cycle){
  const p=g.player,n=g.level===7&&boss.phase===3?8:g.level;
  // Die drei Stromschienen sind fest in der Zürcher Prüfgrube eingebaut.
  const [x,z]=n===0?g.plan.gate:[p.x,p.z];
  const y=n===0?g.floor.height({x,z}):g.floor.height(p),side=cycle%2?-1:1;
  const adjusted=g.floor.backwards;
  const heading=Math.atan2(x-boss.x,z-boss.z)+(n===5&&adjusted?P:0);
  const yaw=[1,4,5,6].includes(n)?heading:0;
  const u=Math.cos(yaw),v=Math.sin(yaw),cells=new Uint8Array(stride*stride);
  const origin={x,y,z},lead=n===8?(adjusted?1.78:1.38):1.62;
  for(let j=-half;j<=half;j++)for(let i=-half;i<=half;i++){
    const dx=i*spacing,dz=j*spacing;
    if(!template(n,dx*u-dz*v,dz*u+dx*v,adjusted&&n===2?-side:side))continue;
    // Umgelegte Schiene, ausgerückter Greifer, entsicherte Kasse und
    // gekapertes Sendesignal verkleinern schon das sichtbare Warnraster.
    if(adjusted&&(
      n===0&&Math.abs(dx)>.7||
      n===1&&Math.max(Math.abs(dx*u-dz*v),Math.abs(dz*u+dx*v))>1.42||
      n===3&&Math.abs(dx)>3.84||
      n===7&&Math.abs(dz)>1.2
    ))continue;
    const q={x:x+dx,z:z+dz,y};
    q.y=g.floor.height(q);
    if(Math.abs(q.y-y)>2.6||!g.floor.free(q,.04)||!g.floor.clear(origin,q,.025))continue;
    cells[(j+half)*stride+i+half]=1;
  }
  return {x,y,z,side:adjusted&&n===2?-side:side,heading,n,cells,lead,left:lead,name:names[n],fired:false};
}

export function contains(area,p){
  const i=Math.round((p.x-area.x)/spacing),j=Math.round((p.z-area.z)/spacing);
  return Math.abs(i)<=half&&Math.abs(j)<=half&&area.cells[(j+half)*stride+i+half]===1;
}

function push(g,boss,a){
  const p=g.player;
  if(p.inv>0||p.state==='dodge'||p.state==='jump'||p.vy>0||p.y>g.floor.height(p)+.12)return;
  if(!contains(a,p)||!g.floor.clear(a,p,.04)||!g.floor.clear(boss,p,.04))return;
  const {n,side,heading}=a;
  const away=Math.hypot(p.x-a.x,p.z-a.z)>.05?Math.atan2(p.x-a.x,p.z-a.z):heading;
  // Die Fläche gibt nur einen kurzen Impuls. Keine Lebenspunkte, kein
  // Zustandswechsel und keine automatische Unterbrechung eigener Angriffe.
  const dir=[-side*P/2,away,.33*side,side*P/2,heading+side*P/2,
    heading+P,away,side>0?0:P,heading+side*P/2][n];
  const force=[7,5,11,10,9,7,12,7,9][n]*(p.state==='block'?.38:1);
  p.vx+=Math.sin(dir)*force;
  p.vz+=Math.cos(dir)*force;
  if(n===0||n===1||n===8)p.vy=Math.max(p.vy,n===1?3.1:2.15);
}

// Nur die Bossinstanz hält den Zustand. Eine neue Runde, eine Niederlage
// oder der nächste Boss kann keine Warnung vom vorigen Kampf erben.
export function activeHazard(g){
  const b=g?.boss;
  if(!b||b.hp<=0||b.state==='dead'||g.phase!=='play'||g.player.hp<=0||b.phase!==b.fieldPhase)return null;
  return b.hazard;
}

export function danger(g,boss,dt){
  if(boss.phase<2||g.phase!=='play'||boss.hp<=0||g.player.hp<=0||boss.state==='dead'){
    boss.hazard=null;return;
  }
  if(boss.fieldPhase!==boss.phase){
    boss.fieldPhase=boss.phase;boss.fieldDelay=.45;boss.fieldCount=0;boss.hazard=null;
  }
  if(g.railway?.crossing){
    boss.hazard=null;boss.fieldDelay=Math.max(.8,boss.fieldDelay);return;
  }
  if(boss.variant)return;
  const a=boss.hazard;
  if(!a){
    boss.fieldDelay-=dt;
    if(boss.fieldDelay>0||!g.floor.clear(boss,g.player,.04))return;
    const shape=mark(g,boss,boss.fieldCount++);
    boss.hazard=shape;
    g.emit('hazard',{name:shape.name,level:g.level});
    return;
  }
  a.left-=dt;
  if(a.left<=0&&!a.fired){
    a.fired=true;push(g,boss,a);
  }
  if(a.left<-.24){
    boss.hazard=null;
    boss.fieldDelay=boss.phase===3?3.05:4.15;
  }
}
