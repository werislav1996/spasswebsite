'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

// The offline edition keeps the model, renderer and audio inside a single HTML file.
const html = readFileSync(join(__dirname, '..', 'mortaltedbat.html'), 'utf8');
const section = name => {
  const marker = '/* SEARCH ANCHOR: TEDBAT_' + name + ' */';
  const start = html.indexOf(marker);
  const end = html.indexOf('/* MORTAL TEDBAT', start);
  assert.ok(start >= 0 && end > start, name);
  return html.slice(start, end);
};
const sandbox = { window: {}, atob };
runInNewContext(section('COMBAT_MODEL'), sandbox);
runInNewContext(section('FIGHTER_ART').replace('window.TedbatFighterArt =',
  'window.flex = dianaFingers; window.TedbatFighterArt ='), sandbox);
runInNewContext(section('AUDIO'), sandbox);
const { createMatch, MOVES } = sandbox.TedbatModel;
const flex = fighter => Array.from(sandbox.window.flex(fighter));
const closed = [0, 0];

function pose(key, t, overrides = {}) {
  const definition = MOVES.diana[key];
  return { hp: 100, state: 'attack', action: { key, kind: definition.kind, definition, t }, ...overrides };
}

test('Diana keeps her fists closed outside a hand attack, including interrupted strikes', () => {
  for (const state of ['idle', 'walk', 'block', 'crouch', 'jump', 'hurt', 'victory', 'ko', 'dazed']) {
    assert.deepEqual(flex(pose('special1', .26, { state })), closed, state);
  }
  for (const change of [{ action: null }, { blocking: true }, { hp: 0 }, { fall: true }, { stun: .1 }]) {
    assert.deepEqual(flex(pose('special1', .26, change)), closed);
  }
  for (const key of ['kick', 'grab', 'special3', 'special4']) {
    const def = MOVES.diana[key];
    for (let t = 0; t < def.duration; t += 1 / 60) assert.deepEqual(flex(pose(key, t)), closed, key);
  }
});

test('The opening and closing arcs peak at contact and alternate with every shot', () => {
  for (const key of ['punch', 'special1', 'special2', 'ultimate']) {
    const def = MOVES.diana[key];
    assert.deepEqual(flex(pose(key, 0)), closed);
    for (let i = 0; i < (def.shots || 1); i++) {
      const at = def.startup + i * (def.shotInterval || 0);
      const hand = i % 2;
      const opening = flex(pose(key, at - .03))[hand];
      assert.ok(opening > 0 && opening < 1);
      assert.equal(flex(pose(key, at))[hand], 1);
      // The preceding shot may still be finishing the last part of its curl.
      assert.ok(flex(pose(key, at))[1 - hand] < .25);
      const closing = flex(pose(key, at + .11))[hand];
      assert.ok(closing > 0 && closing < 1);
    }
    assert.deepEqual(flex(pose(key, def.duration - .03)), closed);
  }
});

test('The combat model and gesture stay in sync for all seven Starparade projectiles', () => {
  const match = createMatch({ mode: 'training', p1: 'diana', p2: 'martin' });
  match.skipIntro();
  const fighter = match.s.fighters[0];
  let shots = 0;
  for (let frame = 0; frame < 115; frame++) {
    match.update(1 / 60, [{ ultimate: frame === 0 }]);
    if (fighter.action && fighter.action.spawned > shots) {
      assert.equal(flex(fighter)[shots % 2], 1);
      shots++;
    }
  }
  assert.equal(shots, 7);
  assert.deepEqual(flex(fighter), closed);
});

test('Only the signature finisher cues Diana’s hands, in time with the two feints', () => {
  for (const [alt, arena] of [[false, false], [true, false], [false, true]]) {
    const match = createMatch({ mode: 'local', p1: 'diana', p2: 'martin', arena: 'studio' });
    match.skipIntro();
    const [diana, other] = match.s.fighters;
    diana.wins = 1;
    other.hp = 0;
    match.update(1 / 60);
    assert.equal(match.beginFinisher(0, alt, arena), true);
    for (const [fraction, expected] of [[0, closed], [.38, [0, 1]], [.76, [1, 0]], [1, closed]]) {
      diana.action.t = diana.action.duration * fraction;
      assert.deepEqual(flex(diana), alt || arena ? closed : expected);
    }
  }
});

