'use strict';
((L)=>{
 const $=id=>document.getElementById(id);
 // Erst beim ersten Einsatz einen WebGL-Kontext anlegen. Er bleibt über
 // Kapitelwechsel hinweg erhalten, Szenen und Geometrien haben kürzere Lebensdauer.
 L.display=function display(options){
   const T=THREE,canvas=$('screen'),renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
   const camera=new T.PerspectiveCamera(70,1,.052,270),temp=new T.Vector3();
   const light=new T.SpotLight(0xfff3d5,0,32,.42,.65,1.6);
   const flash=new T.PointLight(0xffbc76,0,6);
   const mobile=matchMedia('(pointer:coarse)').matches;
   let scene,map,world,models,geometry,doorState;
   let width=0,height=0,ratio=1,lastEvent=0,walk=0,hit=0,tilt=0,kick=0,subtitle='',sayUntil=0,record=0;
   let count=0,windowTime=0,adapt=1;
   renderer.autoClear=false;
   function resize(){
     const limit=options.quality==='low'?.68:options.quality==='high'?1.4:adapt;
     const scale=Math.min(devicePixelRatio,limit,Math.sqrt((mobile?1400000:2800000)/(innerWidth*innerHeight)));
     if(width===innerWidth&&height===innerHeight&&ratio===scale)return;
     width=innerWidth;height=innerHeight;ratio=scale;
     renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false);
     camera.aspect=width/height;camera.updateProjectionMatrix();
   }
   function dispose(){
     if(!scene)return;
     models?.dispose();world?.dispose();scene.clear();renderer.renderLists.dispose();
     scene=map=world=models=geometry=doorState=null;
   }
   function load(levelMap,s){
     dispose();map=levelMap;
     scene=new T.Scene();scene.add(light,light.target,flash);
     world=L.world(scene,map);
     doorState={stage:s.stage,open:s.open};geometry=L.nav(map,doorState);
     models=L.models(scene,camera,geometry.sight);
     lastEvent=walk=hit=tilt=kick=sayUntil=record=0;
     count=windowTime=0;adapt=mobile?.86:1;subtitle='';resize();
   }
   function draw(s,hero,dt,look=null,still=false){
     if(!still&&options.quality==='auto'&&dt>0){
       windowTime+=dt;count++;
       if(windowTime>2.6){
         const hz=count/windowTime;
         if(hz<(mobile?30:48))adapt=Math.max(.57,adapt-.12);
         if(hz>57)adapt=Math.min(1,adapt+.05);
         count=windowTime=0;
       }
     }
     resize();
     const player=s.heroes[hero],follow=player.dead?s.heroes.find(m=>!m.dead):null;
     const p=follow||player;
     const events=s.events.filter(e=>e.id>lastEvent);
     const motion=options.motion?1:0;
     for(const e of events){
       lastEvent=Math.max(lastEvent,e.id);
       if(e.kind==='say'){subtitle=e.text;sayUntil=s.time+3.2;}
       if(e.who===hero){
         if(e.kind==='blood')hit=.16;
         if(e.kind==='shot')kick=Math.min(.096,kick+(L.weapons[e.weapon]?.kick||0));
         if(e.kind==='hit')tilt=.05;
       }
     }
     doorState.open=s.open;doorState.stage=s.stage;
     walk+=dt*p.speed*2.7;
     const bob=motion*Math.min(1,p.speed/4)*(p.hp+p.temp<30?.054:.026);
     const aim=look&&!follow&&p.mounted==null?look:p;
     const fov=p.zoom?25:camera.aspect<1?82:70;
     if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
     camera.position.set(p.x,p.y+p.eye+Math.sin(walk)*bob,p.z);
     camera.rotation.set(aim.pitch+kick*(motion?.84:.27),-aim.yaw,motion*tilt+Math.cos(walk*.5)*bob*.25,'YXZ');
     camera.updateMatrixWorld();
     temp.set(0,0,-1).applyQuaternion(camera.quaternion);
     light.position.copy(camera.position);light.position.y-=.06;
     light.target.position.copy(camera.position).addScaledVector(temp,14);
     light.intensity=p.light?86:0;
     flash.position.copy(camera.position).addScaledVector(temp,.7);
     flash.intensity=p.flash*88;
     world.update(s,camera,dt);
     models.update(s,p.id,dt);
     renderer.clear();renderer.render(scene,camera);
     if(!p.zoom&&!p.dead)models.render(renderer);
     if(!still&&(record<=s.time||events.length)){
       L.hud(s,hero,follow?'Du beobachtest '+follow.name:s.time<sayUntil?subtitle:'',hit);
       record=s.time+1/45;
     }
     kick*=Math.exp(-18*dt);tilt*=Math.exp(-13*dt);hit=Math.max(0,hit-dt);
     return events;
   }
   return {load,draw,dispose,renderer,camera};
 };
})(L4);
