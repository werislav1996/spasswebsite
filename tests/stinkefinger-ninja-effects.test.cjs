const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../stinkefinger-ninja.html'), 'utf8');
const sandbox = {};
const SN = vm.runInNewContext(html.slice(html.indexOf('/* Stinkefinger Ninja — DOM-free'),
  html.indexOf('/* Stinkefinger Ninja — full-screen')) + '\nSN', sandbox);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' ≠ ' + b);
const step = 1/60;

function split(kind, options = {}, game = new SN.Game({ seed: 13 })) {
  const cut = { x: 330, y: 180, vx: -76, vy: 134, rotation: -.42, spin: .71, angle: .35,
    offset: 0, speed: 1800, age: 0, physicsAge: 0, ...options };
  const item = game.spawnObject(kind, { x: 344, y: 171, r: 30, entered: true });
  game._slice(item, { strokeId: 'test', cut });
  return { game, cut, s: game.state, halves: game.state.halves };
}

test('Komplementäre Stücke beginnen an der gedrehten Originalkontur und bewahren den Gesamtimpuls', () => {
  // First sample ends exactly at the forgiving shell. The cut is central
  // even though the first circle contact is a full 32 px from the centre.
  const probe = new SN.Game({seed: 42}), start = probe.start('classic');
  start.status = 'playing'; start.objects.length = 0;
  probe.gravity = () => 0;
  probe.spawnObject('melon',{x:300,y:200,r:30,vx:0,vy:0,angle:-.27,spin:1.8,entered:true});
  probe.update(step,{segments:[{x1:180,y1:200,x2:268,y2:200,strokeId:1}]});
  assert.equal(start.score,20);
  for (const h of start.halves) {
    close(h.rawOffset,0); close(h.mass,.5); close(h.life,h.maxLife);
    close(h.angle,-.27+1.8*step); close(h.angle+h.cutAngle,0);
  }
  for (const offset of [0, 23, -23, 31]) {
    const { game, cut, halves, s } = split('melon', {offset});
    game._effects(step, step);
    assert.equal(halves.length, 2);
    const [a,b] = halves;
    close(a.mass+b.mass, 1);
    close(a.vx*a.mass+b.vx*b.mass, cut.vx);
    close(a.vy*a.mass+b.vy*b.mass, cut.vy);
    for (const h of halves) {
      const t = h.angle+h.cutAngle;
      close(t, cut.angle);
      close(h.angle, cut.rotation);
      close(h.x-Math.cos(t)*h.cx+Math.sin(t)*h.cy, cut.x);
      close(h.y-Math.sin(t)*h.cx-Math.cos(t)*h.cy, cut.y);
      close(h.life, h.maxLife);
      close(h.rawOffset, offset);
      close(h.cutOffset, Math.min(24, offset));
    }
    for (const p of s.particles)
      close((p.y-cut.y)*Math.cos(cut.angle)-(p.x-cut.x)*Math.sin(cut.angle), a.cutOffset);
    const [small,big] = [...halves].sort((u,v) => u.mass-v.mass);
    if (offset === 0) close(small.mass, .5);
    else {
      assert.ok(small.mass > .04 && small.mass < .08);
      assert.ok(Math.abs(small.spin) > Math.abs(big.spin));
      assert.ok(Math.hypot(small.vx-cut.vx, small.vy-cut.vy) > 10*Math.hypot(big.vx-cut.vx, big.vy-cut.vy));
    }
  }
});

test('Nur die Restzeit nach dem Kontakt bewegt die Stücke, auch bei Eis und verspäteter Zustellung', () => {
  for (const age of [.008,.06]) {
    const physicsAge = age*SN.CONFIG.slowScale;
    const { game, halves } = split('apple', { age, physicsAge });
    const h = halves[0], before = {...h};
    game._effects(step, step*SN.CONFIG.slowScale);
    close(h.x, before.x+before.vx*physicsAge);
    close(h.y, before.y+before.vy*physicsAge+game.gravity()*physicsAge**2/2);
    close(h.angle, before.angle+before.spin*physicsAge);
    close(h.life, before.maxLife-age);
    game._effects(step, step);
    close(h.x, before.x+before.vx*(physicsAge+step));
  }
});

test('160 px in 60 statt 180 ms öffnen die Melone nach 100 ms weiter, bei gleicher Wertung', () => {
  function swipe(duration, kind = 'melon') {
    const game = new SN.Game({seed: 15}), s = game.start('zen');
    s.status = 'playing'; s.objects.length = 0;
    game.gravity = () => 0; // Compare the very same stationary silhouette.
    game.spawnObject(kind, {x:300,y:200,vx:0,vy:0,angle:.5,spin:0,r:30,entered:true});
    for (let t=0; t<duration; t+=step) {
      const dt = Math.min(step,duration-t);
      game.update(dt,{segments:[{strokeId:1,x1:220+160*t/duration,x2:220+160*(t+dt)/duration,y1:200,y2:200}]});
      if (s.halves.length) break;
    }
    assert.equal(s.halves.length,2);
    const [a,b] = s.halves, remainder = .1-(a.maxLife-a.life);
    game._effects(remainder,remainder);
    return { gap: b.y-a.y-(b.cy-a.cy), score: s.score, spin: Math.abs(b.spin) };
  }
  const fast = swipe(.060), slow = swipe(.180);
  assert.equal(fast.score, 20); assert.equal(fast.score, slow.score);
  assert.ok(fast.gap > slow.gap + 10);
  assert.ok(swipe(.060, 'burger').spin < swipe(.060, 'paper').spin);
});

