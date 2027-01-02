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

function crossOver(j,frame,from='martin',against='diana',gap=135,stance={},dir=j?-1:1,moveUntil=70){
  const m=duel(j?against:from,j?from:against,gap),f=m.s.fighters;
  const jumper=f[j],striker=f[1-j],mid=(jumper.x+striker.x)/2;
  // Swap the slots independently from the approach direction, around the same world midpoint.
  jumper.x=mid-dir*gap/2;striker.x=mid+dir*gap/2;
  let facing,aimError;
  const phases=new Set();
  for(let i=0;i<70;i++){
    const input=[],x=jumper.x;
    input[j]={up:i===0,[dir>0?'right':'left']:i<moveUntil};
    input[1-j]=i<frame?stance:{punch:i===frame};
    m.update(1/60,input);
    const a=striker.action;
    if(i===frame){
      assert.equal(a?.phase,'startup');
      facing=a.facing;aimError=a.targetX-x;
    }
    if(!a)continue;
    assert.equal(a.facing,facing);
    assert.equal(striker.facing,facing);
    if(a.phase==='active'&&!phases.has('active')){
      const p=Rig.pose(striker),tip=Rig.attackShape(striker,p)[0];
      assert.ok(p.tip[0]>0);
      assert.equal(tip.x,striker.x+facing*p.tip[0]);
      assert.equal(tip.y,striker.y+p.tip[1]);
    }
    phases.add(a.phase);
  }
  assert.deepEqual([...phases],['startup','active','recovery']);
  const hits=list(m,'hit');
  const contacts=hits.map(e=>[e.zone,e.airborne,e.dir*dir,+((e.x-mid)*dir).toFixed(6),+e.y.toFixed(6)]);
  const time=m.s.lastContact?.time;
  return {outcome:[facing*dir,jumper.hp,hits.length],aimError,time,contacts};
}

test('Martin crossing Diana at 60 Hz gives the same punch on frames 29, 30 and 31 from either side and slot',()=>{
  for(const frame of [29,30,31])for(const j of [0,1])for(const dir of [1,-1]){
    const result=crossOver(j,frame,'martin','diana',135,{},dir);
    assert.deepEqual(result.outcome,frame===31?[1,93,1]:[-1,100,0],[frame,j,dir].join(' / '));
  }
});

test('Mirrored jump-ins keep the same aim, damage and world contacts for every pairing and stance',()=>{
  for(const from of ids)for(const against of ids)for(const stance of [{},{down:true},{block:true}]){
    for(const [gap,frame] of [[135,30],[167,42]]){
      const label=[from,against,JSON.stringify(stance),gap,frame].join(' / ');
      const left=crossOver(0,frame,from,against,gap,stance);
      const right=crossOver(1,frame,from,against,gap,stance);
      assert.equal(left.aimError,0,label);
      assert.deepEqual(left,right,label);
      if(frame===42)assert.equal(left.contacts.length,1,label);
    }
  }
});

test('An exact tie holds the previous facing until the free fighter crosses, even without a collision test',()=>{
  for(const dir of [1,-1]){
    const m=duel('lara','martin',dir),[a,b]=m.s.fighters;
    a.grounded=false;a.y-=160;
    tick(m);
    a.x=b.x;
    tick(m);
    assert.deepEqual([a.facing,b.facing],[dir,-dir]);
    tick(m,{[dir>0?'right':'left']:true},{punch:true});
    assert.deepEqual([a.facing,b.facing,b.action?.facing],[-dir,-dir,-dir]);
  }
});

test('A vertical landing resolves to the last unambiguous side even with the player slots reversed',()=>{
  // Ted stops exactly over Lara for 16 frames before their bodies meet.
  for(const j of [0,1])for(const dir of [1,-1]){
    const result=crossOver(j,47,'ted','lara',149.625,{},dir,34);
    assert.deepEqual(result.outcome,[-1,93,1]);
  }
});

test('A punch that crosses a moving leg between samples still hits on both sides',()=>{
  const left=crossOver(0,40,'martin','diana',222);
  assert.deepEqual(left,crossOver(1,40,'martin','diana',222));
  assert.deepEqual(left.outcome,[-1,93,1]);
  assert.equal(left.contacts[0][0],'legs');
});

