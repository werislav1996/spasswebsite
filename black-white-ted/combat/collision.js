import {airStep} from './flight.js';
import {inside,edgeDistance,collideOutline,sweepInside,cornerNodes} from '../levels/footprints.js';
import {upper} from '../levels/extensions.js';
import {coverFor} from './scenery.js';
import {levels,ground} from '../levels/data.js';
import {clamp,dist} from './rules.js';

// Die statischen Wände liegen in einem 4-m-Raster. Ein Wurf bewegt sich pro
// Schritt kürzer als die dünnste Tür. Gerundete Kanten erleichtern Ausweichen.
export class Floor {
  constructor(level) {
    this.level=level;
    this.plan=levels[level];
    this.annex=this.plan.annex;
    this.bridge=this.annex.bridge;
    this.cover=coverFor(level);this.coverPhase=this.broken=0;
    this.machines=[];this.fragments=[];this.open=false;this.revision=0;
    this.rebuild();
  }
  restoreCover(mask=0){
    this.broken=(Number(mask)||0)&3;
    for(const c of this.cover){
      c.broken=!!(this.broken&c.bit);c.active=!c.broken&&c.index===(this.coverPhase>=2?1:0);
      c.struck=false;c.opening=c.lit=0;
    }
    this.rebuild();
  }
  rebuild(){
    this.revision++;
    this.walls=this.plan.walls.concat(this.cover.filter(c=>c.active).map(c=>c.wall));
    this.closedWalls=this.walls.concat([this.plan.areaGate]);
    if(this.plan.railGate)this.closedWalls.push(this.plan.railGate);
    // Bei geschlossener Schleuse darf auch ein Katapultwurf die
    // Trennwand nicht überfliegen oder auf ihrem Rand landen.
    this.partition=new Set(this.closedWalls.filter(w=>w[1]===this.plan.areaGate[1]));
    this.cells=new Map();
    this.nodes=[];
    this.closedWalls.forEach(w=>{
      const [x,z,width,depth]=w;
      const l=x-width/2, r=x+width/2, b=z-depth/2, f=z+depth/2;
      for(let i=Math.floor((l-1.5)/4);i<=Math.floor((r+1.5)/4);i++)
        for(let j=Math.floor((b-1.5)/4);j<=Math.floor((f+1.5)/4);j++){
          const key=i*1000+j;
          if(!this.cells.has(key)) this.cells.set(key,[]);
          this.cells.get(key).push(w);
        }
      for (const a of [l-1,r+1]) for(const c of [b-1,f+1]) this.nodes.push({x:a,z:c});
    });
    // Die Auffahrten sind massive Keile. Auf der unteren Ebene geht es
    // seitlich darum herum, unter der separaten Brückentafel hindurch.
    this.ramps=this.annex.ramps.map(([cx,start,width,end,base])=>{
      const side=Math.sign(end-start),w=width/2;
      for(const x of [cx-w-1,cx+w+1]){
        this.nodes.push({x,z:start-side*.85},{x,z:end+side*.86});
      }
      return {cx,start,w,end,base,side,length:Math.abs(end-start)};
    });
    this.nodes.push(...cornerNodes[this.level]);
    this.nodes=this.nodes.filter(n=>this.free(n,.72));

  }
  height(a) {
    let h=ground(this.level,a.x,a.z,a.deck&&a.y===undefined?Infinity:a.y);
    if(a.y===undefined||a.y<=h+.2)return h;
    for(const w of this.near(a)) {
      if(this.open&&(w===this.plan.areaGate||w===this.plan.railGate))continue;
      if(!this.open&&this.partition.has(w))continue;
      const [x,z,width,depth,rise]=w, top=ground(this.level,x,z)+rise;
      if(a.y>=top-.025&&Math.abs(a.x-x)<width/2&&Math.abs(a.z-z)<depth/2)h=Math.max(h,top);
    }
    return h;
  }
  deckHeight(a){return upper(this.annex,a.x,a.z);}
  elevated(a){
    if(a.z<this.annex.start)return false;
    const h=this.deckHeight(a);
    return Number.isFinite(h)&&(a.y===undefined?!!a.deck:a.y>=h-.23);
  }
  underpass(a){
    const [x,X,z,Z]=this.bridge;
    return a.x>=x&&a.x<=X&&a.z>=z&&a.z<=Z;
  }
  near(a){return this.cells.get(Math.floor(a.x/4)*1000+Math.floor(a.z/4))||[];}
  inside(p,r=0){return inside(this.level,p,r);}
  edgeDistance(p){return edgeDistance(this.level,p);}
  free(a,r=.5) {
    if(this.railBlock?.(a,a,r)||!this.inside(a,r))return false;
    if(a.z>this.annex.start-r&&!this.elevated(a)){
      for(const ramp of this.ramps){
        const t=(a.z-ramp.start)*ramp.side;
        if(t>.5&&t<ramp.length+r&&Math.abs(a.x-ramp.cx)<ramp.w+r)return false;
      }
    }
    return !this.near(a).some(w=>(!this.open||w!==this.plan.areaGate&&w!==this.plan.railGate)&&
      Math.abs(w[0]-a.x)<w[2]/2+r && Math.abs(w[1]-a.z)<w[3]/2+r);
  }
  clear(a,b,r=0) {
    if(this.railBlock?.(a,b,r)||!sweepInside(this.level,a,b,r))return false;
    const dx=b.x-a.x,dz=b.z-a.z;
    if(Math.max(a.z,b.z)>=this.annex.start){
      const above=this.elevated(a),other=this.elevated(b);
      // Keine Treffer, Griffe oder Fundstücke durch eine Geschossdecke.
      if(above!==other){
        const high=above?a:b,low=above?b:a;
        if(this.underpass(low)||Math.abs((high.y??this.deckHeight(high))-(low.y??ground(this.level,low.x,low.z)))>2.55)return false;
      }
      if(!above&&!other){
        for(const q of this.ramps){
          const x1=(q.cx-q.w-r-a.x)/(dx||1e-9),x2=(q.cx+q.w+r-a.x)/(dx||1e-9);
          const z1=(q.start+q.side*.53-a.z)/(dz||1e-9),z2=(q.end+q.side*r-a.z)/(dz||1e-9);
          if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<=Math.min(1,Math.max(x1,x2),Math.max(z1,z2)))return false;
        }
      }
    }
    for(const w of this.open?this.walls:this.closedWalls){
      if(Math.min(a.y,b.y)>w[4]+ground(this.level,w[0],w[1])&&(this.open||!this.partition.has(w)))continue;
      if(this.wallBetween(a,b,r,w))return false;
    }
    return true;
  }
  wallBetween(a,b,r,w){
    const dx=b.x-a.x,dz=b.z-a.z;
    const sx=w[0]-a.x,sz=w[1]-a.z,hx=w[2]/2+r,hz=w[3]/2+r;
    const x1=(sx-hx)/(dx||1e-9),x2=(sx+hx)/(dx||1e-9);
    const z1=(sz-hz)/(dz||1e-9),z2=(sz+hz)/(dz||1e-9);
    return Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<=Math.min(1,Math.max(x1,x2),Math.max(z1,z2));
  }
  // Bei verdecktem Spieler zum nächsten sichtbaren Eckpunkt des kürzesten Wegs.
  steer(a,b) {
    if(Math.max(a.z,b.z)>=this.annex.start){
      const over=this.elevated(a),goal=this.elevated(b);
      if(goal||over){
        const onRamp=over&&!this.underpass(a);
        const climb=this.ramps.find(q=>onRamp&&Math.abs(a.x-q.cx)<=q.w)
          ||this.ramps.find(q=>goal&&!this.underpass(b)&&Math.abs(b.x-q.cx)<=q.w)
          ||this.ramps.reduce((best,q)=>Math.hypot(q.cx-a.x,q.start-a.z)<Math.hypot(best.cx-a.x,best.start-a.z)?q:best);
        if(!over&&goal){
          const foot={x:climb.cx,z:climb.start-climb.side*.45};
          if(dist(a,foot)>.72&&(Math.abs(a.x-climb.cx)>climb.w-.3||(a.z-climb.start)*climb.side<-.45))return this.navigate(a,foot);
          return {x:climb.cx,z:climb.end+climb.side*.64};
        }
        if(over&&!goal){
          // Auch beim Weg nach unten vor der Kante auf die Rampenmitte
          // einschwenken. Sonst kehrt die KI in ihrem ersten Fallbild um.
          const descent=onRamp?climb:this.ramps.reduce((best,q)=>
            Math.hypot(q.cx-a.x,q.end-a.z)<Math.hypot(best.cx-a.x,best.end-a.z)?q:best);
          const foot={x:descent.cx,z:descent.start-descent.side*.75};
          if(onRamp||Math.abs(descent.cx-a.x)<descent.w-.35)return foot;
          return {x:descent.cx,z:descent.end+descent.side*.68};
        }
        if(onRamp&&goal&&this.underpass(b))return {x:climb.cx,z:climb.end+climb.side*.85};

      }
    }
    return this.navigate(a,b);
  }
  navigate(a,b) {
    const r=Math.min(.69,a.radius*.95);
    if(this.clear(a,b,r)) return b;
    if(a.pathTime>0 && a.pathRevision===this.revision && a.way && dist(a,a.way)>.35) return a.way;
    a.pathRevision=this.revision;
    a.pathTime=.42;
    const nodes=[a,...this.nodes,b],cost=new Map([[a,0]]),prev=new Map(),front=[a];
    while(front.length) {
      front.sort((u,v)=>cost.get(v)+dist(v,b)-cost.get(u)-dist(u,b));
      const u=front.pop();
      if(u===b){
        let v=u;
        while(prev.get(v)!==a) v=prev.get(v);
        return a.way=v;
      }
      for(const v of nodes) {
        const c=cost.get(u)+dist(u,v);
        if(c>=(cost.get(v)??Infinity)||!this.clear(u,v,r))continue;
        cost.set(v,c);prev.set(v,u);front.push(v);
      }
    }
    return a.way=b;
  }
  // Kugelmittelpunkt in Weltkoordinaten für Griff, Werkzeug und lose Teile.
  // Die Referenz bestimmt die Ebene bei einer Berührung von unten.
  pointContact(v,radius=.1,reference=null){
    const p=this.probe??={};
    p.x=v.x;p.z=v.z;p.radius=radius;p.vx=p.vz=0;
    const below=this.underpass(v)&&(reference?reference.y<this.bridge[4]-.29:v.y<this.bridge[4]-.24);
    p.y=below?Math.min(v.y-radius,this.bridge[4]-.43-2*radius):v.y-radius;
    this.resolve(p);
    p.y+=radius;
    for(const o of this.machines){
      if(!o.trap||!o.active||o.wreck||Math.abs(p.x-o.x)>1.68||Math.abs(p.z-o.z)>1.68)continue;
      const span=o.trapStyle==='spring'?.43:o.trapStyle==='jaws'?1.08:2.23;
      if(p.y+radius<o.y||p.y-radius>o.y+span)continue;
      const s=Math.sin(o.mountYaw||0),c=Math.cos(o.mountYaw||0);
      for(let side=-1;side<=1;side+=2){
        const x=o.x+c*side*.84-s*.14,z=o.z-s*side*.84-c*.14;
        const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),limit=radius+.17;
        if(d>=limit)continue;
        if(d<1e-5){p.x+=s*limit;p.z+=c*limit;}
        else{p.x+=dx*(limit/d-1);p.z+=dz*(limit/d-1);}
      }
    }
    const hit=Math.abs(p.x-v.x)+Math.abs(p.y-v.y)+Math.abs(p.z-v.z)>1e-6;
    if(hit){v.x=p.x;v.y=p.y;v.z=p.z;}
    return hit;
  }
  resolve(a,restitution=0) {
    const r=a.radius;
    let hit=false;
    const bounce=(nx,nz)=>{
      hit=true;
      const dot=a.vx*nx+a.vz*nz;
      if(dot<0){a.vx-=(1+restitution)*dot*nx;a.vz-=(1+restitution)*dot*nz;}
    };
    collideOutline(this.level,a,r,bounce);
    if(a.z>=this.annex.start-r){
      for(const q of this.ramps){
        const t=(a.z-q.start)*q.side,dx=a.x-q.cx;
        if(t<=0||t>q.length+r||Math.abs(dx)>=q.w+r)continue;
        const surface=q.base+Math.min(1,t/q.length)*(this.bridge[4]-q.base);
        if(a.y>=surface-.23)continue;
        if(q.length-t<q.w-Math.abs(dx)){
          a.z=q.end+r*q.side;bounce(0,q.side);
        }else if(t<q.w-Math.abs(dx)){
          a.z=q.start;bounce(0,-q.side);
        }else{
          const s=Math.sign(dx)||1;a.x=q.cx+s*(q.w+r);bounce(s,0);
        }
      }
    }
    for(const w of this.near(a)){
      if(this.open&&(w===this.plan.areaGate||w===this.plan.railGate))continue;
      const [x,z,h,d,y]=w;
      if(a.y>=ground(this.level,x,z)+y-.025&&(this.open||!this.partition.has(w)))continue;
      const dx=a.x-clamp(a.x,x-h/2,x+h/2),dz=a.z-clamp(a.z,z-d/2,z+d/2);
      const len=Math.hypot(dx,dz);
      if(len>=r) continue;
      if(a.state==='thrown'||a.boss&&a.rush&&a.state==='attack'||a.flight>0){
        for(const c of this.cover)if(c.wall===w)c.struck=true;
      }
      if(len>1e-6) {
        a.x+=dx*(r/len-1); a.z+=dz*(r/len-1);bounce(dx/len,dz/len);
      } else if(h/2-Math.abs(a.x-x)<d/2-Math.abs(a.z-z)){
        const s=Math.sign(a.x-x)||1;a.x=x+s*(h/2+r);bounce(s,0);
      }else{
        const s=Math.sign(a.z-z)||1;a.z=z+s*(d/2+r);bounce(0,s);
      }
    }
    if(hit)collideOutline(this.level,a,r,bounce);
    a.y=Math.max(this.height(a),a.y);
    return hit;
  }
  integrate(a,dt,thrown=false) {
    const surface=this.height(a);
    const airborne=a.y>surface+(this.elevated(a)?.17:.025)||a.vy>0;
    const air=thrown&&airStep(a.vx,a.vy,a.vz,dt);
    a.x+=air?air.dx:a.vx*dt;a.z+=air?air.dz:a.vz*dt;
    const hit=this.resolve(a,thrown?.54:0);
    const h=this.height(a);
    const stepOff=a.y>h+.36;
    if(airborne||stepOff){
      if(air){a.vy=air.vy;a.y=Math.max(h,a.y+air.dy);}
      else a.y=Math.max(h,a.y+(a.vy-=21*dt)*dt);
    }else a.y=h;
    // Sprünge und Katapulte von unten prallen an der Unterkante ab.
    if(this.underpass(a)&&h<this.bridge[4]-.3){
      const ceiling=this.bridge[4]-(thrown?.94:2.12);
      if(a.y>ceiling){a.y=Math.max(ceiling,h);a.vy=Math.min(0,a.vy);}
    }
    const drag=air&&a.y>h?air.drag:Math.exp(-dt*(thrown?4.4:7.7));
    a.vx*=drag;a.vz*=drag;
    if(a.y===h) a.vy=thrown&&a.vy<-4?-a.vy*.22:0;
    return hit;
  }
}
