'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const html=readFileSync(join(__dirname,'..','mortaltedbat.html'),'utf8');
const sandbox={window:{},atob};
for(const part of ['COMBAT_MODEL','AUDIO']){
  const start=html.indexOf('/* SEARCH ANCHOR: TEDBAT_'+part+' */');
  assert.notEqual(start,-1);
  runInNewContext(html.slice(start,html.indexOf('/* MORTAL TEDBAT',start)),sandbox);
}
const {createMatch,FIGHTERS,MOVES,Rig,ROUTES,ARENAS,STAGE_END,arcadeOpponents}=sandbox.TedbatModel;
const ids=Object.keys(FIGHTERS);
function duel(p1,p2,gap=135,mode='local',options={}){
  const m=createMatch({p1,p2,mode,seed:72,...options});m.skipIntro();
  const [a,b]=m.s.fighters;
  a.x=520;b.x=520+gap;
  if(mode!=='survival')a.meter=b.meter=100;
  return m;
}
const events=(m,type)=>m.events.filter(e=>e.type===type);
function run(m,n,p1={},p2={}){
  for(let i=0;i<n;i++)m.update(1/60,[p1,p2]);
}
function route(m,r){
  let next=0;
  for(let i=0;i<70;i++){
    const input={};
    if(next<3&&events(m,'hit').length===next)input[r.seq[next++]==='p'?'punch':'kick']=true;
    run(m,1,input);
    if(events(m,'chain').length)return;
  }
  assert.fail([m.s.fighters[0].id,m.s.fighters[1].id,r.name].join(' / '));
}

test('All twelve routes work on every opponent facing left and right, including mirrors',()=>{
  for(const hero of ids){
    assert.equal(new Set(ROUTES[hero].map(r=>r.seq)).size,3);
    for(const rival of ids)for(const dir of [-1,1])for(const r of ROUTES[hero]){
      const m=duel(hero,rival,135*dir);
      route(m,r);
      assert.equal(events(m,'chain')[0].name,r.name);
      assert.equal(events(m,'hit').length,3);
      assert.ok(events(m,'hit').every(e=>e.dir===dir));
    }
  }
});

test('All attacks, specials, supers, evasion, reflection, healing, taunts and counter windows',()=>{
  for(const hero of ids)for(const rival of ids){
    for(const [key,d] of Object.entries(MOVES[hero])){
      if(key==='finisher')continue;
      const m=duel(hero,rival,d.projectile?300:135);
      const [a,b]=m.s.fighters;
      const tag=[hero,rival,key].join(' / ');
      if(d.kind==='heal')a.hp=46;
      if(d.kind==='taunt')a.meter=20;
      if(d.kind==='reflect')b.x+=180;
      const input=key.startsWith('extra')?{down:true,['special'+key.at(-1)]:true}:{[key]:true};
      const other=d.kind==='parry'?{punch:true}:d.kind==='reflect'?
        {[{ted:'special2',lara:'special2',martin:'extra1',diana:'special1'}[rival]]:true}:{};
      run(m,1,input,other);
      assert.equal(a.action?.key,key,tag);
      run(m,145);
      assert.ok(!a.action&&Number.isFinite(a.x+a.y+a.hp+b.hp),tag);
      if(d.damage||d.kind==='parry'){
        const hits=events(m,'hit').filter(e=>!e.source);
        assert.ok(hits.length>0&&hits.length<=(d.shots||d.hits),tag);
        if(d.hits>1)assert.equal(hits.length,d.hits,tag);
        for(const hit of hits)assert.ok(Number.isFinite(hit.x+hit.y+hit.damage),tag);
      }
      if(d.kind==='parry')assert.equal(events(m,'parry').length,1,tag);
      if(d.kind==='reflect')assert.ok(events(m,'reflect').length,tag);
      if(d.kind==='teleport')assert.ok(a.x>b.x,tag);
      if(d.kind==='evade')assert.ok(a.x<370&&a.grounded,tag);
      if(d.kind==='heal')assert.equal(a.hp,64,tag);
      if(d.kind==='taunt')assert.ok(a.meter>32&&events(m,'taunt').length===1,tag);
    }
  }
});

test('Low attacks beat tall guard, high attacks miss crouches, defensive actions cannot hit at range',()=>{
  for(const hero of ids)for(const rival of ids){
    for(const key of ['lowPunch','highKick']){
      for(const down of [true,false]){
        const m=duel(hero,rival);run(m,41,{[key]:true},{block:true,down});
        const low=key==='lowPunch';
        assert.equal(events(m,'block').length,+(low===down),[hero,rival,key,down].join('/'));
        assert.equal(events(m,'hit').length,+(low&&!down));
      }
    }
    for(const key of ['punch','kick','lowPunch','highKick','grab','taunt']){
      const far=duel(hero,rival,460);run(far,64,{[key]:true});
      assert.equal(events(far,'hit').length,0);
    }
  }
  for(const hero of ids.filter(id=>id!=='ted')){
    const m=duel(hero,'martin',318);run(m,70,{extra3:true},{extra1:true});
    assert.equal(events(m,'parry').length,0);
    assert.equal(events(m,'hit')[0].source,1);
  }
});

