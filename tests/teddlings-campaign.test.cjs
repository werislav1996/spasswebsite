// Run from anywhere with node --test tests/teddlings-campaign.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const actions=require('./teddlings-solutions.cjs');
require('../teddlings/levels.js');
const source=fs.readFileSync(path.join(__dirname,'../teddlings.html'),'utf8');
// Execute the very same engine as the page, without assets, audio or a DOM.
new Function(source.slice(source.indexOf('/* @TD:ENGINE'),source.indexOf('/* @TD:RENDER')))();
const {Engine,LEVELS,LESSONS}=globalThis.TD;
const tutorial=[[[.5,1,'bridge']],[[.25,1,'stop'],[9,1,'stop']],[[1,1,'scratch']]];

function order(e,[time,id,skill]) {
  const msg=e.levelId+' at '+time+'s, '+id+' '+(skill||'');
  const before={...e.inventory};
  const count=e.blockers;
  if(skill){
    const plan=e.preview(id,skill);
    assert.ok(plan.valid,msg+' '+plan.reason);
    assert.ok(e.assign(id,skill).ok,msg);
    if(skill==='stop')assert.equal(e.blockers,count+(plan.release?-1:1),msg);
    else before[skill]--;
  } else assert.ok(e.interact(id).ok,msg);
  assert.deepEqual(e.inventory,before,msg);
}
function roundTrip(e) {
  const shot=e.snapshot(), mirror=new Engine(e.level);
  assert.ok(mirror.restore(shot),e.levelId+' rejected its snapshot at '+e.time);
  assert.deepEqual(mirror.snapshot(),shot);
  mirror.takeEvents();
  return mirror;
}

test('30 distinct puzzles, six worlds, three independent lessons',()=>{
  assert.equal(LEVELS.length,30);
  assert.equal(LESSONS.length,3);
  assert.equal(new Set(TD.STAGES.map(l=>l.id)).size,33);
  for(let world=1;world<=6;world++)assert.equal(LEVELS.filter(l=>l.world===world).length,5);
  assert.equal(new Set(LEVELS.map(l=>JSON.stringify(l.platforms))).size,30);
  for(const l of LEVELS){
    assert.ok(l.target<=l.total-2 && l.target>0);
    assert.deepEqual([l.target-1,l.target,l.total-1,l.total].map(n=>TD.rating(l,n)),[0,1,2,3]);
    assert.ok(l.hint && l.description && l.queue.at(-1).at<l.duration);
  }
});

for(const [index,l] of TD.STAGES.entries())test((index<3?'Tutorial '+(index+1):index-2)+' · '+l.name,()=>{
  const script=index<3?tutorial[index]:actions[index-2];
  assert.ok(script.length);
  const e=new Engine(l).start(),start=e.snapshot();
  let repeat=roundTrip(e),cursor=0,rides=0;
  for(let frame=0;e.phase==='running';frame++) {
    assert.ok(frame<=l.duration*60);
    const action=script[cursor];
    if(frame%240===0 || action && action[0]*60===frame){
      assert.deepEqual(repeat.snapshot(),e.snapshot());
      repeat=roundTrip(e);
    }
    while(script[cursor]?.[0]*60===frame) {
      order(e,script[cursor]);
      order(repeat,script[cursor++]);
      repeat=roundTrip(e);
    }
    e.step(1/60);
    repeat.step(1/60);
    e.takeEvents();repeat.takeEvents();
    for(const cat of e.cats) {
      if(cat.state==='ride'){
        const d=e.devices[cat.job.index];
        assert.ok(Math.abs(cat.y-d.py)<1e-6 && cat.x>=d.px-.01 && cat.x<=d.px+d.w+.01);
        rides++;
      }
      if(cat.state==='walk')for(const r of e._solids()){
        if(r.kind==='bridge')continue; // overlapping stair treads
        assert.ok(!(cat.x>r.x+.01 && cat.x<r.x+r.w-.01 && cat.y>r.y+6 && cat.y-34<r.y+r.h-.01),
          l.id+' cat '+cat.id+' inside '+r.kind+' at '+e.time);
      }
    }
  }
  assert.equal(cursor,script.length);
  assert.ok(e.time<l.duration);
  assert.equal(e.phase,'won');
  assert.ok(e.saved>=l.target);
  assert.equal(e.saved,l.total);
  assert.equal(e.lost,0);
  assert.equal(e.stars,3);
  if(l.bonus)assert.equal(e.bonusCollected,1);
  if(l.obstacles.some(d=>d.kind==='ferry'))assert.ok(rides>0);
  assert.deepEqual(e.snapshot(),repeat.snapshot());
  roundTrip(e);
  e.start();
  assert.deepEqual(e.snapshot(),start);
});

