const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');

const point=({x,y,z})=>[x,y,z];
function stage(id=18){
  const m=new R.Match(()=>0);
  m.power=true;m.open.add(4);m.time=3;m.countdown=m.safe=120;
  if(id!==18)m.give(id);
  m.cool=0;
  // Model the right-hand camera projection without a WebGL dependency.
  m.projectMuzzle=(_,o)=>({x:o.x+.19,y:o.y-.12,z:o.z-.73});
  const guest=(distance,side=0)=>{
    assert.ok(m.spawn());
    return Object.assign(m.enemies.at(-1),{x:m.player.x+side,z:m.player.z-distance,
      inside:true,type:0,hp:1000,speed:0,stage:'walk'});
  };
  const events=type=>m.events.filter(q=>q.type===type);
  return {m,guest,events};
}

test('Contact is immediate on the sight ray from 0.5 to 20 m, including while moving',()=>{
  for(const distance of [.5,1,3,5,10,20])for(const moving of [false,true]){
    const {m,guest,events}=stage();
    if(moving)m.tick(.025,{side:1});
    const e=guest(distance);
    m.fire();
    const [shot]=events('shot');
    assert.notDeepEqual(point(shot.origin),point(shot.muzzle));
    assert.deepEqual(point(shot.ends[0]),[m.player.x,1.56,e.z]);
    assert.deepEqual(point(shot.contacts[0]),point(shot.ends[0]));
    assert.deepEqual([m.hits,events('impact').length,events('impact')[0].serial],[1,1,shot.serial]);
    const contact=point(shot.contacts[0]);
    m.player.yaw=Math.PI;m.player.x+=1;e.x+=1;
    assert.deepEqual(point(shot.contacts[0]),contact);
  }
});

test('A near door jamb can obstruct the bore even when the sights clear it',()=>{
  for(const id of [18,19,10,44]){
    const {m,guest,events}=stage(id);
    Object.assign(m.player,{x:2.86,z:12.52});
    const e=guest(3);
    assert.equal(m.trace({...m.player,y:1.56},0,0,6,1,false).contacts[0].e,e);
    m.fire();
    const [shot]=events('shot');
    assert.ok(shot.blocked);
    assert.ok(shot.ends.every(end=>end.z>=12&&end.surface));
    assert.deepEqual([e.hp,m.hits,events('impact').length],[1000,0,0]);
  }
});

test('An open window preserves the exposed contact, a gallery rail stops the lower trajectory',()=>{
  const {m,events}=stage(),w=R.windows[1];
  m.boards[w.id]=0;
  m.enemies=R.windows.filter(a=>a!==w).map(entry=>({entry,inside:false}));
  assert.ok(m.spawn());
  const e=m.enemies.at(-1);m.enemies=[e];m.stepEnemy(e,.68);
  Object.assign(m.player,{x:w.x-3*w.dx,z:w.z-3*w.dz,yaw:Math.atan2(w.dx,-w.dz)});
  m.projectMuzzle=(_,o)=>({x:o.x+.6*w.dx,y:o.y-.13,z:o.z+.6*w.dz});
  m.fire();
  const [shot]=events('shot');
  assert.equal(shot.contacts[0].enemyId,e.id);
  assert.deepEqual(point(shot.ends[0]),point(shot.contacts[0]));
  const floor=R.floor.gallery.rise,eye={x:0,y:floor+1.56,z:5.45};
  m.enemies=[];
  const high=m.trace(eye,0,0,3,1,false,{x:.18,y:floor+1.39,z:4.9});
  const low=m.trace(eye,0,0,3,1,false,{x:.18,y:floor+.55,z:4.9});
  assert.equal(high.end.surface,null);
  assert.ok(low.blocked&&low.end.surface&&low.end.z>4.44);
  const stair=m.trace({x:6.5,z:-3,y:1.56},Math.PI,0,7,1,false,{x:6.4,z:-2.5,y:1.44});
  assert.ok(stair.end.z<1&&stair.end.y>=R.height(stair.end.z,stair.end.x,true));
});

test('Scatter and penetration preserve each real contact and score just once',()=>{
  for(const g of R.gear.filter(g=>g.pellets>1||g.id===44)){
    const {m,guest,events}=stage(g.id);
    guest(4);guest(6);
    const trace=m.trace.bind(m);let calls=0;
    m.trace=(...args)=>{calls++;return trace(...args)};
    m.fire();
    const [shot]=events('shot');
    assert.equal(calls,g.pellets);
    assert.equal(shot.ends.length,g.pellets);
    assert.equal(new Set(shot.contacts.map(c=>c.enemyId)).size,shot.contacts.length);
    if(g.id===44)assert.equal(shot.contacts.length,2);
    else for(const hit of shot.contacts)assert.ok(shot.ends.some(end=>point(end).every((n,i)=>n===point(hit)[i])));
    assert.equal(events('impact').length,1);assert.equal(m.hits,1);
  }
});