test('The drill advances on the requested confirmed chain only and can be repeated',()=>{
  for(const id of ids){
    const m=duel(id,'martin',135,'challenge');
    const rs=ROUTES[id];
    route(m,rs[2]);assert.equal(m.s.exercise.index,0);
    m.resetTraining();
    for(const [index,r] of rs.entries()){
      route(m,r);
      assert.equal(m.s.exercise.index,index+1);
      run(m,88);
    }
    assert.equal(m.s.exercise.complete,true);
    m.resetTraining();assert.equal(m.s.exercise.index,0);
  }
});

test('Guard policies, bounded history and a reproducible snapshot of a moving projectile',()=>{
  const m=duel('martin','lara',385,'training');
  assert.equal(m.restoreTraining(),false);
  for(const guard of ['off','after','low','high','random']){
    assert.equal(m.setTrainingGuard(guard),guard);
    run(m,1);assert.equal(m.s.guard,guard);
  }
  run(m,6,{down:true,special1:true});run(m,11);
  assert.ok(m.s.projectiles.length);
  assert.ok(m.s.history.includes('↓+U'));
  assert.equal(m.markTraining(),true);
  run(m,40);
  const first=JSON.stringify(m.s);
  assert.ok(m.restoreTraining());run(m,40);
  assert.equal(JSON.stringify(m.s),first);
  for(let i=0;i<17;i++){run(m,2,{right:true});run(m,2);}
  assert.equal(m.s.history.length,8);
  m.resetTraining();assert.equal(m.s.history.length,0);
  assert.equal(m.s.lastContact,null);
  const dummy=duel('ted','diana',135,'training');
  dummy.setTrainingGuard('after');
  run(dummy,34,{punch:true});run(dummy,15,{kick:true});
  assert.equal(events(dummy,'hit').length,1);
  assert.equal(events(dummy,'block').length,1);
});

test('Every finish command resolves for both local players, every fighter and all 15 stages',()=>{
  assert.equal(Object.keys(ARENAS).length,15);
  assert.deepEqual(Object.keys(ARENAS).sort(),Object.keys(STAGE_END).sort());
  for(const id of ids)for(const side of [0,1]){
    for(const [variant,buttons] of [['signature',{}],['alt',{block:true}],['show',{punch:true}],
      ['friend',{kick:true}],['vacuum',{down:true,block:true}],...Object.keys(ARENAS).map(a=>[a,{down:true}])]){
      const m=duel(id,id,140,'local',{arena:variant});
      const [a,b]=[m.s.fighters[side],m.s.fighters[1-side]];
      a.wins=1;b.hp=0;run(m,1);
      assert.equal(m.beginFinisher(1-side),false);
      const input={...buttons,finisher:true};run(m,1,side?{}:input,side?input:{});
      const scene=m.s.finisher;
      assert.equal(scene.variant||scene.stage||(scene.alt?'alt':'signature'),variant);
      if(scene.stage)assert.equal(scene.name,STAGE_END[variant]);
      run(m,216);
      assert.equal(m.s.phase,'matchover');assert.equal(m.s.winner,side);
      assert.equal(events(m,'match').length,1);
    }
  }
});

test('Rival pairings, mid-boss and one-round survival with retained life and energy',()=>{
  for(const hero of ids){
    const order=arcadeOpponents(hero);
    assert.equal(order.length,4);assert.equal(order[2],FIGHTERS[hero].rival);
    assert.equal(new Set(order).size,4);assert.equal(order[3],'duo');
    const boss=duel(hero,order[1],200,'arcade',{tier:'midboss'});
    assert.equal(boss.s.fighters[1].maxHp,120);
    const m=duel(hero,order[2],130,'survival',{life:44,energy:67});
    const [a,b]=m.s.fighters;
    assert.equal(a.hp,44);assert.equal(a.meter,67);b.hp=0;run(m,1);
    assert.equal(m.s.phase,'finish');run(m,215);
    assert.equal(m.s.phase,'matchover');assert.equal(a.wins,1);
  }
});

test('CPU sees repeated moves after a decision delay and every difficulty plays all matchups',()=>{
  for(const difficulty of ['easy','normal','hard'])for(const hero of ids)for(const rival of ids){
    const m=duel(hero,rival,450,'single',{difficulty});
    const ai=m.s.fighters[1].ai;
    run(m,1,{punch:true});assert.equal(ai.seenId,0);
    run(m,8);assert.equal(ai.seenId,0);
    for(let frame=0;frame<310;frame++){
      run(m,1,{punch:frame%43===25,down:frame%103>96});
      for(const f of m.s.fighters)assert.ok(Number.isFinite(f.x+f.y+f.hp+f.meter));
    }
    assert.ok(events(m,'attack').some(e=>e.slot===1),[hero,rival,difficulty].join(' / '));
  }
});