test('Extreme Streifer, Bomben, Effektgrenzen und vom Spiel unabhängiger Kosmetikzufall', () => {
  const game = new SN.Game({seed: 13}), control = new SN.Game({seed: 13});
  const s = game.state;
  for (const kind of Object.keys(SN.ITEMS)) for (let i=0; i<16; i++) {
    const angle = i*Math.PI/8, offset = i%2 ? -32 : 32;
    const { cut } = split(kind, { angle, offset, speed: 1e12 }, game);
    control.spawnObject(kind, { x: 344, y: 171, r: 30, entered: true });
    const parts = s.halves.filter(h => h.id === s.objects.at(-1).id);
    assert.equal(parts.length, kind === 'bomb' ? 0 : 2);
    for (const h of parts) {
      assert.ok(h.mass > 0 && h.mass < 1 && Number.isFinite(h.cx+h.cy));
      assert.ok(Math.abs(h.spin) <= 10 && Math.hypot(h.vx-cut.vx,h.vy-cut.vy) < 600);
    }
  }
  assert.equal(s.halves.length,38); assert.equal(s.splats.length,22); assert.equal(s.particles.length,220);
  assert.deepEqual(game._cornerLaunch('apple','martin'), control._cornerLaunch('apple','martin'));
  for (let i=0; i<16; i++) assert.equal(game._nextGift(), control._nextGift());
});

test('Alle vier Hände halten am Abwurfpunkt. Gegenverkehr verzögert Wurf und Ton gemeinsam', () => {
  const renderer = new SN.Renderer({getContext: () => ({})});
  for (const [width,height] of [[360,800],[844,390],[1366,768]]) {
    const layout = SN.castLayout(width,height);
    for (const [id,kind] of [['martin','burger'],['diana','apple'],['lara','ice'],['ted','sock']]) {
      const game = new SN.Game({ width, height, seed: 12 }), s = game.start('classic');
      const actor = s.actors[id], frame = layout[id];
      s.objects.length = 0;
      const launch = game._findCornerLaunch;
      game._findCornerLaunch = () => null;
      assert.ok(game._queueThrow(id,kind));
      for (let i=0; i<40; i++) game._updateActors(step);
      assert.equal(actor.phase, 'windup');
      assert.equal(s.objects.length, 0);
      assert.ok(!game.drainEvents().some(e => e.type === 'throw'));
      assert.deepEqual(renderer.actorHand(frame,actor), frame.hand);
      game._findCornerLaunch = launch;
      for (let i=0; i<60 && actor.phase==='windup'; i++) game._updateActors(step);
      assert.equal(actor.phase,'follow');
      assert.deepEqual(renderer.actorHand(frame,actor), frame.hand);
      assert.equal(game.drainEvents().filter(e => e.type === 'throw').length, 1);
      close(s.objects[0].x, frame.hand.x); close(s.objects[0].y, frame.hand.y);
      close(s.objects[0].angle, actor.angle); close(s.objects[0].r, actor.radius);
    }
  }
  assert.ok(renderer.trailAlpha({maxLife:.19,life:.1}) > 0);
  renderer.reducedMotion = true;
  assert.equal(renderer.trailAlpha({maxLife:.19,life:.1}), 0);
});

// Exercise the scheduling and completion callbacks without audio hardware.
test('Dichte Kontakte klingen einmal je Objekt. Warnung, Stimmenlimit und Stummschaltung', async () => {
  const starts = [];
  function param() {
    return { values: [], setValueAtTime(value,at) { this.values.push([value,at]); },
      setTargetAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){}, cancelScheduledValues(){} };
  }
  function node() {
    return { connect(){}, disconnect(){}, gain:param(), frequency:param(),
      start(at){ starts.push(at); }, stop(at){ if(at===undefined) this.onended?.(); } };
  }
  sandbox.AudioContext = class {
    currentTime=1; state='running'; sampleRate=8000;
    createGain=node; createOscillator=node; createBufferSource=node; createBiquadFilter=node;
    createBuffer(channels,n){return {getChannelData:() => new Float32Array(n)};}
  };
  const audio = new SN.Audio();
  audio.play('swipe'); assert.equal(starts.length, 0);
  assert.ok(await audio.unlock());
  const contact = (id,kind) => audio.play({type:'slice',id,kind,at:id/400});
  contact(1,'apple'); const first = starts.length; contact(1,'apple'); assert.equal(starts.length,first);
  contact(2,'paper'); close(starts[first],1.009);
  const second = starts.length; contact(3,'burger'); close(starts[second],1.018);
  audio.play('warning');
  assert.ok(audio.cuts.gain.values.some(([v,t]) => v < .5 && t === 1));
  for (let i=4; i<1000; i++) {
    audio.context.currentTime += .002; contact(i,'apple');
    assert.ok(audio.voices.size <= 64 && audio.contacts.size <= 32);
  }
  for (const source of audio.voices) source.onended();
  assert.equal(audio.voices.size,0);
  contact(1001,'melon'); assert.ok(audio.voices.size > 0);
  audio.setMuted(true); assert.equal(audio.voices.size,0);
  contact(1002,'melon'); assert.equal(audio.voices.size,0);
});