test('Simultaneous lethal punches give both players a hit and neither a round win',()=>{
  for(const id of ids)for(const dir of [1,-1]){
    const m=duel(id,id,135*dir),[a,b]=m.s.fighters;
    a.hp=b.hp=1;
    tick(m,{punch:true},{punch:true});
    advanceWhile(m,()=>m.s.phase==='fight');
    assert.deepEqual([a.hp,b.hp,a.wins,b.wins],[0,0,0,0]);
    assert.deepEqual(list(m,'hit').map(e=>e.target).sort(),[0,1]);
    assert.ok(m.s.draw&&m.s.phase==='roundover'&&m.s.roundWinner===null);
    assert.equal(list(m,'finishPrompt').length,0);
    assert.ok(m.nextRound());assert.equal(m.s.round,1);
  }
});

test('Each Duo partner aims at the starting position. The hero targets the new nearest partner on the next step',()=>{
  for(const slot of [1,2])for(const dir of [1,-1]){
    const m=duel('ted','duo',150,{mode:'arcade'}),f=m.s.fighters;
    const hero=f[0],boss=f[slot],mate=f[3-slot],start=hero.x;
    boss.x=start+dir*145;mate.x=start-dir*146;boss.perfectTime=.16;
    tick(m,{[dir>0?'left':'right']:true});
    assert.equal(boss.action?.targetX,start);
    assert.equal(boss.action.aimY,-140);
    assert.equal(boss.action.facing,-dir);
    tick(m,{punch:true});
    assert.equal(hero.action?.targetX,mate.x);
    assert.equal(hero.action.facing,-dir);
  }
});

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
      assert.equal(Rig.debugPose(f).phase,'Kontakt',label);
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

function plantedFeet(f){
  const p=Rig.pose(f);
  const feet=f.id==='ted'?p.legs.map(l=>[l.paw,l.near?9:12]):[[p.frontFoot,12],[p.rearFoot,12]];
  return feet.map(([[x,y],pad])=>Math.abs(y+pad)<1e-8?f.x+x*f.facing:null);
}

test('Equal pressure plants every shoe and paw without walking, dust or sound until release',()=>{
  for(const id of ids){
    const m=duel(id,id,260),[a,b]=m.s.fighters;
    const press=()=>tick(m,{right:true},{left:true});
    for(let i=0;i<120;i++)press();
    const stance=()=>[a,b].map(f=>[f.x,f.travel,f.walk,...plantedFeet(f)]);
    const held=stance();
    assert.ok(held.flat().every(Number.isFinite),id);
    m.events.length=0;
    for(let i=0;i<240;i++){
      press();
      assert.deepEqual(stance(),held,id);
      assert.equal(a.state,'brace',id);assert.equal(b.state,'brace',id);
      assert.ok(!m.s.effects.some(e=>e.kind==='dust'),id);
    }
    assert.equal(list(m,'footfall').length,0,id);
    tick(m,{right:true});
    assert.ok(a.x>held[0][0]&&a.travel>held[0][1]&&a.state==='walk',id);
    assert.ok(b.x>held[1][0]&&b.travel===held[1][1]&&b.walk===held[1][2],id);
  }
});

test('Forward and reverse steps sound once when the visible foot lands and raise dust there',()=>{
  for(const id of ids)for(const dir of [1,-1]){
    const m=duel(id,'lara',410*dir),a=m.s.fighters[0];
    let feet=plantedFeet(a),distance=0;
    for(const sign of [dir,-dir]){
      let contacts=0;
      for(let i=0;i<100;i++){
        const x=a.x;
        m.events.length=0;
        tick(m,{right:sign>0,left:sign<0});
        distance+=Math.abs(a.x-x);
        assert.ok((a.x-x)*sign>0&&Math.abs(a.travel-(a.x-520)*dir)<1e-7,id);
        assert.ok(Math.abs(a.walk-distance*Math.PI/(id==='ted'?120:171))<1e-7,id);
        const prev=feet;feet=plantedFeet(a);
        if(a.blendTime>0)continue;
        const landed=feet.filter((x,j)=>x!==null&&prev[j]===null);
        const steps=list(m,'footfall');
        assert.equal(steps.length,landed.length,[id,dir,sign,i].join('/'));
        for(const [j,x] of landed.entries()){
          assert.ok(steps[j].slot===0&&steps[j].y===FLOOR_Y&&Math.abs(steps[j].x-x)<1e-6);
          assert.ok(m.s.effects.some(e=>e.kind==='dust'&&!e.t&&e.y===FLOOR_Y&&Math.abs(e.x-x)<1e-6));
          contacts++;
        }
      }
      assert.ok(contacts>=(id==='ted'?7:2),id);
    }
  }
});

