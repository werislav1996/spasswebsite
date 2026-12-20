// Die Reihenfolge entspricht main.js. Nur Canvas-Zeichnen und die Ausgabe
// von Ton und Benachrichtigungen sind im Node-Prozess ersetzt.
import test from 'node:test';
import assert from 'node:assert/strict';
import {navigation} from '../rooms/navigation.js';
import {defaultState} from '../core/storage.js';
import {specs} from '../toys/mechanics.js';

globalThis.window=globalThis;
globalThis.document={createElement:()=>({getContext:()=>({
  fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}
})})};
await import('../../assets/cast/three.min.js');
const {createPlay}=await import('../toys/play.js');
const {createTed}=await import('../ted/model.js');
const {mouthPoint}=await import('../ted/play-motion.js');
const {createActor}=await import('../ted/actor.js');
const {pawSweep,batImpulse}=await import('../toys/contact.js');
const {Vector3,Scene,PerspectiveCamera,Raycaster}=THREE;
const toe=leg=>leg.paw.localToWorld(new Vector3(0,0,.045));

function fixture(t,hz,id,trained=false){
  t.mock.method(Math,'random',()=>.5);
  const world=navigation(),state=defaultState(),ted=createTed(),spec=specs[id];
  if(trained)state.tricks[8]=3;
  const scene=new Scene(),camera=new PerspectiveCamera(),sounds=[],scores=[];
  scene.add(ted.root);
  let frame=0,toy;
  const audio={play(name,options){sounds.push({frame,name,options});},mouth:0},notify=()=>{};
  const actor=createActor({world,ted,state,audio,notify});
  const {cat,yaw,go,act}=actor;
  const play=createPlay({world,state,scene,camera,audio,notify,ted,cat,yaw,go,act,
    reward(coins){
      // Die Kontrollmessung an der sichtbaren Haut ist unabhängig vom
      // Kollisionsradius und läuft nur im Test beim Auslösen der Wertung.
      const {skin}=ted.legs[1],attr=skin.geometry.attributes.position;
      const centre=skin.worldToLocal(toy.position.clone()),v=new Vector3();
      let skinDistance=Infinity;
      for(let i=0;i<attr.count;i++)
        skinDistance=Math.min(skinDistance,v.fromBufferAttribute(attr,i).distanceTo(centre));
      scores.push({frame,coins,skinDistance,gap:toe(ted.legs[1]).distanceTo(toy.position),pos:toy.position.clone(),action:actor.action});
    }
  });
  function step(){
    frame++;
    play.update(1/hz);
    actor.update(1/hz,{hour:14,weather:'sun',noAI:true,active:play.active,focus:play.focus,quality:'low'});
  }
  function until(done,seconds=12){
    for(let i=0;i<seconds*hz && !done();i++)step();
    assert.ok(done(),[hz,spec.name,actor.action,ted.playCue?.kind,play.status,frame/hz].join(' · '));
  }
  function swipe(dx=32,dy=0,point=new Vector3(1,2,.48)){
    const ray=new Raycaster(point,new Vector3(0,-1,0));
    play.pointer('down',ray,100,100,1000);
    play.pointer('up',ray,100+dx,100+dy,1280);
  }
  function start(dx,dy){
    play.toy(id);
    until(()=>!!scene.getObjectByName(spec.name));
    toy=scene.getObjectByName(spec.name);
    swipe(dx,dy);
    return toy.position;
  }
  return {ted,actor,play,world,step,until,swipe,start,scores,sounds,get frame(){return frame;}};
}

