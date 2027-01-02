// node --test nintenteds/tests/play.test.mjs · dieselbe lokale Three-Ausgabe wie in index.html.
import test from 'node:test';
import assert from 'node:assert/strict';
import {navigation} from '../rooms/navigation.js';
import {defaultState} from '../core/storage.js';
import {specs,advance,aptitude,dist,matchesGesture,missionMatches,throwSpeed} from '../toys/mechanics.js';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {createPlay,toyNames,gameNames,trickNames,missionNames}=await import('../toys/play.js');
const {toyModel,release}=await import('../toys/objects.js');
const {Scene,Vector3,PerspectiveCamera,Raycaster}=THREE;

function rig(contactAt=.18){
  const state=defaultState(), world=navigation(), events=[], rewards=[], routeLog=[];
  const cat=new Vector3().copy(world.spots.blanket), scene=new Scene(), camera=new PerspectiveCamera(48,1,.01,30);
  let yaw=0,action='sleep',clock=0,arrival=null,miss=null,actionStart=0;
  const act=name=>{action=name;actionStart=clock;events.push(name);};
  const env={
    state,world,cat,scene,camera,act,yaw:()=>yaw,
    go(target,newAction,duration,callback) {
      const route=target.straight?[target]:world.route(cat,target);
      assert.ok(route.length,'Keine Route von '+JSON.stringify(cat)+' nach '+JSON.stringify(target));
      const to=route.at(-1);
      routeLog.push({target,to,route});
      const angle=target.yaw??Math.atan2(to.x-cat.x,to.z-cat.z);
      arrival={t:clock+.04,run(){
        cat.copy(to);
        yaw=angle;
        act(newAction);
        callback();
      }};
      return true;
    },
    audio:{play:name=>events.push('audio:'+name)},reward:(...a)=>rewards.push(a),notify:msg=>events.push('msg:'+msg),
  };
  // Der schnelle Regeltest simuliert explizite Pfoten- und Maulpositionen.
  // Der vollständige Weg mit Modell und Physik steht in contact.test.mjs.
  env.ted={poseVersion:0,head:{
    localToWorld(point){
      const cue=env.ted.playCue;
      if(cue?.kind==='pickup')return point.copy(cue.point);
      return point.set(cat.x,cat.y+(cue?.kind==='drop'?cue.r:.42),cat.z+.395);
    }
  },legs:[{front:true,s:1,paw:{
    localToWorld(point){
      const age=clock-actionStart;
      if(age>=contactAt&&age<contactAt+.09)point.copy(play.focus??scene.children[0].children[0].position);
      else point.set(0,4,0);
      return point;
    }
  }}]};
  const play=createPlay(env);
  function tick(seconds=.09,fps=60){
    for(let i=0;i<Math.ceil(seconds*fps);i++){
      clock+=1/fps;
      if(arrival && arrival.t<=clock){const a=arrival;arrival=null;a.run();}
      play.update(1/fps);
      env.ted.poseVersion++;
      env.ted.playCue?.follow?.();
    }
  }
  function aimAt(point) {
    camera.position.set(point.x,point.y+2.3,point.z+1.55);
    camera.lookAt(point.x,point.y,point.z);
    camera.updateMatrixWorld();
  }
  function touch(point,points=[[0,0],[0,0]]) {
    const p=new Vector3().copy(point);
    const ray=new Raycaster();
    aimAt(p);
    ray.set(camera.position,p.sub(camera.position).normalize());
    points.forEach(([x,y],i)=>{
      play.pointer(i===0?'down':i===points.length-1?'up':'move',ray,x,y,1000+330*i);
      if(i!==points.length-1) tick(.04);
    });
  }
  function swipe(dx,dy,where=cat){touch(where,[[0,0],[dx,dy]]);}
  const root=()=>scene.children[0];
  return {world,scene,state,events,rewards,cat,play,tick,root,touch,swipe,aimAt,routeLog,action:()=>action};
}