test('Popcorn uses one ballistic position from muzzle to impact at 20, 30, 60 and 120 Hz',()=>{
  let previous;
  for(const hz of [20,30,60,120]){
    const {m,guest,events}=stage(1);
    guest(6);guest(6,.7);m.fire();
    const [shot]=events('shot'),[q]=m.projectiles;
    assert.deepEqual(point(q),point(shot.muzzle));
    assert.equal(events('impact').length,0);
    assert.ok(Math.abs(q.start.z+q.range*q.dz-(shot.origin.z-R.gear[1].range))<1e-6);
    m.change(0);m.player.yaw=2.4;
    for(let i=1;i<=hz&&!q.done;i++){
      m.time+=1/hz;m.tickCorn(1/hz);
      if(!q.done)assert.ok(Math.abs(q.d-10*i/hz)<1e-7);
      assert.ok(Math.abs(q.y-(q.start.y+q.slope*q.d-.007*q.d*q.d))<1e-8);
      assert.ok(Math.abs(R.dist(q.start,q)-q.d)<1e-8);
    }
    const [pulse]=events('pulse');
    assert.ok(q.done&&m.projectiles.length===0);
    assert.deepEqual(point(pulse),point(q));
    assert.deepEqual([pulse.serial,pulse.radius,m.hits,events('impact').length],[shot.serial,3,1,1]);
    if(previous)assert.ok(R.dist(pulse,previous)<.0003);
    previous=pulse;
  }
});

test('A burger enables its lure at landing and bursts once at the original deadline',()=>{
  for(const level of [0,1,2,3]){
    const {m,guest,events}=stage(16);
    guest(6);guest(6,.6);m.item.level=level;m.fire();
    const [shot]=events('shot'),[b]=m.burgers;
    assert.deepEqual(point(b),point(shot.muzzle));
    assert.equal(b.ttl,3.35+.24*level);
    m.tickMagic(.16);
    assert.ok(!b.landed&&b.y>(b.start.y+b.landing.y)/2);
    assert.ok(Math.abs(2*b.z-b.start.z-b.landing.z)<1e-8);
    m.tickMagic(.159);assert.ok(!b.landed);
    m.tickMagic(.001);assert.ok(b.landed);
    assert.deepEqual(point(b),[0,.215,18.5]);
    m.tickMagic(b.ttl-.321);assert.equal(events('pulse').length,0);
    m.tickMagic(.001);m.tickMagic(.1);
    const [pulse]=events('pulse');
    assert.deepEqual(point(pulse),point(b.landing));
    assert.deepEqual([pulse.radius,pulse.serial,events('pulse').length,m.hits,events('impact').length],[4.4,shot.serial,1,1,1]);
  }
});

test('Thrown props remain on the firing side of a locked gate and respect the upper storey',()=>{
  for(const id of [1,16]){
    const {m,guest,events}=stage(id);
    m.power=false;m.player.z=12.46;
    const e=guest(3);m.fire();
    for(let i=0;i<82;i++){
      m.tickCorn(.05);m.tickMagic(.05);
      for(const q of [...m.projectiles,...m.burgers])assert.ok(q.z>12);
    }
    assert.ok(events('pulse')[0].z>12);
    assert.equal(e.hp,1000);
  }
  const {m}=stage(16);
  Object.assign(m.player,{x:0,z:6.5,upper:true});
  m.fire();m.tickMagic(.32);
  const [b]=m.burgers;
  assert.ok(b.landed&&b.upper);
  assert.equal(b.y,R.floor.gallery.rise+.215);
});

test('All 18 cinema props preserve a single initiating serial and never duplicate an impact',()=>{
  for(let id=0;id<18;id++){
    const {m,guest,events}=stage(id);
    guest(3);guest(3.8,.25);m.fire();
    assert.equal(events('shot').length,1);
    for(let i=0;i<100;i++){m.time+=.05;m.tickCorn(.05);m.tickMagic(.05)}
    assert.equal(m.hits,1,'weapon '+id);
    assert.deepEqual(events('impact').map(q=>q.serial),[events('shot')[0].serial]);
  }
});

