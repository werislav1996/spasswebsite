'use strict';
// Unreal Tedament · Alle Waffen benutzen dieselben Sichtstrahlen und Geschosse, auch bei Bots.
(() => {
  const M = (globalThis.MIA ||= {});
  const gun = (name, primary, alt, color, ammo, max) => ({ name, primary, alt, color, ammo, max });
  const weapons = (M.weapons = [
    gun(
      'Impulshammer',
      'Kolben spannen, loslassen. Gegen den Boden für den Impulssprung.',
      'Druckwelle schleudert Gegner und Geschosse zurück.',
      0xffba52,
      0,
      0,
    ),
    gun(
      'Kreissäge',
      'Rotor anlaufen lassen und an den Gegner halten.',
      'Ein kurzer Satz nach vorn mit quer geführtem Sägeblatt.',
      0xff7c3c,
      60,
      180,
    ),
    gun(
      'Kampfpistole',
      'Präzise Einzelschüsse. Zweiter Fund für zwei Pistolen.',
      'Schnelles Feuer aus der Hüfte mit grösserer Streuung.',
      0xffdf8c,
      24,
      180,
    ),
    gun(
      'Biowerfer',
      'Haftende Ladung mit Zeitzünder. Auch als Falle brauchbar.',
      'Halten und loslassen. Die grosse Ladung zerfällt beim Aufprall.',
      0x91ff37,
      12,
      52,
    ),
    gun(
      'Schockgewehr',
      'Präzisionsstrahl. Eine fliegende Schockkugel treffen und sprengen.',
      'Langsame Energiekugel. Mit dem Primärstrahl kombinieren.',
      0xc486ff,
      15,
      72,
    ),
    gun(
      'Fusion Link',
      'Schnelle Plasmastösse. Jeder verbundene Partner verstärkt deinen Schaden um 50 % (max. zwei).',
      'Energiestrom bis 17 m. Trifft Gegner oder verstärkt die Fusion Link eines Teammitglieds.',
      0x38ffda,
      50,
      240,
    ),
    gun(
      'Scheibenwerfer',
      'Stahlscheiben prallen bis zu viermal ab. Rückweg beachten!',
      'Explosivscheibe mit Druckwelle beim ersten Aufschlag.',
      0x8ecfff,
      16,
      80,
    ),
    gun(
      'Minigun',
      'Kontrollierte Salve. Mit der Drehzahl steigt die Kadenz.',
      'Maximale Drehzahl und breiter Streukegel.',
      0xffbe54,
      80,
      320,
    ),
    gun(
      'Splitterkanone',
      'Fächer aus abprallenden Stahlsplittern.',
      'Im Bogen geschossene Granate setzt beim Einschlag Splitter frei.',
      0xff9339,
      10,
      50,
    ),
    gun(
      'Raketenwerfer',
      'Halten für bis zu sechs Raketen. Beim Laden rechts für ein enges Bündel. Ziel im Visier halten zur Aufschaltung.',
      'Abprallende Granate mit Zeitzünder.',
      0xff5435,
      8,
      48,
    ),
    gun(
      'Scharfschützengewehr',
      'Durchschlagender Präzisionsschuss. Kopftreffer sind tödlich.',
      'Für 2–7× Zoom halten. Erneut drücken, um auszuzoomen.',
      0xfff4bf,
      10,
      48,
    ),
    gun(
      'Supernova',
      'Strategischer Sprengkopf. Vor dem Abschuss Deckung einplanen.',
      'Mit der Kamera lenken, links zünden. Kann abgeschossen werden.',
      0x55ffff,
      1,
      1,
    ),
    gun(
      'Phasensender',
      'Sprungmodul werfen. Gegner können es zerstören.',
      'Zum Modul springen. Eine getragene Dose bleibt zurück.',
      0x4eafff,
      0,
      0,
    ),
  ]);
  const rnd = (g) => (g.rng ? g.rng() : Math.random());
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const eye = (a) => ({ x: a.x, y: a.y + 1.6, z: a.z });
  const body = (a) => ({ x: a.x, y: a.y + 1, z: a.z });
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  const ally = (a, b) => a.team !== -1 && a.team === b.team;
  function dir(yaw, pitch) {
    return { x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw) * Math.cos(pitch) };
  }
  function norm(x, y, z) {
    const d = Math.hypot(x, y, z) || 1;
    return { x: x / d, y: y / d, z: z / d };
  }
  function along(p, d, t) {
    return { x: p.x + d.x * t, y: p.y + d.y * t, z: p.z + d.z * t };
  }
  function impulse(a, d, power) {
    a.vx += d.x * power;
    a.vy += d.y * power;
    a.vz += d.z * power;
    if (a.vy > 0) a.grounded = false;
  }
  // Erster Eintritt statt Abstand zur Zielmitte. Rückseite und verdeckte Ziele ausschliessen.
  function sphere(p, d, q, r) {
    const x = q.x - p.x,
      y = q.y - p.y,
      z = q.z - p.z;
    const t = x * d.x + y * d.y + z * d.z;
    const c = x * x + y * y + z * z - r * r;
    if (c <= 0) return 0;
    const det = t * t - c;
    return t < 0 || det < 0 ? Infinity : t - Math.sqrt(det);
  }
  function fighter(p, d, a, extra) {
    // Der Rumpf ist ein begrenzter Zylinder. Der kleinere Kopf hat eine eigene Trefferzone.
    const x = a.x - p.x,
      z = a.z - p.z,
      r = 0.385 + extra;
    const v = d.x * d.x + d.z * d.z,
      u = x * d.x + z * d.z;
    const c = x * x + z * z - r * r,
      det = u * u - v * c;
    if (det < 0) return Infinity;
    const lo = a.y - p.y - extra,
      hi = lo + 1.46 + 2 * extra;
    let t = 0,
      stop = Infinity;
    if (v > 1e-10) {
      const root = Math.sqrt(det);
      t = Math.max(0, (u - root) / v);
      stop = (u + root) / v;
    } else if (c > 0) return Infinity;
    if (Math.abs(d.y) > 1e-7) {
      t = Math.max(t, (d.y > 0 ? lo : hi) / d.y);
      stop = Math.min(stop, (d.y > 0 ? hi : lo) / d.y);
    } else if (lo > 0 || hi < 0) stop = -1;
    const head = sphere(p, d, eye(a), 0.27 + extra);
    return Math.min(t <= stop ? t : Infinity, head);
  }
  function trace(g, p, d, max, owner, projectile, shock = false, width = 0, link = false) {
    const wall = g.trace(p, d, max);
    let t = wall ? wall.distance : max,
      target = null,
      missile = null;
    for (const a of g.actors) {
      const partner = link && a.weapon === 5 && ally(a, owner);
      if (a.dead || (a === owner ? !projectile?.rebounded : !g.friendly && ally(a, owner) && !partner)) continue;
      const h = fighter(p, d, a, width);
      if (h < t) {
        t = h;
        target = a;
      }
    }
    // Die Kugel mitten im Flug ist ein eigenes Ziel. Nur der Schockstrahl löst die Kombo aus.
    for (const b of g.projectiles) {
      if (b.dead || b === projectile || !(b.hp > 0 || (shock && b.kind === 'orb'))) continue;
      if (b.owner === owner && b.kind !== 'orb') continue;
      if (!g.friendly && b.owner !== owner && ally(owner, b.owner) && b.kind !== 'orb') continue;
      const h = sphere(p, d, b, width + Math.max(b.radius, b.kind === 'beacon' ? 0.27 : 0.43));
      if (h < t) {
        t = h;
        missile = b;
        target = null;
      }
    }
    return { t, point: along(p, d, t), target, missile, wall: target || missile ? null : wall };
  }
  function materialOf(map, style) {
    switch (style) {
      case 'glass': return 'glass';
      case 'snow': case 'ice': return 'ice';
      case 'stone': case 'pillar': case 'column': case 'apse':
      case 'rock': case 'tower': case 'dune': return 'stone';
      case 'core': case 'screen': return 'energy';
      case 'steps': case 'wall': case 'gate':
        return map.id === 1 || map.id === 5 || map.id === 7 ? 'stone' : 'metal';
      default: return 'metal';
    }
  }
  function impact(g, p, b, wall, material) {
    if (wall && !material && b.kind !== 'beacon') g.breakDecor?.(p, wall);
    g.fx('impact', p, {
      color: b.color, weapon: b.weapon,
      nx: wall?.nx, ny: wall?.ny, nz: wall?.nz, surface: wall?.style,
      material: material || (wall ? materialOf(g.map, wall.style) : 'armor'),
      rebound: !!(wall && !material && b.bounces > 0 && !(b.kind === 'beacon' && wall.ny > 0.35)),
    });
  }
  // Wasser ist durchlässig. Nur der tatsächliche Durchgang durch den Spiegel
  // erzeugt eine Welle, unabhängig von der Schrittweite des Projektils.
  function splash(g, start, end, b) {
    const y = g.map.waterY;
    if (y == null || (start.y < y) === (end.y < y)) return;
    const t = (y - start.y) / (end.y - start.y);
    const p = { x: start.x + t * (end.x - start.x), y, z: start.z + t * (end.z - start.z) };
    impact(g, p, b, { nx: 0, ny: 1, nz: 0, style: 'water' }, 'water');
  }
  function remove(b) {
    b.dead = true;
    if (b.owner.remote === b) b.owner.remote = null;
    if (b.owner.beacon === b) b.owner.beacon = null;
  }
  const toward = (victim, source) => ({ x: source.x - victim.x, z: source.z - victim.z });
  const incoming = (d) => ({ x: -d.x, z: -d.z });
  function blast(g, b, direct, { radius = b.blast, damage = b.damage, combo = false, flight } = {}) {
    remove(b);
    g.breakDecor?.(b, null, radius);
    g.fx('boom', b, { weapon: b.weapon, radius, color: b.color, combo });
    for (const a of g.actors) {
      if (a.dead || (a !== b.owner && !g.friendly && ally(a, b.owner))) continue;
      const p = body(a),
        r = dist(b, p);
      if (a !== direct && (r > radius || !g.clear(b, p))) continue;
      const fraction = a === direct ? 1 : 1 - r / radius;
      const v = norm(p.x - b.x, p.y - b.y + 0.23, p.z - b.z);
      impulse(a, v, Math.min(23, 6 + damage * 0.105) * fraction);
      // Nur beim direkten Kontakt im Zentrum gibt der letzte Flugabschnitt die Seite vor.
      let source = toward(a, b);
      if (a === direct && flight && Math.hypot(source.x, source.z) <= 1e-5) source = incoming(flight);
      g.hurt(a, b.owner, damage * fraction * (a === b.owner ? 0.58 : 1), b.weapon, false, source);
    }
  }
  function shootDown(g, b, attacker, damage) {
    if (b.kind === 'orb') {
      b.owner = attacker;
      blast(g, b, null, { radius: 6.8, damage: 192, combo: true });
    } else if ((b.hp -= damage) <= 0) {
      remove(b);
      impact(g, b, b, null, 'energy');
      if (b.kind === 'nova') {
        b.owner = attacker;
        blast(g, b, null, { radius: 3.2, damage: 55 });
      }
    } else impact(g, b, b, null, 'energy');
  }
  // Ein Anschluss pro Geber. Die kurze Gültigkeit überbrückt den Abstand zwischen
  // zwei Strahlpulsen. Wechsel, Sichtverlust und Loslassen trennen schon früher.
  function updateLinks(g, target) {
    let count = 0;
    for (const a of g.actors) {
      if (a.receiver !== target) continue;
      if (a.dead || target.dead || a.weapon !== 5 || target.weapon !== 5 || a.linkUntil <= g.time ||
          !a.secondary || dist(eye(a), body(target)) > 17.6 || !g.clear(eye(a), body(target))) {
        a.receiver = null;
        a.linking = false;
      } else count++;
    }
    target.links = Math.min(2, count);
  }
  function connect(g, source, target) {
    const old = source.receiver;
    source.receiver = target;
    source.linking = !!target;
    if (old && old !== target) updateLinks(g, old);
    if (target) {
      source.linkUntil = g.time + 0.095;
      updateLinks(g, target);
    }
  }
  function beam(g, a, p, d, range, damage, width = 0, push = 0) {
    const weapon = a.weapon,
      color = weapons[weapon].color;
    const stream = weapon === 5 && a.alt;
    const { point, target, missile, wall } = trace(g, p, d, range, a, null, weapon === 4, width, stream);
    const link = stream && target?.weapon === 5 && ally(a, target);
    if (stream) connect(g, a, link ? target : null);
    if (weapon > 1) g.fx('beam', p, {
      to: point, color: link ? 0xffdf73 : color, weapon, alt: a.alt, actor: a,
      link, links: link ? target.links : a.links,
    });
    if (g.map.waterY != null) splash(g, p, point, { color, weapon });
    if (link) return null;
    if (missile) shootDown(g, missile, a, damage);
    if (target) {
      const head = weapon === 10 && point.y >= target.y + 1.46;
      if (push) impulse(target, norm(d.x, d.y + 0.25, d.z), push);
      g.hurt(target, a, damage * (head ? 2.65 : 1), weapon, head, toward(target, p));
    }
    if (target || wall) impact(g, point, { color, weapon }, wall);
    return wall;
  }
  function aim(g, a, p, d, cone, range) {
    let best = null,
      score = Math.cos(cone);
    for (const b of g.actors) {
      if (b.dead || b === a || ally(a, b) || b.invis > 0) continue;
      const q = body(b),
        r = dist(p, q);
      if (r < 0.1 || r > range) continue;
      const dot = ((q.x - p.x) * d.x + (q.y - p.y) * d.y + (q.z - p.z) * d.z) / r;
      if (dot > score && g.clear(p, q)) {
        score = dot;
        best = b;
      }
    }
    return best;
  }
  function launch(g, a, p, d, kind, speed, damage, radius, life, props, weapon = a.weapon) {
    const b = {
      owner: a,
      weapon,
      kind,
      x: p.x,
      y: p.y,
      z: p.z,
      vx: d.x * speed,
      vy: d.y * speed,
      vz: d.z * speed,
      color: weapons[weapon].color,
      damage,
      radius,
      life,
      age: 0,
      alt: a.alt,
      stuck: false,
      ...props,
    };
    g.projectiles.push(b);
    return b;
  }
  function shards(g, a, p, yaw, pitch, scatter) {
    const n = scatter ? 9 : 12;
    const twist = rnd(g) * 2 * Math.PI;
    for (let i = 0; i < n; ++i) {
      const arc = twist + i * 2.39996,
        r = Math.sqrt(i / n) * 0.195;
      const v = scatter
        ? dir(arc, 0.07 + rnd(g) * 1.04)
        : dir(yaw + Math.cos(arc) * r, pitch + Math.sin(arc) * r * 0.72);
      launch(
        g,
        a,
        p,
        v,
        'shard',
        44 + rnd(g) * 14,
        scatter ? 12 : 14,
        0.055,
        1.25,
        { bounces: 2, gravity: 9, retention: 0.76 },
        8,
      );
    }
  }
  function stick(g, b, n) {
    b.vx = b.vy = b.vz = 0;
    b.stuck = true;
    if (b.kind === 'beacon') return;
    b.life = Math.min(b.life, 1.55);
    for (let i = 0; i < b.split; ++i) {
      const az = i * 2.39996,
        tilt = rnd(g) * 1.25;
      const v = norm(n.x + Math.cos(az) * 0.85, n.y + tilt, n.z + Math.sin(az) * 0.85);
      launch(
        g,
        b.owner,
        b,
        v,
        'bio',
        4 + rnd(g) * 5,
        32,
        0.125,
        1 + rnd(g) * 0.65,
        { gravity: 19, blast: 2.8, split: 0 },
        3,
      );
    }
    b.split = 0;
  }
  function guide(g, b, dt) {
    const a = b.owner;
    let v, speed;
    if (a.remote === b) {
      if (a.dead) {
        a.remote = null;
        return;
      }
      v = dir(a.yaw, a.pitch);
      speed = 18;
    } else if (b.lock) {
      const q = body(b.lock);
      if (b.lock.dead || b.lock.invis > 0 || !g.clear(b, q)) {
        b.lock = null;
        return;
      }
      const f = Math.min(1, dt * 2.6);
      const aim = norm(q.x - b.x, q.y - b.y, q.z - b.z);
      speed = 31;
      v = norm(
        b.vx * (1 - f) + speed * aim.x * f,
        b.vy * (1 - f) + speed * aim.y * f,
        b.vz * (1 - f) + speed * aim.z * f,
      );
    } else return;
    b.vx = v.x * speed;
    b.vy = v.y * speed;
    b.vz = v.z * speed;
  }
  function move(g, b, dt) {
    b.age += dt;
    b.life -= dt;
    if (b.life <= 0 || b.y < g.map.killY) {
      if (b.blast && b.y >= g.map.killY) blast(g, b);
      else remove(b);
      return;
    }
    if (b.kind === 'beacon' && (b.owner.dead || b.owner.beacon !== b)) return remove(b);
    if (b.stuck) {
      if (b.lift) b.y = b.lift.y + b.lift.h / 2 + 0.045;
      if (b.kind === 'bio') {
        for (const a of g.actors) {
          if (a.dead || a === b.owner || (!g.friendly && ally(a, b.owner))) continue;
          if (dist(b, body(a)) < 1.45 && g.clear(b, body(a))) return blast(g, b, a);
        }
      }
      return;
    }
    guide(g, b, dt);
    if (b.gravity) b.vy -= b.gravity * dt;
    // Restweg nach dem Abpraller im selben Zeitschritt weiterverfolgen.
    for (let contact = 0; contact < 4 && dt > 1e-6; ++contact) {
      const speed = Math.hypot(b.vx, b.vy, b.vz);
      if (speed < 0.01) return;
      const d = { x: b.vx / speed, y: b.vy / speed, z: b.vz / speed };
      const h = trace(g, b, d, speed * dt, b.owner, b, false, b.radius * 0.8);
      if (g.map.waterY != null) splash(g, b, h.point, b);
      Object.assign(b, h.point);
      if (h.target || h.missile) {
        if (h.missile && b.damage) shootDown(g, h.missile, b.owner, b.damage);
        if (b.kind === 'beacon') {
          b.vx *= 0.5;
          b.vz *= 0.5;
          b.vy = -1.2;
          b.y += 0.025;
          return;
        }
        if (b.kind === 'shell') shards(g, b.owner, b, 0, 0, true);
        if (b.kind === 'bio' && b.split) stick(g, b, { x: 0, y: 1, z: 0 });
        if (b.blast) return blast(g, b, h.target, { flight: d });
        if (h.target) g.hurt(h.target, b.owner, b.damage, b.weapon, false, incoming(d));
        impact(g, b, b);
        return remove(b);
      }
      if (!h.wall) return;
      const n = { x: h.wall.nx, y: h.wall.ny, z: h.wall.nz };
      Object.assign(b, along(b, n, 0.045));
      impact(g, h.point, b, h.wall);
      if (b.kind === 'bio' || (b.kind === 'beacon' && n.y > 0.35)) {
        if (n.y > 0.9)
          b.lift = g.map.lifts.find(
            (l) =>
              Math.abs(b.y - l.y - l.h / 2) < 0.08 &&
              Math.abs(l.x - b.x) < l.w / 2 &&
              Math.abs(l.z - b.z) < l.d / 2,
          );
        return stick(g, b, n);
      }
      if (b.bounces > 0) {
        --b.bounces;
        b.rebounded = true;
        const twice = 2 * (n.x * b.vx + n.y * b.vy + n.z * b.vz);
        b.vx = (b.vx - twice * n.x) * b.retention;
        b.vy = (b.vy - twice * n.y) * b.retention;
        b.vz = (b.vz - twice * n.z) * b.retention;
        if (b.kind === 'grenade' && n.y > 0.45 && Math.abs(b.vy) < 1.9) {
          b.stuck = true;
          return;
        }
        dt -= h.t / speed;
        continue;
      }
      if (b.kind === 'shell') shards(g, b.owner, b, 0, 0, true);
      if (b.blast) return blast(g, b);
      return remove(b);
    }
  }
  M.projectiles = function (g, dt) {
    const list = g.projectiles,
      end = list.length;
    for (let i = 0; i < end; ++i) if (!list[i].dead) move(g, list[i], dt);
    let n = 0;
    for (const b of list) if (!b.dead) list[n++] = b;
    list.length = n;
  };
  function repel(g, a, p, d) {
    for (const b of g.projectiles) {
      if (b.dead || b.stuck || b.kind === 'beacon' || b.kind === 'nova') continue;
      const r = dist(b, p);
      if (r > 5.5 || (b.x - p.x) * d.x + (b.y - p.y) * d.y + (b.z - p.z) * d.z < r * 0.48 || !g.clear(b, p))
        continue;
      const speed = Math.max(22, Math.hypot(b.vx, b.vy, b.vz));
      b.vx = speed * d.x;
      b.vy = speed * d.y;
      b.vz = speed * d.z;
      b.owner = a;
      b.lock = null;
      b.rebounded = false;
      impact(g, b, b);
    }
    for (const b of g.actors) {
      if (a === b || b.dead || (!g.friendly && ally(a, b))) continue;
      const q = body(b),
        r = dist(p, q);
      if (r > 4.4 || (q.x - p.x) * d.x + (q.y - p.y) * d.y + (q.z - p.z) * d.z < r * 0.5 || !g.clear(p, q))
        continue;
      impulse(b, norm(d.x, d.y + 0.32, d.z), 17);
      g.hurt(b, a, 26, 0, false, toward(b, p));
    }
    g.fx('boom', along(p, d, 0.6), { color: weapons[0].color, weapon: 0, radius: 2.5 });
  }
  function teleport(g, a) {
    const b = a.beacon;
    if (!b || b.dead || b.y <= g.map.killY) return false;
    const dest = { x: b.x, y: b.y + 0.025, z: b.z };
    // The module can sit flush against a wall or travel under a low ceiling.
    // Only accept a full body-sized space on the near side of the obstacle.
    if (!g.fits(dest)) {
      let fallback;
      for (let i = 0; i < 8; ++i) {
        const q = along(dest, dir((i * Math.PI) / 4, 0), 0.48);
        if (g.clear(dest, q) && g.fits(q)) {
          fallback = q;
          break;
        }
      }
      if (!fallback) return false;
      Object.assign(dest, fallback);
    }
    if (a.carry >= 0) g.drop(a);
    const data = { actor: a, color: weapons[12].color };
    g.fx('teleport', eye(a), data);
    Object.assign(a, dest, { vx: 0, vy: 0, vz: 0, grounded: false });
    M.resetMotion(a);
    remove(b);
    g.fx('teleport', eye(a), data);
    return true;
  }
  function discharge(g, a, alt, assist) {
    const id = a.weapon,
      w = weapons[id],
      charge = a.charge,
      p = eye(a);
    let yaw = a.yaw,
      pitch = a.pitch,
      d = dir(yaw, pitch);
    if (assist && id !== 12) {
      const b = aim(g, a, p, d, 0.073, 55);
      if (b) {
        const q = body(b),
          v = norm(q.x - p.x, q.y - p.y, q.z - p.z);
        d = norm(d.x * 0.55 + v.x * 0.45, d.y * 0.55 + v.y * 0.45, d.z * 0.55 + v.z * 0.45);
        yaw = Math.atan2(d.x, -d.z);
        pitch = Math.asin(d.y);
      }
    }
    const jitter = (s) => dir(yaw + (rnd(g) - 0.5) * s, pitch + (rnd(g) - 0.5) * s);
    const spent =
      id === 9 && !alt ? a.loaded : id === 3 && alt ? Math.min(a.ammo[id], 1 + Math.round(charge * 4)) : 1;
    if (w.max && g.mode !== 'insta') {
      if (a.ammo[id] < spent) return;
      a.ammo[id] -= spent;
    }
    a.alt = alt;
    a.hand = id === 2 && a.dual ? -a.hand : 1;
    let cool;
    switch (id) {
      case 0: {
        if (alt) repel(g, a, p, d);
        const hit = alt ? g.trace(p, d, 2.25) : beam(g, a, p, d, 2.5, 46 + charge * 108, 0.23, 11 + charge * 17);
        if (hit && d.y < -0.4 && hit.ny > 0.35) {
          impulse(a, d, alt ? -11.8 : -8.5 - charge * 8.5);
          if (!alt && charge > 0.38) {
            // Beim Absprung bleibt ein Teil des Sprungimpulses zusätzlich zum Kolbenschlag erhalten.
            a.vy = Math.min(a.vy, 20.5);
            g.fx('boom', hit, { color: w.color, weapon: 0, radius: 1.5 + charge, hammer: true });
          }
        }
        cool = alt ? 0.42 : 0.5;
        break;
      }
      case 1:
        if (alt) impulse(a, dir(yaw, 0), 10);
        beam(g, a, p, d, alt ? 3.1 : 2.2, alt ? 78 : 12 + 6 * a.spin, alt ? 0.55 : 0.31, alt ? 5 : 0.5);
        cool = alt ? 0.64 : 0.106;
        break;
      case 2:
        beam(g, a, p, alt ? jitter(0.137) : d, 150, alt ? 19 : 26);
        cool = (alt ? 0.14 : 0.29) * (a.dual ? 0.6 : 1);
        break;
      case 3: {
        const power = alt ? Math.min(charge, (spent - 1) / 4) : 0;
        launch(g, a, p, d, 'bio', 21 - power * 4, 45 + power * 67, 0.18 + power * 0.18, 4, {
          gravity: 16,
          blast: 3.1 + power * 1.7,
          split: alt ? spent : 0,
        });
        cool = alt ? 0.58 : 0.36;
        break;
      }
      case 4:
        if (alt && g.mode !== 'insta') launch(g, a, p, d, 'orb', 14.5, 58, 0.33, 6.5, { blast: 3.2 });
        else beam(g, a, p, d, 200, g.mode === 'insta' ? 1200 : 45, 0.025);
        cool = g.mode === 'insta' ? 0.86 : alt ? 0.36 : 0.5;
        break;
      case 5: {
        const power = 1 + 0.5 * a.links;
        if (alt) beam(g, a, p, d, 17, 9 * power, 0.095);
        else launch(g, a, p, jitter(0.023), 'plasma', 47, 19 * power, 0.13, 3,
          { links: a.links, color: a.links ? 0xffdf73 : w.color });
        cool = alt ? 0.063 : 0.117;
        break;
      }
      case 6:
        launch(
          g,
          a,
          p,
          d,
          'disc',
          alt ? 29 : 39,
          alt ? 76 : 48,
          0.17,
          4,
          alt ? { blast: 4.4 } : { bounces: 4, retention: 0.98 },
        );
        cool = alt ? 0.55 : 0.32;
        break;
      case 7:
        beam(g, a, p, jitter(alt ? 0.155 : 0.05), 125, alt ? 11 : 14);
        cool = (alt ? 0.049 : 0.091) + (1 - a.spin) * 0.083;
        break;
      case 8:
        if (alt) launch(g, a, p, d, 'shell', 24, 88, 0.19, 4, { gravity: 19, blast: 4.3 });
        else shards(g, a, p, yaw, pitch, false);
        cool = alt ? 0.92 : 0.82;
        break;
      case 9:
        if (alt)
          launch(g, a, p, d, 'grenade', 20, 102, 0.18, 2.35, {
            gravity: 21,
            blast: 5.1,
            bounces: 9,
            retention: 0.63,
          });
        else
          for (let i = 0; i < spent; ++i) {
            const offset = i - (spent - 1) / 2,
              angle = (i * Math.PI * 2) / spent;
            const v =
              a.cluster && spent > 1
                ? dir(yaw + Math.cos(angle) * 0.023, pitch + Math.sin(angle) * 0.023)
                : dir(yaw + offset * 0.078, pitch);
            launch(g, a, p, v, 'rocket', 31, 107, 0.18, 6, { blast: 5.4, lock: a.lock });
          }
        cool = alt ? 0.63 : 0.53 + 0.045 * spent;
        break;
      case 10:
        beam(g, a, p, d, 250, 76);
        cool = 1.05;
        break;
      case 11: {
        const nova = launch(g, a, p, d, 'nova', alt ? 18 : 26, 395, 0.45, 10, { blast: 20, hp: 24 });
        if (alt) a.remote = nova;
        cool = 1.32;
        break;
      }
      case 12:
        if (alt) {
          if (!teleport(g, a)) return;
        } else {
          if (a.beacon) remove(a.beacon);
          a.beacon = launch(g, a, p, d, 'beacon', 22, 0, 0.145, 40, {
            gravity: 18,
            hp: 25,
            bounces: 6,
            retention: 0.53,
          });
        }
        cool = 0.21;
        break;
    }
    a.cool = cool;
    a.kick = 1;
    g.fx('fire', p, { actor: a, weapon: id, alt, color: w.color });
    a.charge = a.loaded = 0;
    a.cluster = false;
  }
  M.resetCombat = function (a) {
    if (a.beacon) remove(a.beacon);
    Object.assign(a, {
      kick: 0,
      links: 0,
      linking: false,
      receiver: null,
      linkUntil: 0,
      charge: 0,
      spin: 0,
      zoom: 1,
      alt: false,
      swap: 0,
      cool: 0,
      hand: 1,
      loaded: 0,
      lastWeapon: a.weapon === 2 ? 0 : 2,
      cluster: false,
      remote: null,
      beacon: null,
      lock: null,
      tracking: null,
      dwell: 0,
      holdingZoom: false,
      pressed: false,
      secondary: false,
      brain: null,
    });
  };
  M.combat = function (g, a, input, dt) {
    a.kick = Math.max(0, a.kick - dt * 6.5);
    a.swap = Math.max(0, a.swap - dt);
    a.cool = Math.max(0, a.cool - dt);
    const { fire, alt, weapon, assist } = input;
    const pressed = !!fire && !a.pressed,
      secondary = !!alt && !a.secondary;
    a.pressed = !!fire;
    a.secondary = !!alt;
    if (a.remote) {
      if (pressed) blast(g, a.remote);
      return;
    }
    if (Number.isInteger(weapon) && a.owned[weapon] && weapon !== a.weapon && g.mode !== 'insta') {
      a.lastWeapon = a.weapon;
      a.weapon = weapon;
      a.charge = a.spin = a.loaded = a.dwell = 0;
      a.cluster = a.holdingZoom = false;
      a.zoom = 1;
      a.tracking = a.lock = null;
      a.cool = a.swap = 0.16;
    }
    const id = a.weapon,
      w = weapons[id];
    const dry = w.max && a.ammo[id] <= 0 && g.mode !== 'insta';
    if (a.receiver && (!alt || dry || id !== 5)) connect(g, a, null);
    if (a.links) updateLinks(g, a);
    if (id === 10) {
      if (secondary) {
        a.holdingZoom = a.zoom === 1;
        a.zoom = a.holdingZoom ? 2 : 1;
      }
      if (alt && a.holdingZoom) a.zoom = Math.min(7, a.zoom + dt * 3.5);
    } else if (id === 9) {
      const target = aim(g, a, eye(a), dir(a.yaw, a.pitch), 0.073, 65);
      if (target !== a.tracking) {
        a.tracking = target;
        a.dwell = 0;
      }
      a.lock = target && (a.dwell += dt) > 0.52 ? target : null;
      if (a.loaded && alt) a.cluster = true;
    }
    const spin = (id === 1 || id === 7) && (fire || alt) && !dry;
    if (spin && !a.spin) g.fx('charge', eye(a), { actor: a, weapon: id, alt: !!alt, color: w.color });
    a.spin = clamp(a.spin + dt * (spin ? 3.4 : -2.25), 0, 1);
    if (dry || a.cool > 0 || (spin && a.spin < 0.24)) return;
    if (id === 0 || id === 9 || id === 3) {
      const useAlt = id === 3;
      if (useAlt ? alt : fire) {
        if (!a.charge) g.fx('charge', eye(a), { actor: a, weapon: id, alt: useAlt, color: w.color });
        a.charge = Math.min(1, a.charge + dt / (id === 9 ? 1.55 : 0.95));
        if (id === 9) {
          a.loaded = Math.min(a.ammo[id], 1 + Math.floor(a.charge * 5 + 0.00001));
          if (alt) a.cluster = true;
        }
        return;
      }
      if (a.charge) return discharge(g, a, useAlt, assist);
    }
    if (id === 12 ? secondary || pressed : fire || (alt && id !== 10)) {
      discharge(g, a, !!alt && id !== 10, assist);
    }
  };
})();