test('Zwanzig Spielzeuge besitzen endliche, entsorgbare Geometrie und Eigenschaften',()=>{
  assert.equal(new Set(toyNames).size,20);
  assert.equal(new Set(gameNames).size,8);
  assert.equal(new Set(trickNames).size,12);
  assert.equal(new Set(missionNames).size,5);
  for(const [id,spec] of specs.entries()){
    assert.ok(spec.appeal>0 && spec.bounce>=0 && spec.bounce<1 && spec.mass>0 && spec.sound && spec.hint);
    const toy=toyModel(id);
    const box=new THREE.Box3().setFromObject(toy);
    assert.ok(!box.isEmpty() && Number.isFinite(box.getSize(new Vector3()).length()),spec.name);
    let n=0;
    toy.traverse(o=>o.geometry?.addEventListener('dispose',()=>n++));
    release(toy);
    assert.ok(n>0,spec.name);
  }
});

test('Rollwiderstand, Masse, Aufprall, Abprall und Boden bei 15, 30, 60 und 120 Hz',()=>{
  const result=[];
  for(const fps of [15,30,60,120]){
    const run=(surface,wall=12)=>{
      const p=new Vector3(0,.062,0),v=new Vector3(3,0,0);
      let max=0;
      for(let i=0;i<fps;i++) {
        const hit=advance(p,v,specs[1],1/fps,{surface:()=>surface,free:pt=>pt.x<wall});
        max=Math.max(max,hit);
        assert.ok(p.y>=.062 && p.x<wall);
      }
      return {p,v,max};
    };
    const wood=run('wood'),carpet=run('carpet'),wall=run('tile',.38);
    assert.ok(carpet.p.x<wood.p.x && wall.max>2 && wall.v.x<0);
    result.push(wood.p.x);
  }
  assert.ok(Math.max(...result)-Math.min(...result)<.013);
  assert.ok(throwSpeed(specs[1],600)>throwSpeed(specs[10],600));
});

test('Alle freien Spielzeuge reagieren, Ressourcen und Fremdrückrufe werden abgeräumt',()=>{
  const r=rig();
  for(let i=0;i<20;i++){
    r.play.toy(i);r.tick(.12);
    assert.equal(r.play.playing,i);
    assert.equal(r.state.preferences.toys[i],1);
    assert.ok(r.play.status);
    const pos=r.root().children[0]?.position.clone()??r.cat.clone();
    if([3,16,17].includes(i))pos.x+=.48;
    if(i===11) {
      for(const lid of r.root().children[0].userData.lids){
        r.touch(lid.getWorldPosition(new Vector3()));r.tick(.12);
      }
    } else if(i===19){
      for(const dx of [-.23,0,.23]){
        r.swipe(70,0,pos.clone().add(new Vector3(dx,.07,0)));r.tick(.9);
      }
    } else {
      for(let j=0;j<(i===15?3:1);j++) r.swipe(92,-46,pos);
    }
    r.tick(3);
    for(const obj of r.root()?.children??[]) assert.ok(Number.isFinite(obj.position.length()),toyNames[i]);
    assert.ok(r.events.length);
    r.play.stop();
    assert.equal(r.scene.children.length,0);
    const before=r.rewards.length;
    r.tick(.2);
    assert.equal(r.rewards.length,before);
  }
  r.play.game(2);r.play.stop();r.tick(3);
  assert.equal(r.play.active,false);
  assert.equal(r.scene.children.length,0);
});
test('Feder: erst nach vier neuen Gesten. Ball: ohne Wurf keine Punkte, Bringen erst nach Training.',()=>{
  for(const mode of [0,1]){
    const r=rig();
    if(mode===1)r.state.tricks[8]=3;
    r.play.game(mode);r.tick(.3);
    r.touch(r.root().children[0].position);r.tick(.9);
    assert.equal(r.rewards.length,0);
    for(let n=0;n<(mode===1?3:4);n++){
      const p=r.world.centers[0];
      r.swipe(65,-46,{x:p.x+(n%2?-.52:.62),y:0,z:p.z+.74});
      // Mit dem abgesenkten Kopf nimmt die Rückgabe etwas mehr Zeit in Anspruch.
      r.tick(mode===1?3.6:2.64,30);
      assert.equal(r.rewards.length,n===(mode===1?2:3)?1:0,r.play.status);
    }
    assert.ok(r.state.scores['game'+mode]>0);
    if(mode===1)assert.ok(r.events.includes('drop'));
  }
});