// Each input cancels the forecast. When it signals danger, resume at 1x
// until the next order. A changed command starts a fresh forecast.
function guardedRun(l,script) {
  const e=new Engine(l).start();
  const events=[];
  let cursor=0,fastTicks=0,advance=new TD.SafeAdvance(e);
  for(let frame=0;e.phase==='running';frame++){
    while(script[cursor]?.[0]*60===frame){
      order(e,script[cursor++]);
      advance=new TD.SafeAdvance(e);
    }
    if(advance?.danger()){
      assert.equal(e.lost,0,l.id+' paused too late');
      advance=null;
    }
    if(advance)fastTicks++;
    e.step(1/60);
    for(const event of e.takeEvents()){
      events.push(event);
      if(event.type==='fridgeWarn')advance=null;
    }
  }
  assert.equal(cursor,script.length);
  assert.ok(fastTicks>0,l.id);
  assert.deepEqual([e.saved,e.lost,e.stars,e.bonusCollected],[l.total,0,3,1],l.id);
  return {e,events};
}

test('Safe advance matches all 30 reference rescues, down to the final tick',()=>{
  for(const [i,l] of LEVELS.entries()){
    const script=actions[i+1];
    const normal=new Engine(l).start();
    for(const action of script){normal.step(action[0]-normal.time);order(normal,action);}
    normal.step(l.duration);
    const {e}=guardedRun(l,script);
    assert.deepEqual(e.snapshot(),normal.snapshot(),l.id);
  }
});

test('Forecast sees first falling Ted, active press and timeout without touching live state or events',()=>{
  for(const [i,time,reason] of [[1,5.3,'plants'],[22,16,'press'],[1,62.1,'time']]){
    const e=new Engine(LEVELS[i-1]).start();
    if(reason==='time'){
      e.step(6.5);order(e,actions[1][0]);
      e.step(10);order(e,[16.5,5,'stop']);
    }
    e.step(time-e.time);
    const before=e.snapshot(),events=structuredClone(e.events);
    const guard=new TD.SafeAdvance(e);
    const warning=guard.danger();
    assert.equal(warning?.reason,reason);
    assert.equal(guard.danger(),warning);
    assert.ok(warning.time>e.time && warning.time<=e.time+3);
    assert.deepEqual(e.snapshot(),before);
    assert.deepEqual(e.takeEvents(),events);
    e.step(3);
    assert.deepEqual(e.takeEvents().find(evt=>evt.type==='lose'),warning);
  }
});

test('22 spring deck and 24 maintenance shaft rescue all via different routes',()=>{
  const jumps=[12.15,20.25,20.75,28.25,28.5,28.75,36.25].map((t,i)=>[t,i+1,'jump']);
  const spring=guardedRun(LEVELS[21],jumps);
  assert.equal(spring.e.bridges.length,0);
  assert.equal(new Set(spring.events.filter(v=>v.type==='spring').map(v=>v.catId)).size,7);
  const shaft=guardedRun(LEVELS[23],[[2.5,1,'dig']]);
  assert.equal(shaft.e.inventory.lure,2);
  assert.ok(shaft.events.some(v=>v.type==='dug'));
  assert.equal(shaft.events.filter(v=>v.type==='land' && v.y===210).length,4);
  assert.ok(shaft.e.devices.some(d=>d.kind==='gate' && d.open));
});

test('Wrong level, hostile data and invalid commands cannot mutate the game',()=>{
  const e=new Engine(LEVELS[0]).start(),s=e.snapshot();
  assert.ok(!e.assign(1,'climb').ok);
  assert.ok(!e.assign(123,'bridge').ok);
  assert.ok(!e.restore(new Engine(LEVELS[1]).snapshot()));
  const bad=e.snapshot();
  bad.state.cats[0].x=NaN;
  assert.ok(!e.restore(bad));
  Object.defineProperty(bad.state,'time',{get(){throw Error('accessor');}});
  assert.ok(!e.restore(bad));
  assert.deepEqual(e.snapshot(),s);
});

test('Idle rounds end at the deadline or earlier without a free win',()=>{
  for (const l of LEVELS) {
    const e=new Engine(l).start();
    e.step(l.duration);
    assert.equal(e.phase,'lost',l.name);
    assert.equal(e.saved+e.lost,l.total);
  }
});

