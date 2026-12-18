// node --test tests/dianas-revenge.test.cjs
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {test}=require('node:test');

const read=name=>readFileSync(join(__dirname,'..',name),'utf8');
const html=read('callofteddy.html');
const modelSource=html.slice(html.indexOf('(function (root) {',html.indexOf('/* SEARCH ANCHOR: TEDDY_MAP')-1200),html.indexOf('/* CALL OF TEDDY — AUDIO'));
const model=new Function('globalThis',modelSource+'\nreturn globalThis.TeddyModel')({});

// Follow walkable cells and use normal aim, shooting, reload and movement.
function navigate(g,goal){
  const p=g.s.player, queue=[[Math.floor(p.x),Math.floor(p.y),null]], seen=new Set();
  for(const [x,y,first] of queue){
    if(x===Math.floor(goal.x)&&y===Math.floor(goal.y))return first||goal;
    for(const [i,j] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      const key=i+':'+j;
      if(seen.has(key)||g.isWall(i+.5,j+.5))continue;
      seen.add(key);queue.push([i,j,first||{x:i+.5,y:j+.5}]);
    }
  }
  throw Error('No path');
}
function collectCase(){
  const g=model.createGame({difficulty:'easy'}),s=g.s,p=s.player;
  for(let i=0;i<3600&&!s.objective.collected&&s.status==='playing';i++){
    const live=s.enemies.filter(e=>!e.dead&&(!e.boss||s.bossActive));
    const dist=e=>Math.hypot(e.x-p.x,e.y-p.y);
    live.sort((a,b)=>dist(a)-dist(b));
    const target=live.find(e=>dist(e)<13&&g.lineOfSight(p.x,p.y,e.x,e.y));
    const aim=target||navigate(g,live[0]||s.objective);
    p.a=Math.atan2(aim.y-p.y,aim.x-p.x);p.pitch=0;
    if(!s.weapons[0].ammo)g.reload();
    g.update(.04,{fire:!!target,forward:target?0:1,sprint:true});
  }
  assert.equal(s.phase,'escape');
  assert.equal(s.objective.collected,true);
  assert.equal(s.kills,10);
  return g;
}
function follow(g,points){
  const {player:p}=g.s;
  for(const [x,y] of points){
    for(let i=0;i<120&&Math.hypot(p.x-x,p.y-y)>.08&&g.s.status==='playing';i++){
      p.a=Math.atan2(y-p.y,x-p.x);
      g.update(.04,{forward:1,sprint:true});
    }
    assert.ok(Math.hypot(p.x-x,p.y-y)<.81,'waypoint '+[x,y]);
  }
  assert.equal(g.s.status,'won');
}
test('both routes reach the HQ after pickup and after a checkpoint reload',()=>{
  const original=collectCase();
  const save=JSON.parse(JSON.stringify(original.events.find(e=>e.type==='caseCheckpoint').data));
  assert.ok(model.createGame().isWall(17.5,21.5));
  assert.equal(original.isWall(17.5,21.5),false);
  follow(original,model.route);
  for(const {points} of model.returns){
    const game=model.createGame({},save);
    assert.equal(game.s.objective.collected,true);
    assert.equal(game.s.enemies.filter(e=>!e.dead).length,2);
    assert.equal(game.s.difficulty,'easy');
    assert.equal(game.isWall(17.5,21.5),false);
    assert.equal(game.missionTarget(),game.s.extraction);
    follow(game,points);
  }
  const bad=model.createGame({},{...save,weapons:null});
  assert.equal(bad.s.phase,'entry');assert.ok(bad.isWall(17.5,21.5));
});

// Exercise the actual perception and attack loop without requiring WebGL.
const js=read('assets/callofteddy/terminal.js');
const perception=js.slice(js.indexOf('function resetPatrol('),js.indexOf('function animateActors('));
function guard(){
  const f={x:0,z:0,start:0,homeZ:0,stage:1,end:2,tempo:1.4,range:2.4,wait:1.4,hp:2,
    shade:{position:{set(){}}},mesh:{position:{set(){}},rotation:{}},goal:{copy(){}},spoken:true};
  const player={x:0,z:-6};
  const env=new Function('foes','player',`
    const stage=1,shots=[],camera={},floorAt=()=>0,walkable=()=>true;
    const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
    let clock=0,clear=true,fired=0;
    const sight=()=>clear,emit=()=>fired++;
    ${perception}
    resetPatrol(foes[0]);
    return {noise:hearNoise,tick(seconds,visible){
      clear=visible;
      for(let i=0;i<Math.round(seconds*50);i++){clock+=.02;enemies(.02);}
      return fired;
    }};
  `)([f],player);
  return {f,player,...env};
}
test('quiet pass behind patrol, noise through cover, loss and recovery of sight',()=>{
  const g=guard(),{f,player}=g;
  assert.equal(g.tick(.8,true),0);assert.equal(f.behaviour,'patrol');
  g.noise(3);assert.equal(f.memory,null);
  g.noise(8);assert.equal(g.tick(.4,false),0);assert.equal(f.behaviour,'search');
  const heard=f.memory.z;
  player.z=-11;
  assert.equal(g.tick(.3,false),0);assert.equal(f.memory.z,heard);
  assert.ok(f.z<0);
  assert.equal(g.tick(3,false),0);assert.equal(f.behaviour,'patrol');
  player.z=6;
  assert.equal(g.tick(.9,true),0);assert.equal(f.behaviour,'engage');assert.equal(f.locked,true);
  assert.equal(g.tick(.2,false),0);assert.equal(f.locked,false);assert.equal(f.behaviour,'search');
  assert.equal(g.tick(1.5,true),1);
});
