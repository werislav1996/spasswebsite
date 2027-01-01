'use strict';
const assert=require('node:assert/strict');
require('../tedoom/campaign.js');
require('../tedoom/maps.js');
require('../tedoom/world.js');
const Model=require('../tedoom/model.js');

function hangar(slot,angle=Math.PI){
  const g=new Model({level:'E1M1',seed:113}),p=g.state.player;
  Object.assign(p,{weapon:slot,angle,owned:[1,2,3,4,5,6,7,8,9]});
  Object.assign(p.ammo,Model.AMMO_CAPS);
  g.consumeEvents();
  return g;
}

for(const [mat,surface] of [[1,'stone'],[3,'metal'],[5,'wood']]){
  for(const [slot,pellets] of [[2,1],[3,9],[5,1],[9,20]]){
    const g=hangar(slot,Math.PI/2),s=g.state;
    s.map.tiles[55][31]=mat;
    g._fire();
    const events=g.consumeEvents(),sparks=events.filter(e=>e.type==='spark');
    assert.equal(sparks.length,pellets);
    assert(sparks.every(e=>e.wall&&e.surface===surface&&e.axis===1&&e.y<55&&e.y>54.96));
    assert.equal(new Set(sparks.map(e=>e.x)).size,pellets);
    assert.equal(new Set(sparks.map(e=>e.z)).size,pellets);
    const r={marks:{cells:new Map(),floor:[],holes:[]}};
    for(const e of events)TedoomWorld.trace(r,s,e);
    TedoomWorld.indexHoles(r,s);
    assert.equal(r.marks.cells.get(54*s.map.width+31).length,pellets);
    assert.equal(r.marks.floor.length,slot===9?2:1);
    assert(r.marks.floor.every(c=>c.start>s.time));
    for(let i=0;i<140;i++)for(const e of events)TedoomWorld.trace(r,s,e);
    TedoomWorld.indexHoles(r,s);
    assert.equal(r.marks.holes.length,128);
    assert.equal(r.marks.cells.get(54*s.map.width+31).length,128);
    assert.equal(r.marks.floor.length,64);
  }
}

for(const slot of [2,3,6,9]){
  const g=hangar(slot),s=g.state;
  g._fire();
  for(let i=0;i<60;i++)g._updateProjectiles(.01);
  const crate=s.decor.find(d=>d.id==='spawn_crates');
  assert(crate.broken);
  assert.deepEqual(g.consumeEvents().filter(e=>e.type==='shatter').map(e=>e.surface),['wood']);
  const lamp=s.decor.find(d=>d.type==='lamp');
  g._explode(lamp.x,lamp.y,1,.5);
  assert(lamp.broken);
  assert.deepEqual(g.consumeEvents().filter(e=>e.type==='shatter').map(e=>e.surface),['glass']);
  const save=g.exportCheckpoint(true),copy=new Model();
  assert(copy.importCheckpoint(save));
  assert.deepEqual(copy.state.decor.filter(d=>d.broken).map(d=>d.id).sort(),[crate.id,lamp.id].sort());
  copy._breakAlong(31.5,53.5,1.14,25,53.5,1.14);
  assert(!copy.consumeEvents().some(e=>e.type==='shatter'));
  for(const broken of [[-1],[s.decor.length],[s.decor.indexOf(lamp),s.decor.indexOf(lamp)],'bad']){
    const bad=structuredClone(save);bad.snapshot.state.broken=broken;
    assert.equal(copy.importCheckpoint(bad),false);
  }
  delete save.snapshot.state.broken;
  assert(copy.importCheckpoint(save));
  assert(!copy.state.decor.some(d=>d.broken));
}
{
  const g=hangar(9),s=g.state;s.player.ammo.food=1;
  g._fire();
  assert.deepEqual(g.consumeEvents().map(e=>e.type),['empty']);
  const save=g.exportCheckpoint(true),e=save.snapshot.state.enemies[0];
  e.evadeUntil=1;
  assert.equal(g.importCheckpoint(save),false);
  e.evadeX=.8;e.evadeY=.6;
  assert(g.importCheckpoint(save));
  e.deathWeapon=12;
  assert.equal(g.importCheckpoint(save),false);
}
console.log('Material impacts, pellet spread, bounded traces, shattering, restoration and invalid data OK');