test('Point-blank popcorn cannot skip a guest between the eye and muzzle, even on the gallery',()=>{
  for(const upper of [false,true])for(const distance of [.5,.55,1]){
    const {m,guest,events}=stage(1);
    if(upper)Object.assign(m.player,{x:0,z:6.5,upper:true});
    const e=guest(distance);e.upper=upper;
    // Bore offset from the landscape WebGL view.
    m.projectMuzzle=(_,o)=>({x:o.x+.05633,y:o.y-.10607,z:o.z-.98001});
    m.fire();
    const [q]=m.projectiles;
    assert.ok(q.blocked&&q.upper===upper&&q.z>e.z);
    assert.equal(e.hp,1000);
    m.change(0);m.player.yaw=Math.PI;
    m.tickCorn(.016);m.tickCorn(.016);
    assert.deepEqual(point(events('pulse')[0]),point(q));
    assert.deepEqual([events('pulse').length,events('impact').length,m.hits],[1,1,1]);
    assert.ok(e.hp<1000);
  }
});

test('An oblique bore clips the actual window jamb even when the eye ray is clear',()=>{
  const {m,events}=stage(),w=R.windows[1];
  m.boards[w.id]=0;
  m.enemies=R.windows.filter(a=>a!==w).map(entry=>({entry,inside:false}));
  assert.ok(m.spawn());
  const e=m.enemies.at(-1);m.enemies=[e];m.stepEnemy(e,.68);
  const p=m.player;
  Object.assign(p,{x:7.4828949633,z:26.8922974925,yaw:.9664636347});
  const eye={x:p.x,z:p.z,y:1.56},dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
  const bore=(forward,side)=>({x:p.x+dx*forward-dz*side,y:1.44,z:p.z+dz*forward+dx*side});
  assert.equal(m.trace(eye,p.yaw,0,6,1,false).contacts[0]?.e,e);
  assert.equal(m.trace(eye,p.yaw,0,6,1,false,bore(.67,0)).contacts[0]?.e,e);
  m.projectMuzzle=()=>bore(.67,.09);m.fire();
  const [shot]=events('shot'),[end]=shot.ends;
  assert.ok(shot.blocked&&end.surface==='wood');
  assert.ok(Math.abs((end.x-w.x)*w.dz-(end.z-w.z)*w.dx)>w.half);
  assert.ok(Math.abs((end.x-w.x)*w.dx+(end.z-w.z)*w.dz)<1e-8);
  assert.deepEqual([shot.contacts.length,events('impact').length,m.hits],[0,0,0]);
});

test('The bell and transformation share the contact or spell location with range instruments',()=>{
  for(const id of [13,14,15]){
    const m=new R.RangeMatch(()=>0);
    m.select(id);m.cool=0;m.player.pitch=-.72;m.fire();
    const shot=m.events.find(q=>q.type==='shot');
    if(id===15){
      assert.equal(m.marks.length,0,'radial attack has no forward impact');
      continue;
    }
    assert.deepEqual(point(shot.ends[0]),point(shot.castAt));
    assert.equal(shot.ends[0].surface,null);
    assert.deepEqual(point(m.marks[0]),point(shot.castAt));
    assert.ok(Math.abs(shot.castAt.z-.1)<1e-8);
    const {m:direct,guest,events}=stage(id);
    guest(4.5,.18);direct.player.pitch=.055;direct.fire();
    const [hit]=events('shot');
    assert.deepEqual(point(hit.contacts[0]),point(hit.ends[0]));
    assert.ok(hit.ends[0].y>1.8);
    assert.notEqual(hit.ends[0].x,hit.castAt.x);
  }
});

test('The M21 and shadow echoes follow the original contact without scoring a second shot',()=>{
  for(const id of [9,47]){
    const {m,guest,events}=stage(id),e=guest(4,.09);
    m.player.pitch=.06;m.fire();
    const [shot]=events('shot'),[hit]=shot.contacts;
    const hp=e.hp;
    e.x+=.41;m.player.x-=1.4;m.change(0);m.tickMagic(.31);
    const [arc]=events('arc');
    assert.ok(Math.abs(arc.echo.x-hit.x-.41)<1e-8);
    assert.equal(arc.echo.y,hit.y);assert.equal(arc.echo.z,hit.z);
    const frozen=point(arc.echo);
    e.x+=1;assert.deepEqual(point(arc.echo),frozen);
    assert.ok(e.hp<hp);
    assert.deepEqual([m.shots,m.hits,events('impact').length],[1,1,1]);
  }
});
