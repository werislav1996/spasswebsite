import {upper} from '../levels/extensions.js';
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
    this.cells=new Map();
    this.nodes=[];
    this.plan.walls.concat([this.plan.areaGate]).forEach(w=>{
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
    this.nodes=this.nodes.filter(n=>this.free(n,.72));
    this.open=false;
    this.closedWalls=this.plan.walls.concat([this.plan.areaGate]);
  }
  height(a) {
    let h=ground(this.level,a.x,a.z,a.deck&&a.y===undefined?Infinity:a.y);
    if(a.y===undefined||a.y<=h+.2)return h;
    for(const w of this.near(a)) {
      if(this.open&&w===this.plan.areaGate) continue;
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
  free(a,r=.5) {
    const [x,X,z,Z]=this.plan.bounds;
    if(a.x<x+r||a.x>X-r||a.z<z+r||a.z>Z-r) return false;
    if(a.z>this.annex.start-r&&!this.elevated(a)){
      for(const ramp of this.ramps){
        const t=(a.z-ramp.start)*ramp.side;
        if(t>.5&&t<ramp.length+r&&Math.abs(a.x-ramp.cx)<ramp.w+r)return false;
      }
    }
    return !this.near(a).some(w=>(!this.open||w!==this.plan.areaGate)&&
      Math.abs(w[0]-a.x)<w[2]/2+r && Math.abs(w[1]-a.z)<w[3]/2+r);
  }
  clear(a,b,r=0) {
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
    for(const w of this.open?this.plan.walls:this.closedWalls){
      if(Math.min(a.y,b.y)>w[4]+ground(this.level,w[0],w[1])) continue;
      const sx=w[0]-a.x,sz=w[1]-a.z,hx=w[2]/2+r,hz=w[3]/2+r;
      const x1=(sx-hx)/(dx||1e-9),x2=(sx+hx)/(dx||1e-9);
      const z1=(sz-hz)/(dz||1e-9),z2=(sz+hz)/(dz||1e-9);
      if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<=Math.min(1,Math.max(x1,x2),Math.max(z1,z2))) return false;
    }
    return true;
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
    if(a.pathTime>0 && a.way && dist(a,a.way)>.35) return a.way;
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
  resolve(a,restitution=0) {
    const [minX,maxX,minZ,maxZ]=this.plan.bounds,r=a.radius;
    let hit=false;
    const bounce=(nx,nz)=>{
      hit=true;
      const dot=a.vx*nx+a.vz*nz;
      if(dot<0){a.vx-=(1+restitution)*dot*nx;a.vz-=(1+restitution)*dot*nz;}
    };
    if(a.x<minX+r||a.x>maxX-r){bounce(a.x<minX+r?1:-1,0);a.x=clamp(a.x,minX+r,maxX-r);}
    if(a.z<minZ+r||a.z>maxZ-r){bounce(0,a.z<minZ+r?1:-1);a.z=clamp(a.z,minZ+r,maxZ-r);}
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
      if(this.open&&w===this.plan.areaGate) continue;
      const [x,z,h,d,y]=w;
      if(a.y>=ground(this.level,x,z)+y-.025) continue;
      const dx=a.x-clamp(a.x,x-h/2,x+h/2),dz=a.z-clamp(a.z,z-d/2,z+d/2);
      const len=Math.hypot(dx,dz);
      if(len>=r) continue;
      if(len>1e-6) {
        a.x+=dx*(r/len-1); a.z+=dz*(r/len-1);bounce(dx/len,dz/len);
      } else if(h/2-Math.abs(a.x-x)<d/2-Math.abs(a.z-z)){
        const s=Math.sign(a.x-x)||1;a.x=x+s*(h/2+r);bounce(s,0);
      }else{
        const s=Math.sign(a.z-z)||1;a.z=z+s*(d/2+r);bounce(0,s);
      }
    }
    a.y=Math.max(this.height(a),a.y);
    return hit;
  }
  integrate(a,dt,thrown=false) {
    const surface=this.height(a);
    const airborne=a.y>surface+(this.elevated(a)?.17:.025)||a.vy>0;
    a.x+=a.vx*dt;a.z+=a.vz*dt;
    const hit=this.resolve(a,thrown?.54:0);
    const h=this.height(a);
    const stepOff=a.y>h+.36;
    a.y=airborne||stepOff?Math.max(h,a.y+(a.vy-=21*dt)*dt):h;
    // Sprünge und Katapulte von unten prallen an der Unterkante ab.
    if(this.underpass(a)&&h<this.bridge[4]-.3){
      const ceiling=this.bridge[4]-(thrown?.94:2.12);
      if(a.y>ceiling){a.y=Math.max(ceiling,h);a.vy=Math.min(0,a.vy);}
    }
    const drag=Math.exp(-dt*(thrown?(a.y>h?.59:4.4):7.7));
    a.vx*=drag;a.vz*=drag;
    if(a.y===h) a.vy=thrown&&a.vy<-4?-a.vy*.22:0;
    return hit;
  }
}
