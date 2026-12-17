'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
const { createServer } = require('../miaulennium/server.cjs');
test(
  'LAN auf Loopback · private Lobby, Rechte, Autorität, Zuschauer und Wiederverbindung',
  { timeout: 12000 },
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
    assert.equal((await fetch(url + 'network.js')).status, 200);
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
    await rpc('settings', host.key, { config: { map: 3, mode: 'ctc', skill: 4, count: 4, limit: 2 } });
    const cfg = await g.until((s) => s.kind === 'room' && s.config.map === 3);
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
    await rpc('input', guest.key, {
      seq: 5,
      yaw: 0,
      pitch: 0,
      score: 50,
      health: 600,
      weapon: 11,
      x: 0,
      z: 0,
      fire: true,
    });
    const shot = await o.until((s) => s.kind === 'tick' && s.fx.some(([k, , d]) => k === 'fire' && d.actor === 1));
    const a = shot.actors[1];
    assert(a.health <= 100 && a.score < 50 && a.weapon === 2 && a.ammo[2] === 47);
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
