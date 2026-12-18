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