test('Both offline speakers decode with headroom and fit the round transitions', () => {
  const audio = new sandbox.window.TedbatAudio();
  audio.ctx = {
    createBuffer(channels, length, rate) {
      assert.equal(channels, 1);
      assert.equal(rate, 22050);
      const data = new Float32Array(length);
      return { duration: length / rate, getChannelData: () => data };
    }
  };
  const cues = ['round1', 'round2', 'round3', 'fight', 'training', 'finish', 'knockout',
    'perfect', 'continueRun', 'gameOver', 'time', 'draw', 'phase', 'showdown', 'arena', 'tedbality',
    ...['martin', 'diana', 'lara', 'ted', 'duo'].flatMap(id => [id + 'Win', id + 'Finisher'])];
  for (const language of ['de', 'en']) {
    audio.setVoiceLanguage(language);
    for (const cue of cues) {
      const clip = audio._callBuffer(cue);
      assert.ok(clip && clip.duration > .3 && clip.duration < 2.8, language + ' ' + cue);
      if (cue.startsWith('round')) assert.ok(clip.duration < 1.1);
      if (cue === 'draw') assert.ok(clip.duration < 1);
      const peak = clip.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0);
      assert.ok(peak > .2 && peak < .99, language + ' ' + cue);
      assert.strictEqual(audio._callBuffer(cue), clip);
    }
  }
  assert.equal(audio.announcerBuffers.size, 2 * cues.length);
  audio.setVoiceLanguage('unknown');
  assert.equal(audio.voiceLanguage, 'de');
  assert.equal(audio._callBuffer('missing'), null);
});

test('Leaving settings while audio unlocks prevents a late preview', async () => {
  const audio = new sandbox.window.TedbatAudio();
  let resume;
  audio.unlock = () => new Promise(resolve => { resume = resolve; });
  audio.announce = () => assert.fail('preview escaped the settings dialog');
  const preview = audio.previewVoice();
  audio.endVoicePreview();
  resume(true);
  await preview;
});


const { FIGHTERS, Rig } = sandbox.TedbatModel;
const roster = Object.keys(FIGHTERS);
function spar(p1 = 'ted', p2 = 'martin', gap = 140, mode = 'local') {
  const game = createMatch({p1, p2, mode, seed: 92});
  game.skipIntro();
  const [a, b] = game.s.fighters;
  a.x = 480; b.x = a.x + gap; a.meter = b.meter = 100;
  return game;
}
function frames(game, count, first = {}, second = {}) {
  for (let i = 0; i < count; i++) game.update(1 / 60, [first, second]);
}
const eventsOf = (game, type) => game.events.filter(e => e.type === type);

test('Every matchup hits at close range from either side, with one damage event per normal', () => {
  for (const id of roster) for (const rival of roster) for (const dir of [-1, 1]) {
    for (const buttons of [{punch:true}, {kick:true}, {down:true,kick:true}, {down:true,punch:true}]) {
      const m = spar(id, rival, dir * 140);
      frames(m, 45, buttons);
      const hits = eventsOf(m, 'hit');
      const label = JSON.stringify([id, rival, dir, buttons]);
      assert.equal(hits.length, 1, label);
      assert.equal(hits[0].dir, dir, label);
      assert.ok(['head','torso','legs'].includes(hits[0].zone));
      assert.ok(Number.isFinite(hits[0].x + hits[0].y));
    }
  }
});

test('A guard edge grants one perfect block, held guard and the training dummy do not repeat it', () => {
  for (const late of [true,false]) {
    const m = spar('martin','ted');
    frames(m, 14, {special2:true}, {block:!late});
    frames(m, 7, {}, {block:true});
    const block = eventsOf(m, 'block')[0];
    assert.equal(block.perfect, late);
    assert.equal(block.damage, late ? 0 : 1);
    assert.ok(m.s.fighters[1].guardStun <= (late ? .035 : .13));
    frames(m, 63, {}, {block:true});
    frames(m, 15, {punch:true}, {block:true});
    assert.equal(eventsOf(m,'block')[1].perfect, false);
  }
  const dummy = spar('ted','diana',130,'training');
  dummy.setTrainingGuard(true);
  frames(dummy, 34, {kick:true});
  assert.equal(eventsOf(dummy,'block')[0].perfect, false);
});