for(const hz of [15,30,60,120]){
  test('Tennisball · Treffer, wegrollender Ball und zweiter Anlauf bei '+hz+' Hz',t=>{
    const f=fixture(t,hz,2),{ted,actor,step,until,scores,sounds,play}=f;
    const p=f.start();
    let stopped=0;
    for(let i=0;i<8*hz && !scores.length;i++){
      const before=p.clone();
      step();
      if(ted.playCue?.kind==='pin' && before.equals(p))stopped++;
    }
    assert.equal(scores.length,1);
    const score=scores[0];
    const hits=()=>sounds.filter(x=>x.name==='impact' && !x.options);
    assert.equal(score.action,'bat');
    assert.equal(score.coins,1);
    assert.ok(score.gap<=.143,JSON.stringify(score));
    assert.ok(score.skinDistance<=specs[2].r+.004,'Das gerenderte Pfotenfell erreicht den Tennisball');
    assert.ok(stopped>0,'Die Ballbewegung ruht kurz unter der Pfote');
    assert.equal(hits().length,1);
    assert.equal(hits()[0].frame,score.frame);
    assert.ok(p.distanceTo(score.pos)>0,'Schlagimpuls in derselben Aktualisierung');
    t.diagnostic(hz+' Hz · '+(score.frame/hz).toFixed(3)+' s · '+(score.gap*100).toFixed(2)+' cm');
    for(let i=0;i<hz*.65;i++)step();
    assert.equal(scores.length,1);
    assert.equal(hits().length,1);

    // Vor der zweiten Berührung rollt der Ball seitlich aus der Reichweite.
    // Die äussere Bewegung darf weder einen Schlag noch eine Münze auslösen.
    const runaway=f.start();
    until(()=>actor.action==='bat' && ted.playCue?.kind==='pin');
    for(let i=0;i<Math.ceil(.5*hz);i++){
      if(i/hz<.22)runaway.x+=2.6/hz;
      const before=runaway.clone();
      step();
      assert.ok(before.distanceTo(runaway)*hz<.25,'Kein Impuls bei einem Fehlschlag');
      assert.equal(scores.length,1);
      assert.equal(hits().length,1);
    }
    assert.equal(ted.playCue.kind,'miss');
    until(()=>scores.length===2);
    assert.ok(scores[1].gap<=.143);
    assert.equal(hits().length,2);
    play.stop();
    assert.equal(ted.playCue,null);
  });
}

test('Nur die aktive Pfote und zwei verschiedene Posen begründen einen Schlag',()=>{
  const p=new Vector3(.21,0,0),active=new Vector3(-.21,0,0);
  const leg=(s,point)=>({s,front:true,paw:{localToWorld:v=>v.copy(point)}});
  const s={time:0,ted:{poseVersion:1,legs:[leg(-1,p),leg(1,active)]}};
  const read=pawSweep(s,{position:p},specs[2],false);
  assert.equal(read(),null);
  s.time+=.02;
  s.ted.poseVersion++;
  assert.equal(read(),null,'Die Stützpfote allein zählt nicht');
  p.x=-.21;
  active.x=.21;
  s.time+=.02;
  assert.equal(read(),null,'Kein erneutes Abtasten derselben Pose');
  s.ted.poseVersion++;
  const hit=read();
  assert.ok(hit && hit.t>0 && hit.t<1,'Zwischen den Bildern kreuzen sich beide Bahnen');
  assert.ok(Math.abs(.42-.84*hit.t-.143)<1e-8);
  const v=new Vector3();
  assert.ok(batImpulse(v,hit,specs[2]));
  assert.ok(v.x>0 && v.length()<=2.21*Math.sqrt(44/59)+1e-8);
  assert.equal(read(),null);
});

for(const id of [1,4]){
  test(specs[id].name+' · erst am Fang anheben, am Ziel absenken und einmal ablegen',t=>{
    const f=fixture(t,15,id,true),{ted,actor,step,until,scores}=f;
    const p=f.start(),r=specs[id].r;
    until(()=>ted.playCue?.kind==='pickup');
    const startHeight=p.y;
    let gap=Infinity,raised=0,carried=0,down=0;
    for(let i=0;i<15*12 && !scores.length;i++){
      const kind=ted.playCue?.kind;
      if(kind==='pickup'){
        assert.ok(Math.abs(p.y-startHeight)<.001);
        gap=mouthPoint(ted,r).distanceTo(p);
      }
      if(kind==='carry' || kind==='drop'){
        assert.ok(mouthPoint(ted,r).distanceTo(p)<1e-6);
        raised=Math.max(raised,p.y);
        if(kind==='carry' && actor.moving)carried++;
        if(kind==='drop')down++;
      }
      step();
    }
    assert.ok(gap<=.008 && raised>.30 && carried>=4 && down>=4);
    assert.equal(scores.length,1);
    assert.ok(Math.abs(p.y-r)<1e-6);
    assert.ok(p.distanceTo(actor.cat)<.45 && f.world.free(p,r));
    assert.equal(ted.playCue,null);
    assert.equal(actor.action,'stand');
    const resting=p.clone();
    for(let i=0;i<9;i++)step();
    assert.ok(resting.equals(p) && mouthPoint(ted,r).y>.3,'Nur der Kopf hebt sich wieder');
  });
}

test('Bei neuem Wurf, Abbruch und Spielwechsel verfällt ein angefangener Schlag',t=>{
  const {ted,start,until,step,swipe,play,scores,sounds}=fixture(t,15,2);
  start();
  until(()=>ted.playCue?.kind==='pin');
  swipe(55);
  assert.equal(ted.playCue,null);
  for(let i=0;i<4;i++)step();
  assert.equal(scores.length,0);
  until(()=>['pin','bat','cross'].includes(ted.playCue?.kind));
  play.game(0);
  for(let i=0;i<15;i++)step();
  play.stop();
  for(let i=0;i<15;i++)step();
  assert.equal(ted.playCue,null);
  assert.equal(scores.length,0);
  assert.ok(!sounds.some(x=>x.name==='impact' && !x.options));
});

