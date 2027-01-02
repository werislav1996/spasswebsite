const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');
const F=R.floor;
const soundTypes={};
require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../audio.js'),'utf8'),{Rex:soundTypes});
function soundProbe(){
  const sounds=[];
  const voice=Object.assign(Object.create(soundTypes.Sound.prototype),{
    powerBeat:-1,opts:{mute:false},c:{},tone:(...v)=>sounds.push(['tone',...v]),
    noise:(...v)=>sounds.push(['noise',...v]),playSample:(m,source)=>sounds.push(['sample',source])
  });
  return {voice,sounds}
}
function match(){
  const m=new R.Match(()=>.32);
  m.open=new Set(R.rooms.keys());m.power=true;m.points=100000;m.countdown=1000;m.rebuild();
  return m
}
function place(m,s,d){
  Object.assign(m.player,{x:s.x-s.dx*d,z:s.z-s.dz*d,yaw:Math.atan2(s.dx,-s.dz),upper:false})
}
test('Pause map follows the live gates and separates every room number from the player',()=>{
  const src=require('node:fs').readFileSync(require.resolve('../main.js'),'utf8');
  const floorMap=require('node:vm').runInNewContext('('+src.match(/^function floorMap\(m\)\{.*?^\}/ms)[0]+')',{R});
  const m=new R.Match(()=>.32);
  const links=()=>Array.from(floorMap(m).matchAll(/<line class="([^"]+)"/g),l=>l[1]);
  assert.equal(links().filter(s=>s==='locked power').length,4);
  assert.equal(links().filter(s=>s==='locked return').length,5);
  assert.match(floorMap(m),/Über 4 \/ 6/);
  m.open=new Set([7,6,3,4,9]);
  assert.equal(links()[6],'locked power');
  assert.equal(links()[13],'locked return');
  m.power=true;
  assert.equal(links()[6],'open');
  assert.equal(links()[13],'open');
  assert.equal(links()[10],'locked return');
  m.open=new Set(R.rooms.keys());
  assert.deepEqual(links(),F.corridors.map(()=>'open'));
  for(const i of R.rooms.keys()){
    const {x,z}=Object.assign(m.player,R.center(i)),map=floorMap(m);
    const labels=Array.from(map.matchAll(/<text x="([-.\d]+)" y="([-.\d]+)">(\d+)<\/text>/g));
    assert.equal(labels.length,R.rooms.length);
    const [,u,v]=labels.find(l=>Number(l[3])===i+1);
    assert.ok(Math.hypot(u-10*x,v-10*z)>=50,R.rooms[i]);
    assert.ok(map.includes('translate('+10*x+' '+10*z+')'));
  }
});
const expected=['7/6','6/3','3/4','7/8','8/5','5/4','7/4','4/1','1/0','1/2','0/3','2/5','6/9','9/3','9/10','10/0','8/11','11/12','12/5'];
test('19 physical thresholds have reversible blends, continuous height and two directed gates',()=>{
  const m=match();
  assert.deepEqual(F.corridors.map(g=>g.r+'/'+g.to),expected);
  assert.equal(R.gates.length,38);assert.equal(F.treads.length,19);
  for(const g of F.corridors){
    const back=R.gates[2*g.i+1];
    assert.equal(back.r,g.to);assert.equal(back.to,g.r);
    let prev=-1;
    for(let j=-8;j<=108;j++){
      const t=j/100;
      place(m,g,-g.length*t);
      assert.ok(m.walk(m.player.x,m.player.z),'centreline '+g.i);
      const blend=F.threshold(m);
      assert.equal(blend.gate,g);assert.ok(blend.u>=prev);prev=blend.u;
      const h=F.floors[g.r]+(F.floors[g.to]-F.floors[g.r])*R.clamp(t,0,1);
      assert.ok(Math.abs(R.altitude(m.player)-h)<1e-6);
      place(m,back,-back.length*(1-t));
      assert.ok(Math.abs(blend.u-F.threshold(m).u)<1e-8);
    }
    place(m,g,-g.length/2);assert.ok(Math.abs(F.threshold(m).u-.5)<1e-8);
    place(m,g,.45);m.player.x+=g.dz*(g.width/2+.14);m.player.z-=g.dx*(g.width/2+.14);
    assert.notEqual(F.threshold(m).gate,g);
    place(m,g,.38);m.open.delete(g.to);assert.equal(F.threshold(m).gate,null);
    assert.equal(m.pass(g),false);m.open.add(g.to);
    if(g.lock){m.power=false;assert.equal(F.threshold(m).gate,null);m.power=true}
  }
});
test('26 facade openings retain exactly one tangent, three knocks, one breach and unchanged hit eligibility',()=>{
  const m=match();assert.equal(R.windows.length,26);
  for(const b of R.windows){
    const walls=F.walls[b.r].filter(w=>{
      const u=(b.x-w.x)*w.tx+(b.z-w.z)*w.tz;
      return Math.abs((b.x-w.x)*w.tz-(b.z-w.z)*w.tx+.11)<1e-6&&u>0&&u<w.len&&Math.abs(w.tx+b.dz)<1e-6&&Math.abs(w.tz-b.dx)<1e-6;
    });
    assert.equal(walls.length,1);
    m.enemies=[];m.spawn();const e=m.enemies[0];m.events=[];
    Object.assign(e,{entry:b,x:b.x-b.dx*.54,z:b.z-b.dz*.54,angle:b.face});
    place(m,b,2.1);
    const trace=()=>m.trace({...m.player,y:R.altitude(m.player)+1.45},m.player.yaw,0,6,1,false).contacts.length;
    for(const n of [2,1,0]){
      assert.equal(trace(),0);m.stepEnemy(e,e.timer+.001);
      assert.equal(m.boards[b.id],n);assert.equal(e.inside,false);
      assert.equal(m.events.at(-1).board,n)
    }
    assert.equal(m.events.filter(q=>q.type==='breach').length,1);
    assert.equal(m.events.filter(q=>q.type==='knock').length,3);
    assert.equal(trace(),1,'first targetable frame '+b.id);
    m.stepEnemy(e,.87);assert.equal(e.inside,true);
  }
});
test('crawling, fast vault and obstructed landing never add an entry delay',()=>{
  for(const [type,crawl,blocked,stage] of [[0,true,false,'walk'],[3,false,false,'vault'],[0,false,true,'walk'],[0,false,false,'vault']]){
    const m=match();m.spawn();const e=m.enemies[0];Object.assign(e,{type,crawl});
    if(blocked)m.walk=()=>false;
    m.boards[e.entry.id]=0;m.stepEnemy(e,1.06);
    assert.equal(e.inside,true);assert.equal(e.stage,stage);
    if(stage==='vault'){
      assert.equal(e.timer,type===3?.44:.59);m.stepEnemy(e,e.timer+.01);assert.equal(e.stage,'walk')
    }
  }
});
test('hold, release, moving away, one confirmed repair and a silent mass refill',()=>{
  const m=match(),b=R.windows[0];place(m,b,1.8);m.boards.fill(0);
  for(let j=0;j<39;j++)m.tick(1/60,{use:true});
  assert.ok(m.repair>.6);m.tick(.01);assert.equal(m.repair,0);
  m.tick(.23,{use:true});place(m,b,3.7);m.tick(.01,{use:true});assert.equal(m.repair,0);
  place(m,b,1.8);for(let j=0;j<61;j++)m.tick(1/60,{use:true});
  assert.equal(m.boards[b.id],1);assert.equal(m.repairsTotal,1);
  m.pickups.push({kind:2});m.collect(0);m.tick(.016,{use:true});
  assert.equal(m.repair,0);assert.ok(m.boards.every(n=>n===3));
  assert.equal(m.events.filter(e=>e.type==='knock').length,1)
});
test('all 12 wall ids keep their own prices, refill cost and accepted purchase event',()=>{
  const walls=R.sites.filter(s=>s.kind==='wall');
  assert.deepEqual(walls.map(s=>s.id),Array.from({length:12},(_,i)=>i+18));
  for(const s of walls){
    const m=match(),cost=R.gear[s.id].cost;place(m,s,1.83);
    assert.equal(m.closest(),s);
    if(!cost)m.item.ammo--;
    else{
      m.points=cost-1;m.use();assert.ok(!m.events.some(e=>e.type==='buy'));
      assert.equal(m.describe(s).cost,cost)
    }
    m.points=cost;m.use();assert.equal(m.item.id,s.id);assert.equal(m.points,0);
    m.item.ammo--;assert.equal(m.describe(s).cost,cost/2);m.points=cost/2;m.use();
    assert.equal(m.events.filter(e=>e.type==='buy'&&e.source===s).length,2);
    assert.equal(m.item.full,true);
  }
  const m=match();for(const s of walls.slice(1,3)){place(m,s,1.83);m.use()}
  assert.equal(m.item.id,19);m.use();assert.equal(m.item.id,20)
})
test('last knock and breach share a single spatial impact, repairs use one hammer cue',()=>{
  const m=match(),{voice,sounds}=soundProbe();m.spawn();
  const e=m.enemies[0];m.events=[];m.boards[e.entry.id]=1;
  m.stepEnemy(e,1.06);
  for(const q of m.events)voice.cue(q,m);
  assert.deepEqual(sounds,[['sample',e]]);
  sounds.length=0;voice.cue({type:'knock'},m);
  assert.deepEqual(sounds.map(q=>q[0]),['noise','tone'])
});
test('power audio follows the match clock once across a pause, missed frames and mute',()=>{
  const m=match(),{voice,sounds}=soundProbe();
  m.powerAt=10;m.time=10;
  const at=t=>{m.time=10+t;voice.powerSequence(m);return sounds.length};
  assert.equal(at(.12),0);assert.equal(at(.24),3);assert.equal(at(.24),3);
  assert.equal(at(1.64),6);assert.equal(at(1.98),7);
  voice.opts.mute=true;assert.equal(at(2.61),7);
  voice.opts.mute=false;assert.equal(at(3.4),8);assert.equal(at(5),8);
  voice.cue({type:'buy',kind:'power'},m);m.powerAt=m.time;
  m.time+=.21;voice.powerSequence(m);assert.equal(sounds.length,13)
});
