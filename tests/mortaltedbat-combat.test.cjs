'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');

const html=readFileSync(join(__dirname,'..','mortaltedbat.html'),'utf8');
const start=html.indexOf('/* SEARCH ANCHOR: TEDBAT_COMBAT_MODEL */');
const sandbox={};
runInNewContext(html.slice(start,html.indexOf('/* MORTAL TEDBAT',start)),sandbox);
const {createMatch,FIGHTERS,Rig,FLOOR_Y}=sandbox.TedbatModel;
const ids=Object.keys(FIGHTERS);
const list=(m,type)=>Array.from(m.events).filter(e=>e.type===type);
const tick=(m,p={},q={})=>m.update(1/120,[p,q]);
function duel(p1='martin',p2='diana',distance=135,extra={}){
  const m=createMatch({mode:'local',p1,p2,seed:937,...extra});
  m.s.fighters[0].x=520;m.s.fighters[1].x=520+distance;
  m.skipIntro();
  return m;
}
function advanceWhile(m,predicate){
  for(let i=0;i<120&&predicate();i++)tick(m);
  assert.ok(!predicate(),'Move did not reach the requested phase in one second');
}
function motion(pose,reference){
  return Math.max(...pose.joints.map(([x,y],i)=>Math.hypot(x-reference.joints[i][0],y-reference.joints[i][1])));
}

test('Normals start on the first 60 Hz frame. A low input no longer snaps to the full crouch',()=>{
  for(const id of ids)for(const dir of [1,-1]){
    const buttons=[{punch:true},{kick:true},{highKick:true},{down:true,punch:true},{down:true,kick:true}];
    for(const p of buttons){
      const m=duel(id,'lara',135*dir),rest=duel(id,'lara',135*dir);
      const f=m.s.fighters[0];
      m.update(1/60,[p]);rest.update(1/60);
      const jump=motion(Rig.debugPose(f),Rig.debugPose(rest.s.fighters[0]));
      const label=[id,dir,JSON.stringify(p),jump].join(' / ');
      assert.ok(jump>=2&&jump<28,label);
      assert.equal(f.action.phase,'startup',label);
      assert.equal(Rig.attackShape(f).length,0,label);
      advanceWhile(m,()=>f.action?.phase==='startup');
      assert.equal(list(m,'hit').length,1,label);
      assert.equal(f.action.phase,'active',label);
      assert.ok(f.action.t-f.action.definition.startup<1/120+1e-8,label);
      advanceWhile(m,()=>f.action?.phase==='active');
      assert.equal(Rig.attackShape(f).length,0,label);
    }
  }
});

test('Brief early input leaves recovery exactly once, with a fresh facing and the captured low modifier',()=>{
  for(const dir of [1,-1]){
    const m=duel('lara','martin',dir*405),[a,b]=m.s.fighters;
    tick(m,{punch:true});
    advanceWhile(m,()=>a.action.duration-a.action.t>.115);
    tick(m,{down:true,kick:true});
    b.x=a.x-135*dir;
    advanceWhile(m,()=>a.action?.kind==='punch');
    tick(m);
    assert.equal(a.action.kind,'sweep');
    assert.equal(a.action.facing,-dir);
    assert.equal(a.inputBuffer,null);
    for(let i=0;i<134;i++)tick(m);
    assert.equal(list(m,'attack').length,2);
    assert.equal(list(m,'hit').length,1);
  }
});

test('A confirmed strike accepts one link in hit stop, a blocked second strike cannot branch',()=>{
  const m=duel(),[a]=m.s.fighters;
  tick(m,{punch:true});
  advanceWhile(m,()=>!m.s.hitStop);
  const held=JSON.stringify(Rig.pose(a));
  tick(m,{punch:true});
  assert.equal(JSON.stringify(Rig.pose(a)),held);
  for(let i=0;i<90;i++)tick(m);
  assert.equal(list(m,'attack').length,2);
  assert.equal(list(m,'hit').length,2);
  // Delay the second input beyond the first stun to permit a true block.
  const guarded=duel();
  tick(guarded,{punch:true});
  for(let i=0;i<40;i++)tick(guarded,{}, {block:i>15});
  tick(guarded,{punch:true},{block:true});
  for(let i=0;i<48&&!list(guarded,'block').length;i++)tick(guarded,{}, {block:true});
  assert.equal(list(guarded,'block').length,1);
  assert.equal(guarded.s.fighters[0].action.step,2);
  tick(guarded,{down:true,kick:true});
  for(let i=0;i<90;i++)tick(guarded);
  assert.equal(list(guarded,'attack').length,2);
  assert.equal(list(guarded,'chain').length,0);
});