test('Ein versperrter Rückweg lässt den Ball vor Ted und die Runde spielbar',t=>{
  const f=fixture(t,15,1,true),{ted,actor,until,play,world,scores}=f;
  const p=f.start();
  until(()=>ted.playCue?.kind==='pickup');
  const route=world.route;
  world.route=()=>[];
  until(()=>play.status.includes('Rückweg'));
  assert.ok(play.active && world.free(p,.062) && actor.cat.distanceTo(p)<.52);
  assert.equal(scores.length,0);
  world.route=route;
  f.swipe();
  until(()=>scores.length===1);
});

test('Beim Querwurf wechselt Ted das Gewicht und schlägt in die Flugbahn',t=>{
  const {ted,start,until,scores,actor}=fixture(t,30,2);
  const p=start(-106,-64);
  until(()=>ted.playCue?.kind==='cross');
  const stance=actor.cat.clone();
  until(()=>scores.length>0,.5);
  assert.ok(stance.equals(actor.cat));
  assert.ok(scores[0].gap<=.143);
  assert.ok(p.distanceTo(scores[0].pos)>0);
});

test('Am Reifen zählt der Schlauch und bei der Feder der Fang einer Vorderpfote',()=>{
  const active=new Vector3(.126,0,0);
  const s={time:0,ted:{poseVersion:1,legs:[{front:true,s:1,paw:{localToWorld:v=>v.copy(active)}}]}};
  const model=new THREE.Group();
  const ring=pawSweep(s,model,specs[14],false);
  const sample=(read,x,y)=>{
    active.set(x,y,0);
    s.time+=.05;
    s.ted.poseVersion++;
    return read();
  };
  ring();
  assert.equal(sample(ring,.105,0),null,'Der Hohlraum des Reifens ist keine Kugel');
  assert.ok(sample(ring,.05,.09));
  const feather=pawSweep(s,model,specs[3],true);
  sample(feather,.3,.03);
  assert.equal(sample(feather,.2,0),null);
  assert.ok(sample(feather,.04,-.04));
});

test('Beim Verfolgen führt der Blick vor der Kopfbewegung und vor dem Pfotenhub',t=>{
  const {ted,step,until,play,start}=fixture(t,30,2);
  const p=start();
  const eye=ted.head.children.find(o=>o.material?.uniforms?.gaze);
  const gaze=eye.material.uniforms.gaze.value;
  const initial=ted.head.rotation.y;
  step();
  const look=gaze.x,turn=ted.head.rotation.y-initial;
  assert.ok(Math.abs(look)>.01 && Math.abs(look)>Math.abs(turn));
  assert.equal(ted.playCue,null);
  until(()=>ted.playCue?.kind==='pin');
  assert.ok(p.distanceTo(ted.root.position)<.6);
  play.stop();
});

for(const id of [0,1,12,14]){
  test(specs[id].name+' · eigene Reaktion im untrainierten Modell',t=>{
    const {start,until,scores,ted,step}=fixture(t,30,id);
    const p=start();
    until(()=>scores.length===1,15);
    const hit=scores[0];
    if(id===12){
      assert.equal(hit.action,'knead');
      const raises=[false,false];
      for(let i=0;i<34;i++){
        step();
        for(const [j,l] of ted.legs.slice(0,2).entries())
          if(l.paw.getWorldPosition(new Vector3()).y>.1)raises[j]=true;
      }
      assert.ok(raises.every(Boolean));
    }else{
      assert.equal(hit.action,'bat');
      assert.ok(hit.gap<=specs[id].r+.073);
      assert.ok(p.distanceTo(hit.pos)>0);
    }
    assert.equal(scores.length,1);
  });
}

test('Federbogen und Gegenbewegung lösen vor dem Fang eine kurze Lauerhaltung aus',t=>{
  const {ted,actor,scores,start,swipe,until,step}=fixture(t,30,3);
  start();
  for(let i=0;i<3;i++)step();
  assert.equal(ted.playCue,null);
  swipe(-60,0,new Vector3(-.22,2,.48));
  assert.equal(actor.action,'crouch');
  assert.equal(scores.length,0);
  until(()=>ted.playCue?.kind==='catch');
  until(()=>scores.length===1);
  for(let i=0;i<42;i++)step();
  assert.equal(scores.length,1);
});
