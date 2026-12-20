const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');

function face(m,w,d){
  Object.assign(m.player,{x:w.x-w.dx*d,z:w.z-w.dz*d,yaw:Math.atan2(w.dx,-w.dz),pitch:0});
}
// Reserve the other entrances through the normal occupancy check.
function admit(m,w){
  m.boards[w.id]=0;
  m.enemies=R.windows.filter(q=>q!==w).map(entry=>({entry,inside:false}));
  assert.ok(m.spawn(),'window '+w.id);
  const e=m.enemies.pop();m.enemies=[e];
  assert.equal(e.entry,w);
  return e;
}
function fireLine(m,height=1.56,assist=false){
  const p=m.player;
  return m.trace({x:p.x,z:p.z,y:R.altitude(p)+height},p.yaw,0,25,1,assist).contacts[0];
}
test('Open Kasse entrances first reveal an exposed head, then a torso before entry',()=>{
  for(const w of R.windows.slice(0,4)){
    const m=new R.Match(()=>.5),e=admit(m,w);
    face(m,w,2.1);
    assert.ok(!R.entryPose(e).visible);
    for(const assist of [false,true])for(let n=0;n<=22;n++)assert.equal(fireLine(m,n/10,assist),undefined);
    const outside=R.entryPose(e);
    m.stepEnemy(e,.4);
    const q=R.entryPose(e);
    assert.ok(q.visible&&R.dist(q,w)<R.dist(outside,w));
    assert.ok((q.x-w.x)*w.dx+(q.z-w.z)*w.dz>0);
    assert.equal(fireLine(m),undefined);
    assert.equal(fireLine(m,q.y+1.79).crit,true);
    assert.equal(fireLine(m,.09),undefined,'sill');
    m.stepEnemy(e,.31);
    assert.equal(fireLine(m).e,e);
    assert.equal(fireLine(m,1.28).crit,false);
    assert.equal(e.inside,false);
    assert.equal(m.events.filter(q=>q.frame).length,1);
    m.effects.freeze=1;const paused=R.entryPose(e);m.stepEnemy(e,.5);
    assert.deepEqual(R.entryPose(e),paused);
    m.effects.freeze=0;m.stepEnemy(e,.35);assert.equal(e.stage,'vault');
  }
});

test('Exposed forearms can be shot without adding a full-width hit box or firing through a jamb',()=>{
  const m=new R.Match(()=>.5),w=R.windows[3],e=admit(m,w),p=m.player;
  m.stepEnemy(e,.62);face(m,w,2.1);
  const q=R.entryPose(e);
  const aim=side=>p.yaw=Math.atan2(q.x-.16*w.dx-w.dz*side-p.x,p.z-q.z+.16*w.dz-w.dx*side);
  aim(.7);
  assert.equal(fireLine(m,q.y+1.23)?.e,e);
  assert.equal(fireLine(m,q.y+1.82),undefined);
  face(m,w,.24);p.x+=2.3*w.dz;p.z-=2.3*w.dx;aim(0);
  assert.ok(m.walk(p.x,p.z));
  assert.equal(fireLine(m,q.y+1.56),undefined);
});

test('The low crawl, hound, sprint and premiere keep distinct silhouettes at the opening',()=>{
  for(const [round,id,roll,role,height] of [[3,6,.9,'crawl',.72],[5,0,.4,'hound',.88],
    [7,0,.1,'sprint',1.78],[10,0,.5,'boss',2.25]]){
    const m=new R.Match(()=>roll),w=R.windows[1];
    m.round=round-1;m.startRound();m.id=id;
    const e=admit(m,w);face(m,w,2.1);
    assert.equal(e.crawl?'crawl':e.boss?'boss':e.type===3?'hound':e.type===2?'sprint':'guest',role);
    m.stepEnemy(e,.69);
    const q=R.entryPose(e);
    assert.equal(fireLine(m,q.y+height)?.crit,true,role);
    if(e.crawl||e.type===3)assert.equal(fireLine(m,q.y+1.56),undefined);
    m.stepEnemy(e,.37);
    assert.equal(e.stage,e.crawl?'walk':'vault');
  }
});