test('Legacy integer, original best, damaged data and a v2 round trip',()=>{
  require('../teddlings/campaign.js');
  const {load,unlocked,complete}=TD.Campaign;
  for(const n of [0,1,2,3]){
    const profile=load(n,null);
    assert.equal(profile.last,TD.STAGES[n].id);
    assert.equal(profile.learned,n);
    assert.ok(unlocked(profile,LEVELS[9]));
    assert.ok(!unlocked(profile,LEVELS[1]));
    assert.deepEqual(load(JSON.parse(JSON.stringify(profile)),null),profile);
  }
  const fresh=load(null,null);
  assert.ok(!unlocked(fresh,LEVELS[9]));
  const e=new Engine(LEVELS[9]).start();
  for(const a of actions[10]){e.step(a[0]-e.time);order(e,a);}
  e.step(e.duration);
  const original={saved:e.saved,time:e.time,bonus:e.bonusCollected};
  const save=load(3,original);
  assert.deepEqual(save.best.wohnung,original);
  assert.deepEqual(load({version:2,last:'festmahl',best:{wohnung:{saved:99,time:-1}}},null),fresh);
  // A later natural loss must not replace the record.
  e.start();e.step(e.duration);
  assert.deepEqual(complete(save,e.level,e),original);
});

test('Flight and tunnel previews follow the same trajectory as the actual Ted',()=>{
  for(const [n,skill,at] of [[6,'jump',6.5],[11,'dig',6.5],[17,'glide',2]]){
    const e=new Engine(LEVELS[n-1]).start();e.step(at);
    const before=e.snapshot(),p=e.preview(1,skill);
    assert.deepEqual(e.snapshot(),before);
    assert.ok(p.valid&&!p.unsafe);
    assert.ok(e.assign(1,skill).ok);
    for(let i=0;i<2400;i++){
      e.step(TD.RULES.tick);
      if(e.takeEvents().some(evt=>evt.type==='land'&&evt.catId===1))break;
    }
    assert.equal(e.cats[0].state,'walk');
    assert.ok(Math.abs(p.path.at(-1).x-e.cats[0].x)<.01);
    assert.ok(Math.abs(p.path.at(-1).y-e.cats[0].y)<.01);
  }
});

test('Two alternative routes in the final world rescue everyone',()=>{
  const alternate={
    26:[[6.25,2,'jump'],[10,4,'bridge'],[15.5,1,'dig']],
    29:[[4,1,'climb'],[8,3,'climb'],[9.65,2,'jump'],[12,4,'dig'],[12,5,'climb'],[16,4,'scratch']]
  };
  for(const [n,orders] of Object.entries(alternate)){
    const e=new Engine(LEVELS[n-1]).start();
    for(const a of orders){e.step(a[0]-e.time);order(e,a);}
    e.step(e.duration);
    assert.equal(e.saved,e.total);
  }
});

test('Hob, tide, ferry and clock continue identically with different rendering rates',()=>{
  for(const i of [6,14,22,25,30]){
    const a=new Engine(LEVELS[i-1]).start();
    a.step(1.004);
    const b=roundTrip(a);
    for(let j=0;j<300;j++)a.step(1/30);
    for(let j=0;j<1200;j++)b.step(1/120);
    const x=a.snapshot(), y=b.snapshot();
    assert.ok(Math.abs(x.state._pending-y.state._pending)<1e-10);
    assert.equal(a._ticks,b._ticks);
    // The sub-tick accumulator may differ in the last binary digit.
    delete x.state._pending;delete y.state._pending;
    assert.deepEqual(x,y);
  }
});

test('A jump onto the returning sponge stays on deck through a rewind and both landings',()=>{
  const e=new Engine(LEVELS[13]).start();
  e.step(6.25);
  order(e,[6.25,1,'jump']);
  e.step(1);
  assert.equal(e.cats[0].state,'ride');
  const mirror=roundTrip(e);
  for(let i=0;i<7*60;i++){
    e.step(1/60);mirror.step(1/60);
    const cat=e.cats[0];
    if(cat.state==='ride'){
      const f=e.devices[cat.job.index];
      assert.ok(cat.x>=f.px-.01 && cat.x<=f.px+f.w+.01);
      assert.equal(cat.y,f.py);
    }
  }
  assert.deepEqual(e.snapshot(),mirror.snapshot());
  assert.equal(e.cats[0].state,'walk');
  assert.ok(e.cats[0].x>=730);
});

test('Sandkasten · freie Ortswahl, Schräge und zeitgesteuerter Durchbruch',()=>{
  for(const tool of ['dig','burst','tunnel'])for(const when of [7,15]){
    let e=new Engine(TD.workshop).start();
    e.step(when);
    assert.ok(e.preview(1,tool).valid);
    assert.ok(e.assign(1,tool).ok);
    e.step(1);
    e=roundTrip(e);
    if(tool==='burst'){
      e.step(1.9);
      assert.equal(e.terrain.filter(r=>r.removed).length,0);
    }
    e.step(2);
    const removed=e.terrain.filter(r=>r.removed);
    assert.equal(removed.length,tool==='burst'?15:6);
    assert.equal(removed.at(-1).x-removed[0].x,tool==='tunnel'?120:tool==='dig'?40:160);
    e.step(70);
    assert.equal(e.saved,5);
    assert.equal(e.phase,'won');
  }
});
