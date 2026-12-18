const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');
const snapshots=['REX 1917','Popcorn-Popper','Ticketknipser','Filmspuler','Frostlicht','Bassbox','Minzmond','Projektor 13','Pfotenblitz','Schattenkuss','Neonfalter','Blitzbillett','Nordstern','Donnerglocke','Teds Katzenstrahl','Dianas Mittelfinger','Martins Burgerkanone','Laras Geisterprojektor','Colt','Kurzlauf','Loge','Express','Transit','Werk 1','Sprint','Takt 3','Guss','Parkett','Fokus','Gipfel'];
const fresh=()=>{
  const m=new R.Match(()=>.32);
  m.open=new Set(R.rooms.keys());m.rebuild();m.power=true;m.countdown=1e5;m.regen=1e5;m.points=1e7;
  return m;
};
function approach(m,kind,id=0){
  const s=R.sites.find(q=>q.kind===kind&&q.id===id&&(kind!=='box'||q.r===m.boxRoom));
  Object.assign(m.player,{x:s.x-s.dx*1.83,z:s.z-s.dz*1.83,yaw:-s.face,pitch:0,upper:false});
  assert.equal(m.closest(),s);return s;
}
function tick(m,dt){for(let i=0;i<Math.ceil(dt*60);i++)m.tick(1/60)}
test('Stable IDs, four finite stages and explicit sources',()=>{
  assert.deepEqual(R.gear.slice(0,30).map(g=>g.name),snapshots);
  assert.equal(new Set(R.gear.filter(g=>g.classic).map(g=>g.model)).size,30);
  for(const [id,g] of R.gear.entries()){
    assert.equal(id,g.id);assert.ok(R.families[g.family]);assert.equal(g.levels.length,4);
    assert.equal(g.source==='wall',R.sites.some(s=>s.kind==='wall'&&s.id===id));
    for(const v of g.levels){
      for(const n of [v.cap,v.stock,v.interval,v.damage,g.range,g.load,g.reloadPhase,g.speed])
        assert.ok(Number.isFinite(n)&&n>0,g.name);
      assert.ok(v.effect&&v.stock>=v.cap&&v.cap%(g.burst||1)===0);
    }
  }
});
test('All stages × each legal perk set, including no perk, transfer exactly once',()=>{
  for(const g of R.gear){
    const m=fresh();
    if(g.starter){m.give(19);m.change(0)}else m.give(g.id);
    const a=m.item;
    for(let level=0;level<4;level++)for(let flags=0;flags<31;flags++){
      m.perks=new Set(R.perks.map((_,i)=>i).filter(i=>flags&(1<<i)));
      a.level=level;m.restock(a);m.cool=m.burstLeft=0;m.events.length=0;
      const before=m.shots;m.fire();assert.equal(m.shots,before+1);
      assert.equal(a.ammo,a.cap-1);
      m.fill();m.tick(.1);m.change();assert.notEqual(m.item,a);
      assert.equal(m.reload,0);assert.equal(a.ammo,a.cap-1);assert.equal(a.reserve,a.stock);
      m.change();assert.equal(m.item,a);m.fill();m.fill();tick(m,m.reloadDuration+.02);
      assert.equal(a.ammo,a.cap);assert.equal(a.reserve,a.stock-1);
      assert.equal(m.item,a);assert.equal(new Set(m.slots.map(x=>x.id)).size,2);
    }
  }
});
test('All walls, levels, insufficient points, refill, and immunity to a second charge',()=>{
  for(const g of R.gear.filter(g=>g.wall)){
    const m=fresh(),s=approach(m,'wall',g.id);
    if(!g.starter){
      m.points=g.cost-1;m.use();assert.equal(m.item.id,R.starter);
      m.points++;m.use();assert.equal(m.points,0);
    }
    const a=m.item;assert.equal(a.id,g.id);
    for(let level=0;level<4;level++){
      a.level=level;a.reserve=1;a.ammo=0;m.points=2000;
      assert.match(m.describe(s).title,/im Besitz/);m.use();m.use();
      assert.equal(m.points,2000-g.refill);assert.ok(a.full);assert.equal(m.item,a);
    }
  }
});
test('Every eligible offer is a two-step exchange. A slot change resets confirmation',()=>{
  for(const g of R.gear.filter(g=>g.source==='box')){
    const m=fresh();m.give(21);
    const peers=m.boxPool().filter(w=>w.rare===g.rare);
    const draws=[g.rare?.02:.87,(peers.indexOf(g)+.5)/peers.length];
    m.random=()=>draws.shift()??.35;
    const box=approach(m,'box');m.use();
    assert.equal(m.offer.id,g.id);assert.ok(m.describe(box).locked);tick(m,3.1);
    m.use();m.change(0);m.use();
    assert.equal(m.item.id,R.starter);assert.match(m.describe(box).title,/Bestätigen.*s$/);
    m.use();assert.equal(m.item.id,g.id);assert.equal(m.slots[1].id,21);assert.equal(m.offer,null);
    assert.equal(m.spent,R.boxPrice);
    for(let level=1;level<=3;level++){
      approach(m,'upgrade');const a=m.item;m.use();assert.equal(m.pack.item,a);
      m.change();approach(m,'wall',19);m.use();m.use();assert.equal(m.item.id,19);
      m.change();m.use();m.use();assert.equal(m.item,a);
      tick(m,R.cycleTime+.04);assert.equal(m.item,a);assert.equal(a.level,level);assert.ok(a.full);
    }
  }
});
test('Box odds, pity, no back-to-back repeats, and location changes with a fixed seed',()=>{
  let seed=8821,rare=0,prev,streak=0,moves=0;
  const m=fresh();m.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  m.rebuild=()=>{}; // Door navigation is covered separately.
  for(let i=0;i<50000;i++){
    const room=m.boxRoom;
    m.draw();const id=m.offer.id;
    assert.notEqual(id,prev);prev=id;
    if(R.gear[id].rare){rare++;streak=0}else streak++;
    assert.ok(streak<=5);m.closeBox();if(room!==m.boxRoom)moves++;
  }
  assert.ok(rare>12000&&rare<13200);assert.ok(moves>6100&&moves<=10000);
  console.log({rare,moves});
});
test('Premiere abilities trigger on the right shot and leave a single marker',()=>{
  const probes={
    30:m=>m.earned===130&&m.item.reserve===12,31:m=>m.hits===1&&m.enemies[1].hp<10000,
    32:m=>m.enemies[1].slow>0,33:m=>m.enemies[1].hp<10000,
    34:m=>m.events.some(e=>e.explosion),35:m=>m.enemies[1].hp<10000,
    36:m=>m.item.bloom===0&&m.events.some(e=>e.type==='arc'),
    37:m=>m.enemies[1].slow>0,38:m=>m.events.filter(e=>e.type==='arc').length===3,
    39:m=>m.enemies[0].slow>0,40:m=>m.events.some(e=>e.explosion),
    41:m=>m.enemies[1].hp<10000,42:m=>m.item.returned===4&&m.enemies[0].slow>0,
    43:m=>m.enemies[1].slow>0,44:m=>m.enemies.filter(e=>e.slow>0).length>1,
    45:m=>m.events.some(e=>e.explosion),46:m=>m.enemies[3].slow>0,47:m=>m.echoes.length===2
  };
  for(const [key,check] of Object.entries(probes)){
    const id=+key,m=fresh();m.give(id);m.cool=0;m.random=()=>0;m.player.pitch=.06;
    const a=m.item;a.level=3;a.ammo=[34,41].includes(id)?1:6;a.reserve=10;
    a.confirmed=id===36?1:id===39?3:2;a.turn=id===33?4:5;
    if(id===37)m.burstLeft=1;
    if(id===39)m.motion=1;
    for(let i=0;i<4;i++){
      m.spawn();Object.assign(m.enemies[i],{x:i<2?0:(i===2?1:-1),z:m.player.z-3-i*.51,inside:true,
        hp:!i&&[30,42].includes(id)?1:10000,type:0,crawl:false});
    }
    m.fire();assert.ok(check(m),R.gear[id].name);
    assert.equal(m.hits,1);assert.equal(m.events.filter(e=>e.type==='impact').length,1);
  }
});

test('Foley, dry fire, pickups and upgraded voices are finite on the effects bus',()=>{
  const Rex={};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../audio.js'),'utf8'),{Rex});
  const sound=Object.create(Rex.Sound.prototype);
  let calls=0;
  sound.tone=(from,to,seconds,gain,shape,delay=0,music=false)=>{
    assert.ok([from,to,seconds,gain].every(v=>Number.isFinite(v)&&v>0));
    assert.ok(Number.isFinite(delay)&&delay>=0&&!music);calls++;
  };
  sound.noise=(cutoff,seconds,gain,delay=0)=>{
    assert.ok([cutoff,seconds,gain].every(v=>Number.isFinite(v)&&v>0));
    assert.ok(Number.isFinite(delay)&&delay>=0);calls++;
  };
  for(const g of R.gear)for(const level of g.levels.keys()){
    const event={id:g.id,level,plus:!!level,turn:3,special:true,weapon:g.id,received:true,kind:'box'};
    for(const type of ['shot','offerReady','buy','dry','switch']){
      calls=0;sound.cue({...event,type});assert.ok(calls>0,g.name);
    }
    for(let step=0;step<5;step++){
      calls=0;sound.cue({...event,type:'loadBeat',step});assert.ok(calls>0);
    }
  }
});
