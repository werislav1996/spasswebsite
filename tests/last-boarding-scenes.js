// Injected only by the local comparison server. Positions use the playable floor.
{
const places={
  '01-schalter03':[0,-7.07,12.48,.322,-.156],
  '04-lounge-nah':[4,-10.97,-13.45,-.057,-.124], '04-duty-free':[4,20.1,-7.11,1.52,-.16],
  '04-cafe-nah':[4,21.47,-16.34,1.48,-.028], '09-licht':[6,-2.13,-30.1,-.9,-.12],
  '01-halle':[0,-.6,15,-.25,-.07], '01-schalter':[0,-8.5,11.4,.18,-.30],
  '02-pflanze':[0,-1.1,10.4,-.62,-.19], '02-rolltreppe':[2,.25,8.17,-.016,.043],
  '02-taster':[2,2.49,7.36,-.337,-.157], '02-ausgang':[2,-8.55,7.3,-1.49,-.03],
  '03-aufgang':[3,-1,3.36,0,.19], '03-stufen':[3,1,-2,.04,.14],
  '04-lounge':[4,-4.1,-7.4,-.92,-.06], '04-cafe':[4,19.6,-10.18,1.09,-.06],
  '05-tower':[4,0,-298,0,-.03,'tower'], '05-radar':[4,.83,-297.1,-.41,-.28,'tower'],
  '06-fracht':[4,-5.18,-610.25,2.37,-.07,'hall'], '06-band':[4,4.94,-602,-1.69,-.21,'hall'],
  '07-vorfeld':[4,-7.9,-886.7,.18,-.09,'apron'], '07-schlepper':[4,-6.56,-893,-.45,-.36,'apron'],
  '08-gate':[4,-5.34,-11.2,-.03,.02], '08-bruecke':[5,-6,-20,0,-.035],
  '09-kabine':[6,-8.31,-30.1,Math.PI/2,-.012], '09-reihe':[6,-5.31,-30.01,.939,-.08],
  '10-diana':[6,4.2,-30.1,Math.PI/2,-.03], '10-cockpit':[6,9.33,-30.18,Math.PI/2,-.135]
};
const render=renderer.render.bind(renderer);
function advanceFrames(count){
  renderer.render=()=>{};
  try{for(let i=1;i<count;i++)draw(last+50);}
  finally{renderer.render=render;}
  draw(last+50);
}
function prepare(n,x,z,yaw,pitch,sector){
  reset();mode='play';muted=true;training=false;clock=10;clear();
  stage=n;
  Object.assign(story,{sector:sector||'',route:x>16?'cafe':'lounge',chase:n===2,documents:true,bypass:9.9,alarm:9.9,
    boarding:n===6?2:0,challenged:n===6?9:0,level:0,beat:0,entered:10,shutters:9.9});
  if(sector==='hall')story.hallStart=10;
  if(n===5){story.bridgeAt=clock;story.deadline=clock+45;}
  if(n===6){story.curtain=5;story.dockedAt=5;story.deadline=clock+45;}
  Object.assign(player,{x,z,yaw,pitch});
  deployTed();updateObjective();pointCamera();contacts.beginFrame();
}
function take(name){
  prepare(...places[name]);
  if(name==='04-cafe-nah'||name==='04-lounge-nah')story.encounter=clock-8;
  if(name==='02-taster'){story.alarm=clock-4;story.bypass=0;}
  if(name==='10-cockpit'){story.lastCall=clock-.6;story.intercept=true;story.turbulence=5;secondAct=true;}
  advanceFrames(name==='02-rolltreppe'?111:2);
}
function start(){
  muted=true;play();film.skip();advanceFrames(4);
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',quality,
    width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,viewport:[innerWidth,innerHeight]};
}
async function measure(combat){
  prepare(combat?2:0,-1.1,10.4,-.21,0);
  advanceFrames(combat?118:5);
  const frames=[],raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  for(let i=0;i<4;i++){await raf();draw(last+50);}
  const start=performance.now();
  let t=start,count=0,slow=0;
  do{
    await raf();
    // Identical 50 ms simulation steps, fixed view and no deaths during sampling.
    player.hp=100;player.yaw=-.21;player.pitch=0;
    if(combat){
      firing=true;
      // Keep the stress test firing continuously even with limited reserves.
      if(story.ammoStock)story.ammoStock.rounds[0]=120;
    }
    draw(last+50);
    const now=performance.now(),ms=now-t;
    if(ms>500)slow++;
    frames.push(ms);count++;t=now;
  }while(t-start<30000);
  firing=false;
  frames.sort((a,b)=>a-b);
  if(mode!=='play'||!count)throw Error('comparison scene stopped');
  return {frames:count,seconds:(t-start)/1000,fps:1000*count/(t-start),
    p95:frames[Math.ceil(count*.95)-1],max:frames.at(-1),above500:slow,shots:stats.shots,
    drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
}
function check(){
  const done=[],failed=[],verify=(v,k)=>{(v?done:failed).push(k);};
  const beam=(x,y,z,dx=0,dy=0,dz=-1)=>new T.Ray(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz).normalize());
  const distance=r=>contacts.trace(r,4),strike=r=>hitScenery(r,distance(r));
  const flags=kind=>Object.keys(story.damageState||{}).filter(k=>k.startsWith(kind+'/'));
  prepare(2,0,11,0,0);
  const pot=beam(-3,.34,8.32),seat=beam(6.85,1.12,11),lid=beam(11.15,.83,14);
  const pane=beam(14.7,2.05,8.4,1,0,0),screen=beam(-8.93,1.42,10.39),light=beam(0,7.48,9,0,1,0);
  verify(strike(pot)&&flags('pot').length===1,'round planter');
  verify(strike(seat)&&flags('chair').length===1,'loose seat');
  verify(strike(lid)&&flags('case').length===1,'case lid');
  verify(strike(screen)&&flags('screen').length===1,'check-in display at '+(10.39-distance(screen)).toFixed(4));
  verify(strike(light)&&flags('lamp').length===1,'ceiling light');
  const tube=tubes.find(t=>t.fixture?.item.state);
  const lampColour=()=>{const color=new T.Color();tube.mesh.getColorAt(tube.index,color);return color.getHex();};
  tubePower(1);tubePower(0);
  verify(lampColour()!==0xfff9da,'lamp stays dark after alarm');
  verify(strike(pane)&&distance(pane)<1.5,'cracked glass');
  verify(strike(pane)&&distance(pane)>3.9,'open window');
  fixtures.tick(clock+.7,false);
  verify(distance(seat)>1.85&&distance(lid)>1.1,'collision follows furniture');
  verify(distance(pot)<.68&&walkable(-3,6.39),'fallen pot changes footprint');
  saveProgress();const state=JSON.stringify(story.damageState);
  fixtures.restore({});verify(distance(pane)<1.5&&lampColour()===0xfff9da,'clean scene');
  restoreProgress(true);verify(JSON.stringify(story.damageState)===state&&distance(pane)>3.9&&lampColour()!==0xfff9da,'checkpoint damage');
  const rail=vaultBars[0];
  prepare(2,rail.x,rail.z+.76,0,0);
  verify(!story.damageState&&distance(pane)<1.5&&lampColour()===0xfff9da,'new mission');
  const p=player;
  const blocker=foes[0];
  blocker.mesh.visible=true;blocker.x=p.x;blocker.z=rail.z-.79;
  verify(!moves.attempt(p,vaultBars),'occupied landing');
  blocker.mesh.visible=false;
  jumpOrCross();verify(moves.crossing,'jump input starts vault');
  for(let i=0;i<34;i++)move(.02);
  verify(!moves.crossing&&walkable(p.x,p.z)&&p.z<rail.z-.55&&moves.height===0,'vault landing');
  Object.assign(p,{x:-6.2,z:10.64,yaw:0,vx:0,vz:0});
  for(const code of ['KeyA','KeyD']){
    keys.add('KeyV');keys.add(code);
    for(let j=0;j<14;j++)move(.02);
    verify((camera.position.x-p.x)*(code==='KeyA'?-1:1)>.34,'lean '+code);
    keys.clear();clear();pointCamera();
    verify(Math.abs(camera.position.x-p.x)<.012,'release '+code);
  }
  Object.assign(p,{x:15.55,z:8.4,yaw:0});
  for(let i=0;i<16;i++)moves.peek(p,1,.02,1.5,true,false);
  verify(p.x+moves.amount<15.92,'glass clips lean');
  moves.reset(p);
  Object.assign(p,{x:-8.3,z:10.24,yaw:0});
  verify(clearShot(p.x,p.z,-8.3,6.1),'standing over desk');
  stride.toggle(true);for(let i=0;i<30;i++)stride.tick(.02,p);
  verify(!clearShot(p.x,p.z,-8.3,6.1),'crouched behind desk');
  verify(!contactAt(true,.1,1.73,1.27,5.2)&&!contactAt(false,.02,1.73,1.27,5.2)&&action===0,'cancel interaction');
  story.bypass=0;story.chase=true;story.documents=true;
  for(let i=0;i<14;i++)missionTick(.02,true);
  const opened=story.bypass;
  missionTick(.02,true);
  verify(opened&&story.bypass===opened,'switch commits once');
  story.bypass=clock-.6;noticeUntil=0;action=0;directions();
  verify(story.unlockedPA&&$('notice').textContent.includes('Ausgang'),'evacuation hint');
  story.race=true;standDown();
  verify(!story.regroupUntil,'race has no waiting period');
  story.race=false;standDown();
  verify(story.regroupUntil>clock,'optional regroup');
  prepare(4,-11,-15.6,0,0);
  for(const route of ['lounge','cafe']){
    story.route=route;story.pass=false;player.x=route==='cafe'?23.7:-11;player.z=route==='cafe'?-16.7:-15.6;
    for(let i=0;i<34;i++)missionTick(.02,true);
    verify(story.dianaPass===route,'Diana clue '+route);
  }
  prepare(2,-6.14,10.74,0,0);
  const sentry=foes[0];
  Object.assign(sentry,{x:player.x+3,z:player.z-1,hp:80,lineClear:true,entry:0});
  sentry.brain.mode='flank';sentry.mesh.visible=true;
  story.bypass=clock-8;story.unlockedPA=true;noticeUntil=0;directions();
  const when=story.nextWarning;
  verify(when>clock&&$('stamp').textContent.includes('RECHTS'),'flank subtitle right');
  sentry.x=player.x-3;clock+=1;noticeUntil=0;directions();
  verify(story.nextWarning===when&&$('stamp').textContent.includes('RECHTS'),'warning cooldown');
  clock+=13;noticeUntil=0;directions();
  verify(story.nextWarning>clock&&$('stamp').textContent.includes('LINKS'),'flank subtitle left');
  const high=moves.hand(camera,-6.14,1.53,9.91)?.clone();
  stride.toggle(true);
  for(let i=0;i<30;i++)stride.tick(.02,player);
  pointCamera();
  const low=moves.hand(camera,-6.14,1.53,9.91);
  verify(high&&low&&low.y>high.y+.1&&Math.abs(low.x-high.x)<.04,'hand follows stance');
  verify(!moves.hand(camera,-6.14,1.53,11.9),'ignore target behind camera');
  for(const duck of [false,true]){
    prepare(6,-3.3,jetZ,0,0);
    story.turbulence=clock-1;story.intercept=false;
    stride.toggle(duck);
    for(let i=0;i<30;i++)stride.tick(.02,player);
    pointCamera();missionTick(.02,true);
    const tip=handTarget&&moves.hand(camera,handTarget.x,handTarget.y,handTarget.z);
    verify(tip&&Math.abs(tip.x)<.01&&handTarget.z<jetZ-.8&&handTarget.y===4,'call button alignment '+duck);
    missionTick(.02,false);
    verify(!story.button&&!handTarget&&!action,'release call button '+duck);
    for(let i=0;i<13;i++)missionTick(.02,true);
    verify(story.button===clock,'press call button '+duck);
  }
  if(failed.length)throw Error(JSON.stringify({failed,done}));
  return done;
}
// Supplement the forward gallery with the reverse approaches in the cabin.
const reverse={
  'bruecke':[5,-6,-27.7,Math.PI,-.09],
  'reihe':[6,-1.52,-30.1,-1.12,-.098],
  'wagen':[6,2.06,-30.1,-1.63,-.17],
  'cockpit':[6,10.27,-30.1,-1.57,-.05]
};
function back(name){
  prepare(...reverse[name]);
  if(name==='wagen')story.turbulence=clock-1.94;
  if(name==='cockpit'){story.lastCall=clock-.6;story.intercept=true;story.turbulence=5;secondAct=true;}
  advanceFrames(2);
}
// A moving lighting reference, placed only in this renderer test. Keep
// the same guard and path on both sides of the alarm for comparison.
function backlight(alarm){
  const strip=document.createElement('canvas');
  strip.width=1440;strip.height=270;
  const g=strip.getContext('2d');
  prepare(alarm?2:0,-8.55,7.3,-1.49,-.03);
  if(alarm){story.alarm=clock-1;story.bypass=0;}
  advanceFrames(3);
  const guard=foes.find(f=>f.stage===2&&f.approach).mesh;
  guard.visible=true;guard.rotation.y=Math.PI/2;
  for(let i=0;i<37;i++){
    const fraction=i/36;
    const z=5.92+2.35*fraction;
    guard.position.set(-13.45,floorAt(z,-13.45)+1.02,z);
    camera.position.z=7.3+.52*fraction;
    camera.lookAt(-13,1.52,6.86+1.25*fraction);
    render(scene,camera);
    if(i%18===0)g.drawImage(renderer.domElement,i/18*480,0,480,270);
  }
  return strip.toDataURL('image/jpeg',.93).split(',')[1];
}
// Follow the same world positions through a steady walk. Sample the
// neighbourhood of each projection, not a fixed pixel on a moving image.
function walk(upper,ceiling){
  const startX=upper?4.8:0,startZ=upper?-10.3:15.6;
  prepare(upper?4:0,startX,startZ,upper?-Math.PI/2:0,ceiling?.49:-.23);
  advanceFrames(2);
  const copy=document.createElement('canvas'),w=copy.width=canvas.width,h=copy.height=canvas.height;
  const g=copy.getContext('2d',{willReadFrequently:true}),v=new T.Vector3();
  const surface=ceiling?8.75:upper?rise+.006:.006;
  // Isolate the actual slab and joint instances so a passing traveller,
  // the weapon or a light fitting cannot be counted as texture flicker.
  const room=new T.Scene(),partMatrix=new T.Matrix4(),colour=new T.Color();
  room.fog=scene.fog;room.background=scene.background;
  for(const light of scene.children)if(light.isLight)room.add(light.clone());
  const pieces=[];
  for(const source of scene.children){
    if(!source.isInstancedMesh||!source.instanceColor||source.geometry.type!=='BoxGeometry')continue;
    const ids=[];
    for(let i=0;i<source.count;i++){
      source.getMatrixAt(i,partMatrix);
      const e=partMatrix.elements;
      if(ceiling?e[0]===32&&e[10]===39:Math.abs(e[13]+e[5]/2-(upper?rise:0))<.024&&
        (e[0]>=14||e[10]>=14)&&Math.sign(e[14])===(upper?-1:1))ids.push(i);
    }
    if(!ids.length)continue;
    const patch=new T.InstancedMesh(source.geometry,source.material,ids.length);
    ids.forEach((i,j)=>{
      source.getMatrixAt(i,partMatrix);source.getColorAt(i,colour);
      patch.setMatrixAt(j,partMatrix);patch.setColorAt(j,colour);
    });
    room.add(patch);pieces.push(patch);
  }
  if(!pieces.length)throw Error('missing architecture');
  const samples=[],delta=[];
  let overview;
  let spikes=0;
  for(let row=0;row<18;row++)for(let col=0;col<25;col++){
    const lateral=(col-12)*.13,distance=7.1+row*.22;
    samples.push({p:new T.Vector3(upper?startX-distance:lateral,surface,upper?startZ+lateral:startZ-distance)});
  }
  for(let frame=0;frame<=40;frame++){
    camera.position.set(upper?startX-.06*frame:0,(upper?rise:0)+1.57,upper?startZ:startZ-.06*frame);
    camera.updateMatrixWorld();render(room,camera);g.drawImage(canvas,0,0);
    if(frame===16)overview=copy.toDataURL('image/jpeg',.91).split(',')[1];
    const pixels=g.getImageData(0,0,w,h).data;
    for(const s of samples){
      v.copy(s.p).project(camera);
      const x=Math.floor((v.x+1)*w*.5),y=Math.floor((1-v.y)*h*.5);
      if(x<1||y<1||x>=w-1||y>=h-1){s.last=s.change=undefined;continue;}
      let grey=0;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        const j=4*((y+a)*w+x+b);
        grey+=(pixels[j]+2*pixels[j+1]+pixels[j+2])/36;
      }
      if(s.last!=null){
        const d=grey-s.last;delta.push(Math.abs(d));
        if(d*s.change<0&&Math.min(Math.abs(d),Math.abs(s.change))>32)spikes++;
        s.change=d;
      }
      s.last=grey;
    }
  }
  for(const patch of pieces)patch.dispose();
  delta.sort((a,b)=>a-b);
  if(delta.length<9000)throw Error('insufficient projected samples '+delta.length);
  return {upper,ceiling,overview,samples:delta.length,p95:delta[Math.ceil(delta.length*.95)-1],spikes};
}
window.shots={start,take,places,measure,check,reverse,back,backlight,walk};
}