test('Restarting a walk never sounds a resting foot or a paw still raised from guard or a jump',()=>{
  for(const id of ids)for(const change of ['rest','block','jump']){
    const m=duel(id,id,640),a=m.s.fighters[0];
    const stop={martin:34,diana:33,lara:28,ted:12}[id];
    let contacts=0;
    for(let i=0;i<210;i++){
      m.events.length=0;
      tick(m,{right:change!=='rest'||i<stop||i>=stop+40,
        up:change==='jump'&&i===30,block:change==='block'&&i>20&&i<40});
      const steps=list(m,'footfall');
      if(change==='rest'&&i===stop+40)assert.equal(steps.length,0,id);
      for(const e of steps){
        assert.ok(plantedFeet(a).some(x=>x!==null&&Math.abs(x-e.x)<1e-6),[id,change,i].join('/'));
        contacts++;
      }
    }
    assert.ok(contacts>0);
  }
});

test('Only movement under a fighter’s own power counts when pushing, resisting or retreating',()=>{
  for(const dir of [1,-1])for(const other of [0,-1,1]){
    const m=duel('lara','martin',dir*80),[a,b]=m.s.fighters;
    const move=d=>({right:d>0,left:d<0}),x=a.x,y=b.x;
    for(let i=0;i<120;i++)tick(m,move(dir),move(dir*other));
    assert.ok((b.x-y)*dir>0&&Math.abs(a.travel-(a.x-x)*dir)<1e-7);
    const retreat=other===1?FIGHTERS.martin.speed:0;
    assert.ok(Math.abs(b.travel+retreat)<1e-7&&Math.abs(b.walk-retreat*Math.PI/171)<1e-7);
    assert.equal(list(m,'footfall').some(e=>e.slot===1),!!retreat);
  }
});

test('Corner pressure stops after the final separation pass, including both members of the duo',()=>{
  for(const dir of [1,-1])for(const duo of [false,true]){
    const m=duo?duel('martin','duo',82*dir,{mode:'arcade'}):duel('martin','diana',82*dir);
    const [a,b,c]=m.s.fighters,wall=dir>0?sandbox.TedbatModel.WIDTH-90:90;
    if(duo){b.ai.think=c.ai.think=50;c.x=b.x+dir*80;}
    const press=()=>tick(m,{right:dir>0,left:dir<0});
    for(let i=0;i<100;i++)press();
    assert.ok(a.travel>0&&Math.abs(a.travel-(a.x-520)*dir)<1e-7);
    for(let i=0;i<750;i++)press();
    assert.equal((c||b).x,wall);
    const snapshot=()=>m.s.fighters.map(f=>[f.x,f.travel,f.walk]);
    const held=snapshot();m.events.length=0;
    for(let i=0;i<120;i++)press();
    assert.deepEqual(snapshot(),held);assert.equal(a.state,'brace');
    assert.equal(list(m,'footfall').length,0);
    assert.ok(!m.s.effects.some(e=>e.kind==='dust'));
  }
});

test('A dash into the wall cannot create dust, footsteps or distance',()=>{
  for(const dir of [-1,1]){
    const m=duel('ted','lara',-340*dir),a=m.s.fighters[0];
    a.x=dir>0?sandbox.TedbatModel.WIDTH-90:90;
    const input={right:dir>0,left:dir<0};
    tick(m,input);tick(m);tick(m,input);
    assert.equal(list(m,'dash').length,1);
    for(let i=0;i<24;i++){
      tick(m,input);
      assert.equal(a.state,'brace');
      assert.ok(!m.s.effects.some(e=>e.kind==='dust'));
    }
    assert.equal(list(m,'footfall').length,0);
    assert.equal(a.travel,0);
  }
});

test('Hit stop, recoil, grapples, advancing specials and teleports never add voluntary steps',()=>{
  for(const [id,key,event] of [['martin','punch','hit'],['martin','grab','grip'],['diana','special3','hit'],['lara','special3','teleport']]){
    const m=duel(id,'martin'),[a,b]=m.s.fighters;
    for(let i=0;i<180;i++){
      const frozen=m.s.hitStop>1e-8,x=a.x,y=b.x;
      tick(m,{[key]:!i});
      if(frozen)assert.deepEqual([a.x,b.x],[x,y]);
      assert.deepEqual([a.travel,a.walk,b.travel,b.walk],[0,0,0,0],key);
    }
    assert.equal(list(m,event).length,1,key);assert.equal(list(m,'footfall').length,0);
    assert.ok(event==='teleport'?a.x>b.x:b.x!==655,key);
  }
});

