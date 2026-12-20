import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';
import {Sound} from '../audio/sound.js';
import {contactDevice} from '../combat/machines.js';
import {ragdoll} from '../combat/ragdoll.js';
import {springTravel,pressTravel,updateMechanics} from '../levels/mechanics.js';

globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {makeInk}=await import('../shaders/ink.js');
const {createActor}=await import('../characters/models.js');
const ink=makeInk(),dt=1/60,world=node=>node.getWorldPosition(new THREE.Vector3());

test('Griff, Standbein, offene Hände und Ausschwingen der vier Kandidaten bei 30, 60 und 120 Hz',()=>{
 for(let hero=0;hero<4;hero++)for(const rate of [30,60,120]){
  const m=createActor('hero',hero,0,ink),b=m.rig,[rear,front]=b.limbs;
  const sample=(state,duration,t,step=1/rate)=>m.update({state,duration,t,speed:0,weapon:-1,carryReach:.92},step);
  for(let i=0;i<.18*rate;i++)sample('grab',.18,i/rate);
  for(let i=0;i<=.3*rate;i++)sample('carry',Infinity,i/rate);
  for(const l of b.limbs){
   const palm=world(l.palm);
   assert.ok(palm.z>.62&&palm.z<.76&&palm.y>1.39&&palm.y<1.58);
   assert.ok(Math.abs(palm.x)>.19&&Math.abs(palm.x)<.36);
   if(l.tool)assert.equal(l.tool.visible,false);
  }
  const planted=world(rear.foot),lead=world(front.foot),height=b.hips.position.y;
  for(let i=0;i<=.1*rate;i++)sample('throw',.31,i/rate);
  assert.ok(world(rear.foot).distanceTo(planted)<.02,'Standbein '+hero);
  if(hero===0)assert.ok(b.hips.position.y-height>.15);
  if(hero===1)assert.ok(b.body.rotation.y>.72);
  if(hero===2)assert.ok(world(front.foot).z-lead.z>.053);
  if(hero===3)assert.ok(rear.ram.scale.y>1.6);
  for(const l of b.limbs){
   if(hero===3)assert.ok(l.claws[0].rotation.x-l.claws[1].rotation.x>1.2);
   else assert.ok(l.palm.fingers.rotation.z*l.a>1.2);
  }
  const stopped=world(rear.palm);
  sample('throw',.31,.1,0);
  assert.ok(world(rear.palm).distanceTo(stopped)<1e-6);
  sample('throw',.31,.309);
  assert.ok(Math.abs(b.body.rotation.y)<.01);
  m.dispose();
 }
});

test('Aufnahme bis zum Ausstoss · Presse hält die Wache zwischen den Backen und gibt die Pose frei',()=>{
 for(const hp of [1,200]){
  const g=new Game({mode:'arena',level:1}),o=g.props.find(o=>o.mountName==='Einzugspresse');
  const e=g.enemies[0],m=createActor('enemy',e.type,0,ink);
  g.enemies=[e];
  Object.assign(e,{hp,x:o.x,y:o.y,z:o.z,vz:9,trapTarget:o});
  assert.ok(contactDevice(g,e,dt,true));
  for(let j=0;j<=34;j++){
   const t=.95-o.trip;
   m.root.position.set(e.x,e.y,e.z);m.root.rotation.y=e.yaw;
   m.update(e,g.hitstop?0:dt,g.floor);
   updateMechanics(m,e,g,true);
   if(t<.24){
    const bottom=o.y+.269*2.18,top=o.y+(.795-.196*pressTravel(t)-.116)*2.18;
    assert.ok(!e.rag);
    for(const joint of [m.rig.hips,m.rig.head]){
     const y=world(joint).y;
     assert.ok(y>bottom&&y<top,'Einzug @ '+t);
    }
    if(t>.18)assert.ok(m.root.scale.y<.5);
   }
   g.step(dt);
  }
  if(hp===1){
   assert.equal(g.stats.machineFinishes,1);
   assert.ok(m.root.scale.y<.01);
  }else{
   assert.ok(!e.caught);
   assert.equal(m.root.scale.y,1);
  }
  m.dispose();
 }
});

test('Die Feder lädt vor dem Hub. Die Vorplatzlüftung kippt den Rumpf schon im Kontaktbild in Ausstossrichtung.',()=>{
 assert.ok(springTravel(dt)<0&&springTravel(.14)>.95);
 assert.equal(springTravel(.42),0);
 const g=new Game({mode:'arena'}),o=g.props.find(o=>o.mountName==='Vorplatzlüftung');
 const e=g.enemies[0];
 g.enemies=[e];
 Object.assign(e,{hp:260,x:o.x,y:o.y,z:o.z,vz:-11,trapTarget:o});
 assert.ok(contactDevice(g,e,dt,true));
 assert.equal(e.state,'thrown');
 ragdoll(g,e,dt);
 const [hips,,head]=e.rag.points;
 const dx=head.x-hips.x,dz=head.z-hips.z;
 assert.ok((dx*e.vx+dz*e.vz)/Math.hypot(e.vx,e.vz)>.5);
});

test('Ein Griff, ein Luftzug, ein Materialkontakt trotz Trefferstopp, Zeitlupe und Maschinenabschluss',()=>{
 for(const slow of [0,2]){
  const clips=[],notes=[],events=[],sound=new Sound({});
  sound.note=(bus,f,end,duration,gain,wave)=>notes.push(wave);
  sound.foley=sound.props={play:name=>clips.push(name)};
  const g=new Game({mode:'arena',level:1},(event,d)=>{events.push(event);sound.cue(event,d)});
  const o=g.props.find(o=>o.mountName==='Einzugspresse'),p=g.player;
  g.enemies=[];g.slowTime=slow;
  const e=g.spawn(0,[o.x,o.z+2.3]);
  Object.assign(p,{x:o.x,z:o.z+3.6,yaw:Math.PI});
  p.y=g.floor.height(p);
  Object.assign(e,{hp:1,y:g.floor.height(e),inv:0,drill:'hold'});
  for(let i=0;i<13;i++)g.step(dt,{grab:i===0});
  assert.equal(g.throwAim,o);
  for(let j=0;j<90&&!e.machine;j++)g.step(dt,{grab:j===0});
  assert.ok(g.hitstop>0&&e.machine);
  const at=g.time;
  while(g.hitstop>0)g.step(dt);
  assert.equal(g.time,at);
  assert.deepEqual(events.filter(k=>['grab','throw','trap','machineFinish'].includes(k)),['grab','throw','trap','machineFinish']);
  assert.deepEqual(clips,['switch','door']);
  assert.deepEqual(notes,['triangle','noise','triangle']);
 }
});

test('Kamera folgt der vierten Wahl und schwenkt bei Sperre nicht zur nächsten Wache',async()=>{
 const {Rig}=await import('../core/camera.js');
 const g=new Game({mode:'arena',level:0,hero:0,autoAim:true});
 const rig=new Rig(new THREE.PerspectiveCamera()),settings={autoAim:true,distance:6,reduced:false};
 const {x,z}=g.player;
 g.target={x:x+3,z:z-2,hp:25};
 g.chainChoice={target:{x:x-3,z:z-2}};
 rig.follow(g,dt,settings);const left=rig.yaw;assert.ok(left>0);
 g.chainChoice.target={x:x+3,z:z-2};
 rig.follow(g,dt,settings);const right=rig.yaw;assert.ok(right<left);
 g.chainChoice.target=null;
 rig.follow(g,dt,settings);assert.equal(rig.yaw,right);
});
