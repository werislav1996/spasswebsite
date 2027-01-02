const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const html = readFileSync(join(__dirname,'../bomber-ted.html'),'utf8');
const from = html.indexOf('/* BOMBER TED — deterministic arena simulation.');
assert.ok(from > 0);
const scope = {};
runInNewContext(html.slice(from,html.indexOf('</script>',from)),scope);
const {BomberGame, BOMBER_ARENAS, BOMBER_RULES: rules} = scope;
const w = rules.cols, h = rules.rows, key = (x,y) => y*w+x;
const walls = game => Array.from(game.tiles,t=>Number(t===1)).join('');
const start = seed => new BomberGame({seed}).start({seed,difficulty:['easy','normal','hard'][seed%3]});

test('Five different permanent mazes, all connected after each collapse',()=>{
  const grids=new Set(), topology=new Set();
  for(let i=0;i<5;i++){
    const g=start(i);
    assert.equal(g.arenaName,BOMBER_ARENAS[i]);
    // Use the live explosion code to clear the crates, then remove residual flames.
    const before=walls(g);
    for(let k=0;k<g.tiles.length;k++){
      if(g.tiles[k]!==2)continue;
      const near=[k-w,k+1,k+w,k-1].find(n=>g.tiles[n]===0);
      if(near===undefined)continue;
      g.bombs.push({id:'clear',c:near%w,r:Math.floor(near/w),range:1,owner:'ted',remaining:0});
      g._detonateDue();
      k=-1;
    }
    assert.equal(g.tiles.includes(2),false);
    assert.equal(walls(g),before);
    grids.add(before);
    const degrees=[0,0,0,0,0];
    for(let k=0;k<g.tiles.length;k++){
      const x=k%w,y=Math.floor(k/w);
      if(!i)assert.equal(g.tiles[k],Number(!x||!y||x===w-1||y===h-1||(!(x%2)&&!(y%2))));
      if(!g.tiles[k])degrees[[k-w,k+1,k+w,k-1].filter(n=>g.tiles[n]===0).length]++;
    }
    assert.equal(degrees[1],0,'No permanent dead ends');
    topology.add(degrees.join(','));
    for(const t of [0,...rules.collapseTimes]){
      g.time=t;
      g._updateHazards();
      const centre={x:6.5,y:5.5};
      const open=g.tiles.filter(v=>!v).length;
      assert.equal(g._reachable(centre).cells.length,open,g.arenaName+' at '+t);
      if(t===89)assert.equal(open,3);
    }
  }
  assert.equal(grids.size,5);
  assert.equal(topology.size,5,'Distinct junction/turn profiles');
});

test('All 5 × 50 seeds keep the 3 crate patterns, mirrored loot, 4 safe starts and 2 exits apiece',()=>{
  for(let arena=0;arena<5;arena++){
    const variants=new Set(),layouts=new Set();
    for(let n=0;n<50;n++){
      const seed=arena+n*5,g=start(seed);
      assert.equal(g.arenaName,BOMBER_ARENAS[arena]);
      variants.add(g.mapPattern); layouts.add(walls(g));
      const loot={bomb:0,fire:0,speed:0};
      for(const [k,kind] of g._hiddenItems){
        loot[kind]++;
        assert.equal(g.tiles[k],2);
        const x=k%w,y=Math.floor(k/w);
        for(const j of [key(w-1-x,y),key(x,h-1-y)])assert.equal(g._hiddenItems.get(j),kind);
      }
      assert.deepEqual(loot,{bomb:4,fire:8,speed:4});
      assert.equal(g.tiles.filter(v=>v===2).length,[32,34,36][g.mapPattern]);
      for(const u of g.units){
        const {c,r}=u.spawn,dx=c===1?1:-1,dy=r===1?1:-1;
        const pred=g._predict(4,{id:'opening',c,r,remaining:rules.fuse,range:4,owner:u.id});
        for(const [x,y] of [[c+2*dx,r+dy],[c+dx,r+2*dy]]){
          const target=key(x,y),path=g._timedPath(u,pred,{target,horizon:2});
          assert.ok(path&&path.arrival<rules.fuse);
          assert.equal(path.path[1],key(x===c+dx?c:c+dx,y===r+dy?r:r+dy));
          assert.ok(g._safeWindow(pred,target,path.arrival,3.25));
        }
      }
    }
    assert.equal(variants.size,3);assert.equal(layouts.size,1);
  }
});

