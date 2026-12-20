// node tests/ted-defense-waves.test.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../ted-defense.html'),'utf8');
const code=src.match(/<script>\/\* SEARCH ANCHOR: TED_DEFENSE_MODEL[\s\S]*?<\/script>/)[0];
const M=new Function('module',code.slice(8,-9)+';return module.exports;')({exports:{}});
const step=1/60;

// Keep the original roster per lane, first arrival for each type and warning tied to its real spawn.
function checkPlan(g,expected,row,at){
  const plan=g.currentWave(),preview=g.getWavePreview();
  assert.deepEqual(preview.map(lane=>lane.counts),expected);
  for(const lane of preview)for(const type of lane.types){
    const times=plan.spawns.filter(e=>e.row===lane.row&&e.type===type).map(e=>e.at);
    assert.deepEqual(lane.arrivals[type],times);
    assert.equal(lane.firstAt[type],times[0]);
  }
  assert.equal(plan.highlight.at,at);
  assert.equal(plan.highlight.row,row);
  assert(plan.spawns.some(e=>e.at===at&&e.row===row));
  const actual=[],warnings=[],shifts=[];
  const box=g.s.units.find(u=>u.type==='box');
  for(let tick=1;tick<=Math.ceil(plan.spawns.at(-1).at/step);tick++){
    const before=box?.col,nextShift=g.s.nextShift;
    g.events.length=0;
    g.step(step);
    if(box&&nextShift!==g.s.nextShift&&box.col!==before)shifts.push(tick*step);
    for(const e of g.events){
      if(e.type==='waveWarning')warnings.push([tick,e.row,e.at,e.duration]);
      // Hands released by carriers do not belong to the authored roster.
      if(e.type==='spawn'&&!(g.s.level===33&&e.kind==='hand'))
        actual.push([tick,e.row,e.kind]);
    }
  }
  assert.deepEqual(actual,plan.spawns.map(e=>[Math.max(1,Math.ceil(e.at/step-1e-9)),e.row,e.type]));
  if(plan.shiftAt){
    const swap=shifts.find(t=>Math.abs(t-plan.shiftAt)<=step+1e-9);
    assert(swap>actual[0][0]*step&&swap-actual[0][0]*step<=2+step+1e-9);
    assert(actual[3][0]*step-swap>=1.3);
  }
  assert.deepEqual(warnings,[[Math.ceil((at-2)/step),row,at,2]]);
  assert.deepEqual(g.getWavePreview(),preview);
}

// A long build phase must not advance the weather. A central cat or two specialists can answer both edges.
for(const setup of [[['yarn',1]], [['fish',0],['fish',2]]]){
  const g=M.create(22,{seed:418,deck:['yarn','fish']});
  for(const [type,row] of setup)assert(g.place(type,row,1).ok);
  if(setup.length===2)for(let i=0;i<31;i++)g.step(.25);
  assert.equal(g.s.combatTime,0);
  assert(g.startWave());
  const arrivals=[],targets=new Set();
  for(let i=1;i<=12*60;i++){
    g.events.length=0;
    g.step(step);
    for(const e of g.events){
      if(e.type==='spawn'&&M.ENEMIES[e.kind].flying)arrivals.push([e.row,g.s.weather]);
      if(e.type==='hit'&&e.source===setup[0][0])targets.add(e.row);
    }
  }
  assert.deepEqual(arrivals,[[0,'rain'],[0,'rain'],[2,'wind'],[2,'wind']]);
  assert.deepEqual([...targets],[0,2]);
}
{
  const g=M.create(22,{seed:418});
  assert(g.startWave());
  assert.deepEqual(g.currentWave().spawns.slice(0,3).map(e=>e.row),[0,0,2]);
  checkPlan(g,[{drone:2,bird:1,bot:1},{racer:1,armor:1,hand:1,bot:1},{bird:1,drone:2,racer:1}],1,9.288);
}

// Play through Leergut. Check immediate start, the tick before a shift, a partial skip and automatic start.
for(const when of ['now','lastTick','partial','auto']){
  const g=M.create(33,{seed:418,deck:['laser','box']}),s=g.s;
  for(const row of [0,1,2])assert(g.place('laser',row,0).ok);
  for(const row of [0,2])assert(g.place('laser',row,1).ok);
  assert(g.place('box',0,3).ok);
  assert(g.startWave());
  for(let i=0;i<60*60&&s.phase==='wave';i++)g.step(step);
  assert.equal(s.phase,'intermission');
  assert.equal(s.completedWaves,1);
  const wait=when==='auto'?480:when==='partial'?180:when==='lastTick'?Math.round((s.nextShift-s.combatTime)/step)-1:0;
  for(let i=0;i<wait;i++)g.step(step);
  let shiftAt=s.nextShift-s.combatTime;
  if(shiftAt<=step+1e-9)shiftAt+=8;
  const preview=g.getWavePreview();
  if(when!=='auto')assert(g.startWave());
  assert.equal(s.phase,'wave');
  assert.equal(g.currentWave().name,'Etikettenschwindel');
  assert.deepEqual(g.getWavePreview(),preview);
  for(const row of [0,2]){
    assert.equal(preview[row].firstAt.cart,Math.max(0,shiftAt-2));
    assert.equal(preview[row].firstAt.industrial,shiftAt+1.35);
  }
  checkPlan(g,[{industrial:2,cart:1,medic:1,armor:1,carrier:1,racer:1},
    {carrier:1,armor:2,industrial:1,medic:1,jammer:1,cart:1},
    {cart:1,industrial:1,carrier:1,jammer:1,armor:1,medic:1,racer:1}],0,18.81);
}
console.log('Gegenwind and Etikettenschwindel passed: weather, lane coverage, timed starts, rosters, previews and warnings.');
