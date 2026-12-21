const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');

test('the rehearsal offers every weapon without changing normal inventory, grants or waves',()=>{
  const m=new R.RangeMatch(),ids=new Set();
  assert.deepEqual(m.slots.map(a=>a.id),[33,23,38,43]);
  for(let group=0;group<12;group++){
    for(let i=0;i<4;i++){
      m.change(i);ids.add(m.item.id);
      for(let l=0;l<4;l++){
        assert.equal(m.item.level,l);m.use();
        assert.equal(m.item.ammo,m.item.cap);
      }
    }
    m.skip();
  }
  assert.equal(ids.size,48);assert.equal(m.group,0);
  m.damage(m.enemies[0],1e6);
  for(let i=0;i<120;i++)m.tick(1/60,{});
  assert.equal(m.enemies.length,4);assert.equal(m.round,4);
  const normal=new R.Match();
  assert.equal(normal.slots.length,2);assert.equal(normal.slots[1],null);
});

test('contacts keep position and zone across an immediate change, even on a penetrating shot',()=>{
  const m=new R.RangeMatch();m.random=()=>0;
  m.item.turn=9;m.cool=0;m.player.pitch=.016;
  m.enemies[3].upper=false;
  m.fire();m.change();
  const e=m.events.find(e=>e.type==='shot');
  assert.equal(e.contacts.length,2);
  assert.equal(m.events.filter(q=>q.type==='impact').length,1);
  assert.notEqual(m.drawId,e.drawId);
  const [first,second]=e.contacts;
  const distance=p=>Math.hypot(p.x-e.origin.x,p.z-e.origin.z);
  assert.ok(distance(first)<distance(second));assert.ok(first.crit);
  assert.notEqual(first.enemyId,second.enemyId);
  m.enemies[0].x=4;
  assert.equal(first.x,0);assert.ok(Math.abs(first.y-(1.56+Math.tan(.016)*distance(first)))<1e-8);
  assert.ok(Math.abs(first.z+2)<1e-6);
  assert.equal(m.hits,1);
});

test('trace stops at cover and reports a normal without inventing a mark at maximum range',()=>{
  const m=new R.Match(),eye={x:0,z:24.5,y:1.56};
  const near=m.trace(eye,0,0,1,1,false);
  assert.equal(near.end.surface,null);
  assert.equal(near.end.normal,undefined);
  const wall=m.trace(eye,0,0,40,1,false);
  assert.ok(wall.end.surface);
  assert.deepEqual(wall.end.normal.map(x=>x||0),[0,0,1]);
  assert.equal(wall.contacts.length,0);
});

test('drawing, firing and interruptions follow simulation time at 20, 30, 60 and 120 Hz',()=>{
  for(const fps of [20,30,60,120])for(const fast of [false,true]){
    for(const slot of [0,1,2,3]){
      const m=new R.RangeMatch();if(fast)m.perks.add(4);
      m.change((slot+1)%4);m.change(slot);
      const seconds=(fast?.1:.24)*(slot===3?1.55:1);
      assert.equal(m.drawDuration,seconds);
      for(let i=0;i<=Math.floor(seconds*fps+1e-7);i++)m.tick(1/fps,{fire:true});
      assert.ok(m.drawLeft<1e-6);assert.equal(m.shots,1);
      const a=m.item;
      for(const beat of [.06,.22,.64,.75,.91])for(const delta of [-.001,.001]){
        m.change(slot);m.fill();
        const progress=(beat+delta)**(1/R.gear[a.id].reloadPhase);
        const before=[a.ammo,a.reserve],events=m.events.length;
        m.tick(m.reloadDuration*progress,{});
        assert.equal(m.events.slice(events).filter(e=>e.type==='loadBeat').length,
          [.06,.22,.64,.75,.91].filter(x=>x<beat+delta).length);
        m.change();assert.equal(m.reload,0);assert.deepEqual([a.ammo,a.reserve],before);
      }
    }
  }
});

test('only sustained shots share a tracer sequence and a pellet fan confirms once',()=>{
  const m=new R.RangeMatch();
  m.random=()=>0;m.cool=0;
  for(let i=0;i<32;i++)m.tick(1/120,{fire:true});
  assert.deepEqual(m.events.filter(e=>e.type==='shot').map(e=>e.series),[1,2,3,4]);
  for(let i=0;i<40;i++)m.tick(1/120,{});
  m.fire();assert.equal(m.events.filter(e=>e.type==='shot').at(-1).series,1);
  m.skip();m.change(1);m.cool=0;m.events=[];m.fire();
  const e=m.events.find(e=>e.type==='shot');
  assert.equal(e.id,19);assert.equal(e.ends.length,12);
  assert.ok(e.contacts.length>0&&e.contacts.every(q=>Number.isInteger(q.enemyId)));
  assert.equal(m.events.filter(e=>e.type==='impact').length,1);
  assert.equal(new Set(e.contacts.map(q=>q.enemyId)).size,e.contacts.length);
});