test('Bot escape and live chain explosions match predictions for 50 seeds per maze',()=>{
  for(let seed=0;seed<250;seed++){
    const g=start(seed);g.phase='playing';
    const u=g.units[seed%4],{c,r}=u.spawn;
    u.range=1+seed%3;
    assert.ok(g._placeBomb(u));
    g._thinkAI(u);
    assert.equal(u._ai.kind,'escape');
    assert.ok(u._ai.path.length);
    // Follow the actual assigned route to the refuge before the opening blast.
    for(let i=0;i<120;i++){g._followAI(u,1/60);g.time+=1/60;}
    const pred=g._predict(4);
    for(const k of g._bodyCells(u))assert.ok(g._safeWindow(pred,k,2,3.25));
    // Challenge a different corridor and both sides of a crate with three fuses.
    const free=Array.from(g.tiles.keys()).filter(k=>!g.tiles[k]&&k!==key(c,r));
    for(let i=0;i<3;i++){
      const k=free.splice(Math.floor(g._rng()*free.length),1)[0];
      g.bombs.push({id:'bomb'+i,owner:'ted',c:k%w,r:Math.floor(k/w),remaining:.5*(i+1),range:4});
    }
    const {danger,bombUntil,crateUntil}=g._predict(4);
    for(let step=1;step<=5;step++){
      const t=step*.5;
      g._ageFlames(.5);
      for(const b of g.bombs)b.remaining-=.5;
      g._detonateDue();
      const burning=new Set(g.flames.map(f=>key(f.c,f.r)));
      const bombs=new Set(g.bombs.map(b=>key(b.c,b.r)));
      for(let k=0;k<g.tiles.length;k++){
        assert.equal(burning.has(k),danger[k].some(([a,b])=>a<=t&&t<b));
        assert.equal(bombs.has(k),bombUntil[k]>t);
        assert.equal(g.tiles[k]===2,crateUntil[k]>t);
      }
    }
  }
});

test('A match visits three different layouts and every layout can be practised',()=>{
  for(let arena=0;arena<5;arena++){
    const g=start(arena),seen=new Set([walls(g)]);
    const practice=new BomberGame().start({mode:'training',seed:17,arena});
    assert.equal(walls(g),walls(practice));
    for(let i=1;i<=3;i++){
      g.phase='playing';g.time=90;g._checkRoundEnd();
      if(i===3)break;
      assert.ok(g.nextRound());seen.add(walls(g));
    }
    assert.equal(seen.size,3);assert.equal(g.phase,'matchOver');
  }
});

function tacticGame(){
  const g=new BomberGame().start({seed:0,difficulty:'normal'});
  g.time=10;g.phase='playing';g._aiForAll=true;
  for(const u of g.units)u._ai.nextThink=Infinity; // Play only the plan under test.
  return g;
}

test('Bots count a straddling rival once and distinguish a cutoff from opening crates',()=>{
  const g=tacticGame(),[ted,martin]=g.units;
  const opening=g._bombValue(3,3,ted);
  assert.equal(opening.crates,2);
  assert.equal(opening.cutoffs,0);
  assert.equal(opening.enemies,0);
  ted.range=2;
  martin.x=2.99;
  assert.equal(g._bombValue(1,1,ted).enemies,1);
  martin.x=3.5;martin.y=2.5;
  const deny=g._bombValue(1,1,ted);
  assert.equal(deny.enemies,0);
  assert.equal(deny.crates,0);
  assert.equal(deny.cutoffs,1);
  Object.defineProperty(g,'_hiddenItems',{get(){throw Error('hidden loot is not visible');}});
  g._thinkAI(ted);
  assert.equal(g.bombs.length,1);
  assert.equal(ted._ai.kind,'escape');
});

