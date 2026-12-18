'use strict';
// Die ersten sieben Läufe verwenden den echten Weg ab Kapiteleingang.
// Der zweite Block isoliert Gleichzeitigkeit, Abbruch und Wiederaufnahme.
const test=require('node:test');
const assert=require('node:assert/strict');
const driver=require('./left-4-ted-driver.js');
for(const name of ['world','nav','sim'])require('../left-4-ted/'+name+'.js');
for(const level of [1,5,9,10])for(const alternate of level===9?[true]:[false,true]){
  const name=L4.map(level).name;
  test(name+' · '+(alternate?'Zusatzpult':'Hauptweg')+' bis zur Schutztür',()=>{
    const g=L4.game({level,difficulty:0,seed:7342+level}),s=g.state,drive=driver(g,alternate);
    const track=[],task=g.map.tasks[0],mode=task.relay.mode;
    let last=0,flames=null;
    for(let n=0;n<180*60&&s.status==='playing';n++){
      const {input}=drive(n);
      g.step(1/60,{0:input});
      for(const e of s.events)if(e.id>last){
        last=e.id;
        if(['task','door','relay','horde'].includes(e.kind))track.push(e);
        if(e.kind==='door'&&e.taskKind==='vent')flames=s.projectiles.filter(a=>a.kind==='fire'&&a.life>30).length;
      }
    }
    assert.equal(s.status,'won',s.objective);
    assert.equal(s.stage,1);
    assert.equal(s.relay.done,alternate);
    assert.equal(s.relay.ready,false);
    assert.equal(track.filter(e=>e.kind==='relay').length,+alternate);
    const relevant=k=>track.filter(e=>e.kind===k&&e.taskKind===task.kind);
    assert.equal(relevant('task').length,1);
    assert.equal(relevant('door').length,1);
    const begin=relevant('task')[0],end=relevant('door')[0],duration=end.time-begin.time;
    assert.ok(duration>0);
    if(mode==='manual')assert.equal(flames>0,alternate);
    if(mode==='fuse'&&alternate){
      assert.equal(begin.duration,4);
      assert.ok(!track.some(e=>e.kind==='horde'&&e.time===begin.time));
    }
    if(alternate&&mode==='express')assert.ok(duration<task.seconds-1);
    if(alternate&&mode==='manual')assert.equal(begin.duration,5);
    if(!alternate)assert.ok(Math.abs(duration-task.seconds)<.05);
  });
}

function rig(level,hz=60){
  const g=L4.game({level,difficulty:0,humans:[0,1,2,3],seed:443}),s=g.state,t=g.map.tasks[0];
  s.enemies=[];s.items=[];
  const place=(id,a)=>Object.assign(s.heroes[id],{x:a.x,z:a.z,y:g.map.floor(a.x,a.z)});
  const events=[];
  let last=0;
  function step(count=1,first=false,second=false){
    for(let n=0;n<count;n++){
      g.step(1/hz,{0:{use:first},1:{use:second}});
      for(const e of s.events)if(e.id>last){last=e.id;events.push(e);}
      s.enemies=[];
    }
  }
  return {g,s,t,place,events,step};
}
for(const hz of [30,60])test('Winde B · '+hz+' Hz, Warten, Abbruch und gleichzeitige Bedienung',()=>{
  const {g,s,t,place,events,step}=rig(9,hz),p=s.heroes[0];
  place(0,t);step(1,true);step(22*hz);
  assert.equal(s.stage,0);assert.equal(s.defend,8);assert.equal(s.relay.ready,true);
  assert.deepEqual(s.relay.target,t.relay);
  place(0,t.relay);place(1,t.relay);step(hz,true);
  assert.ok(p.progress>.5&&p.progress<.6);
  g.setHumans([1,2,3]);assert.equal(p.progress,0);
  g.setHumans([0,1,2,3]);step(hz,true,true);
  assert.equal(s.relay.done,false);
  step(hz,true,true);
  assert.equal(s.relay.done,true);
  assert.equal(s.relay.target,null);
  assert.equal(events.filter(e=>e.kind==='relay').length,1);
  assert.equal(p.progress,0);assert.equal(s.heroes[1].progress,0);
  step(9*hz);
  assert.equal(s.stage,1);
});
for(const level of [1,10])test('Hauptschalter beendet parallele Bedienung sofort · '+level,()=>{
  const {s,t,step,place,events}=rig(level);
  place(0,t.relay);place(1,t);
  step(25,true);assert.ok(s.heroes[0].progress>0);
  step(1,true,true);
  assert.equal(s.heroes[0].progress,0);assert.equal(s.relay.ready,false);
  assert.equal(s.defend>0,true);assert.equal(s.relay.done,false);
  assert.equal(events.filter(e=>e.kind==='task').length,1);
  assert.equal(events.filter(e=>e.kind==='relay').length,0);
});
test('Relais sind in Überleben inaktiv und ein angefangener Expressauftrag verfällt mit der Frist',()=>{
  for(const level of [1,5,9,10]){
    const g=L4.game({level,mode:'survival',seed:443});
    assert.equal(g.state.relay,null);
  }
  const {s,t,step,place}=rig(5);
  place(0,t);step(1,true);step(865);place(0,t.relay);step(20,true);
  assert.ok(s.heroes[0].progress>0);
  step(27,true);
  assert.equal(s.relay.ready,false);assert.equal(s.heroes[0].progress,0);
  step(255,true);assert.equal(s.stage,1);assert.equal(s.relay.done,false);
});
