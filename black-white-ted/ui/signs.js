import {stationHint} from '../combat/outposts.js';
import {dist} from '../combat/rules.js';

// Ein Richtungspfeil pro Weg. Im Nahbereich übernimmt das Schild über der Maschine.
export function directions(hud,g){
 const group=document.getElementById('directions'),d=g.district,p=g.player;
 const live=d&&!g.boss&&!g.challenge&&g.phase==='play';
 group.hidden=!live||!!g.held;
 if(group.hidden)return;
 const pad=g.padActive;
 const button=document.body.classList.contains('touch')?'C':pad?'RB':'E';
 const active=d.inRange&&!d.cleared;
 const n=g.unlocked;
 const markers=d.cleared&&n<5?[]:d.markers;
 const mini=d.mini,task=document.getElementById('assignment');
 if(mini){
  task.textContent=mini.name+' · '+mini.hp+' LP · '+(mini.shield?'Ansturm ausweichen':'Schild weg!');
 }else if(!d.cleared&&n<5){
  task.textContent=[active?button+' · '+d.backup.label:'Wurf ins Gerät oder Schalter',d.high.label+' oder '+d.low.label,
   d.postIndex<2?stationHint(g):'Zur Wache · '+d.name,active?button+' · '+d.lever.label:d.lever.label,'Zum Bosszugang'][n];
 }else if(n===5)task.textContent=g.bossReady?'Boss rufen oder weiterkämpfen':'Zurück zum Bosszugang';
 if(active)document.getElementById('context').textContent=button+' · '+d.switch.label;
 if(g.bossReady){group.hidden=true;return}
 const yaw=hud.view.rig.yaw;
 for(let i=0;i<2;i++){
  const el=group.children[i],goal=markers[i];
  el.hidden=!goal;
  if(!goal)continue;
  const upper=goal===d.high,first=goal===d.fast;
  const a=hud.view.project(goal,goal.mini?2.9:1.58);
  const height=goal.y-p.y;
  const distance=Math.ceil(Math.hypot(dist(p,goal),height));
  const onScreen=!a.behind&&a.x>innerWidth*.19&&a.x<innerWidth*.81&&a.y>innerHeight*.25&&a.y<innerHeight*.68;
  const side=markers.length>1?(i===1?1:-1):0;
  let dx=0,dz=0;
  if(!onScreen||markers.length===2){
   if(!el.way||el.goal!==goal||el.until<=g.time||el.until>g.time+1){
    el.until=g.time+.25;el.goal=goal;
    el.way=g.floor.steer({x:p.x,y:p.y,z:p.z,radius:p.radius},goal);
   }
   dx=el.way.x-p.x;dz=el.way.z-p.z;
  }
  const angle=onScreen&&markers.length===1?Math.PI:Math.atan2(dx,-dz)+yaw;
  const caption=goal.label||goal.name;
  const label=(first?'Wurf · ':upper?'Oben · ':goal===d.low?'Unten · ':'')+caption;
  el.lastElementChild.textContent=label+(distance>2?' '+distance+' m':'');
  el.firstElementChild.style.transform='rotate('+angle+'rad)';
  el.style.left=(onScreen?Math.min(.83,Math.max(.17,a.x/innerWidth))*100:50+side*15)+'%';
  el.style.top=(onScreen?Math.max(27,Math.min(65,a.y/innerHeight*100-5)):25)+'%';
  if(markers.length===2){
   el.style.left=(50+side*15)+'%';el.style.top='26%';
  }
 }
}

// Die Markierungen liegen auf der jeweiligen Ebene. Die Bühne verwaltet sie mit ihren Requisiten.
export function createSigns(scene){
 const T=window.THREE;
 const ring=new T.RingGeometry(1,1.09,32),post=new T.OctahedronGeometry(.24);
 const ink=new T.MeshBasicMaterial({color:0x140d09,side:T.DoubleSide});
 const red=new T.MeshBasicMaterial({color:0xef161c,side:T.DoubleSide});
 const white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
 // Die Frontplatte folgt der Blickrichtung der Wache. Der schraffierte
 // Streifen markiert genau die vorher festgelegte, an Wänden endende Spur.
 const plate=new T.Group(),box=new T.BoxGeometry(1,1,1),trail=new T.Group();
 const tile=(root,mat,x,y,z,w,h,l)=>{
  const m=new T.Mesh(box,mat);m.position.set(x,y,z);m.scale.set(w,h,l);root.add(m);return m;
 };
 tile(plate,ink,0,1.04,.55,1.19,1.34,.115);
 tile(plate,white,0,1.04,.615,1.09,1.24,.02);
 tile(plate,red,0,1.03,.64,.98,1.12,.02);
 for(let i=0;i<3;i++){
  const h=.72+i*.26;
  tile(plate,white,-.17,h,.67,.4,.087,.02).rotation.z=-.43;
  tile(plate,white,.17,h,.67,.4,.087,.02).rotation.z=.43;
 }
 for(let i=0;i<13;i++)tile(trail,i%2?red:ink,0,.055,i*.52,1.84,.035,.22);
 scene.add(plate,trail);
 const drawGuard=g=>{
  const e=g.district?.mini;
  plate.visible=!!(e?.hp&&e.shield&&!g.challenge&&e!==g.held&&e.state!=='thrown');
  trail.visible=plate.visible&&!!e.guardRun&&e.state==='windup';
  if(plate.visible){plate.position.set(e.x,e.y,e.z);plate.rotation.y=e.yaw;}
  if(!trail.visible)return;
  const a=e.guardRun.heading;trail.rotation.y=a;trail.position.copy(plate.position);
  let clear=true;
  for(const segment of trail.children){
   const z=segment.position.z,q={x:e.x+Math.sin(a)*z,z:e.z+Math.cos(a)*z,y:e.y};
   clear=clear&&g.floor.free(q,.42);segment.visible=clear;
   segment.position.y=g.floor.height(q)-e.y+.065;
  }
 };
 const spots=[0,1].map(i=>{
  const root=new T.Group();
  for(let k=0;k<3;k++){
   const m=new T.Mesh(ring,[ink,white,red][k]);
   m.rotation.x=-Math.PI/2;m.scale.setScalar(1.58-.13*k);root.add(m);
  }
  const gem=new T.Mesh(post,i?white:red);gem.scale.y=1.85;root.add(gem);scene.add(root);
  return {root,gem};
 });
 return {
  draw(g,reduced){
   drawGuard(g);
   spots.forEach(({root,gem},i)=>{
    const d=g.district,o=d?.markers[i];
    root.visible=!!o&&!g.challenge&&!g.boss&&g.phase==='play'&&(!d.cleared||g.unlocked===5);
    if(!root.visible)return;
    root.position.set(o.x,o.y+.065,o.z);
    gem.position.y=(o.mini?2.6:1.7)+(reduced?0:Math.sin(g.time*4)*.13);
    gem.rotation.y=reduced?0:g.time*1.3;
   });
  },
  dispose(){for(const item of [box,ring,post,ink,red,white])item.dispose();}
 };
}
