// Runs only in the intercepted mission response, after the arsenal fixture.
window.measureSight=(id,optic)=>{
  const mods=boardingKit.normalize(id,{optic});
  loadWeapon(id,mods);
  focus(true);advanceTime(loadout[0].ads+.08);
  drawTraining(0);
  const sight=camera.getObjectByName('Visierung'),{rear,front}=sight.userData;
  const {width,height}=canvas.getBoundingClientRect();
  const at=(x,y,z)=>{
    const p=sight.localToWorld(new T.Vector3(x,y,z)).project(camera);
    return [p.x*width/2,-p.y*height/2];
  };
  const scope=optic==='acog'&&gear[id].kind==='sniper';
  const mark=scope?scopeGlass.querySelector('svg'):reticle;
  const rect=mark.getBoundingClientRect();
  const hud=[rect.x+rect.width/2-innerWidth/2,rect.y+rect.height/2-innerHeight/2];
  const line=[at(0,0,rear),at(0,0,front)];
  let ratio=null,diameter=null;
  // Project the actual circular vertices on the rear lip. Trim, feet and
  // side drums sit on different Z planes. Measure in CSS pixels at each DPR.
  if(optic==='dot'||optic==='acog'){
    const pos=sight.geometry.attributes.position;
    let x=0,y=0,count=0;
    for(let i=0;i<pos.count;i++){
      if(Math.abs(pos.getZ(i)-rear)>.00001||pos.getY(i)<-.00001)continue;
      const [u,v]=at(pos.getX(i),pos.getY(i),pos.getZ(i));
      x=Math.max(x,Math.abs(u));y=Math.max(y,Math.abs(v));count++;
    }
    verify(count>32&&y>5,'missing rim');
    diameter=2*y;ratio=x/y;
  }
  const offset=Math.max(...line.map(([x,y])=>Math.hypot(x,y)),Math.hypot(...hud));
  const maskOK=scope?!scopeGlass.hidden&&reticle.hidden&&
    [...glassMarks].filter(m=>getComputedStyle(m).display!=='none').length===1:
    scopeGlass.hidden&&!reticle.hidden;
  verify(aimMix===1&&maskOK,'reticle handoff');
  return {id,name:gear[id].name,optic,scope,line,hud,offset,ratio,diameter,
    eye:camera.worldToLocal(sight.localToWorld(new T.Vector3(0,0,rear))).z*-1,
    dpr:devicePixelRatio,buffer:[canvas.width,canvas.height],fov:camera.fov};
};
