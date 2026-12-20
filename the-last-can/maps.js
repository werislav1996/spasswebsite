import mittelland from './maps/mittelland.js';
import zuerich from './maps/zuerich.js';
import gotthard from './maps/gotthard.js';
import industrie from './maps/industrie.js';
import forest from './maps/forest.js';
import area from './maps/area.js';
import {clamp,circleEntry} from './common.js';

export const maps=[mittelland,zuerich,gotthard,industrie,forest,area];
export function initMap(s) {
  s.props=maps[s.map].props.map(p=>({...p}));
  s.mapPower=s.map===3?4:0;
  s.mapClock=0;
  s.mapWarning='';
  s.mapRevision=0;
  s.portal=4;
}

// Static broad phase. Dynamic destructible props stay in these buckets. A broken
// barrier is filtered at query time, so shots and movement agree immediately.
const buckets=new WeakMap(), N=16, SIDE=128;
const bucket=x=>clamp(Math.floor((x+1024)/SIDE),0,N-1);
function index(s) {
  const props=s.props||maps[s.map].props;
  let cells=buckets.get(props);
  if(cells)return cells;
  cells=Array.from({length:N*N},()=>[]);
  for(const p of props)if(p.r>0) {
    for(let y=bucket(p.y-p.r-64);y<=bucket(p.y+p.r+64);y++)
      for(let x=bucket(p.x-p.r-64);x<=bucket(p.x+p.r+64);x++)
        cells[y*N+x].push(p);
  }
  buckets.set(props,cells);
  return cells;
}
export function obstacle(s,x,y,r=0,hardOnly=false) {
  const props=r>64?(s.props||maps[s.map].props):index(s)[bucket(y)*N+bucket(x)];
  for(const p of props) {
    if(!p.r||p.open||p.hp<=0||hardOnly&&p.max)continue;
    if((p.x-x)**2+(p.y-y)**2<(p.r+r)**2)return p;
  }
  return null;
}
// Der begehbare Boden und die Projektion verwenden dieselbe Rampengeometrie.
// Die Höhe ist bereits in vertikalen Bildpunkten vor dem Kamera-Zoom angegeben.
function rampAt(p,x,y,margin=0) {
  const horizontal=Math.abs(x)>=Math.abs(y);
  const side=horizontal?(x<0?'west':'east'):(y<0?'north':'south');
  const along=horizontal?y:x;
  for(const ramp of p.ramps)if(ramp.side===side)
    return Math.abs(along-ramp.center)<=ramp.width/2+margin;
  return false;
}
export function heightAt(map,x,y) {
  const p=maps[map]?.plateau;
  if(!p)return 0;
  const d=Math.max(Math.abs(x),Math.abs(y))-p.half;
  if(d<=0)return p.height;
  if(d>=p.depth||!rampAt(p,x,y))return 0;
  return p.height*(1-d/p.depth);
}

// Wasser und Brücken teilen sich die handgezeichneten Linien mit der Grafik.
// Einzelne Segmente werden einmalig in die betroffenen Raumzellen eingetragen.
function waterIndex(m) {
  const cells=Array.from({length:N*N},()=>[]);
  for(const road of m.roads){
    if(!['stream','ice','bridge'].includes(road.kind))continue;
    for(let i=1;i<road.points.length;i++){
      const [x,y]=road.points[i-1],[x2,y2]=road.points[i],dx=x2-x,dy=y2-y;
      const w=road.width/2,reach=w+32;
      const seg={x,y,dx,dy,w,bridge:road.kind==='bridge',inv:1/(dx*dx+dy*dy||1)};
      for(let j=bucket(Math.min(y,y2)-reach);j<=bucket(Math.max(y,y2)+reach);j++)
        for(let k=bucket(Math.min(x,x2)-reach);k<=bucket(Math.max(x,x2)+reach);k++)
          cells[j*N+k].push(seg);
    }
  }
  return cells;
}
const waterways=maps.map(waterIndex);
export function terrainBlocked(map,x,y,r=0,building=false) {
  if(map!==0&&map!==2&&map!==4)return false;
  // Bei grossen Gegnern zählt für den Untergrund die Standfläche am Fuss.
  const pad=building?30:Math.min(15,r);
  if(map===2){
    const p=gotthard.plateau,d=Math.max(Math.abs(x),Math.abs(y))-p.half;
    if(d>=-pad-6&&d<=p.depth+pad){
      if(building){
        if(d<=pad+6||rampAt(p,x,y,pad))return true;
      }else if(d<=pad+6){
        if(!rampAt(p,x,y,-pad))return true;
      }else if(d<p.depth&&rampAt(p,x,y,pad)&&!rampAt(p,x,y,-pad))return true;
    }
    if(y<240)return false;
  }else if(x>-220)return false;
  let water=false;
  for(const seg of waterways[map][bucket(y)*N+bucket(x)]){
    const a=x-seg.x,b=y-seg.y,t=clamp((a*seg.dx+b*seg.dy)*seg.inv,0,1);
    const width=seg.w+(seg.bridge&&!building?-pad:pad);
    if((a-t*seg.dx)**2+(b-t*seg.dy)**2>width*width)continue;
    if(seg.bridge)return building;
    water=true;
  }
  return water;
}

