import {levels} from '../levels/data.js';
const T=window.THREE,clamp=T.MathUtils.clamp;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export class Rig {
 constructor(camera){this.camera=camera;this.reset()}
 reset(){this.yaw=0;this.pitch=.39;this.manual=0;this.shake=0;this.radius=6;this.lift=0;this.focus=null}
 turn(x,y,s){
  if(!x&&!y)return;
  this.yaw-=x*.004*s.sensitivity;
  this.pitch=clamp(this.pitch+y*.002*s.sensitivity,.19,.89);
  this.manual=2;
 }
 follow(g,dt,s,fly=0){
  const a=g.player,b=g.chainChoice?g.chainChoice.target:g.held?g.throwAim:g.target?.hp>0?g.target:g.boss;
  const show=g.floor.show;
  // Bei Angriffen wird die Warnfläche nie durch den Maschinenschwenk verdrängt.
  const unsafe=show&&(g.boss?.hazard||g.shots?.length||g.shells?.length||
    g.enemies.some(e=>e.hp>0&&(e.state==='windup'||e.state==='attack'||e.plan?.flight)));
  const track=show&&!unsafe&&!s.reduced&&!fly&&this.manual<=0&&
   Math.hypot(show.x-a.x,show.z-a.z)<11&&g.floor.clear(a,show.o,.09);
  const push=track?Math.sin(Math.PI*show.left/show.duration):0;
  const ending=g.boss?.state==='dead',finishing=a.state==='finisher',special=a.state==='special';
  const punch=!s.reduced&&(finishing||special)?Math.sin(Math.PI*Math.min(1,a.t/a.duration)):0;
  this.manual-=dt;
  if(!this.focus)this.focus=new T.Vector3(a.x,a.y+1,a.z);
  if(b&&!fly&&this.manual<=0&&s.autoAim){
   const delta=wrap(Math.atan2(a.x-b.x,a.z-b.z)-this.yaw);
   this.yaw+=clamp(delta,-1,1)*dt*(s.reduced?1:2.45);
  }
  const orbit=this.yaw+punch*(finishing?.72:[.32,-.48,.56,-.3][g.hero]);
  const u=Math.sin(orbit),v=Math.cos(orbit), groundY=g.floor.height(a);
  const focus=this.focus;
  focus.x+=(a.x-u*1.25-focus.x)*(1-Math.exp(-dt*14));
  focus.z+=(a.z-v*1.25-focus.z)*(1-Math.exp(-dt*14));
  // Beide Landestellen und der Scheitelpunkt des Doppelsprungs bleiben im Bild.
  const leap=g.boss?.variant==='encoreLeap'&&!ending&&g.boss.state!=='dead';
  this.lift+=((leap?1:0)-this.lift)*(1-Math.exp(-dt*5.8));
  focus.y+=(groundY+1.04+this.lift*.91+(a.y-groundY)*.43-focus.y)*(1-Math.exp(-dt*9));
  if((g.held||g.chainChoice)&&b){
   const gaze=1-Math.exp(-dt*3.5);
   focus.x+=(b.x-focus.x)*gaze*.52;focus.z+=(b.z-focus.z)*gaze*.52;
  }
  if(push){
   const k=1-Math.exp(-dt*13*push);
   focus.x+=(show.x-focus.x)*k;focus.z+=(show.z-focus.z)*k;
   focus.y+=(show.y+.25-focus.y)*k;
  }
  const l=levels[g.level],bounds=l.bounds;
  let radius=s.distance+Math.min(1.5,g.enemies.length*.19)+(g.boss?1.1:0)+punch*(finishing?-1.45:special&&g.hero===3?1.3:-.94);
  if(g.held||g.chainChoice)radius+=.64;
  radius-=push*1.24;
  radius+=this.lift*1.52;
  // Sweep the camera boom from the subject towards the desired position.
  for(let i=1.8;i<radius;i+=.2){
   const x=a.x+u*(i-1.2),z=a.z+v*(i-1.2),y=focus.y+i*Math.tan(this.pitch);
   if(!g.floor.inside({x,z},.24)||x<bounds[0]+.6||x>bounds[1]-.6||z<bounds[2]+.6||z>bounds[3]-.6||
    g.floor.walls.some(([wx,wz,w,d,h])=>y<h+.3&&Math.abs(x-wx)<w/2+.3&&Math.abs(z-wz)<d/2+.3)){radius=Math.max(i-.4,3.55);break}
  }
  this.radius=radius<this.radius?radius:this.radius+(radius-this.radius)*(1-Math.exp(-dt*6));
  const r=this.radius,cam=this.camera;
  this.shake=Math.max(0,this.shake-dt*.86);
  const kick=s.reduced?0:this.shake*s.shake;
  cam.position.set(focus.x+u*r,focus.y+r*Math.tan(this.pitch)+Math.max(0,4.8-r)*.65,focus.z+v*r);
  cam.position.y+=punch*(g.hero===2?1.24:finishing?-.43:.31);
  if(fly&&!s.reduced){
   const f=fly*fly*(3-2*fly);
   cam.position.y+=f*(g.boss?1.9:5.4);
   const side=Math.sin(Math.PI*fly)*(g.boss?.85:3.4)*(g.level%2?1:-1);
   cam.position.x+=v*side-u*f*2;
   cam.position.z-=u*side+v*f*2;
  }
  cam.position.x+=kick*(Math.random()-.5);cam.position.y+=kick*(Math.random()-.5);
  const overhead=g.floor.deckHeight?.(a);
  if(Number.isFinite(overhead)&&a.y<overhead-1.8)cam.position.y=Math.min(cam.position.y,overhead-.66);
  cam.lookAt(focus);
  // Portraits use a short, obstacle-aware rail in the arena itself.
  const final=g.phase==='win'||g.phase==='loss';
  if((fly&&g.boss)||ending||final){
   const who=final?a:g.boss,dist=final?3.85:ending?6.15:g.level===7?5.35:4.8;
   const death=ending&&!final?clamp(who.t/2.35,0,1):0;
   let angle=who.yaw+(s.reduced?0:.33*Math.sin(fly*2)),best=0;
   for(const shift of [0,.46,-.46,.96,-.96,1.75,-1.75,Math.PI]){
    const q=who.yaw+shift+(s.reduced?0:ending&&!final?.52*(death-.5):.24*Math.sin(fly*3));
    let free=.25;
    for(;free<dist;free+=.25){
     const pos={x:who.x+Math.sin(q)*free,z:who.z+Math.cos(q)*free};
     if(!g.floor.free(pos,.31))break;
    }
    if(free>best){best=free;angle=q}
    if(free>=dist)break;
   }
   const si=Math.sin(angle),co=Math.cos(angle),zoom=Math.max(2.4,Math.min(dist,best-.25));
   cam.position.set(who.x+si*zoom,who.y+(final?1.18:1.38)+fly*.32,who.z+co*zoom);
   if(ending&&!final&&!s.reduced)cam.position.y+=Math.sin(death*Math.PI)*1.28;
   const offset=ending&&!final?0:zoom*Math.min(.46,.2*cam.aspect);
   cam.lookAt(who.x-co*offset,who.y+(final?1.15:1.47),who.z+si*offset);
  }
 }
}
