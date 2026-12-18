import {coverFor} from '../combat/scenery.js';
import {levels,ground} from './data.js';

const P=Math.PI;
function belts(stage,index){
 const [gx,gz]=levels[index].gate;
 for(const side of [-1,1]){
  const z=gz+side*2.24,y=ground(index,gx,z);
  const rail=stage.batch(stage.root,[gx,y,z]),arrows=stage.batch(rail.group);
  rail.box(28,0,.02,0,12.38,.034,1.46);rail.box(113,0,.04,0,12.22,.017,1.3);
  for(let j=-14;j<=14;j++)rail.box(38,j*.42,.058,0,.045,.023,1.28);
  for(let j=-4;j<=4;j++)for(const s of [-1,1]){
   arrows.box(245,j*1.18,.08,s*.23,.16,.022,.62,0,-s*.75);
  }
  const stripe=arrows.done(),base=rail.done();
  stage.jobs.push((g,t)=>{
   base.visible=g?.boss?.phase===2;
   const dir=side*(g?.floor?.backwards?-1:1);
   stripe.rotation.y=dir>0?0:P;
   stripe.position.x=((t*2)%1.18-.59)*dir;
  });
 }
}
// Abmessungen und Bitnummer stammen von der Kollisionsfläche. Bei einem
// Spielstandwechsel wird nur der Zustand des aktuellen Bodens ausgelesen.
export function breakables(stage,index){
 if(index===6)belts(stage,index);
 const flag=stage.batch();
 flag.cone('red',0,0,0,.64,.62,.64,P);
 flag.box(0,0,.53,0,1.79,.42,.11);
 flag.label('GREIFEN',0,.53,.066,1.7,.38,0,'red');
 const sign=flag.done();sign.scale.setScalar(.74);
 // Das Schild bleibt auch beim manuellen Umschwenken von vorn lesbar.
 for(const mesh of sign.children)mesh.onBeforeRender=(_renderer,_scene,camera)=>{
  sign.quaternion.copy(camera.quaternion);sign.updateMatrixWorld(true);
 };
 stage.jobs.push((g,t)=>{
  const e=g?.floor?.gift;
  sign.visible=!!e&&e.hp>0&&g.boss?.hp>0&&e!==g.held&&e.state==='stun'&&!e.caught;
  if(sign.visible){
   sign.position.set(e.x,e.y+2.49+.08*Math.sin(t*4),e.z);

  }
 });
 for(const kit of coverFor(index)){
  const [x,z,w,d,h]=kit.wall,span=Math.max(w,d),thick=Math.min(w,d),yaw=w<d?P/2:0;
  const base=stage.batch(stage.root,[x,kit.y,z],yaw);
  const face=stage.batch(base.group),signal=stage.batch(base.group),scrap=stage.batch(base.group);
  const {box,label}=face;
  const half=thick*.5;
  base.box(12,0,.021,0,span+.17,.032,thick+.17);
  for(let j=0;j<8;j++){
   const dx=span*(j/8-.4375);
   base.box(j%2?90:242,dx,.045,0,span*.115,.022,thick);
   signal.box('hot',dx,.074,0,span*.105,.034,thick*1.32);
   scrap.box([10,234,109,246][j%4],dx,.08,.38*Math.sin(j*7.21),span*.125,.086,.35+.16*(j%3),.043,j*.75,j*.022);
   scrap.box(j%3?'red':0,dx,.109,.69*Math.cos(j*9.72),.28,.064,.16,.027,j*1.31);
  }
  box(0,0,h*.5,0,span,h,thick);
  box(236,0,h*.56,0,span-.14,h*.77,thick+.034);
  box('red',0,h*.23,0,span-.11,.18,thick+.079);
  for(const s of [-1,1]){
   box(0,s*span*.34,h*.63,0,.16,h*.65,thick+.08);
   box(242,s*(span*.5-.07),h*.43,0,.1,h*.77,thick+.075);
   for(let j=0;j<5;j++)box(15,s*span*.414,.71+.071*j,0,span*.078,.034,thick+.081);
   const rot=s<0?P:0;
   label(kit.name.toUpperCase(),0,h*.725,s*(half+.049),span*.61,.35,rot);
   label('SCHWER',0,h*.46,s*(half+.053),span*.38,.39,rot,'red');
   for(let j=0;j<4;j++)box(0,s*(span*.23+.05*(j%2)),h*.37+.15*j,0,.055,.22,thick+.087,0,0,s*(j%2?.56:-.56));
  }
  if(index===1||index===2){
   for(let j=-5;j<=5;j++)box(index===1?25:'red',j*span*.079,h-.12,0,.14,.24,thick+.12,0,0,.61);
  }
  if(index===3){
   box(0,span*.4,h+.15,0,.67,.34,.45);
   box(244,span*.4,h+.17,0,.57,.21,.47);
   for(let j=-2;j<=2;j++)box(0,span*.4+j*.081,h+.15,0,.036,.17,.5);
  }
  if(index===4)for(const s of [-1,1])face.ball('red',s*(span*.5-.09),h+.04,0,.44,.44,.44);
  if(index===5)for(const s of [-1,1])for(let j=0;j<3;j++)box(0,s*(span*.36+j*.14),h*.55,0,.063,h*.88,thick+.12);
  if(index===6)for(let j=-4;j<=4;j++)face.cone(245,j*.37,h+.12,0,.26,.35+.19*Math.sin(j*2),.29);
  if(index===7)for(const s of [-1,1])for(let j=0;j<3;j++)box(j?'red':0,s*span*.42,.98+j*.21,0,.32,.115,thick+.115);
  const main=face.done(),lamp=signal.done(),broken=scrap.done();
  stage.scene.userData.occluders.push(main);
  base.done();
  stage.jobs.push((game,t)=>{
   const c=game?.floor?.cover[kit.index]||kit;
   main.visible=c.active;broken.visible=c.broken;
   lamp.visible=c.opening>0&&c.opening<=.75&&Math.sin(t*19)>-.25;
   main.rotation.z=c.opening>0?(index===2?.22: .015)*Math.sin(t*(index===2?8:45)):0;
   broken.scale.y=1+Math.max(0,c.lit)*3*Math.abs(Math.sin(t*19));
  });
 }
}
