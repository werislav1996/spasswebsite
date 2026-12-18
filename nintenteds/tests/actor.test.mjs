// Reale Verhaltenslogik und Wegplanung mit der im Katalog ausgelieferten Three.js-Version.
// Das kleine Gegenstück zu createTed prüft die Ansteuerung. Die sichtbare Figur wird im Browser geprüft.
import test from 'node:test';
import assert from 'node:assert/strict';
import {navigation} from '../rooms/navigation.js';
import {doorway} from '../rooms/plan.js';
import {defaultState,validate} from '../core/storage.js';
import {soundNames} from '../core/audio.js';
import {advance,choose,consume,events,foods,levels,rank,remember,reward,touchPreference} from '../ted/behavior.js';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {createActor}=await import('../ted/actor.js');
const {isSleeping,motions}=await import('../ted/model.js');

function rig(fps=30) {
  const world=navigation(), state=defaultState(), log=[], notices=[], poses=[];
  const audio={mouth:.26, play(name,opts){log.push({name,opts});}};
  const ted={
    root:new THREE.Group(),
    update(dt,params){
      this.params=params;
      if(poses.at(-1)!==params.action) poses.push(params.action);
      if(params.speed>.08) params.onStep();
      if(['eat','dry','drink','treat','lick'].includes(params.action) && params.action!==this.prev) params.onLick();
      this.prev=params.action;
    }
  };
  const actor=createActor({world,ted,state,audio,notify:text=>notices.push(text)});
  const {cat}=actor, dt=1/fps;
  const context={hour:13,weather:'Sonne',noAI:true};
  let count=0;
  function step(options=context) {
    const old=cat.clone(), r0=world.roomAt(cat);
    actor.update(dt,options);
    ++count;
    const r1=world.roomAt(cat);
    assert.ok(r0===r1 || doorway(r0,r1),'Wechsel nur über einen Durchgang');
    assert.ok(cat.y>=-1e-6 && Number.isFinite(cat.lengthSq()) && Number.isFinite(actor.yaw()));
    assert.ok(old.distanceTo(cat)<=10*dt+.002,'Sprunghafter Ortswechsel');
    assert.ok(ted.params.air>=0 && ted.params.air<=1 && ted.params.land>=0 && ted.params.land<=1);
    if(cat.y<1e-6 && !actor.air) assert.ok(world.free(cat,.207),'Hindernis bei '+JSON.stringify(cat));
    assert.ok(actor.purr>=0 && actor.purr<=1);
    assert.equal(ted.params.mouth,audio.mouth);
  }
  function tick(seconds, options) {
    for(let i=0;i<Math.ceil(fps*seconds);i++) step(options);
  }
  function until(predicate,seconds=40,options) {
    const limit=count+Math.ceil(fps*seconds);
    while(!predicate() && count<limit) step(options);
    assert.ok(predicate(), 'Zeitlimit bei '+actor.action+' auf '+JSON.stringify(cat));
  }
  function sounds(){return log.map(row=>row.name);}
  return {actor,ted,world,state,cat,audio,log,notices,poses,step,tick,until,sounds};
}

test('Vom Fenster und von der Kletterlandschaft zu allen sieben Portionen bei 15, 30, 60 und 120 Hz',()=>{
  assert.equal(foods.length,7);
  for(const fps of [15,30,60,120]) {
    const r=rig(fps), {actor:a,state:s,world,cat}=r;
    for(const [i,label] of foods.entries()) {
      const start=i%2?'window':'summit';
      assert.ok(a.go(world.spots[start],'sit'));
      r.until(()=>!a.route.length);
      assert.equal(a.spot,start);
      s.needs.hunger=s.needs.thirst=76;
      s.water=s.food=0;
      const key=i===6?'water':'food', need=i===6?'thirst':'hunger';
      const type=i===6?'drink':i===5?'treat':i===4?'dry':'eat';
      const coins=s.coins;
      r.log.length=0;
      a.feed(i);
      r.tick(.72);
      assert.ok(s[key]>0 && s[key]<1,'Die Schale füllt sich schrittweise');
      r.until(()=>a.action==='sniff');
      assert.ok(cat.distanceTo(world.spots[key])<.001);
      assert.equal(a.spot,key);
      assert.equal(s[key],1);
      assert.ok(r.sounds().includes('jump') && r.sounds().includes('land') && r.sounds().includes('step'));
      assert.equal(r.sounds().at(-1),'sniff');
      r.until(()=>a.action===type,2);
      r.tick(.56);
      assert.ok(s[key]>0 && s[key]<1);
      r.until(()=>a.action==='lick',6);
      assert.ok(s[key]<.01 && s.needs[need]<76-(i===5?6:39),label);
      assert.equal(s.coins,coins+2);
      assert.equal(s.preferences.food[i],1);
      assert.ok(s.achievements.includes(label));
      assert.equal(r.sounds().filter(name=>name==='swallow').length,1);
      assert.ok(r.sounds().includes(i===6?'drink':i===5||i===4?'dry':'wet'));
    }
  }
});

