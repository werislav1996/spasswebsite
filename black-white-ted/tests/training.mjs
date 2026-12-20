import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';
import {lessons,formations} from '../combat/training.js';
import {drillPrompt} from '../ui/training.js';
import {fresh,milestone} from '../core/save.js';

const dt=1/60;
function practice(options={}){
  const events=[],data=fresh();
  const g=new Game({mode:'sandbox',enemy:12,weapon:12,foeMode:'alternate',...options},
    (name,d)=>events.push([name,d]));
  return {g,events,data};
}
function exercise(g){
  const {lesson}=g.training,p=g.player;
  const stages=new Set();
  for(let i=0;i<180&&!g.training.done;i++){
    const t=g.training;
    stages.add(t.step);
    let input={};
    if(lesson===1)input={grab:i===0||i===35,target:i===21};
    if(lesson===2&&t.step===2)input={dodge:true,x:Math.sin(p.yaw),z:Math.cos(p.yaw)};
    if(lesson===3)input=i===0?{jump:true,heavy:true}:{light:true};
    if(lesson===4)input={dodge:i===0,heavy:i===11};
    if(lesson===5)input={grab:i===0,heavy:i===20};
    g.step(dt,input);
  }
  assert.ok(g.training.done,g.training.reason||'Übung bleibt offen');
  const stepCount=[0,4,3,4,4,2][lesson];
  assert.deepEqual([...stages],Array.from({length:stepCount},(_,j)=>j));
}
// Die beiden ortsgebundenen Wurfübungen stehen in training-throws.mjs.
for(const lesson of [1,2,3,4,5]){
  test(lessons[lesson]+' · vier Figuren in acht Bezirken, jeweils mit und ohne Zielhilfe',()=>{
    for(let level=0;level<8;level++)for(let hero=0;hero<4;hero++)for(const autoAim of [false,true]){
      const {g,events}=practice({lesson,hero,level,autoAim,count:3,formation:3});
      assert.equal(g.player.weapon,-1);
      assert.equal(g.enemies.length,1);
      assert.equal(g.training.actor.type,0);
      exercise(g);
      assert.equal(events.filter(([event])=>event==='trained').length,1);
      switch(lesson){
        case 1:assert.equal(g.stats.throws,1);assert.equal(g.stats.trapHits,2);break;
        case 2:assert.equal(g.stats.counters,1);break;
        case 3:assert.ok(g.stats.juggles&&g.stats.plunges);break;
        case 4:assert.ok(g.player.move.hit.size>0);break;
        case 5:assert.equal(g.stats.finishers,1);break;
      }
    }
  });
}
for(const [lesson,input,reason] of [
  [1,i=>({grab:i===0||i===26}),/zuerst die Schleuder/],
  [2,i=>({dodge:i===3}),/Zu früh/],
  [3,i=>({jump:i===0}),/Schwer schon vor/],
  [4,i=>({dodge:i===0,heavy:i===2}),/Zu früh/],
  [5,i=>({grab:i===0||i===26}),/war ein Wurf/]
])test(lessons[lesson]+' · konkrete Ursache eines Fehlversuchs',()=>{
  const {g}=practice({lesson});
  for(let i=0;i<48&&!g.training.reason;i++)g.step(dt,input(i));
  assert.match(g.training.reason,reason);
  assert.equal(g.training.done,false);
  assert.equal(drillPrompt(g.training,'touch'),g.training.reason);
});
test('Finisher · Abstand wird vor dem Greifen erklärt',()=>{
  const {g}=practice({lesson:5});
  for(let i=0;i<22;i++)g.step(dt,{z:1});
  g.step(dt,{grab:true});
  assert.match(g.training.reason,/Zu weit weg/);
  assert.ok(!g.held);
});

