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
const {GameEngine, WEAPONS, REGULAR_COUNT, MINIGUN_STAGE, SECRET_SCORE, LIMITS, SPECIAL_EVENTS, TED_LINES, getMuzzlePosition} = sandbox.module.exports;

function withSeed(seed, fn) {
  const original=sandbox.Math.random;
  sandbox.Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
  try{return fn();}finally{sandbox.Math.random=original;}
}
function close(actual, expected, tolerance=1e-7) {
  assert.ok(Math.abs(actual-expected)<tolerance,`${actual} ≠ ${expected}`);
}

function game(id='pistol', width=1280, height=800) {
  const g = new GameEngine();
  g.resize(width,height);
  g.start();
  g.spawnIn=1000;
  g.unlocked=REGULAR_COUNT-1;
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

test('The original 22 weapons deliver their actual shot, resolve once and refill finite magazines',()=>{
  assert.equal(WEAPONS.length,45);
  for(const w of WEAPONS.slice(0,22)){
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
  g.score=WEAPONS[MINIGUN_STAGE].unlockScore;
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
  g.score=WEAPONS[MINIGUN_STAGE].unlockScore;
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
  assert.equal(g.ammo.length,45);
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
  g.score=WEAPONS[MINIGUN_STAGE].unlockScore;g.checkUnlocks();
  const due=g.elapsed+14;
  // A giant on top can legitimately be blocked by a regular boss.
  g.eventDeck=Object.keys(SPECIAL_EVENTS).reverse();
  advance(g,11);assert.equal(g.nextEventAt,due);
  advance(g,3.2);assert.equal(g.special.id,'invasion');assert.ok(!g.special.preview);assert.equal(g.eventDeck.length,6);
  g.start('classic');g.score=300;g.checkUnlocks();advance(g,25);
  assert.equal(g.special,null);assert.equal(g.score,300);assert.equal(g.stats.events,0);
});

test('Eine blockierte Riesenkarte bleibt bis zum Ende des Bosses oben und startet genau einmal',()=>{
  withSeed(9,()=>{
    const g=game(), events=[];
    g.onEvent=(type,d)=>events.push([type,d.id]);
    g.endlessSince=0;g.nextEventAt=.1;
    g.eventDeck=['slow','giant'];
    const boss=target(g,'boss');
    advance(g,2);
    assert.equal(g.special,null);
    assert.deepEqual(g.eventDeck,['slow','giant']);
    assert.ok(!events.some(([type])=>type==='special'||type==='specialStart'));
    for(let i=1;i<=8;i++)g.hit(boss,i,'pistol');
    assert.ok(boss.hit);
    advance(g,2.5);
    assert.ok(g.special.active&&!g.special.preview);
    assert.deepEqual(g.eventDeck,['slow']);
    for(const name of ['special','specialStart']){
      assert.equal(events.filter(([type,id])=>type===name&&id==='giant').length,1);
    }
    assert.equal(g.targets.filter(t=>t.event==='giant'&&t.hp===12).length,1);
  });
});

test('Classic: Die erste Drehung reicht, eine zweite bis fünfte Meldung ist wirkungslos',()=>{
  for(const [w,h] of [[390,844],[844,390]]){
    let control;
    for(const count of [1,2,5])withSeed(42,()=>{
      const g=new GameEngine();
      g.resize(w,h);g.start('classic');g.update(.1);g.pause();
      const originals=[...g.targets];
      g.resize(h,w);
      const first=JSON.stringify(g);
      for(let n=1;n<count;n++)g.resize(h,w);
      assert.equal(JSON.stringify(g),first);
      assert.equal(g.targets.length,3);
      g.targets.forEach((t,i)=>{
        assert.equal(t,originals[i]);
        assert.equal(t.x,t.prevX);assert.equal(t.y,t.prevY);
      });
      g.resume();g.update(1/60);
      const t=g.targets[0];
      if(w===390){close(t.x,157.84,.01);close(t.y,210.19,.01);g.aimAt(158,210);}
      else g.aimAt(t.x,t.y);
      tap(g);
      assert.equal(g.hits,1);assert.equal(g.score,5);
      const result=[t.x,t.y,g.score,g.elapsed,g.targets.length];
      control??=result;assert.deepEqual(result,control);
    });
  }
});

test('Zurückdrehen in Pause bewahrt Manöver, Flugphase, Fall, Schwenk und Nachladen',()=>{
  for(const classic of [true,false])for(const [w,h] of [[390,844],[844,390]])withSeed(42,()=>{
    const g=game('pistol',w,h);
    if(classic){g.start('classic');g.targets=[];g.spawnIn=100;g.pan(w*.13);}
    const live=classic?g.spawn(false,'middle'):target(g);
    Object.assign(live,{x:w*.45,vx:30,flight:'dodge',maneuver:.05,phase:.9});
    if(!classic)live.wave=12;
    const falling=classic?bird(g,'near',w*.76,h*.38):target(g,'normal',w*.76,h*.38);
    g.aimAt(falling.x,falling.y);tap(g);
    assert.ok(falling.hit);assert.ok(g.reload());
    advance(g,.37);g.pause();
    const snapshot=()=>[g.elapsed,g.camera,g.aim.x,g.aim.y,g.reloadLeft,
      live.x,live.y,live.motionAge,live.phase,live.maneuver,live.angle,falling.x,falling.y,falling.hitAge,falling.angle,falling.fallV];
    const before=snapshot(),y=falling.y;
    g.resize(h,w);
    close(falling.y,y*w/h);
    assert.equal(live.flight,'dodge');assert.ok(falling.hit);
    assert.ok(Math.abs(live.y-live.baseY)>1);
    for(const t of g.targets){assert.equal(t.x,t.prevX);assert.equal(t.y,t.prevY);}
    const frozen=JSON.stringify(g);
    for(let i=0;i<5;i++){g.resize(h,w);g.update(.25);}
    assert.equal(JSON.stringify(g),frozen);
    g.resize(w,h);snapshot().forEach((v,i)=>close(v,before[i]));
    assert.equal(g.targets.length,2);
    g.resume();g.update(1/120);
    assert.ok(falling.hitAge>before[13]&&falling.y>y);
    assert.ok(Math.abs(live.y-before[6])<3);
  });
});

test('Ein anfliegendes Endlosziel bleibt auch jenseits des neu skalierten Randes erhalten',()=>{
  withSeed(42,()=>{
    const g=game('bow',390,844),t=g.spawn(false,'normal');
    g.pause();g.resize(844,390);g.resume();g.update(1/120);
    assert.equal(g.targets[0],t);
    advance(g,4);
    assert.ok(g.targets.includes(t)&&t.x>0&&t.x<g.width);
  });
});

test('Pfosten sperrt nur seine sichtbare Fläche, Spuren und Trefferpartikel folgen dem Schwenk',()=>{
  const {g}=classic();
  g.pan(g.width*.3);
  const post=g.renderState().cover.find(c=>c.kind==='timber'&&c.x>0&&c.x<g.width);
  const t=bird(g,'middle',post.x+post.w/2,post.y+40);
  g.aimAt(t.x,t.y);tap(g);assert.equal(g.score,0);
  g.aimAt(post.x-1,t.y);tap(g);
  assert.equal(g.score,10);
  const gold=bird(g,'gold',200,250);g.aimAt(gold.x,gold.y);tap(g);
  const [trace]=g.traces, particles=g.particles.map(p=>[p,p.x]);
  const [x1,x2,tx,px]=[trace.x1,trace.x2,t.x,t.prevX];
  g.pan(37);
  close(trace.x1,x1-37);close(trace.x2,x2-37);
  close(t.x,tx-37);close(t.prevX,px-37);
  for(const [p,x] of particles)close(p.x,['feather','star','text'].includes(p.kind)?x-37:x);
  for(const sign of [-1,1]){
    g.pan(sign*1e6);close(g.camera,sign*g.width*.65);
    g.resize(g.height,g.width);close(g.camera,sign*g.width*.65);
  }
});

function launch(kind,w,h,x=90,y=220){
  const g=game(kind,w,h), events=[];
  g.onEvent=type=>events.push(type);
  g.aimAt(x,y);tap(g);
  if(kind==='bow')advance(g,g.weapon.minDraw);
  return {g,p:g.projectiles[0],events};
}

test('Die ganze Wurfkurve bleibt vor und nach Scheitel, Umkehr und Fang auf der Kontrollbahn',()=>{
  for(const [w,h] of [[390,844],[844,390]])for(const kind of ['grenade','boomerang','bow']){
    const fractions=kind==='boomerang'?[.2,.8,.999,1.01,1.6,2.18]:[.15,.5,.82,.98];
    for(const part of fractions)withSeed(42,()=>{
      const {g,p,events}=launch(kind,w,h),control=launch(kind,w,h);
      const dt=(p.turnAt||.18)*part;
      advance(g,dt);advance(control.g,dt);
      const ids=p.hitIds, volley=g.volleys.get(p.volley);
      ids.add(-1);volley.hitIds.add(-1);
      const before=[p.age,p.life,p.maxLife,p.turnAt,p.returning];
      g.pause();g.resize(h,w);
      const frozen=JSON.stringify(g);
      for(let i=0;i<4;i++)g.resize(h,w);
      assert.equal(JSON.stringify(g),frozen);
      assert.deepEqual([p.age,p.life,p.maxLife,p.turnAt,p.returning],before);
      assert.equal(ids,p.hitIds);assert.ok(ids.has(-1)&&volley.hitIds.has(-1));
      assert.equal(p.x,p.prevX);assert.equal(p.y,p.prevY);
      g.resume();
      do{
        g.update(1/120);control.g.update(1/120);
        const error=Math.hypot(p.x-control.p.x*h/w,p.y-control.p.y*w/h);
        assert.ok(error<.5,`${kind} ${part} at ${p.age} s: ${error}`);
      }while(g.projectiles.length&&p.age<2);
      assert.equal(g.projectiles.length,0);
      advance(g,.3);
      assert.equal(events.filter(e=>e==='blast').length,kind==='grenade'?1:0);
      assert.equal(events.filter(e=>e==='boomReturn').length,kind==='boomerang'?1:0);
      assert.equal(g.score,0);assert.equal(g.hits,0);assert.equal(g.volleys.size,0);
    });
  }
});

test('Kein Treffer auf der Verbindung zwischen alter und neuer Projektilposition',()=>{
  for(const kind of ['boomerang','grenade','bow'])withSeed(42,()=>{
    const {g,p}=launch(kind,390,844);
    advance(g,kind==='bow'?.05:p.turnAt*.4);
    const x=p.x,y=p.y;
    g.pause();g.resize(844,390);
    const t=target(g,'normal',(x+p.x)/2,(y+p.y)/2);
    g.resume();g.update(1/120);
    assert.ok(!t.hit&&g.score===0&&g.projectiles.includes(p));
  });
});

test('Identische Würfe und Treffer bei 30, 60 und 120 Hz mit Drehung im Flug',()=>{
  for(const hz of [30,60,120])for(const kind of ['boomerang','grenade'])withSeed(42,()=>{
    const {g,p,events}=launch(kind,390,844),control=launch(kind,390,844);
    target(g);target(control.g);
    let maxStep=0,error=0;
    for(let frame=0;frame<2*hz;frame++){
      if(frame===hz/5){g.pause();g.resize(844,390);g.resume();}
      const {x,y}=p;
      g.update(1/hz);control.g.update(1/hz);
      maxStep=Math.max(maxStep,Math.hypot(p.x-x,p.y-y));
      if(kind==='boomerang')error=Math.max(error,Math.hypot(
        p.x-control.p.x*g.width/390,p.y-control.p.y*g.height/844));
    }
    const returns=events.filter(e=>e==='boomReturn').length;
    const blasts=events.filter(e=>e==='blast').length;
    assert.equal(returns,Number(kind==='boomerang'));assert.equal(blasts,Number(kind==='grenade'));
    close(g.elapsed,2);assert.ok(error<.5&&maxStep<2600/hz);
    assert.equal(g.shots,1);assert.equal(g.hits,1);assert.equal(g.score,10);
    assert.equal(g.pendingShots.size+g.volleys.size+g.projectiles.length,0);
    console.log(kind,hz+' Hz',{seconds:+g.elapsed.toFixed(2),score:g.score,shots:g.shots,
      returns,blasts,maxStepPx:+maxStep.toFixed(2)});
  });
});

test('Ein kurzer Wurf bleibt bis 0,8 s gesperrt, auch nach Waffenwechsel oder einem verfrühten Tipp',()=>{
  const {g,events}=launch('boomerang',390,844,235,510);
  advance(g,.53);
  assert.equal(g.projectiles.length,0);assert.equal(g.feedback.status,'Fängt auf …');
  assert.equal(g.triggerDown(),false);g.triggerUp();
  assert.ok(g.feedback.value<1);assert.equal(g.shots,1);
  g.selectWeapon(0);g.selectWeapon(1);
  advance(g,.269);
  assert.notEqual(g.feedback.status,'Wurfbereit');assert.ok(g.feedback.value<=.99);
  advance(g,.001);
  assert.equal(g.feedback.status,'Wurfbereit');assert.equal(g.feedback.value,1);
  tap(g);assert.equal(g.shots,2);assert.equal(g.projectiles.length,1);
  assert.equal(events.filter(type=>type==='boomReturn').length,1);
});

test('Bereitschaft prüft Pause, Wechsel, Projektilplätze und Sperren ohne Nebenwirkungen',()=>{
  const g=game('bow');
  g.selectWeapon(1);
  const blocked=()=>{
    const snapshot=JSON.stringify(g);
    assert.notEqual(g.feedback.status,'Wurfbereit');
    assert.ok(g.feedback.value<1&&!g.feedback.ready);
    assert.equal(JSON.stringify(g),snapshot);
    assert.equal(g.triggerDown(),false);g.triggerUp();
  };
  blocked();advance(g,.2);
  g.pause();blocked();g.resume();
  g.projectiles=Array.from({length:LIMITS.projectiles},()=>({kind:'arrow'}));blocked();
  g.projectiles=[];
  g.burstRemaining=1;blocked();g.burstRemaining=0;
  assert.equal(g.feedback.status,'Wurfbereit');tap(g);
});

test('Tippen und Halten lösen bei langen und kurzen Würfen genau eine erlaubte Folge aus',()=>{
  for(const hold of [true,false])for(const x of [15,1150]){
    const g=game('boomerang'),events=[];
    g.onEvent=type=>events.push(type);
    g.aimAt(x,x===15?100:660);
    assert.equal(g.triggerDown(),true);
    if(!hold)g.triggerUp();
    const p=g.projectiles[0];
    const period=Math.max(p.maxLife,.8);
    advance(g,period-.01);
    assert.equal(g.shots,1);assert.ok(!g.feedback.ready);
    if(x===15){
      assert.ok(g.nextShot<=0&&p.returning);
      assert.equal(g.feedback.status,'Kehrt zurück …');
      if(!hold){assert.equal(g.triggerDown(),false);g.triggerUp();}
    }
    advance(g,.011);
    if(!hold){assert.equal(g.feedback.status,'Wurfbereit');tap(g);}
    g.triggerUp();advance(g,.05);
    assert.equal(g.shots,2);assert.equal(g.projectiles.length,1);
    assert.equal(events.filter(type=>type==='boomReturn').length,1);
  }
});

test('Waffenwechsel im Rückflug verbiegt die Bahn nicht und lässt die neue Waffe in Ruhe',()=>{
  const {g,p,events}=launch('boomerang',1366,768);
  advance(g,p.turnAt+.04);
  assert.ok(p.returning);
  g.aimAt(1350,710);g.selectWeapon(0);
  advance(g,p.life+.05);
  close(p.x,p.startX);close(p.y,p.startY);
  assert.equal(g.ted.catchPoint,null);
  assert.equal(g.weapon.id,'bow');assert.equal(g.projectiles.length,0);
  assert.equal(events.filter(type=>type==='boomReturn').length,1);
});

test('Flinte übernimmt die laufende Pose, wirft die Hülse aus und lädt mit dem Abschlussklick',()=>{
  for(const reduced of [false,true]){
    const {g,events}=classic();
    g.reducedMotion=reduced;
    tap(g);advance(g,.16);
    const pose=g.renderState().action;
    assert.ok(pose.pump>0&&pose.kick>0);
    tap(g);assert.deepEqual(g.renderState().action,pose);
    const shells=g.particles.filter(p=>p.kind==='shell');
    assert.ok(shells.every(p=>p.delay>0));
    advance(g,.04);
    assert.equal(shells[0].delay,0);assert.ok(shells[1].delay>0);
    assert.ok(g.reload());advance(g,1.049);
    assert.equal(g.ammo[0],6);assert.ok(g.reloadProgress>.99);
    assert.ok(!events.some(e=>e.type==='reloadDone'));
    advance(g,.001);
    assert.equal(g.ammo[0],8);assert.equal(g.reloadProgress,null);
    assert.equal(events.filter(e=>e.type==='reloadDone').length,1);
    tap(g);assert.equal(g.shots,3);
  }
});

test('Ausweichen koppelt Abschlag, Gleiten und Abfangen an dieselbe Flugphase',()=>{
  for(const dir of [1,-1]){
    const g=game(), t=target(g,'normal',600,500);
    Object.assign(t,{flight:'dodge',maneuver:.3,vx:dir*90});
    advance(g,.2);
    assert.ok(t.flap>1 && t.y===500);
    advance(g,.2);
    assert.ok(t.flap<-1 && t.y<500 && dir*t.angle<0);
    advance(g,.4);
    assert.ok(Math.abs(t.y-460)<1e-6 && t.glide===1 && t.flap===0);
    advance(g,.25);
    assert.ok(dir*t.angle>0 && t.y>t.prevY);
    advance(g,.25);
    assert.ok(t.fan>.99 && Math.abs(t.y-500)<1e-6);
  }
});

test('Vor beiden Richtungswechseln wird der Vogel langsamer und dreht ein',()=>{
  const g=game(), t=target(g);
  Object.assign(t,{flight:'turn',maneuver:.5,vx:120});
  let changes=0;
  for(let i=0;i<170;i++){
    const x=t.x,vx=t.vx;
    g.update(1/120);
    assert.ok((t.x-x)*t.vx>=0);
    if(t.vx!==vx){
      changes++;
      assert.ok(t.turn>.95 && Math.abs(t.x-x)<.05);
    }
  }
  assert.equal(changes,2);
  assert.equal(t.vx,120);
  assert.equal(t.turn,0);
});

test('Flügelschläge wandern mit, ferne Rufe sind begrenzt und Treffer beenden den Flugklang',()=>{
  for(const distance of ['near','middle','far']){
    const {g}=classic(), heard=[];
    g.onEvent=(type,details)=>heard.push({type,...details,time:g.time});
    // Even a synchronised flock must sound like a single wing stroke.
    for(let i=0;i<4;i++)Object.assign(bird(g,distance,100),{phase:0,vx:200});
    advance(g,5);
    const wings=heard.filter(e=>e.type==='wing');
    assert.equal(heard.filter(e=>e.type==='farCall').length,distance==='far'?1:0);
    if(distance==='far')assert.equal(wings.length,0);
    else {
      assert.ok(wings.length>3 && wings[0].pan<0 && wings.at(-1).pan>0);
      assert.ok(wings.every((e,i)=>!i||e.time-wings[i-1].time>=.28));
      assert.equal(wings[0].intensity,distance==='near'?1:.45);
    }
    for(const t of g.targets)g.hit(t,1,'shotgun');
    heard.length=0;
    advance(g,1);
    assert.ok(!heard.some(e=>e.type==='wing'||e.type==='farCall'));
  }
});

test('Classic: drei Begegnungen aus regulären Spawnplätzen bei festem Schwenk über 90 Sekunden',()=>{
  for(const [w,h,hz,seed,points] of [[390,844,30,2,15],[844,390,60,2,30],[1366,768,120,26,35]]){
    withSeed(seed,()=>{
      const events=[],g=new GameEngine(type=>events.push(type));
      g.resize(w,h);g.start('classic');
      assert.equal(g.targets.length,3);
      const previous=new Map(), seen=new Set(), times=[];
      let post,rose=false,maxStep=0,group=false;
      for(let frame=0;frame<90*hz;frame++){
        if(frame===30*hz)g.pan(.28*w);
        if(frame===57*hz)g.pan(-.28*w);
        g.update(1/hz);
        const live=g.targets.filter(t=>!t.hit);
        assert.ok(live.length<=g.liveTargetLimit());
        for(const t of live){
          const scene=t.encounter?.scene;
          const old=previous.get(t.id);
          previous.set(t.id,{x:t.x+g.camera,y:t.y});
          if(!scene)continue;
          if(old)maxStep=Math.max(maxStep,Math.hypot(t.x+g.camera-old.x,t.y-old.y));
          seen.add(t.id);
          assert.notEqual(t.distance,'gold');
          if(scene==='post'){
            const c=g.classicCover().find(c=>c.kind==='timber'&&t.x>=c.x&&t.x<=c.x+c.w&&t.y>c.y);
            if(c&&!post){
              assert.ok(g.elapsed>=34&&g.elapsed<=52);
              assert.equal(t.distance,'middle');
              post=c;times.push(g.elapsed);
              g.aimAt(t.x,t.y);tap(g);
              assert.ok(!t.hit&&g.score===0);
            }
            if(post&&t.y<post.y&&(t.vx<0?t.x<post.x:t.x>post.x+post.w))rose=true;
            continue;
          }
          const other=live.find(b=>b.id===t.id+1&&b.encounter?.scene===scene);
          if(!other||Math.abs(t.x-other.x)>6)continue;
          assert.ok(t.vx*other.vx<0 && t.x>0 && t.x<w);
          if(scene==='reeds'&&!times.length){
            const [near,far]=t.distance==='near'?[t,other]:[other,t];
            assert.equal(near.distance,'near');assert.equal(far.distance,'far');
            assert.ok(near.y>far.y+near.size*.5&&near.glide>.9&&near.y>near.prevY);
            assert.ok(g.elapsed>=12&&g.elapsed<=24);
            times.push(g.elapsed);
          }
          if(scene==='cross'&&!group){
            assert.ok(g.elapsed>=64&&g.elapsed<=80&&Math.abs(t.y-other.y)>5);
            times.push(g.elapsed);
            g.aimAt((t.x+other.x)/2,(t.y+other.y)/2);tap(g);
            assert.ok(t.hit&&other.hit);
            group=true;
          }
        }
      }
      console.log('Classic',w,h,hz+' Hz', {seed,seconds:g.elapsed,score:g.score,shots:g.shots,
        meetings:times.map(t=>+t.toFixed(2)),maxStepPx:+maxStep.toFixed(2)});
      assert.ok(g.completed&&g.elapsed===90&&rose&&group);
      assert.equal(times.length,3);assert.equal(seen.size,5);
      assert.ok(maxStep<500/hz);
      assert.equal(g.score,points);assert.equal(g.hits,2);
      assert.equal(g.shots,2);assert.equal(g.stats.multi,1);assert.equal(g.stats.accurate,1);
      assert.equal(events.filter(type=>type==='warning').length,2);
    });
  }
});

test('Classic ohne sichtbaren Pfosten behält die Distanzfolge einschliesslich Gold',()=>{
  function draws(time){
    return withSeed(2,()=>{
      const g=new GameEngine();
      g.start('classic');g.elapsed=time;g.pan(-g.width*.25);
      assert.ok(!g.classicCover().some(c=>c.kind==='timber'&&c.x<g.width&&c.x+c.w>0));
      return Array.from({length:30},()=>{
        const t=g.spawn(false);
        assert.ok(!t.encounter);
        return t.distance;
      });
    });
  }
  const regular=draws(5);
  assert.deepEqual(new Set(regular),new Set(['gold','near','middle','far']));
  assert.deepEqual(draws(35),regular);
});


test('Beide Pfoten behalten ihre eigenen Impulse und jeder Teil der Salve zählt nur einmal',()=>{
  for(const id of ['dual_pistols','dual_smg']){
    const g=game(id);
    tap(g);
    const first=g.shot;
    advance(g,g.weapon.interval+.001);tap(g);
    const [left,right]=g.renderState().sideShots;
    assert.equal(left,first); assert.equal(right,g.shot);
    assert.ok(left.at<right.at);
    assert.deepEqual(Array.from(g.particles.filter(p=>p.kind==='shell'),p=>p.side),[9,-9]);
    g.selectWeapon(0);
    assert.ok(g.renderState().sideShots.every(s=>s===null));
  }
  const g=game('rifle');
  tap(g);
  for(let i=0;i<3;i++){
    if(i)advance(g,g.weapon.burstInterval);
    assert.equal(g.shot.burstStep,i);
    assert.equal(g.shots,i+1);
    assert.equal(g.traces.at(-1).seed,g.shots);
  }
  advance(g,.5);
  assert.equal(g.shots,3);
});

test('Revolver und Doppelflinte werfen erst beim Öffnen aus, die Pumpgun beim Rückhub',()=>{
  for(const id of ['double_shotgun','revolver']){
    const g=game(id),cases=()=>g.particles.filter(p=>p.kind==='shell');
    tap(g);assert.equal(cases().length,0);
    assert.ok(g.reload());
    assert.equal(cases().length,1);
    advance(g,.2*g.weapon.reload);assert.ok(cases()[0].delay>0);
    advance(g,.1*g.weapon.reload);assert.equal(cases()[0].delay,0);
    advance(g,g.weapon.reload);assert.equal(cases().length,0);
  }
  const g=game('shotgun');tap(g);
  const shell=g.particles.find(p=>p.kind==='shell');
  advance(g,.18);assert.ok(shell.delay>0);
  advance(g,.02);assert.equal(shell.delay,0);
});

test('Leerer Einschlag, sechs Treffer und überlappende Rauchphasen bleiben unabhängig',()=>{
  for(const width of [390,1280]){
    const g=game('grenade',width,800);
    tap(g);
    const p=g.projectiles[0];
    advance(g,p.maxLife);
    const first=g.traces.find(t=>t.kind==='blast');
    assert.equal(g.hits,0);assert.equal(first.maxLife,.48);
    close(first.x1,g.aim.x);close(first.y1,g.aim.y);
    close(first.radius,108*(width<700?.76:1));
    const shape=JSON.stringify(first.lobes);
    advance(g,.23);
    const volley={maxHits:g.weapon.maxHits,hits:0,hitIds:new Set()};
    for(let i=0;i<8;i++)target(g,'normal',g.aim.x+i*4);
    g.explodeProjectile({...p,shotIndex:2,x:g.aim.x+12},g.weapon,volley);
    assert.equal(volley.hits,6);assert.equal(g.hits,6);
    const smoke=g.traces.filter(t=>t.kind==='blastSmoke');
    assert.equal(smoke.length,2);assert.notEqual(smoke[0].seed,smoke[1].seed);
    assert.equal(smoke[0].lobes,first.lobes);assert.equal(JSON.stringify(first.lobes),shape);
    g.pause();const age=smoke[0].age;advance(g,1);close(smoke[0].age,age);
    g.resume();advance(g,.37);
    assert.ok(!g.traces.includes(first)&&g.traces.includes(smoke[0]));
    assert.equal(g.traces.filter(t=>t.kind==='blast').length,1);
    advance(g,.7);assert.equal(g.traces.length,0);
    assert.equal(g.hits,6);
  }
});

test('Rotation folgt der Spielzeit, läuft nach und verzögert weder Gatling noch Minigun',()=>{
  for(const id of ['gatling','minigun']){
    const runs=[];
    for(const fps of [30,60,120]){
      const g=game(id);g.triggerDown();
      for(let i=0;i<fps;i++)g.update(1/fps);
      assert.ok(g.shots>2);
      const phase=g.barrelPhase,shots=g.shots;
      g.triggerUp();advance(g,.12);
      assert.notEqual(phase,g.barrelPhase);assert.equal(shots,g.shots);
      g.pause();const paused=g.barrelPhase;advance(g,.5);close(paused,g.barrelPhase);
      runs.push({phase,shots});
      g.start();assert.equal(g.barrelPhase,0);
    }
    for(const run of runs){close(run.phase,runs[0].phase);assert.equal(run.shots,runs[0].shots);}
    const quiet=game(id);quiet.reducedMotion=true;quiet.triggerDown();advance(quiet,1);
    assert.equal(quiet.shots,runs[0].shots);assert.equal(quiet.barrelPhase,0);
  }
});

test('Dauerfeuer und Waffenwechsel hinterlassen keine laufenden Effekte',()=>{
  for(const id of ['minigun','dual_smg','frost','tesla','grenade']){
    const g=game(id);
    g.triggerDown();
    for(let i=0;i<200;i++){
      g.update(.1);
      assert.ok(g.particles.length<=LIMITS.particles&&g.traces.length<=LIMITS.traces);
    }
    g.triggerUp();g.selectWeapon(0);advance(g,2.5);
    for(const list of [g.particles,g.traces,g.projectiles])assert.equal(list.length,0,id);
    assert.equal(g.pendingShots.size,0);assert.equal(g.volleys.size,0);
  }
});


test('Jede Waffe und jeder Hühnertyp hat eine endliche, rein visuelle Trefferreaktion',()=>withSeed(517,()=>{
  const {HIT_PROFILES,BIRD_HIT_MODIFIERS,TARGET_TYPES}=sandbox.module.exports;
  assert.deepEqual(Object.keys(HIT_PROFILES).sort(),Array.from(WEAPONS,w=>w.id).sort());
  assert.equal(new Set(Object.values(HIT_PROFILES).map(p=>p.style)).size,45);
  assert.deepEqual(Object.keys(BIRD_HIT_MODIFIERS).sort(),Object.keys(TARGET_TYPES).sort());
  for(const w of WEAPONS)for(const reduced of [false,true]){
    const g=game(w.id);g.reducedMotion=reduced;
    for(const [i,k] of Object.keys(TARGET_TYPES).entries()){
      const t=target(g,k,350+68*i,k==='runner'?g.runnerLane(g.width,g.height):215);
      t.vx=i%2?139:-139;t.hp=1;
      const face=t.face;
      if(w.id==='frost')g.freezeBird(t,w);
      assert.ok(g.hit(t,i+1,w.id,{angle:i*.82,power:.89,distance:30,radius:108}));
      assert.equal(t.fallStyle,HIT_PROFILES[w.id].style);
      assert.equal(t.face,face);assert.ok(!g.validTarget(t));
      const score=g.score;
      assert.equal(g.hit(t,i+11,w.id),false);
      assert.equal(g.score,score);
      if(reduced)assert.equal(t.reaction.variant,'');
    }
    for(let i=0;i<39;i++){
      advance(g,.1);
      for(const b of g.targets.concat(g.falls))assert.ok([b.x,b.y,b.angle,b.tumble,b.hitVx,b.fallV].every(Number.isFinite));
      assert.ok(g.particles.length<=LIMITS.particles&&g.falls.length<=LIMITS.falls);
    }
    assert.equal(g.hits,8);assert.equal(g.targets.length+g.falls.length,0);
    if(reduced)assert.ok(g.bossLandingAt<0);
    advance(g,2);assert.equal(g.particles.length,0);
  }
}));

test('Granate übernimmt Zentrum, Radius, Richtung und das reale Limit von sechs Kontakten',()=>{
  for(const width of [390,1280])withSeed(359,()=>{
    const g=game('grenade',width,800),w=g.weapon,x=width/2,y=300;
    const radius=w.blastRadius*(width<700?.76:1);
    const [c,l,r,u,d,edge,extra]=[[0,0],[-16,0],[16,0],[0,-23],[0,23],[radius*.88,0],[radius,0]]
      .map(([dx,dy])=>target(g,'normal',x+dx,y+dy));
    const v={hits:0,maxHits:w.maxHits,hitIds:new Set()};
    g.explodeProjectile({x,y,weapon:w.id,power:1,shotIndex:1},w,v);
    assert.equal(v.hits,6);assert.equal(g.hits,6);assert.ok(!extra.hit);
    assert.ok(c.fallV<0&&Math.abs(c.hitVx)>50);
    assert.ok(l.hitVx<0&&r.hitVx>edge.hitVx&&edge.hitVx>0);
    assert.ok(u.fallV<0&&d.fallV>0);close(edge.reaction.force,1-.64*.88);
    const shield=target(g,'armored',x,y);
    g.explodeProjectile({x,y,weapon:w.id,power:1,shotIndex:2},w,{hits:0,maxHits:w.maxHits,hitIds:new Set()});
    assert.equal(shield.hp,1);assert.ok(!shield.hit&&!shield.reaction);
    assert.equal(shield.x,x);assert.equal(shield.y,y);
    assert.equal(g.particles.filter(p=>p.gear).length,2);
  });
});

test('Drei echte Salvenschüsse lösen Rüstung einzeln, ein Präzisionstreffer löst beide Teile',()=>withSeed(163,()=>{
  const g=game('rifle'),b=target(g,'armored');
  const original=[b.x,b.y,b.vx,b.baseY,b.size];
  tap(g);
  assert.deepEqual([b.x,b.y,b.vx,b.baseY,b.size],original);
  assert.equal(b.hp,2);assert.equal(b.flinch.burst,0);
  assert.deepEqual(Array.from(g.particles.filter(p=>p.gear),p=>p.kind),['plate']);
  advance(g,.08);assert.equal(b.hp,1);assert.equal(b.flinch.burst,1);
  advance(g,.08);assert.ok(b.hit);assert.equal(b.reaction.burst,2);
  assert.equal(g.shots,3);assert.equal(g.hits,1);
  assert.deepEqual(Array.from(g.particles.filter(p=>p.gear),p=>p.kind),['plate','helmet']);
  const h=game('precision_rifle'),a=target(h,'armored');
  tap(h);assert.equal(a.hp,0);
  assert.deepEqual(Array.from(h.particles.filter(p=>p.gear),p=>p.kind),['plate','helmet']);
  assert.ok(!h.hit(a,2,'precision_rifle'));assert.equal(h.hits,1);
  const boss=target(h,'boss');h.hit(boss,3,'precision_rifle');
  const first=boss.flinch.strength;h.hit(boss,4,'precision_rifle');
  assert.ok(boss.flinch.strength>first);assert.equal(boss.hp,2);
  assert.equal(h.particles.filter(p=>p.gear).length,2);
}));

test('Bumerang nutzt die Tangente beim Kontakt auf dem Hin- und Rückweg',()=>withSeed(8,()=>{
  const g=game('boomerang');g.aimAt(280,250);tap(g);
  const p=g.projectiles[0];
  const struck=[];
  for(const fraction of [.65,1.53]){
    advance(g,p.turnAt*fraction-p.age);
    const b=target(g,'normal',p.x,p.y);
    g.update(1/120);
    assert.ok(b.hit);close(b.impactAngle,p.angle);
    assert.equal(b.reaction.returning,fraction>1);struck.push(b);
  }
  assert.ok(struck[0].tumble*struck[1].tumble<0);
  advance(g,2);assert.equal(g.hits,2);assert.equal(g.stats.accurate,1);
}));

test('Frost hält die Pose bis zum Auftauen oder bis zum Eisbruch im Wasser',()=>withSeed(300,()=>{
  const g=game('frost'),b=target(g),neighbor=target(g,'normal',g.aim.x-48,g.aim.y);
  b.size=neighbor.size=110;advance(g,.12);tap(g);
  assert.ok(b.icePose&&neighbor.icePose&&!b.hit);
  const {angle,flap,time}=b.icePose;
  advance(g,.22);
  assert.deepEqual([b.icePose.angle,b.icePose.flap,b.icePose.time],[angle,flap,time]);
  assert.notEqual(b.motionAge,time);tap(g);
  assert.ok(b.hit&&b.reaction.ice);assert.equal(b.reaction.variant,'');
  assert.equal(b.reaction.startAngle,angle);assert.ok(Math.abs(b.tumble)<1);
  for(let i=0;i<180&&!b.reaction.land;i++)g.update(1/120);
  assert.equal(b.reaction.land.kind,'water');
  for(const kind of ['ice','smoke','drop','float','ripple'])assert.ok(g.particles.some(p=>p.kind===kind),kind);
  advance(g,3);assert.equal(neighbor.frozenLeft,0);assert.equal(neighbor.icePose,null);
  assert.equal(g.hits,1);
}));

test('Läufer rutschen auf ihrer Spur, ein schwerer Boss landet auf der Wiese',()=>withSeed(797,()=>{
  const g=game('revolver'),y=g.runnerLane(g.width,g.height);
  const b=target(g,'runner',500,y);b.vx=143;
  g.hit(b,1,'revolver',{angle:0,power:1});advance(g,.14);
  assert.equal(b.reaction.land.kind,'track');close(b.reaction.land.y,y+b.size*.33);
  const x=b.x;advance(g,.19);assert.ok(b.x>x&&Math.abs(b.y-y)<b.size*.1);
  assert.ok(g.particles.some(p=>p.kind==='dust'));
  const boss=target(g,'boss',620,305);boss.hp=1;
  g.hit(boss,2,'hmg',{angle:-1.5,power:1});
  for(let i=0;i<240&&!boss.reaction.land;i++)g.update(1/120);
  assert.equal(boss.reaction.land.kind,'bank');close(g.bossLandingAt,g.time,.009);
  assert.equal(g.stats.boss,1);
}));

test('Ein langer Gleitflug gibt seinen Platz pünktlich frei, bleibt in Pause stehen und wertet nur einmal',()=>withSeed(25,()=>{
  const g=game('bow',1280,900),t=target(g,'normal',620,110);
  g.hit(t,1,'bow',{angle:-1.45,power:1});
  const score=g.score,limit=g.liveTargetLimit();
  advance(g,1.08);assert.ok(g.targets.includes(t));
  advance(g,.05);assert.ok(!g.targets.includes(t)&&g.falls.includes(t));
  assert.equal(g.liveTargetLimit(),limit);assert.ok(!g.hit(t,2,'bow'));
  for(let i=0;i<LIMITS.targets;i++)assert.ok(g.spawn(false,'normal'));
  assert.equal(g.spawn(false,'normal'),null);
  const before=[t.x,t.y,t.angle,t.hitAge];g.pause();advance(g,1);
  assert.deepEqual([t.x,t.y,t.angle,t.hitAge],before);
  g.resize(900,1280);close(t.x,before[0]*900/1280);close(t.y,before[1]*1280/900);
  g.resume();advance(g,4);
  assert.equal(g.falls.length,0);assert.equal(g.score,score);assert.equal(g.hits,1);
}));


test('Seltene Varianten sind einzeln, reproduzierbar und an geeignete Kontakte gebunden',()=>withSeed(424,()=>{
  const g=game('pistol'),seen=new Set();
  function reaction(kind,id,i,quiet=false){
    const b=target(g,kind,580,210);b.id=i;b.size=108;
    g.reducedMotion=quiet;
    if(id==='frost')g.freezeBird(b,WEAPONS.find(w=>w.id==='frost'));
    g.hit(b,9,id,{angle:0,power:1,distance:17,radius:108});
    g.targets.length=0;g.particles.length=0;
    return b;
  }
  let swimmer=null,helmet=null;
  for(let i=1;i<1050;i++){
    const b=reaction('normal','pistol',i);
    if(b.reaction.variant==='surface')swimmer=b;
    seen.add(b.reaction.variant);
    if(!helmet&&reaction('armored','precision_rifle',i).reaction.variant==='helmet')helmet=i;
  }
  assert.deepEqual([...seen].sort(),['','acrobat','chopper','glance','inverted','pedal','surface']);
  assert.ok(helmet&&swimmer);
  assert.equal(reaction('normal','pistol',swimmer.id).reaction.variant,'surface');
  assert.equal(reaction('normal','pistol',helmet).reaction.variant,'');
  for(const w of ['grenade','frost'])assert.equal(reaction('normal',w,swimmer.id).reaction.variant,'');
  assert.equal(reaction('runner','pistol',swimmer.id).reaction.variant,'');
  assert.equal(reaction('normal','pistol',swimmer.id,true).reaction.variant,'');
  g.reducedMotion=false;
  const onLand=reaction('normal','pistol',swimmer.id);
  g.resolveBirdLanding(onLand,'bank',690);
  assert.equal(onLand.reaction.variant,'');
  const score=g.score;
  g.resolveBirdLanding(swimmer,'water',600);
  swimmer.hitAge=.31;g.updateBirdFall(swimmer,1/120);const submerged=swimmer.y;
  swimmer.hitAge=.49;g.updateBirdFall(swimmer,1/120);
  assert.ok(swimmer.y<submerged-swimmer.size*.6);assert.equal(g.score,score);
  swimmer.hitAge=.86;g.updateBirdFall(swimmer,1/120);assert.ok(swimmer.reaction.done);
}));

test('Auch 42 gleichzeitige Langstreckenflüge halten die getrennten Obergrenzen ein',()=>withSeed(812,()=>{
  const g=game('bow',1600,1100);
  for(let i=0;i<LIMITS.targets;i++){
    const t=target(g,'normal',430+i*12,125);
    g.hit(t,i+1,'bow',{angle:-1.46,power:1});
  }
  assert.equal(g.hits,LIMITS.targets);assert.equal(g.particles.length,LIMITS.particles);
  advance(g,1.22);
  assert.equal(g.targets.length,0);assert.equal(g.falls.length,LIMITS.falls);
  assert.ok(g.spawn(false,'normal'));advance(g,5);
  assert.equal(g.particles.length+g.falls.length,0);
  assert.equal(g.hits,LIMITS.targets);
}));


function arsenalGame(id,width=1280,height=800){
  const g=game('bow',width,height);
  g.score=60000;
  for(const w of WEAPONS.slice(REGULAR_COUNT))g.career.secrets.add(w.id);
  assert.ok(g.selectWeapon(WEAPONS.findIndex(w=>w.id===id)),id);
  advance(g,.32);g.spawnIn=1000;
  return g;
}

test('Alle 184 Kombinationen durchlaufen Auslösung, Kontakt, Wertung und Ende',()=>withSeed(658,()=>{
  const {TARGET_TYPES}=sandbox.module.exports;
  let checks=0;
  for(const w of WEAPONS.slice(22))for(const kind of Object.keys(TARGET_TYPES)){
    const g=arsenalGame(w.id),b=target(g,kind);
    b.wave=0;b.maneuver=Infinity;
    const old=b.hp;
    tap(g);
    if(w.windup){assert.equal(g.shots,0);advance(g,w.windup+.01);}
    if(w.id==='ted_destroyer'){assert.equal(g.shots,0);advance(g,1.22);}
    assert.equal(g.shots,1,w.id);
    assert.equal(g.ammo[g.weaponIndex],w.ammo-1);
    advance(g,2.65);
    assert.equal(b.hp,Math.max(0,old-(w.damage||1)),w.id+' '+kind);
    assert.equal(g.stats.accurate,1,w.id);
    assert.equal(g.hits,Number(!b.hp));assert.ok(!b.control);
    assert.equal(g.pendingShots.size,0);assert.equal(g.effects.length,0);
    if(b.hit){
      assert.equal(b.hitWeapon,w.id);
      assert.equal(b.fallStyle,w.id);
      assert.equal(g.hit(b,2,w.id),false);
    }else assert.ok(g.targets.includes(b)&&g.validTarget(b));
    assert.ok(g.reload());advance(g,w.reload+.1);
    assert.equal(g.ammo[g.weaponIndex],w.ammo);
    advance(g,3);assert.equal(g.falls.length+g.projectiles.length+g.particles.length,0);
    checks++;
  }
  assert.equal(checks,184);
}));

test('35 reguläre Stufen, Endlosstart und Spawnkurve sind von zehn Geheimwaffen unabhängig',()=>{
  const g=game();g.unlocked=0;
  assert.equal(MINIGUN_STAGE,21);assert.equal(REGULAR_COUNT,35);
  assert.equal(new Set(WEAPONS.map(w=>w.id)).size,45);
  assert.deepEqual(Array.from(WEAPONS.slice(22,35),w=>w.unlockScore),
    [23500,25500,27500,29500,32000,34500,37000,40000,43000,46000,49000,53000,60000]);
  g.elapsed=18;g.score=21530;g.checkUnlocks();
  const start=g.endlessSince,first=g.nextEventAt,cap=g.liveTargetLimit(),interval=g.spawnInterval();
  assert.equal(start,18);assert.equal(first,32);
  g.spawnIn=1.23;
  for(let i=22;i<REGULAR_COUNT;i++){
    g.elapsed+=.4;g.score=WEAPONS[i].unlockScore;g.checkUnlocks();
    assert.equal(g.weaponIndex,i);assert.equal(g.endlessSince,start);assert.equal(g.nextEventAt,first);
    assert.equal(g.liveTargetLimit(),cap);assert.equal(g.spawnInterval(),interval);assert.equal(g.spawnIn,1.23);
  }
  assert.ok(g.progression.completed);assert.equal(g.weapon.id,'ted_destroyer');
  assert.ok(!g.selectWeapon(35));g.score=999999;g.checkUnlocks();assert.equal(g.unlocked,34);
});

test('Laden, Anziehung und Abbrechen verbrauchen nur beim Auslösen Munition',()=>{
  for(const id of ['plasma_rifle','gravity_cannon','ted_destroyer']){
    const g=arsenalGame(id),b=target(g);
    const n=g.weaponIndex,before=g.ammo[n],x=b.x,y=b.y;
    g.triggerDown();advance(g,.47);assert.ok(g.charge>0);
    if(id==='gravity_cannon')assert.ok(b.control&&!g.validTarget(b));
    g.selectWeapon(0);assert.ok(!b.control);assert.equal(g.effects.length,0);
    assert.equal(g.shots,0);assert.equal(g.ammo[n],before);close(b.x,x);close(b.y,y);
    g.selectWeapon(n);advance(g,.3);g.triggerDown();advance(g,.19);g.pause();advance(g,1);
    assert.equal(g.shots,0);assert.ok(!b.control);g.resume();
    g.triggerDown();advance(g,1.65);g.triggerUp();advance(g,1);
    assert.equal(g.shots,1);assert.ok(b.hit,id);assert.equal(g.stats.accurate,1);
  }
});

test('Felder vergeben höchstens eine Wertung pro Ziel und lösen Fehlschüsse erst am Ende auf',()=>withSeed(984,()=>{
  for(const id of ['ufo_controller','tornado_cannon','black_hole']){
    const g=arsenalGame(id),w=g.weapon;
    const group=Array.from({length:14},(_,i)=>target(g,i===0?'boss':i===1?'armored':'normal',g.aim.x+i*3,g.aim.y));
    tap(g);advance(g,.81);assert.equal(g.pendingShots.size,1);
    assert.equal(group.filter(b=>b.control).length,w.maxHits);
    g.pause();const snapshot=JSON.stringify(g.effects);advance(g,.8);assert.equal(JSON.stringify(g.effects),snapshot);
    g.resume();g.selectWeapon(0);advance(g,2.4);
    assert.equal(g.hits,w.maxHits-2,id);assert.equal(g.stats.multi,1);assert.equal(g.stats.accurate,1);
    assert.equal(g.pendingShots.size,0);assert.ok(group.every(b=>!b.control));
    assert.equal(group[0].hp,8-(w.damage||1));assert.equal(group[1].hp,3-(w.damage||1));
    const f=arsenalGame(id);tap(f);advance(f,.47);assert.equal(f.ted.misses,0);
    advance(f,2.5);assert.equal(f.ted.misses,1);
    const r=arsenalGame(id),t=target(r);tap(r);advance(r,.75);r.finish();
    assert.ok(!t.control);assert.equal(r.effects.length+r.pendingShots.size,0);
    r.start();assert.equal(r.weapon.id,'bow');assert.equal(r.hits,0);
  }
}));

test('Feste Schadenstakte bei 30, 60 und 120 Hz und mehrere laufende Projektile',()=>{
  for(const id of ['flamethrower','laser_cannon']){
    const runs=[30,60,120].map(hz=>withSeed(78,()=>{
      const g=arsenalGame(id),b=target(g,'boss');b.hp=b.maxHp=80;
      g.triggerDown();for(let i=0;i<hz;i++)g.update(1/hz);g.triggerUp();
      assert.equal(g.stats.accurate,g.shots);assert.equal(80-b.hp,g.shots);return g.shots;
    }));
    assert.equal(new Set(runs).size,1);
  }
  const g=arsenalGame('ray_blaster',1620,810);g.aimAt(211,279);const t=target(g);
  g.unlocked=22;g.score=25495;tap(g);advance(g,.2);tap(g);
  assert.equal(g.projectiles.length,2);
  g.score=25500;g.checkUnlocks();assert.equal(g.weapon.id,'thunder_cannon');
  advance(g,2);assert.equal(t.hitWeapon,'ray_blaster');assert.equal(g.hits,1);
  assert.equal(g.projectiles.length+g.pendingShots.size,0);
});

test('Geheimwaffen zählen echte Kontakte, eindeutige Ziele, dauerhafte Erfolge und die Rundenschwelle',()=>{
  const g=new GameEngine();g.start();
  g.score=SECRET_SCORE-1;g.checkUnlocks();g.spawnIn=1000;
  const frost=WEAPONS.find(w=>w.id==='frost');
  for(let i=0;i<15;i++){
    const t=target(g);g.freezeBird(t,frost);g.freezeBird(t,frost);g.targets.length=0;
  }
  assert.equal(g.career.progress.frost,15);
  assert.ok(g.career.secrets.has('bubble_cannon'));assert.ok(!g.selectWeapon(41));
  g.score++;g.checkUnlocks();assert.ok(g.selectWeapon(41));
  let n=0;
  for(const [kind,count] of [['runner',10],['gold',10],['armored',10],['mini',25]]){
    for(let i=0;i<count;i++){
      const t=target(g,kind);t.hp=1;
      const id=WEAPONS[n%22].id;
      g.hit(t,++n,id);assert.ok(!g.hit(t,n,id));
      if(n<=15){g.resolveBirdLanding(t,'water',610);g.resolveBirdLanding(t,'water',610);}
      g.targets.length=0;
    }
  }
  assert.equal(g.career.totals.kills,55);assert.equal(g.career.progress.water,15);
  assert.equal(g.career.weapons.size,22);assert.equal(g.career.secrets.size,10);
  g.start();assert.equal(g.weaponIndex,0);assert.ok(!g.selectWeapon(44));
  g.score=SECRET_SCORE;g.checkUnlocks();assert.ok(g.selectWeapon(44));
  g.start('classic');const prev=JSON.stringify(g.career);
  g.hit(g.targets[0],1,'shotgun');assert.equal(JSON.stringify(g.career),prev);assert.ok(!g.selectWeapon(44));
});


test('Raketen treffen bei überlappenden Explosionen jedes Ziel nur einmal pro Schuss',()=>withSeed(818,()=>{
  const g=arsenalGame('rocket_launcher',1700,800),w=g.weapon;
  const pack=Array.from({length:18},(_,i)=>target(g,'normal',450+(i%6)*5,315+Math.floor(i/6)*5));
  for(let i=1;i<=2;i++){
    const volley={hitIds:new Set(),maxHits:w.maxHits,hits:0};
    g.explodeProjectile({x:460,y:320,weapon:w.id,shotIndex:i,power:1},w,volley);
    assert.equal(volley.hitIds.size,8);
    assert.equal(g.hits,i*8);
  }
  assert.equal(pack.filter(t=>!t.hit).length,2);
  assert.equal(g.traces.filter(t=>t.kind==='blast').length,2);
  assert.ok(g.particles.length<=LIMITS.particles);
  advance(g,5);
  assert.equal(g.traces.length+g.particles.length+g.falls.length,0);
}));

test('Am Rand gehaltene Ziele bleiben auch nach einer Drehung zugeordnet',()=>{
  const g=arsenalGame('gravity_cannon',844,390),t=target(g,'armored');
  g.triggerDown();advance(g,.33);
  assert.ok(t.control);
  g.aimAt(0,100);advance(g,.2);
  t.vx=-10;t.x=-3*t.size;
  advance(g,.01);assert.ok(g.targets.includes(t));
  g.resize(390,844);advance(g,.28);g.triggerUp();
  assert.equal(g.hits,0);assert.equal(t.hp,1);assert.ok(!t.control&&g.targets.includes(t));
  advance(g,.45);assert.ok(g.validTarget(t));assert.equal(g.pendingShots.size+g.effects.length,0);
});

test('Vorbereitungsphasen stoppen bei Wechsel, die Donnerkanone behält ihren Schusstakt',()=>{
  for(const id of ['thunder_cannon','tornado_cannon']){
    const g=arsenalGame(id),w=g.weapon;
    tap(g);advance(g,w.windup*.5);assert.equal(g.shots,0);assert.ok(g.charge>0);
    g.selectWeapon(0);advance(g,.5);assert.equal(g.shots,0);assert.equal(g.effects.length,0);
  }
  const g=arsenalGame('thunder_cannon');
  g.triggerDown();
  const times=[];
  for(let i=0;i<350;i++){
    g.update(1/120);
    if(g.shots>times.length)times.push(g.time);
  }
  assert.equal(times.length,4);
  for(let i=1;i<times.length;i++)close(times[i]-times[i-1],.85,.009);
});

test('Postbonus zahlt einmal pro Runde und zählt nicht als Huhn', () => {
  const g = new GameEngine();
  g.start('classic',true);
  g.targets=[];
  const mail=g.classicCover().find(o=>o.kind==='mail');
  for(let i=0;i<2;i++){
    g.aimAt(mail.x+mail.w/2,mail.y+mail.h/2);
    tap(g);
    advance(g,.8);
  }
  assert.equal(g.score,50);
  assert.equal(g.hits,0);
  assert.equal(g.stats.bonus,50);
});
