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
   let scene,map,world,models,geometry,doorState,shotProfile;
   // Ein allgemeiner Funkspruch darf die gerade eingeblendete Gefahr nicht verdrängen.
   const priority={grab:4,help:4,warning:3,marked:2,alarm:2,fallen:2};
   let width=0,height=0,ratio=1,lastEvent=0,walk=0,hit=0,tilt=0,shotAt=-Infinity,speech=null,sayUntil=0,record=0;
   let count=0,windowTime=0,adapt=1,wasHelping=false;
   renderer.autoClear=false;
   function resize(){
     const ultra=options.quality==='ultra';
     const limit=options.quality==='low'?.68:ultra||options.quality==='high'?1.4:adapt;
     const budget=mobile&&!ultra?1400000:2800000;
     const scale=Math.min(devicePixelRatio,limit,Math.sqrt(budget/(innerWidth*innerHeight)));
     if(width===innerWidth&&height===innerHeight&&ratio===scale)return;
     width=innerWidth;height=innerHeight;ratio=scale;
     renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false);
     camera.aspect=width/height;camera.updateProjectionMatrix();
   }
   function dispose(){
     if(!scene)return;
     $('siteEvent').hidden=$('attackSide').hidden=true;
     models?.dispose();world?.dispose();scene.clear();renderer.renderLists.dispose();
     scene=map=world=models=geometry=doorState=null;
   }
   function load(levelMap,s){
     dispose();map=levelMap;
     scene=new T.Scene();scene.add(light,light.target,flash);
     world=L.world(scene,map,options);
     doorState={stage:s.stage,open:s.open,scene:s.scene};geometry=L.nav(map,doorState);
     models=L.models(scene,camera,geometry.sight,{floor:map.floor,free:geometry.free,zoneAt:map.zoneAt,ray:geometry.ray});
     lastEvent=walk=hit=tilt=sayUntil=record=0;shotAt=-Infinity;
     count=windowTime=0;adapt=mobile?.86:1;speech=null;wasHelping=false;resize();
   }
   // Der Cursor gehört zum Raum und zum aktuellen Kapitel. Beim Wiedereinstieg
   // erhalten alle Effektkanäle denselben Stand, auch bei noch sichtbarem flash.
   function skipEvents(s){
     lastEvent=s.events?.at(-1)?.id??0;
     shotAt=-Infinity;tilt=hit=sayUntil=record=0;
     speech=null;
     models?.skipEvents(s);
   }
   function sight(a,b){return !!geometry&&geometry.sight(a,b);}
   // Die Richtungsanzeige folgt der Kamera auch nach einer Netzrückkehr.
   // Bei stummen Infizierten ist sie automatisch aktiv.
   const attacks={leap:'Sprung',pull:'Greifarm',spray:'Sprühstoss',rock:'Steinwurf',lunge:'Ansturm',melee:'Schlag',
     charge:'Rammbock',lob:'Ätzer'};
   function silentWarning(s,p,yaw){
     if(!options.direction&&(options.infected??options.effects)!==0||p.dead||p.down||p.pinned!=null)return null;
     let source,word,best=Infinity,inside=false;
     // Nach dem Wurf zählt die Stelle am Boden, auch wenn der Werfer
     // den Raum bereits verlassen hat. Keine Warnung durch Decken und Wände.
     for(const a of s.projectiles||[]){
       if(a.kind!=='acid'&&a.kind!=='acidTarget'||a.life<=0||Math.abs(a.y-p.y)>.55)continue;
       const d=Math.hypot(a.x-p.x,a.z-p.z),radius=a.radius||1.5;
       if(d>radius+1.1||!sight({...p,eye:.22},{x:a.x,z:a.z,y:a.y,eye:.18}))continue;
       source=a;word='Säure';inside=d<=radius;best=-1;
       break;
     }
     for(const e of s.enemies){
       if(e.dead||e.victim!=null)continue;
       const waking=e.rageAt!=null&&e.rage>=1&&s.time-e.rageAt<.7;
       const running=e.action==='charge'&&e.charge>0;
       const charging=running||e.wind>0&&e.attackKind==='charge';
       const shield=e.gear==='shield'&&e.shield>0;
       const what=charging?attacks.charge:shield&&(e.wind>0||e.action==='hunt'&&L.shieldRaised(e))?
         'Schildträger':e.wind>0?attacks[e.attackKind]:waking?'Aufschrei':null;
       if(!what)continue;
       if(charging){
         // Alle im Korridor sind betroffen. Nach dem Vorbeilaufen ist
         // auch die Zielperson ausserhalb der festgelegten Richtung sicher.
         const x=p.x-e.x,z=p.z-e.z,c=Math.cos(e.yaw),u=Math.sin(e.yaw);
         const along=x*u-z*c;
         if(along<-.25||along>(running?10*e.charge:13)+.96||Math.abs(x*c+z*u)>1.3)continue;
       }else if(e.target!==p.id&&e.attackKind!=='spray')continue;
       const d=Math.hypot(e.x-p.x,e.z-p.z);
       if(d>(shield?4.1:e.attackKind==='spray'?5.5:26))continue;
       // Solange ein Treffer den Wurf noch stoppen kann, zeigt der Winkel
       // zum Werfer. Der gestrichelte Kreis markiert gleichzeitig den Boden.
       const aimed=e.attackKind==='lob'&&source?.kind==='acidTarget';
       const score=aimed?-2:d+(e.kind==='common'?30:0);
       if(score<best&&sight(p,e)){best=score;source=e;word=what;}
     }
     if(!source)return null;
     const a=Math.atan2(source.x-p.x,p.z-source.z)-yaw;
     const side=Math.abs(Math.sin(a))>.65?Math.sin(a)>0?'rechts':'links':Math.cos(a)>0?'vorne':'hinten';
     const aimed=inside&&source.attackKind==='lob';
     return {reason:'warning',text:word+' · '+(inside&&!aimed?'raus!':side),angle:a,inside,aimed};
   }
   // Beim Sieg haben die Figuren bereits Platz genommen. Die Kamera bleibt
   // in derselben Welt, ohne die eingefrorenen Spielfiguren oder die Waffe.
   function departure(s,dt){
     resize();
     models.setVisible(false);
     light.intensity=flash.intensity=0;
     const fov=camera.aspect<1?82:58;
     if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
     world.departureCamera(camera,s);
     camera.updateMatrixWorld();
     world.update(s,camera,dt);
     renderer.clear();renderer.render(scene,camera);
     const {x,y,z}=camera.position;
     return {x,y,z,eye:0,yaw:-camera.rotation.y,pitch:camera.rotation.x};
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
     const motion=options.motion!==false;
     const cleared=e=>e?.reason==='grab'?s.heroes[e.who]?.pinned==null:
       e?.reason==='help'&&!s.heroes[e.who]?.down;
     if(cleared(speech)){speech=null;sayUntil=0;}
     for(const e of events){
       lastEvent=Math.max(lastEvent,e.id);
       if(e.kind==='say'){
         const until=(e.time??s.time)+3.2;
         if(!cleared(e)&&until>s.time&&(s.time>=sayUntil||(priority[e.reason]||1)>=(priority[speech?.reason]||1))){
           speech=e;sayUntil=until;
         }
       }
       if(e.kind==='shot'&&e.who===p.id){
         shotAt=e.time??s.time;
         shotProfile=L.art.ignition[e.weapon];
       }
       if(e.who===hero){
         if(e.kind==='blood')hit=.16;
         if(e.kind==='hit')tilt=.05;
       }
     }
     doorState.open=s.open;doorState.stage=s.stage;doorState.scene=s.scene;
     geometry.syncScene?.();
     // Der Strahl beginnt auf Augenhöhe, auch beim Laufen. Nur die Rollachse
     // ist kosmetisch. Versatz und mechanische Anschläge gehören zu aimAngles.
     const aim=L.aimAngles(p,look&&!follow&&p.mounted==null?look:p);
     const speed=p.airborne?0:p.speed||0;
     const pace=Math.min(1,speed/4);
     walk+=dt*speed*1.39;
     const limp=p.hp+p.temp<30;
     const roll=p.zoom||p.mounted!=null||p.down?0:
       Math.cos(walk)*pace*(p.crouch?.003:limp?.014:.007);
     const fov=p.zoom?25:camera.aspect<1?82:70;
     if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
     camera.position.set(p.x,p.y+p.eye,p.z);
     camera.rotation.set(aim.pitch,-aim.yaw,motion?tilt+roll:0,'YXZ');
     camera.updateMatrixWorld();
     temp.set(0,0,-1).applyQuaternion(camera.quaternion);
     light.position.copy(camera.position);light.position.y-=.06;
     light.target.position.copy(camera.position).addScaledVector(temp,14);
     light.intensity=p.light?86:0;
     flash.position.copy(camera.position).addScaledVector(temp,.7);
     // Derselbe Simulationszeitpunkt ergibt auch bei mehreren Renderbildern
     // pro Netzpaket denselben Lichtimpuls. skipEvents verwirft alte Schüsse.
     const shotLight=Math.max(0,1-Math.max(0,s.time-shotAt)/(motion&&shotProfile?shotProfile.glow:.061));
     flash.color.setHex(shotProfile?.color??0xffbc76);
     flash.intensity=shotLight*shotLight*(motion?13*(shotProfile?.light??.36):1.95);
     world.update(s,camera,dt,!!p.light);
     models.update(s,p.id,dt,motion);
     renderer.clear();renderer.render(scene,camera);
     if(!p.zoom&&!p.dead)models.render(renderer);
     // Beim Helfen den Balken mit den Händen zeichnen. Ein Abbruch bei
     // Rollenwechsel kann auch ohne neuen Simulationsschritt eintreffen.
     const helping=s.heroes.some(a=>a.aidTarget!=null&&(a.id===hero||a.aidTarget===hero));
     if(!still&&(record<=s.time||events.length||helping||wasHelping)){
       wasHelping=helping;
       let call=!follow&&s.time<sayUntil?speech:null;
       const danger=!follow&&silentWarning(s,p,aim.yaw);
       const pointer=$('threatBearing');
       pointer.hidden=!danger;
       if(danger){
         pointer.style.transform='translate(-50%,-50%) rotate('+danger.angle+'rad)';
         pointer.classList.toggle('hazard',danger.inside);
         pointer.classList.toggle('aimed',danger.aimed);
         if(!call||(priority[call.reason]||1)<2)call=danger;
       }
       L.hud(s,hero,follow?'Du beobachtest '+follow.name:L.caption(call,s.level),hit,call,
         {viewer:p,yaw:aim.yaw,motion,scene:map.scene,danger:danger&&call!==danger?danger:null});
       record=s.time+1/45;
     }
     tilt*=Math.exp(-13*dt);hit=Math.max(0,hit-dt);
     return events;
   }
   return {load,draw,departure,dispose,renderer,camera,skipEvents,sight};
 };
})(L4);