test('Leaving a brace preserves the timing and full reach of a normal punch',()=>{
  for(const id of ids){
    const m=duel(id,id,260),idle=duel(id,id,260);
    for(let i=0;i<120;i++){tick(m,{right:true},{left:true});tick(idle);}
    const [a,b]=m.s.fighters,[r,s]=idle.s.fighters;
    assert.equal(a.state,'brace');
    // Hold both targets out of reach so hit reactions cannot bend either arm.
    r.x=a.x;s.x=b.x=a.x+400;
    for(let i=0;i<60;i++){
      tick(m,{punch:!i});tick(idle,{punch:!i});
      assert.equal(a.action?.phase,r.action?.phase,id);
      assert.deepEqual(Rig.attackShape(a),Rig.attackShape(r),id);
    }
    assert.equal(list(m,'attack').length,1);assert.equal(a.action,null);
  }
});

test('Mutual grabs break once on step 21 and return both slots to play together, even in mirrors',()=>{
  for(const p1 of ids)for(const p2 of ids)for(const dir of [1,-1]){
    const m=duel(p1,p2,126*dir),[a,b]=m.s.fighters,label=[p1,p2,dir].join('/');
    for(let i=1;i<=120;i++){
      tick(m,{grab:true},{grab:true});
      assert.equal(m.s.hitStop,0,label);
      assert.equal(m.s.grapple,null,label);
      assert.equal(list(m,'grabBreak').length,i<21?0:1,label);
      const kind=i<21?'grab':i<39?'grabBreak':undefined;
      assert.deepEqual([a.action?.kind,b.action?.kind],[kind,kind],label);
      if(i===21){
        assert.equal(a.action.duration,.15);
        assert.equal(b.action.duration,.15);
        assert.equal(m.s.effects.filter(e=>e.kind==='grabBreak').length,1);
      }
      if(i>=20&&i<=26){
        // Reach the same point on the last windup sample and hold it through the push.
        const x=(a.x+b.x)/2,contact=list(m,'grabBreak')[0];
        for(const f of [a,b]){
          const [dx,dy]=Rig.pose(f).tip;
          assert.ok(Math.abs(f.x+dx*f.facing-x)<=6,label);
          if(contact)assert.ok(Math.abs(f.y+dy-contact.y)<=6,label);
        }
      }
      if(i===39)assert.deepEqual([a.state,b.state],['idle','idle'],label);
    }
    assert.deepEqual(list(m,'attack').map(e=>e.slot),[0,1],label);
    for(const name of ['grip','hit','block','miss','chain'])assert.equal(list(m,name).length,0,label);
    for(const f of [a,b]){
      assert.deepEqual([f.hp,f.damageTaken,f.combo,f.comboDamage,f.inputBuffer],[100,0,0,0,null],label);
      assert.ok(f.meter<=55+2.2+1e-8,label); // Passive regeneration only.
    }
  }
});

test('One step of initiative wins every pairing on either side with exactly one throw',()=>{
  for(const p1 of ids)for(const p2 of ids)if(p1!==p2)for(const dir of [1,-1])for(const first of [0,1]){
    const m=duel(p1,p2,dir*126),a=m.s.fighters[first],b=m.s.fighters[1-first];
    const label=[p1,p2,dir,first].join('/');
    for(let i=0;i<120;i++){
      tick(m,{grab:i===first},{grab:i===1-first});
      if(i===20)assert.equal(m.s.grapple?.from,first,label);
    }
    const damage=Math.round(16*FIGHTERS[a.id].power*FIGHTERS[b.id].defense);
    assert.equal(list(m,'grabBreak').length,0,label);
    assert.deepEqual(list(m,'grip').map(e=>e.slot),[first],label);
    assert.deepEqual(list(m,'hit').map(e=>[e.source,e.target,e.kind,e.damage]),[[first,1-first,'throw',damage]],label);
    assert.deepEqual([a.hp,b.hp,a.damageTaken,b.damageTaken],[100,100-damage,0,damage],label);
  }
});

