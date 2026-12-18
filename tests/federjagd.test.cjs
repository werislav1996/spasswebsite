'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../federjagd/index.html'), 'utf8');
const source = html.split('<script>').find(s => s.includes('class GameEngine')).split('</script>')[0];
const sandbox = { module: { exports: {} }, Math: Object.create(Math) };
vm.runInNewContext(source, sandbox);
const {GameEngine, WEAPONS, LIMITS, SPECIAL_EVENTS, TED_LINES, getMuzzlePosition} = sandbox.module.exports;

function game(id='pistol', width=1280, height=800) {
  const g = new GameEngine();
  g.resize(width,height);
  g.start();
  g.spawnIn=1000;
  g.unlocked=WEAPONS.length-1;
  g.equip(WEAPONS.findIndex(w=>w.id===id),false);
  g.nextShot=0;
  g.aimAt(width*.4,height*.4);
  return g;
}
function advance(g, seconds) {
  while(seconds>1e-8){
    const dt=Math.min(.1,seconds);
    g.update(dt);
    seconds-=dt;
  }
}
function target(g, kind='normal', x=g.aim.x, y=g.aim.y) {
  return Object.assign(g.spawn(false,kind), {x,y,prevX:x,prevY:y,baseY:y,vx:0,wave:0,
    flight:'cruise',phase:0,lowY:0,highY:g.height});
}
function tap(g) {
  assert.equal(g.triggerDown(),true,g.weapon.id);
  g.triggerUp();
}

test('All weapons deliver their actual shot, resolve once and refill finite magazines',()=>{
  assert.equal(WEAPONS.length,22);
  for(const w of WEAPONS){
    const g=game(w.id);
    const t=target(g);
    tap(g);
    advance(g,1.8);
    if(w.id==='frost'){
      assert.ok(t.frozenLeft>0&&!t.hit);
      tap(g);
      advance(g,.3);
    }
    assert.equal(g.hits,1,w.id);
    assert.ok(t.fallStyle,w.id);
    assert.equal(g.stats.accurate,w.id==='frost'?2:1,w.id);
    assert.equal(g.pendingShots.size,0,w.id);
    assert.equal(g.volleys.size,0,w.id);
    if(Number.isFinite(w.ammo)){
      g.reload();
      advance(g,w.reload+.1);
      assert.equal(g.ammo[g.weaponIndex],w.ammo,w.id);
    }
  }
});

test('Piercing, chain, blast and pellets count kills separately from accuracy',()=>{
  for(const id of ['tesla','grenade','precision_rifle','shotgun']){
    const g=game(id), m=getMuzzlePosition(g.width,g.height,g.aim,g.weapon);
    target(g);
    const d=id==='shotgun'?86:59, a=m.angle+(id==='shotgun'?Math.PI/2:0);
    if(id==='shotgun'){
      const far=target(g,'normal',g.aim.x+Math.cos(a)*d*.55,g.aim.y+Math.sin(a)*d*.55);
      far.size=92;
    }else target(g,'normal',g.aim.x+Math.cos(a)*d,g.aim.y+Math.sin(a)*d);
    tap(g);advance(g,1.6);
    assert.equal(g.hits,2,id);
    assert.equal(g.stats.multi,1,id);
    assert.equal(g.stats.accurate,1,id);
    assert.equal(g.pendingShots.size,0,id);
  }
});

test('A near miss can provoke a taunt, three misses a head shake, but no phantom hits',()=>{
  sandbox.Math.random=()=>.12;
  try{
    const g=game();
    const m=getMuzzlePosition(g.width,g.height,g.aim,g.weapon);
    const t=target(g,'normal',g.aim.x-Math.sin(m.angle)*58,g.aim.y+Math.cos(m.angle)*58);
    t.size=100;
    tap(g);
    assert.ok(t.taunt>0&&t.retort);
    advance(g,.34);tap(g);advance(g,.34);tap(g);
    assert.equal(g.ted.misses,3);
    assert.equal(g.ted.active.name,'shake');
    assert.equal(g.hits,0);
    assert.equal(g.combo,0);
    assert.equal(g.ted.react('nod'),false);
    assert.equal(g.ted.react('unlock'),true);
    assert.equal(g.ted.react('unlock'),false);
    target(g);advance(g,.34);tap(g);
    assert.equal(g.ted.misses,0);
    assert.equal(g.ted.active.name,'unlock');
  }finally{ delete sandbox.Math.random; }
});

