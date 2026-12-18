// Grundrisse in Weltmetern (x,z). Die letzte Kante schliesst zum ersten Punkt.
// Gegen den Uhrzeigersinn im Koordinatensystem x/z, Innenraum links der Kante.
// Die bestehenden Galerien, Anfahrten und vierte Kontrollpunkte liegen innen.
export const outlines=[
  [[-12,-32],[10.4,-32],[14.6,-32],[15,-32],[18,-29],[20,-24],[20,10],[17,15],[16.5,33],[9,39],[-12,39],[-20,33],[-20,19],[-25,13],[-25,4],[-21,2],[-21,-9],[-14,-13],[-17,-19],[-17,-26]],
  [[-9.3,-34.2],[22.8,-34.2],[26.9,-30],[26.9,-14.5],[19.3,-14.5],[19.3,-7.3],[24.9,-7.3],[24.9,10.4],[13.2,10.4],[13.2,22.8],[17.6,22.8],[17.6,42.5],[12.4,47.6],[-19.7,47.6],[-24.9,42.5],[-24.9,23.8],[-14.3,23.8],[-14.3,17.5],[-26.9,17.5],[-26.9,-9.3],[-20.5,-9.3],[-20.5,-22.5],[-11.6,-22.5],[-11.6,-31]],
  [[-17,-41],[6,-41],[12.5,-36],[13,-23],[11,-18],[11,-12],[20,-7],[22,6],[18,16],[12.8,21],[12.8,27],[13.5,38],[10.6,47],[-18,47],[-23,42],[-23,31],[-17,23],[-13.6,16],[-14,10],[-18,4],[-19,-5],[-14,-13],[-14,-20],[-23,-26],[-23,-35]],
  [[-30.5,-27.3],[-20,-32.6],[-3.2,-32.6],[5,-27.3],[10,-18],[13.6,-14.8],[19.8,-22.4],[30.5,-15.8],[34.7,-7.4],[31.6,7.4],[23,15.75],[20.7,17.9],[22.2,30],[20.8,35],[12.6,38.9],[2.1,43.1],[-11.6,41],[-18.2,35.7],[-20.4,28],[-20.4,14.5],[-27.3,10.5],[-33.7,1.1],[-31.6,-9.5],[-20,-13.7],[-27.3,-16.8]],
  [[2.1,-41],[8.3,-39.9],[13.9,-36.8],[17.6,-32.6],[20.9,-26.7],[21.2,-21],[20.6,-17],[18.5,-14.2],[22.8,-8.4],[26.5,-2.1],[27.3,4.2],[25.6,10.5],[22.8,14.7],[20.5,19.4],[16.4,21.5],[15.3,24.3],[17.8,29.5],[19.6,34.8],[18.9,40.5],[13.2,44.2],[6.5,47.3],[-3.2,49.4],[-12.8,47.3],[-18.7,43.1],[-22.5,36.8],[-23,30.5],[-20.4,24.2],[-16.4,20.8],[-20.7,19.4],[-25.1,11.6],[-27.3,3.2],[-25.6,-4.2],[-22.8,-8.4],[-20.2,-13.6],[-15.5,-16.5],[-16.4,-21],[-15.6,-26.3],[-13.4,-32.6],[-8.3,-37.8]],
  [[-14.8,-34],[-9.9,-39.4],[20.8,-39.4],[26.3,-33.9],[26.3,-13.1],[15,-13.1],[15,-8.4],[18.8,-8.4],[18.8,10.7],[12.5,18.8],[4.7,18.8],[4.7,22],[18.6,22],[18.6,44.9],[12,51.5],[-16.4,51.5],[-21.9,46],[-21.9,25.2],[-10.9,25.2],[-10.9,16.4],[-25.2,16.4],[-25.2,-6.6],[-18.6,-14.7],[-3.3,-14.7],[-3.3,-18.6],[-14.8,-18.6]],
  [[-21.7,-35.1],[9.3,-35.1],[21.9,-28.9],[22.2,-14.2],[9.3,-11.4],[9.3,-8.7],[22.7,-8.7],[28.9,-1],[28.9,11.4],[21.7,18.6],[19.8,18.6],[19.8,24.2],[20.6,28.9],[20.6,41.3],[12.4,47.5],[-12.4,47.5],[-22.9,39.2],[-22.9,24.8],[-23,19.1],[-19.6,18.6],[-19.6,14.75],[-23.7,14.75],[-29.9,7.2],[-29.9,-4.1],[-24.8,-10.3],[-17.5,-10.3],[-17.5,-13.5],[-22.8,-13.5],[-26.8,-20.6],[-26.8,-29.9]],
  [[-20.8,-22.9],[-17.7,-29.1],[-10.4,-34.3],[0,-36.4],[10.4,-34.3],[17.7,-29.1],[20.8,-22.9],[17.7,-15.6],[16.6,-11.5],[15.5,-5.2],[25,3.1],[29.1,12.5],[20.8,17.7],[15,19.8],[15.8,24.5],[22,29.6],[20.8,34.2],[12.5,41.6],[2.1,47.9],[-9.4,47.9],[-19.8,41.6],[-25,34.3],[-22.9,25],[-14.6,17.7],[-27.1,12.5],[-29.1,6.2],[-23.9,0],[-15,-4.6],[-14.7,-10.3],[-18.7,-15.6]]
];
export const rectangles=outlines.map(poly=>{
  const xs=poly.map(v=>v[0]),zs=poly.map(v=>v[1]);
  return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
});
export const boundaries=outlines.map(poly=>poly.map(([x,z],i)=>{
  const [x2,z2]=poly[(i+1)%poly.length],dx=x2-x,dz=z2-z,len=Math.hypot(dx,dz);
  return {x,z,x2,z2,dx,dz,len,nx:-dz/len,nz:dx/len,d2:dx*dx+dz*dz,
    left:Math.min(x,x2),right:Math.max(x,x2),back:Math.min(z,z2),front:Math.max(z,z2)};
}));
export function spans(level,z){
  const xs=[];
  for(const e of boundaries[level])if((e.z>z)!==(e.z2>z))xs.push(e.x+e.dx*(z-e.z)/e.dz);
  return xs.sort((a,b)=>a-b);
}
export function gateExtents(level,z){
  const ends=[-.4,0,.4].flatMap(shift=>spans(level,z+shift));
  return [Math.min(...ends)-.04,Math.max(...ends)+.04];
}
function contains(edges,x,z){
  let result=false;
  for(const e of edges)if((e.z>z)!==(e.z2>z)&&x<e.x+e.dx*(z-e.z)/e.dz)result=!result;
  return result;
}
// Die meisten Positionsabfragen betreffen freie Innenflächen. Eine Rasterzelle
// ohne Randkante im Sicherheitsabstand von 1.5 m hat eine konstante Antwort.
const stride=4,pad=1.5;
const grids=boundaries.map((edges,i)=>{
  const [x,X,z,Z]=rectangles[i],grid=new Map();
  for(let u=Math.floor(x/stride);u<=Math.floor(X/stride);u++)
    for(let v=Math.floor(z/stride);v<=Math.floor(Z/stride);v++){
      const l=u*stride,b=v*stride;
      if(!edges.some(e=>e.left<=l+stride+pad&&e.right>=l-pad&&e.back<=b+stride+pad&&e.front>=b-pad))
        grid.set(u*1000+v,contains(edges,l,b));
    }
  return grid;
});
function cell(p){return Math.floor(p.x/stride)*1000+Math.floor(p.z/stride);}
function nearest(edges,p,hit){
  let best=Infinity;
  for(const e of edges){
    const t=Math.max(0,Math.min(1,((p.x-e.x)*e.dx+(p.z-e.z)*e.dz)/e.d2));
    const dx=p.x-e.x-t*e.dx,dz=p.z-e.z-t*e.dz,d=dx*dx+dz*dz;
    if(d>=best)continue;
    best=d;
    if(hit){hit.edge=e;hit.dx=dx;hit.dz=dz;}
  }
  return Math.sqrt(best)*(contains(edges,p.x,p.z)?1:-1);
}
export function edgeDistance(level,p){return nearest(boundaries[level],p);}
export function inside(level,p,r=0){
  if(r<=pad){const cached=grids[level].get(cell(p));if(cached!==undefined)return cached;}
  return edgeDistance(level,p)>=r-1e-7;
}
// Ein Streckenende kann hinter einem Mauervorsprung liegen. Deshalb zusätzlich
// die Strecke und den Radius gegen die Eckpunkte der Randsegmente prüfen.
export function sweepInside(level,a,b,r=0){
  if(!inside(level,a,r)||!inside(level,b,r))return false;
  const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;
  if(d2<1e-12||r<=pad&&cell(a)===cell(b)&&grids[level].get(cell(a)))return true;
  const left=Math.min(a.x,b.x)-r,right=Math.max(a.x,b.x)+r,back=Math.min(a.z,b.z)-r,front=Math.max(a.z,b.z)+r;
  for(const e of boundaries[level]){
    if(e.left>right||e.right<left||e.back>front||e.front<back)continue;
    const x=e.x-a.x,z=e.z-a.z,cross=dx*e.dz-dz*e.dx;
    if(Math.abs(cross)>1e-9){
      const t=(x*e.dz-z*e.dx)/cross,u=(x*dz-z*dx)/cross;
      if(t>0&&t<1&&u>=0&&u<=1)return false;
    }
    if(r>0){
      const t=Math.min(1,Math.max(0,(x*dx+z*dz)/d2)),rx=x-t*dx,rz=z-t*dz;
      if(rx*rx+rz*rz<r*r-1e-8)return false;
    }
  }
  return true;
}
export function collideOutline(level,p,r,bounce){
  if(r<=pad&&grids[level].get(cell(p)))return;
  const hit={};
  for(let i=0;i<12;i++){
    const d=nearest(boundaries[level],p,hit);
    if(d>=r-1e-7)return;
    const nx=Math.abs(d)<1e-7?hit.edge.nx:hit.dx/d,nz=Math.abs(d)<1e-7?hit.edge.nz:hit.dz/d;
    p.x+=nx*(r-d+1e-5);p.z+=nz*(r-d+1e-5);
    bounce(nx,nz);
  }
}
// An nach innen gerichteten Ecken landet der nächste sichtbare Wegpunkt
// auf der Winkelhalbierenden. Auch breite Gegner müssen um die Kante passen.
export const cornerNodes=boundaries.map(edges=>edges.flatMap((b,i)=>{
  const a=edges[(i+edges.length-1)%edges.length];
  if(a.dx*b.dz-a.dz*b.dx>=-1e-6)return [];
  const scale=1.25/Math.hypot(a.nx+b.nx,a.nz+b.nz);
  return [{x:b.x+scale*(a.nx+b.nx),z:b.z+scale*(a.nz+b.nz)}];
}));
