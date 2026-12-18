'use strict';
(() => {
  const M = (globalThis.MIA = globalThis.MIA || {}),
    signs = [-1, 1];
  M.maps = [
    [
      'Orbital Divide',
      'Drei Brücken über der Nachtseite des Planeten. Die obere Schiene liegt im Visier beider Stationen. Der Versorgungstunnel schützt den Rückweg.',
    ],
    [
      'Iron Cathedral',
      'Im Kirchenschiff kreuzen sich vier Schussbahnen. Der Glockenstuhl beherrscht die Emporen. Durch die Krypta gelangst du ungesehen hinter die Kanzel.',
    ],
    [
      'Magma Foundry',
      'Zwischen den Pressen fliesst flüssiger Stahl. Die Ladekräne zeigen den Weg zum oberen Wartungssteg. Ein Fehltritt endet im Schmelzbad.',
    ],
    [
      'Skyline 2099',
      'Vom gläsernen Bürotrakt über die Hängebrücke zum Dachgarten. Unter dem Luftverkehr schweben zwei Expresslifte.',
    ],
    [
      'Polar Front',
      'Die Kuppe am Richtfunkmast ist weit sichtbar. Weiche über die Eisrinne aus oder nimm den Tunnel unter dem Schneefeld.',
    ],
    [
      'Sunken Temple',
      'Wasser unter den Ruinen verbirgt einen Durchgang. Die alten Tore bringen dich vom Grund der Zisterne zurück ins Sonnenlicht.',
    ],
    [
      'Reactor Nine',
      'Zwei gewendelte Aufgänge und kurze Sprungwege um den schwebenden Kern. Halte Abstand von den Stromschienen im inneren Ring.',
    ],
    [
      'Desert Citadel',
      'Zwei Festungen kämpfen um das abgestürzte Trägerschiff. Zwischen Felsentoren und Geschütztürmen führen Brücken auf den Rumpf.',
    ],
    [
      'Orbital Dominion',
      'Vom Hangar über den Reaktorsteg zur gegnerischen Dose. Bei niedriger Schwerkraft auf der Aussenbrücke wartet die Supernova. Im Wartungstunnel entkommst du dem Kreuzfeuer.',
    ],
  ].map(([name, desc]) => ({ name, desc }));
  const pt = ([x, y, z]) => ({ x, y, z });
  M.makeMap = function (id) {
    const m = {
      id,
      ...M.maps[id],
      gravity: id === 0 ? 13 : 23,
      killY: [-15, -12, -4, -25, -15, -14, -8, -16][id],
      boxes: [],
      ramps: [],
      lifts: [],
      pads: [],
      portals: [],
      passages: [],
      points: [],
      bases: [],
      spawns: [],
      items: [],
      nodes: [],
      views: [],
      hazards: [],
    };
    function block(x, bottom, z, w, h, d, style = 'wall', team = -1) {
      m.boxes.push({ x, y: bottom + h * 0.5, z, w, h, d, style, team });
    }
    function slab(x, y, z, w, d, style = 'deck', h = 0.65, team = -1) {
      block(x, y - h, z, w, h, d, style, team);
    }
    function slope(x, y, z, w, d, h, axis, sign, style = 'ramp') {
      m.ramps.push({ x, y, z, w, h, d, axis, sign, style });
    }
    const ids = new Map();
    function node(a) {
      const key = a.join();
      if (!ids.has(key)) {
        ids.set(key, m.nodes.length);
        m.nodes.push({ ...pt(a), links: [] });
      }
      return ids.get(key);
    }
    function link(i, j) {
      const links = m.nodes[i].links;
      if (i !== j && !links.includes(j)) links.push(j);
    }
    function path(...points) {
      let i = node(points[0]);
      for (let k = 1; k < points.length; k++) {
        const a = points[k - 1],
          b = points[k],
          count = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 7);
        for (let t = 1; t <= count; t++) {
          const j = node(t === count ? b : a.map((v, n) => v + ((b[n] - v) * t) / count));
          link(i, j);
          link(j, i);
          i = j;
        }
      }
    }
    // Die Markierungen und das Wegenetz nutzen dieselben Fusspositionen.
    // Einzelne Wendepunkte statt aller interpolierten Knoten reichen zum Beschildern.
    function passage(name, ...points) {
      path(...points);
      m.passages.push({ name, points: points.map(pt) });
    }
    function transit(kind, a, b, from, extra = {}) {
      path(from, a);
      const i = node(a),
        dest = node(b);
      Object.assign(m.nodes[i], { kind, dest, ...extra });
      link(i, dest);
    }
    function jump(a, b, from, t = 0.99) {
      const [x, y, z] = a;
      m.pads.push({ x, y, z, vx: (b[0] - x) / t, vy: (b[1] - y) / t + t * m.gravity * 0.5, vz: (b[2] - z) / t });
      transit('pad', a, b, from);
    }
    function port(a, b, from) {
      m.portals.push({ ...pt(a), to: pt(b) });
      transit('portal', a, b, from);
    }
    function lift(a, b, from) {
      const [x, y, z] = a;
      transit('lift', a, b, from, { lift: m.lifts.length });
      m.lifts.push({ x, y: y - 0.25, z, w: 4, h: 0.5, d: 4, lo: y - 0.25, hi: b[1] - 0.25 });
    }
    function give(a, type, weapon) {
      m.items.push({ ...pt(a), type, weapon });
    }
    function gun(a, weapon) {
      give(a, 'weapon', weapon);
    }
    function view(eye, target) {
      m.views.push({ eye: pt(eye), target: pt(target) });
    }
    function control(...loc) {
      m.points = loc.map(pt);
    }
    // Die Sockel bleiben beidseitig gleich weit vom Zentrum entfernt.
    // Zwei Stirnwände verdecken alle Startplätze, der mittlere Durchlass bleibt frei.
    function bases(distance, width = 18, roof = 5) {
      m.distance = distance;
      for (const s of signs) {
        const x = s * distance,
          team = (s + 1) / 2,
          c = [x, 0, 0];
        m.bases.push(pt(c));
        slab(x, 0, 0, 12, width, 'base', 1, team);
        block(x + s * 5.8, 0, 0, 0.4, roof, width, 'back', team);
        for (const j of signs) {
          block(x - s * 4.8, 0, j * 4.9, 1, roof, 7.5, 'gate', team);
          block(x + s * 4, 0, j * (width / 2 - 0.25), 3, roof, 0.5, 'wall', team);
          path(c, [x, 0, 3 * j], [x, 0, 6 * j]);
          for (const dx of [-2, 2])
            for (const z of [2.4, 6.3]) {
              const p = [x + dx * s, 0, j * z];
              path(p, [x, 0, (z < 3 ? 3 : 6) * j]);
              m.spawns.push({ ...pt(p), team, yaw: Math.atan2(-s * (4.8 + dx), j * z) });
            }
        }
        if (roof > 0) slab(x, roof + 0.5, 0, 12, width, 'roof', 0.5, team);
        path(c, [x - 6 * s, 0, 0]);
        gun([x - s * 6.65, 0, 0], 1);
        gun([x, 0, -3], 2);
        give([x, 0, 3], 'light');
        give([x, 0, -6], 'health');
        gun([x, 0, 6], 5);
      }
    }
    switch (id) {
      case 0: {
        bases(38);
        slab(0, 0, 0, 20, 20, 'deck', 1.3);
        slab(0, 0, -17, 48, 7, 'grid');
        // Die Hochbrücke steht über der Wartungsrinne.
        slab(0, 5, -17, 40, 7, 'deck');
        for (const x of [-15, -5, 5, 15]) block(x, 0, -20.2, 0.58, 5, 0.58, 'support');
        slab(0, -4, 17, 40, 8, 'grid');
        for (const s of signs) {
          slab(21 * s, 0, 0, 22, 7, 'grid');
          path([32 * s, 0, 0], [25 * s, 0, 0], [17 * s, 0, 0], [10 * s, 0, 0], [0, 0, 0]);
          for (const j of signs) {
            slab(38 * s, 0, 15 * j, 12, 12, 'deck', 0.8, (s + 1) / 2);
            const z = 17 * j,
              y = j < 0 ? 5 : -4;
            slope(26 * s, y / 2, z, 12, 7, Math.abs(y), 'x', j * s);
            path(
              [38 * s, 0, 6 * j],
              [38 * s, 0, z],
              [32 * s, 0, z],
              [20 * s, y, z],
              [17 * s, y, z],
              [8 * s, y, z],
              [0, y, z],
            );
            give([38 * s, 0, z], 'ammo', j < 0 ? 10 : 9);
          }
          for (const j of signs) block(s * 6, 0, j * 5, 2, 2.9, 3, 'screen');
          block(s * 12, -4, 13.25, 16, 3.8, 0.5, 'wall');
          block(s * 12, -4, 20.75, 16, 3.8, 0.5, 'wall');
          slab(s * 12, 0, 17, 16, 8, 'roof', 0.4);
          jump([17 * s, 0, -2.3], [17 * s, 5, -17], [17 * s, 0, 0], 1.2);
          port([8 * s, -4, 19.5], [s * 10, 0, 0], [8 * s, -4, 17]);
          path([8 * s, 5, -17], [8 * s, 5, -14.7]);
          jump([8 * s, 5, -14.7], [0, 0, 0], [8 * s, 5, -17], 1.5);
          gun([25 * s, 0, 0], 4);
          gun([17 * s, 5, -17], 10);
          gun([17 * s, -4, 17], 9);
          give([8 * s, -4, 17], 'health');
          give([10 * s, 0, 0], 'ammo', 4);
          gun([38 * s, 0, 11], s === 1 ? 7 : 8);
        }
        slab(0, 0, 10.5, 6, 1);
        slab(0, -4, 14, 4, 2, 'grid');
        lift([0, -4, 13], [0, 0, 10], [0, -4, 16]);
        path([0, -4, 17], [0, -4, 16]);
        path([0, 0, 10], [0, 0, 0], [0, 0, -8]);
        for (const s of signs) {
          path([0, 0, -8], [0, 0, -17], [17 * s, 0, -17]);
          give([17 * s, 0, -17], 'shield');
        }
        slab(0, 0, -11.75, 6, 3.5, 'grid');
        gun([0, 5, -17], 11);
        give([0, 0, -8], 'damage');
        give([0, -4, 17], 'mega');
        gun([0, 0, 6], 6);
        control([0, 5, -17], [0, 0, 0], [0, -4, 17]);
        view([-20, 13, 27], [6, 1, -3]);
        view([-31, 1.65, 0], [-2, 1, 0]);
        view([12, 8, -17], [-27, 3, -16]);
        view([2, 3, 2], [36, 2, 0]);
        view([19, -2.3, 17], [-10, -2, 17]);
        view([35, 2, -3], [38, 1, 1]);
        view([3, 6, -12], [-29, 3, 2]);
        view([4, 6, 13], [39, 3, 1]);
        break;
      }
      case 1: {
        bases(29, 18, 7);
        slab(0, 0, 0, 46, 20, 'stone', 1);
        for (const s of signs) {
          path([23 * s, 0, 0], [16 * s, 0, 0], [8 * s, 0, 0], [0, 0, 0]);
          for (const j of signs) {
            block(10 * s, -0.1, 6.4 * j, 2.8, 22, 2.8, 'pillar');
            block(20 * s, -0.1, 6.4 * j, 2.8, 22, 2.8, 'pillar');
            slab(29 * s, 0, j * 14.5, 12, 11, 'stone');
            slope(17 * s, 2.5, j * 15, 12, 5, 5, 'x', -s, 'steps');
            path([29 * s, 0, 6 * j], [29 * s, 0, 15 * j], [23 * s, 0, 15 * j], [11 * s, 5, 15 * j], [0, 5, 15 * j]);
            gun([29 * s, 0, 15 * j], j > 0 ? 8 : 7);
            give([11 * s, 5, j * 15], 'ammo', j > 0 ? 8 : 7);
            slab(17 * s, -4, 15 * j, 12, 6, 'grid');
            path([8 * s, 0, 0], [6 * s, 0, 4 * j], [6 * s, 0, 10 * j], [6 * s, -4, 18 * j], [0, -4, 18 * j]);
            path([6 * s, -4, 18 * j], [10 * s, -4, 18 * j]);
            slope(6 * s, -2, j * 14, 5, 8, 4, 'z', -j);
          }
          slab(0, 5, s * 15, 22, 6, 'grid');
          slab(0, -4, s * 18, 22, 6, 'grid');
          block(0, -4, s * 20.4, 70, 27, 0.8, 'apse');
          slab(16 * s, -4, 19 * s, 12, 2, 'deck');
          block(35 * s, -4, 0, 0.5, 26, 40, 'apse');
          path([0, 5, 15 * s], [0, 5, 9 * s], [0, 5, 0]);
          slab(0, 5, 9 * s, 4, 6, 'grid');
          path([0, 0, 0], [0, 0, 7 * s]);
          path([0, 5, 15 * s], [5.5 * s, 5, 15 * s]);
          jump([4 * s, 0, 9 * s], [5.5 * s, 5, 15 * s], [0, 0, 7 * s], 1.12);
          port([10 * s, -4, 15.9 * s], [8 * s, 0, 0], [10 * s, -4, 18 * s]);
          give([0, 0, 7 * s], 'small');
          gun([0, 5, 15 * s], s < 0 ? 10 : 9);
          give([0, -4, 18 * s], s < 0 ? 'mega' : 'invis');
          gun([8 * s, 0, 0], 4);
          gun([16 * s, 0, -4 * s], 6);
          give([16 * s, 0, 4 * s], 'heavy');
        }
        slab(0, 5, 0, 10, 12, 'deck');
        gun([0, 5, 0], 11);
        give([0, 0, 0], 'damage');
        control([-16, 0, 0], [0, 5, 0], [16, 0, 0]);
        view([-5, 9, 16], [2, 6, -2]);
        view([-22, 1.6, 0], [4, 3, 0]);
        view([0, 6.6, 14], [0, 8, 0]);
        view([27, 2, 15], [0, 7, 13]);
        view([-11, -2.3, -18], [10, -2, -18]);
        view([14, 2, -2], [7, 9, -9]);
        view([-2, 7, 1], [-18, 10, 0]);
        view([17, 11, -10], [2, 8, 11]);
        break;
      }
      case 2: {
        bases(31, 18, 6);
        slab(0, 3, 0, 14, 13, 'grid', 1);
        for (const s of signs) for (const j of signs) block(s * 11, -4, j * 8, 5.2, 2.7, 5.2, 'support');
        slab(0, 0, 17, 30, 7, 'deck');
        slab(0, 7, -14, 26, 6, 'grid');
        for (const s of signs) {
          slab(20 * s, 0, 0, 10, 16, 'deck', 0.9);
          slope(11 * s, 1.5, 0, 8, 4, 3, 'x', -s);
          path([25 * s, 0, 0], [20 * s, 0, 0], [15 * s, 0, 0], [7 * s, 3, 0], [0, 3, 0]);
          slab(20 * s, 0, 14, 10, 12, 'grid');
          path([20 * s, 0, 0], [20 * s, 0, 7], [20 * s, 0, 17], [12 * s, 0, 17], [0, 0, 17]);
          slab(31 * s, 0, -14, 12, 10, 'deck');
          slope(19 * s, 3.5, -14, 12, 5, 7, 'x', -s, 'steps');
          path([31 * s, 0, -6], [31 * s, 0, -14], [25 * s, 0, -14], [13 * s, 7, -14], [0, 7, -14]);
          block(12 * s, 0, 15.1, 3, 2.6, 2.4, 'screen');
          block(4.5 * s, 3, -4.4, 2, 2.1, 2, 'screen');
          jump([20 * s, 0, -6], [13 * s, 7, -14], [20 * s, 0, 0], 1.17);
          give([13 * s, 7, -14], 'health');
          give([20 * s, 0, 7], 'ammo', 8);
          gun([15 * s, 0, 0], 8);
          gun([20 * s, 0, 17], 3);
          gun([31 * s, 0, -14], 6);
          gun([7 * s, 3, 0], 9);
          port([12 * s, 0, 19.25], [13 * -s, 7, -14], [12 * s, 0, 17]);
          block(0, -8, 25 * s, 80, 31, 2, 'wall');
          block(39 * s, -8, 0, 2, 31, 50, 'wall');
        }
        slope(0, 1.5, 10, 4, 7, 3, 'z', -1);
        path([0, 3, 0], [0, 3, 6.5], [0, 0, 13.5], [0, 0, 17]);
        slab(0, 3, -6.75, 4, 0.5);
        lift([0, 3, -9], [0, 7, -12], [0, 3, -6]);
        path([0, 3, 0], [0, 3, -6]);
        path([0, 7, -14], [0, 7, -12]);
        gun([0, 7, -14], 11);
        give([0, 0, 17], 'mega');
        give([0, 3, 0], 'damage');
        control([0, 0, 17], [0, 3, 0], [0, 7, -14]);
        view([11, 10, 20], [-4, 3, -4]);
        view([-24, 1.7, 1], [10, 4, 0]);
        view([-12, 9, -14], [4, 2, 2]);
        view([19, 3, 13], [12, 5, -9]);
        view([2, 7, -7], [13, 3, -6]);
        view([17, 2, -6], [4, 0, -4]);
        view([-22, 3, 16], [10, 1, 17]);
        view([30, 2, -13], [8, 9, -12]);
        break;
      }
      case 3: {
        bases(35, 18, 4.5);
        slab(0, 0, 0, 18, 14, 'towers', 24);
        // Leichte Glasstege kreuzen sich zwischen zwei versetzten Bürotürmen.
        slab(0, 6, 0, 7, 22, 'glass', 0.3);
        for (const s of signs) {
          slab(19 * s, 0, 0, 20, 5, 'glass', 0.3);
          path([29 * s, 0, 0], [18 * s, 0, 0], [8 * s, 0, 0], [0, 0, 0]);
          slab(35 * s, 0, 15 * s, 12, 12, 'towers', 25);
          slope(22 * s, 3, 16 * s, 14, 6, 6, 'x', -s, 'steps');
          slab(3.75 * s, 6, 17 * s, 22.5, 12, 'towers', 30);
          path(
            [35 * s, 0, 6 * s],
            [35 * s, 0, 16 * s],
            [29 * s, 0, 16 * s],
            [15 * s, 6, 16 * s],
            [8 * s, 6, 16 * s],
            [0, 6, 16 * s],
            [0, 6, 10 * s],
            [0, 6, 0],
          );
          block(8 * s, 6, 20.3 * s, 5, 2.4, 2.7, 'vent');
          block(11 * s, 6, 12.3 * s, 6, 1, 2, 'garden');
          slab(35 * s, 0, -14 * s, 12, 10, 'deck');
          slab(20 * s, 0, -15 * s, 18, 6, 'glass', 0.3);
          slab(11 * s, 0, -11.5 * s, 7, 7, 'deck');
          slab(6.5 * s, 0, -8 * s, 5, 2, 'deck');
          path(
            [35 * s, 0, -6 * s],
            [35 * s, 0, -15 * s],
            [19 * s, 0, -15 * s],
            [11 * s, 0, -15 * s],
            [8 * s, 0, -9 * s],
            [8 * s, 0, 0],
          );
          lift([9.5 * s, 0, -17 * s], [6 * s, 6, -17 * s], [12.5 * s, 0, -17 * s]);
          path([11 * s, 0, -15 * s], [12.5 * s, 0, -17 * s]);
          path([6 * s, 6, -17 * s], [0, 6, -16 * s]);
          jump([4 * s, 0, 5 * s], [8 * s, 6, 16 * s], [0, 0, 0], 1.16);
          gun([18 * s, 0, 0], 7);
          gun([8 * s, 6, 16 * s], 10);
          gun([35 * s, 0, 16 * s], 4);
          gun([19 * s, 0, -15 * s], 9);
          give([35 * s, 0, -15 * s], 'ammo', 9);
          give([0, 6, 10 * s], 'health');
          give([11 * s, 0, -15 * s], 'shield');
          give([8 * s, 0, 0], 'small');
          block(s * 5.5, 0, -3.8 * s, 2, 2.6, 2, 'vent');
        }
        gun([0, 6, 0], 11);
        give([0, 0, 0], 'damage');
        control([-19, 0, 0], [0, 6, 0], [19, 0, 0]);
        view([-11, 12, 9], [9, 3, -6]);
        view([-28, 2, 0], [12, 3, 0]);
        view([3, 8, 13], [28, 4, 2]);
        view([-11, 9, -17], [5, 6, 2]);
        view([35, 2, 4], [32, 1, -6]);
        view([20, 2, -15], [1, 6, -14]);
        view([9, 2, 6], [-15, 3, 0]);
        view([0, 8, 8], [0, 6, -17]);
        break;
      }
      case 4: {
        bases(43, 18, 4);
        // Die alte Gipfelhöhe bleibt erhalten. Zwischen zwei Eisblöcken
        // ist die Decke dünner, damit unter ihr ein begehbarer Spalt bleibt.
        for (const s of signs) slab(6.5 * s, 4, 0, 9, 20, 'snow', 8);
        slab(0, 4, 0, 4, 20, 'snow', 1.2);
        for (const s of signs) {
          slab(31 * s, 0, 0, 12, 18, 'snow', 7);
          slope(18 * s, 2, 0, 14, 18, 4, 'x', -s, 'snow');
          path([37 * s, 0, 0], [30 * s, 0, 0], [25 * s, 0, 0], [11 * s, 4, 0], [0, 4, 0]);
          slab(37 * s, 0, -16, 24, 14, 'snow', 6);
          slope(17 * s, -2.5, -17, 16, 7, 5, 'x', s, 'steps');
          path(
            [43 * s, 0, -6],
            [43 * s, 0, -17],
            [30 * s, 0, -17],
            [25 * s, 0, -17],
            [9 * s, -5, -17],
            [0, -5, -17],
          );
          path([30 * s, 0, -17], [30 * s, 0, 0], [30 * s, 0, 14]);
          slab(36 * s, 0, 16, 26, 14, 'snow', 7);
          slab(43 * s, 0, 25.5, 8, 5, 'deck', 7);
          block(43 * s, 0, 25.5, 5.4, 2.5, 3.6, 'support');
          slab(14 * s, 0, 17, 18, 8, 'snow', 5);
          path([43 * s, 0, 6], [43 * s, 0, 14], [30 * s, 0, 14], [18 * s, 0, 17], [9 * s, 0, 17], [0, 0, 17]);
          block(17 * s, 0, 14, 4, 4, 1.6, 'ice');
          block(6 * s, 4, -5, 4, 3, 3, 'ice');
          block(7 * s, 4, 6.5, 3, 2.25, 3, 'antenna');
          jump([9 * s, 0, 20], [0, 4, 0], [9 * s, 0, 17], 1.35);
          port([s * 5, -5, -19], [30 * -s, 0, 0], [0, -5, -17]);
          gun([30 * s, 0, 0], 4);
          gun([30 * s, 0, -17], 8);
          gun([30 * s, 0, 14], 9);
          gun([11 * s, 4, 0], 10);
          give([9 * s, -5, -17], 'ammo', 4);
          give([9 * s, 0, 17], 'health');
          give([18 * s, 0, 17], 'ammo', 9);
        }
        slab(0, -5, -17, 18, 8, 'grid');
        slab(0, 1, -17, 25, 14, 'snow', 2.5);
        block(0, -5, -20.8, 21, 4.5, 0.4, 'wall');
        for (const s of signs) block(6.25 * s, -5, -13.2, 8.5, 4.5, 0.4, 'wall');
        slab(0, 0, 17, 10, 8, 'snow', 6);
        slab(0, 0, 11.5, 6, 3, 'deck');
        jump([0, 0, 14.7], [0, 4, 0], [0, 0, 17], 1.18);
        gun([0, 4, 0], 11);
        give([0, -5, -17], 'invis');
        give([0, 0, 17], 'mega');
        control([0, 4, 0], [0, -5, -17], [0, 0, 17]);
        view([-24, 10, 22], [5, 3, -3]);
        view([34, 2, 2], [0, 6, -3]);
        view([-9, -3, -17], [6, -3, -17]);
        view([-3, 8, 2], [-35, 2, -8]);
        view([37, 2.65, 18], [43, 1, 25]);
        view([18, -0.4, -17], [0, -4, -17]);
        view([9, 6, -7], [40, 2, 4]);
        view([-10, 3, 16], [1, 11, 5]);
        break;
      }
      case 5: {
        bases(30, 18, 6);
        m.waterY = -1;
        slab(0, -4, 0, 48, 40, 'stone', 1);
        slab(0, 0, 0, 16, 14, 'stone', 0.85);
        for (const s of signs) {
          slab(16 * s, 0, 0, 16, 5, 'stone', 1.1);
          path([24 * s, 0, 0], [17 * s, 0, 0], [8 * s, 0, 0], [0, 0, 0]);
          slab(30 * s, 0, 14, 12, 10, 'stone');
          slope(18 * s, -2, 14, 12, 6, 4, 'x', s, 'stone');
          path([30 * s, 0, 6], [30 * s, 0, 14], [24 * s, 0, 14], [12 * s, -4, 14], [0, -4, 14], [0, -4, 0]);
          slab(30 * s, 0, -14, 12, 10, 'stone');
          slope(18 * s, 3, -15, 12, 6, 6, 'x', -s, 'steps');
          slab(8 * s, 6, -15, 8, 8, 'stone', 1.5);
          path([30 * s, 0, -6], [30 * s, 0, -15], [24 * s, 0, -15], [12 * s, 6, -15], [8 * s, 6, -15]);
          block(8 * s, -4, -15, 5, 9, 5, 'column');
          slab(8 * s, 6, -8, 5, 6, 'stone');
          jump([8 * s, 6, -6], [0, 0, 0], [8 * s, 6, -15], 1.22);
          jump([17 * s, 0, -1.65], [8 * s, 6, -15], [17 * s, 0, 0], 1.2);
          path([0, -4, 0], [0, -4, -14], [8 * s, -4, -6], [17 * s, -4, 0], [12 * s, -4, 8], [12 * s, -4, 14]);
          port([17 * s, -4, -4], [8 * s, 6, -15], [17 * s, -4, 0]);
          port([8 * s, 6, -17.7], [-8 * s, 6, -15], [8 * s, 6, -15]);
          block(5 * s, 0, 4, 2, 3.6, 2, 'column');
          for (const j of signs) block(18 * s, -4, 7 * j, 4.7, 15.7, 4.7, 'support');
          gun([17 * s, 0, 0], 4);
          gun([8 * s, 6, -15], 10);
          gun([12 * s, -4, 14], 3);
          gun([30 * s, 0, -15], 8);
          give([0, -4, 7 * s], 'small');
          give([17 * s, -4, 0], 'shield');
          give([30 * s, 0, 14], 'ammo', 4);
        }
        give([0, -4, 14], 'mega');
        gun([0, -4, -14], 11);
        give([0, 0, 0], 'damage');
        control([-8, 6, -15], [0, 0, 0], [8, 6, -15]);
        view([12, 9, 16], [-4, 3, -8]);
        view([21, 3, 0], [2, 3, -5]);
        view([-8, 8, -9], [10, 3, 6]);
        view([-20, 7, -15], [2, 6, -11]);
        view([3, -2.3, 11], [12, -2, 1]);
        view([-2, 3, 0], [15, 8, -6]);
        view([2, 2, -5], [-24, 8, -5]);
        view([21, 4, 14], [9, 2, 21]);
        break;
      }
      case 6: {
        bases(24, 18, 4.5);
        block(0, 2, 0, 5.6, 6, 5.6, 'support');
        // Zwei um 180° versetzte, je dreiteilige Aufgänge winden sich um den Kern.
        for (const s of signs) {
          slab(13 * s, 0, 0, 10, 22, 'grid');
          slab(0, 0, 10 * s, 16, 6, 'deck');
          path(
            [18 * s, 0, 0],
            [13 * s, 0, 0],
            [13 * s, 0, s * 10],
            [0, 0, s * 10],
            [-13 * s, 0, s * 10],
            [-13 * s, 0, 0],
          );
          slab(24 * s, 0, 15 * s, 12, 12, 'deck');
          slope(12 * s, 1.5, 17 * s, 12, 6, 3, 'x', -s, 'ramp');
          slab(2 * s, 3, 17 * s, 8, 6, 'grid');
          slope(-8 * s, 4.5, 17 * s, 12, 6, 3, 'x', -s, 'ramp');
          slab(-17 * s, 6, 17 * s, 6, 6, 'deck');
          slope(-17 * s, 7.5, 10 * s, 6, 8, 3, 'z', -s, 'ramp');
          slab(-17 * s, 9, 0, 6, 12, 'deck');
          slab(-10 * s, 9, 0, 8, 5, 'grid');
          path(
            [24 * s, 0, 6 * s],
            [24 * s, 0, 17 * s],
            [18 * s, 0, 17 * s],
            [6 * s, 3, 17 * s],
            [-2 * s, 3, 17 * s],
            [-14 * s, 6, 17 * s],
            [-17 * s, 6, 17 * s],
            [-17 * s, 6, 14 * s],
            [-17 * s, 9, 6 * s],
            [-17 * s, 9, 0],
            [-8 * s, 9, 0],
          );
          path([13 * s, 0, -10 * s], [13 * s, 0, 0]);
          jump([0, 0, 12 * s], [2 * s, 3, 17 * s], [0, 0, 10 * s], 0.95);
          jump([10 * s, 0, 7 * s], [17 * s, 9, 0], [13 * s, 0, 0], 1.35);
          port([-8 * s, 9, 0], [18 * s, 0, 0], [-12 * s, 9, 0]);
          path([-17 * s, 9, 0], [-12 * s, 9, 0]);
          gun([13 * s, 0, 0], 7);
          gun([13 * s, 0, s * 10], 9);
          gun([13 * s, 0, -10 * s], 6);
          give([0, 0, 10 * s], 'heavy');
          give([24 * s, 0, 17 * s], 'ammo', 7);
          give([-17 * s, 6, 17 * s], 'mega');
          gun([2 * s, 3, 17 * s], 4);
          gun([-17 * s, 9, 0], s < 0 ? 11 : 10);
          m.hazards.push({ x: 8.5 * s, y: 0, z: 0, w: 1, h: 1, d: 6 });
        }
        control([0, 0, -10], [0, 0, 10], [17, 9, 0]);
        view([13, 4, 9], [-2, 5, 0]);
        view([-18, 2, 1], [2, 6, 0]);
        view([17, 11, 0], [0, 5, 0]);
        view([-16, 8, 15], [4, 5, 0]);
        view([3, 6, -17], [14, 9, -12]);
        view([0, 2, -11], [0, 7, 0]);
        view([-13, 2, -10], [-15, 6, 15]);
        view([15, 12, 10], [-10, 2, 0]);
        break;
      }
      case 7: {
        bases(46, 18, 7);
        slab(0, 0, 0, 24, 26, 'dune', 9);
        slab(0, 6, 0, 12, 40, 'hull', 1.5);
        for (const j of signs) block(j * 2.55, 0.9, 18, 4.2, 4.2, 8, 'support');
        slab(0, -3, 22, 34, 10, 'stone', 4);
        for (const s of signs) {
          slab(31 * s, 0, 0, 18, 18, 'dune', 8);
          slab(17 * s, 0, 0, 10, 6, 'deck');
          path([40 * s, 0, 0], [32 * s, 0, 0], [22 * s, 0, 0], [12 * s, 0, 0], [0, 0, 0]);
          slab(43 * s, 0, 19, 18, 20, 'dune', 7);
          slope(25.5 * s, -1.5, 22, 17, 7, 3, 'x', s, 'stone');
          path([46 * s, 0, 6], [46 * s, 0, 22], [34 * s, 0, 22], [17 * s, -3, 22], [0, -3, 22]);
          block(13 * s, -3, 17.6, 17, 7, 1.3, 'rock');
          block(13 * s, -3, 26.4, 17, 7, 1.3, 'rock');
          slab(13 * s, 4.5, 22, 18, 10, 'rock', 2);
          slab(42 * s, 0, -17, 20, 16, 'stone', 6);
          slope(23 * s, 3, -18, 18, 7, 6, 'x', -s, 'steps');
          slab(10 * s, 6, -18, 8, 8, 'hull');
          path(
            [46 * s, 0, -6],
            [46 * s, 0, -18],
            [32 * s, 0, -18],
            [14 * s, 6, -18],
            [0, 6, -18],
            [0, 6, 0],
            [0, 6, 15],
          );
          path([32 * s, 0, -18], [32 * s, 0, 0]);
          path([12 * s, 0, 0], [11 * s, 0, 9]);
          jump([11 * s, 0, 9], [0, 6, 15], [12 * s, 0, 0], 1.24);
          port([9 * s, -3, 24], [0, 6, -18], [0, -3, 22]);
          give([17 * s, -3, 22], 'ammo', 8);
          give([12 * s, -3, 22], 'health');
          give([9 * s, 6, -18], 'health');
          jump([4.3 * s, 6, -3], [22 * s, 0, 0], [0, 6, 0], 1.35);
          gun([32 * s, 0, 0], 9);
          gun([46 * s, 0, 22], 3);
          gun([32 * s, 0, -18], 4);
          gun([14 * s, 6, -18], 10);
          gun([12 * s, 0, 0], 8);
          give([22 * s, 0, 0], 'heavy');
          give([0, 6, 12 * s], 'health');
          block(27 * s, 0, 6.3, 5, 3, 4, 'rock');
          block(21 * s, 0, -6.3, 5, 6, 4, 'tower');
        }
        gun([0, 6, 0], 11);
        give([0, -3, 22], 'invis');
        give([0, 0, 0], 'jump');
        control([0, -3, 22], [0, 6, 0], [0, 6, -18]);
        view([-27, 12, 17], [2, 5, 0]);
        view([40, 2, 1], [0, 5, -3]);
        view([1, 9, -7], [42, 5, 1]);
        view([-29, 5, -17], [1, 6, -17]);
        view([-17, -1, 22], [13, 0, 22]);
        view([-2, 8, 14], [-38, 6, -1]);
        view([-14, 3, 0], [13, 3, 0]);
        view([9, 11, -27], [-7, 5, 2]);
        break;
      }
      case 8: {
        // Orbital Dominion. Norden (−Z) liegt zum Planeten hin. In beiden Docks
        // stimmen Laufwege und Deckungen überein, Nord- und Südroute spielen
        // sich dagegen verschieden. Alle Y-Werte der Wege liegen an den Füssen.
        m.distance = 55;
        m.killY = -21;
        m.lowGravity = [{ x: 0, y: 0, z: -31.5, w: 96, h: 70, d: 19, gravity: 13 }];

        // Grosse Reaktorhalle. Auf Deck 0 läuft man beidseits um die Kammer.
        // Oben verbindet eine umlaufende Galerie die beiden Brücken und die
        // Maschinenräume. Unter den Fenstern liegt ein eigener Versorgungsgang.
        slab(0, 0, 0, 36, 36, 'reactorDeck', 1);
        block(0, -1, 0, 8.8, 17, 8.8, 'core');
        slab(0, 20.25, 0, 36, 36, 'glass', 0.25);
        slab(0, 7, -13.5, 36, 9, 'gantry', 0.68);
        slab(0, 7, 13.5, 36, 9, 'catwalk', 0.68);
        for (const j of signs) {
          if (j < 0) block(0, 0, 18 * j, 36, 1, 0.45, 'armor');
          else for (const s of signs) block(10.5 * s, 0, 18, 15, 1, 0.45, 'armor');
          if (j < 0) {
            block(0, 1, -18, 36, 5.32, 0.28, 'glass');
            for (const [x, w] of [
              [-15.5, 5],
              [0, 14],
              [15.5, 5],
            ])
              block(x, 7, -18, w, 5, 0.28, 'glass');
            block(0, 12, -18, 36, 8, 0.28, 'glass');
          } else {
            block(0, 5, 18, 36, 15, 0.42, 'bulkhead');
            for (const s of signs) block(s * 10.5, 1, 18, 15, 4, 0.42, 'armor');
          }
          for (const s of signs) {
            block(15.6 * s, 0, 8 * j, 1.7, 20, 1.7, 'brace');
            block(5.3 * s, 0, 17.6 * j, 1.4, 20, 0.8, 'brace');
            block(4.1 * s, 7, 9.18 * j, 5.7, 0.88, 0.32, 'rail');
            block(4.3 * s, 0, 12 * j, 3, 1.7, 2.5, 'crate');
          }
        }
        // Liftschacht auf der Südseite. Beim Aussteigen ist der Boden bündig.
        slab(0, -6, 20, 6, 4, 'grate', 0.56);
        lift([0, -6, 20], [0, 0, 16.8], [0, -6, 23]);
        path([0, 0, 16.8], [0, 0, 12], [0, 0, 8]);
        path([0, -6, 26], [0, -6, 23]);
        // Über den Innenraum ragt die offene Plattform mit dem Superwaffenfund.
        slab(0, 11, -29, 32, 8, 'catwalk', 1.15);
        block(0, 11, -32.7, 9, 0.88, 0.45, 'rail');
        block(0, 11, -25.4, 6, 0.95, 0.55, 'rail');
        gun([0, 11, -29], 11);
        give([0, 7, -13.5], 'damage');
        give([0, 7, 13.5], 'mega');
        give([0, 0, 8], 'small');
        give([0, 0, -8], 'small');
        give([0, -6, -12], 'shield');
        give([0, -6, 26], 'invis');
        // Gemeinsamer Rücklauf und Querschlag unter dem Reaktordeck.
        slab(0, -6, 26, 76, 8, 'tunnel', 0.65);
        slab(0, -2, 26, 76, 8, 'armor', 0.55);
        block(0, -6, 30, 76, 4, 0.5, 'bulkhead');
        slab(0, -6, -12, 28, 8, 'grate', 0.6);
        block(0, -6, -16, 28, 5, 0.46, 'bulkhead');
        block(0, -6, -8, 12, 5, 0.46, 'bulkhead');
        slab(0, -1, -12, 28, 8, 'armor', 0.28);

        for (const s of signs) {
          const team = (s + 1) / 2;
          // Lokale Koordinaten laufen vom Reaktorkern zum Heck des Docks.
          const at = (x, y, z) => [x * s, y, z];
          const room = (x, y, z, w, d, k, h = 0.7) => slab(x * s, y, z, w, d, k, h, team);
          const wall = (x, y, z, w, h, d, k = 'armor') => block(x * s, y, z, w, h, d, k, team);
          const can = at(55, 0, 1);
          m.bases.push(pt(can));
          // Hangar und Landeschiff. Die breite zentrale Schleuse bleibt frei.
          room(52, 0, -1, 28, 42, 'hangar', 1.1);
          room(52, 15.8, -1, 28, 42, 'roof', 0.8);
          wall(52, 0, -12, 16, 4, 8, 'ship');
          wall(65.8, 0, -1, 0.45, 15, 42, 'bulkhead');
          wall(52, 0, -22, 28, 1, 0.48);
          wall(52, 1, -22, 28, 5.3, 0.24, 'glass');
          wall(39, 7, -22, 2, 5, 0.24, 'glass');
          wall(56, 7, -22, 20, 5, 0.24, 'glass');
          wall(52, 12, -22, 28, 3, 0.24, 'glass');
          wall(52, 6.3, -22, 28, 0.7, 0.55, 'brace');
          wall(48, 0, 19.85, 20, 15, 0.3, 'bulkhead');
          wall(65, 0, 19.85, 2, 15, 0.3, 'bulkhead');
          wall(61, 5.5, 19.85, 6, 9.5, 0.3, 'airlock');
          for (const x of [39, 48, 57, 65]) wall(x, 0, -21.4, 0.85, 15, 0.82, 'brace');
          // Vorderwand mit unteren Öffnungen zum Hauptsteg und zur
          // Maschinenhalle sowie einer oberen Öffnung über der Landebahn.
          wall(38, 0, -13, 0.75, 6.3, 18, 'armor');
          wall(38, 0, 6, 0.75, 6.3, 4, 'brace');
          wall(38, 0, 13, 0.75, 6.3, 2, 'brace');
          wall(38, 0, 19.9, 0.65, 6.3, 0.2, 'brace');
          wall(38, 6.3, 6, 0.75, 8.7, 28, 'bulkhead');
          wall(38, 6.3, -18, 0.75, 8.7, 8, 'glass');
          wall(38, 12, -11, 0.75, 3, 6, 'airlock');
          // Die Schutzwände an den Startnischen erlauben zwei seitliche
          // Ausgänge. Bei der Rückkehr kann man direkt zum Dosensockel laufen.
          wall(59.6, 0, -4.6, 1.25, 6.3, 4.8, 'brace');
          wall(58.6, 0, 8.2, 1.25, 6.3, 4.8, 'brace');
          wall(48.5, 0, 5.1, 4.2, 2.05, 2.4, 'crate');
          wall(44, 0, -4, 3, 2.8, 3, 'crate');
          wall(63.6, 0, 12, 2.7, 2.2, 2.4, 'crate');
          for (const [x, z, x2, z2, lookX, lookZ, hero = false] of [
            [57, -4.5, 56, -5, 42, 1],
            [64, -3, 62, 1, 55, 1],
            [64, 3.5, 62, 1, 52, 0],
            [61, 5, 62, 1, 47, -1],
            [61, 11.5, 61, 15, 42, 10],
            [63, 16, 61, 15, 61, 26],
            [54, 9, 53, 9, 53, -12, true],
            [41, 5, 43, 7.5, 55, -7],
          ]) {
            const a = at(x, 0, z);
            m.spawns.push({ ...pt(a), team, yaw: Math.atan2((lookX - x) * s, z - lookZ), hero });
            path(a, at(x2, 0, z2));
          }
          path(at(61, 0, -5), at(62, 0, 1));
          path(can, at(62, 0, 1), at(61, 0, 5), at(61, 0, 11.5), at(61, 0, 15), at(61, 0, 20), at(61, 0, 26));
          path(can, at(53, 0, 9), at(50, 0, 9), at(44, 0, 10), at(40, 0, 10));
          path(can, at(49, 0, 1), at(43, 0, 1), at(38, 0, 0));
          path(at(43, 0, 1), at(43, 0, 7.5), at(44, 0, 10));
          path(
            at(43, 0, 1),
            at(40, 0, -4),
            at(40, 0, -11),
            at(40, 0, -18),
            at(51, 0, -18),
            at(62, 0, -18),
            at(62, 0, -10),
            at(61, 0, -5),
          );
          path(at(49, 0, 1), at(51, 0, -5), at(56, 0, -5), can);
          give(at(61, 0, -5), 'light');
          give(at(61, 0, 11.5), 'health');
          give(at(51, 0, -18), 'heavy');
          gun(at(51, 0, -5), 1);
          gun(at(62, 0, 1), 2);
          gun(at(50, 0, 9), 5);
          gun(at(43, 0, 1), 4);
          gun(at(40, 0, -11), 7);
          // Kommandostand, seitliche Laufstege, Lastenlift und Treppenrampe.
          room(62, 7, -2, 8, 38, 'command');
          room(48, 7, -19, 20, 6, 'catwalk');
          room(41, 7, -12, 6, 8, 'gantry');
          wall(58.25, 7, -9, 0.42, 1, 11, 'rail');
          wall(58.25, 7, 11.5, 0.42, 1, 5, 'rail');
          wall(64.4, 7, -4, 2, 2.6, 8, 'engine');
          wall(64.4, 7, 8, 2, 1.4, 4, 'engine');
          wall(52, 7, -16.25, 11, 0.9, 0.38, 'rail');
          slope(50 * s, 3.5, 14.8, 16, 4.4, 7, 'x', s, 'steps');
          path(
            at(44, 0, 10),
            at(41, 0, 10),
            at(41, 0, 14.8),
            at(42, 0, 14.8),
            at(58, 7, 14.8),
            at(61, 7, 14.8),
            at(61, 7, 5),
            at(61, 7, 1),
            at(61, 7, -8),
            at(61, 7, -18),
            at(52, 7, -18),
            at(43, 7, -18),
            at(41, 7, -11),
          );
          lift(at(56, 0, 5), at(59.5, 7, 5), at(52.5, 0, 5));
          path(at(52.5, 0, 5), can);
          path(at(59.5, 7, 5), at(61, 7, 5));
          jump(at(59, 7, 1), at(43, 0, 1), at(61, 7, 1), 1.52);
          gun(at(61, 7, -8), 10);
          give(at(61, 7, 14.8), 'health');
          give(at(52, 7, -18), 'ammo', 10);

          // Der breite Hauptsteg führt zwischen Schildplatten in die Halle.
          room(28, 0, 0, 20, 12, 'gantry', 1.05);
          for (const j of signs) {
            wall(28, 0, j * 5.74, 19.85, 0.8, 0.46, 'rail');
            if (j > 0) {
              wall(28, 0.8, j * 5.64, 19.85, 4.2, 0.42, 'glass');
              wall(28, 5, j * 5.64, 19.85, 0.44, 0.42, 'brace');
            } else
              for (const [x, w] of [
                [22, 8],
                [35.5, 5],
              ]) {
                wall(x, 0.8, -5.64, w, 4.2, 0.42, 'glass');
                wall(x, 5, -5.64, w, 0.44, 0.42, 'brace');
              }
          }
          wall(24, 0, 3.8, 3.7, 2.35, 2.6, 'crate');
          wall(34, 0, -3.5, 2.56, 1.92, 2.85, 'crate');
          path(at(38, 0, 0), at(32, 0, 0), at(25, 0, 0), at(18, 0, 0), at(11, 0, 0));
          gun(at(32, 0, 0), 9);
          give(at(25, 0, 0), 'ammo', 4);
          room(28, 7, -11, 20, 6, 'catwalk', 0.62);
          wall(25, 7, -13.75, 13, 0.94, 0.42, 'rail');
          path(at(41, 7, -11), at(32, 7, -11), at(24, 7, -11), at(14, 7, -11));
          jump(at(29, 0, -3.5), at(32, 7, -11), at(32, 0, 0), 1.16);
          give(at(24, 7, -11), 'ammo', 9);
          gun(at(32, 7, -11), 6);

          // Technikhallen unter der südlichen Empore. Der abgesenkte Rückweg
          // läuft darunter durch und umgeht beide Eingänge der Maschinenräume.
          room(28, 0, 14, 20, 16, 'grate', 0.8);
          room(28, 13, 14, 20, 16, 'roof', 0.75);
          wall(28, 0, 21.75, 20, 12.25, 0.5, 'bulkhead');
          wall(28, 0, 6.35, 20, 12.25, 0.55, 'armor');
          wall(28, 0, 14.3, 7, 5.2, 4.2, 'engine');
          wall(21, 0, 17.5, 4, 6.3, 4, 'engine');
          room(21, 7, 17, 6, 10, 'grate');
          slope(31 * s, 3.5, 19.2, 14, 4, 7, 'x', -s, 'ramp');
          path(at(40, 0, 10), at(36, 0, 10), at(28, 0, 10), at(21, 0, 10), at(14, 0, 10));
          path(
            at(40, 0, 10),
            at(40, 0, 16),
            at(40, 0, 19.2),
            at(38, 0, 19.2),
            at(24, 7, 19.2),
            at(21, 7, 19.2),
            at(21, 7, 14),
            at(14, 7, 13.5),
          );
          port(at(34, 0, 14), at(27, -6, 26), at(36, 0, 10));
          gun(at(28, 0, 10), 8);
          give(at(21, 0, 10), 'health');
          give(at(21, 7, 19.2), 'jump');

          // Schott, Treppe und lange Wartungsröhre. Die Quertrakte unter
          // dem Reaktor sind durch eine zweite Wahl des Rückwegs verbunden.
          room(59, 0, 25, 14, 10, 'tunnel');
          room(59, 5.6, 25, 14, 10, 'roof');
          wall(65.8, 0, 25, 0.4, 5, 10, 'armor');
          wall(59, 0, 29.8, 14, 5, 0.4, 'armor');
          slope(45 * s, -3, 26, 14, 8, 6, 'x', s, 'steps');
          for (const j of signs) wall(45, -6, 26 + 3.8 * j, 14, 10, 0.4, 'bulkhead');
          room(45, 4.6, 26, 14, 8, 'roof');
          wall(26, -6, 22.2, 24, 4, 0.42, 'bulkhead');
          wall(4.5, -6, 22.2, 3, 4, 0.42, 'bulkhead');
          wall(22, -6, 28.1, 4, 2.25, 2.3, 'crate');
          wall(16, -6, 23.85, 2.6, 1.6, 2.56, 'crate');
          path(at(61, 0, 26), at(52, 0, 26), at(38, -6, 26), at(27, -6, 26), at(18, -6, 26), at(10, -6, 26), [0, -6, 26]);
          room(10, -6, 7, 8, 30, 'grate');
          room(10, -1, 7, 8, 30, 'armor', 0.26);
          for (const z of [-1.5, 15.5]) wall(6.2, -6, z, 0.45, 5, 13, 'bulkhead');
          wall(13.8, -6, 3, 0.45, 5, 38, 'bulkhead');
          path(at(10, -6, 26), at(10, -6, 17), at(10, -6, 7), at(10, -6, -2), at(10, -6, -12), [0, -6, -12]);
          port(at(12, -6, -4), at(36, 0, 10), at(10, -6, -2));
          give(at(10, -6, 7), 'health');
          gun(at(38, -6, 26), 3);
          gun(at(10, -6, 26), 6);
          give(at(27, -6, 26), 'health');

          // Nordaussensteg. In der Mitte führen zwei Querrampen zurück in
          // die Reaktorhalle. Auf der Krone liegt der einzige Supernova-Fund.
          room(43, 7, -23.5, 6, 5, 'gantry');
          room(37, 7, -29, 18, 8, 'gantry', 1.15);
          slope(22 * s, 9, -29, 12, 8, 4, 'x', -s, 'ramp');
          slope(10 * s, 9, -21.5, 6, 7, 4, 'z', -1, 'ramp');
          wall(34, 7, -31.5, 4, 2.5, 2.25, 'armor');
          wall(29, 7, -26.5, 2.5, 2.05, 2, 'crate');
          wall(43.5, 7, -32.7, 5, 0.9, 0.5, 'rail');
          path(
            at(43, 7, -18),
            at(43, 7, -24),
            at(43, 7, -29),
            at(35, 7, -29),
            at(28, 7, -29),
            at(16, 11, -29),
            at(10, 11, -29),
            [0, 11, -29],
          );
          path(at(10, 11, -29), at(10, 11, -25), at(10, 7, -18), at(10, 7, -13.5));
          give(at(35, 7, -29), 'health');
          gun(at(16, 11, -29), 10);

          // Ring, Schotten und Sprungwege im Kern. Trennwände rahmen
          // die Eingänge, ohne in den Flugraum der vier Pads zu ragen.
          room(14.5, 7, 0, 7, 18, 'gantry');
          wall(8, 0, 10.5, 3, 2.8, 3.5, 'crate');
          wall(17.75, 0, -11, 0.5, 6.3, 14, 'glass');
          wall(17.75, 0, 5.7, 0.5, 6.3, 3.4, 'brace');
          wall(17.75, 0, 15.25, 0.5, 6.3, 5.5, 'armor');
          wall(17.75, 7, 1, 0.5, 13, 18, 'glass');
          wall(17.75, 7, -16, 0.5, 13, 4, 'brace');
          wall(17.75, 12, -11, 0.5, 8, 6, 'airlock');
          wall(17.75, 12, 14, 0.5, 8, 8, 'airlock');
          wall(17.75, 7, 17, 0.5, 5, 2, 'brace');
          for (const j of signs) {
            path(at(11, 0, 0), at(10, 0, 8 * j), [0, 0, 8 * j]);
            path(at(14, 7, 0), at(14, 7, 11 * j), at(14, 7, 13.5 * j), at(10, 7, 13.5 * j), [0, 7, 13.5 * j]);
            jump(at(7, 0, 3.5 * j), at(10, 7, 13.5 * j), at(11, 0, 0), 1.17);
          }
          path(at(14, 0, 10), at(10, 0, 8));
          give(at(14, 7, 0), 'health');
          give(at(10, 0, -8), 'ammo', 5);
          give(at(10, 0, 8), 'ammo', 9);
        }
        control([-28, 0, 10], [0, 7, -13.5], [28, 0, 10]);
        view([-35, 18, 7], [-1, 13, -29]);
        view([-10, 14, 16], [0, 7, -4]);
        view([-43, 5.3, 3], [-55, 2.8, -12]);
        view([55, 4.7, 9], [49, 2.6, -10]);
        view([35, 5.8, 8.5], [22, 4, 13]);
        view([9, -4.5, 16], [11, -4, -10]);
        view([35, 16, -10], [0, 7, -32]);
        view([60, 9.5, -17], [42, 3, 0]);
        break;
      }
    }
    // Die Zusatzwege erst nach dem ursprünglichen Wegnetz einhängen. So
    // ändern sich keine Lift-, Sprung- und Teleporterziele der anderen Routen.
    const first = m.boxes.length;
    switch (id) {
      case 0:
        // Im Schatten der Hochbrücke direkt zu den beiden Schutzfeldern.
        for (const s of signs) {
          const x = s * 13;
          slab(x, 0, -8.5, 3.6, 10, 'grid');
          for (const j of signs) {
            block(x + j * 1.68, 0, -8.5, 0.24, j === s ? 1.32 : 0.58, 10, 'deck');
          }
          path([17 * s, 0, 0], [x, 0, 0]);
          path([17 * s, 0, -17], [x, 0, -17]);
          passage('Schattensteg', [x, 0, 0], [x, 0, -8.5], [x, 0, -17]);
          give([x, 0, -8.5], 'small');
        }
        break;
      case 1:
        // Über dem Gang liegt weiterhin der vollständig geschlossene Mittelschiffboden.
        slab(0, -4, 0, 4.8, 30, 'stone');
        for (const j of signs) {
          block(2.24 * j, -4, 0, 0.32, 3, 30, 'stone');
          slab(0, -0.54, 12.5 * j, 4.8, 5, 'stone', 0.46);
          for (const z of [-12.5, -6, 0, 6, 12.5]) block(1.96 * j, -4, z, 0.36, 2.95, 0.5, 'stone');
        }
        passage('Beinhaus', [0, -4, -18], [0, -4, 0], [0, -4, 18]);
        give([0, -4, 0], 'small');
        break;
      case 2:
        // Die Gussrinne liegt tiefer als der Mittelrost und abseits der beweglichen Pressen.
        slab(0, -1, -4.1, 22, 3.6, 'grid');
        block(0, -1, -5.76, 22, 1.1, 0.28, 'deck');
        block(0, -1, -2.44, 22, 0.62, 0.28, 'deck');
        for (const s of signs) {
          slope(s * 13, -0.5, -4.1, 4, 3.6, 1, 'x', s);
          path([20 * s, 0, 0], [17 * s, 0, -4.1], [15 * s, 0, -4.1]);
        }
        passage('Gussrinne', [-15, 0, -4.1], [-11, -1, -4.1], [0, -1, -4.1], [11, -1, -4.1], [15, 0, -4.1]);
        give([0, -1, -4.1], 'small');
        break;
      case 3:
        for (const s of signs) {
          const x = 19 * s;
          slab(x, 0, -7.25 * s, 3.7, 9.5, 'glass', 0.24);
          for (const j of signs)
            block(x + j * 1.78, 0, -7.25 * s, 0.14, 1.08, 9.5, 'glass');
          path([18 * s, 0, 0], [x, 0, 0]);
          passage('Glasfuge', [x, 0, 0], [x, 0, -7.25 * s], [x, 0, -15 * s]);
          give([x, 0, -7.25 * s], 'small');
        }
        break;
      case 4:
        slab(0, -5, -11.5, 4, 3, 'grid');
        slope(0, -2.5, 0, 4, 20, 5, 'z', 1, 'snow');
        for (const s of signs) {
          block(s * 2.18, -5, -11.5, 0.36, 3.5, 3, 'snow');
          // Die Abzweigung vor dem Sprungfeld ist in beiden Richtungen begehbar.
          slab(s * 4.5, 0, 11.5, 3, 3, 'snow');
          path([0, 0, 11.5], [4 * s, 0, 11.5], [4 * s, 0, 17], [0, 0, 17]);
        }
        passage('Gletscherspalt', [0, -5, -17], [0, -5, -10], [0, -2.5, 0], [0, 0, 10], [0, 0, 11.5]);
        give([0, -2.5, 0], 'small');
        break;
      case 5:
        // Zwei versunkene Treppen führen an den Säulen vorbei. Dazwischen
        // bleibt der alte Schwimmweg unter die Insel vollständig offen.
        for (const s of signs) {
          const x = 4.5 * s;
          slope(x, -2, 10.5, 3.4, 7, 4, 'z', -1, 'stone');
          path([0, -4, 14], [x, -4, 14], [12 * s, -4, 14]);
          path([x, 0, 6.3], [2 * s, 0, 5.5], [0, 0, 0]);
          passage('Flutstiege', [x, -4, 14], [x, 0, 7], [x, 0, 6.3]);
        }
        break;
      case 6:
        for (const s of signs) {
          const x = 6.5 * s;
          slab(x, 0, 0, 3, 14, 'grid');
          block(5.16 * s, 0, 0, 0.32, 2.25, 14, 'deck');
          block(7.84 * s, 0, 0, 0.32, 0.82, 10, 'deck');
          passage('Kühlmantel', [x, 0, -10], [x, 0, 0], [x, 0, 10]);
          give([x, 0, 0], 'small');
        }
        break;
      case 7:
        for (const s of signs) {
          // Die Stützmauer endet vor dem alten Felsbogen. Der Abstieg trifft
          // die schräge Schluchtsohle auf exakt derselben Höhe.
          const x = 23 * s, y = -3 * (34 - 23) / 17;
          slope(x, y / 2, 13.75, 3.6, 9.5, -y, 'z', -1, 'stone');
          block(x + s * 1.72, -2.2, 13.75, 0.24, 3.1, 9.5, 'stone');
          path([22 * s, 0, 0], [x, 0, 6]);
          path([17 * s, -3, 22], [x, y, 22], [34 * s, 0, 22]);
          passage('Fuchsbau', [x, 0, 6], [x, 0, 9], [x, y, 18.5], [x, y, 22]);
        }
        break;
      case 8:
        slab(0, -6, 7, 12, 4, 'grate');
        slab(0, -1, 7, 12, 4, 'armor', 0.26);
        for (const z of [5, 9]) block(0, -6, z, 12, 5, 0.32, 'bulkhead');
        passage('Kernschleuse', [-10, -6, 7], [0, -6, 7], [10, -6, 7]);
        give([0, -6, 7], 'small');
        break;
    }
    for (let i = first; i < m.boxes.length; i++) m.boxes[i].passage = true;
    return m;
  };
})();
