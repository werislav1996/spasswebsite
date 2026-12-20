// Additional integration checks called by metal-ted-browser.cjs, using isolated Chrome profiles.
const assert = require('node:assert/strict');

async function atLadder(page) {
  await page.evaluate(async () => {
    const a = __METAL_APP__;
    a.prefs.autoFire = false;
    await a.start(0);
    const g = a.game;
    for (let n = 0; n < 220 && g.player.x < g.world.ladders[0].x - 14; n++) g.update(1 / 120, { move: 1 });
    // Keep browser scheduling from determining which rung receives the next input.
    g.pause(true);
  });
}
async function applyInput(page) {
  return page.evaluate(() => {
    const { game: g, input } = __METAL_APP__;
    g.pause(false);
    g.update(1 / 30, input);
    g.pause(true);
    return [g.player.anim, g.player.facing, g.shots, input.move, input.jump, input.fire];
  });
}
async function released(page) {
  const input = await page.evaluate(() => __METAL_APP__.input);
  assert.deepEqual([input.move, input.fire, input.jump, input.grenade, input.interact], [0, false, false, false, false]);
}
async function touchClimb(page, snap, width) {
  await atLadder(page);
  const session = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const points = [];
  for (const id of ['movePad', 'aimPad', 'jumpButton']) {
    const b = await page.locator('#' + id).boundingBox();
    points.push({ id: points.length + 1, x: b.x + b.width * (id === 'jumpButton' ? 0.5 : 0.86), y: b.y + b.height / 2 });
  }
  await send('touchStart', points);
  assert.deepEqual(await applyInput(page), ['climb', 1, 1, 1, true, true]);
  const aim = await page.locator('#aimPad').boundingBox();
  points[1].x = aim.x + aim.width * 0.12;
  await send('touchMove', points);
  await page.waitForFunction(() => __METAL_APP__.input.aimX < -0.9);
  assert.deepEqual(await applyInput(page), ['climb', -1, 1, 1, true, true]);
  await snap(page, 'ladder-touch-' + width);
  await send('touchCancel', []);
  await released(page);
  assert.equal((await applyInput(page))[0], 'fall');
  await send('touchStart', points);
  assert.equal((await applyInput(page))[0], 'climb');
  await send('touchEnd', []);
  await released(page);
  await send('touchStart', points);
  await page.evaluate(() => __METAL_APP__.pause());
  await send('touchEnd', []);
  await page.tap('#resumeButton');
  await released(page);
  assert.equal(await page.evaluate(() => __METAL_APP__.game.paused), false);
  await session.detach();
}

async function frameComparison(page) {
  // The canvas is rendered at each synthetic frame. All input edges coincide
  // on the 30, 60 and 120 Hz grids. This is not a hardware throughput test.
  const reports = await page.evaluate(() => [30, 60, 120].map((hz) => {
    const r = __METAL_APP__.renderer, report = [];
    for (const scene of ['climb', 'shotgun', 'shield']) {
      const events = [];
      const g = new MetalGame({ onEvent(e) {
        r.event(e);
        if (['shoot', 'hit', 'rung', 'weaponEmpty'].includes(e.type))
          events.push([e.type, e.time, e.weapon, e.x, e.y, e.material]);
      }}).start({ missionId: 'burgerhof', seed: 732 });
      const p = g.player;
      if (scene === 'climb') {
        for (let n = 0; n < 220 && p.x < g.world.ladders[0].x - 14; n++) g.update(1 / 120, { move: 1 });
      } else if (scene === 'shotgun') Object.assign(p, { weapon: 'shotgun', ammo: 2 });
      else g._spawnEnemy('shield', 228, { preplaced: true });
      let burst = false;
      for (let frame = 0; frame < hz * 1.5; frame++) {
        const t = frame / hz;
        g.update(1 / hz, {
          fire: scene !== 'shield' || t < 0.1, jump: scene === 'climb',
          aimX: scene === 'climb' && t >= 0.5 && t < 0.8 ? -1 : 1, aimY: 0,
        });
        r.render(g, 1 / hz, { mode: 'play' });
        burst ||= r.bursts.some((b) => b.kind === 'ricochet');
      }
      if (g.lastCallbackError) throw Error(g.lastCallbackError);
      report.push({ scene, events, shots: g.shots, hits: g.hits, y: p.y, support: p.supportId, burst });
    }
    return report;
  }));
  assert.deepEqual(reports[0], reports[1]);
  assert.deepEqual(reports[1], reports[2]);
  const [climb, gun, shield] = reports[0];
  assert.equal(climb.support, 'deck-7');
  assert.ok(climb.events.some(([type]) => type === 'rung'));
  assert.deepEqual(gun.events.filter(([type]) => type === 'shoot').slice(0, 3).map((e) => e[2]),
    ['shotgun', 'shotgun', 'pistol']);
  assert.ok(shield.burst && shield.hits === 1 && shield.shots === 1);
  console.log('30/60/120 Hz · climb, last round and shield agree');
}

