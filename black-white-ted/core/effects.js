import {trajectory} from '../combat/machines.js';
import {ground,levels} from '../levels/data.js';
const T=window.THREE;
const tmp=new T.Object3D();
const random=(a,b)=>a+Math.random()*(b-a);

function spatter(){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=256;
 const c=cvs.getContext('2d');c.fillStyle='#fff';
 for(let i=0;i<104;i++){
  const t=random(0,6.28),r=random(0,111),s=1+(1-r/114)**3*random(2,38);
  c.beginPath();c.ellipse(128+r*Math.cos(t),128+r*Math.sin(t),s*1.6,s*.6,t,0,6.3);c.fill();
 }
 return new T.CanvasTexture(cvs);
}
export class Effects {
 constructor(scene){
  this.root=new T.Group();scene.add(this.root);
  this.pool=Array.from({length:168},()=>({life:0}));this.next=0;
  this.chips=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),this.pool.length);
  this.chips.frustumCulled=false;this.chips.count=0;this.root.add(this.chips);
  this.texture=spatter();this.geo=new T.PlaneGeometry();
  this.marks=Array.from({length:28},()=>{const m=new T.Mesh(this.geo,new T.MeshBasicMaterial({map:this.texture,depthWrite:false,transparent:true,side:T.DoubleSide}));m.visible=false;this.root.add(m);return m});
  this.rings=Array.from({length:6},()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,32),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false}));m.visible=false;this.root.add(m);return m});
  this.arc=new T.InstancedMesh(new T.SphereGeometry(.075,7,5),new T.MeshBasicMaterial({color:0xff1010,depthTest:false}),19);
  this.arc.renderOrder=46;this.arc.frustumCulled=false;this.arc.visible=false;this.root.add(this.arc);
  this.reticle=new T.Mesh(new T.RingGeometry(.91,1,36),new T.MeshBasicMaterial({color:0xd40000,side:T.DoubleSide,depthTest:false}));
  this.reticle.renderOrder=47;this.reticle.visible=false;this.root.add(this.reticle);
  this.n=0;this.j=0;
 }
 burst(e,s,level){
  const {x,y,z,yaw=0,heavy,kill,special}=e;
  if(!Number.isFinite(x+y+z))return;
  const color=s.black?0x000000:0xd40000;
  const count=Math.round((kill?28:heavy?19:11)*[.35,1,1.45,2.1][s.ink]*s.particles);
  for(let i=0;i<count;i++){
   const angle=yaw+random(-1.4,1.4),v=random(1,heavy?9:6),part=this.pool[this.next++%this.pool.length];
   Object.assign(part,{x,y:y+.35,z,vx:Math.sin(angle)*v,vy:random(.6,5.7),vz:Math.cos(angle)*v,life:random(.18,.66),size:random(.026,.105),debris:kill&&i%4===0,tint:i%4?color:i%8?0x080808:0xffffff});
  }
  const ring=this.rings[this.j++%6];
  ring.position.set(x,y+.5,z);ring.visible=true;ring.material.color.set(special?color:0xffffff);
  ring.rotation.set(special?-Math.PI/2:0,yaw,0,'YXZ');ring.userData={t:0,max:special?6:heavy?1.65:.86};
  if(!s.ink)return;
  const mark=this.marks[this.n++%28],size=(kill?3:heavy?2.1:1.35)*(.76+s.ink*.24);
  mark.position.set(x,ground(level,x,z,y-1)+.035,z);mark.rotation.set(-Math.PI/2,0,-yaw+random(-1,1));
  const [left,right,back,front]=levels[level].bounds;
  if(Math.min(x-left,right-x,z-back,front-z)<1.5){
   mark.position.y=y+.9;
   if(x-left<1.5||right-x<1.5){mark.position.x=x-left<1.5?left+.16:right-.16;mark.rotation.set(0,Math.PI/2,0)}
   else {mark.position.z=z-back<1.5?back+.16:front-.16;mark.rotation.set(0,0,0)}
  }
  mark.scale.set(size*.83,size,1);mark.visible=true;mark.material.color.set(color);mark.userData.life=16;
 }
 aim(g){
  const target=g.held&&g.player.state!=='finisher'&&g.throwAim;
  this.arc.visible=this.reticle.visible=!!target;
  if(!target)return;
  const a=g.player,from={x:a.x,y:a.y+1,z:a.z},flight=trajectory(from,target);
  for(let i=0;i<19;i++){
   const t=(i+1)/20*flight.time,k=(1-Math.exp(-t*.59))/(1-Math.exp(-flight.time*.59));
   tmp.position.set(a.x+(target.x-a.x)*k,from.y+.38+flight.lift*t-10.5*t*t,a.z+(target.z-a.z)*k);
   tmp.scale.setScalar(i%3===0?1.15:.62);tmp.rotation.set(0,0,0);tmp.updateMatrix();
   this.arc.setMatrixAt(i,tmp.matrix);
  }
  this.arc.instanceMatrix.needsUpdate=true;
  this.reticle.position.set(target.x,target.y+.78,target.z);
  this.reticle.rotation.set(0,flight.yaw,0);
  this.reticle.scale.setScalar(1.12);
 }
 draw(dt,level,g){
  if(g)this.aim(g);
  let n=0;
  for(const d of this.pool){
   if(d.life<=0)continue;
   d.life-=dt;d.vy-=17*dt;d.x+=dt*d.vx;d.z+=dt*d.vz;d.y+=dt*d.vy;
   const floor=ground(level,d.x,d.z,d.y);
   if(d.y<floor){d.y=floor+.015;d.vy=Math.abs(d.vy)*.27;d.vx*=.65;d.vz*=.65}
   const size=d.size*Math.min(1,Math.max(0,d.life)*8);
   tmp.position.set(d.x,d.y,d.z);tmp.scale.set(size,size*.78,size*(d.debris?1.8:3.1));
   tmp.rotation.set(d.debris?d.life*15:-Math.atan2(d.vy,Math.hypot(d.vx,d.vz)),Math.atan2(d.vx,d.vz),d.life*8,'YXZ');tmp.updateMatrix();
   this.chips.setMatrixAt(n,tmp.matrix);this.chips.setColorAt(n++,new T.Color(d.tint));
  }
  this.chips.count=n;this.chips.instanceMatrix.needsUpdate=true;if(n)this.chips.instanceColor.needsUpdate=true;
  for(const m of this.marks)if(m.visible){m.material.opacity=Math.min(.93,(m.userData.life-=dt)/3);if(m.userData.life<0)m.visible=false}
  for(const r of this.rings)if(r.visible){const d=r.userData;d.t+=dt*4.6;r.scale.setScalar(.1+d.max*d.t);r.material.opacity=1-d.t;if(d.t>1)r.visible=false}
 }
 dispose(){
  this.texture.dispose();this.chips.dispose();this.arc.dispose();this.root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});this.root.removeFromParent();
 }
}