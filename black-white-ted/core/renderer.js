import {createSigns} from '../ui/signs.js';
import {updateMechanics} from '../levels/mechanics.js';
import {Closeup} from './closeup.js';
import {impact,afterimages} from '../shaders/impact.js';
import {makeInk,vary} from '../shaders/ink.js';
import {Rig} from './camera.js';
import {Effects} from './effects.js';
import {buildWorld,buildSkyline} from '../levels/world.js';
import {createActor} from '../characters/models.js';
const T=window.THREE;
const vector=new T.Vector3(), ray=new T.Ray();
export class View{
 constructor(canvas,s){
  this.gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  this.camera=new T.PerspectiveCamera(40,1,.07,105);this.rig=new Rig(this.camera);
  this.ink=makeInk();this.s=s;this.scale=1;
  this.circle=new T.CircleGeometry(1,24);this.shade=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.58,depthWrite:false});
  this.bullet=new T.IcosahedronGeometry(.19);this.bulletMat=new T.MeshBasicMaterial({color:0xff1010});
  this.gl.info.autoReset=false;this.time=0;this.resize();
 }
 resize(){
  if(this.closeup)this.closeup.rect=null;
  const s=this.s,auto=s.quality===0,scale=auto?this.scale:[1,.62,.87,1.16][s.quality];
  const ratio=Math.min(1.5,devicePixelRatio,Math.sqrt(2100000/(innerWidth*innerHeight)))*scale*s.resolution;
  this.gl.setPixelRatio(ratio);this.gl.setSize(innerWidth,innerHeight,false);
  this.camera.aspect=innerWidth/innerHeight;if(this.level>=0)this.camera.fov=this.camera.aspect<1.25?66:54;this.camera.updateProjectionMatrix();
  this.ink.resize(innerWidth*ratio,innerHeight*ratio,scale<.71?0:scale<.9?.68:1);
 }
 reset(){
  this.signs?.dispose();this.signs=null;
  this.closeup?.dispose();this.closeup=null;
  this.impact?.dispose();this.impact=null;this.stage?.dispose();this.effects?.dispose();this.effects=null;
  for(const actor of this.actors?.values()||[])this.remove(actor);
  for(const o of this.cutouts||[])o.tint.dispose();
  this.actors=new Map();this.bullets=[];this.cutouts=[];this.scene=new T.Scene();this.scene.background=new T.Color(0xffffff);
  this.rig.reset();this.menuActor=null;this.level=-1;
 }
 menu(hero,costume,select=false){
  if(this.menuActor&&this.hero===hero&&this.costume===costume){this.select=select;return}
  this.reset();this.hero=hero;this.costume=costume;this.select=select;
  this.stage=buildSkyline(this.scene,this.ink);
  this.menuActor={hero,weapon:-1,yaw:0,x:0,y:0,z:0,state:'idle',t:0,speed:0,duration:Infinity};
  this.add(this.menuActor,true);this.camera.fov=40;this.camera.updateProjectionMatrix();
 }
 arena(g){
  this.reset();this.level=g.level;this.hero=g.hero;this.costume=g.player.costume;
  this.closeup=new Closeup(g,this.ink);
  this.stage=buildWorld(this.scene,g.level,this.ink);this.signs=createSigns(this.scene);this.effects=new Effects(this.scene);this.impact=impact(this.scene);
  this.stage.settings=this.s;
  this.cutouts=this.scene.userData.occluders.map(obj=>({obj,box:new T.Box3().setFromObject(obj),tint:vary(obj,'visibility')}));
  this.camera.fov=innerWidth/innerHeight<1.25?66:54;this.camera.updateProjectionMatrix();
  this.rig.yaw=g.player.yaw-Math.PI;
 }
 add(a,hero){
  const m=createActor(hero?'hero':a.type>=16?'boss':'enemy',hero?this.hero:a.type%16,hero?this.costume:0,this.ink);
  this.ink.outline(m.root,hero);m.tint=vary(m.root,'flash');
  if(a.type===14)m.cloak=vary(m.root,'visibility');
  m.shadow=new T.Mesh(this.circle,this.shade);m.shadow.rotation.x=-Math.PI/2;
  m.shadow.scale.set(a.boss?1.6:.69,a.boss?.88:.43,1);
  this.scene.add(m.root,m.shadow);if(hero&&this.hero===1&&this.level>=0)m.trail=afterimages(m.root,this.scene);this.actors.set(a,m);return m;
 }
 remove(m){m.root.removeFromParent();m.shadow.removeFromParent();m.tint.dispose();m.trail?.dispose();m.cloak?.dispose();m.dispose()}
 render(g,dt,fly=0){
  this.time+=dt;
  if(!g){
   const a=this.menuActor,m=this.actors.get(a),c=this.camera;
   const shift=this.select?.235:.202;
   c.position.set(0,1.22,4);c.lookAt(0,1.25,0);
   a.t+=dt;m.update(a,this.s.reduced?0:dt);
   m.root.position.set(Math.min(1.8,c.aspect*2.91*shift),0,0);
   m.root.rotation.y=-.3+(this.s.reduced?0:.21*Math.sin(this.time*.9));
   m.root.scale.setScalar(this.select?1:1.06);
   m.shadow.position.copy(m.root.position);
   this.stage.update(null,this.s.reduced?0:dt);
  }else{
   if(this.level!==g.level)this.arena(g);
   const step=g.hitstop>0?0:dt;
   this.rig.follow(g,dt,this.s,fly);this.signs.draw(g,this.s.reduced);
   const portrait=g.phase==='win'||g.phase==='loss'?g.player:(fly||g.boss?.state==='dead')&&g.boss?g.boss:null;
   this.stage.update(portrait?{...g,props:[],roomProps:null}:g,step);this.effects.draw(dt,g.level,g);
   this.effects.root.visible=!portrait||g.boss?.state==='dead';this.impact.tick(dt);
   this.scene.userData.showFurnishings?.(g,this.camera);
   const active=new Set([g.player,...g.enemies]);
   for(const [a,m] of this.actors)if(!active.has(a)){this.remove(m);this.actors.delete(a)}
   for(const a of active){
    const m=this.actors.get(a)||this.add(a,a===g.player);
    m.root.visible=m.shadow.visible=!portrait||a===portrait;
    m.root.position.set(a.x,a.y,a.z);m.root.rotation.y=a.yaw;
    m.shadow.position.set(a.x,g.floor.height(a)+.028,a.z);
    m.cloak?.set(1-.72*(a.hiddenCoat||0));m.tint.set(!portrait&&a.flash>0&&!this.s.flashes?.76:0);
    const far=this.camera.position.distanceToSquared(m.root.position)>340;
    m.skip=far&&!m.skip;
    if(!m.skip){
     if(a===g.player)a.lookAt=g.target?{x:g.target.x,y:g.target.y,z:g.target.z}:null;
     m.update(a,step*(far?2:1),g.floor);updateMechanics(m,a,g,this.s.reduced);
    }
    m.trail?.draw(!portrait&&!this.s.reduced&&['special','dodge','dash','route'].includes(a.state));
   }
   this.bullets.forEach(m=>m.visible=false);
   const ammo=g.shells?.length?g.shots.concat(g.shells):g.shots;
   ammo.forEach((a,i)=>{
    let m=this.bullets[i];
    if(!m){m=this.bullets[i]=new T.Mesh(this.bullet,this.bulletMat);this.scene.add(m)}
    m.visible=!portrait;m.position.set(a.x,a.y,a.z);m.scale.set(a.flight?1.65:1,a.flight?1.5:1,a.flight?1.65:2.1);m.rotation.y=a.yaw||0;
   });
   ray.origin.copy(this.camera.position);ray.direction.subVectors(this.rig.focus,ray.origin);
   const len=ray.direction.length();ray.direction.normalize();
   for(const o of this.cutouts){
    if(o.obj.position.y>3&&!o.obj.userData?.overhead){o.tint.set(1);continue;}
    const fade=ray.intersectBox(o.box,vector)&&vector.distanceTo(ray.origin)<len;
    o.tint.set(fade?.15:1);
   }
  }
  this.gl.info.reset();this.gl.render(this.scene,this.camera);
  if(g)this.closeup.draw(this.gl,g,dt,this.s);
 }
 project(a,height=0){
  vector.set(a.x,a.y+height,a.z).project(this.camera);
  return {x:(vector.x*.5+.5)*innerWidth,y:(.5-vector.y*.5)*innerHeight,behind:vector.z>1};
 }
}