test('The body brakes without drift. Reversals, dash edges and a jump use independent inputs',()=>{
  for(const id of ids)for(const dir of [1,-1]){
    const m=duel(id,'lara',540),a=m.s.fighters[0];
    const forward=dir>0?{right:true}:{left:true},reverse=dir>0?{left:true}:{right:true};
    for(let i=0;i<20;i++)tick(m,forward);
    const x=a.x;
    tick(m);
    assert.equal(a.x,x);assert.ok(a.brake>0);
    tick(m,forward);assert.equal(list(m,'dash').length,1);
    for(let i=0;i<28;i++)tick(m,forward);
    const prev=a.x;tick(m,reverse);assert.ok((prev-a.x)*dir>0);
    tick(m,{up:true});assert.ok(a.jumpLoad>0);
    for(let i=0;i<150;i++)tick(m);
    assert.equal(a.y,FLOOR_Y);assert.equal(list(m,'land').length,1);
  }
});

test('Uppercuts compress, carry the fist through contact, launch and end in a grounded impact',()=>{
  for(const id of ids){
    const m=duel(id,'diana'),[a,b]=m.s.fighters;
    const root=()=>{const p=Rig.pose(a);return (p.hip||p.pelvis)[1]};
    const standing=root();
    tick(m,{punch:true,down:true});
    for(let i=0;i<7;i++)tick(m);
    assert.ok(root()>standing+5,id);
    advanceWhile(m,()=>!m.s.hitStop&&a.action?.phase!=='recovery');
    assert.equal(b.lastBlow.kind,'uppercut');
    assert.ok(b.vy<0&&!b.grounded);
    const low=Rig.pose(a).tip[1];
    advanceWhile(m,()=>a.action?.phase==='active'&&a.action.t<.23);
    assert.ok(Rig.pose(a).tip[1]<low-25,id);
    for(let i=0;i<105;i++)tick(m);
    assert.ok(b.grounded&&list(m,'knockdown').length===1);
    assert.equal(list(m,'land').length,1);
  }
});

test('All grabs hold the rolling body at the belt before letting go, including both facings',()=>{
  for(const hero of ids)for(const victim of ids)for(const dir of [1,-1])for(const gap of [105,148]){
    const m=duel(hero,victim,gap*dir),[a,b]=m.s.fighters;
    let samples=0;
    for(let i=0;i<95;i++){
      tick(m,{grab:i===0},{block:true});
      const g=m.s.grapple;
      if(!g||g.t/g.length>.24)continue;
      const p=Rig.pose(a),hand=hero==='ted'?p.legs[0].paw:p.frontWrist;
      const pivot=b.y-101-15*Math.sin(Math.PI*g.t/g.length);
      const distance=Math.hypot(a.x+dir*hand[0]-b.x,a.y+hand[1]-pivot);
      assert.ok(distance<=22,[hero,victim,dir,gap,i,distance].join(' / '));
      samples++;
    }
    assert.ok(samples>=15);
    assert.equal(list(m,'hit').length,1);
    assert.equal(list(m,'hit')[0].kind,'throw');
  }
});

