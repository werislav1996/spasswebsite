'use strict';
// Gemeinsamer Spielkern für Browser und Koop-Server. Alle Zeiten in Sekunden.
// Karten, Suchpfade, Eingabeflanken und KI-Gedächtnis gehören nicht ins Netzbild.
(function (L4) {
  const names = ['Martin', 'Diana', 'Lara', 'Ted'];
  const types = {
    common:    { name: 'Infizierte', hp: 58, height: 1.80, speed: 3.95, damage: 6 },
    springer:  { name: 'Springer', hp: 148, height: 1.55, speed: 4.8, damage: 9 },
    faenger:   { name: 'Fänger', hp: 135, height: 1.98, speed: 3.2, damage: 6 },
    blaeh:     { name: 'Aufgeblähter', hp: 85, height: 1.95, speed: 2.25, damage: 8 },
    koloss:    { name: 'Koloss', hp: 1600, height: 2.55, speed: 3.35, damage: 27 },
    trauernde: { name: 'Trauernde', hp: 520, height: 1.70, speed: 6, damage: 43 }
  };
  function gun(name, mag, reserve, interval, reload, damage, spread, kick, pellets = 1, automatic = false) {
    return { name, mag, reserve, interval, reload, damage, spread, kick, pellets, automatic };
  }
  const weapons = L4.weapons = {
    pistol: gun('Pistole M1911', 12, -1, .185, 1.48, 33, .008, .018),
    dual: gun('Doppelpistolen', 24, -1, .121, 2.16, 33, .016, .016),
    uzi: gun('Uzi', 32, 384, .083, 1.95, 23, .017, .009, 1, true),
    pump: gun('Pumpflinte 870', 8, 64, .79, .52, 21, .068, .054, 10),
    m16: gun('Sturmgewehr M16', 30, 330, .092, 2.22, 38, .009, .014, 1, true),
    auto: gun('Selbstladeflinte M4', 10, 80, .295, .39, 18, .062, .033, 9),
    mini: gun('Jagdgewehr Mini-14', 15, 135, .32, 2.42, 96, .003, .024),
    turret: gun('Mehrlauf-MG', 100, -1, .049, 0, 47, .021, .009, 1, true)
  };
  const labels = {
    molotov: 'Molotowcocktail', pipe: 'Rohrbombe', kit: 'Erste-Hilfe-Set', pills: 'Schmerztabletten',
    ammo: 'Munition', rescue: 'Schutzkammer', turret: 'Mehrlauf-MG bedienen', alarm: 'Alarmanlage',
    gas: 'Gasflasche', fuel: 'Benzinkanister', extinguisher: 'Feuerlöscher'
  };
  const primary = ['uzi', 'pump', 'm16', 'auto', 'mini'];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const finite = (n, d = 0) => Number.isFinite(n) ? n : d;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);
  const close = (a, b, r) => dist(a, b) <= r && Math.abs(a.y - b.y) < 1.7;
  const active = p => !p.dead && !p.down && p.pinned == null;
  const forward = (a, b) => Math.cos(bearing(a, b) - a.yaw);
  const point = (a, h = 0) => ({ x: a.x, y: a.y + h, z: a.z });
  const offset = (a, v, d) => ({ x: a.x + v.x*d, y: a.y + v.y*d, z: a.z + v.z*d });
  const direction = (yaw, pitch = 0) => ({
    x: Math.sin(yaw)*Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw)*Math.cos(pitch)
  });
  const wallDistance = (p, b) => Math.hypot(Math.max(Math.abs(p.x-b.x) - b.w/2, 0), Math.max(Math.abs(p.z-b.z) - b.d/2, 0));
  const countdown = (o, k, dt) => { o[k] = Math.max(0, o[k] - dt); };

  // Erster Schnitt mit einem achsenparallelen Ellipsoid. Auch bei steilen
  // Schüssen von Treppen entscheidet die vordere getroffene Körperpartie.
  function ellipse(o, d, x, y, z, radius, height) {
    const a = (o.x-x)/radius, b = (o.y-y)/height, c = (o.z-z)/radius;
    const u = d.x/radius, v = d.y/height, w = d.z/radius;
    const A = u*u + v*v + w*w, B = a*u + b*v + c*w, C = a*a + b*b + c*c - 1;
    const disc = B*B - A*C;
    return disc < 0 || (C > 0 && B >= 0) ? Infinity : Math.max(0, (-B - Math.sqrt(disc))/A);
  }

  function traceBody(o, d, e, limit) {
    const dx = e.x - o.x, dz = e.z - o.z;
    if (dx*dx + dz*dz > (limit+1)**2 || Math.abs(d.x*dz - d.z*dx) > .88) return null;
    const seated = e.kind === 'trauernde' && e.rage < 1;
    const h = seated ? 1 : types[e.kind].height;
    const scale = h/1.8, bulk = e.kind === 'blaeh' ? 1.58 : e.kind === 'koloss' ? 1.44 : 1;
    const sx = Math.cos(e.yaw)*scale*bulk, sz = Math.sin(e.yaw)*scale*bulk;
    let zone;
    function part(key, side, y, radius, half) {
      const t = ellipse(o, d, e.x + side*sx, e.y + y*scale, e.z + side*sz, radius*scale, half*scale);
      if (t < limit) { zone = key; limit = t; }
    }
    part('head', 0, 1.64, .174, .18);
    part('body', 0, 1.14, .247*bulk, .402);
    for (const side of [-1, 1]) {
      part('leg', side*.115, .465, .123, .465);
      part('arm', side*.285, 1.145, .102, .34);
    }
    return zone ? { enemy: e, distance: limit, zone } : null;
  }

  function game({ level = 0, difficulty = 1, mode = 'campaign', humans = [0], seed, carry = null } = {}) {
    level = clamp(level|0, 0, 11);
    difficulty = clamp(difficulty|0, 0, 3);
    const survival = mode === 'survival', finale = level % 4 === 3;
    const map = L4.map(level), exit = map.exit;
    const s = {
      level, difficulty, mode: survival ? 'survival' : 'campaign', time: 0, status: 'playing',
      heroes: [], enemies: [], items: [], events: [], projectiles: [], stage: 0, open: {},
      defend: 0, objective: '', wave: 0, intensity: 0, phase: 'Erkundung', boss: false, alarm: 0
    };
    if (Number.isInteger(exit.doorIndex)) s.open[exit.doorIndex] = true;
    // Überleben spielt am jeweiligen Verteidigungsort. Die Sperren stehen
    // offen, damit Angreifer und Überlebende beide Flanken nutzen können.
    if (survival) s.stage = map.tasks.length;
    const nav = L4.nav(map, s), heroes = s.heroes;
    const doors = [], breakable = [], gates = [];
    map.blocks.forEach((b, i) => {
      if (b.door && !b.safe) doors.push(i);
      if (b.gate != null) gates.push(b);
      if (b.weak || b.low) breakable.push(i);
    });
    let rng = (seed == null ? Math.random()*4294967296 : seed) >>> 0 || 1;
    function random() {
      rng ^= rng << 13; rng ^= rng >>> 17; rng ^= rng << 5;
      return (rng >>> 0) / 4294967296;
    }
    const choose = a => a[Math.floor(random()*a.length)];
    const ground = a => ({ x: a.x, z: a.z, y: map.floor(a.x, a.z) });
    const isInside = p => Math.abs(p.x - exit.x) < exit.w/2 && Math.abs(p.z - exit.z) < exit.d/2;
    const relief = [0.55, 1, 1.46, 2.14][difficulty];
    let counter = 4, sequence = 0;
    const memory = new WeakMap();
    const mind = a => memory.get(a);

    function event(kind, a = map.start, fields = {}) {
      const ev = { id: ++sequence, kind, time: s.time, x: a.x, y: finite(a.y, map.floor(a.x,a.z)), z: a.z, who: a.id, ...fields };
      s.events.push(ev);
      if (s.events.length > 48) s.events.shift();
    }
    let speech = 0;
    function say(text, a, important = false) {
      if (!important && speech > s.time) return;
      speech = s.time + 2.6;
      event('say', a, { text });
    }
    function base(id, pos, yaw, hp, kind, variant) {
      const a = {
        id, ...ground(pos), yaw, pitch: 0, hp, kind, variant, dead: false, down: false,
        pinned: null, hit: 0, attack: 0, speed: 0, hitZone: '', death: 0
      };
      memory.set(a, { cooldown: 0, step: 0, blocked: 0, vx: 0, vz: 0, pathAt: 0, hurtAt: -10 });
      return a;
    }
    function place(pos, radius = .32) {
      return nav.free(pos.x, pos.z, radius) ? pos : nav.nearest(pos.x,pos.z) || map.start;
    }
    function loadout(p) {
      if (p.mounted != null) {
        p.weapon = 'turret';
        p.mag = Math.round(100*(1-p.heat)); p.reserve = -1;
      } else {
        p.weapon = [null, p.primary, p.dual ? 'dual' : 'pistol', p.throwable, 'kit', 'pills'][p.slot];
        p.mag = p.slot === 1 ? p.loaded : p.slot === 2 ? p.side : 1;
        p.reserve = p.slot === 1 ? p.stock : p.slot === 2 ? -1 : 0;
      }
    }
    const rally = survival ? map.tasks.at(-1) || map.start : map.start;
    for (let i = 0; i < 4; i++) {
      const old = carry?.[i], yaw = survival ? Math.PI : map.start.yaw || 0;
      const lateral = (i - 1.5) * .81;
      const start = place({ x: rally.x + Math.cos(yaw)*lateral, z: rally.z + Math.sin(yaw)*lateral });
      const gun = primary.includes(old?.primary) ? old.primary : survival ? ['m16','pump','mini','uzi'][i] : i%2 === 1 ? 'pump' : 'uzi';
      const p = base(i, start, yaw, clamp(finite(old?.hp, 100), 1, 100), 'survivor', i);
      Object.assign(p, {
        name: names[i], bot: !humans.includes(i), temp: clamp(finite(old?.temp), 0, 100-p.hp),
        bleed: 0, downs: clamp(old?.downs|0, 0, 2), critical: false, primary: gun, dual: !!old?.dual,
        throwable: ['pipe','molotov'].includes(old?.throwable) ? old.throwable : null,
        kit: old?.kit !== false, pills: !!old?.pills, slot: 1, loaded: weapons[gun].mag,
        stock: weapons[gun].reserve, side: old?.dual ? 24 : 12, mounted: null, heat: 0, overheat: false,
        reload: 0, flash: 0, shove: 0, light: false, zoom: false, marked: 0, progress: 0, prompt: '',
        kills: 0, shots: 0, headshots: 0, hits: 0, revives: 0, eye: i === 3 ? 1.42 : 1.62, hurtYaw: 0
      });
      Object.assign(mind(p), { prev: {}, vy: 0, reload: 0, shove: 0, aid: null, assist: 0, botAt: 0, focus: 0 });
      loadout(p);
      heroes.push(p);
    }
    for (const item of map.items) {
      const a = { id: counter++, yaw: 0, ...ground(item), ...item };
      if (a.kind === 'burn') s.projectiles.push({ ...a, kind: 'fire', life: 1e6, radius: 1.75, owner: -1 });
      else s.items.push(a);
    }
    if (survival) {
      for (const [i,kind] of ['ammo','kit','pipe','pills','molotov','auto','dual'].entries()) {
        const pos = place({x:rally.x+(i%2 ? -2.6:2.6),z:rally.z+Math.floor(i/2)*1.34-1.75});
        if (!s.items.some(a=>dist(a,pos)<.56)) s.items.push({id:counter++,kind,...ground(pos),yaw:0});
      }
    }
    const health = p => Math.max(0, p.hp + p.temp);
    function carryOver() {
      return heroes.map(p => ({
        hp: p.dead || p.down ? 50 : Math.max(1, p.hp), temp: p.dead || p.down ? 0 : p.temp,
        downs: p.dead || p.down ? 0 : p.downs, primary: p.primary, dual: p.dual, throwable: p.throwable, pills: p.pills, kit: p.kit
      }));
    }
    function setHumans(ids) {
      for (const p of heroes) {
        if (p.bot === !ids.includes(p.id)) continue;
        p.bot = !p.bot;
        mind(p).prev = {};
        cancelAid(p);
        if (p.bot) { dismount(p); select(p, 1); }
      }
    }
    function unlock(i, source) {
      if (s.open[i]) return;
      s.open[i] = true;
      nav.invalidate();
      const b = map.blocks[i];
      event(b.mat === 'glass' ? 'glass' : 'door', b, { who: source?.id, mat: b.mat });
    }
    function visible(a, b) {
      return nav.sight(a, b);
    }
    function nearDoor(a, reach = 1.55) {
      for (const i of doors) {
        const b = map.blocks[i];
        if (!s.open[i] && wallDistance(a, b) < reach && a.y + 1.6 > b.y && a.y < b.y+b.h && b.gate == null) return i;
      }
      return -1;
    }
    function walk(a, dx, dz) {
      const x = a.x, z = a.z;
      nav.move(a, dx, dz, .32);
      const travelled = Math.hypot(a.x - x, a.z - z);
      mind(a).step += travelled;
      if (a.id < 4 && mind(a).step > (a.hp < 30 ? 1.04 : 1.64)) {
        mind(a).step = 0;
        event('step', a, { mat: map.surface?.(a.x, a.z) || 'stone' });
      }
      return travelled;
    }
    function shoveVector(a, yaw, speed) {
      mind(a).vx = Math.sin(yaw)*speed;
      mind(a).vz = -Math.cos(yaw)*speed;
    }
    function impulse(a, dt) {
      const m = mind(a);
      if (Math.abs(m.vx)+Math.abs(m.vz) > .05) {
        walk(a, m.vx*dt, m.vz*dt);
        const decay = Math.exp(-dt*7.8);
        m.vx *= decay; m.vz *= decay;
      }
    }

    // Regie. Die kurzfristige Belastung und der längerfristige Verlauf werden
    // getrennt erfasst, damit ein einzelner Treffer keine Ruhephase überspringt.
    const director = {
      next: survival ? 6 : 16 + random()*10, queue: [], at: 0, waveAt: -90, attackEnd: 0,
      recent: 0, combat: 0, quiet: 0, pressure: 0, review: 0, progress: 0, pace: 0,
      supply: 0, lastSpecial: '', lastMarked: -30, scripted: []
    };
    const spawns = map.spawns.map(ground).filter(a => nav.free(a.x,a.z));
    const route = map.route.map(ground);
    const humanPlayers = () => heroes.filter(p => !p.bot && !p.dead);
    function unseen(pos, viewers) {
      // Auch über einem Fahrzeug darf kein Kopf im Blickfeld aufpoppen.
      const top = { ...pos, eye: 2.56 };
      return viewers.every(p => dist(pos,p)>8 && (forward(p,pos)<-.1 || !visible(p,pos) && !visible(p,top)));
    }
    function spawnPoint(viewers, near = 12, far = 34) {
      if (!viewers.length) viewers = heroes.filter(p => !p.dead);
      if (!viewers.length) return null;
      let pick = null, best = -Infinity;
      const start = Math.floor(random()*spawns.length);
      const all = spawns.concat(route);
      for (let j = 0; j < all.length; j++) {
        const a = all[(j+start)%all.length];
        if (isInside(a) || !nav.free(a.x,a.z)) continue;
        // Die Kapitel verlaufen längs -Z. Eine geschlossene Quersperre
        // trennt den ganzen Abschnitt. Dort wartet nur die Vorbelegung.
        if (gates.some(b=>b.gate>=s.stage && a.z<b.z)) continue;
        const range = Math.min(...viewers.map(p => dist(p, a)));
        if (range < near || range > far || !unseen(a, viewers)) continue;
        if (heroes.some(p => !p.dead && dist(p,a) < 6) || s.enemies.some(e => !e.dead && dist(e,a) < .85)) continue;
        const score = random()*9 - Math.abs(range - 18)*.36;
        if (score > best) { best = score; pick = a; }
      }
      return pick;
    }
    function spawn(a, kind, alerted = true) {
      const stats = types[kind];
      const hp = stats.hp * [.8, 1, 1.12, 1.27][difficulty] * (survival ? 1+Math.min(1.65,s.wave*.075) : 1);
      const e = base(counter++, a, random()*6.28, hp, kind, Math.floor(random()*16));
      Object.assign(e, {
        target: null, victim: null, rage: 0, action: 'idle', wind: 0, leap: 0, climb: 0
      });
      Object.assign(mind(e), {
        alert: alerted && kind !== 'trauernde', stun: 0, slow: 0, special: .6+random(),
        pace: .88+random()*.21, idle: 1+random()*3, direction: random()*6.28,
        voice: 1+random()*4, lock: 0, smashing: 0
      });
      s.enemies.push(e);
      return e;
    }
    // Umherstreifende Infizierte existieren bereits vor dem ersten Bild.
    function populate() {
      if (survival) return;
      const candidates = spawns.filter(a => dist(a,map.start) > 12 && !isInside(a));
      const occupied = a => s.enemies.some(e => dist(e,a) < 2.2);
      for (const x of route) {
        if (dist(x,map.start) < 16 || isInside(x) || !nav.free(x.x,x.z) || occupied(x)) continue;
        if (random() < .42 && s.enemies.length < 12) spawn(x, 'common', false);
      }
      const count = Math.min(candidates.length, 13 + difficulty*2 + level%4);
      const rare = random() < .42 ? 'trauernde' : choose(['springer','faenger','blaeh']);
      for (let n = 0; n < count*3 && s.enemies.length < count; n++) {
        const a = choose(candidates);
        if (!occupied(a)) spawn(a, s.enemies.every(e=>e.kind==='common') && dist(a,map.start)>29 ? rare : 'common', false);
      }
    }
    function horde(n, forced = null, extra = false) {
      const d = director;
      let size = Math.ceil(n);
      if (extra) size = Math.min(9, size);
      if (!extra) s.wave++;
      const special = forced || choose(['springer','faenger','blaeh'].filter(k => k !== d.lastSpecial));
      if (!extra || forced) {
        d.queue.push(special);
        d.lastSpecial = special;
      }
      for (let i = 0; i < size && d.queue.length < 55; i++) {
        if (i === 6 && size > 14) d.queue.push(choose(['springer','faenger','blaeh']));
        d.queue.push('common');
      }
      d.attackEnd = Math.max(d.attackEnd, s.time+8+size*.46);
      d.waveAt = s.time;
      d.next = d.attackEnd + 17 + random()*14;
      event('horde', heroes.find(active), { wave: s.wave });
    }
    function direct(dt) {
      const d = director, time = s.time;
      d.recent = Math.max(0, d.recent - dt*.032);
      const living = heroes.filter(p=>!p.dead);
      if (!living.length) return;
      const engaged = s.enemies.filter(e => !e.dead && mind(e).alert && living.some(p => dist(p,e)<18));
      const specials = engaged.filter(e => e.kind !== 'common').length;
      s.boss = engaged.some(e => e.kind === 'koloss');
      if (engaged.length || d.recent > .1) { d.combat += dt; d.quiet = 0; }
      else if ((d.quiet += dt) > 4) d.combat = 0;
      if (time >= d.review) {
        d.review = time + .65;
        const lead = living.find(p=>!p.bot) || living[0];
        let index = d.progress;
        for (let i = d.progress; i < route.length; i++) if (dist(lead, route[i]) < 5) index = i;
        d.pace = d.pace*.81 + Math.min(1,(index - d.progress)*.25);
        d.progress = index;
        const injuries = heroes.reduce((v,p)=>v + (p.dead ? 1 : 1-health(p)/100),0)/4;
        const isolated = Math.min(1,Math.max(...living.map(p=>dist(lead,p)))/26);
        const need = living.reduce((v,p)=>v + 1 - p.stock/weapons[p.primary].reserve,0)/living.length;
        const aid = living.filter(p=>p.kit || p.pills).length;
        d.pressure = clamp(injuries*.27 + need*.12 + isolated*.15 + d.recent*.39 +
          engaged.length*.032 + specials*.066 + heroes.filter(p=>!active(p)).length*.15 +
          (1-aid/4)*.08 + Math.min(.15,d.combat/150) - Math.min(.07,d.pace*.06), 0, 1);
        if (d.pressure > .38 && time > d.supply && (need > .5 || (injuries > .33 && aid <= 1))) {
          const pos = spawnPoint(humanPlayers(), 8, 23);
          if (pos) {
            s.items.push({ id: counter++, ...pos, kind: need > .5 ? 'ammo' : 'kit', yaw: 0 });
            d.supply = time + 48;
          }
        }
      }
      if (d.scripted.length && time >= d.scripted[0].at) {
        const wave = d.scripted.shift();
        horde(wave.count, wave.kind);
      }
      if (survival && time >= d.next && d.queue.length === 0 && (engaged.length < 4 || time > d.next+8)) {
        horde(Math.min(42, 8 + s.wave*3 + difficulty*2), (s.wave+1)%3 === 0 ? 'koloss' : null);
        d.next = time + 21 + Math.min(11, s.wave);
        if (s.wave % 3 === 0) {
          for (const item of map.items.filter(a=>a.kind === 'kit' || a.kind === 'pills')) {
            if (!s.items.some(b=>dist(item,b)<.8)) s.items.push({ id: counter++, yaw: 0, ...ground(item), ...item });
          }
        }
      } else if (!survival && !s.defend && !d.queue.length && time >= d.next) {
        const sinceLast = time - d.waveAt;
        if (d.pressure < .61 && sinceLast > 18 || sinceLast > 68 && d.pressure < .76) {
          const hard = difficulty + Math.floor(level%4/2);
          horde((7 + hard*2 + d.pace*2 + random()*4)*(1-d.pressure*.54),
            !finale && level%4 >= 1 && s.wave && random() < .18 ? 'koloss' : null);
        } else d.next = time + 4;
      }
      if (d.queue.length && time >= d.at && s.enemies.length < 45) {
        const pos = spawnPoint(humanPlayers(), 10, 32) || spawnPoint(humanPlayers(), 8, 48);
        if (pos) {
          let kind = d.queue.shift();
          if (kind !== 'common' && kind !== 'koloss' && specials >= 2+difficulty) kind = 'common';
          spawn(pos,kind);
        } else if (time > d.attackEnd + 4) d.queue.length = 0;
        d.at = time + (pos ? (survival ? Math.max(.085,.18-s.wave*.008) : .17) + random()*(survival?.09:.2) : .65);
      }
      const phase = d.attackEnd > time || d.queue.length
        ? (time-d.waveAt > 4 || d.pressure > .55 ? 'Höhepunkt' : 'Angriff')
        : time < d.attackEnd + 12 && d.attackEnd > 0 ? 'Erholung'
        : d.next - time < 7 || engaged.length > 2 ? 'Spannungsaufbau' : 'Erkundung';
      const target = Math.max(s.boss ? 1 : 0, Math.min(1,d.pressure*.85),
        ({ Erkundung: .055, Spannungsaufbau: .33, Angriff: .69, Höhepunkt: .93, Erholung: .15 })[phase]);
      s.phase = phase;
      s.intensity += (target - s.intensity)*Math.min(1,dt*1.15);
    }
    function noise(a, r) {
      for (const e of s.enemies) {
        if (e.dead || dist(e,a) > r) continue;
        if (e.kind === 'trauernde' && e.rage < 1) {
          if (dist(e,a) < r*.55 && visible(e,a)) {
            e.rage = Math.min(1, e.rage+.095);
            if (a.id < 4) e.target = a.id;
          }
        } else mind(e).alert = true;
      }
    }

    function cancelAid(p) { mind(p).aid = null; p.progress = 0; }
    function stopReload(p) { mind(p).reload = 0; p.reload = 0; }
    function dismount(p) {
      if (p.mounted == null) return;
      const item = s.items.find(a=>a.id === p.mounted);
      if (item) item.user = null;
      p.mounted = null; p.heat = 0; p.overheat = false;
      loadout(p);
    }
    function select(p, slot) {
      if (!(slot >= 1 && slot <= 5) || !Number.isInteger(slot) || p.down && slot !== 2) return;
      if (slot === 3 && !p.throwable || slot === 4 && !p.kit || slot === 5 && !p.pills) return;
      dismount(p);
      if (p.slot === slot) return;
      stopReload(p); cancelAid(p);
      p.zoom = false; p.slot = slot;
      mind(p).cooldown = Math.max(.15, mind(p).cooldown);
      loadout(p);
      event('switch',p,{weapon:p.weapon});
    }
    function release(e, stun = .95) {
      if (e.victim == null) return;
      const p = heroes[e.victim];
      if (p.pinned === e.id) p.pinned = null;
      e.victim = null;
      const m = mind(e);
      m.stun = stun; m.special = 4;
      if (!e.dead) e.action = 'stun';
      event('release',p);
    }
    function breakGrip(p) {
      const e = s.enemies.find(a => a.id === p.pinned);
      if (e) release(e);
      p.pinned = null;
    }
    function fall(p) {
      dismount(p); stopReload(p); cancelAid(p); breakGrip(p);
      p.zoom = false; p.hp = p.temp = 0; p.speed = 0;
      if (p.down || p.downs >= 2) {
        p.down = false; p.dead = true; p.bleed = 0; p.light = false;
        p.hit = p.marked = p.flash = p.shove = p.attack = 0;
        event('dead',p); say(p.name + ' ist gefallen.',p,true);
      } else {
        p.down = true; p.downs++; p.bleed = 120;
        select(p, 2);
        event('down',p); say(p.name + ' braucht Hilfe!',p,true);
      }
    }
    function hurt(p, damage, source) {
      if (p.dead || mind(p).assist > 0) return;
      const n = damage*relief*(survival ? 1+Math.min(1.5,s.wave*.078) : 1);
      if (p.down) p.bleed = Math.max(0,p.bleed - n);
      else {
        p.hp = Math.max(0, p.hp - Math.max(0, n - p.temp));
        p.temp = Math.max(0, p.temp - n);
      }
      cancelAid(p);
      p.hit = .28; p.hurtYaw = bearing(p, source);
      mind(p).hurtAt = s.time;
      director.recent = Math.min(1, director.recent + n/105);
      event('hit',p,{source:source.id});
      if (p.down ? p.bleed <= 0 : !health(p)) fall(p);
    }
    function mark(a, radius) {
      let affected = false;
      for (const p of heroes) {
        if (p.dead || !close(a,p,radius) || !visible(a,p)) continue;
        p.marked = 7.5; affected = true;
      }
      if (affected && s.time-director.lastMarked > 10) {
        director.lastMarked = s.time;
        horde(6+difficulty,null,true);
        say('Die Flüssigkeit lockt sie an!', a, true);
      }
    }
    function damage(e, amount, owner, zone = 'body') {
      if (e.dead) return;
      const m = mind(e);
      if (e.kind === 'trauernde') { e.rage = 1; if (owner) e.target = owner.id; }
      m.alert = true;
      e.hp = Math.max(0,e.hp-amount);
      e.hit = .28; e.hitZone = zone;
      if (zone === 'leg') m.slow = 1.6;
      if (zone === 'arm' && e.victim != null && e.kind === 'faenger') release(e);
      if (e.hp <= 0) {
        e.dead = true; e.action = 'dead'; e.speed = 0; e.wind = 0;
        release(e);
        if (owner) {
          owner.kills++;
          if (zone === 'head') owner.headshots++;
        }
        if (e.kind === 'blaeh') { mark(e,4.3); event('burst',e); }
      } else if (e.kind === 'common' && (zone === 'leg' || amount > 34)) m.stun = .29;
    }

    // Flugkörper und Feuerflächen verwenden dieselbe Kollisionswelt wie Kugeln.
    const hazards = ['gas','fuel','extinguisher'];
    function projectile(kind, pos, owner, life, radius, velocity = {}) {
      const a = { id: counter++, kind, ...point(pos), yaw: 0, owner: owner?.id ?? -1,
        life, radius, vx: 0, vy: 0, vz: 0, ...velocity };
      s.projectiles.push(a);
      return a;
    }
    function ignite(a, owner, radius) {
      projectile('fire',ground(a),owner,8.8,radius);
      event('fire',a);
    }
    function explode(a, owner, radius, power) {
      event('explosion',a,{who:owner?.id});
      noise(a,38);
      for (const e of s.enemies) {
        const d = dist(a,e);
        if (e.dead || d > radius || !visible(a,e)) continue;
        damage(e,power*(1-d/(radius*1.15)),owner);
        shoveVector(e,bearing(a,e),e.kind==='koloss'?2:13);
      }
      for (const p of heroes) {
        const d = dist(a,p);
        if (!p.dead && d < radius*.68 && visible(a,p)) hurt(p,30*(1-d/radius),a);
      }
      for (const i of breakable) {
        const b = map.blocks[i];
        if (b.weak && !s.open[i] && wallDistance(a,b) < radius*.7) unlock(i,a);
      }
    }
    function removeItem(item) {
      const i = s.items.indexOf(item);
      if (i >= 0) s.items.splice(i,1);
    }
    function breakItem(item, owner) {
      removeItem(item);
      if (item.kind === 'alarm') {
        s.alarm = 11;
        event('alarm',item);
        noise(item,45); horde(9,null,true);
        say('Alarmanlage! Deckung suchen!',owner,true);
      } else if (item.kind === 'extinguisher') {
        projectile('foam',ground(item),owner,5.2,4.5);
        event('foam',item);
      } else if (item.kind === 'gas') explode(item,owner,6.7,340);
      else ignite(item,owner,4.1);
    }
    function toss(p) {
      const v = direction(p.yaw,p.pitch+.14), kind = p.throwable;
      projectile(kind,point(p,p.eye-.08),p,kind==='pipe'?4.6:3, .13, {vx:v.x*15,vy:v.y*15+2,vz:v.z*15});
      p.throwable = null; p.attack = .35;
      event('throw',p,{weapon:kind});
      select(p,1); mind(p).cooldown = .46;
    }
    function projectiles(dt) {
      for (const a of s.projectiles) {
        const owner = heroes[a.owner];
        a.life -= dt;
        if (a.kind === 'foam') {
          for (const fire of s.projectiles) if (fire.kind === 'fire' && dist(fire,a) < a.radius) fire.life = 0;
          for (const e of s.enemies) if (!e.dead && dist(e,a) < a.radius) mind(e).slow = 1.2;
          continue;
        }
        if (a.kind === 'fire') {
          if (a.life <= 0) continue;
          for (const e of s.enemies) if (!e.dead && close(a,e,a.radius) && visible(a,e)) damage(e,dt*85,owner);
          for (const p of heroes) {
            if (!p.dead && close(a,p,a.radius) && mind(p).hurtAt < s.time-.42 && visible(a,p)) hurt(p,4.5,a);
          }
          continue;
        }
        if (!a.landed) {
          const speed = Math.hypot(a.vx,a.vy,a.vz);
          const wall = nav.ray(a,{x:a.vx/speed,y:a.vy/speed,z:a.vz/speed},speed*dt+.08);
          if (!wall) {
            a.x+=a.vx*dt; a.y+=a.vy*dt; a.z+=a.vz*dt;
            a.vy-=dt*14; a.yaw+=dt*8;
          }
          const floor = map.floor(a.x,a.z);
          if (a.kind === 'rock') {
            const p = heroes.find(p=>!p.dead && dist(a,p)<.68 && a.y>p.y && a.y<p.y+1.9 && visible(a,p));
            if (p) { hurt(p,21,a); shoveVector(p,Math.atan2(a.vx,-a.vz),14); a.life=0; }
          }
          if (wall || a.y <= floor+.13) {
            a.landed = true;
            a.y = Math.max(floor+.12,a.y);
            if (a.kind === 'pipe') a.y=floor+.12;
            else a.life = 0;
          }
        }
        if (a.kind === 'pipe' && Math.floor((a.life+dt)*3) !== Math.floor(a.life*3)) event('beep',a);
        if (a.life <= 0) {
          if (a.kind === 'pipe') explode(a,owner,8.7,470);
          if (a.kind === 'molotov') { event('glass',a); ignite(a,owner,4); }
          if (a.kind === 'rock') event('impact',a,{mat:'stone'});
        }
      }
      s.projectiles = s.projectiles.filter(a=>a.life>0);
    }
    function traceTerrain(origin,dir,block) {
      // Jeder Kartenabschnitt ist entlang Z eben oder eine lineare Steigung.
      // Schnitt am Abschnittsende prüfen, dann die genaue Distanz auflösen.
      let limit=block?.distance ?? 110;
      let hit=block;
      for (const q of map.zones) {
        const slope=q.rise/q.d;
        const vertical=dir.y+slope*dir.z;
        if (vertical>=-1e-8) continue;
        const t=(q.y+slope*(q.front-origin.z)-origin.y)/vertical;
        if (t<0 || t>limit) continue;
        const z=origin.z+dir.z*t;
        if (z<q.back || z>q.front) continue;
        limit=t;
        hit={...offset(origin,dir,t),distance:t,block:{mat:q.surface}};
      }
      return hit;
    }
    function bullet(p, origin, dir, weapon, report) {
      const wall = traceTerrain(origin,dir,nav.ray(origin,dir,110));
      let limit = wall?.distance ?? 110, hit = null;
      for (const e of s.enemies) {
        if (e.dead) continue;
        const body = traceBody(origin,dir,e,limit);
        if (body) { hit = body; limit = body.distance; }
        if (e.victim != null && e.kind === 'faenger') {
          // Dünne, durchschiessbare Greifverbindung in 16-cm-Abschnitten.
          const victim = heroes[e.victim], length = dist(e,victim), n = Math.ceil(length/.16);
          for (let i=1; i<n; i++) {
            const f=i/n, t = ellipse(origin,dir,e.x+(victim.x-e.x)*f,
              e.y+1.54+(victim.y+1.12-e.y-1.54)*f,e.z+(victim.z-e.z)*f,.112,.112);
            if (t < limit) { hit = { tether:e }; limit = t; }
          }
        }
      }
      if (!p.bot) for (const a of s.items) {
        if (!hazards.includes(a.kind)) continue;
        const t=ellipse(origin,dir,a.x,a.y+.35,a.z,.27,.39);
        if (t < limit) { hit={item:a}; limit=t; }
      }
      if (hit?.tether) { release(hit.tether); return true; }
      if (hit?.item) { breakItem(hit.item,p); return true; }
      if (hit?.enemy) {
        const e = hit.enemy;
        const multiplier = { head: e.kind==='koloss' ? 1.55 : 2.9, body:1, arm:.68, leg:.61 }[hit.zone];
        const falloff = weapon.pellets>1 ? clamp(1-(limit-5)/24,.22,1) : clamp(1-(limit-22)/100,.52,1);
        damage(e,weapon.damage*multiplier*falloff,p,hit.zone);
        if (report) event('blood',offset(origin,dir,limit),{who:p.id,zone:hit.zone,target:e.id});
        return true;
      }
      if (wall) {
        const b = wall.block;
        if (b.alarm && !p.bot) {
          const alarm = s.items.find(a=>a.kind==='alarm' && dist(a,b)<3);
          if (alarm) breakItem(alarm,p);
        }
        if (b.weak && b.mat === 'glass') unlock(wall.index,p);
        if (report) event('impact',wall,{mat:b.mat,who:p.id});
      }
      return false;
    }
    function startReload(p) {
      const w = weapons[p.weapon], m = mind(p);
      if (!w || p.mounted != null || m.reload || p.mag >= w.mag || p.reserve === 0) return;
      p.zoom = false;
      m.reload = w.reload;
      p.reload = .001;
      event('reload',p,{weapon:p.weapon});
    }
    function reloading(p,dt) {
      const m = mind(p);
      if (m.reload <= 0) return;
      const w = weapons[p.weapon];
      m.reload -= dt;
      p.reload = clamp(1-m.reload/w.reload,.001,1);
      if (m.reload <= 0) {
        stopReload(p);
        if (p.slot === 2) p.side = w.mag;
        else {
          const count = Math.min(w.mag-p.loaded,p.stock,w.pellets>1?1:w.mag);
          p.stock -= count; p.loaded += count;
        }
        loadout(p);
        if (w.pellets > 1) startReload(p);
      }
    }
    function fire(p) {
      const m = mind(p), w = weapons[p.weapon];
      if (!w || m.cooldown > 0 || p.shove > .14 || p.overheat) return;
      if (m.reload && w.pellets > 1 && p.mag > 0) stopReload(p);
      if (m.reload) return;
      if (p.mag <= 0) { startReload(p); return; }
      if (p.mounted != null) {
        const item = s.items.find(a=>a.id===p.mounted);
        p.heat = item.heat = Math.min(1,p.heat+.014);
        if (p.heat >= 1) p.overheat = item.overheat = true;
      } else if (p.slot === 1) p.loaded--;
      else p.side--;
      p.shots++; p.flash = .085; p.attack = .22;
      m.cooldown = w.interval*(p.bot ? 1.64 : 1);
      loadout(p);
      event('shot',p,{weapon:p.weapon});
      noise(p,p.weapon==='pistol'?15:24);
      const spread = w.spread*(p.zoom?.18:p.crouch?.69:1)*(1+p.speed*.13) + (p.bot ? .019 : 0);
      const origin = point(p,p.eye);
      let hit = false;
      for (let n=0;n<w.pellets;n++) {
        const angle = random()*Math.PI*2, radius = Math.sqrt(random())*spread;
        const dir = direction(p.yaw+Math.cos(angle)*radius,p.pitch+Math.sin(angle)*radius);
        const contact = bullet(p,origin,dir,w,n===0 || !hit && n<3);
        hit = hit || contact;
      }
      if (hit) p.hits++;
    }
    function bash(p) {
      const m = mind(p);
      if (m.shove > 0 || p.mounted != null || p.down) return;
      p.shove=.35; m.shove=.72;
      event('shove',p);
      for (const q of heroes) {
        if (q !== p && q.pinned != null && close(p,q,2.15) && forward(p,q)>.12 && visible(p,q)) breakGrip(q);
      }
      for (const e of s.enemies) {
        if (e.dead || !close(p,e,2.12) || forward(p,e)<.2 || !visible(p,e)) continue;
        if (e.kind === 'koloss') continue;
        release(e);
        const b = mind(e);
        b.stun = e.kind === 'trauernde' ? .13 : 1.24;
        e.wind = 0; e.action = 'stun';
        shoveVector(e,bearing(p,e),e.kind === 'trauernde'?2:14);
        damage(e,10,p);
      }
    }

    function canTake(p,item) {
      const k = item.kind;
      if (primary.includes(k)) return p.primary !== k || p.stock < (item.stock ?? weapons[k].reserve);
      if (k === 'dual' || k === 'pistol') return !p.dual;
      if (k === 'kit' || k === 'pills') return !p[k];
      if (k === 'ammo') return p.stock < weapons[p.primary].reserve;
      if (k === 'pipe' || k === 'molotov') return p.throwable !== k;
      if (k === 'rescue') return heroes.some(a=>a.dead);
      return k === 'turret' && item.user == null;
    }
    function take(p,a) {
      if (!canTake(p,a) || !s.items.includes(a)) return;
      const kind = a.kind;
      stopReload(p); cancelAid(p);
      if (primary.includes(kind)) {
        if (p.primary !== kind) s.items.push({id:counter++, kind:p.primary, ...ground(p), yaw:p.yaw, loaded:p.loaded, stock:p.stock});
        p.loaded = a.loaded ?? weapons[kind].mag;
        p.stock = a.stock ?? weapons[kind].reserve;
        p.primary = kind; p.zoom = false; select(p,1);
      } else if (kind === 'dual' || kind === 'pistol') {
        p.dual = true; p.side += weapons.pistol.mag;
        select(p,2);
      } else if (kind === 'ammo') p.stock = weapons[p.primary].reserve;
      else if (kind === 'pipe' || kind === 'molotov') {
        if (p.throwable) s.items.push({ id:counter++, kind:p.throwable, ...ground(p), yaw:p.yaw });
        p.throwable = kind;
      } else if (kind === 'rescue') {
        const ally = heroes.find(q=>q.dead && !q.bot) || heroes.find(q=>q.dead);
        Object.assign(ally,ground(a),{dead:false,down:false,critical:false,bleed:0,hp:45,temp:0,downs:0,death:0});
        mind(ally).assist=2; p.revives++;
        select(ally,1); event('revive',ally); say(ally.name+' ist wieder dabei.',p,true);
      } else if (kind === 'turret') {
        a.user = p.id; a.heat = a.heat || 0; p.mounted = a.id;
        const back = offset(a,direction(a.yaw),-.68);
        if (nav.free(back.x,back.z) && visible(p,back)) Object.assign(p,ground(back));
        p.lift=0; mind(p).airborne=false; mind(p).vy=0;
        p.heat = a.heat; p.overheat = !!a.overheat;
        p.zoom = false; p.yaw = a.yaw; p.pitch = 0;
      } else p[kind] = true;
      if (!['ammo','turret'].includes(kind)) removeItem(a);
      loadout(p);
      event('pickup',p,{weapon:kind});
    }
    function finish(status) {
      if (s.status !== 'playing') return;
      s.status = status;
      if (status === 'won' && Number.isInteger(exit.doorIndex)) {
        delete s.open[exit.doorIndex]; nav.invalidate(); event('door',exit);
      }
      event(status === 'won' ? 'victory' : 'loss',heroes[0]);
    }
    function taskStart(p) {
      const task = map.tasks[s.stage];
      if (!task || s.defend || survival) return;
      s.defend = task.seconds;
      event('task',task,{ text:task.label, who:p.id });
      const last = finale && s.stage === map.tasks.length-1;
      horde((last?10:5)+difficulty*2, task.kind==='vent' ? 'blaeh' : task.kind==='bridge' ? 'faenger' : null);
      if (last) {
        director.scripted = [
          {at:s.time+s.defend*.35, count:9+difficulty*2, kind:level===7?'faenger':'springer'},
          {at:s.time+s.defend*.67, count:6+difficulty*2, kind:'koloss'}
        ];
        say('Haltet die Stellung bis zur Rettung!',p,true);
      } else say('Das hören sie. Sichert den Zugang!',p,true);
    }
    function mission(dt) {
      if (survival) {
        s.objective = s.wave ? (s.boss ? 'Koloss abwehren' : s.phase==='Erholung' ? 'Vorräte auffüllen' : 'Stellung halten') : 'Stellung beziehen · '+Math.max(0,Math.ceil(6-s.time))+' s';
        return;
      }
      if (s.defend>0) {
        s.defend = Math.max(0,s.defend-dt);
        const task = map.tasks[s.stage];
        if (s.defend<=0) {
          s.stage++;
          nav.invalidate();
          event('door',task);
          if (task.kind === 'vent') for (const a of s.projectiles) if (a.kind === 'fire' && a.life > 30) a.life=.8;
          say(finale && s.stage === map.tasks.length ? 'Rettung bereit! Zusammen einsteigen!' : 'Der Weg ist frei!',heroes.find(active),true);
        } else {
          const action = task.kind === 'bridge' ? 'Brückenkopf halten' : task.kind === 'lift' ? 'Auf den Lift warten' :
            task.kind === 'vent' ? 'Lüftung sichern' : task.kind === 'radio' ? 'Gleise verteidigen' :
            task.kind === 'signal' ? 'Landefläche sichern' : task.kind === 'gondola' ? 'Gondelhalle halten' : 'Stellung halten';
          s.objective = action+' · '+Math.ceil(s.defend)+' s';
          return;
        }
      }
      const task = map.tasks[s.stage];
      const alive = heroes.filter(p=>!p.dead);
      const arrived = alive.filter(isInside).length;
      s.objective = task ? task.label : (finale ? exit.label : 'Schutzraum erreichen')+' · '+arrived+'/'+alive.length;
    }
    function nextUse(p) {
      if (p.down || p.dead || p.pinned != null) return null;
      if (p.mounted != null) return { label:'MG verlassen', run:()=>dismount(p) };
      const down = heroes.find(q=>q.down && q.pinned==null && close(p,q,2.18) && visible(p,q));
      if (down) return { label:down.name+' aufhelfen', aid:down };
      const task = map.tasks[s.stage];
      if (!survival && !s.defend) {
        if (task && close(p,ground(task),2.7) && visible(p,task)) return { label:task.label, run:()=>taskStart(p) };
        if (!task && isInside(p)) {
          const waiting = heroes.find(q=>!q.dead && (!isInside(q) || q.pinned!=null || q.down));
          if (!waiting) return { label:exit.label, run:()=>finish('won') };
        }
      }
      const door = nearDoor(p,2);
      if (door !== -1) return { label:'Tür öffnen',run:()=>unlock(door,p) };
      let best = 3.3, item;
      for (const a of s.items) {
        if (!close(p,a,2.08) || !canTake(p,a) || !visible(p,a)) continue;
        const value = dist(p,a) - forward(p,a)*.87;
        if (value < best) { best=value; item=a; }
      }
      if (item) return { label:weapons[item.kind]?.name || labels[item.kind],run:()=>take(p,item) };
      if (!survival && !task && isInside(p)) return { wait: 'Auf das Team warten' };
      return null;
    }
    function allyForKit(p) {
      return heroes.filter(q=>q!==p && active(q) && q.hp < 100 && close(p,q,2.35) && forward(p,q)>.68 && visible(p,q))
        .sort((a,b)=>forward(p,b)-forward(p,a))[0];
    }
    function help(p,q,revive,dt) {
      const m = mind(p);
      if (p.hit>0 || !active(p) || q.dead || q.pinned!=null || q.down!==revive || !close(p,q,2.4) ||
          p!==q && !visible(p,q) || !revive && (!p.kit || q.hp>=100)) {
        cancelAid(p); return;
      }
      if (m.aid !== q) { stopReload(p); p.progress=0; m.aid=q; }
      p.progress = Math.min(1,p.progress + dt/(revive ? 3.1 : 3.75));
      p.prompt = revive ? q.name+' aufhelfen' : q===p ? 'Verband anlegen' : q.name+' versorgen';
      if (p.progress >= 1) {
        if (revive) {
          q.down = false; q.bleed = 0; q.hp=1; q.temp=34;
          mind(q).assist=1.8; p.revives++;
          event('revive',q,{ helper:p.id });
        } else {
          q.hp = Math.min(100,q.hp+Math.ceil((100-q.hp)*.85)); q.downs=0; q.temp=0;
          p.kit=false; event('heal',q,{helper:p.id}); select(p,1);
        }
        cancelAid(p);
      }
    }
    function pills(p) {
      if (!p.pills || health(p)>=100) return;
      p.temp = Math.min(100-p.hp,p.temp+49); p.pills=false;
      event('heal',p,{weapon:'pills'}); select(p,1);
    }
    function player(p,input,dt) {
      const m=mind(p), prev=m.prev;
      m.prev={...input};
      const pressed = key => input[key] && !prev[key];
      p.yaw = finite(input.yaw,p.yaw)%(Math.PI*2);
      p.pitch = clamp(finite(input.pitch,p.pitch),-1.48,1.48);
      if (p.pinned!=null) { p.prompt='Festgehalten · Hilfe nötig'; return; }
      if (pressed('light')) p.light=!p.light;
      if (input.slot && input.slot!==prev.slot) select(p,input.slot);
      if (pressed('zoom') && p.weapon==='mini') p.zoom=!p.zoom;
      if (p.mounted!=null) {
        const item = s.items.find(a=>a.id===p.mounted);
        p.yaw = item.yaw+clamp(delta(p.yaw,item.yaw),-1.14,1.14);
        p.pitch = clamp(p.pitch,-.45,.55);
      }
      if (!p.down && p.mounted==null) {
        p.crouch=!!input.crouch;
        const f=clamp(finite(input.forward),-1,1), r=clamp(finite(input.right),-1,1);
        const speed=(health(p)<30 ? 2.28 : 4.85)*(p.crouch?.5:p.zoom?.55:1)*(m.aid?.14:1);
        const stride=dt*speed/Math.max(1,Math.hypot(f,r));
        if (pressed('jump') && !m.airborne && !m.aid) { m.vy=5.9; m.airborne=true; }
        walk(p,(f*Math.sin(p.yaw)+r*Math.cos(p.yaw))*stride,(-f*Math.cos(p.yaw)+r*Math.sin(p.yaw))*stride);
        const ground = map.floor(p.x,p.z);
        p.lift = (p.lift || 0)+m.vy*dt;
        let top = 0;
        if (p.lift > .3) for (const i of breakable) {
          const b = map.blocks[i];
          if (!b.low || s.open[i] || wallDistance(p,b)>=.32 || ground+p.lift+.18<b.y+b.h) continue;
          if (b.weak && b.mat==='glass') unlock(i,p);
          else top=Math.max(top,b.y+b.h-ground);
        }
        if (p.lift<=top) { p.lift=top; m.vy=0; m.airborne=false; }
        else { m.vy -= 15*dt; m.airborne=true; }
        p.y=ground+p.lift;
      }
      const use=nextUse(p);
      if (p.down) p.prompt='Am Boden · Pistole verfügbar';
      else if (use) p.prompt=use.wait || (use.aid?'E halten · ':'E · ')+use.label;
      else if (p.slot===4) p.prompt=allyForKit(p)?'Feuer · Mich heilen   |   Stoss · Team heilen':'Feuer halten · Mich heilen';
      else if (p.slot===5 || p.slot===3) p.prompt=p.slot===5?'Feuer · Tabletten nehmen':'Feuer · Werfen';
      if (input.use && use?.aid) { help(p,use.aid,true,dt); return; }
      if (pressed('use') && use?.run) { use.run(); return; }
      if (p.mounted==null && p.slot===4 && (input.fire || input.shove)) {
        const q=input.shove?allyForKit(p):p;
        if (q) { help(p,q,false,dt); return; }
      }
      cancelAid(p);
      if (input.shove) { bash(p); return; }
      if (input.reload) startReload(p);
      // Einen bereits beim Ziehen der Waffe gehaltenen Abzug einmal auslösen.
      // Loslassen, Waffenwechsel und eine neue Aktion verwerfen die Eingabe.
      if (!input.fire || m.triggerWeapon !== p.weapon) m.triggerUntil = 0;
      if (pressed('fire') && weapons[p.weapon] && !weapons[p.weapon].automatic && m.cooldown > 0 && m.cooldown <= .16) {
        m.triggerUntil = s.time + .18;
        m.triggerWeapon = p.weapon;
      }
      const ready = m.triggerUntil > s.time && m.cooldown <= 0;
      if (input.fire && (pressed('fire') || ready || weapons[p.weapon]?.automatic)) {
        if (ready) m.triggerUntil = 0;
        if (p.slot===3 && p.throwable && p.mounted==null) toss(p);
        else if (p.slot===5 && p.mounted==null) pills(p);
        else fire(p);
      }
    }

    // Wege werden pro Figur kurz gespeichert. Das Nachsteuern und die
    // Abstandskorrektur laufen mit jedem Simulationsschritt.
    function steer(a, goal, speed, dt, radius = .5) {
      const m = mind(a), d = dist(a,goal);
      if (d < radius && visible(a,goal)) return;
      const door=nearDoor(a,1.36);
      if (door>=0) {
        if (a.id<4) unlock(door,a);
        else {
          m.smashing+=dt; a.action='attack'; a.attack=.33;
          if (m.smashing>.85 || a.kind==='koloss') { unlock(door,a); m.smashing=0; m.pathAt=0; }
          return;
        }
      }
      if (m.pathAt <= s.time) {
        m.pathAt = s.time + .22 + random()*.16;
        m.path = nav.next(a,goal);
        if (!m.path) m.pathAt = s.time + 1.24;
      }
      if (!m.path) return;
      const left = dist(a,m.path);
      if (left < .12) { m.pathAt=0; return; }
      const yaw=bearing(a,m.path);
      if (a.id>=4 || !m.focus) a.yaw+=clamp(delta(yaw,a.yaw),-dt*8.5,dt*8.5);
      const step=Math.min(left,speed*dt);
      let u=0, v=0;
      const group = a.id < 4 ? heroes : s.enemies;
      for (const q of group) {
        if (q===a || q.dead || Math.abs(q.y-a.y)>1.4) continue;
        const x=a.x-q.x, z=a.z-q.z, d2=x*x+z*z;
        if (d2 > .72 || d2 < .000001) continue;
        const sep=Math.sqrt(d2), pressure = (.85-sep)/sep;
        u+=x*pressure; v+=z*pressure;
      }
      const travelled = walk(a, (Math.sin(yaw)+clamp(u,-.74,.74))*step, (-Math.cos(yaw)+clamp(v,-.74,.74))*step);
      if (travelled<step*.2) {
        m.blocked+=dt;
        if (m.blocked>.26) {
          m.pathAt=0; m.blocked=0;
          walk(a,Math.sin(yaw)*step, -Math.cos(yaw)*step);
        }
      } else m.blocked=0;
    }
    function closestThreat(p) {
      let target=null, best=Infinity;
      for (const e of s.enemies) {
        const d=dist(p,e);
        if (e.dead || d>30 || e.kind==='trauernde' && e.rage<1 || !mind(e).alert && d>8) continue;
        const danger = e.victim!=null ? -60 : e.kind==='common' ? 0 : e.kind==='koloss' ? -3 : -7;
        const score=d+danger;
        if (score<best && visible(p,e)) { target=e; best=score; }
      }
      return target;
    }
    function bot(p,dt) {
      const m=mind(p);
      if (p.pinned!=null) return;
      const team = heroes.filter(q=>q!==p && !q.dead);
      const leader = team.find(q=>!q.bot && active(q)) || team.find(q=>!q.bot) || team.find(active);
      const pinned = team.find(q=>q.pinned!=null);
      const down = team.find(q=>q.down && q.pinned==null);
      if (s.time >= m.botAt || pinned || m.target?.dead) {
        m.botAt=s.time+.13+random()*.14;
        const enemy=closestThreat(p);
        if (m.target!==enemy) {
          m.focus=enemy ? s.time+(pinned?.1:.26+random()*.18) : 0;
          m.target=enemy;
          if (enemy && enemy.kind!=='common' && mind(enemy).notice==null) {
            mind(enemy).notice=s.time;
            say(names[p.id]+': '+types[enemy.kind].name+'!',p);
          }
        }
      }
      const target=m.target;
      const danger=target ? dist(p,target) : Infinity;
      if (!p.down) {
        const rescuers=heroes.filter(q=>active(q) && q.bot);
        const responder = down && rescuers.sort((a,b)=>dist(a,down)-dist(b,down))[0];
        if (pinned && close(p,pinned,2) && visible(p,pinned)) {
          p.yaw=bearing(p,pinned); bash(p); return;
        }
        if (!pinned && p===responder && close(p,down,1.9) && visible(p,down) && (danger>1.65 || m.aid)) {
          p.yaw=bearing(p,down); help(p,down,true,dt); return;
        }
        if (!pinned && !down && danger>7 && m.hurtAt<s.time-1.2) {
          if (!p.kit && p.pills && health(p)<30) pills(p);
          const patient = heroes.filter(q=>active(q) && health(q)<40 && close(p,q,2.15) && visible(p,q))
            .sort((a,b)=>health(a)-health(b))[0];
          if (p.kit && patient && !heroes.some(q=>q!==p && mind(q).aid===patient)) {
            select(p,4); help(p,patient,false,dt); return;
          }
        }
        cancelAid(p);
        if (p.slot>2) select(p,1);
        if (p.slot===1 && !p.stock && !p.loaded) select(p,2);
        if (p.slot===2 && (p.stock || p.loaded)) select(p,1);
        if (danger>3) {
          const supply = s.items.find(a=>close(p,a,1.52) && visible(p,a) && canTake(p,a) &&
            (a.kind==='ammo' || a.kind==='rescue' || a.kind==='kit' && !p.kit || a.kind==='pills' && health(p)<55 ||
              ['m16','auto','mini'].includes(a.kind) && ['uzi','pump'].includes(p.primary) && !humanPlayers().some(q=>dist(q,a)<3)));
          if (supply) take(p,supply);
        }
        let goal=null, gap=1.02;
        if (pinned) goal=pinned;
        else if (p===responder) goal=down;
        else if (leader) {
          if (!survival && isInside(leader) && s.stage===map.tasks.length) {
            goal={x:exit.x+[-1.25,1.25,-1.25,1.25][p.id], z:exit.z+(p.id<2?-.9:.9)};
            gap=.62;
          } else {
            const tight = s.intensity>.54;
            const side = [-1.42,1.42,-.78,.78][p.id] * (tight ? 1.52 : 1);
            const back = p.id<2 ? 1.35 : 2.43;
            const x=leader.x+Math.cos(leader.yaw)*side-Math.sin(leader.yaw)*back;
            const z=leader.z+Math.sin(leader.yaw)*side+Math.cos(leader.yaw)*back;
            goal=nav.free(x,z) && visible(leader,{x,z}) ? {x,z} : leader;
            if (goal===leader) gap=1.5;
            if (!target && !p.stock) goal=s.items.find(a=>a.kind==='ammo' && dist(a,p)<6 && visible(p,a)) || goal;
          }
        }
        if (!leader || leader.dead || heroes.some(q=>!q.bot && q.dead)) {
          const rescue=s.items.find(a=>a.kind==='rescue');
          if (rescue && (!humanPlayers().length || dist(rescue,p)<17)) {
            goal=rescue;
            if (close(p,rescue,1.65) && visible(p,rescue)) take(p,rescue);
          }
        }
        if (goal) {
          const speed = health(p)<30 ? 3.45 : dist(goal,p)>5 ? 5.65 : 4.5;
          steer(p,goal,speed,dt,gap);
        }
      }
      if (target && !target.dead) {
        const aim = target.y+types[target.kind].height*(p.id===2?.77:.71);
        p.yaw=bearing(p,target); p.pitch=Math.atan2(aim-p.y-p.eye,Math.max(.01,danger));
        if (danger<1.6 && target.kind!=='koloss') bash(p);
        if (s.time>=m.focus && visible(p,target)) fire(p);
      } else if (p.mag < weapons[p.weapon]?.mag*.72) startReload(p);
    }

    function heroTick(p,dt,input) {
      const m = mind(p);
      if (p.dead) { p.death+=dt; p.prompt='Gefallen · Schutzkammer nötig'; return; }
      const x=p.x, z=p.z;
      p.prompt='';
      for (const k of ['flash','attack','hit','marked','shove']) countdown(p,k,dt);
      for (const k of ['cooldown','shove','assist']) countdown(m,k,dt);
      if (p.down) {
        p.bleed-=dt*3.8;
        if (p.bleed <= 0) { fall(p); return; }
      } else p.temp = Math.max(0,p.temp-dt*.245);
      p.critical = p.downs>=2 && !p.down;
      p.eye=p.down || p.pinned!=null ? .62 : (p.id===3 ? 1.42 : 1.62) - (p.crouch?.48:0);
      reloading(p,dt);
      impulse(p,dt);
      if (p.bot) bot(p,dt); else player(p,input || {},dt);
      p.speed=Math.min(9,Math.hypot(p.x-x,p.z-z)/dt);
      loadout(p);
    }
    function chooseTarget(e) {
      let best=Infinity, pick=null;
      for (const p of heroes) {
        if (p.dead) continue;
        const d = dist(e,p), sees = visible(e,p);
        const value = d + (p.down ? 10 : p.pinned!=null ? 15 : 0) - (p.marked && e.kind==='common' ? 12 : 0) +
          (sees ? 0 : 6) - (e.target===p.id?1.75:0);
        if (value<best) { pick=p; best=value; }
      }
      return pick;
    }
    function warn(e) {
      event('warn',e,{enemy:e.kind});
    }
    function grab(e,p) {
      if (!active(p) || mind(p).assist > 0) return;
      e.action='grab'; e.victim=p.id; e.attack=.4;
      p.pinned=e.id;
      cancelAid(p); dismount(p); stopReload(p);
      p.zoom=false;
      mind(e).cooldown=.54;
      event('grab',e,{enemy:e.kind,target:p.id});
      say(p.name+' befreien!',p,true);
    }
    function windUp(e,kind,duration) {
      e.wind=duration; e.action='wind'; mind(e).winding=kind;
      if (kind!=='melee' || e.kind!=='common') warn(e);
    }
    function launch(e,p,kind) {
      const m=mind(e), d=dist(e,p);
      e.action='attack'; e.attack=.42;
      m.cooldown=.98+random()*.39;
      if (kind==='melee') {
        if (d < (e.kind==='koloss' ? 2.65 : 1.77) && Math.abs(p.y-e.y)<1.6 && visible(e,p)) {
          hurt(p,types[e.kind].damage,e);
          if (e.kind==='koloss') shoveVector(p,bearing(e,p),22);
        }
      } else if (kind==='leap') {
        m.jumpFrom=point(e); m.jumpTo=point(p); e.leap=.001;
        m.special=4; e.action='leap';
      } else if (kind==='pull') {
        if (d<16 && visible(e,p)) grab(e,p);
        m.special=5;
      } else if (kind==='spray') {
        mark(e,5.5); event('burst',e); m.special=8;
      } else if (kind==='rock') {
        const flight = clamp(d/13,.45,1.5);
        e.action='throw';
        projectile('rock',point(e,2),e,flight+.6,.32,{
          vx:(p.x-e.x)/flight, vz:(p.z-e.z)/flight, vy:(p.y+.91-e.y-2)/flight+7*flight
        });
        event('throw',e,{weapon:'rock'}); m.special=5.2;
      }
    }
    function tryVault(e,goal) {
      if (e.kind==='koloss' || e.kind==='blaeh' || dist(e,goal)<2.7) return false;
      const m=mind(e), dir=direction(bearing(e,goal));
      const low=nav.ray(point(e,.68),dir,1.08);
      if (!low?.block.low || low.block.h>1.35 || nav.ray(point(e,1.6),dir,2.8)) return false;
      for (let r=1.1;r<=3.1;r+=.2) {
        const land=offset(e,dir,r);
        if (wallDistance(land,low.block)<.37 || (land.x-low.x)*dir.x+(land.z-low.z)*dir.z<.5) continue;
        if (!nav.free(land.x,land.z) || Math.abs(map.floor(land.x,land.z)-e.y)>.4) continue;
        if (low.block.mat==='glass' && low.block.weak) unlock(low.index,e);
        m.jumpFrom=point(e); m.jumpTo=ground(land); e.climb=.001;
        e.action='climb'; return true;
      }
      return false;
    }
    function airborne(e,dt) {
      const m=mind(e), key=e.leap?'leap':'climb';
      const t = e[key] = Math.min(1,e[key]+dt/(e.leap?.55:.76));
      const a=m.jumpFrom,b=m.jumpTo;
      const x=a.x+(b.x-a.x)*t, z=a.z+(b.z-a.z)*t;
      if (e.leap) walk(e,x-e.x,z-e.z);
      else { e.x=x; e.z=z; }
      e.y=a.y+(b.y-a.y)*t+Math.sin(t*Math.PI)*(e.leap?1.16:1.36);
      if (t>=1) {
        e.y=map.floor(e.x,e.z);
        if (e.leap) {
          const p=heroes[e.target];
          if (p && close(e,p,1.7) && visible(e,p)) grab(e,p);
        }
        e[key]=0;
      }
    }

    function infected(e,dt) {
      const m=mind(e);
      for (const k of ['hit','attack']) countdown(e,k,dt);
      for (const k of ['stun','slow','cooldown','special','voice','idle','lock']) countdown(m,k,dt);
      if (e.leap || e.climb) { airborne(e,dt); return; }
      impulse(e,dt);
      if (m.stun>0) { e.action='stun'; e.wind=0; return; }
      if (e.victim!=null) {
        const p=heroes[e.victim];
        if (p.dead || p.pinned!==e.id || !visible(e,p)) { release(e); return; }
        e.yaw=bearing(e,p); e.action='grab';
        if (e.kind==='faenger' && dist(e,p)>1.1) {
          walk(p,-Math.sin(e.yaw)*dt*2.6,Math.cos(e.yaw)*dt*2.6);
        }
        if (m.cooldown<=0) { hurt(p,types[e.kind].damage,e); m.cooldown=.83; e.attack=.42; }
        return;
      }
      let p=e.target!=null ? heroes[e.target] : null;
      if (!p || p.dead || !m.lock && !e.wind && e.kind!=='trauernde') {
        p=chooseTarget(e);
        if (!p) return;
        e.target=p.id; m.lock=.37+random()*.26;
      }
      let d=dist(e,p);
      if (e.kind==='trauernde' && e.rage<1) {
        let provocation=0;
        for (const q of heroes) {
          if (q.dead || dist(e,q)>14 || !visible(e,q)) continue;
          const r=dist(e,q);
          const attention=(q.light && forward(q,e)>.93?.43:0) + (r<2.6?1.25:r<5?.33:0);
          if (attention>provocation) { provocation=attention; e.target=q.id; }
        }
        e.rage=clamp(e.rage+dt*(provocation || -.04),0,1);
        e.action='idle';
        if (m.voice<=0) { warn(e); m.voice=4.3-e.rage*3; }
        if (e.rage<1) return;
        warn(e); m.alert=true;
      }
      if (e.kind==='trauernde' && e.rage>=1) m.alert=true;
      const sees=d<32 && visible(e,p);
      if (!m.alert) {
        if (d<1.6 || sees && d < (p.light?14:9.4) || p.marked>0 && d<23) {
          m.alert=true; m.stun=.24; e.action='hit'; warn(e);
        } else {
          if (!m.idle) { m.idle=3+random()*4; m.direction=random()*6.28; }
          if (m.idle>4.8 && d<27) {
            e.action='walk'; e.yaw=m.direction;
            walk(e,Math.sin(e.yaw)*dt*.58,-Math.cos(e.yaw)*dt*.58);
          } else e.action='idle';
        }
        return;
      }
      if (e.wind>0) {
        countdown(e,'wind',dt);
        if (!e.wind) launch(e,p,m.winding);
        return;
      }
      if (m.voice<=0 && d<25) { warn(e); m.voice=5+random()*8; }
      if (e.kind==='koloss') {
        for (const i of breakable) {
          const b=map.blocks[i];
          if (!s.open[i] && b.weak && wallDistance(e,b)<1.3) unlock(i,e);
        }
      }
      if (e.kind==='common') {
        const lure=s.projectiles.find(a=>a.kind==='pipe' && dist(e,a)<29);
        if (lure) { e.action='hunt'; steer(e,lure,4.8,dt,.6); return; }
      }
      if (sees && !m.special && active(p)) {
        e.yaw=bearing(e,p);
        if (e.kind==='springer' && d>=2.6 && d<10) return windUp(e,'leap',.46);
        if (e.kind==='faenger' && d>1.5 && d<14.5) return windUp(e,'pull',.67);
        if (e.kind==='blaeh' && d<4.6) return windUp(e,'spray',.48);
        if (e.kind==='koloss' && d>5 && d<22) return windUp(e,'rock',.89);
      }
      const range=e.kind==='koloss'?2.15:1.24;
      if (sees && d<range && Math.abs(p.y-e.y)<1.6) {
        e.yaw=bearing(e,p);
        if (m.cooldown<=0) windUp(e,'melee',e.kind==='koloss'?.55:.265);
        return;
      }
      if (sees && tryVault(e,p)) return;
      e.action='hunt';
      const speed=types[e.kind].speed*m.pace*(m.slow?.5:1)*(survival ? 1+Math.min(.38,s.wave*.024) : 1);
      steer(e,p,speed,dt,range*.68);
    }
    // Bei einem ausgeschiedenen Solospieler laufen die Bots zur Rettung.
    // Eine verbrauchte oder hinter einer verriegelten Sperre unerreichbare
    // Kammer darf niemanden endlos im Zuschauermodus zurücklassen.
    let retryRescue=0;
    function possibleRescue() {
      if (humanPlayers().length || !heroes.some(p=>!p.bot)) return true;
      if (retryRescue>s.time) return true;
      retryRescue=s.time+1;
      const closet=s.items.find(a=>a.kind==='rescue');
      return !!closet && heroes.some(p=>active(p) && (dist(p,closet)<1.7 || nav.next(p,closet)));
    }
    function tick(dt,inputs) {
      s.time+=dt;
      countdown(s,'alarm',dt);
      for (const a of s.items) {
        if (a.kind!=='turret') continue;
        if (a.heat>0) a.heat=Math.max(0,a.heat-dt*(a.overheat?.148:.066));
        if (a.heat<.12) a.overheat=false;
        if (a.user!=null) { heroes[a.user].heat=a.heat||0; heroes[a.user].overheat=!!a.overheat; }
      }
      for (const p of heroes) {
        heroTick(p,dt,inputs[p.id]);
        if (s.status!=='playing') return;
      }
      projectiles(dt);
      for (const e of s.enemies) {
        if (e.dead) { e.death+=dt; continue; }
        const x=e.x,z=e.z;
        infected(e,dt);
        e.speed=Math.min(10,Math.hypot(e.x-x,e.z-z)/dt);
      }
      s.enemies=s.enemies.filter(e=>!e.dead || e.death<2.2);
      if (!heroes.some(active) || !possibleRescue()) { finish('lost'); return; }
      mission(dt);
      direct(dt);
    }
    function step(dt,inputs={}) {
      const total=clamp(finite(dt),0,.25);
      const count=Math.ceil(total*30);
      for (let i=0;i<count && s.status==='playing';i++) tick(total/count,inputs);
      return s;
    }
    populate();
    mission(0);
    return { map,nav,state:s,step,setHumans,carry:carryOver };
  }
  L4.game=game;
})(globalThis.L4=globalThis.L4||{});