test('First valid contact, not slot order or an earlier start outside reach, resolves a grab',()=>{
  for(const first of [0,1]){
    const m=duel(),early=[{},{}],both=[{grab:true},{grab:true}];
    early[first]={grab:true};
    m.update(.002,early);
    for(let i=0;i<20;i++)m.update(1/120,both);
    assert.equal(m.s.grapple,null);
    tick(m); // Both enter the active phase inside this one step.
    assert.equal(m.s.grapple?.from,first);
    assert.equal(list(m,'grabBreak').length,0);

    const delayed=duel('ted','lara',148.01),[a,b]=delayed.s.fighters;
    delayed.update(1/120,early);
    for(let i=0;i<22;i++)delayed.update(1/120,both);
    assert.deepEqual([a.action.phase,b.action.phase],['active','active']);
    assert.equal(delayed.s.grapple,null);
    assert.equal(list(delayed,'grabBreak').length,0);
    b.x=a.x+148;
    tick(delayed);
    assert.equal(list(delayed,'grabBreak').length,1);
    assert.equal(delayed.s.grapple,null);
  }
  const miss=duel('diana','martin',148.01);
  tick(miss,{grab:true},{grab:true});
  const {startup,active,range}=miss.s.fighters[0].action.definition;
  assert.deepEqual([startup,active,range],[.17,.075,148]);
  for(let i=1;i<30;i++)tick(miss);
  assert.equal(list(miss,'miss').length,2);
  assert.equal(list(miss,'grabBreak').length+list(miss,'grip').length,0);
});

test('Only two valid contacts can break. A jump escapes and an early fist interrupts startup',()=>{
  for(const slot of [0,1]){
    const m=duel(),pair=(a,b)=>slot?[b,a]:[a,b];
    m.s.fighters[slot].invulnerable=.3;
    tick(m,{grab:true},{grab:true});
    for(let i=0;i<21;i++)tick(m);
    assert.equal(m.s.grapple?.from,slot);
    assert.equal(list(m,'grabBreak').length,0);
    for(const defence of ['stun','jump','punch']){
      const d=duel();
      if(defence==='stun')d.s.fighters[slot].stun=.3;
      tick(d,...pair({punch:defence==='punch',up:defence==='jump'},{grab:true}));
      for(let i=0;i<40;i++)tick(d);
      assert.equal(list(d,'grip').length+list(d,'grabBreak').length,0);
      if(defence==='jump')assert.equal(list(d,'jump').length,1);
      if(defence==='punch')assert.deepEqual(list(d,'hit').map(e=>[e.source,e.counter]),[[slot,true]]);
    }
  }
});

test('A projectile released on the contact step interrupts once without announcing a phantom grip',()=>{
  for(const slot of [0,1])for(const dir of [1,-1]){
    const m=duel(slot?'lara':'martin',slot?'martin':'lara',126*dir);
    for(let i=0;i<90;i++){
      const inputs=[{grab:i===5},{special2:i===0}];
      tick(m,...(slot?inputs.reverse():inputs));
    }
    assert.equal(list(m,'projectile').filter(e=>e.stage==='spawn').length,1);
    assert.deepEqual(list(m,'hit').map(e=>[e.target,e.kind]),[[slot,'ice']]);
    assert.equal(list(m,'grip').length+list(m,'grabBreak').length,0);
    assert.equal(m.s.grapple,null);
  }
});

test('A corner passes the blocked recoil to the free fighter and a new press works after separation',()=>{
  for(const dir of [1,-1]){
    const distances=[];
    for(const x of [640,dir>0?90:1190]){
      const m=duel(),[a,b]=m.s.fighters;
      a.x=x;b.x=x+dir*110;
      for(let i=0;i<39;i++)tick(m,{block:true,punch:true},{grab:true});
      assert.equal(list(m,'grabBreak').length,1);
      assert.deepEqual([a.action,b.action],[null,null]);
      assert.ok(a.x>=90&&a.x<=1190&&b.x>=90&&b.x<=1190);
      if(x===640)assert.ok((a.x-x)*dir<0);
      else assert.equal(a.x,x);
      distances.push((b.x-a.x)*dir);
      tick(m);b.x=a.x+dir*126;
      tick(m,{grab:true});
      advanceWhile(m,()=>!m.s.grapple);
      assert.equal(m.s.grapple.from,0);
    }
    assert.ok(distances[0]>110&&Math.abs(distances[0]-distances[1])<1e-8);
  }
  const low=duel();
  tick(low,{block:true,down:true,punch:true},{block:true});
  assert.equal(low.s.fighters[0].action.key,'lowPunch');
  assert.ok(low.s.fighters[1].blocking);
});