// Opt-in because the seven complete replays draw over 75,000 canvas frames.
async function campaignFrames(page) {
  const missions = await page.evaluate(() => METAL_MISSIONS.map((m) => m.id));
  for (const id of missions) {
    const counts = await page.evaluate((missionId) => {
      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'position:fixed;left:-600px;width:480px;height:270px';
      document.body.append(canvas);
      const renderer = new MetalRenderer(canvas, __METAL_APP__.renderer.images);
      const start = (onEvent) => new MetalGame({ onEvent }).start({ missionId, seed: 732 });
      const inputs = [], reference = start();
      play(reference, 160, () => {}, null, { record: (input) => inputs.push(input) });
      const outcome = (g) => JSON.stringify([g.result, g.shots, g.hits, g.saved, g.player.hp]);
      const counts = [];
      for (const hz of [30, 60, 120]) {
        const g = start((e) => renderer.event(e)), period = 120 / hz;
        let frames = 0;
        // Input changes every three physics ticks. Split a frame at that
        // boundary so an edge never moves to an earlier or later render.
        for (let t = 0; t < inputs.length * 3;) {
          const step = Math.min(period - t % period, 3 - t % 3);
          g.update(step / 120, inputs[Math.floor(t / 3)]);
          t += step;
          if (t % period === 0 || t === inputs.length * 3) {
            renderer.render(g, 1 / hz, { mode: 'play' });
            frames++;
          }
        }
        if (g.lastCallbackError || g.state !== 'victory' || outcome(g) !== outcome(reference))
          throw Error(missionId + ' at ' + hz + ' Hz: ' + (g.lastCallbackError || outcome(g)));
        counts.push(frames);
      }
      canvas.remove();
      return counts;
    }, id);
    console.log(id, '30/60/120 Hz · identical outcome, canvas frames', counts);
  }
}

async function finishVia(page, mission, route) {
  const outcome = await page.evaluate(async ({ mission, route }) => {
    const app = __METAL_APP__;
    await app.start(mission);
    const g = app.game;
    const replay = play(g, 180, () => {}, route);
    if (g.lastCallbackError) throw Error(g.lastCallbackError);
    return replay.state;
  }, { mission, route });
  assert.equal(outcome, 'victory');
  await page.waitForFunction(() => __METAL_APP__.screen === 'result');
  return page.innerText('#resultStory');
}

