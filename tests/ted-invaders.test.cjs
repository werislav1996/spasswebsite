const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {join}=require('node:path');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const js=readFileSync(join(__dirname,'../ted-invaders/rules.js'),'utf8');
let seed=142;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const {gameState,step,fire,formation,STEP,advanceWave}=runInNewContext(js+';({gameState,step,fire,formation,STEP,advanceWave})',{Math:math});
function start(){
  const g=gameState();g.state='playing';return g;
}
function tick(g,count,axis=0){
  for(let n=0;n<count;n++)step(g,STEP,axis,()=>{});
}
const shoot=g=>fire(g,()=>{});
const solid=shield=>shield.mask.reduce((a,b)=>a+b,0);
test('Ein Schuss, ein Treffer. Pause friert Formation und Schüsse ein',()=>{
  const g=start();shoot(g);tick(g,12);const old=g.shot;shoot(g);
  assert.equal(g.shot,old);g.state='paused';
  const before=JSON.stringify(g);tick(g,200,1);assert.equal(JSON.stringify(g),before);
  g.state='playing';tick(g,55);assert.equal(g.score,10);assert.equal(g.fleet.length,33);
  assert.equal(g.shot,null);
});
test('Beide Seiten beschädigen die Deckung. Eine neue Runde füllt sie auf',()=>{
  const g=start(),cover=g.shields[0],original=solid(cover);
  g.x=46;shoot(g);tick(g,34);
  const dent=solid(cover);assert.ok(dent<original);
  g.incoming.push({x:46,y:241});tick(g,30);
  assert.ok(solid(cover)<dent);assert.equal(solid(start().shields[0]),original);
});
test('Die Formation fällt am Rand und beschleunigt bei wenigen Gegnern',()=>{
  const g=start();g.march=0;formation(g,()=>{});const slow=g.march;
  g.fleet=[{x:308,y:210,col:8,row:2}];g.march=0;
  formation(g,()=>{});assert.equal(g.fleet[0].y,218);assert.equal(g.dx,-1);
  assert.ok(g.march<slow);
  g.fleet[0].x=12;g.fleet[0].y=289;formation(g,()=>{});
  assert.equal(g.state,'lost');
});
test('Bonusdose, Trefferpause, drei Leben und kein Nachschuss nach dem Ende',()=>{
  const g=start();g.fleet=g.fleet.filter(a=>a.col===0);g.bonus={x:111,y:91};
  shoot(g);tick(g,115);assert.equal(g.score,125);
  for(let k=0;k<3;k++){
    g.invul=0;g.incoming=[{x:g.x,y:301},{x:g.x,y:301}];tick(g,2);assert.equal(g.lives,2-k);
  }
  assert.equal(g.state,'lost');shoot(g);assert.equal(g.shot,null);
});

// Der Testpilot wählt nur Richtung und Schuss. Die Runde läuft mit allen Gegnern.
function route(g){
 const threat=g.incoming.find(b=>b.y>258&&b.y<315&&Math.abs(b.x-g.x)<19);
 if(threat){
  const avoid=threat.x>g.x?-1:1;
  return g.x<34?1:g.x>286?-1:avoid;
 }
 const targets=g.fleet.map(a=>{
  const flight=(290-a.y)/225, interval=.061+.36*(g.fleet.length/34)**.86;
  const x=a.x+g.dx*4*Math.max(0,Math.ceil((flight-g.march)/interval));
  const blocked=g.shields.some(b=>x>=b.x&&x<b.x+38);
  return {x,cost:Math.abs(x-g.x)+(blocked?58:0)-a.row*3};
 }).sort((a,b)=>a.cost-b.cost);
 const gap=targets[0].x-g.x;
 if(Math.abs(gap)<=7||g.x<17&&gap<0||g.x>303&&gap>0)shoot(g);
 return Math.abs(gap)<2?0:Math.sign(gap);
}
function run(key,g=start()){
 seed=key;g.state='playing';
 let axis=0;
 for(let n=0;n<24000&&g.state==='playing';n++){
  if(n%5===0)axis=route(g);
  tick(g,1,axis);
 }
 return g;
}
test('Die ganze Formation lässt sich mit Richtung und Feuer besiegen',()=>{
  const g=run(84);
  assert.equal(g.state,'won');assert.equal(g.fleet.length,0);
  assert.equal(g.score,820);assert.ok(g.lives>0);
  const score=g.score;tick(g,600);assert.equal(g.score,score);
});

test('Klassik, Keil, Flanken und Raute mit demselben Piloten und 50 gleichen Seeds',()=>{
  for(const wave of [-1,0,1,2]){
    const times=[];
    for(let key=1;key<=50;key++){
      const g=run(key,gameState(wave>=0,Math.max(0,wave)));
      if(g.state===([0,1].includes(wave)?'between':'won'))times.push(g.t);
    }
    console.log(wave,times.length,Math.min(...times).toFixed(2),Math.max(...times).toFixed(2));
    assert.equal(times.length,50);
    const g=gameState(wave>=0,Math.max(0,wave));g.state='playing';
    assert.equal(g.shields.length,[4,3,4,2][wave+1]);
    for(const b of g.shields){
      const amount=solid(b);g.x=b.x+19;shoot(g);tick(g,32);
      assert.ok(solid(b)<amount);
      const dent=solid(b);g.incoming.push({x:g.x,y:244});tick(g,20);
      assert.ok(solid(b)<dent);
    }
  }
});
test('Arcade trägt Punkte und Leben weiter und räumt die alten Geschosse ab',()=>{
  let g=gameState(true);
  for(let wave=0;wave<3;wave++){
    const score=g.score;
    run(84,g);
    assert.ok(g.score>score);
    if(wave===2){assert.equal(g.state,'won');break}
    assert.equal(g.state,'between');
    const next=advanceWave(g);
    assert.equal(next.score,g.score);assert.equal(next.lives,Math.min(g.lives+1,3));
    assert.equal(next.incoming.length,0);assert.equal(next.shot,null);g=next;
  }
});
