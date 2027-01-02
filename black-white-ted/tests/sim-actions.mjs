import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game,heroes,finishers} from '../combat/game.js';
import {airLimit} from '../combat/arsenal.js';
import {bossPattern} from '../combat/patterns.js';
import {progress} from '../combat/scoring.js';

const dt=1/60;
function duel(hero,health=1500){
  const events=[];
  const g=new Game({mode:'sandbox',hero,enemy:0},(type,data)=>events.push({type,...data}));
  const p=g.player,e=g.enemies[0];
  g.props=[];p.weapon=-1;g.respawn=1000;
  Object.assign(e,{x:p.x,z:p.z-1.43,hp:health,maxHp:health,cooldown:100});
  return {g,p,e,events};
}
function run(g,n,input={}){for(let i=0;i<n;i++)g.step(dt,input);}

for(let hero=0;hero<4;hero++){
  test(heroes[hero].name+' · Aufwärtshieb, Luftkette und Bodenabschluss',()=>{
    const {g,p,e,events}=duel(hero);
    g.step(dt,{heavy:true});g.step(dt,{heavy:true,jump:true});
    assert.equal(p.state,'launch');
    let high=0;
    for(let i=0;i<130&&g.stats.plunges===0;i++){
      g.step(dt,{light:true});high=Math.max(high,p.y,e.y);
    }
    const impact=events.filter(m=>m.type==='hit'&&!m.player).map(m=>m.kind);
    assert.deepEqual(impact,['launch',...Array(airLimit[hero]).fill('air'),'plunge']);
    assert.equal(g.stats.juggles,1);assert.ok(high>=1);
    run(g,44);assert.equal(p.aerial,0);assert.equal(p.y,g.floor.height(p));
  });
  test(heroes[hero].name+' · '+finishers[hero].name+' genau einmal beim Kontakt',()=>{
    const {g,p,e,events}=duel(hero,42);
    g.step(dt,{grab:true});run(g,15);
    assert.equal(g.held,e);assert.equal(e.hp,42);
    g.step(dt,{heavy:true});assert.equal(p.state,'finisher');
    run(g,Math.floor((p.active-.03)/dt));assert.equal(e.hp,42);
    run(g,12);assert.equal(e.hp,0);assert.equal(g.held,null);
    assert.equal(g.stats.finishers,1);assert.equal(g.stats.throws,0);
    assert.deepEqual(events.filter(m=>m.type==='finisher').map(m=>m.name),[finishers[hero].name]);
    const score=g.score;run(g,90);assert.equal(g.score,score);
  });
  test(heroes[hero].name+' · drei Spezialzweige mit je einer bezahlten Aktivierung',()=>{
    for(const branch of ['rush','power','sky']){
      const {g,p,e,events}=duel(hero);
      if(branch==='sky')run(g,5,{jump:true});
      g.step(dt,{special:true,light:branch==='rush',heavy:branch==='power'});
      assert.equal(p.specialBranch,branch);
      const maxHits=p.move.pulses;
      run(g,120);
      assert.equal(g.stats.specials,1);assert.ok(e.hp<e.maxHp);
      assert.ok(events.filter(m=>m.type==='hit').length<=maxHits);
      assert.equal(events.filter(m=>m.type==='special').length,1);
    }
  });
}

test('Zweigtaste nach dem Start und frei gewählter früher Sturzschlag',()=>{
  const {g,p}=duel(0);
  g.step(dt,{special:true});run(g,3);g.step(dt,{heavy:true});
  assert.equal(p.specialBranch,'power');assert.equal(g.stats.specials,1);
  const early=duel(0).g;early.step(dt,{heavy:true,jump:true});
  for(let i=0;i<40&&!early.player.aerial;i++)early.step(dt,{light:true});
  assert.equal(early.player.aerial,1);run(early,24,{heavy:true});
  assert.equal(early.stats.plunges,1);assert.equal(early.stats.juggles,0);
});

test('Technikziele werten ab ihrem Start, ohne Punkte gibt es keine Freigabe',()=>{
  const {g,p}=duel(0);
  const story=new Game();
  const o=story.objective;
  assert.equal(o.key,'weaponHits');
  story.stats[o.key]+=o.goal;progress(story);assert.equal(story.unlocked,0);
  story.score=story.plan.thresholds[4];progress(story);assert.equal(story.unlocked,0);
  const go=point=>Object.assign(story.player,{x:point.x,y:point.y,z:point.z});
  go(story.district.backup);story.step(1/60,{grab:true});
  assert.equal(story.unlocked,1);assert.equal(story.objective.key,'trapHits');
  progress(story);assert.equal(story.unlocked,1);
  story.stats.trapHits+=story.objective.goal;progress(story);assert.equal(story.unlocked,1);
  go(story.district.low);progress(story);assert.equal(story.unlocked,2);
  assert.equal(story.objective.progress,0);
  assert.equal(g.objective,null);assert.equal(p.hp,p.maxHp);
});

