'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const window={},context=vm.createContext({window});
for(const file of ['ballistics.js','gear.js','feedback.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../last-boarding',file),'utf8'),context,{filename:file});
}
const air=window.boardingBallistics,{spec}=window.boardingKit;
const close=(n,expected)=>assert.ok(Math.abs(n-expected)<1e-9,n+' ≠ '+expected);
function group(s){
  const result=[];
  air.pattern(s,1,.001,(x,y)=>result.push([x,y]),()=>.5);
  return result;
}
test('all 29 weapons use non-zero aimed dispersion with stance, movement and shot recovery',()=>{
  const still={moving:0,sprint:0},stance={crouching:0,airborne:false};
  for(const {id} of window.boardingGear){
    const s=spec(id),measure=(p=still,st=stance,t=0)=>air.dispersion(s,1,p,st,t);
    const base=measure();
    assert.ok(base>0&&base<air.dispersion(s,0,still,stance,0));
    assert.ok(measure(still,{...stance,crouching:1})<base);
    assert.ok(measure({...still,moving:1})>base);
    assert.ok(measure(still,{...stance,airborne:true})>base);
    assert.ok(measure(still,stance,8)>base);
    const points=group(s);
    assert.equal(points.length,air.pellets(s));
    assert.equal(points.length===1,s.kind!=='shotgun');
    assert.equal(new Set(points.map(p=>p.join(','))).size,points.length);
    const body=d=>air.damage(s,d)*points.length;
    close(body(3),s.power);
    assert.ok(body(6)>=body(12)&&body(12)>=body(25)&&body(25)>0&&body(60)<body(3));
    close(air.damage(s,3,true)*points.length,s.power+1);
  }
});
test('each shell has a distinct pattern and all pellet damage shares one reaction per target',()=>{
  const widths=new Set();
  for(const id of [9,10,26,27]){
    const s=spec(id),points=group(s),target={},other={},hits=new Map();
    widths.add(Math.max(...points.map(([x,y])=>Math.hypot(x,y))).toFixed(3));
    for(const [x] of points)if(x>0)air.record(hits,target,s,3,'leg');
    const part=hits.get(target);
    assert.ok(part.total>0&&part.total<s.power);
    assert.equal(part.zone,'leg');
    air.record(hits,target,s,3,'head');
    air.record(hits,target,s,2.9,'torso');
    air.record(hits,other,s,8,'shoulder');
    assert.equal(hits.size,2);
    assert.equal(hits.get(target).zone,'head');
    assert.equal(hits.get(other).zone,'shoulder');
    assert.ok(hits.get(other).total<part.total);
  }
  assert.equal(widths.size,4);
});
test('kick accumulates predictably, the fitted grip reduces actual deflection and rest clears it',()=>{
  for(const {id,grip} of window.boardingGear){
    if(!grip)continue;
    const stock=spec(id),fitted=spec(id,{grip:true});
    const sequence=s=>{
      const p={recoil:0};
      for(let i=0;i<4;i++){if(i)air.settle(p,s,s.delay);air.recoil(p,s,1);}
      return p;
    };
    const a=sequence(stock),b=sequence(fitted);
    assert.deepEqual(a,sequence(stock));
    assert.ok(a.recoil>b.recoil&&Math.abs(a.recoilSide)>Math.abs(b.recoilSide));
    air.settle(a,stock,2);assert.equal(a.recoil+a.recoilSide+a.recoilShot,0);
  }
});
test('a partial reload debits only missing rounds, variants share reserves and drops do not grant a refill',()=>{
  const a=spec(0),b=spec(1),xl=spec(0,{extended:true}),newGun=spec(9),pair=[a,b];
  const stock=air.stock({},pair);
  assert.equal(air.load(stock,a,4),a.capacity);
  assert.equal(air.left(stock,xl),4);
  assert.equal(air.load(stock,xl,1),5);
  assert.equal(air.left(stock,a),0);
  assert.equal(air.left(stock,newGun),0);
  assert.equal(air.load(stock,newGun,0),0);
  const save=JSON.parse(JSON.stringify({ammoStock:stock}));
  const restore=air.stock(save,[newGun,b]);
  assert.equal(air.left(restore,newGun),0);
  assert.equal(air.left(restore,b),b.capacity);
  assert.equal(air.load(null,newGun,0),newGun.capacity);
});
test('supply counters persist independently and emergency issue requires both weapons to be empty',()=>{
  const pair=[spec(0),spec(1)],stock=air.stock({},pair),p={weapon:0,clips:[1,1]};
  assert.equal(air.collect(stock,pair,p,0),false);
  for(let i=0;i<2;i++){
    air.load(stock,pair[0],0);
    assert.equal(air.collect(stock,pair,p,i),'MUNITION');
    assert.equal(air.collect(stock,pair,p,i),false);
  }
  const cache=air.stock(JSON.parse(JSON.stringify({ammoStock:stock})),pair);
  assert.equal(cache.used,3);
  for(const s of pair)air.load(cache,s,0);
  assert.equal(air.collect(cache,pair,p,0),false);
  p.clips=[0,0];
  assert.equal(air.collect(cache,pair,p,0),'NOTRESERVE');
  assert.equal(air.collect(cache,pair,p,1),false);
  assert.equal(air.left(cache,pair[0]),pair[0].capacity);
  assert.equal(air.left(cache,pair[1]),0);
});

test('hip reticle projects the exact dispersion envelope, including pellets and fitted attachments',()=>{
  const hud=window.boardingSpread(),p={moving:.4,sprint:.23},stance={crouching:.5,airborne:false};
  for(const {id} of window.boardingGear)for(const mods of [{},{laser:true,grip:true}]){
    const s=spec(id,mods);
    for(const aim of [0,.52])for(const projection of [215,580]){
      hud.shot(s);
      const cone=air.dispersion(s,aim,p,stance,hud.pulse);
      const width=air.envelope(s,aim,cone);
      assert.equal(width>cone,s.kind==='shotgun');
      const expected=Math.round(Math.min(64,Math.max(3,width*projection+2)));
      assert.equal(hud.gap(s,aim,false,p,stance,projection),expected);
      assert.equal(hud.gap(s,aim,true,p,stance,projection),expected);
    }
  }
});
test('one shell at a time debits exactly one shared reserve round and never overfills an XL tube',()=>{
  for(const id of [9,26,27]){
    const s=spec(id,{extended:true}),stock=air.stock({},[s]);
    let n=2;
    while(n<s.capacity){
      const previous=air.left(stock,s);
      n=air.load(stock,s,n,1);
      assert.equal(air.left(stock,s),previous-1);
    }
    assert.equal(air.load(stock,s,n,1),s.capacity);
    assert.equal(air.left(stock,s),2);
  }
});
