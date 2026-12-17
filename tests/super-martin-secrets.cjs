const S=require('./super-martin-engine.cjs');
const {advance}=require('./super-martin-paths.cjs');
const assert=require('node:assert/strict');
function chamber(id){
  const g=new S.Game();g.reset(id);g.start();
  const run=(code,n)=>advance(g,code,n);
  const walk=x=>{for(let i=0;i<200&&g.state.player.x<x;i++)run('>',1);run('',12);};
  walk(284);run('j',56);
  assert.ok(g.state.hatch.open,id+' · unsichtbarer Schalter');
  walk(383);run('d',3);
  const s=g.state,p=s.player;
  assert.ok(s.room,id+' · Eingang');run('',18);
  switch(s.room){
    case 'burger':walk(450);run('j',56);break;
    case 'ice':run('x',43);walk(224);run('>j',36);run('h',39);break;
    case 'magnet':walk(701);break;
    case 'chili':run('x',83);break;
    case 'cat':run('>j',134);run('',61);break;
    case 'glide':walk(290);run('>j',57);break;
    case 'ghost':walk(388);run('>x',61);break;
    case 'off':walk(729);break;
    case 'joshi':walk(333);run('>j',52);run('h',38);break;
  }
  if(!s.solved)console.log(id,s.room,s.mode,p.x,p.y,p.form,p.support?.type,s.enemies.map(e=>[e.x,e.frozen,e.alive]),s.coinsList.map(c=>c.collected));
  assert.ok(s.solved,id+' · Rätsel');
  walk(813);run('',80);run('d',2);
  assert.equal(g.state.mode,'won',id+' · Ausgang');assert.ok(g.state.alt);
  assert.equal(g.state.next,S.Tour.gates[id][1]);return g.state;
}
module.exports=chamber;
if(require.main===module)for(const id of Object.keys(S.Tour.gates)){
  try{chamber(id);console.log(id,'OK');}catch(e){console.error(e.message);process.exitCode=1;}
}