test('Duo partners attacking the same hero are not a reciprocal pair. Either partner can break a grab by the hero',()=>{
  for(const slot of [1,2]){
    const m=duel('martin','duo',126,{mode:'arcade'}),f=m.s.fighters;
    for(const boss of f.slice(1))boss.ai.think=10;
    f[slot].x=f[0].x+126;f[3-slot].x=f[0].x-280;
    f[slot].inputBuffer={key:'grab',ttl:.19};
    tick(m,{grab:true});
    for(let i=0;i<20;i++)tick(m);
    assert.equal(list(m,'grabBreak').length,1);
    assert.equal(f[slot].action.kind,'grabBreak');
    assert.equal(f[3-slot].action,null);
    assert.equal(m.s.grapple,null);
  }
  // The AI normally staggers its attacks. Supply two already running windups around one target.
  const pair=duel('diana','lara',-252);
  tick(pair,{grab:true},{grab:true});
  for(const reciprocal of [false,true]){
    const m=duel('martin','duo',126,{mode:'arcade'}),[hero,diana,lara]=m.s.fighters;
    lara.x=hero.x-131;diana.ai.think=lara.ai.think=10;
    [diana.action,lara.action]=pair.s.fighters.map(f=>({...f.action,id:f.slot+2,t:0}));
    for(let i=0;i<100;i++)tick(m,{grab:reciprocal&&!i});
    // A third hand cannot take the hero on the tick after a mutual break.
    assert.equal(list(m,'grabBreak').length,reciprocal?1:0);
    assert.equal(list(m,'grip').length,reciprocal?0:1);
    assert.deepEqual(list(m,'hit').map(e=>[e.kind,e.target]),reciprocal?[]:[['throw',0]]);
  }
});

test('Duo throws leave space for the other partner at landing and during a wall pivot',()=>{
  for(const dir of [1,-1])for(const [id,start,gap,third] of [['martin',520,126,335],['ted',90,126,296]]){
    const m=duel(id,'duo',gap,{mode:'arcade'}),[hero,diana,lara]=m.s.fighters;
    const place=x=>dir===1?x:1280-x;
    hero.x=place(start);diana.x=place(start+gap);lara.x=place(third);
    diana.ai.think=lara.ai.think=10;
    for(let i=0;i<110;i++){
      const before=m.s.fighters.map(f=>f.x);
      tick(m,{grab:i===0});
      if(i>=85){
        for(const f of m.s.fighters)assert.ok(Math.abs(before[f.slot]-f.x)<=6);
        assert.ok(Math.abs(lara.x-diana.x)>=80-1e-8);
        assert.ok(Math.abs(lara.x-hero.x)>=(id==='ted'?107:80)-1e-8);
      }
    }
    assert.deepEqual(list(m,'hit').map(e=>[e.kind,e.target]),[['throw',1]]);
    assert.equal(diana.hp,lara.hp);
  }
});

test('Equal input times give the same grab outcomes at 30, 60, 120 and 144 Hz',()=>{
  for(const hz of [30,60,120,144]){
    for(const [t1,t2,first] of [[0,0,null],[0,1/120,0],[1/120,0,1]]){
      const m=duel('martin','diana',126);
      // Split the display frame exactly at each input edge, including at 30 Hz.
      const times=Array.from({length:hz+1},(_,i)=>i/hz);
      if(!times.includes(1/120))times.splice(times.findIndex(t=>t>1/120),0,1/120);
      for(let i=1;i<times.length;i++){
        const t=times[i-1];
        m.update(times[i]-t,[{grab:t>=t1},{grab:t>=t2}]);
      }
      assert.equal(list(m,'grabBreak').length,first===null?1:0);
      assert.deepEqual(list(m,'grip').map(e=>e.slot),first===null?[]:[first]);
      assert.deepEqual(list(m,'hit').map(e=>[e.source,e.damage]),first===null?[]:[[first,first?15:17]]);
    }
    // The active window ends at 245 ms, sometimes between two samples.
    for(const expiry of [.242,.245]){
      const m=duel();
      m.s.fighters[1].invulnerable=expiry;
      for(let i=0;i<hz;i++)m.update(1/hz,[{grab:!i}]);
      assert.equal(list(m,'grip').length,expiry<.245?1:0,[hz,expiry].join('/'));
      assert.equal(list(m,'miss').length,expiry<.245?0:1,[hz,expiry].join('/'));
    }
    const specials=duel('diana','lara',500);
    for(let i=0;i<hz;i++)specials.update(1/hz,[{special2:!i},{special3:!i}]);
    assert.equal(list(specials,'teleport').length,1);
    assert.equal(list(specials,'projectile').filter(e=>e.stage==='spawn').length,2);
  }
});