test('Idle cues, speech history and head tracking leave aim and projectile origin untouched',()=>{
  const g=game('bow');
  assert.ok(new Set(Object.values(TED_LINES).flat()).size>=50);
  assert.equal(new Set(Array.from({length:5},()=>g.ted.line('hit'))).size,5);
  const before=getMuzzlePosition(g.width,g.height,g.aim,g.weapon);
  target(g,'normal',g.width*.93,g.height*.7);
  advance(g,7.3);
  assert.equal(g.ted.active.name,'impatient');
  assert.ok(g.ted.lookX>0);
  advance(g,12);
  assert.deepEqual(getMuzzlePosition(g.width,g.height,g.aim,g.weapon),before);
  assert.ok(g.ted.readyAt.stare>0);
  g.triggerDown();
  assert.equal(g.ted.active,null);
});

test('Pause freezes reloading, flight, speech, effects and events. Restart clears the round',()=>{
  const g=game('crossbow');
  g.endlessSince=0;
  g.beginSpecial('slow');advance(g,2.2);
  g.ted.react('proud');tap(g);advance(g,.14);
  assert.ok(g.reloadLeft>0&&g.projectiles.length>0);
  g.pause();
  const state=JSON.stringify(g);
  advance(g,7);
  assert.equal(JSON.stringify(g),state);
  g.resume();advance(g,1.6);
  assert.equal(g.reloadLeft,0);
  assert.equal(g.projectiles.length,0);
  g.start();
  assert.equal(g.weapon.id,'bow');
  assert.equal(g.special,null);
  assert.equal(g.ted.active,null);
  assert.equal(g.pendingShots.size,0);
  assert.equal(g.elapsed,0);
});

test('Scenery requires a directed shot, has a cooldown and does not inflate bird kills',()=>{
  for (const id of ['bow','pistol','boomerang','dual_crossbow','grenade','tesla']){
    const g=game(id,390,844);
    for(const prop of g.props){
      const p=g.propPosition(prop);
      g.aimAt(p.x,p.y);tap(g);advance(g,1.65);
      tap(g);advance(g,1.65);
    }
    assert.equal(g.score,35,id);
    assert.equal(g.hits,0,id);
    assert.equal(g.stats.objects,2,id);
    assert.equal(g.stats.accurate,0,id);
  }
});

test('Endless ladder schedules each event once per deck, including a real 12 HP giant',()=>{
  const g=game('bow',844,390);
  g.unlocked=0;
  assert.equal(g.beginSpecial('giant'),false);
  g.score=WEAPONS.at(-1).unlockScore;
  g.checkUnlocks();
  g.spawnIn=1000; // Isolate the deck from randomly scheduled regular bosses.
  assert.equal(g.nextEventAt,14);
  const seen=new Set();
  for(let i=0;i<7;i++){
    advance(g,g.nextEventAt-g.elapsed+.06);
    const ev=g.special;
    assert.ok(!ev.active);
    seen.add(ev.id);
    advance(g,2.3);
    assert.ok(ev.active);
    if(ev.id==='giant'){
      const boss=g.targets.find(t=>t.event==='giant');
      assert.equal(boss.hp,12);
      for(let k=0;k<11;k++)g.hit(boss,k,'pistol');
      assert.ok(!boss.hit);
      g.hit(boss,12,'pistol');
      assert.ok(boss.hit);
      assert.ok(g.stats.bonus>=200);
    }
    if(ev.id==='formation')assert.equal(g.targets.filter(t=>t.event===ev.id).length,3);
    advance(g,ev.seconds+.2);
    assert.equal(g.special,null);
    g.targets.length=0;
  }
  assert.equal(seen.size,Object.keys(SPECIAL_EVENTS).length);
});

test('Precision pays out once, resets on misses and does not deduct points',()=>{
  const g=game();
  g.endlessSince=0;
  g.beginSpecial('precision');advance(g,2.2);
  target(g);tap(g);advance(g,.31);
  tap(g);advance(g,.31);
  assert.equal(g.special.streak,0);
  assert.equal(g.score,10);
  for(let i=0;i<4;i++){target(g);tap(g);advance(g,.31);}
  assert.equal(g.special.won,true);
  assert.equal(g.stats.bonus,150);
  assert.equal(g.stats.accurate,5);
});

