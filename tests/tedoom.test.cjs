'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),zlib=require('node:zlib');
require('../tedoom/campaign.js');
require('../tedoom/maps.js');
const Model=require('../tedoom/model.js');
const levels=Model.LEVELS,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
assert.equal(levels.length,36);
assert.equal(new Set(levels.map(m=>m.id)).size,36);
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
    for(const e of s.enemies){types.add(e.type);assert(Model.ENEMY[e.type]);
      assert.notEqual(e.face,'ted');assert(!/\bTED\b|SAUGER|DOSENSEELE|WACHKATZE/.test(e.label));
    }
    for(const a of s.pickups)items.add(a.type);
    for(const p of s.layout.pads)assert.equal(s.layout.pads.filter(v=>v.pair===p.pair).length,2);
    restore(g);checks++;
    if(difficulty==='normal')plans.add(JSON.stringify(s.map.tiles));
  }
  assert(sizes.at(-1)>sizes[0],m.id+' difficulty');
}
assert.equal(plans.size,36);assert.equal(types.size,22);
for(const name of ['super','shotgun','launcher','plasmaGun','gatling','bfg','chainsaw','visor','invuln','invisible','berserk','mega','backpack','suit','scanner'])assert(items.has(name),name);
console.log(checks+' map/skill spawns and save round trips, '+plans.size+' layouts');
// Check the new architecture independently of the campaign solver, including
// the v5 door list saved before the optional return passages were added.
let shutters=0;
for(const m of levels){
  const g=new Model({level:m.id}),s=g.state,{hall,gallery,passage}=s.layout;
  assert(s.decor.some(d=>d.monument&&d.type===hall.feature),m.id+' landmark');
  for(const d of s.decor.filter(d=>d.scene))assert.equal(s.map.tiles[d.y|0][d.x|0],0,m.id+' scenery '+d.type);
  assert(Math.abs(g.floorAt(gallery.x,gallery.y))>=.79,m.id+' gallery stairs');
  const {x,y,dx,dy}=s.layout.trail;
  assert(s.doors.some(d=>d.hidden&&d.seam&&d.x===x&&d.y===y));
  for(const n of [1,2])assert.equal(s.map.tiles[y+n*dy][x+n*dx],0,m.id+" secret approach");
  const door=s.doors.at(-1);
  if(door?.id==='passage'){
    shutters++;
    assert(door.locked&&s.layout.tasks.includes(door.requires),m.id+' passage trigger');
    const old=g.exportCheckpoint(true);
    old.snapshot.state.doors.pop();
    const loaded=new Model();
    assert(loaded.importCheckpoint(old),m.id+' pre-expansion save');
    assert(loaded.state.doors.at(-1).locked);
    s.objectives[door.requires]=true;
    g._refreshObjectives();
    assert(door.targetOpen&&!door.locked);
    door.open=1;
  }
  for(const [i,a] of passage.entries()){
    assert(g.isWalkable(a.x,a.y),m.id+' passage '+i);
    if(!i)continue;
    const b=passage[i-1];
    assert(g.canStep(a.x,a.y,b.x,b.y)&&g.canStep(b.x,b.y,a.x,a.y),m.id+' passage step '+i);
  }
}
assert.equal(shutters,9);
console.log('36 landmarks, galleries and two-way passages, 9 legacy shutter upgrades OK');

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
    for(const a of [...s.pickups,...l.pads,...s.enemies,...s.barrels,...l.stations,l.gallery,...l.passage,l.bowl]){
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
  assert.equal(g.state.levelId,'E4M8');assert(!g.advanceLevel());assert.equal(visited.length,explore?36:32);
  console.log('Route OK',visited.join(' '));
}
// Episode four appends to the v5 campaign. Preserve old Titan checkpoints
// without allowing invalid next-level IDs on any other mission.
{
  const previous=new Model({level:'E3M8'}).exportCheckpoint(true);
  previous.snapshot.state.next=null;
  const g=new Model();assert(g.importCheckpoint(previous));assert.equal(g.state.next,'E4M1');
  const wrong=new Model({level:'E4M1'}).exportCheckpoint(true);
  wrong.snapshot.state.next=null;assert(!g.importCheckpoint(wrong));
  // Even when every other door opens, each colour still bars the crown guard.
  const guard=new Model({level:'E4M7'});
  const {doors,layout}=guard.state;
  for(const key of ['key','blue','yellow']){
    for(const door of doors)door.open=door.requires===key||door.hidden?0:1;
    assert(!flood(guard,layout.spawn)(layout.bowl),'bypass of '+key+' gate');
  }
  const pair=new Model({level:'E4M4'}).state;
  assert.equal(pair.layout.pads.length,4);
  assert.equal(pair.layout.stations.length,2);
  assert(pair.layout.secretExit);
  const finale=new Model({level:'E4M8'}).state;
  assert.equal(finale.bossName,'ASCHE-LARA');
  assert.equal(finale.barrels.filter(b=>b.core).length,3);
  assert.equal(finale.next,null);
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
for(const level of ['E2M8','E3M8','E4M8']){
  const g=new Model({level}),s=g.state,boss=s.enemies.find(a=>a.type==='boss');
  g._damageEnemy(boss,99999);assert.equal(boss.hp,boss.maxHp);
  place(g,boss);g._updateProgress();g._damageEnemy(boss,99999);
  assert(boss.hp>boss.maxHp/3);assert(!boss.finisherReady);assert(!s.objectives.boss);
  g._updateProgress();restore(g);
}
// TEDOOM_BOSS_LESSONS. Keep real sight lines, projectile heights, cores and columns.
// The other actors stay on their maps but cannot start an unrelated attack.
function duel(level,previous=0){
  const g=new Model({level,pistol:true}),s=g.state,b=s.enemies.find(e=>e.type==='boss');
  assert.equal(g.bossHint(b),'');
  for(const e of s.enemies)if(e!==b)e.frozen=true;
  const face=(x,y,px,py)=>{
    assert(g.isWalkable(x,y,b.radius)&&g.isWalkable(px,py,.22),level+' duel');
    Object.assign(b,{x,y,z:g.floorAt(x,y),attackCooldown:0,state:'idle',attackCount:previous});
    place(g,{x:px,y:py},Math.atan2(y-py,x-px));g._updateProgress();assert(s.bossActive);
  };
  face(b.x,b.y,b.x+4,b.y);
  function windup(){
    g._updateEnemies(.01);assert.equal(b.state,'windup',level+' sight line');
  }
  function release(){
    for(let n=0;n<60&&b.state==='windup';n++)g._updateEnemies(.05);
    assert.notEqual(b.state,'windup');
  }
  return {g,s,b,face,windup,release};
}
const pairs=[
  ['E1M1','E1M8','reactor',/FEUERFÄCHER/,'fireball',3],
  ['E2M1','E2M8','heart',/SALVE/,'baronBall',2],
  ['E3M3','E3M8','cannon',/ZWEI FÄCHER/,'fireball',5]
];
assert.deepEqual(levels.filter(m=>m.boss!=null).map(m=>m.id),[...pairs.flatMap(pair=>pair.slice(0,2)),'E4M8']);
for(const [early,final,form,hint,shot,count] of pairs){
  const {g,s,b,windup,release}=duel(early),arena=duel(final);
  assert.equal(b.id,'turbo_lara');assert.equal(b.bossForm,form);assert.equal(arena.b.bossForm,form);
  windup();arena.windup();assert.match(g.bossHint(b),hint);
  assert(b.windupDuration>arena.b.windupDuration);
  const saved=restore(g);assert.match(saved.bossHint(saved.state.enemies.find(e=>e.type==='boss')),hint);
  release();assert.equal(s.projectiles.filter(p=>p.type===shot).length,count);
  for(let n=0;n<25&&b.state==='burst';n++)g._updateEnemies(.05);
  assert.equal(b.state,'recover');assert(b.timer>=1);assert.match(g.bossHint(b),/ZURÜCK/);
  const normal=duel(early,3);normal.windup();assert.equal(normal.g.bossHint(normal.b),'');
  assert.equal(normal.b.windupDuration,arena.b.windupDuration);
}
{
  const {g,s,b,windup,release}=duel('E3M3',2);windup();
  assert.match(g.bossHint(b),/ANSTURM/);release();assert.equal(b.state,'attack');
  for(let i=0;i<24;i++){g._movePlayer(.05,{strafe:1});g._updateEnemies(.05);}
  assert.equal(b.state,'recover');assert(!b.chargeHit);assert.equal(s.player.hp,100);
}
{
  // The rising E1M8 pillar still intercepts the fan and cuts off the follow-up.
  const {g,s,b,face,windup,release}=duel('E1M8');
  const pillar=s.layout.sectors.find(r=>r.kind==='column'),y=pillar.y+1.5;
  s.time=.8;g._mechanisms(0);face(pillar.x-1.5,y,pillar.x+4.5,y);windup();release();
  assert.equal(s.projectiles.length,3);s.time=3.3;g._mechanisms(0);
  assert(g.floorAt(pillar.x,y)>2);
  for(let i=0;i<10;i++){g._updateProjectiles(.05);g._updateEnemies(.05);}
  assert.equal(s.projectiles.length,0);assert.equal(b.state,'recover');assert.equal(s.player.hp,100);
}
{
  // A hit before the signal still deals normal damage. A timed hit cancels only a fan.
  const {g,s,b,windup}=duel('E1M8');windup();g._fire();
  assert.equal(b.state,'windup');assert.equal(b.hp,b.maxHp-Model.WEAPONS[2].damage);
  for(let i=0;i<12;i++)g.step(.05);assert.match(g.bossHint(b),/JETZT · PISTOLE/);
  const copy=restore(g),boss=copy.state.enemies.find(e=>e.type==='boss');
  copy.step(.01,{fire:true});assert.equal(boss.state,'recover');assert(boss.timer>1.5);
  for(let i=0;i<12;i++)copy.step(.05);assert.equal(copy.state.projectiles.length,0);
  const hp=boss.hp;copy.step(.01,{fire:true});assert.equal(boss.hp,hp-Model.WEAPONS[2].damage*1.2);
  const rush=duel('E1M8',2);rush.windup();
  for(let i=0;i<12;i++)rush.g.step(.05);rush.g.step(.01,{fire:true});assert.equal(rush.b.state,'windup');
  rush.release();assert.equal(rush.b.state,'attack');
}
for(const level of ['E2M8','E3M8']){
  const diana=level==='E2M8';
  // Both methods must work independently against every intact core.
  for(const alternative of [false,true]){
    const {g,s,b,face,windup,release}=duel(level,diana?0:2),cores=s.barrels.filter(a=>a.core);
    assert.equal(cores.length,diana?2:3);
    for(const core of cores){
      assert.equal(core.hp,core.maxHp);
      face(core.x-4,core.y,core.x+(alternative?1:3),core.y);
      if(!alternative){
        for(let n=0;n<3;n++){s.player.weaponCooldown=0;g._fire();}
      }else{
        windup();assert.match(g.bossHint(b),diana?/AKKU/:/SIEGEL/);release();
        if(diana){
          assert.equal(b.state,'burst');g._updateEnemies(.05);g._updateEnemies(.05);
          assert.equal(s.projectiles.filter(p=>p.type==='cacoBall').length,1);
          for(let i=0;i<18;i++)g._updateProjectiles(.05);
        }else{
          assert.equal(b.state,'attack');
          for(let i=0;i<20&&b.state==='attack';i++)g._updateEnemies(.05);
          assert(!b.chargeHit);assert.equal(b.state,'recover');assert.equal(b.timer,1.6);
        }
      }
      assert.equal(core.hp,0,level+' '+core.id+' alternative '+alternative);assert(core.exploded);
      assert(!s.objectives.boss);restore(g);
    }
    g._damageEnemy(b,b.hp);assert(b.finisherReady);assert.equal(g.bossHint(b),'');
    assert(approach(g,b,()=>true));assert(g.startFinisher());g._updateFinisher(2.3);assert(s.objectives.boss);
  }
}
{
  const {g,s,b,windup}=duel('E4M8');
  assert.equal(b.label,'ASCHE-LARA');assert(b.crowned);
  const cores=s.barrels.filter(a=>a.core);
  assert.equal(cores.length,3);
  windup();
  for(let i=0;i<12;i++)g.step(.05);
  assert.match(g.bossHint(b),/JETZT · PISTOLE/);
  g.step(.01,{fire:true});
  assert.equal(b.state,'recover');
  g.releaseFire();
  const saved=restore(g);
  assert(saved.state.enemies.find(e=>e.type==='boss').crowned);
  for(const core of cores)g._damageBarrel(core,100);
  g._damageEnemy(b,b.hp);
  assert(b.finisherReady);
  assert(approach(g,b,()=>true));assert(g.startFinisher());g._updateFinisher(2.3);
  assert(s.objectives.boss);assert.equal(s.next,null);
}
console.log('3 early lessons, 4 arena counters, all 8 cores and finishers OK');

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

// Test fixtures only. No changes to the campaign maps or weapon definitions.
function toxinDoor(open){
  const g=new Model({level:'E1M1',seed:101}),s=g.state,p=s.player;
  const d=s.doors.find(a=>a.id==='carrot_entry'),b=s.barrels[0],enemy=s.enemies[0];
  d.open=open;place(g,{x:24,y:34.5},Math.PI);
  for(const obj of [b,enemy])Object.assign(obj,{x:20.5,y:34.5,z:0});
  s.enemies=[];s.barrels=[b];
  return {g,s,p,d,b,enemy};
}
function plasma(g,extra={}){
  const bullet={type:'plasma',owner:'player',x:24,y:34.5,z:.78,vx:-15,vy:0,vz:0,
    radius:.1,life:2.2,damage:18,...extra};
  g.state.projectiles=[bullet];
  for(let i=0;i<20;i++)g._updateProjectiles(1/60);
  return g.consumeEvents().find(e=>e.type==='plasmaHit');
}
for(const open of [0,.25,.4,.6,.84,.85,1]){
  const {g,p,d,b}=toxinDoor(open);
  const free=open>=.4;
  assert.equal(g.isSolid(d.x,d.y),open<.85);
  assert.equal(g.lineClear(p.x,p.y,b.x,b.y),open>=.85);
  // At 25% the thin downward ray to the middle of the barrel clears
  // the entrance at z=.591. A horizontal plasma ball needs .88.
  assert.equal(g._shotTarget(p.angle,24)===b,open>=.25);
  assert.equal(plasma(g).hit,free);assert.equal(b.hp,free?6:24);
  // Let the real launcher select the pitch too, with touch assist enabled.
  b.hp=24;g._launchPlayerProjectile(6,true);
  for(let i=0;i<20;i++)g._updateProjectiles(1/60);
  assert.equal(b.hp,free?6:24);g.consumeEvents();
  b.hp=24;Object.assign(b,{x:24});
  assert.equal(plasma(g,{x:20.5,vx:15}).hit,free);
  assert.equal(b.hp,free?6:24);
}
{
  const {g,s,p,d,b}=toxinDoor(.4);
  // Slopes clear the near face but cross the moving edge before leaving.
  const clear=(a,b,r=0)=>g._verticalClear(24,34.2,a,20.5,34.7,b,r);
  assert(clear(.3,1.1));assert(!clear(.3,1.1,.1));assert(!clear(.3,1.4));
  assert(!g._verticalClear(20.5,34.7,1.4,24,34.2,.3));
  const hit=g._gridHit(24,34.2,.3,20.5,34.7,1.4);
  assert(Math.abs(hit.t-(1.04-.3)/1.1)<1e-8);
  assert(!plasma(g,{z:.3,vz:4}).hit);assert.equal(b.hp,24);
  assert(!plasma(g,{y:34.01}).hit); // glancing hit on the jamb
  assert(!plasma(g,{z:1,vz:12}).hit);assert(!plasma(g,{z:.55,vz:-6}).hit);
  d.sunken=true;d.open=.4;
  assert(clear(2,2));assert(!clear(2.2,1.38));assert(!clear(.78,.78));
  d.open=.72;assert(clear(.78,.78));assert(!clear(.78,.78,.1));
  d.open=.8;assert(plasma(g).hit);
  // A second door crops the opposite edge. Both must admit the entire shot.
  s.doors.push({...d,id:'second',x:22,sunken:false,open:.4});g._indexDoors();
  assert(clear(.78,.78,.1));assert(!clear(.4,.4));assert(!clear(1.2,1.2));
  s.doors.at(-1).open=.2;
  assert(!clear(.78,.78));assert.equal(g._shotTarget(p.angle,24,.04),null);
  assert(!plasma(g).hit);
}
{
  const {g,s,p,d,b,enemy}=toxinDoor(.25);
  s.enemies=[enemy];s.barrels=[];
  assert.equal(g._shotTarget(p.angle,24,.04),null); // only feet visible
  g._fire(true);assert.equal(enemy.hp,enemy.maxHp);
  g._projectile(enemy,'carrot');g._updateProjectiles(1);assert.equal(p.hp,100);
  g._explode(22.2,p.y,40,3,'explosion',.9);assert.equal(enemy.hp,enemy.maxHp);
  d.open=.4;assert.equal(g._shotTarget(p.angle,24),enemy);
  p.weaponCooldown=0;g._fire(true);assert.equal(enemy.hp,enemy.maxHp-Model.WEAPONS[2].damage);
  const beforeBlast=enemy.hp;
  g._explode(22.2,p.y,40,3,'explosion',.9);assert(enemy.hp<beforeBlast);
  p.invulnerable=0;const hp=p.hp;g._projectile(enemy,'carrot');g._updateProjectiles(1);assert(p.hp<hp);
  d.sunken=true;d.open=.62;
  assert(!g._verticalClear(p.x,p.y,.78,enemy.x,enemy.y,g._aimZ(enemy)));
  assert.equal(g._shotTarget(p.angle,24,.04),enemy); // upper torso over the sill
  d.open=1;s.barrels=[b];b.x=22.7;
  assert.equal(g._shotTarget(p.angle,24),b);assert(plasma(g).hit);assert.equal(b.hp,6);
  s.map.tiles[34][23]=1;assert.equal(g._shotTarget(p.angle,24),null);assert(!plasma(g).hit);
}
{
  const {g,s,p,d,b,enemy}=toxinDoor(0);
  assert(g._verticalClear(24,34.5,.78,22,34.5,.78));
  assert(g._verticalClear(22,34.5,.78,24,34.5,.78));
  p.x=23;assert(g.use());
  let firstHit;
  for(let i=0;i<50;i++){
    g.step(1/60);b.hp=24;
    const hit=plasma(g).hit;
    assert.equal(hit,d.open*2.6>=.88);
    if(hit&&!firstHit)firstHit=d.open;
  }
  assert(firstHit<.4);assert.equal(d.open,1);
  Object.assign(d,{targetOpen:false,open:.5,locked:true,requires:'key'});
  p.x=22.25;Object.assign(s.layout.switch,{x:20.8,y:p.y});
  const key=s.pickups.find(a=>a.type==='key');Object.assign(key,{x:21.85,y:p.y});
  s.enemies=[Object.assign(enemy,{x:20.8,state:'stagger',staggerTime:1})];
  assert.equal(g.finisherTarget(),null);assert(!g.use());g._pickupItems();
  assert(!s.objectives.switch&&!key.taken&&!s.objectives.key&&d.locked&&!d.targetOpen);
}
{
  const g=new Model({level:'E1M6'}),s=g.state;
  // No diagonal pinhole between the locked power gate and the adjoining wall.
  for(const [a,b] of [[[32.5,43.5],[33.5,44.5]],[[33.5,44.5],[32.5,43.5]]]){
    assert(!g.lineClear(...a,...b));assert(!g._verticalClear(...a,.6,...b,.6));
  }
  s.enemies=[];s.barrels=[Object.assign(s.barrels[0],{x:33.5,y:44.5})];
  assert(!plasma(g,{x:32.5,y:43.5,z:.6,vx:10,vy:10}).hit);
}
{
  const g=new Model({level:'E1M2'}),s=g.state,d=s.doors.find(a=>a.timed),x=d.x+.5,y=d.y+.5;
  const guard=s.enemies[0];s.enemies=[guard];s.barrels=[];
  Object.assign(d,{open:1,hold:0,targetOpen:true});
  Object.assign(guard,{x,y:y+.99});g._mechanisms(.05);assert.equal(d.open,1);
  guard.x=x+4;place(g,{x,y:y-.99});g._mechanisms(.6);assert.equal(d.open,1);
  place(g,{x,y:y+2});g._mechanisms(.9/1.3);assert(d.open>.09&&d.open<.11);
  assert(!g._verticalClear(x,y-2,.78,x,y+2,.78));
  // A ball already inside the cell is caught when the timed door descends.
  d.open=.37;d.hold=0;g._mechanisms(.05);
  const impact=plasma(g,{x,y,vx:0,vy:-15});
  assert(!impact.hit);assert.equal(impact.y,y);
}
console.log('Door apertures, first impacts, sight, blast, access and closing gate OK');

// A shot lands on the first simulation frame at or after its deadline. Count
// actual departures, not trigger presses, charge starts or rocket sound cues.
function arm(g,slot){
  Object.assign(g.state.player,{god:20,owned:[1,2,3,4,5,6,7,8,9],weapon:slot,ammo:{...Model.AMMO_CAPS}});
}
function sustainedFire(slot,frames){
  const g=new Model({level:'E1M1',seed:101}),s=g.state,p=s.player,spec=Model.WEAPONS[slot];
  s.enemies=[];s.barrels=[];arm(g,slot);
  let first,chargedAt,launched=0,paid=0;
  const label=spec.name+' '+frames.join('/');
  for(let i=0;s.time<6-1e-8;i++){
    const before=s.time,dt=Math.min(frames[i%frames.length],6-before);
    g.step(dt,{fire:true});
    const events=g.consumeEvents(),shots=events.filter(e=>e.type==='shot'||e.type==='melee');
    assert(shots.length<=1,label);
    const due=t=>assert(before<t+1e-7&&t<=s.time+1e-7,label+' due '+t+' at '+s.time);
    if(slot===7?events.some(e=>e.type==='bfgCharge'):shots.length){
      if(!paid){assert.equal(i,0);first=s.time;}
      due(first+paid*spec.interval);paid++;
      if(slot===7){chargedAt=s.time;assert.equal(p.chargeTime,.60);assert.equal(shots.length,0);}
    }
    if(shots.length){
      launched++;assert.equal(shots[0].weapon,slot);assert.equal(p.lastShotTime,s.time);
      assert.equal(p.fireAnim,spec.animation);
      if(slot===7)due(chargedAt+.60);
    }
    assert.equal(s.stats.shots,launched);assert.equal(s.stats.hits,0);
    if(spec.pool)assert.equal(p.ammo[spec.pool],Model.AMMO_CAPS[spec.pool]-paid*(spec.cost||1));
  }
  assert.equal(launched,[0,13,20,7,6,60,38,3,50,4][slot],label);
  if(slot===7){assert.equal(paid,4);assert.equal(p.ammo.energy,40);assert(p.chargeTime>0);}
}
for(let slot=1;slot<=9;slot++){
  for(const hz of [20,30,45,60,90,120,144])sustainedFire(slot,[1/hz]);
  sustainedFire(slot,[1/144,1/30,1/45,1/20,1/90]);
  sustainedFire(slot,[1/60,1/90,.18,1/30,1/120,1/45,1/60,1/60]);
}
for(const interrupt of ['none','release','pause','change','empty','finisher','load']){
  const g=new Model({seed:101});arm(g,5);
  const fire=dt=>g.step(dt,{fire:true});
  for(let i=0;i<3;i++)fire(.04);
  const p=g.state.player;
  assert.equal(g.state.stats.shots,1);assert(Math.abs(p.weaponCooldown-.02)<1e-7);
  if(interrupt==='release')g.step(.01);
  if(interrupt==='pause')g.resetMotion();
  if(interrupt==='change')assert(g.selectWeapon(6));
  if(interrupt==='empty'){
    p.ammo.mouse=0;fire(.04);assert(g.consumeEvents().some(e=>e.type==='empty'));
    p.ammo.mouse=3;
  }
  if(interrupt==='finisher'){
    const actor=g.state.enemies.find(e=>!e.flying&&e.type!=='boss');
    Object.assign(actor,{x:p.x,y:p.y-1,z:p.z,state:'stagger',staggerTime:2});
    assert(g.startFinisher());while(g.state.finisher)fire(.05);
  }
  if(interrupt==='load')assert(g.importCheckpoint(g.exportCheckpoint(true)));
  if(interrupt!=='none')assert.equal(g.state.player.firing,0,interrupt);
  if(interrupt==='pause')fire(30);
  for(let i=0;i<12&&g.state.stats.shots<2;i++)fire(.04);
  const q=g.state.player;
  assert.equal(g.state.stats.shots,2,interrupt);assert.equal(q.lastShotTime,g.state.time);
  assert(Math.abs(q.weaponCooldown-(interrupt==='none'?.08:Model.WEAPONS[q.weapon].interval))<1e-7,interrupt);
  assert.equal(q.fireAnim,Model.WEAPONS[q.weapon].animation);
}
{
  const g=scene('knight'),s=g.state,p=s.player,e=s.enemies[0];arm(g,8);
  Object.assign(e,{x:p.x,y:p.y-1,attackCooldown:10});
  for(let i=0;i<10;i++)g.step(.04,{fire:true});
  assert.equal(s.stats.shots,4);assert.equal(s.stats.hits,4);
  assert.equal(g.consumeEvents().filter(e=>e.type==='sawHit').length,4);
  assert.equal(e.maxHp-e.hp,4*Model.WEAPONS[8].damage);assert(p.sawActive>0&&p.sawHit>0);
  p.angle+=Math.PI;for(let i=0;i<3;i++)g.step(.04,{fire:true});
  assert.equal(s.stats.shots,5);assert.equal(s.stats.hits,4);assert(p.sawActive>0);assert.equal(p.sawHit,0);
  g.step(.01);assert.equal(p.sawActive,0);
}
console.log('Nine weapons: seven fixed rates, mixed rates, long frames, interruptions and saw contact OK');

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

// Old saves retain combat progress, but must not turn Ted into an enemy.
for(const level of ['E2M5','E2M9','E3M9']){
  const game=new Model({level}),save=game.exportCheckpoint(true);
  const previous=save.snapshot.state.enemies.filter(e=>['cat','vacuum','general','soul','reviver'].includes(e.type));
  assert(previous.length);
  for(const e of previous){e.face='ted';e.label='VIZE-TED';e.hp--;}
  const restored=new Model();assert(restored.importCheckpoint(save));
  for(const old of previous){
    const e=restored.state.enemies.find(a=>a.id===old.id);
    assert.equal(e.hp,old.hp);assert.equal(e.face,Model.ENEMY[e.type].face);
    assert.equal(e.label,game.state.enemies.find(a=>a.id===old.id).label);
  }
}