async function ultraProfile(page) {
  const caps = await page.evaluate(() => {
    const a = __METAL_APP__, r = a.renderer;
    const sample = () => {
      r.event({ type: 'start' });
      for (let i = 0; i < 32; i++) r.event({ type: 'explosion', x: 80 + i, y: 250, size: 130 });
      return [r.dpr, r.particles.length, r.bursts.length];
    };
    const before = sample();
    a.options();
    document.getElementById('ultraSetting').click();
    const after = sample();
    return [before, after, a.prefs.quality, a.prefs.reducedMotion, a.prefs.autoFire];
  });
  assert.deepEqual(caps[0], [1, 260, 28]);
  assert.deepEqual(caps[1], caps[0]);
  assert.equal(caps[2], 'ultra');
  await page.reload();
  await page.evaluate(() => __METAL_APP__.ready);
  const loaded = await page.evaluate(() => {
    const a = __METAL_APP__;
    a.options();
    const flag = document.getElementById('ultraSetting'), saved = flag.checked;
    flag.click();
    a.closeOptions();
    return [saved, a.prefs.quality, a.prefs.reducedMotion, a.prefs.autoFire];
  });
  assert.deepEqual(loaded, [true, 'standard', caps[3], caps[4]]);
}

module.exports = async function checks(open, snap) {
  for (const touch of [false, true]) {
    const page = await open(844, 390, touch);
    await ultraProfile(page);
    await page.close();
  }
  const desktop = await open(1360, 840, false, false);
  await frameComparison(desktop);
  if (process.env.METAL_FULL_FRAMES) await campaignFrames(desktop);
  await atLadder(desktop);
  await desktop.keyboard.down('Space');
  await desktop.keyboard.down('d');
  await desktop.mouse.move(80, 420);
  await desktop.mouse.down();
  assert.deepEqual(await applyInput(desktop), ['climb', -1, 1, 1, true, true]);
  await desktop.mouse.move(1220, 400);
  assert.deepEqual(await applyInput(desktop), ['climb', 1, 1, 1, true, true]);
  await desktop.mouse.move(-10, 480);
  await desktop.mouse.up();
  await desktop.keyboard.up('Space');
  await desktop.keyboard.up('d');
  await released(desktop);
  assert.equal((await applyInput(desktop))[0], 'fall');
  await desktop.keyboard.down('j');
  await desktop.evaluate(() => window.dispatchEvent(new Event('blur')));
  await desktop.keyboard.up('j');
  assert.equal(await desktop.evaluate(() => __METAL_APP__.screen), 'pause');
  const pausedAt = await desktop.evaluate(() => __METAL_APP__.game.time);
  await desktop.waitForTimeout(100);
  assert.equal(await desktop.evaluate(() => __METAL_APP__.game.time), pausedAt);
  await desktop.keyboard.press('Escape');
  await released(desktop);
  assert.match(await finishVia(desktop, 0, 'path-390'), /Tipp.*Gitter/);
  await snap(desktop, 'first-win');
  assert.doesNotMatch(await finishVia(desktop, 0, 'underground'), /Tipp/);
  await desktop.close();

  for (const [w, h] of [[390, 844], [844, 390]]) {
    const page = await open(w, h, true, false);
    await page.tap('#missionSelectButton');
    await page.tap('[data-mission=express]');
    assert.match(await page.innerText('#briefChallenge'), /☆ Auf dem Zugdach/);
    await snap(page, 'roof-brief-' + w);
    await touchClimb(page, snap, w);
    if (w === 390) {
      assert.match(await finishVia(page, 0, 'underground'), /Tipp.*Feuerleiter/);
      await snap(page, 'first-tunnel');
    }
    assert.match(await finishVia(page, 3, 'path-348'), /✓ Auf dem Zugdach.*350/);
    await snap(page, 'roof-result-' + w);
    await page.reload();
    await page.evaluate(() => __METAL_APP__.ready);
    await page.tap('#missionSelectButton');
    await page.tap('[data-mission=express]');
    assert.match(await page.innerText('#briefChallenge'), /☆ Auf den Gegenzug.*✓ Auf dem Zugdach/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('metal-ted-v1')));
    assert.ok(saved.records.express.rooftop && !saved.records.express.challenge);
    await page.close();
  }
  console.log('Keyboard/mouse, touch cancellation and re-grip, first victory and separate rooftop save OK');
};