test('Bots exploit an accelerated chain only with a real escape and ignore unrelated blasts',()=>{
  for(const open of [false,true]){
    const g=tacticGame(),[ted,martin,diana]=g.units;
    if(open)g.tiles[key(2,2)]=0;
    ted.range=2;
    martin.x=3.5;martin.y=2.99;
    diana.x=10.5;
    for(const [id,c,r,remaining,range] of [['first',1,3,1.8,2],['last',3,1,2.3,3],['elsewhere',9,9,1.8,1]]){
      g.bombs.push({id,c,r,remaining,range,owner:'lara',pass:new Set()});
    }
    const choice=g._bombValue(1,1,ted),pred=choice.forecast;
    assert.equal(choice.chain,true);
    assert.equal(choice.enemies,1);
    assert.equal(choice.crates,2);
    assert.equal(pred.bombUntil[key(3,1)],1.8);
    assert.equal(pred.blast.cells.has(key(10,9)),false);
    assert.equal(g._safeWindow(pred,key(10,9),1.8,2),false);
    g._thinkAI(ted);
    assert.equal(g.bombs.some(b=>b.owner==='ted'),open);
    if(!open)continue;
    assert.equal(ted._ai.kind,'escape');
    for(let i=0;i<140;i++){
      g.update(1/60);
      assert.ok(ted.alive&&g._canStand(ted,ted.x,ted.y));
      for(const k of g._bodyCells(ted))assert.ok(g._safeWindow(pred,k,i/60,(i+1)/60));
      if(i===107){
        assert.equal(g.bombs.length,0);
        assert.ok(!martin.alive&&!diana.alive);
        assert.ok(Array.from(pred.blast.cells).every(k=>g.flames.some(f=>key(f.c,f.r)===k)));
      }
    }
    assert.equal(g.flames.length,0);
    assert.equal(g.tiles[key(3,4)],0);
    assert.equal(g.tiles[key(4,1)],0);
  }
});

test('Martin predicts the relocated chain in fire and rejects a lethal kick',()=>{
  for(const range of [1,2]){
    const g=tacticGame(),[ted,martin]=g.units;
    ted.x=9.5;ted.y=3.5;
    g.bombs.push({id:'kick',owner:'ted',c:10,r:1,range,remaining:.7,pass:new Set()},
                 {id:'relay',owner:'lara',c:9,r:2,range:1,remaining:2,pass:new Set()});
    g.flames.push({c:9,r:1,remaining:.2,owners:['lara']});
    const pred=g._predict(4,null,{id:'kick',c:9,r:1});
    assert.equal(pred.bombUntil[key(9,2)],0);
    assert.ok(pred.blast.cells.has(key(9,3)));
    const path=g._tryAIKick(martin,g._predict(4),true);
    assert.equal(Boolean(path),range===1);
    assert.equal(martin.specialReady,range!==1);
    if(!path){assert.equal(g.bombs[0].c,10);continue;}
    assert.equal(g.bombs[0].c,9);
    assert.equal(g.bombs[0].remaining,0);
    g.update(1/60);
    assert.ok(martin.alive&&!ted.alive);
    assert.deepEqual(new Set(g.flames.map(f=>key(f.c,f.r))),new Set(pred.blast.cells));
  }
});

test('An off-centre bot cannot outrun a flame still touching its trailing edge',()=>{
  const g=tacticGame(),u=g.units[0];
  u.x=2.99;
  g.bombs.push({id:'edge',owner:'lara',c:1,r:1,range:1,remaining:1/60,pass:new Set()});
  const pred=g._predict();
  assert.ok(g._safeWindow(pred,key(3,1),0,1));
  assert.equal(g._timedPath(u,pred),null);
  g.update(1/60);
  assert.equal(u.alive,false);
});