test('The buffer expires, input during hit stop links, and repeated moves become observable',()=>{
  const m=duel('martin','lara');
  run(m,7,{punch:true});assert.ok(m.s.hitStop>0);
  run(m,1);run(m,1,{punch:true});run(m,18);
  assert.equal(events(m,'hit').length,2);
  const miss=duel('martin','ted',470);
  run(miss,1,{special2:true});run(miss,3,{kick:true});run(miss,65);
  assert.equal(events(miss,'attack').length,1);
  const cpu=duel('martin','diana',540,'single',{difficulty:'hard'});
  const ai=cpu.s.fighters[1].ai;
  for(let j=0;j<2;j++){run(cpu,1,{punch:true});run(cpu,34);}
  assert.equal(ai.pattern,'punch');assert.ok(ai.repeats>=2);
});

test('The roar stays within the drawn ellipse and an empty bookmark clears stale impacts',()=>{
  const m=duel('ted','martin',520,'training');
  assert.ok(m.markTraining());
  run(m,1,{special3:true});
  let samples=0;
  for(let n=0;n<30;n++){
    run(m,1);
    const a=m.s.fighters[0];
    if(a.action?.phase!=='active')continue;
    const d=a.action.definition,rx=36+(a.action.t-d.startup)/d.active*(d.range-36);
    const ry=21+rx*.4;
    for(const z of Rig.attackShape(a)){
      assert.ok(Math.abs(z.x-a.x)+z.r<=rx+.01);
      assert.ok(Math.abs(z.y-a.y+113)+z.r<=ry+.01);
      samples++;
    }
  }
  assert.ok(samples>30);
  run(m,55);m.s.fighters[1].x=m.s.fighters[0].x+135;
  run(m,15,{kick:true});assert.ok(m.s.lastContact);
  assert.ok(m.restoreTraining());assert.equal(m.s.lastContact,null);assert.equal(m.s.grapple,null);
});

test('Scripted bouts reach a verdict with bounded pressure at each difficulty',()=>{
  for(const difficulty of ['easy','normal','hard'])for(const [i,p1] of ids.entries())for(const [j,p2] of ids.entries()){
    const m=createMatch({mode:'single',p1,p2,difficulty,seed:1337+121*j+i});
    m.skipIntro();
    for(let n=0;n<4000&&m.s.phase==='fight';n++){
      const [a,b]=m.s.fighters,distance=Math.abs(a.x-b.x);
      const p={right:distance>133&&a.x<b.x,left:distance>133&&a.x>b.x};
      if(!a.action&&n%16===0){
        if(distance<154)p[['punch','kick','lowPunch','kick'][n/16%4]]=true;
        else if(a.meter>28&&n%48===0)p[{ted:'extra2',martin:'extra1',lara:'special1',diana:'special1'}[p1]]=true;
      }
      run(m,1,p);
    }
    assert.ok(['time','ko'].includes(m.s.roundReason),[p1,p2,difficulty].join('/'));
    assert.ok(events(m,'hit').every(h=>h.combo<=5));
    for(const f of m.s.fighters)assert.ok(Number.isFinite(f.hp+f.x+f.y+f.meter));
  }
});

test('Every arena has a distinct audible score and the new German calls decode offline',()=>{
  const audio=new sandbox.window.TedbatAudio(),labels=new Set(),patterns=new Set();
  for(const arena of [...Object.keys(ARENAS),'menu']){
    audio.setArena(arena);labels.add(audio.getMusicLabel());
    const notes=[];audio._tone=(...args)=>notes.push(args.slice(0,5));audio._noise=()=>{};
    for(let i=0;i<64;i++)audio._musicBeat(i,i/8);
    assert.ok(notes.every(n=>Number.isFinite(n[0]+n[1]+n[2]+n[3])));
    patterns.add(JSON.stringify(notes));
  }
  assert.equal(labels.size,16);assert.equal(patterns.size,16);
  audio.ctx={createBuffer(_,size,rate){const buf=new Float32Array(size);return {duration:size/rate,getChannelData:()=>buf};}};
  for(const cue of [...ids,'duo'].map(k=>k+'Quip').concat('absurd','secret','friendly')){
    const b=audio._callBuffer(cue);
    assert.ok(b.duration>1&&b.duration<3.5);
    const peak=b.getChannelData().reduce((m,x)=>Math.max(m,Math.abs(x)),0);
    assert.ok(peak>.5&&peak<1);
  }
});
