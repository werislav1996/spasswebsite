const test=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');
function advance(m,seconds,fps=60,input={}){
  for(let i=0;i<seconds*fps;i++){m.tick(1/fps,input);m.events.length=0}
}
test('range offers 192 choices, keeps per-slot ammunition and leaves solo play untouched',()=>{
  const m=new R.RangeMatch(()=>0);
  const seen=new Set();
  for(const g of R.gear){
    m.select(g.id);
    for(let level=0;level<4;level++){
      m.use(level);assert.equal(m.item.id,g.id);assert.equal(m.item.level,level);
      assert.equal(m.item.ammo,m.item.cap);assert.equal(m.item.reserve,m.item.stock);
      seen.add(m.measurement);
    }
  }
  assert.equal(seen.size,192);
  m.item.ammo--;m.fill();const a=m.item;
  m.skip();assert.equal(m.reload,0);m.select(a.id);assert.equal(m.item.ammo,a.cap-1);
  m.fill();advance(m,m.reloadDuration+.2);assert.equal(a.ammo,a.cap);assert.equal(a.reserve,a.stock);
  m.item.ammo=1;m.fire();assert.ok(m.reload>0&&m.reloadEmpty);
  advance(m,m.reloadDuration+.2);assert.equal(a.ammo,a.cap);assert.equal(a.reserve,a.stock);
  const solo=new R.Match();
  assert.equal(solo.item.id,18);assert.equal(solo.slots.length,2);assert.equal(solo.round,0);
  assert.equal(solo.measurement,undefined);assert.equal(solo.power,false);
});
test('stationary and moving targets follow accessible lanes and respawn without waves or pickups',()=>{
  const m=new R.RangeMatch(()=>0);
  for(const distance of [0,3,5,10,13]){
    m.setupTargets(distance,false);
    const first=m.enemies[0];
    if(distance)assert.ok(Math.abs(R.dist(first,m.player)-distance)<1e-8);
    advance(m,.6);assert.equal(first.x,0);
    m.setupTargets(distance,true);
    for(let i=0;i<240;i++){
      m.tick(1/60);
      for(const e of m.enemies)assert.ok(m.walk(e.x,e.z,.32,true),'target on an obstacle at '+[e.x,e.z]);
    }
    assert.notEqual(m.enemies[0].x,0);
    for(const e of m.enemies.slice())m.damage(e,1e6);
    advance(m,2);assert.equal(m.enemies.length,distance?1:4);
    assert.equal(m.pickups.length,0);assert.equal(m.round,4);assert.equal(m.player.hp,100);
  }
});
test('one confirmation per volley, exact contact spread, frozen comparison and reset',()=>{
  const m=new R.RangeMatch(()=>0);
  m.select(19);m.cool=0;m.fire();
  const s=m.measurement,shot=m.events.find(e=>e.type==='shot');
  assert.equal(shot.ends.length,12);assert.equal(s.shots,1);assert.equal(s.hits,1);
  assert.equal(s.points.length,shot.contacts.length);
  for(const p of s.points)assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
  m.pin();m.resetMeasurement();
  assert.equal(m.measurement.shots,0);assert.equal(m.reference.hits,1);
  assert.equal(m.reference.points.length,s.points.length);
  m.use(1);m.cool=0;m.fire();
  assert.equal(m.measurement.level,1);assert.equal(m.reference.level,0);
});
test('delayed flight after a switch stays with the original series and cannot pollute a reset',()=>{
  for(const reset of [false,true]){
    const m=new R.RangeMatch(()=>0);
    m.setupTargets(3,false);m.select(1);m.cool=0;m.fire();
    const fired=m.measurement;
    assert.equal(fired.hits,0);assert.equal(m.projectiles.length,1);
    if(reset)m.resetMeasurement();
    m.select(18);advance(m,1);assert.equal(fired.hits,1);assert.equal(m.measurement.hits,0);
    m.select(1);assert.equal(m.measurement.hits,reset?0:1);
  }
});
test('long automatic sessions bound measurement and projection histories',()=>{
  const m=new R.RangeMatch(()=>0);
  for(let i=0;i<1000;i++){
    if(i===600)m.player.yaw=Math.PI;
    m.item.ammo=m.item.cap;m.cool=m.reload=0;m.fire();m.tick(1/60);m.events.length=0;
  }
  assert.equal(m.measurement.shots,1000);assert.ok(m.pending.size<=256);
  assert.ok(m.measurement.peak>0&&m.measurement.trace.length>0);
  assert.ok(m.measurement.points.length<=80&&m.marks.length<=20&&m.measurement.trace.length<=180);
});