const tick=1/60;
function training(character='ted',events=[],drill='',seed=0){
  return new BomberGame({seed,onEvent:e=>events.push(e)})
    .start({mode:'training',seed,arena:seed%5,character,drill});
}
function walk(g,ticks,x=0,y=0){
  for(let i=0;i<ticks;i++)g.update(tick,{x,y});
}
function near(actual,expected){assert.ok(Math.abs(actual-expected)<1e-6,actual+' ≠ '+expected);}
function placed(id,c,r,remaining=2.5,range=1){
  return {id,c,r,remaining,range,owner:'ted',pass:new Set()};
}

test('Both axes, all corners and 15 layouts: 18 and 19 steps escape without sliding or extra distance',()=>{
  for(const ticks of [17,18,19])for(const vertical of [false,true]){
    let survivors=0;
    for(let seed=0;seed<15;seed++)for(const [character,h,v] of
      [['ted',1,1],['martin',-1,1],['diana',-1,-1],['lara',1,-1]]){
      const g=training(character,[], '',seed),u=g.player;
      const along=vertical?'y':'x',across=vertical?'x':'y',sign=vertical?v:h;
      assert.ok(g.placeBomb());
      const pred=g._predict(4);
      walk(g,ticks,vertical?0:h,vertical?v:0);
      const corner=u[along]+sign*(2-ticks*.08);
      for(let i=0;i<20;i++){
        const before=u[along],side=u[across],phase=u.walkPhase;
        walk(g,1,vertical?h:0,vertical?0:v);
        const distance=Math.abs(u[along]-before)+Math.abs(u[across]-side);
        assert.ok((u[along]-before)*sign>=-1e-7);
        assert.ok(distance<=.08+1e-7&&g._canStand(u,u.x,u.y));
        near(u.walkPhase-phase,distance*6);
        if(ticks>=18&&u[across]!==side)near(u[along],corner);
      }
      if(ticks>=18){
        near(u[along],corner);
        for(const k of g._bodyCells(u))assert.ok(g._safeWindow(pred,k,2.5,3));
      }
      walk(g,157-ticks);
      assert.equal(g.flames.length,0);
      survivors+=Number(u.alive);
    }
    assert.equal(survivors,ticks===17?0:60);
  }
});

test('Short turn buffer scales with actual speed, prefers a free side and ignores stale facing',()=>{
  for(const [speed,sprint,ticks,assist] of [[4,false,22,false],[4,false,23,true],
    [4.4,false,20,true],[4.8,false,18,true],[4.8,true,12,false],[4.8,true,13,true]]){
    const g=training(),u=g.player;
    u.speed=speed;if(sprint)assert.ok(g.useAbility());
    walk(g,ticks,1);const x=u.x;walk(g,1,0,1);
    assert.equal(u.x>x,assist);
    if(assist){assert.equal(u.dir,'down');assert.equal(u.moveDir.name,'right');}
    else near(u.x,x);
  }
  const g=training(),u=g.player;
  g.tiles[key(2,2)]=0;walk(g,18,1);walk(g,20,0,1);
  near(u.x,2.5);assert.ok(u.y>2.5);
  for(const cancel of ['stop','pause','reverse','restart']){
    const g=training(),u=g.player;
    walk(g,18,1);walk(g,1,0,1);assert.ok(u.turn);
    if(cancel==='stop')walk(g,1);
    if(cancel==='pause')g.cancelTurn();
    if(cancel==='reverse')walk(g,1,-1);
    if(cancel==='restart')g.start({mode:'training',seed:0});
    assert.equal(g.player.turn,null);
    if(cancel==='reverse')assert.ok(u.x<3.02);
  }
  const idle=training();
  walk(idle,18,1);walk(idle,1);walk(idle,15,0,1);
  near(idle.player.x,2.94);
  const wall=training();
  wall.player.speed=4.8;wall.useAbility();wall.tiles[key(3,1)]=1;
  walk(wall,30,1);const stopped=wall.player.walkPhase;
  walk(wall,30,1);near(wall.player.walkPhase,stopped);
  assert.equal(wall.player.moveDir,null);
  wall.tiles[key(3,1)]=0;walk(wall,20,0,1);
  assert.ok(wall.player.x<2.74);
});