for(const [hero,count,formation,title] of [[1,3,1,'Slalom'],[3,2,2,'Doppelkolben']]){
  test(title+' · vollständige Gruppe durch reale Treffer in allen acht Bezirken',()=>{
    for(let level=0;level<8;level++){
      const g=new Game({mode:'sandbox',hero,level,count,formation,weapon:-1,enemy:0});
      const p=g.player;
      for(let i=0;i<100&&p.routeReady!=='group';i++)g.step(dt,{light:true});
      assert.equal(p.routeReady,'group');
      g.step(dt,{heavy:true});
      let move;
      for(let i=0;i<86;i++){g.step(dt);if(p.state==='route')move=p.move;}
      assert.equal(move.title,title);
      assert.equal(move.hit.size,count);
    }
  });
}

test('Vollständige Aufstellungen auf begehbarem Boden in allen Bezirken',()=>{
  for(let level=0;level<8;level++)for(let count=1;count<=3;count++)for(let formation=0;formation<formations.length;formation++){
    const {g}=practice({level,count,formation,foeMode:'dummy'});
    assert.equal(g.enemies.length,count);
    assert.equal(g.training.slots.length,count);
    for(const e of g.enemies){
      assert.ok(g.floor.free(e,e.radius));
      assert.ok(g.floor.clear(g.player,e,.38));
      assert.equal(e.type,12);
    }
    for(let i=0;i<4;i++)g.step(dt);
    assert.ok(g.enemies.every(e=>e.attacks===0));
  }
});
test('Freies Training · eine besiegte Wache wird einmal ersetzt',()=>{
  const {g}=practice({count:3,formation:2,foeMode:'dummy',weapon:-1});
  const e=g.enemies[1];
  g.strike(e,'heavy',900,0,1,.42);
  for(let i=0;i<220;i++)g.step(dt);
  assert.equal(g.enemies.filter(a=>a.hp>0).length,3);
  assert.ok(g.enemies.some(a=>a!==e&&a.hp>0&&a.drillSlot===1));
});
test('Ein Tastendruck schaltet einmal um. Neu löscht Wertung und Übungszustand, der Spielstand bleibt gleich',()=>{
  const {g,data,events}=practice({count:3,formation:1,weapon:7,foeMode:'dummy'});
  for(let i=0;i<18;i++)g.step(dt,{formation:true});
  assert.equal(g.training.count,3);assert.equal(g.training.form,2);
  g.step(dt,{challenge1:true});
  assert.equal(g.training.lesson,5);
  exercise(g);
  assert.ok(g.score>0);
  const old=g.training.actor;
  for(let i=0;i<25;i++)g.step(dt,{boss:true});
  assert.equal(g.score,0);assert.equal(g.stats.finishers,0);
  assert.equal(g.stats.damage,0);assert.equal(g.combo,0);
  assert.equal(g.training.lesson,5);assert.equal(g.training.done,false);
  assert.ok(g.training.actor!==old&&!g.held&&!g.throwAim);
  g.step(dt,{challenge2:true});
  assert.equal(g.training.lesson,0);
  assert.equal(g.player.weapon,7);assert.equal(g.enemies.length,3);
  assert.equal(g.training.form,2);
  assert.equal(events.filter(([name])=>name==='trainingReset').length,4);
  for(const [name,d] of events)assert.equal(milestone(data,g,name,d),false);
  assert.equal(milestone(data,g,'result',{win:true}),false);
  assert.deepEqual(data,fresh());
});
test('Hinweise nennen die echte Taste für Tastatur, Touch und Controller',()=>{
  const prompts=scheme=>[1,2,3,4,5].map((lesson,i)=>drillPrompt({lesson,step:[1,2,1,2,1][i]},scheme));
  assert.deepEqual(prompts('keys').map(s=>s.match(/\b(Tab|Leertaste|J|K)\b/)[1]),['Tab','Leertaste','J','K','K']);
  assert.deepEqual(prompts('touch').map(s=>s.match(/\b(Ziel|D|A|B)\b/)[1]),['Ziel','D','A','B','B']);
  assert.deepEqual(prompts('pad').map(s=>s.match(/\b(LB|B|X|Y)\b/)[1]),['LB','B','X','Y','Y']);
});
