const test=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');
global.Rex=R;
global.THREE={};
require('../armory.js');

test('P90 keeps a short reflection between the core and the next discharge',()=>{
  const m=new R.Match(()=>.35),motion=new R.ShotMotion();
  m.countdown=m.regen=1e4;
  m.give(33);m.restock(m.item);m.cool=0;m.fire();
  const pending=m.events.filter(e=>e.type==='shot').map(shot=>({shot,match:m}));
  assert.equal(pending.length,1);
  motion.sample(m,m.time+1/60,pending,false);
  assert.equal(motion.right.core,1);
  motion.sample(m,m.time+1/30,[],false);
  assert.equal(motion.right.core,0);
  assert.ok(motion.right.glow>0&&motion.right.glow<1);
  assert.equal(motion.left.glow,0);
  motion.sample(m,m.time+m.cool,[],false);
  assert.equal(motion.right.glow,0);
  motion.sample(m,m.time,pending,true);
  assert.equal(motion.right.glow,0);
  assert.equal(motion.right.core,0);
  assert.equal(motion.light,0);
});
