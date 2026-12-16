'use strict';
// Reused comic decals, drawn in world space. No camera-wide flashes.
window.boardingArcade=function({T,scene,camera,foes,calm,sight,walkable,floorAt,damage,accent}){
  function decal(kind){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const pen=canvas.getContext('2d');
    pen.translate(128,128);
    const tint=kind==='pop'?'#ffbf53':'#a7eaff';
    function star(x,y,r,n){
      pen.beginPath();
      for(let i=0;i<2*n;i++){
        const a=Math.PI*i/n-Math.PI/2,d=i%2?r*.52:r;
        pen.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
      }
      pen.closePath();pen.stroke();pen.fill();
    }
    pen.fillStyle=tint;pen.strokeStyle='#212428';pen.lineWidth=6;pen.lineJoin='round';
    if(kind==='orbit'){
      star(-73,17,40,5);star(0,-18,51,5);star(73,17,40,5);
    }else{
      star(0,0,119,kind==='pop'?13:8);
      pen.fillStyle='#302925';
      if(kind==='pop'){
        for(const [x,y,r] of [[0,15,26],[-35,-7,10],[-13,-28,11],[13,-28,11],[35,-7,10]]){
          pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill();
        }
      }else{
        const bolt=new Path2D('M8 -50 L-32 5 L-5 5 L-17 49 L34 -10 L6 -10 L18 -50Z');
        pen.fill(bolt);
      }
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    return new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false});
  }
  const faces={pop:decal('pop'),star:decal('star')},orbit=decal('orbit');
  const badge=new T.Sprite(faces.pop),point=new T.Vector3(),focus=new T.Vector3();
  badge.visible=false;scene.add(badge);
  const dizzy=new Map(),pool=[];
  let started=-10;
  function use(kind,player,story,now){
    if(now-started<.72||!story[kind])return false;
    // Snap the comic effect to a visible character in the central part of the screen.
    let best=.48,chosen=null;
    for(const f of foes){
      if(!f.mesh.visible||f.hp<=0)continue;
      point.copy(f.mesh.position).project(camera);
      const score=Math.hypot(point.x,point.y);
      if(point.z>1||point.z< -1||score>best||!sight(player.x,player.z,f.x,f.z))continue;
      best=score;chosen=f;
    }
    if(chosen)focus.copy(chosen.mesh.position);
    else{
      focus.copy(camera.position);
      for(let i=1;i<=16;i++){
        const x=player.x+Math.sin(player.yaw)*i*.4,z=player.z-Math.cos(player.yaw)*i*.4;
        if(!walkable(x,z))break;
        focus.set(x,floorAt(z)+1,z);
      }
    }
    story[kind]--;started=now;accent(kind);
    badge.material=faces[kind];badge.position.copy(focus).lerp(camera.position,.14);
    badge.visible=true;
    for(const f of foes){
      if(!f.mesh.visible||f.hp<=0||Math.hypot(f.x-focus.x,f.z-focus.z)>3.5||
        !sight(focus.x,focus.z,f.x,f.z))continue;
      if(kind==='pop')damage(f,3);
      else{
        const until=now+(f.captain?1.2:3);
        f.brain.stagger=Math.max(f.brain.stagger,until);
        let mark=dizzy.get(f);
        if(!mark){
          const sprite=pool.pop()||new T.Sprite(orbit);scene.add(sprite);sprite.scale.setScalar(.83);
          mark={sprite};dizzy.set(f,mark);
        }
        mark.until=until;
      }
    }
    tick(now);return true;
  }
  function tick(now){
    if(badge.visible){
      const t=(now-started)/.65;
      badge.visible=t<1;
      badge.scale.setScalar(calm?1.35:.6+2.1*(1-(1-t)**3));
      badge.material.opacity=Math.min(1,Math.max(0,(1-t)*1.55));
    }
    for(const [f,mark] of dizzy){
      if(now>=mark.until||!f.mesh.visible||f.hp<=0){
        scene.remove(mark.sprite);pool.push(mark.sprite);dizzy.delete(f);
      }else{
        mark.sprite.position.copy(f.mesh.position);
        mark.sprite.position.y+=1.17+(calm?0:.064*Math.sin(now*9));
      }
    }
  }
  function reset(){
    started=-10;badge.visible=false;
    for(const [f,mark] of dizzy){
      if(f.brain.stagger===mark.until)f.brain.stagger=0;
      scene.remove(mark.sprite);pool.push(mark.sprite);
    }
    dizzy.clear();
  }
  return {use,tick,reset};
};