test('Counter hits require startup, block levels respect crouches, whiffs stay harmless', () => {
  const base = spar('diana','martin'), counter = spar('diana','martin');
  frames(base, 7, {punch:true});
  frames(counter, 7, {punch:true}, {special2:true});
  assert.equal(eventsOf(counter,'hit')[0].counter, true);
  assert.ok(counter.s.fighters[1].stun > base.s.fighters[1].stun);
  assert.ok(eventsOf(counter,'hit')[0].damage > eventsOf(base,'hit')[0].damage);
  const duck = spar();
  frames(duck, 30, {punch:true}, {down:true});
  assert.equal(eventsOf(duck,'miss').length, 1);
  assert.equal(duck.s.fighters[1].hp, 100);
  frames(duck, 20, {down:true,kick:true}, {down:true,block:true});
  assert.equal(eventsOf(duck,'block').length, 1);
});

test('A dash requires two direction edges and works both ways', () => {
  for (const dir of ['left','right']) {
    const m = spar('diana','lara',500);
    frames(m, 8, {[dir]:true});
    assert.equal(eventsOf(m,'dash').length, 0);
    frames(m, 2);
    frames(m, 6, {[dir]:true});
    assert.equal(eventsOf(m,'dash')[0].back, dir === 'left');
    assert.ok(Math.abs(m.s.fighters[0].vx) > FIGHTERS.diana.speed);
    frames(m, 45, {[dir]:true});
    assert.equal(eventsOf(m,'dash').length, 1);
  }
});

test('Measured paw origins alternate at release. The hind leg owns the kick', () => {
  for (const dir of [1,-1]) {
    const m = spar('ted','diana',dir*320);
    const f = m.s.fighters[0];
    let count = 0;
    for(let j=0;j<100;j++){
      m.update(1/120,[{special2:j===0}]);
      const shots=eventsOf(m,'projectile');
      if(shots.length>count){
        const paw=Rig.catPose(f).legs[count].paw;
        assert.equal(shots[count].x, f.x+dir*paw[0]);
        assert.equal(shots[count].y, f.y+paw[1]);
        count++;
      }
    }
    assert.equal(count,2);
    frames(m, 12, {kick:true});
    const p=Rig.catPose(f);
    assert.equal(p.legs.length,4);
    assert.equal(p.legs[2].active,true);
    assert.equal(p.tip,p.legs[2].paw);
    assert.equal(p.tail.length,13);
  }
});

test('Swept contact survives side swaps, and camera / renderer calls are unnecessary', () => {
  const z=(x,r=5)=>[{x,y:0,r,zone:'head'}];
  const hit=Rig.intersect(z(-100),z(100),z(100),z(-100));
  assert.equal(hit.zone,'head');
  assert.ok(hit.t>.44 && hit.t<.5);
  assert.equal(Rig.intersect(z(-100),z(-80),z(50),z(30)),null);
  for(const id of roster){
    const m=spar(id,'ted');
    const f=m.s.fighters[0],before=JSON.stringify(f);
    assert.equal(JSON.stringify(Rig.pose(f)),JSON.stringify(Rig.pose(f)));
    assert.equal(JSON.stringify(f),before);
    assert.deepEqual([...new Set(m.hurtBox(f).parts.map(z=>z.zone))],['head','torso','legs']);
  }
});

test('Launchers allow a controlled follow-up, hard landing, wake-up and short protection', () => {
  for(const id of roster){
    const m=spar(id,'martin',125);
    frames(m, 12, {down:true,punch:true});
    frames(m, 4);
    frames(m, 13, {punch:true});
    frames(m, 15);
    assert.ok(eventsOf(m,'hit').some(e=>e.airborne), id);
    let knocked=false,woke=false;
    for(let j=0;j<110;j++){
      frames(m,1);
      const f=m.s.fighters[1];
      if(f.downTime>0){knocked=true;assert.ok(f.invulnerable>0);}
      if(eventsOf(m,'wake').length){woke=true;assert.ok(f.invulnerable>0);break;}
    }
    assert.ok(knocked && woke,id);
    assert.ok(eventsOf(m,'hit').filter(e=>e.airborne).length<=2);
    frames(m,18);
    assert.equal(m.s.fighters[1].invulnerable,0);
  }
});

test('Heavy corner contact bounces once, scaling and escape bound multi-hit pressure', () => {
  const m=spar('martin','diana');
  m.s.fighters[0].x=1035;m.s.fighters[1].x=1175;
  frames(m,110,{special2:true});
  assert.equal(eventsOf(m,'wallBounce').length,1);
  assert.equal(eventsOf(m,'wake').length,1);
  const rain=spar('diana','martin',325);
  frames(rain,155,{ultimate:true});
  const hits=eventsOf(rain,'hit');
  assert.ok(hits.length>=3 && hits.length<=7);
  assert.ok(hits[0].damage>hits[2].damage);
  assert.ok(eventsOf(rain,'escape').length);
});