test('Versteck, Nasenarbeit und Parcours haben eine spielbare Lösung',()=>{
  const r=rig();
  r.play.game(2);
  for(let round=0;round<2;round++){
    r.tick(3.75);
    const boxes=r.root().children.slice(0,3);
    const right=boxes.find(b=>dist(b.position,r.cat)<.12);
    assert.ok(right,r.play.status);
    r.touch(boxes.find(b=>b!==right).position);
    assert.match(r.play.status,/leer/);
    r.touch(right.position);
  }
  r.tick(.53);
  assert.equal(r.rewards.length,1);
  r.play.game(3);r.tick(.15);
  for(const m of r.root().children.slice(1,4))r.touch(m.position);
  r.tick(11);
  assert.equal(r.rewards.length,2);
  assert.equal(r.state.needs.hunger,26);
  r.play.game(4);r.tick(.2);
  const wrong=r.routeLog.length;
  r.swipe(-90,0);r.tick(.24);
  assert.equal(r.routeLog.length,wrong);
  for(const [x,y] of [[0,70],[98,0],[0,-79],[0,-60],[60,0],[0,70],[0,-69]]){
    r.swipe(x,y);r.tick(.22);
  }
  assert.equal(r.rewards.length,3,r.play.status);
  assert.ok(r.routeLog.find(e=>e.target.straight && e.target.gait==='creep'));
});

test('Blasen platzen erst nach Pfotenkontakt. Mehrfache Eingabe nach Ziel vergibt keine zweite Prämie.',()=>{
  const r=rig();
  r.play.game(5);r.tick(.2);
  for(let n=0;n<5;n++){
    r.touch({x:n%2?-.5:.5,y:0,z:.67});r.tick(1.3);
    assert.equal(r.events.filter(e=>e==='audio:pop').length,n+1);
  }
  assert.equal(r.rewards.length,1);
  r.touch(r.cat);r.tick(4);
  assert.equal(r.rewards.length,1);
});
test('Alle zwölf Tricks brauchen passende Gesten. Müdigkeit, Übung und Vertrauen verändern die Erfolgsquote.',()=>{
  const r=rig();
  const gestures=[[0,56],[0,135],[-80,0],[78,0],null,[0,-75],[0,-69],[68,-65],[-61,57],null,[0,62],[81,0]];
  for(let id=0;id<12;id++){
    const dirs=gestures[id]?[[0,0],gestures[id]]:Array.from({length:28},(_,n)=>{
      const a=n/27*2*Math.PI;
      return [Math.cos(a)*40,Math.sin(a)*(id===4?40:-40)];
    });
    assert.equal(matchesGesture(id,dirs.map(([x,y])=>({x,y}))),true);
    r.play.game(6,id);r.tick(.16);
    r.touch(r.cat);r.tick(.1);assert.equal(r.state.tricks[id],undefined);
    for(let j=0;j<6 && !r.state.tricks[id];j++){
      r.touch(r.cat,dirs);r.tick(2.2);
    }
    assert.equal(r.state.tricks[id],1,trickNames[id]);
  }
  assert.equal(r.rewards.length,12);
  const low=defaultState();low.needs.energy=0;
  assert.ok(aptitude(low,3,0)<aptitude(r.state,3,0));
  assert.equal(aptitude(low,3,4),1);
});
test('Alle Fotomissionen verlangen den echten Zustand und ein Bild von Ted',()=>{
  const r=rig();
  for(let id=0;id<5;id++){
    r.play.game(7,id);r.tick(.2);r.aimAt(r.cat);
    const pose={action:['yawn','blink','sit','look','sleep'][id],eyesClosed:id===1};
    assert.equal(r.play.photo({...pose,inFrame:false}),false);
    if(id<2) assert.equal(r.play.photo({action:'stand',eyesClosed:false}),false);
    assert.equal(r.play.photo(pose),true,missionNames[id]);
    assert.equal(r.play.photo(pose),false);
    assert.equal(r.state.scores['photo'+id],1);
  }
  assert.equal(r.rewards.length,5);
  assert.equal(missionMatches(4,{action:'sleep',spot:'bed'}),false);
});


