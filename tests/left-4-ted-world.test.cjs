'use strict';
// Kartenvertrag für den statischen Start und den autoritativen Koop-Server.
// Führt die tatsächliche Wegsuche auf allen zwölf Karten aus.
const assert = require('node:assert/strict');
const test = require('node:test');
require('../left-4-ted/world.js');
require('../left-4-ted/nav.js');

function inRect(p,b) {
  return Math.abs(p.x-b.x)<b.w/2 && Math.abs(p.z-b.z)<b.d/2;
}
function connected(nav,a,b,why){
  const path=nav.path(a,b);
  assert.ok(path.length>0,why);
  const end=path.at(-1);
  assert.ok(Math.hypot(b.x-end.x,b.z-end.z)<.62,why+' liegt hinter dem Wegende');
}
for(let level=0;level<12;level++){
  const m=L4.map(level);
  test(m.name+' · Höhenprofil, Ziele, Seitenweg und Kamerastandorte',()=>{
    const state={stage:0,open:{}};
    const nav=L4.nav(m,state);
    const door=m.exit.doorIndex;
    if(door!=null){
      assert.equal(m.blocks[door].safe,true);
      state.open[door]=true;
    }else{
      assert.equal(level%4,3);
      assert.ok(m.items.some(p=>p.kind==='turret'));
    }
    assert.equal(m.level,level);
    assert.equal(m.photos.length,8);
    assert.equal(new Set(m.photos.map(p=>[p.x,p.z,p.yaw].join())).size,8);
    assert.ok(m.items.some(p=>p.kind==='rescue'));
    assert.ok(m.spawns.length>=20);
    assert.ok(nav.free(m.start.x,m.start.z));
    let last=m.start;
    for(const [index,task] of m.tasks.entries()){
      connected(nav,last,task,task.label);
      assert.ok(task.seconds>0);
      if(m.blocks.some(b=>b.gate===index)){
        assert.deepEqual(nav.path(last,m.exit),[],'Kein Umgehen der Sperre via Seitenweg');
      }
      state.stage++;nav.invalidate();last=task;
    }
    connected(nav,last,m.exit,m.exit.label);
    for(let i=0;i<m.zones.length;i++){
      const q=m.zones[i];
      for(let z=q.front;z>=q.back;z-=.15){
        const y=m.floor(q.x,z);
        assert.ok(Number.isFinite(y));
        assert.ok(Math.abs(y-m.floor(q.x,z-.15))<.25);
      }
      assert.ok(m.surface(q.x,q.z));
      if(i) assert.equal(m.zones[i-1].back,q.front);
    }
    const f=m.wing;
    for(const [j,p] of m.flankRoute.entries()){
      assert.ok(inRect(p,f),'Punkt im Seitenweg '+j);
      connected(nav,m.start,p,'Zugang '+j);
      if(j) connected(nav,m.flankRoute[j-1],p,'Passage '+j);
    }
    // Jeder Seitenweg hat zusätzlich an beiden Enden einen direkten Zugang.
    for(const z of [f.front-2,f.back+2]){
      for(const dx of [-1,-.5,0,.5,1])assert.ok(nav.free(f.sideX+dx,z,.36));
      connected(nav,{x:f.sideX-f.dir*.8,z},{x:f.sideX+f.dir*.8,z},f.sign);
    }
    assert.ok(m.items.some(p=>inRect(p,f)));
    for(const p of [...m.photos,...m.spawns,...m.items.filter(p=>!['burn','alarm'].includes(p.kind))]){
      assert.ok(nav.free(p.x,p.z,.3),'Freier Standort für '+JSON.stringify(p));
    }
    const other=L4.map(level);
    assert.deepEqual(m.blocks,other.blocks);
    assert.deepEqual(m.tasks,other.tasks);
    assert.deepEqual(m.photos,other.photos);
  });
}
