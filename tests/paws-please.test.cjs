'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../paws-please.html'),'utf8');
const start=html.indexOf('/* Paws, Please — original fictional cases'), end=html.indexOf('(function (root)',start);
assert.ok(start>0 && end>start);
const context={};
vm.runInNewContext(html.slice(start,end),context);
const {PP}=context;
const authored=new Map();
for(const pool of PP.CASE_POOLS)for(const valid of [true,false]){
  for(const item of valid?pool.valid:pool.invalid){
    assert.equal(PP.evaluate(item).allow,valid,item.id);
    authored.set(item.id,valid);
  }
}
test('36 eindeutige Akten, variable Viererblöcke, alle Figuren und Wiederkehr',()=>{
  const seen=new Set(), counts=[new Set(),new Set(),new Set()];
  let full=0,blind=0;
  for(let seed=0;seed<500;seed++){
    const game=new PP.Engine(seed,seed%2?'relaxed':'timed');
    assert.deepEqual(game.deck,PP.makeShift(seed));
    assert.equal(new Set(game.deck.map(i=>i.id)).size,12);
    let balance=0;
    for(let i=0;i<12;i++){
      if(i%4===0){
        balance=0;assert.ok(game.begin());
        const block=game.deck.slice(i,i+4);
        assert.equal(new Set(block.map(c=>c.actor)).size,3);
        counts[i/4].add(block.filter(c=>authored.get(c.id)).length);
        if(i===4)assert.ok(block.some(c=>PP.evaluate(c).violations.some(v=>v.code.startsWith('burger'))));
        if(i===8)assert.ok(block.some(c=>PP.evaluate(c).violations.some(v=>v.code==='cat-permit')));
      }
      const c=game.current;
      seen.add(c.id);
      game.inspect('passport');game.inspect('bag');
      const allow=PP.evaluate(c).allow;
      assert.equal(allow,authored.get(c.id));
      if(!i)assert.ok(allow);
      blind+=Number((balance<=0)===allow);
      balance+=allow?1:-1;
      game.decide(allow);game.next();
    }
    assert.equal(game.correct,12);full+=game.correct;
    assert.equal(game.deck.filter(c=>c.returnVisit).length,1);
    if(seed===49||seed===499)console.log(seed+1,'Seeds, Akten',seen.size,'Prüfen',full/(seed+1),'Zählen',blind/(seed+1));
  }
  assert.equal(seen.size,36);assert.equal(authored.size,36);
  assert.deepEqual(counts.map(c=>[...c].sort()),[[2],[0,1,2,3],[0,1,2,3]]);
  assert.ok(blind/500<7.7);
});
