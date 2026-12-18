'use strict';
// Unreal Tedament · Die KI gibt die gleichen Bewegungs- und Feuerbefehle wie ein Mensch.
(() => {
  const M = (globalThis.MIA ||= {});
  const roles = ['Angriff', 'Scharfschütze', 'Verteidigung', 'Sammler', 'Sprengmeister', 'Begleitschutz', 'Flanke'];
  const rnd = (g) => (g.rng ? g.rng() : Math.random());
  const clamp = (x, l, h) => Math.max(l, Math.min(x, h));
  const xyz = (p, height = 0) => ({ x: p.x, y: p.y + height, z: p.z });
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y);
  const angle = (d) => Math.atan2(Math.sin(d), Math.cos(d));
  const look = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);
  const enemy = (a, b) => a !== b && (a.team === -1 || a.team !== b.team);
  const usable = (a, i) => a.owned[i] && (!M.weapons[i].max || a.ammo[i] > 0);

  // Vom Neuling bis zur höchsten Stufe. Zeiten in Sekunden, Winkelfehler
  // in Radiant. Die Waffen und Trefferregeln bleiben auf jeder Stufe gleich.
  const profiles = [
    { react: 0.96, track: 0.205, spread: 0.135, turn: 2.1, burst: 0.28, rest: 0.82, combo: 0 },
    { react: 0.74, track: 0.16, spread: 0.094, turn: 2.8, burst: 0.32, rest: 0.69, combo: 0.045 },
    { react: 0.56, track: 0.115, spread: 0.073, turn: 3.6, burst: 0.49, rest: 0.42, combo: 0.1 },
    { react: 0.4, track: 0.08, spread: 0.057, turn: 4.8, burst: 0.67, rest: 0.32, combo: 0.18 },
    { react: 0.27, track: 0.055, spread: 0.042, turn: 6.4, burst: 0.86, rest: 0.21, combo: 0.28 },
    { react: 0.16, track: 0.038, spread: 0.027, turn: 8, burst: 1.1, rest: 0.11, combo: 0.4 },
  ];

  // Die Vorlieben folgen der Figur über Runden und Wiedereinstiege hinweg.
  // Mannschaftsaufgaben und die Reaktionsgrenzen der Stufe gehen immer vor.
  const personas = [
    ['Brecher', 8, 'Ted drängt mit der Splitterkanone in den Nahkampf.', 0.94, 23, 0.17],
    ['Sprengmeister', 9, 'Martin lädt mehrere Raketen. Wechsle beim Laden die Richtung.', 1.05, 32, 0],
    ['Vorhut', 5, 'Diana verstärkt den Energiestrahl ihrer Verbündeten.', 0.95, 30, 0.08],
    ['Scharfschützin', 10, 'Lara hält Abstand und sucht lange Schussbahnen.', 1.1, 56, -0.06],
    ['Kurier', 7, 'Kobalt weicht früh aus und sucht die Flanke.', 0.98, 28, 0.18],
    ['Rammbock', 8, 'Goliath gibt seine Position erst bei wenig Leben auf.', 1, 20, 0.02],
    ['Späherin', 10, 'Vesper sichert weite Sichtlinien. Nutze eine zweite Route.', 1.06, 52, 0.05],
    ['Sturmtrupp', 7, 'Spalt rückt unter Dauerfeuer vor.', 0.96, 24, 0.12],
    ['Duellant', 6, 'Orun setzt in engen Gängen auf abprallende Scheiben.', 1.04, 34, 0.07],
    ['Wache', 5, 'Bastion deckt Verbündete mit dem Fusion Link.', 1.08, 47, -0.07],
    ['Störfunk', 3, 'Wisp legt Bioladungen in den Weg.', 1.02, 46, 0.13],
    ['Pionier', 9, 'Schlacke feuert Raketensalven aus mittlerer Entfernung.', 1.07, 29, -0.04],
    ['Jägerin', 6, 'Nyx wechselt im Duell oft die Seite.', 0.98, 36, 0.21],
    ['Ordensritter', 4, 'Kardinal hält Schussbahnen mit dem Schockgewehr.', 1.04, 43, -0.05],
    ['Vollstrecker', 7, 'Argos sucht mit der Minigun den direkten Weg.', 0.97, 27, 0.1],
    ['Archon', 4, 'Axiom jagt Energiekugeln. Meide die Flugbahn.', 1, 36, 0.05],
  ].map(([name, weapon, hint, reaction, retreat, agility]) => ({ name, weapon, hint, reaction, retreat, agility }));
  M.botPersona = (index) => personas[index] || personas[0];

  function init(g, a) {
    const team = g.actors.filter((b) => a.team === b.team);
    const rank = team.indexOf(a),
      boss = !!g.options?.boss && a.index === 15;
    const role = boss ? 'Champion' : roles[(a.index + rank * 2 + a.deaths) % roles.length];
    return {
      boss,
      persona: M.botPersona(a.index),
      role,
      rank,
      guard: rank === 1 && team.length > 2,
      teamSize: team.length,
      task: 'Start',
      path: [],
      nextThink: 0,
      fireFor: 0,
      scan: 0,
      seenAt: -1000,
      react: 0,
      choice: a.weapon,
      roam: 0,
      avoid: -1,
      heading: 0,
      last: xyz(a),
      stuck: 0,
      errors: 0,
      dodge: 0,
      bias: 0,
      until: 0,
      lane: ((rank + a.deaths + a.team) % 3) - 1,
      strafe: rnd(g) < 0.5 ? -1 : 1,
    };
  }
  // Etagen sind wichtiger als der horizontale Abstand. Einen Knoten auf der
  // anderen Wandseite nur berücksichtigen, wenn es wirklich keinen näheren gibt.
  function nearest(g, p) {
    const nodes = g.map.nodes;
    let best = Infinity,
      index = 0;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i],
        d = (n.x - p.x) ** 2 + (n.z - p.z) ** 2 + (2.4 * (n.y - p.y)) ** 2;
      if (d < best) {
        best = d;
        index = i;
      }
    }
    if (best > 1 && !g.clear(xyz(p, 0.85), xyz(nodes[index], 0.85))) {
      best = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i],
          d = (n.x - p.x) ** 2 + (n.z - p.z) ** 2 + (2.4 * (n.y - p.y)) ** 2;
        if (d < best && g.clear(xyz(p, 0.85), xyz(n, 0.85))) {
          best = d;
          index = i;
        }
      }
    }
    return index;
  }
  function route(g, a, b, goal) {
    const nodes = g.map.nodes,
      start = nearest(g, a),
      finish = nearest(g, goal);
    if (start === finish) return [finish];
    // Dijkstra statt Luftlinienheuristik, da Teleporter keinerlei Laufweg kosten.
    const cost = new Float64Array(nodes.length).fill(Infinity);
    const prev = new Int16Array(nodes.length).fill(-1);
    const closed = new Uint8Array(nodes.length);
    cost[start] = 0;
    for (;;) {
      let at = -1,
        min = Infinity;
      for (let i = 0; i < nodes.length; i++)
        if (!closed[i] && cost[i] < min) {
          at = i;
          min = cost[i];
        }
      if (at < 0 || at === finish) break;
      closed[at] = 1;
      const from = nodes[at];
      for (const to of from.links) {
        if (closed[to]) continue;
        const n = nodes[to];
        let step = distance(from, n);
        if (from.dest === to) {
          if (from.kind === 'portal') step = 0.9;
          if (from.kind === 'pad') step = 7.5;
          if (from.kind === 'lift') step += 8;
        }
        if (to === b.avoid) step += 45;
        if (['Angriff', 'Gegenangriff', 'Abliefern', 'Halten'].includes(b.task) && b.lane) {
          const far = Math.abs(n.x) < g.map.distance * 0.78;
          if (far && n.z * b.lane < 6) step *= 3.2;
        }
        if (b.task === 'Rückzug' && b.memory && distance(b.memory, n) < 10) step += 8;
        if (min + step < cost[to]) {
          cost[to] = min + step;
          prev[to] = at;
        }
      }
    }
    const seq = [];
    for (let k = finish; k !== -1; k = prev[k]) seq.push(k);
    if (seq.at(-1) !== start) return [start];
    seq.reverse();
    const u = nodes[start],
      v = nodes[seq[1]];
    // Beim Neuplanen mitten auf einer Kante nicht zuerst zur letzten Kreuzung zurücklaufen.
    if (
      !u.kind &&
      flat(u, a) > 0.2 &&
      distance(a, v) < distance(u, v) &&
      Math.abs(a.y - u.y) < 1.5 &&
      g.clear(xyz(a, 0.8), xyz(v, 0.8))
    )
      seq.shift();
    return seq;
  }
  function sight(g, a, b) {
    const p = xyz(a, 1.6);
    let foe = null,
      score = Infinity;
    for (const e of g.actors) {
      if (e.dead || !enemy(a, e)) continue;
      const r = distance(a, e);
      if (r > 92 || (e.invis > 0 && r > 5 && !e.kick && e.carry < 0)) continue;
      const turn = Math.abs(angle(look(a, e) - a.yaw));
      if (r > 6 && turn > 1.78 + b.skill * 0.34 && a.hit <= 0 && e !== b.target) continue;
      const value = r + turn * 5 - (e.carry >= 0 ? 60 : 0) - (e === b.target ? 5 : 0);
      if (value < score && g.clear(p, xyz(e, 1.1))) {
        score = value;
        foe = e;
      }
    }
    if (foe) {
      if (foe !== b.target) {
        // Erst die Bewegung wahrnehmen, dann drehen. Ein seitlicher Kontakt
        // kostet Zeit, auch wenn die vorherige Waffe noch schussbereit ist.
        b.react =
          b.profile.react * b.persona.reaction * (0.8 + rnd(g) * 0.4) +
          Math.min(1.6, Math.abs(angle(look(a, foe) - a.yaw))) * (0.12 - 0.08 * b.skill);
        b.orient = g.time + b.react * (0.38 - 0.24 * b.skill);
        b.sample = null;
        b.recover = 0;
        b.refresh = b.errors = b.nextBurst = b.burstEnd = 0;
      }
      b.memory = xyz(foe);
      b.seenAt = g.time;
    }
    b.target = foe;
  }
  function bestItem(g, a, b, urgent) {
    let best = 0,
      result = null;
    for (const item of g.items) {
      const d = distance(a, item) + Math.abs(item.y - a.y) * 1.7;
      if (d > (urgent ? 54 : b.role === 'Sammler' ? 48 : 31)) continue;
      if (item.wait > Math.min(d / 11, 1.7 * b.skill)) continue;
      // Nie vor einem gerade nicht verwendbaren Fund stehenbleiben.
      let value = 0;
      switch (item.type) {
        case 'small':
          value = a.health < 100 ? 10 : 0;
          break;
        case 'health':
          value = a.health < 90 ? 34 : 0;
          break;
        case 'mega':
          value = a.health < 145 ? 61 : 0;
          break;
        case 'light':
          value = a.armor < 35 ? 19 : 0;
          break;
        case 'heavy':
          value = a.armor < 90 ? 36 : 0;
          break;
        case 'damage':
        case 'shield':
          value = 45 + b.skill * 12;
          break;
        case 'invis':
        case 'jump':
          value = 26;
          break;
        case 'weapon': {
          const w = item.weapon;
          value = w === 11 ? 73 : w === 2 && !a.dual ? 16 : !usable(a, w) ? 26 : 0;
          if (value && ((b.role === 'Scharfschütze' && w === 10) || (b.role === 'Sprengmeister' && w === 9)))
            value += 24;
          if (value && w === b.persona.weapon) value += 19;
          break;
        }
        case 'ammo': {
          const w = item.weapon;
          if (a.owned[w] && a.ammo[w] < M.weapons[w].ammo * 0.45) value = 24;
          break;
        }
      }
      if (!value || (urgent && !['health', 'small', 'mega', 'shield'].includes(item.type))) continue;
      const score = value - d - (item.wait > 0 ? 4 : 0);
      if (score > best) {
        result = item;
        best = score;
      }
    }
    return result;
  }
  function objective(g, a, b) {
    const set = (task, point) => {
      b.task = task;
      return point;
    };
    const need = a.health < b.persona.retreat && a.carry < 0 && g.mode !== 'insta';
    const supply = need && bestItem(g, a, b, true);
    if (g.mode === 'ctc') {
      const home = g.cans[a.team],
        flag = g.cans[1 - a.team],
        base = g.map.bases[a.team];
      if (!home.home && !home.carrier && (a.carry < 0 || distance(a, home) < 17)) return set('Rückgabe', home);
      if (a.carry >= 0) {
        if (home.home || distance(base, a) > 11) return set('Abliefern', base);
        // Gegenseitiger Diebstahl: mit der Dose zwischen den gedeckten
        // Seitenkammern patrouillieren und bei Rückgabe sofort zum Sockel.
        if (!b.patrol || distance(b.patrol, a) < 1.4) {
          b.strafe *= -1;
          b.patrol = { x: base.x, y: base.y, z: base.z + 6 * b.strafe };
        }
        return set('Halten', b.patrol);
      }
      if (home.carrier && b.target === home.carrier) return set('Abfangen', b.memory);
      if (supply && distance(a, supply) < 12) return set('Rückzug', supply);
      if (flag.carrier) {
        if (home.carrier && (b.guard || b.rank !== 3 || distance(a, flag.carrier) > 25)) {
          // Auch ohne Sichtkontakt bleibt der mögliche Zielpunkt des Diebs bekannt.
          return set('Gegenangriff', g.map.bases[1 - a.team]);
        }
        if (b.guard && home.home) return set('Sichern', base);
        return set('Begleitschutz', flag.carrier);
      }
      if (b.guard && home.home && flag.home && (g.time % 21 < 14 || (b.target && distance(base, b.memory) < 17))) {
        if (b.target && distance(base, b.memory) < 19) return set('Verteidigung', b.memory);
        const kit = bestItem(g, a, b, false);
        if (kit && distance(kit, base) < 10) return set('Ausrüsten', kit);
        return set('Verteidigung', base);
      }
      if (b.rank > 1 && home.carrier && b.memory && g.time - b.seenAt < 2.4 && !b.target)
        return set('Verfolgung', b.memory);
      if (
        flag.home &&
        !home.carrier &&
        b.rank >= 2 &&
        b.role !== 'Angriff' &&
        a.health >= 45 &&
        g.items.some((p) => p.type === 'mega' || p.type === 'shield')
      ) {
        // Das dritte oder vierte Teammitglied kann vor dem Angriff statt
        // des direkten Weges die Kontrolle eines seltenen Fundes suchen.
        if (b.cache === undefined) {
          const choices = g.items.filter(
            (item) =>
              !item.wait &&
              (item.type === 'mega' ||
                item.type === 'damage' ||
                (item.type === 'weapon' && item.weapon === 11) ||
                item.type === 'shield'),
          );
          b.cache =
            choices.length && rnd(g) < 0.35 + 0.43 * b.skill ? choices[Math.floor(rnd(g) * choices.length)] : null;
          b.timeout = g.time + 13;
        }
        if (b.cache && (b.cache.wait || g.time > b.timeout || distance(a, b.cache) < 1.12)) b.cache = null;
        if (b.cache) return set('Nachschub', b.cache);
      }
      return set('Angriff', flag);
    }
    if (supply) return set('Rückzug', supply);
    if (g.mode === 'assault' && !g.overtime) {
      const objective = g.target();
      if (b.rank === 2 && distance(a, objective) > 16 && b.roam <= 0) {
        const kit = bestItem(g, a, b, false);
        if (kit && distance(a, kit) < 9) return set('Ausrüsten', kit);
      }
      if (a.team === g.attack) return set('Angriff', objective);
      if (b.target && distance(a, objective) < 9 && distance(b.memory, objective) < 12)
        return set('Verteidigung', b.memory);
      if (b.rank % 2) {
        const key = g.points.indexOf(objective);
        if (b.guardKey !== key) {
          const edges = g.map.nodes.filter(
            (p) =>
              !p.kind &&
              distance(p, objective) > 3 &&
              distance(p, objective) < 10 &&
              g.clear(xyz(p, 1), xyz(objective, 1)),
          );
          b.guardKey = key;
          b.post = edges[b.rank % edges.length] || objective;
        }
        return set('Sichern', b.post);
      }
      return set('Verteidigung', objective);
    }
    if (g.mode === 'dom') {
      let point = null,
        cost = Infinity;
      const assigned = (b.rank + a.team) % g.points.length;
      for (let i = 0; i < g.points.length; i++) {
        const p = g.points[i],
          v = distance(a, p) + (p.team === a.team ? 85 : 0) - (i === assigned ? 22 + 12 * b.skill : 0);
        if (v < cost) {
          point = p;
          cost = v;
        }
      }
      return set('Kontrollpunkt', point);
    }
    // Im letzten Leben umkreist Axiom sein sichtbares Ziel auf der freien Seite.
    // Er benutzt nur den begehbaren Boden, die Zielgenauigkeit bleibt unverändert.
    if (b.boss && a.lives === 1 && b.target && b.memory && a.grounded && g.time >= b.orient) {
      const r = flat(a, b.memory);
      if (r > 5 && r < 26 && Math.abs(a.y - b.memory.y) < 2) {
        const x = (b.memory.z - a.z) / r,
          z = (a.x - b.memory.x) / r;
        for (const side of [b.lane || 1, -(b.lane || 1)]) {
          if (!safe(g, a, side * x, side * z, 5)) continue;
          b.lane = side;
          return set('Flanke', { x: a.x + side * x * 4.5, y: a.y, z: a.z + side * z * 4.5 });
        }
      }
    }
    const kit = g.mode !== 'insta' && bestItem(g, a, b, false);
    if (kit && (!b.target || b.role === 'Sammler' || b.boss || !usable(a, 2)) && b.roam <= 0) {
      if (kit === b.goal && distance(a, kit) < 1.25) b.roam = 2.5;
      else return set('Ausrüsten', kit);
    }
    if (b.memory && g.time - b.seenAt < 0.65 + b.skill * 3.4) {
      const d = distance(b.memory, a);
      if (b.target && (b.persona.weapon === 10 || b.role === 'Verteidigung') && d > 14)
        return set('Deckung', xyz(a));
      if (d > 2 || b.target) return set('Verfolgung', b.memory);
    }
    if (b.task === 'Patrouille' && b.goal && distance(a, b.goal) > 1.65 && b.until > 0) return b.goal;
    b.until = 8;
    // Fernes, erreichbares Ziel. Verdeckte Spielerpositionen gehen hier nicht ein.
    const nodes = g.map.nodes;
    let spot = nodes[Math.floor(nodes.length * rnd(g))];
    for (let k = 0; k < 5; k++) {
      const p = nodes[Math.floor(nodes.length * rnd(g))];
      if (!p.kind && distance(a, p) > distance(a, spot)) spot = p;
    }
    return set('Patrouille', spot);
  }
  function safe(g, a, x, z, d) {
    for (let k = 0.6; k < d + 0.5; k += 0.6) {
      const p = { x: a.x + x * k, y: a.y + 0.14, z: a.z + z * k };
      const floor = g.floor(p);
      if (floor < a.y - 0.55 || !g.fits(p)) return false;
      for (const trap of g.map.hazards || [])
        if (
          Math.abs(p.x - trap.x) < trap.w / 2 + 0.45 &&
          Math.abs(p.z - trap.z) < trap.d / 2 + 0.45 &&
          a.y < trap.y + trap.h / 2
        )
          return false;
    }
    return true;
  }
  function walk(g, a, b, dt, i) {
    const nodes = g.map.nodes;
    b.until -= dt;
    b.roam -= dt;
    b.nextThink -= dt;
    b.dodge -= dt;
    if (b.nextThink <= 0 && !b.ride) {
      b.nextThink = 0.24 + (1 - b.skill) * 0.22 + rnd(g) * 0.07;
      const goal = objective(g, a, b);
      if (goal) {
        const changed =
          !b.end ||
          !b.goal ||
          distance(b.end, goal) > 2 ||
          !b.path.length ||
          (a.grounded && !a.launch && Math.abs(a.y - nodes[b.path[0]].y) > 4.5);
        b.goal = goal;
        if (changed && a.grounded) {
          b.path = b.task === 'Flanke' ? [] : route(g, a, b, goal);
          b.end = xyz(goal);
          b.avoid = -1;
        }
      }
    }
    let dest = b.goal;
    if (!dest) return;
    if (b.ride) {
      const l = g.map.lifts[b.ride.lift];
      if (a.y > l.hi + l.h / 2 - 0.2 || flat(a, l) > 2.2 || a.y < l.lo - 0.8) {
        b.ride = null;
        b.path.shift();
      } else {
        if (flat(a, l) > 0.35) {
          i.x = clamp(l.x - a.x, -1, 1);
          i.z = clamp(l.z - a.z, -1, 1);
        }
        return;
      }
    }
    while (b.path.length) {
      const node = nodes[b.path[0]];
      dest = node;
      if (node.kind === 'lift' && b.path[1] === node.dest) {
        const lift = g.map.lifts[node.lift];
        if (flat(a, lift) < 1.7 && Math.abs(a.y - lift.y - lift.h / 2) < 0.4) {
          b.ride = node;
          return;
        }
        if (lift.y > lift.lo + 0.28 && flat(a, lift) < 3.25) return;
      }
      if (node.kind === 'pad' || node.kind === 'portal') {
        if (
          (node.kind === 'pad' && a.launch) ||
          (node.kind === 'portal' && a.warp && distance(a, nodes[node.dest]) < 4)
        ) {
          b.path.shift();
          continue;
        }
        break;
      }
      if (flat(a, node) > 0.68 || Math.abs(a.y - node.y) > 1.35) break;
      b.path.shift();
      dest = b.goal;
    }
    const r = flat(a, dest);
    const close = b.task === 'Begleitschutz' ? 3.2 : b.task === 'Verfolgung' ? 1.7 : 0.5;
    if (!b.path.length && (r < close || b.task === 'Deckung' || (b.task === 'Halten' && r < 1))) {
      if (!b.target) a.yaw += dt * (b.guard ? 0.71 : 1.5);
      b.stuck = 0;
      return;
    }
    if (r < 0.001) return;
    i.x = (dest.x - a.x) / r;
    i.z = (dest.z - a.z) / r;
    b.stuck += dt;
    if (flat(b.last, a) > 0.75) {
      b.last = xyz(a);
      b.stuck = 0;
    }
    if (a.grounded) {
      if (b.stuck > 0.42) {
        if (b.stuck > 1.25) {
          b.avoid = b.path[0];
          b.path = [];
          b.nextThink = 0;
          b.stuck = 0;
          b.lane *= -1;
          b.goal = null;
          return;
        }
        const side = b.strafe;
        if (safe(g, a, -i.z * side, i.x * side, 1.5)) {
          const x = i.x;
          i.x = -i.z * side;
          i.z = x * side;
        }
        i.jump = true;
      }
      if (
        b.dodge <= 0 &&
        !a.dodgeDelay &&
        (a.carry >= 0 || (b.target && g.time >= b.orient)) &&
        r > 3 &&
        b.task !== 'Ausrüsten'
      ) {
        b.dodge = a.carry >= 0 ? 0.95 : 1.8 + rnd(g) * (2.4 - b.skill * 1.8);
        b.strafe *= -1;
        let x = i.x,
          z = i.z;
        if (b.task === 'Verfolgung' || b.task === 'Verteidigung') {
          x = -i.z * b.strafe;
          z = i.x * b.strafe;
        }
        if (
          (a.carry >= 0 || rnd(g) < 0.2 + b.skill * 0.64 + b.persona.agility) &&
          safe(g, a, x, z, g.gravityAt(a) < 20 ? 13 : 8.4)
        ) {
          i.x = x;
          i.z = z;
          i.dodge = true;
        } else if (rnd(g) < 0.36 + b.skill * 0.25 && !a.jumpBoost && safe(g, a, i.x, i.z, 7.8)) i.jump = true;
      }
    }
    if (!b.target) {
      a.yaw += clamp(angle(look(a, dest) - a.yaw), -dt * 5, dt * 5);
      a.pitch *= Math.exp(-6 * dt);
    }
  }
  const preferredRanges = {
    3: [3, 12],
    4: [7, 80],
    5: [2, 19],
    6: [4, 27],
    7: [2, 23],
    8: [0, 11],
    9: [8, 26],
    10: [12, 92],
  };
  function choose(g, a, b, d) {
    if (g.mode === 'insta') return 4;
    if (a.charge > 0 || (b.orb && !b.orb.dead) || (b.fireFor > 0 && usable(a, a.weapon))) return a.weapon;
    const best =
      d < 2.2
        ? [1, 0, 8, 5, 7, 2]
        : d < 7
          ? [8, 5, 7, 4, 2, 6, 3, 10, 9]
          : d < 17
            ? [9, 5, 8, 4, 7, 6, 3, 10, 2]
            : d < 32
              ? [4, 9, 10, 6, 5, 7, 2, 3, 8]
              : [10, 4, 2, 7, 5, 9, 6, 8, 3];
    const [near, far] = preferredRanges[b.persona.weapon];
    if (b.boss && b.skill >= 0.6 && d > 7 && d < 28) best.unshift(a.health < 54 ? 9 : 4);
    else if (best.includes(b.persona.weapon) && d >= near && d <= far) {
      best.splice(best.indexOf(b.persona.weapon), 1);
      best.unshift(b.persona.weapon);
    } else if (b.role === 'Scharfschütze' && d > 11) best.unshift(10);
    else if (b.role === 'Sprengmeister' && d > 7) best.unshift(9, 8);
    else if (a.dual && d > 4 && d < 12) best.unshift(2);
    // Die beiden Lernstufen ziehen handliche Waffen dem strategischen
    // Sprengkopf vor. Ist er ihre letzte Option, bleibt er einsetzbar.
    if (d > 22 && !b.orb) {
      if (b.level < 2) best.push(11);
      else best.unshift(11);
    }
    const viable = best.filter((w) => usable(a, w));
    return viable[rnd(g) < 0.32 * (1 - b.skill) && viable.length > 1 ? 1 : 0] ?? 0;
  }
  function engage(g, a, b, i, dt) {
    const e = b.target;
    b.react -= dt;
    b.fireFor -= dt;
    b.errors -= dt;
    if (!e || e.dead || !g.clear(xyz(a, 1.6), xyz(e, 1.1))) {
      b.target = null;
      if (a.charge > 0 && a.weapon === 9 && a.pitch < 0) a.pitch = 0;
      return;
    }
    // Das Fadenkreuz wird nur in Abständen nachgeführt. Schnelle Wechsel
    // der Laufrichtung sind damit vor allem gegen Einsteiger wirksam.
    if (g.time < b.orient) return;
    const r = distance(a, e),
      profile = b.profile;
    if (g.time >= b.refresh) {
      const { x, y, z, vx, vy, vz } = e;
      // Nach einem Richtungswechsel zunächst am alten Punkt vorbeizielen.
      // Die Korrektur verwendet nur sichtbare, zeitlich getrennte Beobachtungen.
      const old = b.sample;
      if (old && old.vx * vx + old.vz * vz < -22) {
        b.recover = g.time + profile.track * (1 - 0.75 * b.skill);
        b.overshootX = (old.vx - vx) * profile.track * 0.42;
        b.overshootZ = (old.vz - vz) * profile.track * 0.42;
      }
      b.sample = { x, y, z, vx, vy, vz };
      b.refresh = g.time + profile.track;
    }
    if (b.errors <= 0) {
      b.errors = 0.16 + rnd(g) * 0.16;
      const spread = profile.spread * (a.grounded ? 1 : 1.65);
      b.errX = (rnd(g) * 2 - 1) * spread;
      b.errY = (rnd(g) * 2 - 1) * spread * 0.72;
    }
    if (!b.fireFor || b.fireFor <= 0 || !usable(a, a.weapon)) {
      b.choice = choose(g, a, b, r);
      b.fireFor = 0.85 + rnd(g) * 0.5;
      b.special = rnd(g);
    }
    const w = b.choice;
    i.weapon = w;
    const special = b.special < (w === 3 && b.persona.weapon === 3 ? 0.63 : 0.27);
    let alt = false,
      speed = 0,
      gravity = 0,
      height = 1.02,
      hold = false,
      release = 0;
    let target = b.sample;
    switch (w) {
      case 0:
        alt = r > 2.4;
        hold = !alt;
        release = 0.52;
        break;
      case 1:
        alt = r > 1.8;
        break;
      case 2:
        alt = r < 7;
        break;
      case 3:
        alt = special;
        hold = alt;
        speed = alt ? 18 : 21;
        gravity = 16;
        release = 0.63;
        break;
      case 4: {
        if (g.mode === 'insta') break;
        const orb = g.projectiles.find((p) => p.kind === 'orb' && p.owner === a && !p.dead);
        b.orb = orb;
        if (orb && g.clear(xyz(a, 1.6), orb)) {
          // Eine ausgewichene Kugel nicht bis zum Ende ihrer Flugzeit verfolgen.
          if (distance(orb, e) <= 5.25) {
            target = orb;
            height = 0;
          } else if (orb.age < Math.min(2.1, r / 14.5)) return;
        } else if (r > 7 && r < 26 && a.ammo[4] >= 2) {
          const moving = Math.hypot(target.vx, target.vz) > 4;
          const combo = profile.combo * (b.boss ? 1.35 : 1) * (moving ? 0.4 : 1);
          alt = b.special < combo;
          if (alt) speed = 14.5;
        }
        break;
      }
      case 5:
        alt = r < 14;
        speed = alt ? 0 : 47;
        break;
      case 6:
        alt = special && r > 6;
        speed = alt ? 29 : 39;
        break;
      case 7:
        alt = r < 11;
        break;
      case 8:
        alt = r > 10;
        speed = alt ? 24 : 48;
        gravity = alt ? 19 : 9;
        break;
      case 9:
        alt = special && r > 9 && r < 16 && !a.loaded;
        speed = alt ? 20 : 31;
        gravity = alt ? 21 : 0;
        height = 0.26;
        hold = !alt;
        release =
          b.boss && b.skill >= 0.6 ? 0.4 : b.persona.weapon === 9 ? 0.36 : b.role === 'Sprengmeister' ? 0.24 : 0.05;
        break;
      case 10:
        height = b.level < 2 ? 0.89 : b.special < 0.7 * b.skill ** 1.4 ? 1.59 : 1.05;
        break;
      case 11:
        speed = 26;
        height = 0.25;
        break;
    }
    // Lösung der Abfangzeit in der Horizontalebene. Die Schwerkraft wird am
    // geschätzten Begegnungspunkt berücksichtigt, die Vorhersage bleibt absichtlich ungenau.
    const x0 = target.x - a.x,
      z0 = target.z - a.z;
    let t = 0;
    if (speed) {
      const v2 = target.vx * target.vx + target.vz * target.vz - speed * speed,
        dot = x0 * target.vx + z0 * target.vz;
      const det = dot * dot - v2 * (x0 * x0 + z0 * z0);
      if (det > 0 && Math.abs(v2) > 0.01) t = clamp((-dot - Math.sqrt(det)) / v2, 0, 2.2);
    }
    const lead = t * (0.28 + 0.7 * b.skill);
    const drift = target === b.sample && b.recover > g.time ? (b.recover - g.time) / profile.track : 0;
    const x = x0 + target.vx * lead + (drift ? drift * b.overshootX : 0),
      z = z0 + target.vz * lead + (drift ? drift * b.overshootZ : 0);
    const y = target.y + height - a.y - 1.6 + gravity * t * t * 0.52 + clamp(target.vy * lead, -0.75, 0.75);
    // Stehenbleiben ist für neue Spieler besonders riskant. Mit schweren
    // Waffen verziehen ungeübte Schützen im Nahbereich stärker und zögern
    // beim ersten Schuss. Geschossschaden und Abklingzeit ändern sich nie.
    const heavy = w === 8 || w === 9 || w === 11;
    const hesitation = heavy ? Math.max(0, 2 - b.level) : 0;
    const correction = target === b.sample ? 1 + hesitation * clamp((14 - r) / 8, 0, 1) : 0.25;
    const yaw = Math.atan2(x, -z) + b.errX * correction;
    const pitch = Math.atan2(y, Math.hypot(x, z)) + b.errY * correction;
    const dy = angle(yaw - a.yaw),
      dp = pitch - a.pitch;
    const max = dt * profile.turn;
    a.yaw += clamp(dy, -max, max);
    a.pitch = clamp(a.pitch + clamp(dp, -max, max), -1.48, 1.48);
    if (w === 2 && r > 26 + 18 * b.skill && b.role !== 'Scharfschütze') return;
    if (
      b.react > -0.15 * hesitation ||
      Math.abs(dy) + Math.abs(dp) > 0.11 ||
      (w <= 1 && r > 4.2) ||
      (w === 9 && r < 5)
    )
      return;
    if (hold && a.charge >= release) return;
    // Ein Feuerstoss beginnt erst, wenn die gewählte Waffe einsatzbereit ist.
    // Loslassen löst aufgeladene Waffen wie beim Spieler aus.
    if (g.time >= b.burstEnd) {
      if (g.time < b.nextBurst || a.cool > dt || a.weapon !== w) return;
      b.burstEnd = g.time + profile.burst * (0.85 + rnd(g) * 0.3);
      // Vor der nächsten Rakete vorsichtig neu anvisieren.
      const rest = profile.rest * ((w === 9 ? 1.35 : 1) + 0.23 * hesitation);
      b.nextBurst = b.burstEnd + rest * (0.85 + rnd(g) * 0.3);
    }
    i.alt = alt;
    i.fire = !alt;
  }
  function support(g, a, b, i, dt) {
    if (!g.teams || b.skill < 0.2 || !usable(a, 5) || a.charge || a.carry >= 0) return false;
    if (b.target && b.persona.weapon !== 5 && b.role !== 'Begleitschutz' && b.task !== 'Begleitschutz')
      return false;
    const eye = xyz(a, 1.6);
    const ally = g.actors.find(
      (p) =>
        p !== a &&
        p.team === a.team &&
        !p.dead &&
        p.weapon === 5 &&
        (p.pressed || p.secondary) &&
        !p.linking &&
        p.links < 2 &&
        distance(a, p) < 15 &&
        Math.abs(angle(look(a, p) - a.yaw)) < 1.88 &&
        g.clear(eye, xyz(p, 1.12)),
    );
    if (!ally) return false;
    const dy = angle(look(a, ally) - a.yaw);
    const dp = Math.atan2(ally.y + 1.12 - eye.y, flat(a, ally)) - a.pitch;
    a.yaw += clamp(dy, -dt * 7, dt * 7);
    a.pitch += clamp(dp, -dt * 7, dt * 7);
    i.weapon = 5;
    i.alt = Math.abs(dy) + Math.abs(dp) < 0.09;
    return true;
  }
  M.bot = function (g, a, dt) {
    const b = (a.brain ||= init(g, a));
    const level = clamp(Math.round(g.skill ?? 1), 0, profiles.length - 1);
    // Ein Wechsel im Pausenmenü gilt sofort, auch mitten in einer Liftfahrt.
    if (level !== b.level) {
      b.level = level;
      b.profile = profiles[level];
      b.skill = level / (profiles.length - 1);
      b.target = null;
      b.scan = b.fireFor = 0;
    }
    if ((b.scan -= dt) <= 0) {
      sight(g, a, b);
      b.scan = 0.085 + (1 - b.skill) * 0.13 + rnd(g) * 0.035;
    }
    const i = { x: 0, z: 0 };
    walk(g, a, b, dt, i);
    if (!support(g, a, b, i, dt)) engage(g, a, b, i, dt);
    if (a.adrenaline >= 100 && !a.haste && (a.carry >= 0 || b.task === 'Rückzug' || b.task === 'Gegenangriff'))
      i.boost = true;
    return i;
  };
})();
