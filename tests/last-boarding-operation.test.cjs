'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'../last-boarding');
const window={};
for(const script of ['operation.js','operation-radio.js']){
  vm.runInNewContext(fs.readFileSync(path.join(root,script),'utf8'),{window});
}
const {boardingOperation:op,operationRadio:clips}=window;

for(const sector of ['tower','hall','apron']){
  test('each objective is reachable on foot in '+sector,()=>{
    let [x,z]=op.start[sector];
    z+=op.base[sector];
    const [l,r,a,b]=op.bounds(sector);
    for(let beat=0;beat<op.beats[sector].length;beat++){
      const state={sector,beat};
      assert.ok(op.valid(state));
      const [label,u,v,radius,hold,key]=op.task(state);
      assert.ok(u>=l&&u<=r&&v>=a&&v<=b&&radius>0&&hold>=0);
      assert.ok(!key||clips[key],key);
      const steps=Math.ceil(Math.hypot(x-u,z-v)*20);
      for(let n=0;n<=steps;n++){
        const t=n/steps;
        assert.ok(op.open(sector,x+(u-x)*t,z+(v-z)*t),label+' at '+t);
      }
      x=u;z=v;
    }
    for(const beat of [-1,.5,op.beats[sector].length])assert.equal(op.valid({sector,beat}),false);
  });
}
test('checkpoints outside new areas still work and unknown sectors are rejected',()=>{
  assert.ok(op.valid({}));
  for(const sector of ['lost','toString','__proto__'])assert.equal(op.valid({sector,beat:0}),false);
});
test('radio reel includes the epilogue and nonoverlapping cues',()=>{
  assert.ok(fs.statSync(path.join(root,'operation.mp3')).size>0);
  for(const key of ['land','tin','spy'])assert.ok(clips[key]);
  let end=0;
  for(const [name,line,offset,duration] of Object.values(clips)){
    assert.ok(name&&line&&duration>0&&offset>=end,line);
    end=offset+duration;
  }
});