function wallGrab(id,dir,mode='local'){
  const m=duel(id,'diana',126,{mode}),[a,b]=m.s.fighters;
  a.x=dir===1?90:1190;b.x=a.x+dir*126;
  return m;
}

test('Corner back throws move continuously through release, retain a support foot and land once',()=>{
  for(const id of ['martin','ted'])for(const dir of [1,-1]){
    const m=wallGrab(id,dir),[a,b]=m.s.fighters;
    let peak=0,height=0;
    for(let i=1;i<=140;i++){
      const x=a.x,before=plantedFeet(a);
      tick(m,{grab:i===1},{block:true,down:dir<0});
      peak=Math.max(peak,Math.abs(a.x-x));
      height=Math.max(height,FLOOR_Y-b.y);
      assert.ok(a.x>=90&&a.x<=1190&&b.x>=90&&b.x<=1190);
      if(i>=21&&i<86){
        const h=m.s.grapple;
        assert.equal(h?.length,.54);
        assert.equal(b.damageTaken,0);
        // At least one support point must remain fixed in the arena until the facing flips.
        assert.ok(plantedFeet(a).some((foot,j)=>foot!==null&&before[j]!==null&&Math.abs(foot-before[j])<1e-7),
          [id,dir,i].join('/'));
        const u=h.t/h.length;
        if(u<=.24){
          const p=Rig.pose(a),hand=id==='ted'?p.legs[0].paw:p.frontWrist;
          assert.ok(Math.hypot(a.x+dir*hand[0]-b.x,a.y+hand[1]-b.y+101+15*Math.sin(Math.PI*u))<=22);
        }
      }
      if(i===86){
        assert.equal(m.s.grapple,null);
        assert.ok((a.x-b.x)*dir>=110);
        assert.equal(b.damageTaken,17);
        assert.ok(b.juggled&&!b.grounded&&b.vy<0);
        assert.equal(m.s.effects.filter(e=>e.kind==='dust'&&e.t===0).length,1);
      }
    }
    assert.ok(peak>0&&peak<=6,[id,dir,peak].join('/'));
    assert.ok(Math.abs(height-(id==='martin'?205:125))<.1);
    assert.ok(b.grounded&&b.downTime>0&&(a.x-b.x)*dir>=110);
    for(const event of ['grip','hit','knockdown','land'])assert.equal(list(m,event).length,1);
    assert.equal(list(m,'hit')[0].kind,'throw');
    assert.equal(list(m,'block').length,0);
  }
});

test('Zero delta preserves a wall throw. Restoring a training throw repeats it exactly and reset clears it',()=>{
  for(const id of ['martin','ted']){
    const m=wallGrab(id,1,'training');
    tick(m,{grab:true});
    for(let i=1;i<53;i++)tick(m);
    assert.ok(m.s.grapple&&m.markTraining());
    const paused=JSON.stringify(m.s);
    m.update(0);
    assert.equal(JSON.stringify(m.s),paused);
    const continueThrow=()=>{
      for(let i=0;i<80;i++)tick(m);
      assert.equal(list(m,'hit').length,1);
      assert.equal(list(m,'land').length,1);
      return JSON.stringify(m.s);
    };
    const result=continueThrow();
    assert.ok(m.restoreTraining());
    assert.equal(JSON.stringify(m.s),paused);
    assert.equal(continueThrow(),result);
    assert.ok(m.restoreTraining()&&m.resetTraining());
    assert.equal(m.s.grapple,null);
    for(let i=0;i<90;i++)tick(m);
    assert.equal(list(m,'hit').length,0);
    for(const f of m.s.fighters)assert.deepEqual([f.action,f.hp,f.y,f.grounded],[null,100,FLOOR_Y,true]);
  }
});

