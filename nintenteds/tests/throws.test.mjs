import test from 'node:test';
import assert from 'node:assert/strict';
import {navigation} from '../rooms/navigation.js';
import {defaultState} from '../core/storage.js';
import {advance,specs,throwSpeed} from '../toys/mechanics.js';

globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {createPlay}=await import('../toys/play.js');
const {installInput}=await import('../core/input.js');
const {Scene,Vector3,PerspectiveCamera}=THREE;
const world=navigation(), rates=[15,30,60,90,120,144];

// Die erste Ankunft stellt das Spielzeug bereit. Ted bleibt danach stehen,
// damit wir den Wurf und die Geräusche ohne einen Pfotenschlag messen.
function throwBall({width=360,height=640,dpr=1,yaw=0,dx=.3,dy=0,ms=200,abort,toy,frames=10}={}) {
  const scene=new Scene(),cat=new Vector3(),camera=new PerspectiveCamera(42,width/height,.01,30);
  camera.rotation.y=yaw;
  camera.updateMatrixWorld();
  const sounds=[],audio={play:(name,options)=>sounds.push({name,...options})};
  let ready=false;
  const play=createPlay({world,cat,scene,camera,state:defaultState(),audio,act(){},yaw:()=>0,
    go(q,a,t,arrive){if(!ready){ready=true;cat.copy(q);arrive();}return true;}});
  if(toy==null)play.game(1);else play.toy(toy);
  const ball=scene.getObjectByName(specs[toy??1].name).position, start=ball.clone();
  const listeners={}, captured=new Set(), rect={left:21,top:15,width,height};
  const canvas={
    width:width*dpr,height:height*dpr,getBoundingClientRect:()=>rect,
    addEventListener:(key,fn)=>listeners[key]=fn,
    hasPointerCapture:id=>captured.has(id),setPointerCapture:id=>captured.add(id),
    releasePointerCapture:id=>captured.delete(id)
  };
  const win=globalThis.window,doc=globalThis.document;
  globalThis.window={devicePixelRatio:dpr,addEventListener:canvas.addEventListener};
  globalThis.document={querySelector:()=>({})};
  try {
    installInput({canvas,scene,actor:{cat},world,play,audio,mode:'game',view:{camera},panels:{},editor:{}});
    const fire=(type,t,id=1)=>listeners[type]({type,button:0,pointerId:id,pointerType:'touch',timeStamp:1000+ms*t,
      clientX:rect.left+width*.25+Math.min(width,height)*dx*t,clientY:150+Math.min(width,height)*dy*t});
    fire('pointerdown',0);
    fire('pointermove',.5);
    if(abort==='pinch'){fire('pointerdown',.5,2);fire('pointerup',.6,2);}
    else if(abort==='layout')Object.assign(rect,{width:height,height:width});
    else if(abort==='resize')listeners.resize();
    else if(abort)fire(abort,.6);
    fire('pointerup',1);
    let speed;
    for(let i=0;i<frames;i++){
      play.update(1/60);
      if(!i)speed=60*Math.hypot(ball.x-start.x,ball.z-start.z);
    }
    return {x:ball.x-start.x,z:ball.z-start.z,speed,sounds};
  } finally {
    play.stop();
    globalThis.window=win;
    globalThis.document=doc;
  }
}

test('30 % der kurzen CSS-Seite in 200 ms ergeben gleiches Abflugtempo und gleiche Weite',()=>{
  const reference=throwBall();
  assert.ok(Math.abs(reference.x-.3385)<.001);
  assert.ok(Math.abs(reference.speed/throwSpeed(specs[1],585)-1)<.003);
  for(const side of [360,720,1080])for(const landscape of [false,true])for(const dpr of [1,2,3]){
    const long=side*16/9;
    const shot=throwBall({width:landscape?long:side,height:landscape?side:long,dpr});
    assert.ok(Math.abs(shot.x/reference.x-1)<.03);
    assert.ok(Math.abs(shot.speed/reference.speed-1)<.03);
  }
  const f=throwBall({dy:-.2}),b=throwBall({dy:-.2,yaw:Math.PI});
  assert.ok(f.x>0 && f.z<0 && Math.hypot(f.x+b.x,f.z+b.z)<1e-6);
});

