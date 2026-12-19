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