test('Satt verweigert Ted die Portion, ein Abbruch stoppt die Aufnahme und verhindert spätere Belohnungen',()=>{
  const r=rig(),{actor:a,state:s}=r;
  s.needs.hunger=0;
  const coins=s.coins;
  a.feed(1);
  r.until(()=>a.action==='lick');
  assert.ok(r.sounds().includes('sad'));
  assert.equal(s.food,1);
  assert.equal(s.coins,coins);
  s.needs.hunger=80;
  a.feed(2);
  r.until(()=>a.action==='eat');
  r.tick(.66);
  const remaining=s.food;
  a.act('look',12);
  r.tick(8);
  assert.equal(s.food,remaining);
  assert.equal(s.coins,coins);
  assert.equal(s.preferences.food[2],undefined);
  assert.ok(!r.sounds().includes('swallow'));
  s.needs.thirst=100;
  s.water=.37;
  a.act('look',.1);
  const ai={noAI:false,hour:16,weather:'Sonne'};
  r.until(()=>a.action==='drink',12,ai);
  r.until(()=>a.action==='lick',6,ai);
  assert.equal(s.water,0);
  assert.ok(s.needs.thirst<86);
  assert.ok(!r.sounds().includes('pour'));
});

test('Die letzte Anweisung während des Sprungs wird nach der Landung ausgeführt',()=>{
  for(const fps of [15,60,120]){
    const r=rig(fps),{actor:a,world,cat}=r;
    let old=0,canceled=0,latest=0;
    assert.ok(a.go(world.spots.bed,'nap',5,()=>old++));
    r.until(()=>a.air>.25);
    assert.ok(cat.y>0);
    a.stop();
    a.go(world.spots.sofa,'sit',3,()=>canceled++);
    a.go(world.spots.water,'sniff',1,()=>latest++);
    assert.equal(a.action,'stand');
    assert.ok(!r.sounds().includes('land'));
    r.until(()=>a.spot==='water');
    assert.deepEqual([old,canceled,latest],[0,0,1]);
    assert.deepEqual(r.sounds().filter(n=>n==='jump'||n==='land'),['jump','land']);
    assert.ok(a.go(world.spots.bed,'sleep',20,()=>canceled++));
    r.tick(1.7);
    a.stop();
    const resting=cat.clone();
    r.tick(4);
    assert.equal(a.route.length,0);
    assert.equal(cat.distanceTo(resting),0);
    assert.equal(canceled,0);
    assert.equal(a.go({x:30,y:0,z:60}),false);
    assert.equal(a.go(null),false);
  }
});

test('Alle Ereignisse erreichen ihren Platz, ihre Pose und gegebenenfalls das passende Klangereignis',()=>{
  const r=rig(),{actor:a,cat,world}=r;
  assert.ok(events.length>=30);
  assert.equal(new Set(events.map(e=>e[0])).size,events.length);
  for(const [i,[name,spot,pose,,sound]] of events.entries()){
    r.log.length=0;
    if(spot)assert.ok(world.spots[spot],name);
    assert.ok(motions[pose],pose);
    a.event(i);
    r.until(()=>a.route.length===0);
    assert.equal(a.action,pose,name);
    if(spot) {
      assert.equal(a.spot,spot,name);
      assert.ok(cat.distanceTo(world.spots[spot])<.001,name);
    }
    if(sound){
      assert.ok(r.sounds().includes(sound),name);
      assert.ok(soundNames.includes(sound),name+' verwendet '+sound);
    }
  }
  a.event(events.findIndex(e=>e[0]==='Zoomies'));
  r.until(()=>a.action==='wiggle');
  r.until(()=>a.action==='stretch');
  assert.equal(a.spot,'rug');
  a.event(events.findIndex(e=>e[0]==='Morgenwäsche'));
  r.until(()=>a.action==='tilt');
  assert.ok(r.sounds().includes('query'));
});

