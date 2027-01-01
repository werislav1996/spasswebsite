'use strict';
const assert=require('node:assert/strict');
require('../tedoom/campaign');
require('../tedoom/maps');
const Model=require('../tedoom/model');
function tick(g,n){for(let i=0;i<n;i++)g.step(.05);}
function isolated(g){
  assert.equal(g.exportCheckpoint(),null);
  assert.equal(g.exportCheckpoint(true),null);
  assert.equal(g.restartCheckpoint(),false);
  assert.equal(g.nextMission(),false);
  assert.equal(g.state.next,null);
  assert.deepEqual(g.state.campaign.completed,[]);
}

// Wipe successive waves to exercise rotation of spawn sites and bounded costs.
for(const difficulty of Object.keys(Model.skills)){
  const game=new Model({mode:'survival',difficulty,seed:150});
  const s=game.state,p=s.player;
  assert.equal(s.arena.wave,1);
  assert(!s.layout.bowl);
  isolated(game);
  for(let wave=1;wave<=24;wave++){
    assert.equal(s.arena.wave,wave);
    assert.equal(s.arena.countdown,0);
    assert.equal(s.phase,'playing');
    assert(s.enemies.length>=5&&s.enemies.length<=16);
    assert.equal(s.pickups.length,4);
    const dist=game._flowField();
    for(const obj of [...s.enemies,...s.pickups,...s.decor,...s.barrels]){
      assert(game.isWalkable(obj.x,obj.y,obj.radius||.2),obj.id);
      assert(dist[(obj.y|0)*s.map.width+(obj.x|0)]>=0,'spawn accessible '+obj.id);
    }
    const before=s.arena.score;
    p.hp=50;p.armor=0;p.ammo.food=0;
    for(const e of s.enemies){
      assert(e.active&&Math.hypot(e.x-p.x,e.y-p.y)>=5);
      game._damageEnemy(e,e.maxHp);
    }
    game.step(.05);
    assert(s.arena.score>before&&s.arena.countdown>0);
    assert(p.ammo.food&&p.armor&&p.hp>50);
    assert.equal(s.stats.kills,s.stats.totalEnemies);
    const {x,y}=s.enemies[wave%s.enemies.length];
    Object.assign(p,{x,y,z:game.floorAt(x,y)});
    while(s.arena.countdown>0)game.step(.05);
  }
  assert.deepEqual(p.owned.slice().sort(),[1,2,3,4,5,6,7,8,9]);
  isolated(game);
  game._hurt(9999,p.x,p.y);
  assert.equal(s.phase,'dead');
  const finalScore=s.arena.score;
  tick(game,120);assert.equal(s.arena.score,finalScore);
}
console.log('Survival: 120 waves, spawn clearance, restocking, unlocks and scoring OK');

for(const difficulty of Object.keys(Model.skills)){
  const game=new Model({mode:'rush',difficulty,unlimited:true});
  const s=game.state;
  for(const [i,form] of ['reactor','heart','cannon'].entries()){
    isolated(game);
    assert.equal(s.arena.wave,i+1);
    assert.equal(s.levelId,'E'+(i+1)+'M8');
    assert.equal(s.enemies.length,1);
    const [boss]=s.enemies,p=s.player;
    assert(s.bossActive&&boss.active&&boss.bossForm===form);
    assert(game.isWalkable(p.x,p.y)&&!game.hazardAt(p.x,p.y));
    assert(game.lineClear(p.x,p.y,boss.x,boss.y));
    assert(p.hp>=100&&p.ammo.food===42&&p.unlimited);
    assert(!s.layout.bowl);
    const cores=s.barrels.filter(b=>b.core);
    assert.equal(cores.length,[0,2,3][i]);
    for(const core of cores)game._damageBarrel(core,999);
    game._damageEnemy(boss,boss.maxHp);
    assert(boss.finisherReady);
    game.step(.05);
    assert.equal(s.bossAdds,2);
    // Step to an accessible side of the exhausted boss and finish it via input.
    const c=[0,Math.PI/2,Math.PI,3*Math.PI/2].map(angle=>({
      x:boss.x-Math.cos(angle),y:boss.y-Math.sin(angle),angle
    })).find(v=>game.isWalkable(v.x,v.y)&&Math.abs(game.floorAt(v.x,v.y)-boss.z)<.25);
    assert(c);
    Object.assign(p,c,{z:game.floorAt(c.x,c.y)});
    game.step(.05,{finish:true});
    assert(s.finisher?.boss);
    tick(game,46);
    assert.equal(s.stats.finishers,i+1);
    assert(s.arena.score>0);
    if(i<2){
      assert(s.arena.countdown>0);
      tick(game,41);
      assert.equal(s.phase,'playing');
    }
  }
  assert.equal(s.phase,'won');
  isolated(game);
}
console.log('Boss rush: three boss forms, cores, reinforcements, finishers and result OK');

// The ordinary campaign cannot acquire arena state via an imported checkpoint.
{
  const g=new Model(),cp=g.exportCheckpoint(true);
  cp.snapshot.state.arena={mode:'survival'};
  assert(!g.importCheckpoint(cp));
}
for(const difficulty of ['ultra','nightmare']){
  const g=new Model({level:'E1M1',difficulty}),s=g.state;
  const e=s.enemies.find(e=>e.type==='martin');
  const id=e.id;
  g._damageEnemy(e,999);e.deadTime=14.91;
  g.step(.05);assert.equal(e.hp,0);
  const cp=g.exportCheckpoint(true);
  const restored=new Model();assert(restored.importCheckpoint(cp));
  const state=restored.state;
  const target=()=>state.enemies.find(v=>v.id===id);
  const oldPlayer={...state.player};
  Object.assign(state.player,{x:e.x+.5,y:e.y,z:e.z});
  tick(restored,4);assert.equal(target().hp,0,'too close');
  Object.assign(state.player,oldPlayer);
  tick(restored,2);
  if(difficulty==='nightmare'){
    assert(target().hp>0);
    const loot=state.pickups.length;
    restored._damageEnemy(target(),999);
    assert.equal(state.stats.kills,1);assert.equal(state.pickups.length,loot);
    target().deadTime=16;
    tick(restored,1);assert(target().hp>0);
    assert(new Model().importCheckpoint(restored.exportCheckpoint(true)));
  }else assert.equal(target().hp,0);
}
console.log('Nightmare: delayed revival, safe distance, no extra kill/loot and checkpoint OK');
