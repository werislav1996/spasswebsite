const assert = require('node:assert/strict');
const test = require('node:test');
const src = require('node:fs').readFileSync(require('node:path').join(__dirname,'../mac-man/index.html'),'utf8');
const box = {};
require('node:vm').runInNewContext(src.slice(src.indexOf('(function (global) {'),src.indexOf('})(globalThis);')+15),box);
const engine = box.MacManEngine;
// Recorded at seed 2. Each input lasts one cell. Both replays keep all three opponents active.
const routes = [
  "llluulluullluuuuuurrruullluuuurrrrrrrddllllllrrudddddddddllluurrllddddddrddlrrruuuurrruuluuuurrrrrrddddllrddddlllluuuurlduluurrruddurrruulluurruulllruurrrrrrrddddllluuudlrrrllddddddddrrruuuulllddrrrddddddlddlluuuullrrrrllddllddllrruullluuudddrrrrrddrrrllluuuullluuruullluuluullu",
  "lllllllluurrddrdddddddddrrrrrrlddldddddddullluurrruulluuuuuurruuuurrrrddllddrrddddlrrrruullruurlrrrrrrrrlddlddddddlllllllllluuudddrrddllddrrrrrrruulllduruulluulrrrrruuuuuuluulllruurrrddlddllddrddddllddrrrrrrrrruuruullrrrlddlddlllruuuuuduuruurruullluurrrrrddrluulluuurudlluulu"
];
for (const mapIndex of [0,1]) test('Vollständiger Lauf im Zeitlimit auf Karte '+mapIndex,()=>{
  const g = engine.create({mapIndex, seed:2}), s=g.start();
  const cells=g.distancesFrom(9,17);
  assert.equal(cells.size,[184,185][mapIndex]);
  for(const tile of s.pellets.keys())assert.ok(cells.has(tile));
  for(const c of s.cats)assert.equal(g.distancesFrom(c.x,c.y).size,cells.size);
  for(const input of routes[mapIndex]){
    g.setDirection({l:'left',r:'right',u:'up',d:'down'}[input]);
    g.step(1/engine.CONFIG.playerSpeed);
  }
  assert.equal(s.mode,'won');
  assert.equal(s.powersEaten,4);
  assert.equal(s.pellets.size,0);
  assert.ok(s.remaining>0);
  assert.equal(g.reset().remaining,60);
});
test('Alle sechs Tunnelmündungen sind in beide Richtungen einen Schritt entfernt',()=>{
  const g=engine.create({mapIndex:1});
  for(const [x,y,d,tx,ty] of [[0,5,'left',18,5],[0,13,'left',18,13],[4,0,'up',4,18]]){
    assert.ok(g.available(x,y).includes(d));
    assert.equal(g.distancesFrom(x,y).get(tx+','+ty),1);
    assert.equal(g.distancesFrom(tx,ty).get(x+','+y),1);
    const s=g.reset(),p=s.player;
    p.x=p._cx=x; p.y=p._cy=y;
    g.start(); g.setDirection(d); g.step(.11);
    assert.ok(Math.hypot(p.x-tx,p.y-ty)<.5);
    g.setDirection(engine.DIRS[d].opposite); g.step(.11);
    assert.ok(Math.hypot(p.x-x,p.y-y)<.001);
  }
});
