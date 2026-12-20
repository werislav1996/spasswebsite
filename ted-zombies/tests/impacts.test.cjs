const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');

function range(id=18){
  const m=new R.Match(()=>.5);
  if(id!==18)m.give(id);
  m.cool=0;m.time=10;m.random=()=>0;
  const guest=(d,x=0,hp=1000)=>{
    assert.ok(m.spawn());
    return Object.assign(m.enemies.at(-1),{x,z:m.player.z-d,hp,type:0,inside:true,stage:'walk',angle:0});
  };
  const events=type=>m.events.filter(e=>e.type===type);
  return {m,guest,events};
}
test('Direct impacts freeze the actual point and side without moving or delaying the actor',()=>{
  for(const x of [-.18,.18])for(const crit of [false,true])for(const lethal of [false,true]){
    const {m,guest,events}=range(),e=guest(4,x,lethal?1:1000);
    Object.assign(e,{stage:'wind',timer:.34});
    const speed=e.speed;
    m.player.pitch=crit?.068:-.09;
    m.fire();
    const [shot]=events('shot'),[hit]=events('impact'),[point]=shot.contacts;
    assert.equal(shot.contacts.length,1);
    assert.deepEqual(point,{x:0,y:1.56+4*Math.tan(m.player.pitch),z:20.5,enemyId:e.id,crit,lethal});
    assert.deepEqual([hit.id,hit.serial,hit.at,hit.crit,hit.lethal],[18,shot.serial,m.time,crit,lethal]);
    assert.equal(Math.sign(e.hitSide),-Math.sign(x));
    if(lethal)assert.deepEqual(events('down')[0].point,{x:0,y:point.y,z:20.5});
    else assert.deepEqual([e.x,e.z,e.speed,e.stage,e.timer],[x,20.5,speed,'wind',.34]);
    e.x+=2;e.z-=1;
    assert.deepEqual([point.x,point.z],[0,20.5]);
  }
});
test('Piercing retains each distinct contact before the wall, with one shot and one confirmation',()=>{
  const {m,guest,events}=range(44);
  const front=guest(2),back=guest(4,.15,1);
  m.fire();
  const [shot]=events('shot');
  assert.equal(shot.ends[0].surface,'metal');
  assert.deepEqual(shot.contacts.map(p=>[p.enemyId,p.z,p.lethal]),[[front.id,22.5,false],[back.id,20.5,true]]);
  assert.ok(shot.contacts.every(p=>p.z>shot.ends[0].z));
  assert.deepEqual([events('shot').length,events('impact').length,m.hits,m.kills],[1,1,1,1]);
  assert.ok(events('impact')[0].lethal);
});
test('SPAS fan selects one real head pellet over the body pellet',()=>{
  const {m,guest,events}=range(19);
  guest(2);m.fire();
  const [shot]=events('shot'),[point]=shot.contacts;
  assert.equal(shot.contacts.length,1);
  assert.equal(shot.ends[0].y,1.56);
  assert.ok(point.crit&&point.y>1.61);
  assert.ok(shot.ends.some(q=>q.x===point.x&&q.y===point.y&&q.z===point.z));
  assert.equal(events('impact').length,1);
});
test('A point in an open window follows the exposed model beyond the map anchor',()=>{
  const {m,events}=range(),w=R.windows[1];
  m.boards[w.id]=0;
  m.enemies=R.windows.filter(q=>q!==w).map(entry=>({entry,inside:false}));
  assert.ok(m.spawn());
  const e=m.enemies.at(-1);m.enemies=[e];m.stepEnemy(e,.68);
  Object.assign(m.player,{x:w.x-3*w.dx,z:w.z-3*w.dz,yaw:Math.atan2(w.dx,-w.dz)});
  m.fire();
  const [shot]=events('shot'),[point]=shot.contacts;
  assert.equal(point.enemyId,e.id);
  assert.ok((point.x-w.x)*w.dx+(point.z-w.z)*w.dz>0);
  assert.deepEqual([point.x,point.y,point.z],[shot.ends[0].x,shot.ends[0].y,shot.ends[0].z]);
});
test('Delayed damage confirms only once, at its own time and under the original serial',()=>{
  const {m,guest,events}=range(1);
  guest(3,0,1);m.fire();
  const [shot]=events('shot');
  assert.deepEqual(shot.contacts,[]);
  assert.equal(events('impact').length,0);
  m.change(0);
  for(let i=0;i<40;i++){m.time+=.01;m.tickCorn(.01)}
  const [hit]=events('impact');
  assert.ok(hit.at>10&&hit.lethal);
  assert.deepEqual([hit.id,hit.serial,m.shots,m.hits],[1,shot.serial,1,1]);
});