test('Lethal wall throws count once, then reset for the next round or open the final prompt',()=>{
  for(const wins of [0,1]){
    const m=wallGrab('ted',-1),[a,b]=m.s.fighters;
    a.wins=wins;b.hp=1;
    tick(m,{grab:true});advanceWhile(m,()=>m.s.phase==='fight');
    assert.equal(m.s.grapple,null);
    assert.deepEqual([a.wins,b.hp,m.s.roundWinner,m.s.roundReason],[wins+1,0,0,'ko']);
    assert.equal(m.s.phase,wins?'finish':'roundover');
    for(const event of ['grip','hit','ko'])assert.equal(list(m,event).length,1);
    assert.equal(list(m,'finishPrompt').length,wins);
    if(!wins){
      assert.ok(m.nextRound());
      assert.deepEqual([m.s.round,m.s.phase,a.action,b.action,b.hp,m.s.grapple],[2,'intro',null,null,100,null]);
    }
  }
});

function waitForThrowSignal(m){
  for(let i=0;i<120&&m.s.drill.phase==='ready';i++)m.update(1/60);
  assert.equal(m.s.drill.phase,'signal');
  assert.equal(m.s.drill.result,null);
}

test('Wurfduell needs a real break, then an earlier grip on the other side in every pairing',()=>{
  for(const p1 of ids)for(const p2 of ids){
    const m=duel(p1,p2,126,{mode:'training'});
    assert.ok(m.setCounterDrill('throwDuel'));
    for(const side of [1,-1]){
      const [a,b]=m.s.fighters,d=m.s.drill;
      assert.equal(b.x-a.x,126*side);
      assert.equal(a.facing,side);assert.equal(b.facing,-side);
      waitForThrowSignal(m);
      assert.equal(d.cue,side===1?'Jetzt gemeinsam greifen!':'Jetzt früher greifen!');
      m.update(1/60,[side===1?{grab:true}:{block:true,punch:true}]);
      assert.equal(a.action.kind,'grab');
      assert.equal(Boolean(b.action),side===1);
      advanceWhile(m,()=>d.phase!=='windup');
      assert.equal(b.action.kind,'grab');
      assert.equal(d.result,null);
      advanceWhile(m,()=>!d.result);
      assert.equal(d.result,'success');
      assert.equal(d.cue,side===1?'Gleichzeitig abgewehrt':'Dein Griff war früher');
      assert.equal(d.wins,side===1?1:2);assert.equal(d.tries,d.wins);
      assert.equal(list(m,'grabBreak').length,side===1?1:0);
      assert.deepEqual(list(m,'grip').map(e=>e.slot),side===1?[]:[0]);
      m.resetTraining();
    }
  }
});

test('Wurfduell retries misses and late grabs, replays the windup and preserves free guard',()=>{
  assert.equal(duel().setCounterDrill('throwDuel'),false);
  const m=duel('ted','lara',126,{mode:'training'});
  m.setTrainingGuard('low');m.setCounterDrill('throwDuel');
  waitForThrowSignal(m);advanceWhile(m,()=>!m.s.drill.result);
  assert.equal(m.s.drill.cue,'Zu spät');assert.equal(m.s.drill.result,'retry');
  assert.equal(list(m,'grip')[0].slot,1);
  m.resetTraining();assert.equal(m.s.drill.side,-1);
  waitForThrowSignal(m);tick(m,{right:true,grab:true});
  assert.ok(m.markTraining());
  function replay(){
    m.events.length=0;
    advanceWhile(m,()=>!m.s.drill.result);
    assert.equal(m.s.drill.result,'success');
    return JSON.stringify([m.s,m.events]);
  }
  const saved=replay();
  m.resetTraining();waitForThrowSignal(m);
  m.s.fighters[0].x-=60;
  tick(m,{grab:true});advanceWhile(m,()=>!m.s.drill.result);
  assert.equal(m.s.drill.cue,'Ausser Reichweite');
  assert.equal(m.s.drill.wins,1);assert.equal(m.s.drill.tries,3);
  assert.ok(m.restoreTraining());assert.equal(replay(),saved);
  m.setCounterDrill('off');tick(m);
  assert.ok(m.s.fighters[1].blocking&&m.s.fighters[1].crouching);
});

test('Only in arcade can a late guard lose the last point to a special',()=>{
  for(const mode of ['local','arcade']){
    const m=duel('diana','martin',260,{mode});
    const [b,a]=m.s.fighters;
    a.hp=1;b.meter=100;
    a.ai.think=a.ai.blockTime=3;
    for(let i=0;i<24;i++)tick(m,{},{block:true});
    for(let i=0;i<150&&!list(m,'block').length;i++)tick(m,{special1:i===0},{block:true});
    assert.equal(list(m,'block').length,1,mode);
    assert.equal(a.hp,mode==='arcade'?0:1,mode);
  }
});
