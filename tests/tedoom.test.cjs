'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),zlib=require('node:zlib');
require('../tedoom/campaign.js');
require('../tedoom/maps.js');
const Model=require('../tedoom/model.js');
const levels=Model.LEVELS,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
assert.equal(levels.length,27);
assert.equal(new Set(levels.map(m=>m.id)).size,27);
assert.equal(Object.keys(Model.ENEMY).length,22);
assert.equal(Object.keys(Model.WEAPONS).length,9);
assert.equal(Model.legacyId(undefined),undefined);
const plans=new Set(),types=new Set(),items=new Set();
let checks=0;
function restore(g){
  const cp=g.exportCheckpoint(true),copy=new Model();
  assert(copy.importCheckpoint(JSON.parse(JSON.stringify(cp))),g.state.levelId+' save');
  for(const key of ['player','stats','campaign','objectives','enemies','doors','pickups','projectiles']){
    assert.deepEqual(copy.state[key],g.state[key],g.state.levelId+' '+key);
  }
  return copy;
}
for(const m of levels){
  const sizes=[];
  for(const difficulty of Object.keys(Model.skills)){
    const g=new Model({level:m.id,difficulty,pistol:true}),s=g.state;
    assert.equal(s.levelId,m.id);assert.deepEqual(s.player.owned,[1,2]);
    sizes.push(s.enemies.length);assert(s.stats.totalSecrets>=3);
    assert.equal(s.stats.totalEnemies,s.enemies.length+s.layout.returnEnemies.length+s.layout.bossAdds.length);
    assert.equal(s.stats.totalItems,s.pickups.length);
    assert.equal(s.enemies.filter(e=>e.type==='boss').length,m.boss==null?0:1);
    assert.equal(s.enemies.filter(e=>e.leader).length,m.minor?1:0);
    assert(s.enemies.length&&s.pickups.length);
    for(const a of [s.player,...s.pickups,...s.enemies,...s.barrels,...s.layout.bossAdds,...s.layout.stations,...s.layout.pads,
      ...s.layout.returnEnemies.map(([id,type,x,y])=>({id,type,x,y})),s.layout.bowl]){
      assert(g.isWalkable(a.x,a.y,a.radius||.18),m.id+' spawn '+a.id+' '+a.x+','+a.y);
    }
    for(const e of s.enemies){types.add(e.type);assert(Model.ENEMY[e.type]);}
    for(const a of s.pickups)items.add(a.type);
    for(const p of s.layout.pads)assert.equal(s.layout.pads.filter(v=>v.pair===p.pair).length,2);
    restore(g);checks++;
    if(difficulty==='normal')plans.add(JSON.stringify(s.map.tiles));
  }
  assert(sizes.at(-1)>sizes[0],m.id+' difficulty');
}
assert.equal(plans.size,27);assert.equal(types.size,22);
for(const name of ['super','shotgun','launcher','plasmaGun','gatling','bfg','chainsaw','visor','invuln','invisible','berserk','mega','backpack','suit','scanner'])assert(items.has(name),name);
console.log(checks+' map/skill spawns and save round trips, '+plans.size+' layouts');