// Am Fuss der Felsen kann ein freier Punkt auf allen Seiten eingeschlossen
// sein. Beim Laden einmal vom Kern aus fluten, einschliesslich alter Mauern.
// Das Raster liegt auf der exakten Position der Figur. Ein begehbarer Stand
// bleibt so ohne Rundung erhalten, auch mitten in einer Ausweichbewegung.
function restoreHero(s) {
  const h=s.hero;
  if(s.map===2?Math.max(Math.abs(h.x),Math.abs(h.y))<240:
     (s.map!==0&&s.map!==4)||h.x>-220)return;
  const step=8,n=249,middle=124,x0=h.x%step-middle*step,y0=h.y%step-middle*step;
  const seen=new Uint8Array(n*n),queue=new Uint16Array(n*n);
  const origin=Math.round((h.y-y0)/step)*n+Math.round((h.x-x0)/step);
  let count=0,best=Infinity,bx=h.x,by=h.y;
  function visit(i){
    if(seen[i])return;
    seen[i]=1;
    const x=x0+i%n*step,y=y0+Math.floor(i/n)*step;
    if(Math.abs(x)>980||Math.abs(y)>980||x*x+y*y<(s.core.r+14)**2||blocked(s,x,y,14))return;
    for(const b of s.buildings){
      if(b.hp>0&&b.type!==1&&(x-b.x)**2+(y-b.y)**2<(b.r+h.r)**2)return;
    }
    queue[count++]=i;
    const d=(x-h.x)**2+(y-h.y)**2;
    if(d<best){best=d;bx=x;by=y}
  }
  // Mehrere Startpunkte rund um die Dose berücksichtigen gebaute Mauerringe.
  for(let y=middle-23;y<=middle+23;y++)
    for(let x=middle-23;x<=middle+23;x++)visit(y*n+x);
  for(let j=0;j<count;j++){
    const i=queue[j];
    if(i===origin)return;
    visit(i-1);visit(i+1);visit(i-n);visit(i+n);
  }
  h.x=bx;h.y=by;
}

// Ältere Speicherstände konnten Einheiten in Bachbetten oder an den heutigen
// Felskanten enthalten. Nur solche Positionen ändern, ohne den Zufall anzutasten.
export function restoreTerrain(s) {
  function repair(o,r) {
    if(!terrainBlocked(s.map,o.x,o.y,r))return;
    for(let d=8;d<=1024;d+=8)for(let i=0;i<32;i++){
      const a=i*Math.PI/16,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d;
      if(Math.abs(x)>970||Math.abs(y)>970||terrainBlocked(s.map,x,y,r)||
         obstacle(s,x,y,r)||Math.hypot(x,y)<s.core.r+r)continue;
      if(s.buildings.some(b=>b.hp>0&&Math.hypot(b.x-x,b.y-y)<b.r+r))continue;
      o.x=x;o.y=y;
      return;
    }
  }
  restoreHero(s);
  for(const e of s.enemies)if(!e.flying&&!e.underground&&e.hp>0)repair(e,e.r);
}
export function blocked(s,x,y,r=0) {
  if(terrainBlocked(s.map,x,y,r,r>=26))return true;
  if(Math.abs(x)+r>1000||Math.abs(y)+r>1000)return true;
  if(r>=26)for(const f of maps[s.map].fields) {
    if((f.kind==='cliff'||f.kind==='lava'||f.kind==='ice') &&
      Math.abs(x-f.x)<f.w/2+r && Math.abs(y-f.y)<f.h/2+r)return true;
  }
  return !!obstacle(s,x,y,r);
}
function traceLine(s,a,b,firstContact) {
  const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;
  let first=Infinity;
  if(!l)return firstContact?first:null;
  const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y);
  const props=l<4000?index(s)[bucket(a.y)*N+bucket(a.x)]:(s.props||maps[s.map].props);
  for(const p of props){
    if(!p.r||p.open||p.hp<=0||p.x+p.r<x0||p.x-p.r>x1||p.y+p.r<y0||p.y-p.r>y1)continue;
    const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);
    if((p.x-a.x-dx*t)**2+(p.y-a.y-dy*t)**2>=p.r*p.r)continue;
    if(!firstContact)return p;
    first=Math.min(first,circleEntry(a.x,a.y,dx,dy,p,p.r));
  }
  return firstContact?first:null;
}
export const lineBlocker=(s,a,b)=>traceLine(s,a,b,false);
export const coverEntry=(s,a,b)=>traceLine(s,a,b,true);
export const clearLine=(s,a,b)=>!lineBlocker(s,a,b);