test('A watched entrance yields to a free blind flank, with one draw and no wave loss',()=>{
  let rolls=0;
  const m=new R.Match(()=>{rolls++;return 0});
  m.startRound();const total=m.remaining;
  const w=R.windows[1];
  m.player.yaw=Math.atan2(w.x-m.player.x,m.player.z-w.z);
  assert.ok(m.clear(m.player,w));
  const before=rolls;
  assert.ok(m.spawn());assert.notEqual(m.enemies[0].entry,w);
  assert.equal(rolls,before+3,'gate, role, rest');
  for(let i=1;i<4;i++)assert.ok(m.spawn());
  assert.equal(new Set(m.enemies.map(e=>e.entry)).size,4);
  assert.ok(m.enemies.some(e=>e.entry===w));
  assert.equal(m.count,total);
  const current=rolls;
  assert.equal(m.spawn(),false);assert.equal(rolls,current);assert.equal(m.count,total);
  m.draw();assert.equal(rolls,current+2);
});

test('A last-moment repair blocks the crossing and receives one breach, then entry resumes',()=>{
  const m=new R.Match(()=>.5),w=R.windows[1],e=admit(m,w);
  face(m,w,1.8);
  m.stepEnemy(e,.04);
  for(let i=0;i<60;i++)m.tick(1/60,{use:true});
  assert.equal(m.repairsTotal,1);assert.equal(m.boards[w.id],1);
  assert.ok(e.timer>0&&e.timer<1/60);assert.equal(fireLine(m),undefined);
  const before=R.entryPose(e);
  m.tick(1/60,{});
  assert.equal(m.boards[w.id],0);assert.equal(e.inside,false);
  const after=R.entryPose(e);
  assert.ok(after.visible&&R.dist(before,after)<.25);
  assert.equal(m.events.filter(q=>q.type==='breach').length,1);
  assert.equal(m.events.filter(q=>q.board===0).length,1);
  assert.equal(fireLine(m).e,e);
  m.stepEnemy(e,.29);
  const back=R.entryPose(e);
  assert.ok((back.x-w.x)*w.dx+(back.z-w.z)*w.dz>0,'withdraw behind the sill');
  m.stepEnemy(e,.58);assert.equal(e.stage,'vault');
  m.stepEnemy(e,.6);assert.equal(e.stage,'walk');
});

test('Unseen rooms and solid scenery still block rays to guests in the recess',()=>{
  const m=new R.Match(()=>.5),w=R.windows[3],e=admit(m,w);
  m.stepEnemy(e,.58);
  const p=m.player,q=R.entryPose(e);
  p.yaw=Math.atan2(q.x-p.x,p.z-q.z);
  assert.equal(fireLine(m),undefined,'kiosk');
  face(m,w,2.1);assert.equal(fireLine(m).e,e);
  m.pickups.push({kind:2});m.collect(0);
  assert.equal(fireLine(m),undefined);
  m.stepEnemy(e,.48);assert.equal(m.boards[w.id],2);assert.equal(e.inside,false);
});

test('All 26 real approaches clear the frame and navigate with each box location',()=>{
  const m=new R.Match(()=>.31);
  m.open=new Set(R.rooms.keys());m.power=true;m.safe=999;
  for(const boxRoom of [3,5,0]){
    m.boxRoom=boxRoom;m.rebuild();
    for(const w of R.windows){
      Object.assign(m.player,R.center(7));
      const e=admit(m,w);
      face(m,w,2.1);
      assert.equal(fireLine(m),undefined);
      m.stepEnemy(e,.68);
      assert.equal(fireLine(m)?.e,e,'aperture '+w.id);
      m.stepEnemy(e,.38);
      assert.equal(e.inside,true);
      Object.assign(m.player,R.center(7));m.navigate();e.speed=2;
      for(let i=0;i<1000&&R.dist(e,m.player)>1.4;i++)m.stepEnemy(e,.08);
      assert.ok(R.dist(e,m.player)<=1.4,'window '+w.id+', box '+boxRoom);
    }
  }
});