test('A pending turn is checked again for obstructions, but fire still burns and clears the turn',()=>{
  for(const obstacle of [1,2,3,'bomb']){
    const g=training(),u=g.player;
    walk(g,18,1);walk(g,2,0,1);assert.ok(u.turn);
    if(obstacle==='bomb')g.bombs.push(placed('block',3,2));
    else g.tiles[key(3,2)]=obstacle;
    const x=u.x;walk(g,1,0,1);
    assert.equal(u.turn,null);near(u.x,x);
    walk(g,30,0,1);assert.ok(u.y<=1.731&&g._canStand(u,u.x,u.y));
  }
  const closed=training();
  closed.tiles[key(3,2)]=1;
  walk(closed,18,1);walk(closed,90,0,1);
  near(closed.player.x,2.94);assert.ok(closed.player.y<1.731);
  const g=training(),u=g.player;
  walk(g,18,1);g.flames.push({c:3,r:2,remaining:.45,owners:['lara']});
  walk(g,12,0,1);near(u.x,3.5);assert.equal(u.deadReason,'flame');
  assert.equal(u.turn,null);walk(g,92);assert.ok(u.alive&&!u.moveDir&&!u.turn);
  const mid=training();walk(mid,18,1);walk(mid,1,0,1);
  mid.flames.push({c:3,r:1,remaining:.45,owners:['martin']});
  walk(mid,1,0,1);assert.ok(!mid.player.alive&&!mid.player.turn);
});

test('A bomb permits overlap on departure only, down to the last fraction of the body',()=>{
  const g=training(),u=g.player;
  g.placeBomb();const b=g.bombs[0];
  walk(g,9,1);assert.ok(b.pass.has(u.id));
  walk(g,1,-1);near(u.x,2.14);
  walk(g,2,1);assert.ok(!b.pass.has(u.id));
  walk(g,16,-1);assert.ok(u.x>=2+rules.bodyHalf-1e-6&&u.x<2.271);
  assert.ok(!b.pass.has(u.id)&&!u.moving);
});

function lineUpMartin(g){
  walk(g,13,-1);assert.ok(g.placeBomb());walk(g,13,1);walk(g,1,-1);
}
test('Martin: 134 and 135 ticks move the live fuse, 136 leaves the explosion at its source',()=>{
  for(const wait of [130,134,135,136]){
    const events=[],g=training('martin',events);
    lineUpMartin(g);walk(g,wait);
    const b=g.bombs[0],before=b?.remaining;
    assert.equal(g.useAbility(),wait<136);
    const push=events.find(e=>e.type==='ability');
    if(wait<136){
      near(before,(136-wait)/60);near(b.remaining,before);
      assert.deepEqual([push.bombId,push.from.c,push.from.r,push.to.c,push.to.r,push.remaining,push.time],
        [b.id,10,1,9,1,before,g.time]);
      assert.equal(b.pass.size,0);
    }else assert.equal(push,undefined);
    walk(g,6);
    const boom=events.filter(e=>e.type==='explode');
    assert.equal(boom.length,1);near(boom[0].time,163/60);
    assert.deepEqual([boom[0].c,boom[0].r],[wait<136?9:10,1]);
    assert.deepEqual(events.filter(e=>e.type==='fuse').map(e=>e.remaining),[1,.5,.2]);
  }
});

test('A refused push preserves the special, fire ignites at the relocated cell',()=>{
  for(const obstacle of ['pillar','crate','bomb','unit','fire']){
    const events=[],g=training('martin',events);lineUpMartin(g);
    g.mode='arcade';for(const u of g.units)u._ai.nextThink=Infinity;
    const b=g.bombs[0];
    if(obstacle==='pillar'||obstacle==='crate')g.tiles[key(9,1)]=obstacle==='pillar'?1:2;
    if(obstacle==='bomb')g.bombs.push(placed('obstruction',9,1));
    if(obstacle==='unit')g.units[0].x=9.98;
    if(obstacle==='fire')g.flames.push({c:9,r:1,remaining:.2,owners:['ted']});
    const ok=obstacle==='fire';
    assert.equal(g.useAbility(),ok);
    assert.equal(g.player.specialReady,!ok);assert.equal(g.stats.martin.abilities,+ok);
    assert.equal(b.c,ok?9:10);
    if(ok){
      assert.equal(events.find(e=>e.type==='ability').remaining,0);
      walk(g,1);assert.equal(events.find(e=>e.type==='explode').c,9);
      assert.ok(g.flames.find(f=>f.c===9&&f.r===1).center);
    }
  }
});