test('Slow motion affects flight only. Reduced motion skips hitstop, sparks and stars',()=>{
  const g=game();
  g.endlessSince=0;
  g.beginSpecial('slow');advance(g,2.2);
  const t=target(g);t.vx=100;
  const x=t.x;
  advance(g,1);
  assert.ok(Math.abs(t.x-x-50)<.01);
  g.targets.length=0;
  g.reducedMotion=true;
  target(g,'gold');tap(g);
  assert.equal(g.hitstop,0);
  assert.equal(g.particles.some(p=>p.kind==='star'||p.kind==='spark'),false);
  assert.equal(g.score,100);
});

test('Heavy effect bursts stay bounded and always retain the newest score popup',()=>{
  const g=game('minigun');
  for(let i=0;i<100;i++){
    g.hit(target(g),i,'minigun');
    g.targets.length=0;
    g.addTrace({life:.2});
  }
  assert.equal(g.particles.length,LIMITS.particles);
  assert.equal(g.traces.length,LIMITS.traces);
  g.pointsPopup(200,200,777,true);
  assert.equal(g.particles.at(-1).text,'+777');
  advance(g,3.2);
  assert.equal(g.combo,0);
  assert.equal(g.particles.length,0);
  assert.equal(g.traces.length,0);
});

function classic() {
  const events=[];
  const g=new GameEngine((type,details)=>events.push({type,...details}));
  g.start('classic');
  g.spawnIn=1000;g.targets=[];
  return {g,events};
}
function bird(g,distance,x=g.width/2,y=g.height*.4){
  return Object.assign(g.spawn(false,distance),{x,y,prevX:x,prevY:y,baseY:y,wave:0,vx:0,flight:'cruise'});
}

test('Classic counts exactly 90 active seconds at 30, 60 and 120 Hz despite hitstop',()=>{
  for(const hz of [30,60,120]){
    const {g,events}=classic();
    const t=bird(g,'gold');
    g.aimAt(t.x,t.y);tap(g);
    assert.ok(g.hitstop>0);
    for(let n=0;n<90*hz-1;n++)g.update(1/hz);
    assert.equal(g.mode,'playing');
    assert.ok(Math.abs(g.remaining-1/hz)<1e-7);
    g.update(1/hz);g.update(4);g.finish();
    assert.equal(g.mode,'summary');
    assert.equal(g.elapsed,90);
    assert.equal(g.remaining,0);
    assert.equal(events.filter(e=>e.type==='end'&&e.completed).length,1);
    assert.equal(events.filter(e=>e.type==='warning').length,2);
  }
});

test('A stall cannot extend Classic, pause at 89.9 s freezes it and a late hit is rejected',()=>{
  const {g,events}=classic();
  g.update(89.9);
  assert.ok(Math.abs(g.remaining-.1)<1e-7);
  g.pause();g.update(20);
  assert.ok(Math.abs(g.remaining-.1)<1e-7);
  g.resume();
  const t=bird(g,'far'),late=bird(g,'near',180,160);
  g.aimAt(t.x,t.y);tap(g);
  assert.equal(g.score,25);
  g.update(12);
  assert.equal(g.mode,'summary');
  assert.equal(g.triggerDown(),false);
  assert.equal(g.hit(late,2,'shotgun'),false);
  assert.equal(g.score,25);
  assert.equal(g.shots,1);
  assert.equal(events.filter(e=>e.type==='end').length,1);
  g.start('classic');g.finish();
  assert.equal(g.completed,false);
  assert.equal(events.filter(e=>e.type==='end'&&!e.completed).length,1);
});

test('Eight separate presses, no auto fire, dry clicks and manual partial reload',()=>{
  const {g,events}=classic();
  assert.equal(g.weapon.ammo,8);
  assert.equal(g.triggerDown(),true);
  assert.equal(g.triggerDown(),false);
  advance(g,2);
  g.triggerUp();
  assert.equal(g.shots,1);
  for(let i=0;i<7;i++)tap(g);
  for(let i=0;i<2;i++){
    assert.equal(g.triggerDown(),false);g.triggerUp();advance(g,2);
    assert.equal(g.ammo[0],0);
    assert.equal(g.shots,8);
    assert.equal(g.reloadLeft,0);
  }
  assert.equal(events.filter(e=>e.type==='empty').length,2);
  assert.equal(g.reload(),true);
  advance(g,.35);
  const left=g.reloadLeft;
  assert.equal(g.triggerDown(),false);
  g.pause();advance(g,4);
  assert.equal(g.reloadLeft,left);
  g.resume();advance(g,1);
  assert.equal(g.ammo[0],8);tap(g);
  assert.equal(g.shots,9);
  assert.equal(g.reload(),true);
  advance(g,1.2);
  assert.equal(g.ammo[0],8);
});

