'use strict';
(() => {
  // A section ends when its last action and all scheduled reinforcements are finished.
  // A group may overlap the preceding one only with an explicit threshold or timer.
  const group = (title, n, ids, formation = 'advance', trigger = 'clear', value = 0) => ({
    kind: 'army',
    title,
    n,
    ids,
    formation,
    trigger,
    value,
  });
  const boss = (id) => ({ kind: 'boss', title: ST.types[id].name, id });
  const job = (kind, title, x, z, extra = {}) => ({ kind, title, x, z, ...extra });
  const portal = (x, z) => job('portal', 'E · Portal versiegeln', x, z);
  const generator = (x, z) => job('generator', 'Generator zerschiessen', x, z, { hp: 330 });
  const switchAt = (title, x, z) => job('switch', 'E · ' + title, x, z);
  const ride = () => job('ride', 'Auf den Lift springen · E', 0, 29);
  const scripts = [
    [
      [
        group('Vorhut auf dem Dorfplatz', 15, [0, 0, 2, 3]),
        job('bait', 'Zum Hoftor · +1 LP als Köder', -7, -32),
        group('Ein Punkt. Ein Hinterhalt.', 33, [3, 9, 0], 'ring'),
      ],
      [
        job('position', 'Durch die Scheune oder über die Weide', 0, 16),
        group('Alpabzug', 68, [0, 0, 22, 5, 9], 'westGate'),
        group('Zweite Herde', 32, [22, 3, 1], 'eastGate', 'remaining', 14),
      ],
      [
        group('Landefähre abfangen', 35, [1, 2, 3, 5]),
        switchAt('Funkgerät einschalten', 7, -32),
        job('position', 'Anflug der Landefähre', 0, -48),
        group('Die Fähre war der Köder', 48, [0, 0, 3, 9, 22], 'portals'),
        group('Abfangkeil über der Weide', 24, [6, 1, 3], 'sides', 'remaining', 12),
        group('Letzte Landekapseln', 45, [2, 22, 9, 0], 'pods'),
      ],
    ],
    [
      [
        group('Schluchtwache', 26, [0, 1, 6, 3]),
        job('key', 'Steinschlüssel bergen', -9, -33),
        group('Hinter der Fallwand', 42, [8, 3, 7], 'sides'),
      ],
      [
        switchAt('Schleuse entriegeln', 0, 0),
        group('Wasser marsch', 38, [6, 0, 1], 'portals'),
        group('Gegenstrom', 28, [8, 3, 0], 'rear', 'time', 5),
      ],
      [group('Hofstaat', 48, [0, 0, 7, 23]), boss(18)],
    ],
    [
      [
        group('Die Sandfront', 120, [0, 23, 11, 23, 10]),
        group('Grabwächter', 22, [1, 6, 13], 'sides', 'remaining', 24),
      ],
      [
        job('key', 'Sonnensiegel · Halle oder Westgalerie', 7, -34),
        switchAt('Sonnentor entriegeln', 19, -55),
        group('Fluch der Klingen', 75, [23, 23, 12, 11], 'blades'),
      ],
      [
        generator(0, -31),
        group('Sarkophage brechen auf', 37, [23, 10, 13], 'portals'),
        group('Die Sonnengarde', 52, [0, 23, 1, 11], 'sides', 'remaining', 14),
        group('Westtor', 29, [7, 23, 23, 3], 'rear'),
        boss(25),
      ],
    ],
    [
      [group('Mittagsgeschäft', 46, [2, 9, 4, 9]), group('Zum Mitnehmen', 22, [14, 7, 2], 'sides', 'time', 6)],
      [job('guard', 'E · Martin aus dem Kühlraum holen', 0, 0), group('Nachschlag', 26, [2, 9, 15], 'rear')],
      [switchAt('Grill anwerfen', 0, 26), group('Automatischer Lieferservice', 64, [9, 2, 28, 4], 'portals'), boss(19)],
    ],
    [
      [group('Talabfahrt', 45, [8, 6, 10, 22]), switchAt('Seilbahn starten', 6, -35)],
      [ride(), group('Eisbrecher', 36, [10, 12, 13, 16], 'sides')],
      [
        job('position', 'Durchbruch am Pass', 0, 5),
        group('Der Berg bricht auf', 212, [8, 22, 23, 3, 10]),
        group('Lawine der letzten Schicht', 58, [6, 8, 22], 'sides', 'remaining', 28),
        portal(0, -43),
      ],
    ],
    [
      [group('Über die Stromschnellen', 52, [11, 5, 12, 16]), switchAt('Wasser ablassen', 7, -36)],
      [job('defend', 'E · Schleuse wählen', 0, 0)],
      [group('Gravitationswache', 34, [4, 15, 16]), boss(20)],
    ],
    [
      [group('Werkschutz', 66, [7, 3, 15, 14]), generator(-7, -32), group('Spätschicht', 41, [17, 3, 28], 'sides')],
      [switchAt('Abfüllmaschine starten', 0, 30), job('escape', 'Raus aus der Presse', 0, -49, { seconds: 14 })],
      [
        generator(0, 29),
        group('Zwei offene Flanken', 104, [24, 3, 15, 16, 17], 'portals'),
        portal(-9, -34),
        portal(9, -34),
        boss(26),
      ],
    ],
    [
      [
        group('Enterkommando', 80, [13, 14, 12, 24]),
        switchAt('Schwerkraft senken', 0, -34),
        group('Schwerelose Legion', 62, [24, 6, 14, 23], 'rear'),
      ],
      [ride(), generator(7, -37), group('Reaktorverteidigung', 116, [3, 24, 17, 16, 12], 'portals')],
      [
        boss(21),
        job('position', 'Hangars sichern', 0, -44),
        group('Das Schiff atmet', 135, [3, 9, 28, 23, 24], 'sides'),
        group('Die Hangartore brechen', 108, [0, 6, 9, 23, 3], 'dropship', 'time', 5),
        group('Letzte Verteidigungslinie', 75, [24, 9, 10, 3, 15], 'portals', 'remaining', 28),
        boss(27),
      ],
    ],
  ];
  function coreDistance(g, p, v, max) {
    const a = g.task;
    if (a?.kind !== 'generator' || a.hp <= 0) return max;
    const x = a.x - p.x,
      y = a.y - p.y,
      z = a.z - p.z,
      t = x * v.x + y * v.y + z * v.z;
    return t > 0 && t < max && Math.hypot(x - t * v.x, y - t * v.y, z - t * v.z) < 2.12 ? t : max;
  }
  function damageCore(g, n) {
    const a = g.task;
    if (a?.kind !== 'generator' || a.hp <= 0) return;
    a.hp -= n;
    g.p.hit = 0.13;
    g.emit('impact', a, 0x52ffff);
    if (a.hp <= 0) {
      a.done = true;
      g.emit('boom', a, 10);
    }
  }
  // Each packet keeps its own approach sector. Interleave packets when the
  // active limit is low, so even the first reinforcements use both wings.
  function enlist(g, n, ids, formation = 'advance', entry, delay = 0) {
    if (n <= 0) return;
    const count = Math.max(3, Math.min(29, Math.ceil(n / 7)));
    const squads = [];
    const turn = g.rand() < 0.5 ? -1 : 1;
    for (let j = 0; j < count; j++) {
      const rank = j % 3;
      const lane = (j === 0 ? 0 : ((j * 0.61803398875) % 1) * 2 - 1) * turn;
      squads.push({
        lane: ST.clamp(lane + (g.rand() - 0.5) * 0.2, -1, 1),
        depth: 0.085 + 0.128 * rank + 0.062 * g.rand(),
        pause: rank * 0.37 + g.rand() * 0.34,
        pace: 0.94 + g.rand() * 0.13,
      });
    }
    g.reserves.push({ n, ids, formation, entry, placed: 0, squads, ready: g.world + delay });
    deploy(g);
  }
  function deploy(g) {
    const c = g.map.centres[g.area];
    while (g.reserves.length && g.enemies.length < g.limit) {
      const q = g.reserves[0],
        i = q.placed,
        id = q.ids[i % q.ids.length],
        type = ST.types[id],
        squad = q.squads[(i + Math.floor(i / q.squads.length)) % q.squads.length],
        s = i % 2 ? 1 : -1;
      // A follow-up overlaps live combat. A cleared front never leaves an empty arena on a timer.
      if (!i && q.ready > g.world && (g.enemies.length || g.task)) return;
      let x,
        z,
        found = false;
      for (let retry = 0; retry < 64; retry++) {
        const u = g.rand() - 0.5,
          v = g.rand() - 0.5;
        if (q.formation === 'blades' && retry < 44) {
          // Six ranks with clear fire lanes between the inner pillars. Try another
          // file if a pursuer or Ted has moved into the formation during a refill.
          const slot = (i + retry * 11) % 48;
          x = c.x + ((slot % 8) - 3.5) * 4 + u * 0.5;
          z = c.z - 26 + Math.floor(slot / 8) * 5 + v * 0.5;
        } else if (q.entry) {
          const [dx, dz, w = 12, d = 11] = q.entry[(i + Math.floor(retry / 12)) % q.entry.length];
          x = c.x + dx + u * w;
          z = c.z + dz + v * d;
        } else if (q.formation === 'ring' || retry >= 44) {
          const a = i * 2.39996 + u * 1.67;
          x = c.x + Math.sin(a) * c.w * (0.34 + v * 0.235);
          z = c.z + Math.cos(a) * c.d * (0.34 + v * 0.235);
        } else if (['portals', 'dropship', 'pods'].includes(q.formation)) {
          x = c.x + s * c.w * 0.31 + u * (retry > 15 ? 30 : 17);
          z = c.z - c.d * 0.31 + v * 19 + (type.range ? -3 : 3);
        } else if (q.formation === 'sides') {
          x = c.x + s * c.w * (0.326 + u * 0.202);
          z = c.z + c.d * (squad.lane * 0.31 + v * 0.21);
        } else {
          const spread = retry < 10 ? 1 : retry < 24 ? 2.1 : 3.6;
          const sign = q.formation === 'rear' ? 1 : -1;
          x = c.x + squad.lane * c.w * 0.352 + u * 20 * spread;
          z = c.z + sign * (squad.depth * c.d + (type.range ? 6 : -1.5) + v * 17 * spread);
        }
        if (!g.map.legal(x, z, Math.max(type.r, 1.5), g.cleared) || (x - g.p.x) ** 2 + (z - g.p.z) ** 2 < 16 * 16)
          continue;
        // Reject collisions at deployment instead of asking separation to
        // untangle coincident bodies on the first simulation frame.
        const extra = retry < 12 ? 0.92 : retry < 28 ? 0.28 : 0;
        if (
          retry < 52 &&
          g.enemies.some((e) => e.t.fly === type.fly && (e.x - x) ** 2 + (e.z - z) ** 2 < (e.r + type.r + extra) ** 2)
        )
          continue;
        found = true;
        break;
      }
      if (!found) {
        // Keep defended inlets usable even with Ted standing on one of them.
        const safe = (q.entry || q.squads.map((a) => [a.lane * c.w * 0.3, -a.depth * c.d]))
          .map(([u, v]) => ({ x: c.x + u, z: c.z + v }))
          .filter((a) => g.map.legal(a.x, a.z, 1.5, g.cleared))
          .sort((a, b) => ST.dist(g.p, b) - ST.dist(g.p, a))[0];
        if (!safe) return;
        ({ x, z } = safe);
        // Ted may be camping a narrow gate while the active cap clears.
        if (ST.dist(g.p, safe) < 16) {
          const offset = [-24, 24, -38, 38].find(
            (dz) => g.map.legal(x, z + dz, 1.5, g.cleared) && ST.dist(g.p, { x, z: z + dz }) >= 16,
          );
          if (!offset) return;
          z += offset;
        }
      }
      const e = ST.spawn(g, id, x, z);
      if (!e) break;
      // The front advances straight. Preserve the staggered phase jumps.
      if (q.formation === 'blades' || q.formation === 'westFlank') {
        if (id === 12) {
          e.wing = ST.clamp((x - c.x) / 16, -1, 1);
          e.warp = 2.3 + e.clock * 0.62;
        }
      } else if (!q.entry && !g.task) {
        // Short scripted pursuits and rescues retain their original deadlines.
        const bearing = Math.atan2(g.p.x - c.x, g.p.z - c.z);
        const wing = ((x - c.x) * Math.cos(bearing) - (z - c.z) * Math.sin(bearing)) / c.w;
        if (id === 12) e.warp = 1.87 + e.clock * 0.43;
        e.wing = ST.clamp(wing * 3.15 + (g.rand() - 0.5) * 0.48, -1, 1);
        e.pace = squad.pace * (0.93 + 0.14 * g.rand());
        e.muster = squad.pause + 0.23 * g.rand();
        e.standoff = 0.56 + 0.35 * g.rand();
        e.altitude = type.fly ? (g.rand() - 0.5) * 3.8 : 0;
      }
      e.yaw = Math.atan2(g.p.x - x, g.p.z - z);
      // Commit to the open gate for the initial stride, then resume pursuit.
      const gate = q.formation === 'westGate' && id === 5 ? -172 : q.formation === 'eastGate' && id === 3 ? -181 : 0;
      if (gate && z < gate && g.p.z > gate) {
        e.yaw = 0;
        e.dz = 1;
        e.think = Math.min(4, (gate - z) / type.speed);
      }
      if (i % 17 === 12 && g.id > 0 && g.mode === 'campaign') {
        e.elite = true;
        e.max = e.hp = Math.ceil(e.hp * 1.42);
      }
      if (++q.placed >= q.n) g.reserves.shift();
    }
  }
  function warnAt(g, x, z, kind, text) {
    g.emit('flank', { x, z, y: g.map.height(x, z) + 1.5 }, kind);
    g.notice = text;
    g.toast = 2;
  }
  // The recurring pasture hazard uses the same entrance as the second herd.
  // A single cue covers both groups if their timings overlap.
  function pastureRun(g, count) {
    if (count <= 0) return;
    if (g.world - (g.map.state.lastBell ?? -Infinity) > 3) {
      g.map.state.lastBell = g.world;
      warnAt(g, 68, -181, 'pasture', 'Kernläufer am Ostgatter!');
    }
    enlist(
      g,
      count,
      [3],
      'eastGate',
      [
        [19.5, -30, 3.6, 13],
        [19.5, -41, 3.6, 13],
      ],
      1.15,
    );
  }
  function herd(g, a) {
    // Keep the two original rosters, including their final incomplete repetitions.
    const first = a.formation === 'westGate',
      id = first ? 5 : 3,
      others = Array.from({ length: a.n }, (_, i) => a.ids[i % a.ids.length]).filter((t) => t !== id),
      count = a.n - others.length;
    // Relative to the pasture centre (46, -166). The two moving leaves in
    // passages.js span x=15..27 and 63..75. Leave the workshop and the east meadow clear.
    if (first) {
      g.map.state.herd = g.world;
      g.emit('cowbells');
      enlist(g, count, [id], a.formation, [[-25, -19, 10, 15]]);
      enlist(g, others.length, others, a.formation, [
        [-20, -45],
        [-3, -41],
        [14, -48],
        [-6, -62],
      ]);
    } else {
      enlist(g, others.length, others, a.formation, [
        [-3, -49],
        [12, -55],
        [26, -61],
      ]);
      pastureRun(g, count);
    }
  }
  function encounter(g) {
    const a = g.script[g.cursor++],
      c = g.map.centres[g.area];
    g.stageTime = g.time;
    g.task = null;
    g.formation = null;
    g.title = a.title;
    if (a.kind === 'army' || a.kind === 'boss') {
      g.wave++;
      g.round++;
      g.fighting = true;
      if (g.id === 4 && g.area === 2 && g.wave === 1) {
        g.mountainOpen = g.world;
        g.emit('boom', { x: c.x, y: 6, z: c.z - 58 }, 18);
      }
      g.formation = a.formation;
      if (a.kind === 'boss') {
        g.title = {
          18: 'Felskrone treffen',
          19: 'Über den Ring springen',
          20: 'Dem Sog entkommen',
          21: 'Zielkreise meiden',
          25: 'Dem Sandkreuz ausweichen',
          26: 'Feuerbefehl unterbrechen',
          27: 'Das Herz treffen',
        }[a.id];
        ST.spawn(g, a.id, c.x, c.z - 23);
        g.say('boss', true);
        g.pending.push({ when: g.time + 3.7, who: 'lara', text: a.title + ' · ' + ST.types[a.id].info });
      } else {
        if (['portals', 'pods', 'dropship'].includes(a.formation)) g.emit('arrival', a.formation);
        g.entryTime = g.world;
        if (a.formation === 'blades') {
          enlist(g, 48, a.ids, a.formation);
          enlist(
            g,
            a.n - 48,
            a.ids,
            'westFlank',
            [
              [-34, -32],
              [-48, -44],
              [-32, -58],
            ],
            2.6,
          );
        } else if (a.formation === 'westGate' || a.formation === 'eastGate') {
          herd(g, a);
        } else if (g.id === 2 && g.area === 0 && a.trigger === 'remaining') {
          enlist(g, a.n - 8, a.ids, a.formation);
          enlist(g, 8, [1, 6, 13], 'gallery', [
            [-58, -59],
            [-24, -55],
          ]);
        } else if (g.id === 0 && g.area === 0 && g.map.state.bypassed) {
          // Leave the bait on the ground and the ambush has to come out from the gate.
          g.formation = 'sides';
          enlist(g, a.n, a.ids, 'sides', [
            [41, -31],
            [-24, -38],
          ]);
        } else enlist(g, a.n, a.ids, a.formation);
        if (g.id === 0 && g.area === 0 && g.map.state.bypassed) g.title = 'Hinterhalt am Hoftor';
        if (g.id === 7 && g.area === 2 && a.formation) g.map.state.hangar ??= g.world;
      }
      for (const item of g.map.items)
        if (item.k === 10 && item.slot === undefined && Math.abs(c.z - item.z) < 55) item.taken = false;
      g.emit('wave', g.wave);
      return;
    }
    g.fighting = false;
    g.task = { ...a, x: c.x + a.x, z: c.z + a.z };
    const t = g.task;
    t.y = g.map.height(t.x, t.z) + 1.9;
    if (t.kind === 'ride') t.y = g.map.platforms[0].h + 1;
    if (t.kind === 'defend') {
      selectStation(g, t);
      if (!t.done)
        g.radio('lara', 'Drei Schleusen. Du wählst die Reihenfolge. Drück E an einem goldenen Rad und deck es!');
    }
    if (t.kind === 'escape') {
      if (g.flight) return startRunways(g, t, true);
      t.deadline = g.time + t.seconds;
      t.next = 0;
      enlist(g, 14, [3, 3, 28, 12], 'pursuit', [
        [-10, 56],
        [10, 56],
        [-38, -34],
        [38, -34],
      ]);
      g.radio('diana', 'Die Presse fällt! Übers Band oder durch die Seitengänge. Nicht auf die Nachtschicht warten!');
    }
    if (t.kind === 'bait') g.radio('martin', 'Eine einzige Kalorie. Was soll da schon passieren?');
  }
  // Fronts are offsets from the Steinuhr. Attackers cross the same decks as Ted.
  const fronts = [
    {
      callsign: 'Westufer',
      first: [
        [-51, -36],
        [-39, -30],
      ],
      second: [
        [-9, 31],
        [-53, -15],
      ],
      ids: [5, 5, 11, 28],
    },
    {
      callsign: 'Oststeg',
      first: [
        [11, 33],
        [48, -32],
      ],
      second: [
        [36, -15],
        [52, -27],
      ],
      ids: [23, 5, 23, 12],
    },
    {
      callsign: 'Nordwehr',
      first: [
        [-38, -31],
        [38, -31],
      ],
      second: [
        [-9, 8],
        [9, 13],
      ],
      ids: [11, 23, 28, 5],
    },
  ];
  function selectStation(g, t) {
    const choices = g.map.stations.filter((a) => !g.defended.includes(a.id));
    if (!choices.length) {
      t.done = true;
      return;
    }
    const a = choices.reduce((a, b) => (ST.dist(g.p, a) <= ST.dist(g.p, b) ? a : b));
    Object.assign(t, a, { y: g.map.height(a.x, a.z) + 1.9, started: false, reinforced: false });
  }
  function defend(g, t, input) {
    if (t.done) return;
    if (!t.started) {
      selectStation(g, t);
      if (!input.use || ST.dist(g.p, t) >= 4.2) return;
      const f = fronts[t.id];
      t.started = true;
      t.hp = 220;
      t.next = g.time + 5;
      g.map.activated[1] = g.world;
      g.p.power[6] = Math.max(g.p.power[6] || 0, 2);
      g.emit('gate');
      g.radio('diana', f.callsign + ' unter Beschuss! Nachschub in fünf Sekunden.');
      enlist(g, 18, f.ids, 'sluice', f.first);
    }
    if (t.hp <= 0) {
      g.loss = 'Die Schleuse ist gebrochen. Halte die Nahkämpfer vom Rad fern.';
      g.status = 'lost';
      return;
    }
    if (!t.reinforced && g.time >= t.next) {
      t.reinforced = true;
      const f = fronts[t.id];
      enlist(g, t.id === 2 ? 16 : 15, f.ids, 'sluice', f.second);
      g.emit('wave', g.wave);
    }
    if (!t.reinforced || g.reserves.length || g.enemies.length) return;
    g.defended.push(t.id);
    g.map.state.drain = g.world;
    g.emit('drain');
    g.flow = ST.field(g);
    g.bullets.length = g.marks.length = 0;
    if (t.id === 0) ST.pickup(g, 10);
    if (t.id === 1) g.p.armor = Math.min(200, g.p.armor + 45);
    if (t.id === 2) g.p.hp = Math.min(200, g.p.hp + 50);
    g.p.hp = Math.max(55, g.p.hp);
    g.notice = ['Munitionslager', 'Panzerung +45', 'Heilquelle'][t.id] + ' · Kontrollpunkt';
    g.toast = 2.4;
    g.emit('gate');
    selectStation(g, t);
    if (t.done) g.radio('martin', 'Alle Schleusen dicht. Jetzt noch den Gravitationskern knacken!');
    ST.checkpoint(g);
  }
  function escapeCutoff(g) {
    // The pursuing shift stays behind. No kill credit and no pending waves beyond the lock.
    g.grave.push(...g.enemies);
    g.enemies.length = g.reserves.length = g.bullets.length = g.marks.length = 0;
  }
  function startRunways(g, t, restoring) {
    escapeCutoff(g);
    g.flight = true;
    g.cleared = g.map.state.cleared = 2;
    if (!restoring) {
      g.flow = ST.field(g);
      g.p.hp = Math.max(65, g.p.hp);
      g.notice = 'Verladestege · Kontrollpunkt';
      g.toast = 2;
      ST.checkpoint(g);
    }
    const lane = g.map.runways[0];
    Object.assign(t, {
      leg: 2,
      title: 'Flucht · Steg wählen',
      x: lane.x,
      z: lane.z,
      y: 1.9,
      deadline: g.time + 12,
      next: 0,
      crossed: false,
    });
    enlist(g, 19, [3, 3, 12, 9], 'pursuit', [
      [-10, -24],
      [10, -24],
      [-40, -33],
    ]);
    enlist(g, 8, [28, 24], 'intercept', [
      [-52, -116],
      [6, -116],
    ]);
    g.radio('diana', 'Links der breite Ladesteg, rechts der kurze Weg unter Beschuss. Durch bis zur gelben Säule!');
  }
  function runways(g, t, dt) {
    const [quick, safe] = g.map.runways;
    if (!t.crossed && g.p.z <= quick.z) {
      t.crossed = true;
      t.title = 'Flucht · Zum Portalkern';
      t.z = g.map.centres[2].z + 50;
      t.x = (quick.x + safe.x) / 2;
    }
    if (!t.crossed) t.x = g.p.x < (quick.x + safe.x) / 2 ? safe.x : quick.x;
    if (t.crossed && ST.dist(g.p, t) < 4.5) {
      escapeCutoff(g);
      g.flight = false;
      t.done = true;
      g.emit('gate');
    } else if ((t.next -= dt) <= 0) {
      t.next = 0.92;
      g.marks.push({ x: quick.x, z: Math.max(quick.z - 16, Math.min(quick.z + 16, g.p.z - 8)), r: 5.4, t: 0.91 });
    }
  }
  function pressTime(task, index) {
    return task.deadline - (12 - index * 1.8);
  }
  function taskTick(g, input, dt) {
    const t = g.task,
      p = g.p,
      d = ST.dist(p, t),
      near = d < 4.2;
    if (t.kind === 'generator') return;
    if (t.kind === 'defend') return defend(g, t, input);
    if (t.kind === 'escape') {
      if (g.time >= t.deadline) {
        g.loss = 'Schichtende. Die Fluchtzeit ist abgelaufen.';
        g.status = 'lost';
        return;
      }
      if (g.flight) return runways(g, t, dt);
      if (d < 2.9) return startRunways(g, t, false);
    }
    if (t.kind === 'position' || t.kind === 'key' || t.kind === 'bait' || t.kind === 'escape') {
      // A broad front across every route replaces point checks for pure movement cues.
      // Picking up an actual key or the optional bait still requires contact.
      const span = g.map.centres[g.area];
      if (t.kind === 'position' && p.z <= t.z + (g.id === 0 && g.area === 1 ? 38 : g.id === 4 ? 36 : 14)) {
        t.done = true;
        return;
      }
      if (t.kind === 'bait' && d >= 2.9 && p.z <= span.z - span.d / 2 + 16) {
        t.done = true;
        g.map.state.bypassed = true;
        return;
      }
      if (d < 2.9) {
        if (t.kind === 'bait') {
          p.hp = Math.min(200, p.hp + 1);
          g.notice = '+1 LP';
          g.toast = 2;
        }
        if (t.kind === 'key') {
          g.keys++;
          g.map.state.seal = g.world;
          g.radio(
            'lara',
            g.id === 2 ? 'Das Siegel passt. Folge der Lichtspur zum Tor!' : 'Der Schlüssel passt. Zum Wasserfall!',
          );
        }
        t.done = true;
        g.emit('pickup', 0);
      } else if (t.kind === 'escape') {
        // Each press closes once, in the same order as its animated piston.
        const row = t.crushed ?? 0;
        if (row < 7 && t.hiss !== row && g.time >= pressTime(t, row) - 0.64) {
          t.hiss = row;
          g.emit('press', { x: t.x, z: t.z + 79 - row * 12 });
        }
        if (row < 7 && g.time >= pressTime(t, row)) {
          t.crushed = row + 1;
          const z = t.z + 79 - row * 12;
          g.emit('boom', { x: t.x, y: 1, z }, 6);
          if (Math.abs(p.z - z) < 3 && Math.abs(p.x - t.x) < 9.5) ST.hurt(g, 48, { x: t.x, z });
          for (const e of g.enemies)
            if (!e.t.fly && Math.abs(e.z - z) < 3 && Math.abs(e.x - t.x) < 9.5) ST.hit(g, e, 480);
        }
        if ((t.next -= dt) <= 0) {
          t.next = 0.68;
          for (let j = -2; j <= 2; j++)
            g.marks.push({ x: t.x + j * 6, z: t.z + (80 * (t.deadline - g.time)) / t.seconds, r: 4.5, t: 0.85 });
        }
      }
    } else if (t.kind === 'ride') {
      const lift = g.map.platforms[0];
      if (!t.started && input.use && near && p.y >= lift.h + 1.6) {
        t.started = true;
        lift.active = true;
        g.radio('diana', 'Festhalten! Die Flieger haben keine gültigen Billette.');
        enlist(g, 12, [6, 14], 'sides');
      }
      if (t.started) {
        const aboard = Math.abs(p.x - lift.x) < 4.55 && Math.abs(p.z - lift.z) < 4.55 && p.y >= lift.h + 1.5;
        if (!aboard) {
          t.title = 'Zurück auf die Plattform';
          const ground = g.map.height(lift.x, lift.z, true);
          lift.h = Math.max(ground + 0.7, lift.h - 3 * dt);
          t.y = lift.h + 1;
          return;
        }
        t.title = 'Fahrt sichern';
        const dz = Math.max(-dt * 6, lift.end - lift.z);
        lift.z += dz;
        p.z += dz;
        t.z = lift.z;
        const y = 1 + 5 * Math.sin((Math.PI * (lift.start - lift.z)) / (lift.start - lift.end));
        const next = Math.min(lift.h + dt * 3, y);
        p.y += next - lift.h;
        lift.h = next;
        t.y = next + 1;
        if (lift.z <= lift.end) {
          lift.active = false;
          t.done = true;
          lift.h = 0.08;
        }
      }
    } else if (t.kind === 'guard') {
      if (!t.started && input.use && near) {
        t.started = true;
        t.hp = 160;
        t.until = g.time + 19;
        t.next = g.time + 8;
        g.radio('martin', 'Neunzehn Sekunden, dann ist mein Burger aufgetaut. Deck mich!');
        enlist(g, 24, [9, 2, 9], 'sides');
      }
      if (t.started) {
        if (g.time >= t.next) {
          t.next = Infinity;
          enlist(g, 24, [9, 9, 2], 'ring');
        }
        if (t.hp <= 0) g.status = 'lost';
        else if (g.time >= t.until) {
          t.done = true;
          g.radio('martin', 'Burger warm, Martin ganz. Danke, General.');
        }
      }
    } else if (input.use && near) {
      t.done = true;
      g.emit('gate');
      if (t.kind === 'switch') {
        g.map.activated[g.area] = g.world;
        if (g.id === 1 || g.id === 5) g.emit('drain');
        if (g.id === 1 || g.id === 5) p.power[g.id === 1 ? 7 : 6] = 6;
        if (g.id === 2) {
          for (let j = g.map.blocks.length - 1; j >= 0; j--) if (g.map.blocks[j].coffin) g.map.blocks.splice(j, 1);
          g.flow = ST.field(g);
        }
        if (g.id === 2) g.radio('lara', 'Klingen in der Halle! Verstärkung kommt aus der Westgalerie.');
      }
      if (g.id === 7) {
        g.gravity = 0.34;
        g.radio('lara', 'Ein Drittel Schwerkraft. Denk an die Landung!');
      }
      if (g.id === 6 && g.area === 1) g.radio('ted', 'Martin, ich glaube, deine Versicherung zahlt das nicht.');
      if (t.kind === 'portal') g.emit('boom', t, 9);
    }
  }
  function beginSection(g) {
    g.script = scripts[g.id][g.area];
    g.cursor = g.flight ? g.script.findIndex((a) => a.kind === 'escape') : 0;
    g.task = null;
    g.reserves = [];
    g.bridge = false;
    g.approach = false;
    g.lastProgress = g.time;
    g.nearestGoal = Infinity;
    encounter(g);
  }
  // A patrol can follow a retreating player into the next district. Scripted
  // reinforcements must all be deployed before that crossing can open.
  function crossing(g) {
    const link = g.map.links[g.area];
    if (!g.bridge && g.p.z < link.z + link.d / 2 + 16) {
      g.bridge = true;
      const aerial = g.area === 0 && [1, 4, 5, 7].includes(g.id);
      const ids = aerial
        ? [6, 6, 1, 6, 1]
        : [
            [0, 9, 5],
            [8, 1],
            [1, 6, 13],
            [2, 9],
            [6, 8],
            [11, 5],
            [3, 15],
            [13, 24],
          ][g.id];
      const n = aerial ? 10 : g.area === 0 ? 5 : 7;
      const next = g.map.centres[g.area + 1];
      const depth = next.z + next.d / 2;
      const ways = g.map.floors.filter((f) => f.link === g.area + 1);
      if (aerial) g.radio('lara', 'Über der Brücke! Sie kommen von beiden Seiten.');
      // Reinforcements emerge from far ends. Do not place a late arrival at Ted's feet.
      for (let i = 0; i < n; i++) {
        const gate = ways[i % ways.length];
        const x = gate.x + (i % 2 ? 1 : -1) * (3 + (i % 4) * 2.8),
          z = depth - 7 - (i % 5) * 4;
        if (ST.dist(g.p, { x, z }) < 16) continue;
        const e = ST.spawn(g, ids[i % ids.length], x, z);
        if (e) {
          e.wing = Math.sign(x - gate.x);
          e.cool += 0.5;
          e.pursuing = true;
        }
      }
    }
    const c = g.map.centres[g.area + 1];
    if (g.p.z <= c.z + c.d / 2 - 2) ST.enter(g, g.area + 1);
  }
  function approach(g) {
    if (g.approach || !g.task || g.task.done) return;
    const c = g.map.centres[g.area];
    if (g.id === 2 && g.area === 1 && g.task.kind === 'key' && g.p.z < c.z + 41 && ST.dist(g.p, g.task) > 8) {
      if (g.p.x < c.x - 17) {
        // The reliefs shelter the crossing. Telegraph the exit before the patrol
        // steps out beyond the last pillar, while the seal is still ahead.
        if (g.p.z > c.z + 3) return;
        warnAt(g, -72, -220, 'gallery', 'Hinterhalt am Galerieausgang!');
        enlist(
          g,
          6,
          [5, 23, 9],
          'gallery',
          [
            [-28, -43],
            [-12, -39],
          ],
          0.7,
        );
      } else {
        enlist(g, 5, [1, 13, 6], 'gallery', [
          [30, -21],
          [-27, -34],
        ]);
        g.emit('gate');
      }
      g.approach = true;
    } else if (g.id === 2 && g.area === 2 && g.task.kind === 'generator' && g.p.z < c.z + 55) {
      g.approach = true;
      enlist(g, 6, [23, 1, 10], 'guard', [
        [23, -12],
        [-28, -25],
      ]);
    }
  }
  function direct(g, input, dt) {
    if (g.cleared > g.area && !g.flight) {
      if (g.area === 2) return;
      crossing(g);
      return;
    }
    deploy(g);
    if (g.task) {
      approach(g);
      taskTick(g, input, dt);
      if (!g.task.done || g.status !== 'play') return;
      if (g.task.kind === 'guard') g.protectedMartin = true;
      if (g.enemies.length || g.reserves.length) {
        g.title = 'Durchbruch sichern';
        g.fighting = true;
      }
      g.task = null;
    }
    const next = g.script[g.cursor];
    if (next?.trigger === 'time' && g.time - g.stageTime < next.value) return;
    let following = 0;
    for (const e of g.enemies) if (e.pursuing) following++;
    const live = g.enemies.length - following;
    if (g.enemies.some((e) => e.t.boss && e.hp > 0)) return;
    const finish = !next && g.area < 2 && !(g.id === 5 && g.area === 1) && !(g.id === 6 && g.area === 1);
    const open = finish && live <= Math.min(9, Math.ceil(g.limit * 0.12));
    // The seal, consoles and subsequent formations remain usable under fire.
    const quiet =
      !g.reserves.length &&
      (live === 0 ||
        open ||
        (next?.kind === 'switch' && g.id === 2 && g.keys) ||
        (next && !['boss', 'defend', 'escape'].includes(next.kind) && live <= 4));
    if (
      !quiet &&
      !(next?.trigger === 'remaining' && !g.reserves.length && g.enemies.length <= next.value) &&
      !(next?.trigger === 'time' && g.time - g.stageTime >= next.value)
    )
      return;
    if (next) {
      if (next.kind === 'boss' && (live || g.enemies.length >= g.limit)) return;
      encounter(g);
    } else {
      g.fighting = false;
      g.cleared = g.map.state.cleared = g.area + 1;
      g.formation = null;
      g.map.state.opening[g.area + 1] = g.world;
      g.flow = ST.field(g);
      for (const e of g.enemies) e.pursuing = true;
      if (!g.enemies.length) g.bullets.length = g.marks.length = 0;
      g.emit('gate');
      g.dialogue();
    }
  }
  function hint(g) {
    const t = g.task;
    if (!t) return g.title;
    if (t.kind === 'generator') return t.title + ' · ' + Math.max(0, Math.ceil(t.hp / 3.3)) + ' %';
    if (t.kind === 'guard' && t.started)
      return 'Martin · ' + Math.ceil(t.hp) + ' LP · ' + Math.ceil(t.until - g.time) + ' s';
    if (t.kind === 'defend') {
      if (t.done) return 'Drei Schleusen gesichert';
      const count = g.defended.length + '/3';
      if (!t.started) return 'E · Schleuse ' + t.name + ' · ' + count;
      const next = t.reinforced ? ' · ' + g.enemies.length + ' Gegner' : ' · +' + Math.ceil(t.next - g.time) + ' s';
      return t.name + ' · ' + t.hp + ' LP' + next;
    }
    if (t.kind === 'escape') return t.title + ' · ' + Math.ceil(t.deadline - g.time) + ' s';
    return t.title;
  }
  function help(g) {
    const t = g.task;
    if (g.mode === 'lab') return 'Q öffnet alle Waffen. E stellt eine neue Zielgruppe auf. Munition ist unbegrenzt.';
    if (g.mode === 'rush') return 'Besiege alle sieben Bosse. Ziele auf die leuchtenden Schwachstellen.';
    if (g.mode === 'survival')
      return 'Jede fünfte Welle bringt einen Boss. Zwischen den Kämpfen bekommst du Nachschub.';
    if (g.cleared === 3) return 'Betritt das goldene Signal am Ende des Gebiets und drücke E.';
    if (g.flight)
      return 'Wähle links den breiten Ladesteg oder rechts die direkte Route unter Beschuss. Lass die Nachtschicht zurück.';
    if (g.cleared > g.area) return 'Der Durchgang ist offen. Kämpfe dich weiter oder lass die Verfolger hinter dir.';
    if (!t) return 'Bleib in Bewegung. F ruft Diana. H blendet die Richtung ein. Die Karte zeigt die Zugänge.';
    return {
      defend:
        'Wähle mit E eine goldene Schleuse. Wehre beide Wellen ab. West gibt Munition, Ost Rüstung und Nord heilt. Grün bedeutet gesichert.',
      guard: 'Aktiviere Martins Sender mit E. Halte die Angreifer 19 Sekunden lang von ihm fern.',
      escape: 'Erreiche die goldene Markierung vor Ablauf der Zeit. Lass dich nicht in die roten Kreise drängen.',
      ride: 'Spring auf das leuchtende Deck. E setzt die Plattform in Bewegung. Sie wartet, falls du abspringst.',
      generator: 'Ziele auf den rotierenden roten Kern und feuere, bis der Generator explodiert.',
      key: 'Berühre das goldene Artefakt. Es entriegelt den nächsten Abschnitt.',
      switch: 'Gehe zum türkisfarbenen Bedienpult und drücke E.',
      portal: 'Stell dich in die violetten Ringe und drücke E.',
      bait: 'Nimm das rote Kreuz oder lauf am Brunnen vorbei zum Hoftor. Hinter den Zäunen lauert die Vorhut.',
      position: 'Wähle deinen Weg durch das Gebiet. Die nächste Gruppe rückt über die ganze Breite an.',
    }[t.kind];
  }
  Object.assign(ST, {
    pressTime,
    help,
    scripts,
    enlist,
    pastureRun,
    beginSection,
    direct,
    coreDistance,
    damageCore,
    hint,
  });
})();