test('Echter Bewegungscontroller durchläuft alle Stationen und steigt nach Ablauf oder Abbruch wieder ab',async()=>{
  const {createActor}=await import('../ted/actor.js');
  for(const fps of [15,30,60,120]){
    const world=navigation(),state=defaultState(),scene=new Scene(),camera=new PerspectiveCamera();
    const ted={root:new THREE.Group(),update(){}};
    const output=[],audio={mouth:0,play:event=>output.push(event)}, notify=()=>{};
    const actor=createActor({world,ted,state,audio,notify});
    const {cat,yaw,go,act,reward}=actor;
    const play=createPlay({world,state,scene,camera,audio,cat,yaw,go,act,reward,notify});
    const step=()=>{
      const old=cat.clone();
      play.update(1/fps);
      actor.update(1/fps,{hour:14,weather:'Sonne',active:play.active,noAI:true,focus:play.focus});
      assert.ok(old.distanceTo(cat)<10/fps+.001,'Kein Ortswechsel ohne zurückgelegten Weg');
    };
    const until=(fn,limit=20)=>{
      for(let i=0;i<limit*fps&&!fn();i++)step();
      assert.ok(fn(),play.status+' / '+actor.action+' bei '+cat.toArray().join(', '));
    };
    const swipe=(dx,dy)=>{
      const ray=new Raycaster(new Vector3(cat.x,1,cat.z),new Vector3(0,-1,0));
      play.pointer('down',ray,0,0);step();play.pointer('up',ray,dx,dy);
    };
    for(const cancel of [true,false]){
      play.game(4);
      const directions=[[0,70],[78,0],[0,-64],[0,-78],[70,0],[0,66],[0,-78]];
      for(const [i,gesture] of directions.entries()){
        until(()=>play.status.endsWith((i+1)+'/7'));
        if(cancel && i===4) {
          assert.equal(cat.y,.26);
          actor.stop(); play.stop();
          break;
        }
        swipe(...gesture);
      }
      until(()=>!play.active&&!actor.route.length);
      assert.equal(cat.y,0);
      assert.equal(scene.children.length,0);
      assert.equal(output.filter(e=>e==='jump').length,output.filter(e=>e==='land').length);
      assert.equal(!!state.scores.game4,!cancel);
    }
  }
});

test('Eine Feder zählt bei echtem Pfotenkontakt während des Ausholens und des Zurückziehens nur einmal',()=>{
  for(const hz of [15,30,60,120])for(const contactAt of [.13,.34,1.2]){
    const r=rig(contactAt);
    r.play.game(0);r.tick(.3,hz);
    r.swipe(65,-46,{x:.62,y:0,z:.74});
    r.tick(2.9,hz);
    const score=contactAt>.6?0:1;
    assert.ok(r.play.status.includes(score+'/4'),[hz,contactAt,r.play.status].join(' · '));
    r.play.stop();r.tick(.65,hz);
    assert.equal(r.rewards.length,0);
  }
});

test('Wohnzimmerpokal und gelernte Kommandos bleiben vom normalen Trainingsrekord getrennt',()=>{
  const r=rig();
  r.play.spoken(0);
  assert.equal(r.play.active,false);
  r.play.cup();r.tick(.25);
  for(let i=0;i<5;i++){
    const dir=r.play.status.split(' ').at(-1);
    r.swipe(...({'↓':[0,50],'↓↓':[0,120],'←':[-70,0],'→':[70,0],'↑':[0,-80]})[dir]);
    r.tick(1.45);
  }
  assert.equal(r.state.scores.cup,3);
  assert.equal(r.state.scores.game6,undefined);
  r.state.tricks[0]=3;
  r.play.spoken(0);r.tick(2.5);
  assert.equal(r.state.tricks[0],4);
});
