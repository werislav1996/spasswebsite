'use strict';
// Kartenvertrag für den statischen Start und den autoritativen Koop-Server.
// Führt die tatsächliche Wegsuche auf allen zwölf Karten aus.
const assert = require('node:assert/strict');
const test = require('node:test');
require('../left-4-ted/world.js');
require('../left-4-ted/world-vehicles.js');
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
for(const level of [3,7,11]){
  const m=L4.map(level),{kind}=m.rescue;
  test(m.name+' · Ankunft, Türfahrt, Andockkante und Abfahrt',()=>{
    const state={stage:1,open:{},rescue:{kind,phase:'approach',phaseAt:20,arrivalAt:44}};
    const nav=L4.nav(m,state),end=m.zones.at(-1),exit=m.exit;
    const at=time=>L4.rescuePose(m,{...state,time});
    const before=JSON.stringify(m.blocks);
    const early=at(35),first=at(36),middle=at(39.5),stopped=at(43.15),opening=at(43.575);
    assert.ok(!early.visible&&first.visible&&middle.visible&&stopped.visible);
    assert.ok(first.speed>middle.speed&&middle.speed>stopped.speed&&stopped.speed<1e-6);
    assert.equal(stopped.door,0);
    assert.ok(Math.abs(opening.door-.5)<1e-6);
    assert.equal(stopped.x,exit.x);
    assert.ok(stopped.z+1.76<end.back,'Karosserie ausserhalb der begehbaren Fläche');
    assert.ok(Math.abs(stopped.y-m.floor(exit.x,exit.z))<1e-8);
    assert.equal(nav.free(exit.x,exit.z,.37),true);
    assert.equal(nav.free(exit.x,end.back,.37),false);
    assert.ok(nav.sight(m.rescue.point,exit));
    for(let i=0;i<=480;i++){
      const p=at(36+i/60);
      assert.ok(p.speed>=0&&p.speed<=1&&p.door>=0&&p.door<=1);
      if(kind==='gondola')assert.ok(Math.abs((p.y-stopped.y)*7-(p.z-stopped.z))<1e-6,'Tragseil');
    }
    // Eine späte Momentaufnahme hat keine lokale Abspielzeit und keinen
    // Verlauf aus den Frames vor der Rückkehr dieses Spielers.
    const snapshot=JSON.parse(JSON.stringify({...state,time:39.5}));
    assert.deepEqual(L4.rescuePose(L4.map(level),snapshot),middle);
    state.stage=2;state.rescue.phase='boarding';state.rescue.phaseAt=44;nav.invalidate();
    const ready=at(45);
    assert.equal(ready.door,1);
    for(const key of ['x','y','z'])assert.equal(ready[key],opening[key]);
    for(const dx of [-1.25,1.25])for(const dz of [-.9,.9]){
      const bot={x:exit.x+dx,z:exit.z+dz};
      assert.ok(nav.free(bot.x,bot.z,.38)&&nav.sight(m.rescue.point,bot));
      connected(nav,m.rescue.point,bot,'Einstiegsfläche der Gruppe');
    }
    assert.equal(nav.free(exit.x,end.back,.37),false);
    assert.equal(JSON.stringify(m.blocks),before);
    state.rescue.phase='depart';state.rescue.phaseAt=48;
    const shut=at(48.94),gone=at(53);
    assert.equal(shut.door,0);
    assert.equal(shut.speed,0);
    assert.equal(shut.z,ready.z);
    assert.ok(gone.speed>.99);
    if(kind==='train')assert.ok(first.x<exit.x&&gone.x>exit.x&&gone.z===ready.z);
    if(kind==='heli')assert.ok(first.y>ready.y&&gone.y>ready.y&&gone.z<ready.z);
    if(kind==='gondola')assert.ok(first.y<ready.y&&gone.y<ready.y&&gone.z<ready.z);
  });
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
    if(level%4===3){
      const {kind,point,panel}=m.rescue,b=m.blocks[panel];
      assert.equal(kind,['train','heli','gondola'][level>>2]);
      assert.equal(m.tasks.length,2);
      assert.equal(last.seconds,[54,62,42][level>>2]);
      assert.ok(m.rescue.plan.waves.every(([when])=>when<last.seconds-8));
      assert.ok(b.console&&b.mat==='metal');
      assert.ok(!inRect(point,m.exit)&&!inRect(b,m.exit),'Bedienung neben dem Einstieg');
      assert.ok(point.label.length>5);
      assert.ok(!m.items.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<2.4));
      assert.ok(nav.free(point.x,point.z,kind==='heli'?3:.47));
      assert.equal(nav.free(b.x,b.z,.36),false,'Pult als sichtbarer Festkörper');
      state.stage=1;nav.invalidate();
      const eye=p=>({...p,y:m.floor(p.x,p.z),eye:1.54});
      connected(nav,last,point,point.label);
      assert.ok(nav.sight(eye(last),eye(point)),point.label+' vom Funkgerät aus sichtbar');
      assert.ok(nav.sight(eye(point),eye(m.exit)),'Freie Sicht auf den Einstieg');
      connected(nav,point,m.exit,m.exit.label);
      state.stage=2;nav.invalidate();
    }else assert.equal(m.rescue,null);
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
    // Die zwei Aussenrouten einzeln mit Spielerbreite ablaufen. Ein einziger
    // erfolgreicher A*-Weg würde eine versperrte Alternative nicht entdecken.
    const bends=m.zones.filter(q=>q.bend);
    assert.equal(bends.length,2);
    assert.equal(bends.filter(q=>q.bend.loop).length,1);
    assert.equal(bends.filter(q=>q.bend.crossing!=null).length,
      [1,2,5,10,11].includes(level)?1:0,'Die fünf zusätzlichen Durchgänge bleiben erhalten');
    for(const q of bends){
      const b=q.bend,start={x:b.entry,z:q.front-1},end={x:b.leave,z:q.back+1};
      assert.ok(Math.abs(start.x-end.x)>=27);
      const path=nav.path(start,end);
      assert.ok(path.length>1,q.label+' darf keine gerade Abkürzung haben');
      assert.equal(nav.sight({...start,y:q.y,eye:1.5},{...end,y:q.y,eye:1.5}),false);
      if(!b.loop){
        assert.ok(path.some((p,i)=>i>0&&p.z-path[i-1].z>8),q.label+' braucht eine echte Gegenkehre');
      }else{
        assert.ok(Math.abs(b.lanes[0][2].z-b.lanes[1][2].z)>12);
      }
      const choices=[...(b.lanes||[b.guide])];
      if(b.crossing!=null)choices.push([{x:b.crossing,z:q.front-2.5},{x:b.crossing,z:q.back+2.5}]);
      for(const lane of choices){
        const actor={...lane[0],y:q.y};
        for(const target of lane.slice(1)){
          nav.move(actor,target.x-actor.x,target.z-actor.z,.36);
          assert.ok(Math.hypot(actor.x-target.x,actor.z-target.z)<.01,q.label+' · freier Seitenwechsel');
        }
      }
    }
    const other=L4.map(level);
    assert.deepEqual(m.blocks,other.blocks);
    assert.deepEqual(m.tasks,other.tasks);
    assert.deepEqual(m.rescue,other.rescue);
    assert.deepEqual(m.photos,other.photos);
  });
}