test('Regen, Energie, Nähe, Gewohnheiten, Tageszeit und die letzten sechs Entscheidungen beeinflussen die Auswahl',()=>{
  const {state:s,world}=rig(),ctx={room:0,weather:'Sonne',hour:12,recent:[],spots:world.spots};
  const counts=()=>{
    const freq=events.map(()=>0);
    for(let i=0;i<2500;i++) freq[choose(s,ctx,()=>(i+.5)/2500)]++;
    return freq;
  };
  const asleep=f=>f.reduce((sum,n,i)=>sum+(isSleeping(events[i][2])?n:0),0);
  const sunny=counts();
  assert.equal(sunny[18],0);
  ctx.weather='Regen';
  const rain=counts();
  assert.ok(rain[18]>0);
  ctx.hour=1;
  const night=counts();
  assert.ok(asleep(night)>asleep(rain));
  s.needs.energy=3;
  assert.ok(asleep(counts())>asleep(night));
  s.needs.energy=86;
  s.trust=98;
  s.needs.social=0;
  assert.ok(counts()[12]>night[12]);
  s.preferences.spots.box=40;
  assert.ok(counts()[1]>rain[1]);
  ctx.recent=[0,1,2,11,12,18];
  const recent=counts();
  assert.ok(ctx.recent.every(i=>recent[i]===0));
  assert.ok(recent.every((n,i)=>ctx.recent.includes(i)||n>0));
});

test('Berührungszonen unterscheiden Vorlieben, Richtung, Tempo, Dauer und Vertrauen',()=>{
  const r=rig(),{actor:a,state:s}=r;
  const taste=(zone,v=.25,d=1,b=false)=>touchPreference(zone,s,v,d,.15,0,b);
  const zones=['forehead','crown','cheekL','cheekR','chin','ear','neck','back','shoulder','chest','belly','frontPaw','hindPaw','tail'];
  assert.ok(zones.every(z=>taste(z)>=0&&taste(z)<=1));
  assert.ok(taste('chin')>taste('chest') && taste('ear')>taste('frontPaw'));
  assert.ok(taste('back',.6)>taste('back',.6,-1));
  assert.ok(taste('back',1)>taste('back',1,1,true));
  assert.ok(taste('back',.6)>taste('back',1.91));
  const belly=taste('belly');
  a.act('stand');
  a.stroke('belly',.23,1,1);
  assert.equal(a.action,'catch');
  r.tick(1.2);
  s.trust=55;
  assert.ok(taste('belly')>belly);
  a.stroke('frontPaw',.12,1,-1);
  assert.equal(a.action,'hand');
  r.tick(1.3);
  for(let i=0;i<45;i++){a.stroke('chin',.21,1,1);r.tick(.07);}
  assert.ok(a.purr>.9 && a.pet.power>.95 && s.trust>55);
  assert.deepEqual(s.memories.filter(m=>['touch','purr'].includes(m.id)).map(m=>m.id),['purr','touch']);
  r.tick(3.8);
  assert.equal(a.pet,null);
  assert.ok(a.purr<.02);
  for(let i=0;i<28;i++){a.stroke('shoulder',.17,1,-1,true);r.tick(.09);}
  assert.ok(s.achievements.includes('Fellpflege'));
  a.stroke('tail',.17,1,-1);
  assert.equal(a.pet,null);
  assert.equal(a.action,'shake');
  a.stroke('chin',.1,1,1);
  assert.equal(a.pet,null);
  r.until(()=>a.action==='look',7);
  r.tick(3);
  a.stroke('back',3,1,1);
  assert.equal(a.pet,null);
  assert.equal(a.action,'shake');
});