test('Classic scores only 5/10/25/50, never unlocks, and credits one accurate shot per group',()=>{
  const {g,events}=classic();
  let score=0;
  for(const [distance,points] of [['near',5],['middle',10],['far',25],['gold',50]]){
    const t=bird(g,distance);
    g.aimAt(t.x,t.y);
    tap(g);score+=points;
    assert.equal(g.score,score);
    assert.equal(g.hit(t,g.shots,'shotgun'),false);
  }
  bird(g,'far');bird(g,'near');
  tap(g);
  assert.equal(g.hits,6);
  assert.equal(g.stats.accurate,5);
  assert.equal(g.stats.multi,1);
  assert.equal(g.combo,0);
  assert.equal(g.score,120);
  g.score=WEAPONS.at(-1).unlockScore;
  g.checkUnlocks();
  assert.equal(g.unlocked,0);
  assert.equal(g.selectWeapon(1),false);
  assert.equal(g.equip(2,true),false);
  assert.equal(g.beginSpecial('giant'),false);
  assert.equal(g.spawn(false,'boss'),null);
  assert.equal(g.spawn(false,'armored'),null);
  assert.equal(events.some(e=>e.type==='combo'||e.type==='unlock'),false);
  g.start();
  assert.equal(g.classic,false);
  assert.equal(g.weapon.id,'bow');
  assert.equal(g.ammo.length,22);
  assert.equal(g.shots+g.score+g.hits+g.camera,0);
});

test('Classic cover, mail reaction, panning and resize use the visible coordinates',()=>{
  const {g}=classic();
  const mail=g.renderState().cover.find(o=>o.kind==='mail');
  const t=bird(g,'near',mail.x+mail.w/2,mail.y+mail.h/2);
  g.aimAt(t.x,t.y);tap(g);
  assert.equal(g.renderState().mail,true);
  assert.equal(g.hits+g.score+g.stats.accurate,0);
  assert.equal(t.hit,false);
  g.pan(-300);
  assert.ok(Math.abs(t.x-mail.x-mail.w/2-300)<1e-7);
  g.resize(390,844);
  g.resize(844,390);
  g.pan(-140);
  g.aimAt(t.x,t.y);tap(g);
  assert.equal(g.hits,1);
  assert.equal(g.score,5);
  g.pause();
  const x=t.x;g.pan(100);
  assert.equal(t.x,x);
});

test('Bumerang zeigt einmal die Dreierstaffel, ohne Punkte oder Endloskarten zu verdoppeln',()=>{
  const g=new GameEngine();
  g.start();
  g.score=299;g.checkUnlocks();advance(g,5);
  assert.equal(g.special,null);
  g.awardBonus(1,100,100);g.checkUnlocks();
  advance(g,5.3);
  assert.ok(g.special.preview && g.special.active);
  assert.equal(g.score,300);
  const trio=g.targets.filter(t=>t.event==='formation');
  assert.equal(trio.length,3);
  for(const [i,t] of trio.entries()){
    const before=g.stats.bonus;
    g.hit(t,i,'boomerang');
    const once=g.score;
    assert.equal(g.hit(t,i,'boomerang'),false);
    assert.equal(g.score,once);assert.equal(g.stats.bonus-before,30);
  }
  advance(g,40);
  assert.equal(g.special,null);assert.equal(g.stats.events,1);assert.equal(g.eventDeck.length,0);
  g.start();g.score=300;g.checkUnlocks();advance(g,5.3);
  g.score=WEAPONS.at(-1).unlockScore;g.checkUnlocks();
  const due=g.elapsed+14;
  advance(g,11);assert.equal(g.nextEventAt,due);
  advance(g,3.2);assert.ok(g.special&&!g.special.preview);assert.equal(g.eventDeck.length,6);
  g.start('classic');g.score=300;g.checkUnlocks();advance(g,25);
  assert.equal(g.special,null);assert.equal(g.score,300);assert.equal(g.stats.events,0);
});
