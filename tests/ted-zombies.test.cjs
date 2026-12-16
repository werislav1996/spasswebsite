const test=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../ted-zombies/game.js');
const fresh=()=>new R.Match(()=>.31);
const site=(kind,id=0)=>R.sites.find(s=>s.kind===kind&&s.id===id);
function approach(m,s){
  const x=s.x+Math.sin(s.face)*1.83,z=s.z+Math.cos(s.face)*1.83;
  assert.ok(m.walk(x,z),JSON.stringify(s));
  Object.assign(m.player,{x,z,yaw:-s.face});
  assert.equal(m.closest(),s);
}
function use(m,kind,id){approach(m,site(kind,id));m.use()}
function open(m,r,to){const s=R.gates.find(g=>g.r===r&&g.to===to);approach(m,s);m.use()}
function all(){
  const m=fresh();m.open=new Set(R.rooms.keys());m.power=true;m.points=50000;m.rebuild();return m;
}
function advance(m,seconds){
  for(let i=0;i<seconds*30;i++)m.tick(1/30);
}
test('Both routes cost 1750. The center shortcut stays locked until the power is on',()=>{
  for(const [a,b] of [[6,3],[8,5]]){
    const m=fresh();open(m,7,a);assert.equal(m.points,500);assert.equal(m.open.size,1);
    m.points=6750;open(m,7,4);assert.equal(m.open.size,1);
    open(m,7,a);open(m,a,b);open(m,b,4);assert.equal(m.points,5000);
    assert.ok(!m.walk(0,10));use(m,'power');assert.ok(m.walk(0,10));
    open(m,4,1);open(m,1,0);open(m,1,2);open(m,7,14-a);open(m,14-a,8-b);
    assert.equal(m.open.size,9);assert.equal(m.points,0);
  }
});
test('Every entry window can reach every room',()=>{
  const m=all();m.safe=999;
  for(const i of R.rooms.keys()){
    Object.assign(m.player,R.center(i));m.navigate();
    for(const w of R.windows){
      m.enemies=[];m.spawn();const e=m.enemies[0];
      Object.assign(e,{x:w.x-w.dx*.54,z:w.z-w.dz*.54,inside:true,stage:'walk',speed:2});
      for(let j=0;j<1000&&R.dist(e,m.player)>1.4;j++)m.stepEnemy(e,.08);
      assert.ok(R.dist(e,m.player)<=1.4,'window '+w.id+' to room '+i);
    }
  }
});
test('Perk limits, revival, duplicate prevention, cooldowns and damage',()=>{
  const m=all();m.power=false;use(m,'perk',1);assert.equal(m.points,50000);
  use(m,'perk',0);use(m,'perk',0);assert.equal(m.points,49500);
  m.power=true;for(let i=1;i<=4;i++)use(m,'perk',i);
  assert.equal(m.perks.size,4);assert.equal(m.maxHP,150);assert.ok(!m.perks.has(4));
  m.player.hp=25;m.hurt();assert.equal(m.player.hp,150);assert.equal(m.lives,1);
  assert.ok(!m.perks.has(0));use(m,'perk',4);
  m.item.ammo=0;m.fill();assert.equal(m.reload,.65);advance(m,.8);assert.equal(m.item.ammo,16);
  m.safe=0;m.player.hp=25;m.hurt();assert.equal(m.status,'lost');
});
test('All six power-ups work and expire. One pickup is consumed exactly once',()=>{
  const m=all();m.give(4);m.item.ammo=0;m.slots[0].reserve=0;m.boards.fill(0);m.player.hp=1;
  for(let kind=0;kind<6;kind++)m.pickups.push({...m.player,kind,ttl:22});
  m.tick(.01);assert.equal(m.pickups.length,0);assert.equal(m.pointsFor(25),50);
  assert.equal(m.item.ammo,R.gear[4].cap);assert.equal(m.slots[0].reserve,80);assert.ok(m.boards.every(n=>n===3));
  assert.equal(m.effects.freeze,10);assert.equal(m.effects.gold,15);assert.equal(m.safe,5);
  m.hurt();assert.equal(m.player.hp,100);
  m.countdown=40;advance(m,21);assert.equal(m.pointsFor(25),25);
  assert.equal(m.safe+m.effects.gold+m.effects.freeze,0);
});
test('Wall buys, two slots, confirmation, upgrade, box timeout and relocation',()=>{
  const m=all();use(m,'wall',1);assert.equal(m.item.id,1);
  const before=m.points;use(m,'wall',1);use(m,'wall',3);assert.equal(m.points,before);
  m.use();assert.equal(m.item.id,3);assert.equal(m.points,before-1100);
  use(m,'upgrade');use(m,'upgrade');assert.ok(m.item.plus);assert.equal(m.points,before-5100);
  m.countdown=60;use(m,'box');m.use();assert.equal(m.points,before-6050);
  advance(m,14);assert.equal(m.offer,null);
  m.drawsLeft=1;use(m,'box');const id=m.offer.id;
  advance(m,3.3);m.use();assert.equal(m.item.id,3);m.use();assert.equal(m.item.id,id);
  assert.notEqual(m.boxRoom,3);assert.equal(m.points,before-7000);
});
test('All six film reel orders unlock one show',()=>{
  for(const order of ['012','021','102','120','201','210']){
    const m=all();use(m,'music');assert.equal(m.song,false);
    for(const i of order)use(m,'reel',Number(i));
    use(m,'music');use(m,'music');assert.equal(m.song,true);
    assert.equal(m.events.filter(e=>e.kind==='music').length,1);
  }
});
test('First wave can be cleared with the starter and the normal hit test',()=>{
  const m=fresh();m.skip();m.boards.fill(0);
  for(let j=0;j<1500&&m.count;j++){
    const p=m.player,e=m.enemies.find(e=>e.inside&&m.clear(p,e));
    if(e)p.yaw=Math.atan2(e.x-p.x,p.z-e.z);
    m.tick(1/30,{fire:!!e});
  }
  assert.equal(m.kills,6);assert.ok(m.hits>=6);assert.equal(m.status,'play');
});
test('21 waves, Ted, premieres, 30 minutes simulated and a missed departure',()=>{
  const m=all();m.safe=5000;let bosses=0;
  for(let wave=1;wave<=21;wave++){
    if(m.countdown>0)m.skip();
    assert.equal(m.round,wave);
    for(let j=0;j<1800&&!m.countdown;j++){
      m.tick(.1);m.events.length=0;
      for(const e of [...m.enemies])if(e.inside){
        assert.equal(e.type===3,[5,15].includes(wave));
        if(e.boss)bosses++;
        m.damage(e,9999);
        if(!m.count&&m.hounds)assert.equal(m.pickups.at(-1).kind,1);
      }
    }
    assert.ok(m.countdown>0);
    if(wave===15){
      use(m,'cable');assert.equal(m.exfil,45);
      advance(m,46);assert.ok(m.boarding>0);advance(m,15);assert.equal(m.round,16);
    }
  }
  assert.equal(bosses,2);
  while(m.time<1800){m.tick(.1);m.events.length=0;for(const e of [...m.enemies])if(e.inside)m.damage(e,9999)}
  assert.ok(m.round>=21);assert.equal(m.status,'play');
});
test('Escape requires surviving the countdown and boarding, no song required',()=>{
  const m=all();m.round=15;m.countdown=40;m.safe=90;use(m,'cable');m.use();
  assert.equal(m.status,'play');advance(m,46);m.use();assert.equal(m.status,'escaped');
  const t=m.time;advance(m,1);assert.equal(m.time,t);
});
