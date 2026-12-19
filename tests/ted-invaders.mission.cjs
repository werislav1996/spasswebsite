const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const warehouseInput=require('./ted-invaders.pilot.js');
const source=['rules','mission'].map(f=>readFileSync(join(__dirname,'../ted-invaders',f+'.js'),'utf8')).join('\n');
const {missionState,advanceWave,fire,step,STEP}=runInNewContext(source+';({missionState,advanceWave,fire,step,STEP})');
const noop=()=>{};
function seeded(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function room(index,practice=false){
  const g=missionState(index,practice,seeded(7));
  g.state='playing';return g;
}
function until(g,condition,limit=2400,input=()=>({axis:0}),emit=noop){
  for(let i=0;i<limit;i++){
    if(condition())return;
    const {axis,press}=input(g);
    if(press)fire(g,emit);
    step(g,STEP,axis,emit);
    assert.ok(g.incoming.length<=3);
  }
  assert.ok(condition(),g.mission.name+' / '+g.state+' / '+g.mission.progress);
}
function playRoom(g,reverse=false){
  until(g,()=>g.state!=='playing',7200,game=>warehouseInput(game,reverse));
  assert.equal(g.state,g.practice||g.wave===3?'won':'between');
  assert.ok(g.mission.targets.every(t=>t.done));
  assert.ok(!g.shot&&!g.warning&&!g.incoming.length);
}
test('Einsatz mit Richtung und einzelnen Schüssen, auch in umgekehrter Zielreihenfolge',()=>{
  for(const reverse of [false,true]){
    let g=room(0);
    const result=[];
    for(let i=0;i<4;i++){
      const t=g.t;
      assert.equal(g.wave,i);
      assert.ok(!g.arcade&&!g.practice);
      playRoom(g,reverse);
      result.push([+(g.t-t).toFixed(2),g.score,g.lives]);
      if(i===3)break;
      const next=advanceWave(g);
      assert.equal(next.score,g.score);assert.equal(next.lives,Math.min(3,g.lives+1));
      assert.equal(next.rng,g.rng);assert.equal(next.x,160);
      assert.equal(next.shields.length,[4,3,4,2][i+1]);
      const fresh=room(i+1).shields[0].mask;
      for(const b of next.shields)assert.deepEqual(b.mask,fresh);
      g=next;g.state='playing';
    }
    assert.ok(g.score>=1415);
    assert.equal(advanceWave(g),g);
    console.log('Dosenlager',reverse?'rechts zuerst':'links zuerst',result);
  }
});
test('Alle Ziele bleiben ohne Bewacher erreichbar, Übung endet nach einem Raum',()=>{
  for(const i of [0,1,2]){
    const g=room(i,true);g.fleet=[];
    playRoom(g);assert.equal(advanceWave(g),g);assert.equal(g.salvo,0);
    assert.equal(g.score,[225,240,300][i]);
  }
});
test('Gelöster Riegel lässt Schüsse durch, verbleibende Wache wird angekündigt und abgebrochen',()=>{
  const g=room(0),[a]=g.mission.targets;
  until(g,()=>a.done,240,warehouseInput);
  assert.equal(g.score,75);assert.equal(a.hits,1);
  fire(g,noop);until(g,()=>!g.shot);
  assert.equal(g.score,75);assert.equal(a.hits,1);
  until(g,()=>g.warning);
  const foe=g.warning.foe;
  g.shot={x:foe.x,y:foe.y+6};
  step(g,STEP,0,noop);
  assert.ok(!g.fleet.includes(foe)&&g.warning?.foe!==foe);
  until(g,()=>g.warning);
  assert.ok(g.warning.foe!==foe&&g.fireIn>=.37);
  assert.equal(g.incoming.length,0);
});
test('Kiste mit einer offenen Klammer kehrt wieder, ohne die Punkte zu verdoppeln',()=>{
  const g=room(1),m=g.mission;
  until(g,()=>m.targets[0].done,360,warehouseInput);
  const clip=m.targets[0];assert.equal(g.score,40);
  until(g,()=>m.crate.passes===1);
  assert.equal(m.targets[0],clip);assert.ok(clip.done&&!m.targets[1].done);
  assert.equal(g.score,40);assert.equal(m.crate.index,0);
  playRoom(g);assert.equal(m.crate.index,2);assert.equal(g.score,240);
});
test('Dianas Schrägschuss behält seine Ansage in der Pause und fliegt in die gezeigte Richtung',()=>{
  const g=room(1);
  until(g,()=>g.warning);
  const {foe,vx}=g.warning;
  assert.equal(Math.abs(vx),26);assert.equal(foe.row,1);
  g.state='paused';const before=JSON.stringify(g);
  for(let i=0;i<240;i++)step(g,STEP,-1,noop);
  assert.equal(JSON.stringify(g),before);g.state='playing';
  until(g,()=>g.incoming.length,60);
  const b=g.incoming[0],x=b.x;
  for(let i=0;i<30;i++)step(g,STEP,0,noop);
  assert.ok(Math.abs(b.x-x-.25*vx)<1e-6);
});
test('Geschlossener Schalter und Schutzplatten halten. Jede abgeschaltete Reihe schweigt',()=>{
  const g=room(2),[left,right,fuse]=g.mission.targets;
  const aim=x=>{g.shot={x:x.x,y:x.y+2};step(g,STEP,0,noop);assert.equal(g.shot,null)};
  aim(right);aim(fuse);assert.equal(g.score,0);
  aim(left);assert.ok(left.done&&left.open&&!fuse.open);
  until(g,()=>g.warning);
  assert.equal(g.warning.foe.circuit,1);assert.ok(right.open);
  aim(right);assert.ok(fuse.open&&!g.warning);
  for(let i=0;i<900;i++)step(g,STEP,0,noop);
  assert.ok(left.open&&right.open&&!g.warning&&!g.incoming.length);
  aim(fuse);assert.equal(g.score,300);
  const x=g.x;fire(g,noop);step(g,STEP,1,noop);assert.equal(g.x,x);assert.equal(g.shot,null);
  assert.equal(g.state,'playing');until(g,()=>g.state==='between');
  g.lives=1;assert.equal(advanceWave(g).lives,2);
});
test('Erst zwei Treffer pro Bürste, dann einzelne Motorfenster. Ein verpasstes Fenster kommt zurück',()=>{
  const g=room(3),m=g.mission,[a,b,motor]=m.targets;
  fire(g,noop);until(g,()=>!g.shot);
  assert.equal(g.score,0);assert.ok(!motor.open);
  until(g,()=>a.done&&b.done,1200,warehouseInput);
  assert.equal(a.hits,2);assert.equal(b.hits,2);assert.equal(g.score,200);
  const waitFor=condition=>until(g,condition,1200,s=>({axis:warehouseInput(s).axis}));
  waitFor(()=>g.warning);assert.equal(g.warning.lanes.length,1);
  waitFor(()=>motor.open);
  waitFor(()=>g.warning?.lanes.length===2);
  const [first,second]=g.warning.lanes;
  assert.ok(Math.abs(first.x-second.x)>30);
  waitFor(()=>!motor.open);
  assert.equal(motor.hits,0);
  waitFor(()=>motor.open);
  until(g,()=>motor.hits===1,360,warehouseInput);
  assert.equal(motor.open,false);assert.equal(g.score,350);
  fire(g,noop);until(g,()=>!g.shot);
  assert.equal(motor.hits,1);
  playRoom(g);assert.equal(g.score,650);assert.equal(motor.hits,3);
});
test('Schutzzeit, letztes Leben, Übung und Neustart im Dosenlager',()=>{
  const g=room(3);
  for(let i=0;i<2400&&g.state==='playing';i++)step(g,STEP,0,noop);
  assert.equal(g.state,'lost');assert.equal(g.lives,0);assert.equal(g.warning,null);
  const practice=room(g.wave,true);
  practice.incoming=[{x:160,y:300},{x:160,y:299}];step(practice,STEP,0,noop);
  assert.equal(practice.lives,2);assert.equal(practice.invul,1.6);
  playRoom(practice);assert.equal(practice.score,650);
  const next=missionState();assert.equal(next.wave,0);assert.equal(next.score,0);
  assert.equal(next.lives,3);assert.ok(!next.practice);
});