test('Vertrauen steigt stufenweise und Erinnerungen überstehen mehrere Spieltage und erneutes Laden',()=>{
  let s=defaultState();
  assert.equal(rank(s.trust),0);
  for(let i=1;i<levels.length;i++){
    const target=[0,12,30,52,74,94][i];
    reward(s,1,target-s.trust,'Geschenk');
    assert.equal(rank(s.trust),i);
    assert.equal(s.memories[0].title,levels[i]);
    remember(s,'level'+i,levels[i]);
  }
  reward(s,1,100,'Geschenk');
  assert.equal(s.trust,100);
  assert.deepEqual(s.achievements,['Geschenk']);
  assert.equal(s.memories.length,5);
  for(let day=0;day<7;day++) {
    for(let minute=0;minute<1440;minute++) {
      const hour=minute/60;
      advance(s,60,hour<7,hour>8&&hour<10,hour>16&&hour<17);
      if(minute%120===0) {
        s.food=s.water=1;
        for(const i of [day%6,6]) assert.equal(consume(s,i,6),1);
      }
      assert.ok(Object.values(s.needs).every(n=>n>=0&&n<=100));
    }
    s=validate(s);
    assert.equal(s.memories.length,5);
    assert.equal(s.trust,100);
  }
  const r=rig();
  r.actor.reward(4,12,'Ein Besuch');
  assert.equal(r.notices.length,1);
  assert.ok(r.sounds().includes('unlock'));
  assert.equal(r.state.memories[0].id,'level1');
});

test('Menü, freiwilliges Schlafen, Positionswechsel, selbständiges Erwachen und Rufen',()=>{
  const r=rig(20), {actor:a,state:s,world}=r;
  const initial=structuredClone(s);
  r.tick(15,{hour:7,weather:'Wolken',menu:true});
  assert.deepEqual(s,initial);
  assert.ok(a.sleep('bed'));
  r.until(()=>a.action==='sleep');
  const ai={hour:23,weather:'Sonne',noAI:false};
  r.tick(24,ai);
  assert.equal(a.action,'sideSleep');
  assert.ok(s.trust>0);
  r.until(()=>a.action==='wake',90,ai);
  assert.equal(a.spot,'bed');
  assert.ok(r.sounds().includes('sleepy'));
  s.trust=80;
  a.call(world.centers[5]);
  r.until(()=>a.action==='greet');
  assert.equal(world.roomAt(a.cat),5);
  assert.ok(r.sounds().includes('hello'));
});

test('Eine halbe Stunde selbständige Entscheidungen in wechselnden Tagesphasen ohne festhängende Wege',()=>{
  const r=rig(15),{actor:a,state:s,world}=r;
  const rand=Math.random;
  let seed=19, routeDuration=0;
  Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
  const rooms=new Set();
  try {
    a.act('sit',.1);
    for(let i=0;i<15*1800;i++) {
      r.step({hour:Math.floor(i/1125),weather:['Regen','Sonne','Schnee','Wind'][Math.floor(i/6750)]});
      rooms.add(world.roomAt(a.cat));
      routeDuration=a.route.length?routeDuration+1:0;
      assert.ok(routeDuration<15*40,'Weg länger als 40 Sekunden');
    }
  } finally {Math.random=rand;}
  assert.equal(rooms.size,6);
  assert.ok(new Set(r.poses).size>=20);
  assert.ok(Object.values(s.needs).every(n=>Number.isFinite(n)&&n>=0&&n<=100));
  assert.equal(r.sounds().filter(n=>n==='jump').length-r.sounds().filter(n=>n==='land').length,a.air>0?1:0);
});


test('Zurückgelassenes Trockenfutter bleibt nach dem Speichern trocken, während die Streu langsam schmutzig wird',()=>{
  const r=rig(),{actor:a,state:s}=r;
  s.needs.hunger=0;
  a.feed(4);
  r.until(()=>a.action==='lick');
  assert.equal(validate(s).foodType,4);
  assert.equal(validate(s).food,1);
  assert.ok(s.litter<1);
  s.needs.hunger=76;
  const auto={hour:11,weather:'Sonne',noAI:false};
  r.until(()=>a.action==='dry',8,auto);
  assert.equal(r.sounds().filter(sound=>sound==='can').length,0);
  r.until(()=>a.action==='lick',7,auto);
  assert.equal(s.preferences.food[4],1);
  a.feed(6);
  assert.equal(s.foodType,4);
});