// Fixed point over reachable actions. Never assume a keyed door is already open.
// Actors can be killed, so this graph tests architecture and inventory, not combat balance.
function flood(g,from,reverse=false){
  const {map,layout}=g.state,w=map.width,seen=new Uint8Array(w*map.height);
  const q=[[from.x|0,from.y|0]];
  seen[(from.y|0)*w+(from.x|0)]=1;
  for(const [x,y] of q){
    for(const [dx,dy] of dirs){
      const a=x+dx,b=y+dy;
      if(seen[b*w+a]||!g.isWalkable(a+.5,b+.5))continue;
      if(!(reverse?g.canStep(a,b,x,y):g.canStep(x,y,a,b)))continue;
      q.push([a,b]);seen[b*w+a]=1;
    }
    for(const t of layout.pads)if((t.x|0)===x&&(t.y|0)===y){
      const pair=layout.pads.find(v=>v!==t&&v.pair===t.pair),a=pair.x|0,b=pair.y|0;
      if(!seen[b*w+a]){seen[b*w+a]=1;q.push([a,b]);}
    }
  }
  return v=>!!seen[(v.y|0)*w+(v.x|0)];
}
function place(g,a,angle=0){
  Object.assign(g.state.player,{x:a.x,y:a.y,z:g.floorAt(a.x,a.y),angle});
}
function approach(g,a,reach){
  for(const [dx,dy] of dirs){
    const pos={x:Math.floor(a.x)+.5+dx,y:Math.floor(a.y)+.5+dy};
    if(reach(pos)&&g.isWalkable(pos.x,pos.y)){
      place(g,pos,Math.atan2(a.y-pos.y,a.x-pos.x));return true;
    }
  }
  return false;
}
function solve(g,explore){
  const s=g.state,m=levels[s.levelIndex],l=s.layout,o=s.objectives;
  const fail=msg=>m.id+' '+msg;
  place(g,l.bowl);assert(!g.use(),fail('exit early'));place(g,l.spawn);
  for(const d of s.doors.filter(d=>d.locked))assert(!g._unlocked(d.requires));
  for(let n=0;n<18;n++){
    let changed=false;
    const reach=flood(g,l.spawn);
    for(const d of s.doors)if(!d.open&&!d.locked&&!d.hidden){
      if(!approach(g,{x:d.x+.5,y:d.y+.5},reach))continue;
      assert(g.use(),fail('door '+d.id));assert(d.targetOpen);changed=true;
    }
    for(const k of s.pickups)if(['key','blue','yellow'].includes(k.type)&&!k.taken&&reach(k)){
      place(g,k);g._pickupItems();assert(o[k.type]);changed=true;
    }
    const relays=l.switch?[{...l.switch,kind:'switch',id:'napf_switch'}]:l.stations;
    for(const a of relays)if(!o[a.kind]&&!o.relays.includes(a.id)&&reach(a)){
      place(g,a);
      if(a.kind==='plate')g._mechanisms(0);else assert(g.use(),fail('relay '+a.id));
      assert(o[a.kind]||o.relays.includes(a.id));changed=true;
    }
    for(const a of s.barrels)if(a.core&&a.hp&&reach(a)){
      place(g,l.spawn);g._damageBarrel(a,100);changed=true;
    }
    for(const e of s.enemies)if(e.hp&&reach(e)){
      if(e.leader){g._damageEnemy(e,9999);assert(o.leader);changed=true;}
      if(e.type==='boss'){
        if(s.barrels.some(b=>b.core&&b.hp))continue;
        assert(approach(g,e,reach),fail('boss approach'));g._updateProgress();
        assert(s.bossActive);assert(!g.finisherTarget());
        for(let i=2;i<=3;i++){
          g._damageEnemy(e,e.maxHp*.34);g._updateProgress();assert.equal(e.phase,i);
        }
        g._damageEnemy(e,e.hp);assert(e.finisherReady);
        assert(g.startFinisher(),fail('finisher'));g._updateFinisher(2.3);assert(o.boss);changed=true;
      }
    }
    for(const d of s.doors)if(d.targetOpen&&!d.open){assert(!d.locked);d.open=1;changed=true;}
    if(!changed)break;
  }
  assert(o.ready,fail(o.stage));assert(flood(g,l.spawn)(l.bowl),fail('normal exit'));
  assert.equal(s.stats.secrets,0);assert(s.enemies.some(e=>e.hp>0));
  if(explore){
    for(const d of s.doors.filter(d=>d.hidden)){
      assert(approach(g,{x:d.x+.5,y:d.y+.5},flood(g,l.spawn)),fail('secret '+d.id));
      assert(g.use(),fail('secret use'));assert(d.targetOpen);d.open=1;
    }
    assert.equal(s.stats.secrets,s.stats.totalSecrets);
    // A lift need not be at its landing at the moment the final relay is pressed.
    // Sample each phase with real sector updates and require a route in both directions.
    const phases=[];
    place(g,l.spawn);
    for(let i=0;i<12;i++){
      s.time+=.42;g._mechanisms(.42);
      phases.push([flood(g,l.spawn),flood(g,l.spawn,true)]);
    }
    // Board from a reachable low landing, ride, then leave onto the raised gallery.
    const galleries=new Set();
    for(const lift of l.sectors.filter(a=>a.kind==='lift')){
      const start={x:lift.x+1.5,y:lift.y+1.5},top={x:start.x+2,y:start.y};
      assert(phases.some(p=>p[0](start)),fail('lift boarding'));
      if(!m.tower)continue;
      let boarded=false,landed=false;
      for(let k=0;k<130;k++){
        s.time+=.05;g._mechanisms(.05);
        if(!boarded&&g.floorAt(start.x,start.y)<lift.base+.16&&flood(g,l.spawn)(start)){
          place(g,start);boarded=true;
        }
        if(boarded&&g.canStep(start.x,start.y,top.x,top.y)){
          g._move(s.player,2,0,.22,false);landed=Math.abs(s.player.x-top.x)<.01;break;
        }
      }
      assert(landed,fail('lift landing'));galleries.add(top.x+','+top.y);
    }
    const reach=a=>galleries.has(a.x+','+a.y)||phases.some(p=>p[0](a)),back=a=>phases.some(p=>p[1](a));
    for(const a of [...s.pickups,...l.pads,...s.enemies,...s.barrels,...l.stations,l.bowl]){
      assert(reach(a),fail('unreachable '+a.id));assert(back(a),fail('one-way '+a.id));
    }
    for(const a of l.pads){
      place(g,a);s.player.onPad=false;s.player.padLock=0;g._mechanisms(.01);
      assert.notEqual(s.player.x+','+s.player.y,a.x+','+a.y);
    }
    if(l.secretExit)assert(reach(l.secretExit));
  }
  const goal=explore&&m.secret?l.secretExit:l.bowl;
  place(g,goal);restore(g);
  assert(g.use(),fail('use exit'));assert.equal(s.phase,'won');
  assert.equal(s.next,explore&&m.secret?m.secret:m.next);
  assert.equal(s.stats.kills,s.enemies.filter(e=>e.counted).length);
  assert.equal(s.stats.items,s.pickups.filter(e=>!e.dropped&&e.taken).length);
}
for(const explore of [false,true]){
  const g=new Model({pistol:!explore}),visited=[];
  do{
    const s=g.state;assert(!visited.includes(s.levelId));visited.push(s.levelId);
    if(explore&&s.levelId==='E1M1')Object.assign(s.player,{armor:160,hp:170,pack:true,owned:[1,2,9],weapon:9});
    solve(g,explore);
    if(!s.next)break;
    assert(g.advanceLevel());
    if(explore)for(const k of ['hp','armor','ammo','owned','weapon','pack'])assert.deepEqual(g.state.player[k],s.player[k]);
    else assert.deepEqual(g.state.player.owned,[1,2]);
    restore(g);
  }while(true);
  assert.equal(g.state.levelId,'E3M8');assert(!g.advanceLevel());assert.equal(visited.length,explore?27:24);
  console.log('Route OK',visited.join(' '));
}
const legacy=JSON.parse(zlib.gunzipSync(fs.readFileSync(__dirname+'/tedoom-v4.json.gz')));
legacy.forEach((cp,i)=>{
  const g=new Model();assert(g.importCheckpoint(cp));assert.equal(g.state.levelId,['E1M1','E2M1','E3M3'][i]);
  assert(g.state.objectives.key);assert.deepEqual(g.state.player.ammo,cp.snapshot.state.player.ammo);
  restore(g);
});
console.log('Original v4 checkpoints OK');

