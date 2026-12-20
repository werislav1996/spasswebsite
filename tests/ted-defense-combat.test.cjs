// node tests/ted-defense-combat.test.cjs
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../ted-defense.html'),'utf8');
const code=anchor=>[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .find(m=>m[1].includes('SEARCH ANCHOR: TED_DEFENSE_'+anchor))[1];
const M=new Function('module',code('MODEL')+';return module.exports')({exports:{}});
const step=1/60;
function game(id,placements=[],helper='diana'){
  const g=M.create(id,{seed:418,deck:[...placements.map(p=>p[0]),'box'],helper});
  for(const p of placements)assert(g.place(...p).ok);
  assert(g.startWave());
  return g;
}
function ticks(g,n,after=()=>{}){
  for(let i=1;i<=n;i++){
    g.events.length=0;
    g.step(step);
    after(i,g.events);
  }
}
const twin=()=>game(2,[['twin',1,1]]);
const shot=e=>e.type==='shoot'&&e.kind==='twin';
const first=e=>shot(e)&&e.side===1;
const second=e=>shot(e)&&e.side===-1;
for(const remove of [false,true]){
  const g=twin(),shots=[],hits=[],unit=g.s.units[0];
  ticks(g,60,(j,events)=>{
    if(j===9){
      assert.equal(g.s.projectiles.length,1);
      assert.equal(unit.secondAt,g.s.time+.19);
      assert.equal(g.s.projectiles[0].bornAt,g.s.time);
    }
    if(j===10&&remove)assert(g.remove(1,1).ok);
    if(j===12){
      const frozen=JSON.stringify(g.s);
      for(let i=0;i<60;i++)g.step(0);
      assert.equal(JSON.stringify(g.s),frozen);
    }
    for(const e of events){
      if(shot(e)){
        shots.push([j,e.side]);
        assert.equal(unit.lastAttackAt,g.s.time);
        assert.equal(unit.attackSide,e.side);
      }
      if(e.type==='hit'&&e.source==='twin')hits.push([j,e.amount]);
    }
  });
  assert.deepEqual(shots,remove?[[9,1]]:[[9,1],[21,-1]]);
  assert.deepEqual(hits,remove?[[46,20]]:[[46,20],[57,20]]);
}
for(const cancelled of ['jam','sleep','destroyed','replaced','dispose','wave']){
  const g=twin(),unit=g.s.units[0];
  ticks(g,10);
  if(cancelled==='jam')unit.jammedUntil=g.s.time+.05;
  if(cancelled==='sleep')g.s.nightUntil=g.s.time+.05;
  if(cancelled==='destroyed'){
    const enemy=g.s.enemies[0];
    unit.hp=1;enemy.nextAttackAt=0;enemy.x=unit.x+.5;
  }
  if(cancelled==='replaced'){
    assert(g.remove(1,1).ok);
    assert(g.place('twin',1,1).ok);
    assert.notEqual(g.s.units[0].id,unit.id);
  }
  if(cancelled==='dispose')g.dispose();
  if(cancelled==='wave'){
    // Exhaust the authored schedule, then force a final simultaneous breach in all lanes.
    g.s.waveTime=13;
    ticks(g,1);
    for(const enemy of g.s.enemies)enemy.x=-.4;
    ticks(g,1);
    assert.equal(g.s.phase,'intermission');
    assert(g.startWave());
  }
  ticks(g,25,(_,events)=>assert(!events.some(e=>shot(e)&&e.id===unit.id)));
  assert.equal(unit.secondAt,null);
  if(cancelled==='destroyed')assert(!g.s.units.includes(unit));
}
{
  const g=twin();
  ticks(g,8);
  const target=g.s.enemies[0];
  target.hp=20;target.x=2;
  ticks(g,3);
  assert.equal(g.s.kills,1);
  ticks(g,10);
  assert(g.events.some(second)); // The second paw throws along the lane even if its first target died.
}
for(const mint of [false,true]){
  const g=game(21,[['twin',0,1],...(mint?[['mint',0,0]]:[])],'martin'),shots=[],hits=[];
  ticks(g,120,(i,events)=>{
    if(i===12)assert(g.useHelper(0).ok);
    if(events.some(shot))shots.push(i);
    for(const e of events)if(e.type==='hit'&&e.source==='twin')hits.push(e.amount);
  });
  assert.deepEqual(shots,mint?[6,18,68,80]:[9,21,102,114]);
  assert.deepEqual(hits.slice(0,2),[10,10]);
}
for(const slots of [0,1,2]){
  const g=twin();
  ticks(g,8);
  const projectile={type:'mouse',x:0,bornAt:0,row:0,hits:[]};
  g.s.projectiles=Array.from({length:80-slots},(_,i)=>({...projectile,id:'cap-'+i}));
  const shots=[];
  ticks(g,15,(i,events)=>{
    if(events.some(shot))shots.push(i+8);
    assert(g.s.projectiles.length<=80);
  });
  assert.deepEqual(shots,[9,21].slice(0,slots));
  assert.equal(g.s.units[0].secondAt,null);
}
for(const row of [0,1,2]){
  const g=game(5,[['yarn',row,1]]);
  let ball,hit,last=row;
  ticks(g,46,(j,events)=>{
    if(j===9){
      ball=g.s.projectiles[0];
      assert.equal(ball.startRow,row);
      assert.equal(ball.startX,1.6);
      assert.equal(ball.row,1);
      assert.equal(g.s.units[0].aimRow,1);
      assert(g.remove(row,1).ok);
    }
    if(ball){
      const pos=M.projectilePosition(ball);
      assert(Math.abs(pos.row-1)<=Math.abs(last-1));
      if(j===11){
        assert(Math.abs(pos.row-row)<.2);
        assert(Math.abs(pos.x-ball.startX)<.31);
        assert(Math.abs(pos.row-pos.lift-row+ball.startLift)<.35);
      }
      if(j>=19)assert.equal(pos.row,1);
      last=pos.row;
    }
    if(events.some(e=>e.type==='hit'&&e.source==='yarn'))hit=j;
  });
  assert.equal(hit,46);
  assert.equal(g.events.find(e=>e.source==='yarn').impact.row,1);
}
for(const scenario of ['near','touching','push','intercept']){
  const g=game(5,[['yarn',0,1]]);
  ticks(g,8);
  const target=g.s.enemies[0];
  target.x=scenario==='touching'?1.56:2.42;
  ticks(g,1);
  if(scenario!=='touching'){
    const p=g.s.projectiles[0];
    assert(p.contactDistance<.7);
    if(scenario==='push')assert(g.useHelper(1).ok);
    // A body in the departure lane must not block even while the ball is still over it.
    g.s.enemies.push({...target,id:'wrong',row:0,x:1.94});
    if(scenario==='intercept')g.s.enemies.push({...target,id:'receiver',x:2.07});
  }
  let last=0;
  for(let i=0;i<25&&!g.events.some(e=>e.source==='yarn');i++){
    const pos=M.projectilePosition(g.s.projectiles[0]);
    assert(pos.row>=last);last=pos.row;
    ticks(g,1);
  }
  const hit=g.events.find(e=>e.type==='hit'&&e.source==='yarn');
  assert.equal(hit.id,scenario==='intercept'?'receiver':target.id);
  assert.equal(hit.impact.row,1);
  assert.equal(hit.amount,22);
  assert(Math.abs(hit.impact.x-hit.x)<.23);
}
{
  const g=game(30,[['twin',0,2],['box',0,3]]),[cat,box]=g.s.units;
  ticks(g,486,(i,events)=>{
    if(i===474)assert.equal(events.find(first).x,2.6);
    if(i===486){
      assert.deepEqual([cat.col,box.col],[3,2]);
      const x=events.find(second).x;
      assert(x>2.6&&x<3.6);
      assert.equal(x,M.unitX(cat,g.s.time)+.1);
      assert.equal(g.s.projectiles.find(p=>p.bornAt===g.s.time).startX,x);
      assert.equal(g.s.projectiles.find(p=>p.bornAt<g.s.time).startX,2.6);
    }
  });
  ticks(g,30);
  assert.equal(M.unitX(cat,g.s.time),3.5);
}
for(const blocked of [false,true]){
  const g=game(25,[['twin',0,3],...(blocked?[['box',0,2]]:[])]),cat=g.s.units[0];
  ticks(g,315);
  assert.equal(cat.col,blocked?3:2);
  assert.equal(g.events.find(e=>e.type==='unitDamaged').x,3.5);
  assert.equal(g.canPlace('box',0,3).ok,!blocked);
  ticks(g,12);
  const x=M.unitX(cat,g.s.time);
  assert(blocked?x===3.5:x>2.5&&x<3.5);
}
{
  const g=game(32);
  ticks(g,1138);
  const {kills,score}=g.s;
  const victims=g.s.enemies.filter(e=>e.row===1);
  ticks(g,1);
  const star=g.events.find(e=>e.type==='guard'&&e.row===1);
  assert.equal(star.duration,1);
  assert.deepEqual(star.victims.map(v=>+v.x.toFixed(2)),[-.35,.85,5.15,5.69]);
  assert.deepEqual(star.victims,victims.map(({type,x})=>({type,x})));
  assert.deepEqual(g.events.filter(e=>e.type==='hit'&&e.source==='guard').map(e=>e.id),victims.map(e=>e.id));
  assert(!g.s.enemies.some(e=>e.row===1));
  assert.deepEqual(g.s.guards,[true,false,true]);
  assert.equal(g.s.kills,kills+4);
  assert.equal(g.s.score,score+victims.reduce((n,e)=>n+M.ENEMIES[e.type].points,0));
  const next={...victims[0],id:'later',x:2,hp:100};
  g.s.enemies.push(next);
  ticks(g,60,(_,events)=>assert(!events.some(e=>e.source==='guard'&&e.row===1)));
  assert.equal(next.hp,100);
  next.x=-.4;ticks(g,1);
  assert.equal(g.s.lives,2);
  assert.equal(g.s.leaks,1);
  for(const mode of ['puzzle1','puzzle2','puzzle3'])assert.deepEqual(M.create(0,{mode}).s.guards,[false,false,false]);
}
{
  const Audio=new Function('window',code('AUDIO')+';return window.TedDefenseAudio')({});
  const audio=new Audio(),notes=[];
  audio.ctx={currentTime:0};audio.tone=(pitch,length)=>notes.push([pitch,length]);audio.noise=()=>{};
  const g=twin();
  ticks(g,30,(_,events)=>{
    audio.ctx.currentTime=g.s.time;
    for(const e of events.filter(shot)){audio.event(e);audio.event(e);}
  });
  assert.equal(notes.length,2);
  assert(notes[1][0]>notes[0][0]&&notes[1][1]<notes[0][1]);
}
console.log('Volleys, cancellation, timing, contact, interception, moving origins, guards and audio throttling passed.');