test('Eine Wohnungsinspektion ist an das tatsächlich eingebaute Stück gebunden',async()=>{
  const {furniture}=await import('../rooms/furniture.js');
  for(const [type,pose] of [['art','look'],['bowls','beg'],['sill','chatter'],['post','scratch'],['pillow','curlPaws']]){
    const item=furniture.find(f=>f.type===type);
    const r=rig(), {actor:a,world:w,state:s}=r;
    const p=item.mount||{x:-1.08,z:-.69};
    assert.ok(w.place(item.id,p,a.cat));
    a.inspect(item);
    assert.equal(a.action,'listen');
    assert.ok(w.remove(item.id,a.cat));
    r.tick(2.4);
    assert.equal(a.route.length,0);
    assert.ok(!s.memories.some(m=>m.id==='interior'));
    assert.ok(w.place(item.id,p,a.cat));
    a.inspect(item);
    r.until(()=>a.action===pose&&s.memories.some(m=>m.id==='interior'));
    assert.ok(a.cat.distanceTo(w.spots[item.id])<.001);
    if(type==='art'||type==='sill')assert.ok(r.ted.params.focus);
    if(type==='sill'){
      a.go(w.spots.rug);r.until(()=>!a.route.length);
      a.event(26);r.until(()=>a.action==='nap');
      assert.equal(a.spot,item.id);
    }
  }
});

test('Streicheln, Bürsten und Putzen bewahren Haltung und Blickziel',()=>{
  const r=rig(60), {actor:a,ted}=r;
  const cursor=new THREE.Vector3(2,.23,-2);
  for(const pose of ['lie','side','backSleep','sideSleep','bellyUp','groom','wash','hindGroom','tailGroom']){
    a.act(pose,10);a.focus=cursor;
    r.tick(.9);
    a.stroke('back',.25,.85,-1);
    r.tick(.12);
    assert.equal(a.action,pose);
    assert.equal(ted.params.focus,null);
    assert.ok(ted.params.pet.power>0);
    assert.ok(Math.abs(ted.params.pet.along)<=1);
    r.tick(1.5);
  }
  a.act('sit');a.focus=cursor;
  a.stroke('cheekL',.22,.94,-1);r.tick(.4);
  assert.equal(a.action,'pet');
  const t=a.time,oldPower=a.pet.power,oldDir=a.pet.dir;
  a.stroke('cheekR',.22,-1,1);r.step();
  assert.ok(a.time>t&&a.pet.power>=oldPower-.06,'Kein Neustart am Zonenwechsel');
  assert.ok(a.pet.dir>oldDir&&a.pet.dir<0);
  assert.ok(a.pet.along>0);
  r.tick(1.6);
  a.stroke('back',.26,.75,1,true);r.tick(.12);
  assert.ok(a.pet.brush);
  assert.equal(a.action,'brush');
  a.act('catch');
  const feather=a.cat.clone().add(new THREE.Vector3(.3,.54,.2));
  r.step({noAI:true,active:true,focus:feather});
  assert.equal(ted.params.focus,feather);
  assert.equal(ted.params.sequence,'feather');
  assert.equal(ted.params.pet,null);
  r.step({noAI:true,active:true});
  assert.equal(ted.params.focus,null);
});

test('Eine Berührung am Schwanz löst einen kurzen Impuls aus, auch unterwegs',()=>{
  for(const hz of [15,30,60,120]){
    const {actor:a,ted,world,step}=rig(hz);
    a.cat.copy(world.centers[4]);a.act('stand');
    a.go({x:a.cat.x+1,y:0,z:a.cat.z,straight:true},'stand');
    a.stroke('tail',.2,.4,1);
    for(let i=0;i<hz/2;i++){
      step();
      assert.equal(ted.params.tipTouch,i<hz/5?1:0);
      assert.equal(a.pet,null);
      assert.ok(a.route.length,'Ted folgt weiterhin dem Ziel');
    }
  }
  const {actor:a,ted,step}=rig();
  a.act('stand');a.stroke('back',3,1,1);step();
  assert.equal(ted.params.tipTouch,0,'Hektisches Streicheln am Rücken ist kein Schwanzkontakt');
});