// V4 stored the difficulty twice. Keep old inventory and rescale only unused supplies.
for(const original of legacy){
  const cp=structuredClone(original),g=new Model();
  cp.difficulty=cp.snapshot.state.difficulty='easy';
  assert(g.importCheckpoint(cp));assert.equal(g.state.difficulty,'easy');
  assert.deepEqual(g.state.player.ammo,cp.snapshot.state.player.ammo);restore(g);
}
{
  const g=new Model({level:'E2M2'}),saved=g.exportCheckpoint(true),old=g.state;
  for(const damage of [
    s=>s.levelId='E9M2',s=>s.next='E3M8',s=>s.player.x=0,s=>s.player.ammo.food=-1,
    s=>s.doors[0].requires='',s=>s.enemies.pop(),s=>s.stats.items++,s=>s.stats.kills++,
    s=>s.objectives.relays.push('not-a-switch'),s=>s.explored.pop(),s=>s.campaign.start='E3M9'
  ]){
    const data=structuredClone(saved);damage(data.snapshot.state);
    assert.equal(g.importCheckpoint(data),false,String(damage));assert.equal(g.state,old);
  }
}
{
  const g=new Model({level:'E1M2'}),s=g.state,d=s.doors.find(d=>d.timed);
  assert(approach(g,{x:d.x+.5,y:d.y+.5},()=>true));assert(g.use());
  for(let i=0;i<15;i++)g.step(.05);
  assert.equal(d.open,1);place(g,{x:d.x+.5,y:d.y+.5});
  g._mechanisms(4);assert.equal(d.open,1);restore(g);
  place(g,s.layout.spawn);g._mechanisms(1);assert.equal(d.open,0);
}
{
  const g=new Model({level:'E2M2'}),s=g.state,p=s.player;
  place(g,s.pickups.find(t=>t.type==='super'));g._pickupItems();
  assert.equal(p.weapon,9);p.weaponCooldown=0;p.ammo.food=1;g._fire();
  assert.equal(p.ammo.food,1);assert.equal(p.face,'empty');assert.equal(s.stats.shots,0);
  p.ammo.food=3;p.weaponCooldown=0;g._fire();g._fire();
  assert.equal(p.ammo.food,1);assert.equal(s.stats.shots,1);assert.equal(p.fireAnim,1.48);restore(g);
  p.owned.push(8);p.weapon=8;p.weaponCooldown=0;p.ammo.fuel=0;g._fire();assert.equal(s.stats.shots,1);
  p.weaponCooldown=0;p.unlimited=true;g._fire();assert.equal(s.stats.shots,2);assert.equal(p.ammo.fuel,0);
  p.owned.push(7);p.weapon=7;p.weaponCooldown=0;p.ammo.energy=80;g._fire();
  assert.equal(p.ammo.energy,40);assert(!g.selectWeapon(1));assert.equal(s.projectiles.length,0);
  g._updateCharge(.61);assert.equal(s.projectiles[0].type,'bfg');restore(g);
}
for(const level of ['E2M8','E3M8']){
  const g=new Model({level}),s=g.state,boss=s.enemies.find(a=>a.type==='boss');
  g._damageEnemy(boss,99999);assert.equal(boss.hp,boss.maxHp);
  place(g,boss);g._updateProgress();g._damageEnemy(boss,99999);
  assert(boss.hp>boss.maxHp/3);assert(!boss.finisherReady);assert(!s.objectives.boss);
  g._updateProgress();restore(g);
}
// Small controlled combat scenes built from ordinary campaign actors.
const roster=new Map();
for(const level of levels)for(const e of new Model({level:level.id}).state.enemies)
  if(!e.leader&&!e.frozen)roster.set(e.type,e);
