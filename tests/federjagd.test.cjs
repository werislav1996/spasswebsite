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