test('Exercises require the right blast, then survival through the last active tick',()=>{
  for(const [id,steps] of [['corner',18],['corner',19],['corner',25],['chain',25],['exit',13]]){
    const events=[],g=training('lara',events,id,14);
    assert.equal(g.character,id==='exit'?'martin':'ted');assert.equal(g.arenaName,'Klassik');assert.equal(g.seed,0);
    if(id==='exit'){
      lineUpMartin(g);assert.ok(g.useAbility());walk(g,26,0,1);walk(g,110);
    }else{
      assert.ok(g.placeBomb());
      if(id==='chain'){
        walk(g,steps,1);assert.ok(g.placeBomb());walk(g,25,0,1);walk(g,13,-1);
        near(g.player.x,2.46);near(g.player.y,3.5);walk(g,87);
        assert.deepEqual(events.filter(e=>e.type==='explode').map(e=>e.time),[g.time,g.time]);
      }else{
        // The mirrored route is also a solution.
        const vertical=steps===25;
        walk(g,steps,+!vertical,+vertical);walk(g,20,+vertical,+!vertical);walk(g,130-steps);
      }
    }
    assert.ok(g.flames.length&&g.player.alive);
    for(const [c,r] of g.drill.targets)assert.equal(g.tiles[key(c,r)],0);
    walk(g,26);assert.equal(g.drill.status,'active');assert.ok(g.flames.length);
    walk(g,1);assert.equal(g.flames.length,0);assert.equal(g.drill.status,'won');
    assert.ok(!g.roundHistory.length&&Object.values(g.scores).every(n=>n===0));
    g.start({mode:'training',drill:id});assert.equal(g.drill.status,'active');
    assert.ok(!g.bombs.length&&!g.flames.length&&g.player.alive);
  }
});

test('A late contact, independent bombs or an unmoved bomb cannot win a drill',()=>{
  const dead=training('ted',[],'corner');
  dead.placeBomb();walk(dead,18,1);walk(dead,20,0,1);walk(dead,112);
  assert.ok(dead.drill.qualified);walk(dead,8,0,-1);
  assert.equal(dead.player.deadReason,'flame');walk(dead,150);
  assert.equal(dead.drill.status,'lost');
  const independent=training('ted',[],'chain');
  independent.placeBomb();walk(independent,25,1);independent.placeBomb();
  independent.bombs[1].remaining=independent.bombs[0].remaining;
  walk(independent,25,0,1);walk(independent,13,-1);walk(independent,120);
  assert.ok(independent.player.alive);assert.equal(independent.drill.status,'lost');
  const fixed=training('martin',[],'exit');
  walk(fixed,25,-1);fixed.placeBomb();walk(fixed,25,1);walk(fixed,26,0,1);walk(fixed,150);
  assert.ok(fixed.player.alive);assert.equal(fixed.drill.status,'lost');
  const free=training();free.placeBomb();walk(free,250);
  assert.equal(free.drill,null);assert.ok(free.player.alive);
});