function scene(...types){
  const g=new Model(),s=g.state;
  s.enemies=types.map((k,i)=>({...roster.get(k),id:'test'+i,x:30.5+i*2,y:49.5,z:0,active:true}));
  s.barrels=[];return g;
}
{
  const g=scene('martin','knight'),s=g.state,[martin,knight]=s.enemies;
  g.random=()=>0;g._friendlyFire(knight,{source:martin.id,damage:7});
  assert.equal(g._target(knight),martin);s.time+=4;assert.equal(g._target(knight),s.player);
  g._friendlyFire(knight,{source:martin.id,damage:7});assert.equal(g._target(knight),s.player);
}
{
  const g=scene('martin','reviver'),s=g.state,[martin,reviver]=s.enemies;
  g._damageEnemy(martin,200);g._attack(reviver,s.player,true,5);assert(martin.hp>0);
  g._damageEnemy(martin,200);reviver.interrupted=true;g._attack(reviver,s.player,true,5);
  assert.equal(martin.hp,0);assert.equal(s.stats.kills,1);assert.equal(s.player.hp,100);
  assert.equal(s.pickups.filter(p=>p.dropped).length,1);
  reviver.interrupted=false;g._attack(reviver,s.player,true,5);assert(s.player.hp<100);
}
{
  const g=scene('mother','mother'),s=g.state,[a,b]=s.enemies,n=s.stats.totalEnemies;
  for(let i=0;i<4;i++)assert(g._summon(a));assert(!g._summon(a));
  assert(g._summon(b));assert(g._summon(b));assert(!g._summon(b));assert.equal(s.stats.totalEnemies,n+6);
}
{
  const g=scene('knight'),s=g.state,[knight]=s.enemies,p=s.player;
  Object.assign(knight,{x:p.x,y:p.y-1});p.weapon=1;g._fire();
  assert.equal(knight.maxHp-knight.hp,Model.WEAPONS[1].damage);
  p.berserk=true;p.weaponCooldown=0;g._fire();assert.equal(knight.maxHp-knight.hp,Model.WEAPONS[1].damage*5);
}
console.log('Easy v4 import, corrupt saves, timed door, weapons, cores, rivalry, revival and summoning OK');


{
  const g=new Model({level:'E2M2'}),s=g.state;
  const belt=s.layout.sectors.find(r=>r.kind==='belt'),press=s.layout.sectors.find(r=>r.kind==='press');
  const start={x:belt.x+2.5,y:belt.y+2.5};
  place(g,start);g._mechanisms(.1);assert(s.player.x>start.x);
  place(g,s.layout.stations.find(r=>r.kind==='plate'));g._mechanisms(.01);
  assert(s.objectives.plate);
  place(g,start);
  for(let i=0;i<60;i++){
    s.time+=.1;g._mechanisms(.1);
    assert.equal(g.ceilingAt(press.x,press.y),3.65);
    assert.equal(s.player.x,start.x);
  }
  restore(g);
}
for(const level of levels){
  const g=new Model({level:level.id}),s=g.state;
  // A short live sample catches bad runtime data that is absent at spawn.
  for(let i=0;i<125;i++){
    g.step(.04,{forward:i<68?1:0,turn:i>75?.025:0,fire:i%9===0});
    g.consumeEvents();
  }
  assert.equal(s.phase,'playing',level.id+' five-second sample');
  assert(s.stats.shots>0&&s.player.walkDistance>1);
  restore(g);
}
console.log('Emergency stop and five seconds of live movement/fire on each map OK');
