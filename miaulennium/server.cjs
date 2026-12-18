'use strict';
// Der LAN-Modus ist stillgelegt. Auch direkte Modulaufrufe dürfen keinen Dienst starten.
const LAN_ENABLED = false;
const unavailable = 'Unreal Tedament · LAN ist deaktiviert. Zum Spielen miaulennium/index.html öffnen.';
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path');
const { randomBytes } = require('node:crypto');
for (const file of ['maps', 'physics', 'combat', 'bots', 'game']) require('./' + file + '.js');
const M = globalThis.MIA;
const int = (v, lo, hi, fallback) => (Number.isInteger(v) && v >= lo && v <= hi ? v : fallback);
const limit = (x, min, max) => (Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : 0);
const fail = (message) => {
  throw new Error(message);
};
function options(data = {}) {
  const mode = Object.hasOwn(M.modes, data.mode) ? data.mode : 'ctc';
  const count = int(data.count, 4, 16, 8);
  return {
    mode,
    count: M.teamModes.includes(mode) ? Math.ceil(count / 2) * 2 : count,
    map: int(data.map, 0, M.maps.length - 1, 0),
    skill: int(data.skill, 0, 5, 2),
    minutes: int(data.minutes, 1, 60, 8),
    friendly: !!data.friendly,
    lives: int(data.lives, 1, 50, 5),
    limit: int(data.limit, 1, 500, mode === 'ctc' ? 3 : 15),
  };
}
const point = (p) => ({ x: p.x, y: p.y, z: p.z });
const values = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k]]));
const actorKeys =
  'id team index x y z vx vy vz yaw pitch grounded health armor dead weapon ammo owned dual damage shield invis jumpBoost carry hit dodge dodgeDelay launch warp airJump jumpHeld wallUsed haste adrenaline links linking frags deaths score lives captures returns picks headshots bot kick charge spin alt zoom swap cool hand loaded lastWeapon deathTime respawn grace confirm streak combo connected latency ack'.split(
    ' ',
  );
