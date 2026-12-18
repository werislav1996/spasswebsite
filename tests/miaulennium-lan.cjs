'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
const { createServer, LAN_ENABLED } = require('../miaulennium/server.cjs');
test('Deaktivierter LAN-Dienst öffnet auch bei direktem Start keinen Port', () => {
  const { spawnSync } = require('node:child_process');
  assert.equal(LAN_ENABLED, false);
  assert.throws(createServer, /LAN ist deaktiviert/);
  const result = spawnSync(process.execPath, [require.resolve('../miaulennium/server.cjs'), '--host=127.0.0.1'], {
    timeout: 3000,
    encoding: 'utf8',
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /LAN ist deaktiviert/);
});
test(
  'LAN auf Loopback · private Lobby, Rechte, Autorität, Zuschauer und Wiederverbindung',
  { timeout: 12000, skip: !LAN_ENABLED && 'LAN stillgelegt' },
  async (t) => {
    const server = createServer();
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    const url = 'http://127.0.0.1:' + server.address().port + '/miaulennium/';
    const abort = new AbortController();
    t.after(() => {
      abort.abort();
      server.closeAllConnections();
      server.close();
    });
    const send = (op, key, data = {}) =>
      fetch(url + 'api', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: abort.signal,
        body: JSON.stringify({ op, key, ...data }),
      });
    async function rpc(op, key, data) {
      const r = await send(op, key, data);
      const result = await r.json();
      assert(r.ok, result.error);
      return result;
    }
    async function stream(key) {
      const r = await send('stream', key);
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let queue = '';
      return {
        cancel: () => reader.cancel(),
        until: async (pred) => {
          for (;;) {
            while (!queue.includes('\n')) {
              const chunk = await reader.read();
              assert(!chunk.done);
              queue += chunk.value;
            }
            const n = queue.indexOf('\n'),
              state = JSON.parse(queue.slice(0, n));
            queue = queue.slice(n + 1);
            if (pred(state)) return state;
          }
        },
      };
    }
    const page = await (await fetch(url)).text();
    assert.match(page, /name="mia-lan"/);
    assert.equal((await fetch(url + 'server.cjs')).status, 404);
    for (const [, file] of page.matchAll(/<script src="([^"]+)"/g)) {
      const asset = await fetch(new URL(file, url));
      assert.equal(asset.status, 200, file);
      await asset.arrayBuffer();
    }
    for (const file of ['kestrel.glb', 'plate.webp', 'armour.webp', 'horizon.webp']) {
      const asset = await fetch(new URL('dominion/' + file, url));
      assert.equal(asset.status, 200, file);
      assert.equal(asset.headers.get('content-type'), file.endsWith('.glb') ? 'model/gltf-binary' : 'image/webp');
      assert((await asset.arrayBuffer()).byteLength > 1024);
    }
    assert.equal((await send('join', '', { code: 'INVALID' })).status, 400);
    const host = await rpc('create', '', { config: { mode: 'ctc', count: 4 }, team: 0, index: 1 });
    const h = await stream(host.key);
    assert((await h.until((s) => s.kind === 'room')).owner);
    const guest = await rpc('join', '', { code: host.code, team: 1, index: 1 });
    const g = await stream(guest.key);
    const observer = await rpc('join', '', { code: host.code, spectator: true });
    const o = await stream(observer.key);
    const joined = await g.until((s) => s.kind === 'room' && s.list.length === 3);
    assert.notEqual(joined.list[0].index, joined.list[1].index);
    await rpc('pick', guest.key, { index: 3, team: 1 });
    assert.equal((await send('start', guest.key)).status, 400);
    await rpc('settings', host.key, { config: { map: 8, mode: 'ctc', skill: 4, count: 4, limit: 2 } });
    const cfg = await g.until((s) => s.kind === 'room' && s.config.map === 8);
    assert(cfg.list[1].index === 3 && cfg.config.limit === 2);
    await rpc('chat', guest.key, { text: 'Zugang Nord' });
    assert.equal((await h.until((s) => s.kind === 'chat')).chat[0].text, 'Zugang Nord');
    await rpc('start', host.key);
    const mine = await g.until((s) => s.kind === 'room' && s.started);
    const spectate = await o.until((s) => s.kind === 'room' && s.started);
    assert.equal(spectate.id, undefined);
    assert.equal(mine.id, 1);
    const world = await g.until((s) => s.kind === 'tick');
    assert.equal(world.actors.filter((a) => a.bot).length, 2);
    for (const a of world.actors.filter((a) => !a.bot)) {
      assert.equal(Math.abs(a.x), 54);
      assert.equal(a.z, 9);
      assert.equal(a.weapon, 4);
    }
    await rpc('input', guest.key, {
      seq: 5,
      yaw: 0,
      pitch: 0,
      score: 50,
      health: 600,
      jump: true,
      boost: true,
      links: 4,
      adrenaline: 100,
      weapon: 11,
      x: 0,
      z: 0,
      fire: true,
    });
    const shot = await o.until((s) => s.kind === 'tick' && s.fx.some(([k, , d]) => k === 'fire' && d.actor === 1));
    const a = shot.actors[1];
    assert(a.health <= 100 && a.score < 50 && a.weapon === 4 && a.ammo[4] === 14);
    assert.equal(a.adrenaline, 0);
    assert.equal(a.haste, 0);
    assert.equal(a.links, 0);
    assert(a.airJump && !a.grounded && a.vy > 0);
    await g.cancel();
    await h.until((s) => s.kind === 'tick' && s.actors[1].bot);
    const reconnect = await stream(guest.key);
    const resumed = await reconnect.until((s) => s.kind === 'room' && s.started);
    assert.equal(resumed.id, 1);
    const live = await reconnect.until((s) => s.kind === 'tick');
    assert(!live.actors[1].bot && live.actors[1].connected);
    await rpc('leave', guest.key);
    assert.equal((await send('stream', guest.key)).status, 401);
    await rpc('leave', observer.key);
    await rpc('leave', host.key);
  },
);