test('Danger follows the lower life percentage. Only new per-round peaks trigger a cue',()=>{
  const m=duel('ted','lara',400),[a,b]=m.s.fighters;
  b.hp=50;tick(m);assert.equal(m.s.tension,1);
  b.hp=25;tick(m);assert.equal(m.s.tension,2);
  b.hp=10;tick(m);assert.equal(m.s.tension,2);assert.ok(b.comeback);
  a.hp=9;tick(m);assert.equal(m.s.tension,3);assert.equal(a.comeback,false);
  b.hp=70;tick(m);assert.ok(a.comeback);
  a.meter=100;tick(m,{special4:true});
  for(let i=0;i<100;i++)tick(m);
  assert.equal(a.hp,27);assert.equal(m.s.tension,1);
  a.hp=8;tick(m);assert.equal(m.s.tension,3);
  assert.deepEqual(list(m,'tension').map(e=>[e.level,e.slot]),[[1,1],[2,1],[3,0]]);
  m.s.timer=.001;tick(m);assert.equal(m.s.tension,0);
  m.nextRound();
  assert.equal(m.s.tensionPeak,0);
  assert.ok(!a.comeback&&!b.comeback);
  m.skipIntro();a.hp=9;tick(m);
  assert.deepEqual(list(m,'tension').map(e=>e.level),[1,2,3,3]);
});

test('A lethal strike has no danger cue. A survivor enters once at the correct intensity',()=>{
  const m=duel(),[a,b]=m.s.fighters;
  tick(m,{punch:true});
  advanceWhile(m,()=>a.action.t+1/120+1e-9<a.action.definition.startup);
  b.hp=1;tick(m);
  assert.equal(m.s.phase,'roundover');assert.equal(list(m,'tension').length,0);
  const next=duel('ted','martin',335,{mode:'survival',life:9});
  assert.equal(next.s.tension,3);
  assert.ok(next.s.fighters[0].comeback);
  for(let i=0;i<24;i++)tick(next);
  assert.equal(list(next,'tension').length,1);
});

test('Shared boss health normalises by 130 and credits a comeback to both partners',()=>{
  const m=duel('martin','duo',400,{mode:'arcade'}),[a,b,c]=m.s.fighters;
  assert.equal(b.maxHp,130);
  b.hp=c.hp=13;tick(m);
  assert.equal(m.s.tension,2);assert.ok(b.comeback&&c.comeback&&!a.comeback);
  assert.deepEqual(list(m,'tension').map(e=>[e.level,e.slot]),[[2,1]]);
  const rival=duel('lara','ted',400,{mode:'arcade',tier:'rival'});
  rival.s.fighters[1].hp=55;tick(rival);assert.equal(rival.s.tension,1);
  const boss=duel('lara','martin',400,{mode:'arcade',tier:'midboss'});
  boss.s.fighters[1].hp=30;tick(boss);assert.equal(boss.s.tension,2);
});

test('Practice modes stay quiet and a stored training frame is deterministic through braking',()=>{
  for(const mode of ['training','challenge']){
    const m=duel('martin','ted',300,{mode});
    m.s.fighters[0].hp=4;
    for(let i=0;i<12;i++)tick(m,{right:true});
    tick(m);assert.ok(m.s.fighters[0].brake>0);
    assert.equal(m.s.tension,0);assert.equal(list(m,'tension').length,0);
    assert.equal(m.s.fighters[0].comeback,false);
    if(mode==='training'){
      m.markTraining();tick(m);
      const next=JSON.stringify(m.s);
      m.restoreTraining();tick(m);assert.equal(JSON.stringify(m.s),next);
    }
  }
});

test('Changing low life posture alone does not slow down a fighter or change the recovery window',()=>{
  for(const id of ids){
    const fresh=duel(id,'martin',390),low=duel(id,'martin',390);
    const a=fresh.s.fighters[0],b=low.s.fighters[0];
    b.hp=25;
    tick(fresh);tick(low);
    assert.ok(motion(Rig.debugPose(a),Rig.debugPose(b))>5,id);
    for(let n=0;n<100;n++){
      const input=n<16?{right:true}:n===16?{kick:true}:{};
      tick(fresh,input);tick(low,input);
      assert.equal(a.x,b.x);
      assert.equal(a.action?.phase,b.action?.phase);
      assert.equal(a.action?.t,b.action?.t);
    }
  }
});
