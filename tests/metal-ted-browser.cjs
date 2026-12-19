/* Run with Playwright on NODE_PATH. Uses regular Chrome or PLAYWRIGHT_CHANNEL. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  { pathToFileURL } = require('node:url');
const out = process.env.METAL_SHOTS || fs.mkdtempSync(path.join(os.tmpdir(), 'metal-ted-'));
const url = pathToFileURL(path.resolve(__dirname, '../metal-ted.html')).href;
// Group the actual canvas captures in play order for a side-by-side art review.
async function compare(browser, images, name) {
  const page = await browser.newPage({ viewport: { width: 1620, height: 1000 } });
  await page.evaluate(async (frames) => {
    document.body.style.cssText =
      'margin:0; padding:10px; background:#0d1a22; color:#ffe6b0; display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:10px; font:600 13px system-ui';
    await Promise.all(
      frames.map(async ({ label, data }) => {
        const cell = document.createElement('div'),
          img = document.createElement('img');
        img.src = 'data:image/jpeg;base64,' + data;
        img.style.cssText = 'display:block;width:100%;margin-bottom:5px';
        cell.append(img, label);
        document.body.append(cell);
        await img.decode();
      })
    );
  }, images);
  await page.screenshot({ path: path.join(out, name + '.jpg'), fullPage: true, type: 'jpeg', quality: 88 });
  await page.close();
}
async function run() {
  fs.mkdirSync(out, { recursive: true });
  const sections = [],
    bosses = [];
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true });
  const errors = [];
  async function open(width, height, touch = false, legacy = true) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: width === 844 ? 'no-preference' : 'reduce',
    });
    page.on('pageerror', (e) => errors.push(e.stack));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    if (legacy) await page.addInitScript(() =>
      !localStorage.getItem('metal-ted-v1') && localStorage.setItem(
        'metal-ted-v1',
        JSON.stringify({ selected: 1, records: { burgerhof: { score: 8321, time: 143, rank: 'B' } } })
      )
    );
    await page.goto(url);
    assert.equal(await page.evaluate(() => __METAL_APP__.ready), true);
    await page.addScriptTag({ path: path.join(__dirname, 'metal-ted-run.cjs') });
    return page;
  }
  async function snap(page, name) {
    await page.screenshot({ path: path.join(out, name + '.png') });
  }
  try {
    console.log('Browser', browser.version());
    await require('./metal-ted-browser-checks.cjs')(open, snap);
    const page = await open(1360, 840);
    await page.click('#missionSelectButton');
    assert.equal(await page.locator('[data-mission]').count(), 7);
    assert.equal(await page.evaluate(() => __METAL_APP__.records.burgerhof.score), 8321);
    await snap(page, 'campaign');
    await page.click('[data-mission=burgerhof]');
    await page.click('#selectStart');
    await page.waitForFunction(() => __METAL_APP__.screen === 'play');
    await page.keyboard.down('d');
    await page.waitForFunction(() => __METAL_APP__.game.player.x > 139);
    await page.keyboard.up('d');
    await page.mouse.move(1000, 460);
    await page.mouse.down();
    await page.waitForFunction(() => __METAL_APP__.game.shots > 0);
    await page.mouse.up();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => __METAL_APP__.screen), 'pause');
    await page.click('#restartButton');
    await page.waitForFunction(() => __METAL_APP__.screen === 'play' && __METAL_APP__.game.player.x < 110);
    await page.click('#pauseButton');
    await page.click('#resumeButton');
    const ids = await page.evaluate(() => METAL_MISSIONS.map((m) => m.id));
    for (const [i, id] of ids.entries()) {
      // A real app start, followed by fixed-step inputs inside Chrome. Capture the actual
      // renderer while traversing each section. The replay never writes game state.
      const report = await page.evaluate(async (i) => {
        const a = __METAL_APP__;
        await a.start(i);
        const g = a.game,
          shots = {},
          captured = new Set();
        const summary = play(g, 160, (g) => {
          a.renderer._effects(0.1);
          if (g.escape && g.player.x < g.mission.length - 385) return;
          const key = g.boss ? g.boss.family + '-' + g.boss.phase : g.escape ? 'escape' : g.zone.id;
          if (
            captured.has(key) ||
            (g.boss && g.boss.family !== 'squad' && g.boss.state !== 'aim') ||
            (g.boss?.family === 'squad' && g.boss.timer < 1.4)
          )
            return;
          captured.add(key);
          a.renderer.render(g, 0.025, { mode: 'play', reducedMotion: true });
          const canvas = document.getElementById('gameCanvas');
          const label = g.boss ? g.boss.name + ' · ' + g.boss.phase : g.escape ? 'NOTAUSGANG' : g.zone.label;
          shots[key] = { label, boss: !!g.boss, data: canvas.toDataURL('image/jpeg', 0.82).split(',')[1] };
        });
        return { ...summary, shots, callbackError: g.lastCallbackError, stats: g.result };
      }, i);
      const shots = report.shots;
      delete report.shots;
      console.log(id, report.state, report.time, report.phases.join(' '), report.vehicles.join(' '));
      assert.equal(report.callbackError, undefined);
      assert.equal(report.state, 'victory');
      assert.equal(report.stats.minis, 1);
      assert.equal(report.phases.length, 5);
      for (const [key, frame] of Object.entries(shots)) {
        fs.writeFileSync(path.join(out, id + '-' + key + '.jpg'), Buffer.from(frame.data, 'base64'));
        frame.label = String(i + 1).padStart(2, '0') + '   ' + frame.label;
        (frame.boss ? bosses : sections).push(frame);
      }
      await page.waitForFunction(() => __METAL_APP__.screen === 'result', null, { timeout: 8000 });
      if (i === ids.length - 1) {
        await snap(page, 'credits');
        assert.match(await page.innerText('#resultStory'), /nicht meine Sorte/);
      }
      await page.click('#resultMenu');
    }
    assert.equal(sections.length, 35);
    assert.equal(bosses.length, 35);
    await compare(browser, sections, 'vergleich-karten');
    await compare(browser, bosses, 'vergleich-bosse');
    assert.equal(await page.isEnabled('#bossRush'), true);
    await page.click('#bossRush');
    await page.waitForFunction(() => __METAL_APP__.game.rush && __METAL_APP__.game.state === 'boss');
    const beforeRush = await page.evaluate(() => JSON.stringify(__METAL_APP__.records));
    for (const [index, id] of ids.entries()) {
      await page.waitForFunction(
        (id) => __METAL_APP__.game.mission.id === id && __METAL_APP__.game.state === 'boss',
        id,
        { timeout: 8000 }
      );
      const replay = await page.evaluate(() => play(__METAL_APP__.game, 100));
      assert.equal(replay.state, 'victory', 'Rush ' + id);
      assert.equal(replay.vehicles.length, 0);
    }
    await page.waitForFunction(() => __METAL_APP__.screen === 'result', null, { timeout: 8000 });
    assert.match(await page.innerText('#resultTitle'), /ALLE BOSSE/);
    assert.equal(await page.evaluate(() => JSON.stringify(__METAL_APP__.records)), beforeRush);
    console.log('Boss-Rush · all seven fights in sequence');
    await page.click('#resultMenu');
    const debug = await page.evaluate(() => {
      const game = new MetalGame(),
        r = __METAL_APP__.renderer;
      const render = () => r.render(game, 1 / 40, { mode: 'play', reducedMotion: true });
      for (const m of METAL_MISSIONS) {
        game.start(m.id);
        for (const q of game.props) {
          game.cameraX = q.x - 265;
          game._damageProp(q, q.maxHp * 0.8);
          render();
          game._damageProp(q, q.hp);
          render();
        }
        const [type, x] = m.vehicle;
        game.player.x = x;
        game.cameraX = x - 280;
        game._enterVehicle();
        game._special();
        game._shoot();
        render();
        game._exitVehicle(true);
        render();
        game._saveCheckpoint('test');
        game.player.x = 0;
        game.retryCheckpoint();
        if (game.player.x !== x) throw Error('retry ' + m.id);
        for (const a of game.world.routes) {
          if (a.id === game.world.bypass?.id && !game.world.bypass.crew)
            game._damageProp(game.props.find(q => q.crew), 80);
          game.player.x = a.from - (a.access === 'grate' ? 90 : 135);
          game.player.y = 420;
          game.cameraX = game.player.x - 150;
          game.player.vx = game.player.vy = 0;
          game.player.grounded = true;
          game.enemies = [];
          game.encounters = [];
          game.world.traps = [];
          const l = game.world.ladders.find((l) => l.top === a.y && l.x >= a.from && l.x < a.to);
          let reached = false;
          for (let i = 0; i < 550; i++) {
            const p = game.player,
              climb = l && p.x >= l.x - 22 && p.x < l.x + 35 && p.y > a.y + 3;
            game.update(1 / 60, {
              move: climb ? 0 : 1,
              fire: true,
              aimX: 1,
              aimY: 0,
              jump: !!climb || (p.grounded && a.gaps?.some(([left]) => left >= p.x && left < p.x + 40)) ||
                (!l && a.access !== 'grate' && p.x > a.from - 125 && p.x < a.from + 88),
              crouch: a.access === 'grate' && Math.abs(p.x - a.from) < 42,
            });
            if (p.routeId === a.id && Math.abs(p.y - a.y) < 3 && !reached) {
              render();
              reached = true;
            }
            if (p.x > a.to + 1) break;
          }
          if (!reached || game.player.x <= a.to) throw Error('route ' + m.id + ' ' + a.id);
          game.start(m.id);
        }
      }
      for (const role of Object.keys(METAL_ROLES)) {
        game.start();
        game.enemies = [];
        const e = game._spawnEnemy(role, 237);
        e.state = 'walk';
        e.revealed = true;
        for (let i = 0; i < 160; i++) {
          game._updateEnemy(e, 0.025);
          if (i % 16 === 0) render();
        }
      }
      for (const key of Object.keys(METAL_WEAPONS)) {
        game.start();
        game.player.weapon = key;
        game.player.ammo = 12;
        game._shoot();
        game._updateProjectiles(0.04);
        render();
      }
      return [Object.keys(METAL_ROLES).length, Object.keys(METAL_WEAPONS).length, __METAL_APP__.audio.stats.musicSteps];
    });
    assert.equal(debug[0], 24);
    assert.equal(debug[1], 13);
    assert.ok(debug[2] > 0);
    console.log('Roles, weapons, music steps', debug);
    const branches = await page.evaluate(() => {
      let count = 0;
      for (const m of METAL_MISSIONS) {
        const g = new MetalGame();
        for (const route of g.start(m.id).world.routes) {
          g.start({ missionId: m.id, seed: 732 });
          const result = play(g, 150, () => {}, route.id);
          if (result.state !== 'victory' || !g.flags.routes.includes(route.id))
            throw Error(m.id + ' ' + route.label + ' ' + JSON.stringify(result));
          count++;
        }
      }
      return count;
    });
    assert.equal(branches, 27);
    console.log(branches + ' full alternate-route victories');
    await page.close();
    for (const [width, height, crew, cross] of [
      [1360, 840, 0, false], [1360, 840, 2, true], [390, 844, 1, true], [844, 390, 2, false],
    ]) {
      const finale = await open(width, height, width !== 1360);
      const name = 'finale-' + width + '-crew-' + crew;
      const saved = await finale.evaluate(async ({ crew, cross }) => {
        const app = __METAL_APP__;
        if (app.records.finale.cleared) throw Error('Expected fresh finale slot');
        await app.start(6);
        const g = app.game;
        const phases = {};
        play(g, 60, g => {
          const x = g.player.x;
          const key = x >= 2160 && x < 2220 ? 'fork' : x > 305 && x < 350 ? 'cage' : '';
          if (!key || phases[key]) return;
          app.renderer.render(g, 0.025, { mode: 'play', reducedMotion: true });
          phases[key] = document.getElementById('gameCanvas').toDataURL('image/jpeg', .9).split(',')[1];
        }, cross ? 'crew-bridge' : null, { crew, stopAt: 2580 });
        await app.start(6, true);
        return { keys: g.saved, rescued: g.rescued, active: g.world.routes.includes(g.world.bypass),
          elevated: g.player.routeId === 'crew-bridge', phases };
      }, { crew, cross });
      assert.deepEqual(saved.keys, [1560, 2580]);
      assert.equal(saved.rescued, crew);
      assert.equal(saved.active, crew > 0);
      assert.equal(saved.elevated, cross);
      for (const [phase, shot] of Object.entries(saved.phases))
        fs.writeFileSync(path.join(out, name + '-' + phase + '.jpg'), Buffer.from(shot, 'base64'));
      await finale.waitForTimeout(170);
      if (cross) {
        const hint = await finale.locator('#objective').boundingBox(), stage = await finale.locator('#stage').boundingBox();
        assert.ok(hint && hint.y >= stage.y && hint.y + hint.height <= stage.y + stage.height, name + ' objective clipped');
        assert.match(await finale.innerText('#objective'), /Kransteg|Lücken/);
      }
      await snap(finale, name);
      const report = await finale.evaluate(({ crew, cross }) => {
        const app = __METAL_APP__, g = app.game;
        g.retryCheckpoint();
        let crossing;
        const replay = play(g, 160, g => {
          if (crossing || g.player.x < 2780) return;
          app.renderer.render(g, .025, { mode: 'play', reducedMotion: true });
          crossing = document.getElementById('gameCanvas').toDataURL('image/jpeg', .9).split(',')[1];
        }, cross ? 'crew-bridge' : null, { crew });
        return { replay, crossing, passed: !!g.flags.hangarBypassed, count: g.result.rescued,
          spawned: g.encounters.find(q => q.event === 'hangar').spawned, error: g.lastCallbackError };
      }, { crew, cross });
      assert.equal(report.replay.state, 'victory');
      assert.equal(report.passed, cross);
      assert.equal(report.spawned, cross ? 0 : 4);
      assert.equal(report.error, undefined);
      if (!crew) assert.equal(report.count, 0);
      fs.writeFileSync(path.join(out, name + '-crossing.jpg'), Buffer.from(report.crossing, 'base64'));
      await finale.waitForFunction(() => __METAL_APP__.screen === 'result');
      assert.equal(await finale.innerText('#resultRescue'), String(report.count));
      assert.match(await finale.innerText('#resultStory'), /nicht meine Sorte/);
      await finale.reload();
      await finale.evaluate(() => __METAL_APP__.ready);
      const record = await finale.evaluate(() => __METAL_APP__.records.finale);
      assert.ok(record.cleared && record.score > 0 && record.time > 0);
      console.log(name, cross ? 'bridge' : 'walker', 'checkpoint, escape and record OK');
      await finale.close();
    }
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [360, 740],
    ]) {
      const mobile = await open(width, height, true);
      await mobile.tap('#missionSelectButton');
      await snap(mobile, 'board-' + width);
      await mobile.tap('[data-mission=chefetage]');
      await mobile.tap('#selectStart');
      await mobile.waitForFunction(() => __METAL_APP__.screen === 'play');
      await mobile.waitForTimeout(1900);
      await snap(mobile, 'touch-' + width);
      const session = await mobile.context().newCDPSession(mobile);
      const points = [];
      for (const id of ['movePad', 'aimPad', 'jumpButton']) {
        const b = await mobile.locator('#' + id).boundingBox();
        assert.ok(b && b.x >= 0 && b.y >= 0 && b.y + b.height <= height + 1, id);
        points.push({
          x: b.x + b.width * (id === 'jumpButton' ? 0.5 : 0.88),
          y: b.y + b.height * 0.5,
          id: points.length,
        });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });
      await mobile.waitForFunction(
        () => {
          const g = __METAL_APP__.game;
          return g.player.x > 122 && g.shots > 0 && g.player.y < 410;
        },
        null,
        { timeout: 5000 }
      );
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await mobile.tap('#pauseButton');
      await mobile.tap('#resumeButton');
      if (width !== 360) {
        const completed = await mobile.evaluate(() => {
          const r = __METAL_APP__.renderer;
          return METAL_MISSIONS.map((m) => {
            const g = new MetalGame();
            g.setViewport(r.viewWidth);
            g.start(m.id);
            let last = null;
            const result = play(g, 160, (g) => {
              const phase = g.boss?.family + '-' + g.boss?.phase;
              if (last !== phase) {
                r.render(g, 0.03, { mode: 'play', reducedMotion: true });
                last = phase;
              }
            });
            return result.state;
          });
        });
        assert.deepEqual(
          completed,
          ids.map(() => 'victory')
        );
        console.log(width + ' × ' + height, completed.length + ' mobile replays');
      }
      await mobile.close();
    }
    assert.deepEqual(errors, []);
    console.log('Playwright OK · screenshots', out);
  } finally {
    if (errors.length) console.error(errors.slice(0, 4));
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