test('Only real rays connect, older arms expire and same-tick blasts still stop at a broken crate',()=>{
  const g=training();
  g.bombs=[placed('left',1,1,0),placed('right',3,3,0)];
  g._detonateDue();
  const at=(c,r)=>g.flames.find(f=>f.c===c&&f.r===r);
  assert.equal(at(1,1).links,1|4);assert.ok(at(1,1).center);
  assert.equal(at(1,2).links,8);assert.ok(!at(2,2));
  g._ageFlames(.25);
  g.bombs=[placed('new',1,3,0)];g._detonateDue();
  assert.equal(at(1,2).links,4|8);
  g._ageFlames(.2);assert.equal(at(1,2).links,4);assert.ok(!at(1,1));
  g._ageFlames(.25);assert.equal(g.flames.length,0);
  g.bombs=[placed('a',1,1,0),placed('b',3,2,0)];
  g._detonateDue();
  assert.equal(at(2,1).links,2);assert.equal(at(3,1).links,4);
  g._ageFlames(.45);
  // Isolate one shared crate from the earlier blasts and all other rays.
  for(let k=0;k<g.tiles.length;k++)if(g.tiles[k]===2)g.tiles[k]=0;
  g.tiles[key(4,1)]=2;g.tiles[key(4,2)]=0;
  const count=g.stats.ted.crates;
  g.bombs=[placed('across',3,1,0,3),placed('up',4,3,0,3)];
  const pred=g._predict();g._detonateDue();
  assert.ok(at(4,1)&&!at(5,1));assert.equal(g.tiles[key(4,1)],0);
  assert.ok(g._safeWindow(pred,key(5,1),0,.45));
  assert.equal(g.stats.ted.crates-count,1);
});

test('Timestamped movement, blast cells, knockouts and winner agree at 30/60/120 Hz',()=>{
  function replay(fps){
    const log=[],g=new BomberGame({onEvent:e=>{
      if(e.type==='explode')log.push([e.type,e.time,...e.cells.map(p=>key(p.c,p.r))]);
      if(e.type==='ko')log.push([e.type,e.character,e.owner,e.x,e.y]);
      if(e.type==='roundEnd')log.push([e.type,e.result.winner,e.result.time]);
    }}).start({seed:0});
    g.phase='playing';g.player.speed=4.8;g.player.range=3;g.player.bombMax=2;
    for(const u of g.units)u._ai.nextThink=Infinity;
    [[1.5,3.5],[3.5,3.5],[3.5,1.5]].forEach(([x,y],i)=>Object.assign(g.units[i+1],{x,y}));
    // Time on a 120 Hz scale. Events split a render interval at the input timestamp.
    const commands=new Map([[0,[1,0,true]],[50,[0,1,true]],[100,[-1,0]],[126,[0,0]]]);
    let previous=0,input={};
    for(let t=0;t<=300;t++){
      if(t%(120/fps)&&!commands.has(t))continue;
      g.update((t-previous)/120,input);previous=t;
      if(commands.has(t)){
        const [x,y,drop]=commands.get(t);input={x,y};if(drop)assert.ok(g.placeBomb());
      }
      if(t%4===0)log.push([t,g.player.x,g.player.y]);
    }
    assert.equal(g.lastRoundResult.winner,'ted');assert.equal(g.scores.ted,1);
    assert.equal(log.filter(e=>e[0]==='ko').length,3);assert.equal(log.filter(e=>e[0]==='explode').length,2);
    return log;
  }
  const baseline=replay(60);
  for(const fps of [30,120])assert.deepEqual(replay(fps),baseline);
});

