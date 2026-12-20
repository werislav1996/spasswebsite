'use strict';
globalThis.L4 = globalThis.L4 || {};

// Alle Wege, Kugeln und Körper beziehen sich auf dieselben Hindernisse.
// Die Rasterzellen werden erst bei Bedarf berechnet. Türen liegen im Suchgraph,
// bleiben für Bewegung und Schüsse aber bis zum Öffnen undurchlässig.
L4.nav = function nav(map, state) {
  const {blocks, floor, bounds:{x1,z1,x2,z2}} = map;
  const pitch = .4, W = Math.ceil((x2-x1)/pitch), H = Math.ceil((z2-z1)/pitch), N = W*H;
  const X = n => x1+(n%W+.5)*pitch, Z = n => z1+(Math.floor(n/W)+.5)*pitch;
  const idx = (x,z) => Math.floor((z-z1)/pitch)*W + Math.floor((x-x1)/pitch);
  const stride = Math.ceil((x2-x1)/4)+3;
  const bin = (x,z) => Math.floor((x-x1)/4) + Math.floor((z-z1)/4)*stride;
  const bins = new Map(), empty = [];
  const scene=map.scene, moving=scene&&(scene.dx||scene.dz||scene.kind==='grille')?scene.index:-1;
  const bodies=scene?.block?blocks.concat(scene.block):blocks;
  const boxes = bodies.map((b,i)=>{
    const rect = {l:b.x-b.w/2,r:b.x+b.w/2,t:b.z-b.d/2,b:b.z+b.d/2,
      base:b.y??floor(b.x,b.z), i, block:b};
    rect.top = rect.base + b.h;
    // Nur einmal in alle vom Bewegungskorridor berührten Zellen eintragen.
    const dx=i===moving?scene.dx:0,dz=i===moving?scene.dz:0;
    if(i===moving)rect.block={...b};
    for(let z=Math.floor((rect.t+Math.min(0,dz)-1-z1)/4);z<=Math.floor((rect.b+Math.max(0,dz)+1-z1)/4);z++)
      for(let x=Math.floor((rect.l+Math.min(0,dx)-1-x1)/4);x<=Math.floor((rect.r+Math.max(0,dx)+1-x1)/4);x++){
        const n=z*stride+x;
        if(!bins.has(n)) bins.set(n,[]);
        bins.get(n).push(rect);
      }
    return rect;
  });
  // Server, lokaler Bildschirm und Koop-Rückkehr verwenden dieselbe Stellung.
  // Die Karte bleibt dabei für weitere Ansichten unverändert.
  function syncScene(){
    if(moving<0)return;
    const a=state.scene,o=boxes[moving],b=o.block;
    const t=a?.progress||0,off=scene.kind==='train' && a?.phase!=='active' ||
      scene.kind==='grille' && !t;
    if(t===o.progress && off===o.off)return;
    o.progress=t;o.off=off;
    const k=t*t*(3-2*t);
    b.x=scene.x+scene.dx*k;b.z=scene.z+scene.dz*k;
    o.l=b.x-b.w/2;o.r=b.x+b.w/2;o.t=b.z-b.d/2;o.b=b.z+b.d/2;
    o.base=b.y=scene.y+(scene.kind==='grille'?scene.h*(1-k):0);
    o.top=b.y+b.h;
    cells.fill(0);
  }
  // Den gesamten Fahrweg einmal als unpassierbar prüfen. Damit sind auch
  // Zwischenstellungen abgedeckt, z.B. nach einem Abbruch durch Mitspielende.
  function sceneRoutes(from,goals){
    if(moving<0)return true;
    const o=boxes[moving],saved={...o};
    o.l=scene.x-scene.w/2+Math.min(0,scene.dx);
    o.r=scene.x+scene.w/2+Math.max(0,scene.dx);
    o.t=scene.z-scene.d/2+Math.min(0,scene.dz);
    o.b=scene.z+scene.d/2+Math.max(0,scene.dz);
    o.off=false;o.base=scene.y;o.top=o.base+scene.h;
    cells.fill(0);
    try{
      return goals.every(p=>free(p.x,p.z) &&
        (Math.hypot(p.x-from.x,p.z-from.z)<.4 || path(from,p).length>0));
    }finally{
      Object.assign(o,saved);
      cells.fill(0);
    }
  }
  function absent(o) {
    return o.off || state.open[o.i] || (o.block.gate != null && state.stage > o.block.gate);
  }
  function clear(x,z,r,plan,actor) {
    if(x < x1+r || x > x2-r || z < z1+r || z > z2-r) return false;
    const y=floor(x,z);
    for(const o of (bins.get(bin(x,z))||empty)) {
      if(x<=o.l-r || x>=o.r+r || z<=o.t-r || z>=o.b+r || absent(o) ||
        o.top<=y+.12 || o.base>=y+1.72 || (plan && o.block.door)) continue;
      const dx=Math.max(0,o.l-x,x-o.r), dz=Math.max(0,o.t-z,z-o.b);
      if(r>0 && dx*dx+dz*dz>=r*r) continue;
      if(o.block.low && actor){
        if((actor.lift||0)+y+.15>=o.top) continue;
      }
      return false;
    }
    return true;
  }
  const free=(x,z,r=.32)=>clear(x,z,r,false,null);
  function move(actor,dx,dz,r=.32) {
    const steps=Math.ceil(Math.hypot(dx,dz)/.155)||1;
    const startX=actor.x,startZ=actor.z;
    dx/=steps; dz/=steps;
    for(let i=0;i<steps;i++){
      const {x,z}=actor;
      const ok=(u,v)=>Math.abs(floor(u,v)-floor(x,z))<.48 && clear(u,v,r,false,actor);
      if(ok(x+dx,z+dz)){actor.x+=dx;actor.z+=dz;}
      else if(dx && ok(x+dx,z)) actor.x+=dx;
      else if(dz && ok(x,z+dz)) actor.z+=dz;
      else break;
    }
    // Auch ein Stoss oder der Zug des Fängers darf die laufende Flugbahn
    // nicht auf den Boden setzen. Nur die Simulation ändert die Sprunghöhe.
    actor.y=floor(actor.x,actor.z)+(actor.lift||0);
    return actor.x!==startX || actor.z!==startZ;
  }
  // Slab-Schnitt auch bei parallelen Achsen. Kurze Strahlen prüfen nur nahe Zellen.
  function ray(origin,dir,maxDistance=180) {
    const {x,y,z}=origin;
    const ix=1/(dir.x||1e-12), iy=1/(dir.y||1e-12), iz=1/(dir.z||1e-12);
    let nearest=maxDistance, hit=null;
    const endX=x+dir.x*nearest,endZ=z+dir.z*nearest;
    const left=Math.min(x,endX),right=Math.max(x,endX),top=Math.min(z,endZ),bottom=Math.max(z,endZ);
    const candidates=nearest<=.95?bins.get(bin(x,z))||empty:boxes;
    for (const o of candidates){
      if(o.l>right || o.r<left || o.t>bottom || o.b<top || absent(o)) continue;
      const a=(o.l-x)*ix,b=(o.r-x)*ix,c=(o.t-z)*iz,d=(o.b-z)*iz;
      const t0=Math.max(0,Math.min(a,b),Math.min(c,d));
      const t1=Math.min(nearest,Math.max(a,b),Math.max(c,d));
      if(t0>t1) continue;
      const e=(o.base-y)*iy,f=(o.top-y)*iy, enter=Math.max(t0,Math.min(e,f));
      if(enter<=Math.min(t1,Math.max(e,f))){nearest=enter;hit=o;}
    }
    return hit && {distance:nearest, index:hit.i, block:hit.block,
      x:x+dir.x*nearest,y:y+dir.y*nearest,z:z+dir.z*nearest};
  }
  function sight(a,b){
    const eye=p=>(p.y??floor(p.x,p.z))+(p.eye??(p.down?.53:1.38));
    const x=b.x-a.x,z=b.z-a.z,y=eye(b)-eye(a),d=Math.hypot(x,y,z);
    return d<.01 || !ray({x:a.x,y:eye(a),z:a.z},{x:x/d,y:y/d,z:z/d},d);
  }
  const cells=new Int8Array(N), heights=new Float32Array(N);
  const cost=new Float32Array(N), score=new Float32Array(N), parent=new Int32Array(N);
  const heap=new Int32Array(N+1), slots=new Int32Array(N), gen=new Uint32Array(N);
  let size=0,search=0;
  function accessible(n){
    if(n<0||n>=N) return false;
    if(!cells[n]){
      heights[n]=floor(X(n),Z(n));
      cells[n]=clear(X(n),Z(n),.36,true,null)?1:-1;
    }
    return cells[n]>0;
  }
  function snap(x,z,planning){
    const center=idx(Math.min(x2-.01,Math.max(x1,x)),Math.min(z2-.01,Math.max(z1,z)));
    for(let ring=0;ring<=25;ring++){
      let best=-1,dist=Infinity;
      for(let i=-ring;i<=ring;i++) for(let j=-ring;j<=ring;j++){
        if(Math.max(Math.abs(i),Math.abs(j))!==ring) continue;
        const n=center+i+j*W;
        if(!accessible(n)) continue;
        const d=(X(n)-x)**2+(Z(n)-z)**2;
        if(d<dist&&(planning||free(X(n),Z(n)))){dist=d;best=n;}
      }
      if(best!==-1) return best;
    }
    return -1;
  }
  const point=n=>({x:X(n),z:Z(n)});
  function nearest(x,z){const n=snap(x,z,false);return n===-1?null:point(n);}
  // Ein temporärer Gefahrenkreis beeinflusst nur die aktuelle Suche.
  // Geöffnete Türen und der gecachte statische Grundriss bleiben unberührt.
  function blockedByHazard(x,z,h){
    return h && (x-h.x)**2+(z-h.z)**2<h.radius**2 &&
      Math.abs(floor(x,z)-h.y)<.65;
  }
  function shortcut(a,b,hazard){
    const dx=b.x-a.x,dz=b.z-a.z,count=Math.ceil(Math.hypot(dx,dz)/.18);
    let y=floor(a.x,a.z);
    for(let i=1;i<=count;i++){
      const x=a.x+dx*i/count,z=a.z+dz*i/count,h=floor(x,z);
      if(Math.abs(h-y)>.48||blockedByHazard(x,z,hazard)||!clear(x,z,.345,!hazard,null))return false;
      y=h;
    }
    return true;
  }
  function set(i,n){heap[i]=n;slots[n]=i;}
  function enqueue(n){
    let k=slots[n]||++size;
    while(k>1&&score[heap[k>>1]]>score[n]){set(k,heap[k>>1]);k>>=1;}
    set(k,n);
  }
  function pop(){
    const n=heap[1],tail=heap[size--];slots[n]=-1;
    if(!size)return n;
    let k=1;
    while(k*2<=size){
      let c=k*2;
      if(c<size && score[heap[c+1]]<score[heap[c]])c++;
      if(score[tail]<=score[heap[c]])break;
      set(k,heap[c]);k=c;
    }
    set(k,tail);
    return n;
  }
  const offsets=[1,-1,W,-W,W+1,W-1,-W+1,-W-1];
  // Die beiden Verzweigungen jedes Kapitels liegen jeweils vollständig
  // zwischen zwei Sperren. Kein Ast führt durch ein geschlossenes Auftragstor.
  const gates=blocks.filter(b=>b.gate!=null);
  function path(a,b,hazard=null){
    for(const gate of gates){
      if(gate.gate>=state.stage && (a.z-gate.z)*(b.z-gate.z)<0)return [];
    }
    if(shortcut(a,b,hazard))return [{x:b.x,z:b.z}];
    const from=snap(a.x,a.z,!hazard),goal=snap(b.x,b.z,!hazard);
    if(from<0||goal<0||blockedByHazard(X(goal),Z(goal),hazard))return [];
    search++;size=0;gen[from]=search;slots[from]=cost[from]=score[from]=0;enqueue(from);
    const gx=X(goal),gz=Z(goal);
    // Ein Fluchtweg muss jetzt begehbar sein. Bei der gewöhnlichen Suche
    // können Bots am nächsten Wegpunkt eine geschlossene Tür öffnen.
    const walkable=n=>accessible(n) && (!hazard ||
      (!blockedByHazard(X(n),Z(n),hazard) && free(X(n),Z(n),.36)));
    while(size){
      const u=pop();
      if(u===goal){
        const raw=[],result=[];
        for(let n=goal;n!==from;n=parent[n])raw.push(point(n));
        if(!raw.length) return [point(goal)];
        let anchor=a;
        for(let i=raw.length-1;i>=0;){
          let end=i;
          while(end>0&&shortcut(anchor,raw[end-1],hazard))end--;
          anchor=raw[end]; result.push(anchor); i=end-1;
        }
        if(shortcut(anchor,b,hazard)) result.push({x:b.x,z:b.z});
        return result;
      }
      for(let i=0;i<8;i++){
        const n=u+offsets[i];
        if(!walkable(n) || (gen[n]===search && slots[n]===-1) ||
           Math.abs(heights[n]-heights[u])>.47) continue;
        if(i>=4&&(!walkable(u+(i%2?-1:1))||!walkable(u+(i<6?W:-W))))continue;
        const g=cost[u]+(i<4?1:Math.SQRT2)+Math.abs(heights[n]-heights[u])*.4;
        if(gen[n]===search && g>=cost[n])continue;
        if(gen[n]!==search){slots[n]=0;gen[n]=search;}
        const dx=Math.abs(X(n)-gx),dz=Math.abs(Z(n)-gz);
        cost[n]=g; parent[n]=u; score[n]=g+(Math.max(dx,dz)+.4142*Math.min(dx,dz))/pitch;
        enqueue(n);
      }
    }
    return [];
  }
  syncScene();
  return {floor,move,sight,ray,free,path,nearest,syncScene,sceneRoutes,next:(a,b)=>path(a,b)[0]||null,
    invalidate(){cells.fill(0);}};
};