// Reverse flood towards the core, shared by every walker of a size class.
// Breakable cover is deliberately traversable in the field. At contact the
// walker has to demolish it, including any wall built across the entire route.
const DIM=101,STEP=20,MID=50,ROOT=MID*DIM+MID;
const paths=new Map();
const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
function field(s,r) {
  const id=s.map*100+r;
  if(paths.has(id))return paths.get(id);
  const route=new Int16Array(DIM*DIM).fill(-1),steps=new Uint16Array(DIM*DIM),q=[ROOT];
  route[ROOT]=ROOT;
  for(let i=0;i<q.length;i++) {
    const target=q[i],tx=target%DIM,ty=Math.floor(target/DIM);
    for(const [dx,dy] of dirs) {
      const x=tx+dx,y=ty+dy,key=y*DIM+x;
      if(x<0||y<0||x>=DIM||y>=DIM||route[key]!==-1)continue;
      const wx=(x-MID)*STEP,wy=(y-MID)*STEP;
      if(terrainBlocked(s.map,wx,wy,r)||obstacle(s,wx,wy,r+3,true)){
        route[key]=-2;
        continue;
      }
      const ax=wx-dx*STEP/2,ay=wy-dy*STEP/2;
      if(terrainBlocked(s.map,ax,ay,r)||obstacle(s,ax,ay,r+1,true))continue;
      steps[key]=steps[target]+1;
      route[key]=target;
      q.push(key);
    }
  }
  const result={route,steps};
  paths.set(id,result);
  return result;
}
// Die breiten Bossmodelle ragen über ihre Ketten hinaus.
export const footprint=e=>Math.min(e.r,27);
const sizeClass=e=>e.r>18?27:18;
export const followsTerrain=(s,e)=>s.map===2?Math.max(Math.abs(e.x),Math.abs(e.y))>280:
  (s.map===0||s.map===4)&&e.x<-270;
// An einem Ufer kann die beste Route vorübergehend vom Kern wegführen.
// Für die Fortschrittsprüfung dort die verbleibende Weglänge verwenden.
export function routeDistance(s,e) {
  if(!followsTerrain(s,e)||e.flying||e.underground)return Math.hypot(e.x,e.y);
  const {steps}=field(s,sizeClass(e));
  const x=clamp(Math.round(e.x/STEP)+MID,0,DIM-1),y=clamp(Math.round(e.y/STEP)+MID,0,DIM-1);
  return steps[y*DIM+x]*STEP||Math.hypot(e.x,e.y);
}
export function steer(s,e) {
  const {route,steps}=field(s,sizeClass(e));
  const x=clamp(Math.round(e.x/STEP)+MID,0,DIM-1),y=clamp(Math.round(e.y/STEP)+MID,0,DIM-1);
  let key=y*DIM+x,i=route[key];
  if(i<0){
    let best=1e9;
    for(const [dx,dy] of dirs){
      const k=key+dy*DIM+dx;
      if(x+dx<0||x+dx>=DIM||y+dy<0||y+dy>=DIM||route[k]<0)continue;
      const d=steps[k];
      if(d<best){i=k;best=d}
    }
  }
  return i<0?Math.atan2(-e.y,-e.x):Math.atan2((Math.floor(i/DIM)-MID)*STEP-e.y,(i%DIM-MID)*STEP-e.x);
}