test('Spectator fast-forward preserves closures, consumes buried bombs and resets after simultaneous KO',()=>{
  const events=[],g=new BomberGame({onEvent:e=>events.push(e)}).start({seed:0});
  g.phase='playing';assert.equal(g.skipSpectator(),false);
  for(const u of g.units)u._ai.nextThink=Infinity;
  g._killBatch([{u:g.player,reason:'flame',owner:'ted'}]);
  for(const [i,u] of g.units.slice(1).entries()){u.x=5.5+i;u.y=5.5;}
  assert.ok(g.skipSpectator());walk(g,5);near(g.time,1);
  for(const [i,time] of rules.collapseTimes.entries()){
    while(g.time<time-.2-1e-6)walk(g,1);
    assert.equal(g.closedRings,i);assert.ok(g.hazards.length);
    const {c,r}=g.hazards.find(p=>!g.tiles[key(p.c,p.r)]);
    g.bombs.push(placed('buried'+i,c,r,.2));
    const pred=g._predict();assert.equal(pred.blast,null);
    assert.equal(pred.danger[key(c,r)].length,1);
    walk(g,1);near(g.time,time);assert.equal(g.closedRings,i+1);
    const collapse=events.filter(e=>e.type==='collapse').at(-1);
    assert.equal(collapse.ring,i+1);assert.equal(collapse.bombIds[0],'buried'+i);
    assert.ok(!g.bombs.length&&!g.flames.length);
  }
  assert.deepEqual(events.filter(e=>e.type==='collapse').map(e=>e.ring),[1,2,3,4]);
  g.bombs.push(placed('final',6,5,tick));walk(g,1);
  assert.equal(g.lastRoundResult.reason,'simultaneous');assert.equal(g.lastRoundResult.winner,null);
  assert.equal(g.spectateSpeed,1);assert.ok(g.nextRound());assert.equal(g.closedRings,0);
  assert.equal(g.phase,'countdown');assert.equal(g.player.turn,null);
});

test('The local audio engine groups simultaneous impacts and leaves later ticks audible',()=>{
  const a=html.indexOf('/* SUCHANKER: BOMBER_SOUNDDESIGN');
  assert.ok(a>0);
  const audioScope={BOMBER_RULES:rules};
  runInNewContext(html.slice(a,html.indexOf('</script>',a)),audioScope);
  const sound=new audioScope.BomberAudio(),tones=[],noises=[];
  // Capture synthesis requests on a fixed audio clock, without an audio device.
  sound.context={currentTime:1,state:'running'};sound.unlocked=true;sound.setMusic(false);
  sound._tone=o=>tones.push(o);sound._noise=o=>noises.push(o);sound.setPlaying(true);
  for(const c of [1,9])sound.event({type:'explode',c,r:1,range:3,contacts:[{c,r:0}]});
  assert.equal(tones.filter(t=>t.end===32).length,1);
  assert.ok(tones.some(t=>t.pan>0&&t.delay>0));
  assert.ok(noises.some(t=>t.pan<0));
  const before=tones.length;
  sound.setPlaying(false);sound.setPlaying(true);
  assert.equal(tones.length,before);
  sound.context.currentTime+=.05;
  sound.event({type:'fuse',bombId:'next',c:9,r:3,remaining:.2});
  assert.equal(tones.at(-1).tag,'fuse:next');assert.ok(tones.at(-1).pan>0);
  const events=[],g=training('ted',events);
  g.placeBomb();walk(g,150);
  assert.deepEqual(events.filter(e=>['tick','fuse'].includes(e.type)).map(e=>e.remaining),[2,1.5,1,.72,.5,.33,.2,.1]);
});

test('Lokale Plätze bewegen sich unabhängig, setzen eigene Bomben und verhindern Vorspulen', () => {
  const g = new BomberGame().start({ character: 'lara', players: 4, seed: 0 });
  assert.deepEqual([...g.seats], ['lara', 'ted', 'martin', 'diana']);
  g.phase = 'playing';
  g.update(.1, { x: 1, others: [{ x: 1 }, { x: -1 }, { x: -1 }] });
  for (const u of g.units) assert.notEqual(u.x, u.spawn.c + .5);
  for (let i = 0; i < 4; i++) assert.equal(g.placeBomb(i), true);
  assert.deepEqual(g.bombs.map(b => b.owner).join(), g.seats.join());
  assert.equal(g.useAbility(1), true);
  assert.ok(g.units.find(u => u.id === 'ted').sprintUntil);
  g.player.alive = false;
  assert.equal(g.skipSpectator(), false);
  for (const players of [2, 3, 4]) {
    g.start({players});
    assert.equal(g.seats.length, players);
    g.phase = 'roundOver';
    g.nextRound();
    assert.equal(g.seats.length, players);
  }
  assert.equal(g.start({players: 4, mode: 'training'}).seats.length, 1);
});