test('Seitliche Ziele werden nach einer Drehung in Laufrichtung angesteuert',()=>{
  for(const hz of [15,30,60,120])for(const side of [-1,1]){
    const {actor:a,ted,world,step}=rig(hz);
    a.cat.copy(world.centers[4]);a.act('stand');
    const start=a.cat.clone(),goal={x:start.x+side*.85,y:0,z:start.z,straight:true,yaw:0};
    a.go(goal,'stand');
    let loaded=0;
    for(let i=0;i<hz*4&&a.route.length;i++){
      const p=a.cat.clone();
      step();
      if(a.cat.distanceTo(p)>1e-6){
        assert.ok(side*Math.sin(a.yaw())>Math.cos(.18));
        assert.ok(Math.abs(a.cat.z-start.z)<1e-6);
        loaded++;
      }
      assert.ok(Math.abs(ted.params.turn)<4);
    }
    assert.ok(loaded>hz*.65);
    assert.equal(a.route.length,0);
    assert.ok(a.cat.distanceTo(goal)<.001);
  }
});

test('Aufstehen, Drehung, Abbremsen und Ausrichtung am Spielzeug sind bildratenunabhängig',()=>{
  for(const hz of [15,30,60,120]){
    const r=rig(hz),{actor:a,cat,ted,world}=r;
    cat.copy(world.centers[4]);a.act('backSleep',12);r.tick(.5);
    const start=cat.clone(),goal={x:start.x,y:start.y,z:start.z-1.28,yaw:0,gait:'run'};
    assert.ok(world.free(goal));
    let arrival=0;
    const arrived=()=>{
      arrival++;
      assert.ok(Math.abs(Math.sin(a.yaw()*.5))<.071,'Kopf und Brust schauen schon zum Ziel');
    };
    a.go(goal,'bat',1,arrived);
    r.tick(.44);
    a.go(goal,'bat',1,arrived);
    r.tick(.49);
    assert.equal(cat.distanceTo(start),0);
    assert.equal(a.action,'rise');
    let fastest=0,braking=false,turning=false;
    for(let j=0;j<hz*6&&a.route.length;j++){
      const heading=a.yaw();
      r.step();
      const {turn,speed}=ted.params;
      assert.ok(Math.abs(turn)<=5.101);
      assert.ok(Math.abs((a.yaw()-heading)*hz-turn)<1e-7);
      if(Math.abs(turn)>1)turning=true;
      if(speed>0){
        fastest=Math.max(fastest,speed);
        if(fastest>1.7&&speed<1.15)braking=true;
      }
    }
    assert.ok(turning&&braking);
    assert.equal(arrival,1);assert.equal(a.action,'bat');
    assert.ok(cat.distanceTo(goal)<1e-6);
  }
});

test('Ohne Fensterbank startet Ted sicher und wählt nur noch vorhandene Ziele',()=>{
  for(const hidden of [['blanket'],['blanket','floor0','tree','sofa','box','bed','step','cave','tunnel','table']]){
    const world=navigation(),state=defaultState();
    world.restore([],hidden);
    const audio={mouth:0,play(){}},ted={root:new THREE.Group(),update(){}};
    const actor=createActor({world,ted,state,audio,notify(){}});
    assert.equal(actor.cat.y,0);
    assert.ok(world.free(actor.cat));
    assert.ok(world.route(actor.cat,world.spots.food).length>0);
    const context={spots:world.spots,room:0,recent:[],hour:13,weather:'Regen'};
    for(let i=0;i<500;i++){
      const id=choose(state,context,()=>(i+.5)/500);
      const key=events[id][1];
      assert.ok(!key||world.spots[key],key);
    }
    assert.ok(!actor.sleep('blanket'));
    actor.event(11);
    assert.equal(actor.action,'look');
  }
});