const projectileKeys = 'x y z vx vy vz weapon color kind radius age life stuck alt links'.split(' ');
function snapshot(room) {
  const g = room.game;
  for (const p of g.projectiles) p.serial ??= ++room.serial;
  return {
    kind: 'tick',
    time: g.time,
    remaining: g.remaining,
    done: g.done,
    winner: g.winner,
    overtime: g.overtime,
    scores: g.scores,
    attack: g.attack,
    progress: g.progress,
    firstTime: g.firstTime,
    actors: g.actors.map((a) => ({
      ...values(a, actorKeys),
      remote: a.remote?.serial,
      beacon: a.beacon?.serial,
      lock: a.lock?.id,
    })),
    cans: g.cans.map((c) => ({ ...point(c), home: c.home, carrier: c.carrier?.id, wait: c.wait })),
    points: g.points.map((p) => p.team),
    items: g.items.map((i) => i.wait),
    lifts: g.map.lifts.map((l) => l.y),
    projectiles: g.projectiles.map((p) => ({ ...values(p, projectileKeys), serial: p.serial, owner: p.owner.id })),
    fx: room.events.splice(0),
  };
}
function start(room) {
  const humanTeams = room.people.filter(p => !p.spectator).map(p => p.team);
  const g = (room.game = new M.Game({ ...room.config, auto: true, humanTeams }, (type, p, d = {}) => {
    if (room.events.length > 140 && !['event', 'kill', 'pickup'].includes(type)) return;
    const { actor, victim, attacker, item, ...data } = d;
    room.events.push([
      type,
      point(p),
      {
        ...data,
        actor: actor?.id,
        victim: victim?.id,
        attacker: attacker?.id,
        item: item ? g.items.indexOf(item) : undefined,
      },
    ]);
  }));
  for (const player of room.people) {
    if (player.spectator) continue;
    const a = g.actors.find((a) => a.bot && (!g.teams || a.team === player.team));
    if (!a) fail('Keine freien Plätze in diesem Team.');
    const other = g.actors.find((b) => b.index === player.index && b.bot);
    if (other) other.index = a.index;
    a.index = player.index;
    a.bot = false;
    a.connected = true;
    a.latency = 0;
    player.actor = a;
  }
}
function write(p, data) {
  const res = p.stream;
  if (!res || res.destroyed) return;
  if (res.writableLength > 1e6) {
    res.destroy();
    return;
  }
  res.write((typeof data === 'string' ? data : JSON.stringify(data)) + '\n');
}
function lobby(p) {
  const room = p.room;
  write(p, {
    kind: 'room',
    code: room.code,
    config: room.config,
    owner: room.host === p,
    started: !!room.game,
    id: p.actor?.id,
    list: room.people.map((x) => ({
      you: x === p,
      team: x.team,
      index: x.index,
      spectator: x.spectator,
      online: !!x.stream,
      host: x === room.host,
    })),
    chat: room.chat,
  });
  if (room.game) write(p, snapshotForJoin(room));
}
function snapshotForJoin(room) {
  const before = room.events;
  room.events = [];
  const state = snapshot(room);
  room.events = before;
  return state;
}
function notify(room) {
  for (const p of room.people) lobby(p);
}
function slot(room, p, d) {
  const others = room.people.filter((x) => x !== p && !x.spectator);
  const spectator = !!d.spectator || !!room.game;
  const choice = int(d.index, 0, 15, 0);
  let team = d.team === 1 ? 1 : 0;
  if (!spectator) {
    if (others.length >= room.config.count) fail('Raum voll. Zuschauen ist möglich.');
    if (
      M.teamModes.includes(room.config.mode) &&
      others.filter((x) => x.team === team).length >= room.config.count / 2
    ) {
      if (room.people.includes(p)) fail('Dieses Team ist voll.');
      team = 1 - team;
    }
    if (others.some((x) => x.index === choice) && room.people.includes(p))
      fail('Diese Figur ist bereits vergeben.');
  }
  const index =
    spectator || !others.some((x) => x.index === choice)
      ? choice
      : Array.from({ length: 16 }, (_, i) => i).find((i) => !others.some((x) => x.index === i));
  Object.assign(p, { team, index, spectator });
}
function apply(p, d) {
  if (!p.actor || !Number.isSafeInteger(d.seq) || d.seq <= p.seq) return;
  p.actor.ack = p.seq = d.seq;
  p.heard = Date.now();
  const i = p.input;
  i.x = limit(d.x, -1, 1);
  i.z = limit(d.z, -1, 1);
  i.jump ||= !!d.jump;
  i.dodge ||= !!d.dodge;
  i.boost ||= !!d.boost;
  i.fire = !!d.fire;
  i.alt = !!d.alt;
  i.assist = !!d.assist;
  if (d.weapon !== undefined) i.weapon = int(d.weapon, 0, 12, undefined);
  p.actor.yaw = limit(d.yaw, -1e7, 1e7);
  p.actor.pitch = limit(d.pitch, -1.56, 1.56);
  p.actor.latency = Math.round(limit(d.latency, 0, 5000));
}
function advance(room) {
  const g = room.game;
  if (!g || g.done) return;
  const now = Date.now();
  g.step(1 / 60, (actor) => {
    const p = room.people.find((x) => x.actor === actor);
    if (!p || now - p.heard > 350) return {};
    const i = { ...p.input };
    p.input.jump = p.input.dodge = p.input.boost = false;
    delete p.input.weapon;
    return i;
  });
  if (++room.frame % 3 === 0 || g.done) {
    const state = JSON.stringify(snapshot(room), (_k, v) =>
      typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v,
    );
    for (const p of room.people) write(p, state);
  }
}
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  webp: 'image/webp',
  glb: 'model/gltf-binary',
  jpg: 'image/jpeg',
  png: 'image/png',
  mp3: 'audio/mpeg',
  woff2: 'font/woff2',
};
function serve(req, res, url) {
  if (url === '/' || url === '/miaulennium') {
    res.writeHead(302, { Location: '/miaulennium/' }).end();
    return;
  }
  if (url === '/miaulennium/') url += 'index.html';
  if (
    !/^\/miaulennium\/(?:[a-z0-9_-]+\.(?:js|css|mp3|webp|woff2|png)|index\.html|MIAULENNIUM\.html|(?:portraits|icons)\/[\w-]+\.webp)$/i.test(
      url,
    ) &&
    !/^\/miaulennium\/dominion\/[\w-]+\.(?:glb|png|webp|jpg)$/.test(url) &&
    !/^\/assets\/(?:fonts\/barlow-condensed-800\.woff2|cast\/(?:three\.min\.js|(?:ted|martin|lara|diana)\.webp)|thumbnails\/(?:720\/)?miaulennium\.webp)$/.test(
      url,
    )
  ) {
    res.writeHead(404).end();
    return;
  }
  const file = path.join(__dirname, '..', url);
  if (url === '/miaulennium/index.html') {
    const html = fs
      .readFileSync(file, 'utf8')
      .replace(
        '<head>',
        '<head><meta name="mia-lan" content="1"><style>body a[href="../index.html#spiele"]{display:none!important}</style>',
      );
    res.writeHead(200, { 'Content-Type': types.html }).end(html);
    return;
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).slice(1)], 'Content-Length': st.size });
    fs.createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res);
  });
}
function createServer() {
  if (!LAN_ENABLED) fail(unavailable);
  const rooms = new Map(),
    sessions = new Map();
  function leave(p) {
    const room = p.room;
    sessions.delete(p.key);
    p.stream?.end();
    p.stream = null;
    if (p.actor) {
      p.actor.bot = true;
      p.actor.connected = false;
      p.actor.brain = null;
    }
    room.people = room.people.filter((x) => x !== p);
    if (!room.people.length) {
      rooms.delete(room.code);
      return;
    }
    if (room.host === p) room.host = room.people.find((x) => x.stream) || room.people[0];
    notify(room);
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const url = req.url.split('?')[0];
    if (req.method === 'GET' && url === '/miaulennium/api') {
      res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"mia":1}');
      return;
    }
    if (req.method === 'GET') return serve(req, res, url);
    if (
      req.method !== 'POST' ||
      url !== '/miaulennium/api' ||
      req.headers['content-type'] !== 'application/json' ||
      (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
    ) {
      res.writeHead(403).end();
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    const reply = (data, status = 200) =>
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));
    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 4096) fail('Nachricht zu gross.');
        chunks.push(chunk);
      }
      const d = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (d.op === 'create' || d.op === 'join') {
        let room;
        if (d.op === 'create') {
          if (rooms.size >= 8) fail('Alle Arenen sind belegt.');
          let code;
          do {
            code = randomBytes(4).toString('hex').toUpperCase();
          } while (rooms.has(code));
          room = { code, config: options(d.config), people: [], events: [], chat: [], serial: 0, frame: 0 };
        } else room = rooms.get(String(d.code).toUpperCase());
        if (!room) fail('Unbekannter Raumcode.');
        if (room.people.length >= 24) fail('Raum ist voll.');
        const key = randomBytes(24).toString('hex');
        const p = { key, room, input: {}, seq: 0, heard: 0, away: Date.now() };
        slot(room, p, d);
        room.people.push(p);
        room.host ??= p;
        rooms.set(room.code, room);
        sessions.set(key, p);
        notify(room);
        return reply({ key, code: room.code });
      }
      const p = sessions.get(d.key);
      if (!p) return reply({ error: 'Sitzung abgelaufen.' }, 401);
      const room = p.room;
      if (d.op === 'stream') {
        p.stream?.end();
        p.stream = res;
        p.away = 0;
        p.seq = 0;
        p.input = {};
        if (p.actor) {
          p.actor.connected = true;
          p.actor.bot = false;
          p.actor.brain = null;
          p.actor.ack = 0;
        }
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'X-Accel-Buffering': 'no' });
        res.on('close', () => {
          if (p.stream !== res) return;
          p.stream = null;
          p.away = Date.now();
          p.input = {};
          if (p.actor) {
            p.actor.bot = true;
            p.actor.connected = false;
            p.actor.brain = null;
          }
          notify(room);
        });
        notify(room);
        return;
      }
      switch (d.op) {
        case 'input':
          apply(p, d);
          break;
        case 'pick':
          if (room.game) fail('Spiel läuft bereits.');
          slot(room, p, d);
          notify(room);
          break;
        case 'settings': {
          if (room.game || room.host !== p) fail('Regeln gesperrt.');
          const cfg = options(d.config),
            humans = room.people.filter((x) => !x.spectator);
          if (
            humans.length > cfg.count ||
            (M.teamModes.includes(cfg.mode) &&
              [0, 1].some((t) => humans.filter((x) => x.team === t).length > cfg.count / 2))
          )
            fail('Zu viele Spieler in einem Team.');
          room.config = cfg;
          notify(room);
          break;
        }
        case 'start':
          if (room.game || room.host !== p) fail('Nur die Spielleitung kann starten.');
          for (const x of [...room.people]) if (!x.stream && x !== p) leave(x);
          start(room);
          notify(room);
          break;
        case 'chat': {
          const msg = String(d.text || '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 180);
          if (!msg || Date.now() - (p.lastChat || 0) < 500) break;
          p.lastChat = Date.now();
          room.chat.push({ index: p.index, spectator: p.spectator, text: msg });
          room.chat = room.chat.slice(-24);
          for (const x of room.people) write(x, { kind: 'chat', chat: room.chat });
          break;
        }
        case 'leave':
          leave(p);
          break;
        default:
          fail('Unbekannte Aktion.');
      }
      return reply({ ok: true });
    } catch (e) {
      if (!res.headersSent) reply({ error: e.message }, 400);
      else res.destroy();
    }
  });
  let last = performance.now(),
    bank = 0,
    lastCheck = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    bank = Math.min(125, bank + now - last);
    last = now;
    while (bank >= 1000 / 60) {
      for (const room of rooms.values()) advance(room);
      bank -= 1000 / 60;
    }
    if (now - lastCheck > 3000) {
      lastCheck = now;
      for (const p of sessions.values()) {
        if (p.away && Date.now() - p.away > 120000) leave(p);
        else if (!p.room.game || p.room.game.done) write(p, { kind: 'ping' });
      }
    }
  }, 8);
  timer.unref();
  server.on('close', () => clearInterval(timer));
  return server;
}
module.exports = { createServer, LAN_ENABLED };
if (require.main === module && !LAN_ENABLED) {
  console.error(unavailable);
  process.exitCode = 1;
} else if (require.main === module) {
  const args = Object.fromEntries(process.argv.slice(2).map((s) => s.split('=')));
  const host = args['--host'] || '127.0.0.1',
    port = int(Number(args['--port']), 1, 65535, 8799);
  createServer().listen(port, host, () =>
    console.log('Unreal Tedament · http://' + host + ':' + port + '/miaulennium/'),
  );
}