test('Wurfschwellen bleiben relativ, Zeitstempel steuern langsame und begrenzte schnelle Würfe',()=>{
  for(const width of [360,1080]){
    const shot=options=>throwBall({width,height:width*16/9,...options});
    assert.equal(shot({dx:0,ms:50}).speed,0);
    assert.equal(shot({dx:25/390}).speed,0);
    assert.ok(shot({dx:27/390}).x>0);
    assert.ok(shot({toy:1,dx:13/390}).x<0); // Antippen rollt zum projizierten Bodenpunkt.
    assert.ok(shot({toy:1,dx:15/390}).x>0);
    const slow=shot({ms:1400}),fast=shot({ms:20});
    assert.ok(slow.speed>.47 && slow.speed<.49 && fast.speed>4.58 && fast.speed<=4.6);
  }
});

test('Zweiter Finger, Eingabeabbruch und Formatwechsel lassen den Ball liegen',()=>{
  for(const abort of ['pinch','pointercancel','lostpointercapture','resize','layout']){
    const shot=throwBall({abort});
    assert.equal(shot.speed,0,abort);
    assert.equal(shot.sounds.length,0,abort);
  }
});

function trajectory(spec,surface,hz){
  const floor={surface:()=>surface,free:()=>true};
  const p={x:0,y:spec.r,z:0},v={x:1,y:3.78,z:0};
  let hits=0,ground=0,x,height;
  for(let i=1;i<=15*hz;i++){
    const impact=advance(p,v,spec,1/hz,floor,(dx,dz)=>ground+=Math.hypot(dx,dz));
    if(impact>1.08)hits++;
    if(i===2*hz)height=p.y;
    if(i===10*hz)x=p.x;
    assert.ok(p.y>=spec.r);
  }
  assert.deepEqual(v,{x:0,y:0,z:0});
  const rest={...p};
  assert.equal(advance(p,v,spec,.1,floor,()=>assert.fail('Drehung in Ruhe')),0);
  assert.deepEqual(p,rest);
  return {x,height,hits,ground};
}

test('Flug, Rollstrecke und Ruhe auf vier Böden bleiben bei 15 bis 144 Hz stabil',()=>{
  for(const [id,hits] of [[0,1],[2,4],[14,2],[18,11]]){
    const lengths={};
    for(const surface of ['wood','tile','carpet','grass']){
      const runs=rates.map(hz=>trajectory(specs[id],surface,hz));
      const ref=runs[0];
      lengths[surface]=ref.x;
      if(surface==='wood')assert.equal(ref.hits,hits,specs[id].name);
      for(const run of runs){
        assert.equal(run.hits,ref.hits);
        assert.ok(Math.abs(run.height-ref.height)<.001);
        assert.ok(Math.abs(run.x/ref.x-1)<.02);
        assert.ok(Math.abs(run.ground/ref.ground-1)<.02);
      }
    }
    assert.ok(lengths.tile>lengths.wood && lengths.wood>Math.max(lengths.carpet,lengths.grass));
  }
});

test('Beim Aufsetzen zählt nur die Restzeit zur Rollstrecke und der Klang folgt der Landefläche',()=>{
  const s=specs[1],p={x:0,y:s.r+.5*9.81*.03**2,z:0},v={x:1,y:0,z:0};
  const floor={surface:q=>q.x>.02?'tile':'grass',free:()=>true};
  const contacts=[];
  let roll=0;
  advance(p,v,s,.05,floor,dx=>roll+=dx,(speed,material)=>contacts.push({speed,material}));
  assert.equal(contacts.length,1);
  assert.equal(contacts[0].material,'tile');
  assert.ok(Math.abs(contacts[0].speed-.03*9.81)<1e-8);
  assert.ok(roll>.019 && roll<.02 && p.x-roll>.029);
  const bounce=throwBall({toy:18,dx:0,frames:95}).sounds.filter(s=>s.surface);
  assert.ok(bounce.length>=2);
  assert.ok(bounce[0].volume>bounce[1].volume && bounce[0].volume<.62);
});

test('Ein schneller Tennisball prallt am schmalen Tischbein im Wohnzimmer ab',()=>{
  for(const hz of rates){
    const p={x:-.6,y:specs[2].r,z:.44},v={x:-4.6,y:0,z:.12};
    let peak=0;
    for(let i=0;i<hz*.2;i++){
      peak=Math.max(peak,advance(p,v,specs[2],1/hz,world));
      assert.ok(p.x>-1 && world.free(p,specs[2].r+.015));
    }
    assert.ok(peak>3 && v.x>0 && v.z>0);
  }
});