test('Boss stirbt über 2,35 Sekunden vor Ergebnis und Wechsel, ohne zweite Wertung',()=>{
  for(const mode of ['story','rush']){
    const g=new Game({mode,checkpoint:5});if(mode==='story')g.step(dt,{boss:true});
    const b=g.boss;b.hp=1;
    g.strike(b,'heavy',12,0,2,.3,0);
    assert.equal(b.state,'dead');assert.equal(b.duration,2.35);
    const finalScore=g.score;
    run(g,138,{light:true});
    assert.equal(g.level,0);assert.equal(g.phase,'play');assert.ok(g.enemies.includes(b));
    run(g,5);
    assert.equal(g.stats.bosses,1);assert.equal(g.score,finalScore);
    if(mode==='story')assert.equal(g.phase,'win');else{assert.equal(g.level,1);assert.notEqual(g.boss,b);}
  }
});

test('Jeder Boss hat mindestens drei Muster und eine neue Technik oder Salve ab Phase zwei',()=>{
  for(let level=0;level<8;level++){
    const patterns=(phase)=>[0,1,2,3].map(attacks=>bossPattern({level},{attacks,phase,secondStart:0}));
    const a=patterns(1),b=patterns(2);
    assert.ok(new Set(a.map(m=>m.cue)).size>=3);
    assert.ok(new Set(b.map(m=>m.cue)).size>=3);
    assert.ok(!a.some(m=>m.cue===b[0].cue));
    if(level===7)assert.ok(patterns(3).every(m=>!b.some(n=>m.id===n.id)));
  }
});

test('Schnelle Eingabefolge wählt eindeutig zwischen Tragen, Wurf und Finisher',()=>{
  for(const next of ['grab','heavy','both','hold']){
    const {g,e}=duel(0,42);
    g.step(dt,{grab:true,heavy:next==='hold'});
    assert.equal(g.held,e);
    if(next==='hold'){
      run(g,35,{heavy:true});assert.equal(g.player.state,'carry');
      assert.equal(g.stats.finishers,0);assert.equal(g.stats.throws,0);
    }else{
      g.step(dt,{});
      g.step(dt,{grab:next!=='heavy',heavy:next!=='grab'});
      run(g,55);
      assert.equal(g.held,null);assert.equal(g.stats.throws,Number(next!=='heavy'));
      assert.equal(g.stats.finishers,Number(next==='heavy'));
    }
  }
});
test('Alle acht Hochflächen tragen neu auftretende Gegner, Fallen und Waffen',()=>{
  for(let level=0;level<8;level++){
    const g=new Game({level}),[left,right,front,back,top]=g.floor.bridge;
    Object.assign(g.player,{x:(left+right)/2,z:(front+back)/2,y:top});
    g.enemies=[];g.waveStart();
    assert.ok(g.enemies.every(e=>g.floor.elevated(e)&&g.floor.free(e,e.radius)));
    for(const kind of ['prop','weapon','secret']){
      const upper=g.props.filter(o=>o.kind===kind&&o.deck);
      assert.ok(upper.length>0&&upper.every(o=>o.y===top),g.plan.name+' / '+kind);
    }
    assert.ok(g.props.some(o=>o.trap&&o.deck&&o.y===top));
    // Am Rand absichtlich jeden Zufallsversuch in die gleiche falsche Richtung schicken.
    Object.assign(g.player,{x:left+.8,z:back-.8,y:top,yaw:0});
    g.random=()=>.5;g.enemies=[];g.waveStart();
    assert.ok(g.enemies.every(e=>g.floor.elevated(e)&&g.floor.free(e,e.radius)));
    for(const a of g.enemies)for(const b of g.enemies)if(a!==b)
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1.9);
  }
});

import {award,settle} from '../combat/scoring.js';
test('Changing environmental moves earns one time-attack bonus within a combo',()=>{
  const g=new Game({mode:'time',hero:0,level:0});
  award(g,'prop:1',10,500);
  award(g,'prop:2',10,500);
  assert.equal(g.bill.creativity,590);
  settle(g);
  award(g,'prop:3',10,500);
  assert.equal(g.bill.creativity,0);
});
