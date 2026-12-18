// Separater enger Ausschnitt im selben WebGL-Kontext. Ein zweites Rig im
// Kostüm der Runde hält den Blick zur Regiekamera auch beim Weglaufen.
import {createActor} from '../characters/models.js';
const T=window.THREE;
export class Closeup{
 constructor(g,ink){
  this.scene=new T.Scene();this.scene.background=new T.Color(0xffffff);
  this.actor=createActor('hero',g.hero,g.player.costume,ink);
  this.scene.add(this.actor.root);
  this.actor.root.traverse(o=>{if(o.name?.startsWith('Griff'))o.visible=false});
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.05,8);
  this.head=this.actor.root.getObjectByName('Kopf');
  this.center=new T.Vector3();this.time=0;this.node=document.getElementById('portrait');
 }
 draw(gl,g,dt,s){
  if(!this.node||document.getElementById('hud').hidden)return;
  const {left,top,width,height}=this.rect??=this.node.getBoundingClientRect();
  if(!width||!height)return;
  const a=g.player,impact=!s.flashes&&a.flash>0;
  const banner=['special','finisher','counter','launch'].includes(a.state);
  const t=this.time+=s.reduced?0:dt;
  this.actor.update({hero:g.hero,state:'idle',speed:0,weapon:-1,t,yaw:0,duration:Infinity},s.reduced?0:dt);
  this.actor.root.rotation.set(0,Math.sin(t*1.02)*.18+(s.reduced?0:impact?-.56:banner?.32:-.1),s.reduced?0:impact?.18:Math.cos(t*1.4)*.04);
  this.actor.root.updateMatrixWorld(true);
  this.head.getWorldPosition(this.center);
  this.center.y-=g.hero===3?.04:.03;
  const size=(g.hero===3?.454:.335)*(banner&&!s.reduced?.9:1);
  this.camera.position.copy(this.center);this.camera.position.z+=3.2;
  this.camera.left=-size*width/height;this.camera.right=-this.camera.left;
  this.camera.top=size;this.camera.bottom=-size;this.camera.updateProjectionMatrix();
  this.scene.background.setHex(impact||banner?0xd40000:0xffffff);
  const x=Math.round(left),y=Math.round(innerHeight-top-height),w=Math.round(width),h=Math.round(height);
  gl.setViewport(x,y,w,h);gl.setScissor(x,y,w,h);gl.setScissorTest(true);
  gl.render(this.scene,this.camera);gl.setScissorTest(false);gl.setViewport(0,0,innerWidth,innerHeight);
 }
 dispose(){this.actor.dispose()}
}