test('All modes and the paired arcade boss advance with finite state', () => {
  for(const mode of ['local','training','single','arcade']){
    for(const id of roster){
      const m=createMatch({mode,p1:id,p2:mode==='arcade'?'duo':'ted',difficulty:'hard',seed:11});
      m.skipIntro();
      if(m.s.duo)m.s.fighters[1].hp=m.s.fighters[2].hp=60;
      for(let j=0;j<440;j++){
        m.update(1/60,[{right:j%80<35,punch:j%37===0,kick:j%59===0,block:j%90>74}]);
        for(const f of m.s.fighters)assert.ok(Number.isFinite(f.x+f.y+f.hp+f.meter));
      }
      if(m.s.duo){
        assert.equal(m.s.bossPhase,2);
        assert.equal(m.s.fighters[1].hp,m.s.fighters[2].hp);
      }
      if(mode==='training'){assert.ok(m.resetTraining());assert.equal(m.s.lastContact,null);}
    }
  }
});


test('The 90 ms guard boundary falls between 10 and 11 complete 120 Hz intervals', () => {
  for (const intervals of [10,11]) {
    const m=spar('martin','ted');
    for (let j=0;j<=38;j++) m.update(1/120,[{special2:j===0},{block:j>=38-intervals}]);
    assert.equal(eventsOf(m,'block')[0].perfect,intervals===10);
  }
});

test('The four personal routes still complete with hit-confirmed inputs', () => {
  for(const [id,chain] of Object.entries(sandbox.TedbatModel.CHAINS)){
    const m=spar(id,'martin',135);
    let next=0;
    for(let j=0;j<145;j++){
      const input={};
      if(next<3 && eventsOf(m,'hit').length===next){
        input[chain.seq[next++]==='p'?'punch':'kick']=true;
      }
      frames(m,1,input);
    }
    assert.equal(eventsOf(m,'chain')[0].name,chain.name);
    assert.equal(eventsOf(m,'hit').length,3);
  }
});

test('The contact pause depends on the attack and freezes the skeleton', () => {
  for(const [key,low,high] of [['punch',.030,.045],['kick',.045,.065],['special2',.065,.090],['ultimate',.090,.12]]){
    const m=spar('martin','lara',150);
    for(let j=0;j<100&&!m.s.hitStop;j++)m.update(1/120,[{[key]:j===0}]);
    assert.ok(m.s.hitStop>=low && m.s.hitStop<=high,key);
    const snapshot=JSON.stringify(Rig.pose(m.s.fighters[0]));
    m.update(1/60);
    assert.equal(JSON.stringify(Rig.pose(m.s.fighters[0])),snapshot);
  }
});

test('Nine Lives is single use and the rain, storm and volley stay bounded', () => {
  const m=spar('ted','lara');
  m.s.fighters[0].hp=51;
  frames(m,77,{special4:true});frames(m,1);frames(m,77,{special4:true});
  assert.equal(m.s.fighters[0].hp,69);
  assert.equal(eventsOf(m,'heal').length,1);
  for(const id of ['ted','lara','diana']){
    const u=spar(id,'martin',260);
    frames(u,200,{ultimate:true});
    const move=MOVES[id].ultimate;
    if(move.shots)assert.equal(eventsOf(u,'projectile').length,move.shots);
    assert.ok(eventsOf(u,'hit').length<=(move.shots||move.hits));
  }
});

test('Ground contact is stable through the support phase of a walking cat', () => {
  const m=spar('ted','lara',540);
  const f=m.s.fighters[0];
  let checks=0,prev=null;
  for(let i=0;i<40;i++){
    frames(m,1,{right:true});
    const feet=Rig.catPose(f).legs.map(l=>[l.paw[0]+f.x,l.paw[1]]);
    if(prev)for(let j=0;j<4;j++){
      if(feet[j][1]===prev[j][1] && feet[j][1]===(j%2?-12:-9)){
        assert.ok(Math.abs(feet[j][0]-prev[j][0])<.001);
        checks++;
      }
    }
    prev=feet;
  }
  assert.ok(checks>50);
});
