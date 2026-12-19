// Two live junctions. All surfaces live on the course. Only the selected
// connections accept landings, including when Ted doubles back from the exit.
(() => {
  'use strict';
  const Z = globalThis.Zoomies,
    { sin, cos, PI, abs, max, min } = Math;
  // Insertion in the original score, first three destinations, exits, crossovers.
  // Straight ahead always keeps the current line. U = up and D = down.
  const plans = [
    [1, 'Kissenfirst|Deckensaum|Unter dem Sofa', 'Fensterbank|Schublade|Kabelschacht', '01 21 12'],
    [6, 'Spielzeugregal|Teppich|Holzbahn', 'Schaukelpferd|Bettkante|Spielkiste', '01 10 21'],
    [3, 'Vorratskammer|Küchenzeile|Gemüselade', 'Dosenstapel|Herdplatte|Sockelleiste', '01 12 21'],
    [6, 'Wäscheleine|Waschbecken|Wäschekorb', 'Handtuch|Badewanne|Abfluss', '01 10 12 21'],
    [0, 'Dachfirst|Marktgasse|Limmatsteg', 'Turmsprung|Tramplatz|Wassermühle', '01 10 12 21'],
    [2, 'Leuchtschrift|Kinosaal|Kassenhaus', 'Projektor|Logen|Orchestergraben', '01 10 12'],
    [6, 'Wäscheleine|Laubengang|Hinterhof', 'Feuertreppe|Balkon|Kellerfenster', '01 12 21'],
    [4, 'Uhrwerk|Zifferblatt|Glockenstuhl', 'Stundenzeiger|Turmspitze|Fallgewicht', '01 10 21'],
    [3, 'Backstube|Brioche|Teigschüssel', 'Mehlwolke|Backblech|Ofenklappe', '01 10 12'],
    [4, 'Flaschenhals|Saucenwelle|Saucenlager', 'Zapfhahn|Ketchuprinne|Rohrpost', '01 12 21'],
    [6, 'Kartoffelaufzug|Fritteuse|Servierrinne', 'Luftabzug|Korb|Pommesfach', '01 10 12 21'],
    [5, 'Dunstabzug|Griffseite|Grillrückseite', 'Abluft|Thermostat|Fettfilter', '01 12 21'],
    [1, 'Wechte|Skipiste|Gletscherspalte', 'Eisbogen|Buckelpiste|Talstation', '01 12 21'],
    [2, 'Alphütte|Tragseil|Küche', 'Kamin|Dachfirst|Holzstapel', '01 10 21'],
    [5, 'Eiswand|Schilf|Gefrorener See', 'Eisscholle|Ufer|Eiskanal', '01 10 12 21'],
    [7, 'Fangzaun|Galerie|Alter Bahntunnel', 'Felsgrat|Piste|Zugwind', '01 12 21'],
    [3, 'Zirkuskuppel|Manege|Fangnetz', 'Trapez|Vorhang|Kasse', '01 10 21'],
    [1, 'Gondel|Nabe|Maschinenraum', 'Speiche|Zahnrad|Wartungssteg', '01 12 21'],
    [6, 'Schauhalle|Bande|Spielautomaten', 'Preistheke|Spieltisch|Preisrutsche', '01 10 12 21'],
    [5, 'Feuerwerk|Holzbahn|Geisterbahn', 'Leuchtschrift|Kasse|Krypta', '01 12 21'],
    [4, 'Flugzeugrumpf|Gepäcknetz|Frachtraum', 'Gangway|Sitzreihen|Förderband', '01 10 12 21'],
    [3, 'Regal|Kontrolle|Fundbüro', 'Leiter|Gepäckwaage|Ausgabe', '01 12 21'],
    [6, 'Tragfläche|Serviceband|Hangar', 'Windstoss|Werkzeugwagen|Rolltor', '01 12 21'],
    [7, 'Flugsteig nebenan|Wartehalle|Rollkoffer', 'Fluggastbrücke|Bodentreppe|Vorfeld', '01 10 21'],
    [3, 'Papierbahn|Sortierer|Etikettendruckerei', 'Wartungskran|Sortierweiche|Walzen', '01 12 21'],
    [4, 'Altmetalllager|Deckelband|Schrottmulde', 'Magnet|Kran|Rutsche', '01 10 12'],
    [4, 'Kesselhaus|Kolben|Ventil', 'Druckleitung|Dampfstoss|Ablauf', '01 10 12 21'],
    [6, 'Saugrohr|Filter|Staubkammer', 'Luftstoss|Seitenfilter|Staubbeutel', '01 12 21'],
    [2, 'Zimmer im Spiegel|Sofasaum|Sofaritze', 'Spiegelkante|Buchrücken|Polster', '01 10 12'],
    [2, 'Raum über der Decke|Dielen|Deckenlicht', 'Lichtschacht|Lampe|Kabel', '01 10 21'],
    [6, 'Bettpfosten|Bettkante|Verlorene Katzenklappe', 'Kopfkissen|Fussende|Sofaseite', '01 12 21'],
    [6, 'Erinnerungszimmer|Deckenrampe|Traumfalte', 'Sternenkern|Lichtspur|Nachtseite', '01 10 12 21'],
  ];
  const routeKeys = (id) => ['00', '11', '22', ...plans[id][3].split(' ')];
  const withBranch = (score, id) => {
    const parts = score.split(' ');
    parts.splice(plans[id][0], 0, 'Y');
    return parts.join(' ');
  };
  const ease = (t) => t * t * (3 - 2 * t);
  function height(points, x) {
    if (x <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [u, v] = points[i];
      if (x <= u) return b + ((v - b) * (x - a)) / (u - a);
    }
    return points.at(-1)[1];
  }
  const cityScale = 1.63;
  // Crossing between two floors changes both the shape and the grip.
  // Only the middle of the curve is displaced. The ends meet the adjoining paths.
  function crossing(world, t, act) {
    const slope = sin(PI * t) ** 2;
    switch (world) {
      case 0:
        return -slope * (58 + 35 * cos((act + 2) * PI * t));
      case 1:
        return slope * 68 * sin((act + 2) * PI * t);
      case 2:
        return slope * (114 - 20 * act);
      case 3:
        return -slope * 115 * sin(2 * PI * t);
      case 4:
        return slope * (115 * cos((act + 2) * PI * t));
      case 5:
        return -slope * 46;
      case 6:
        return slope * (65 * sin(4 * PI * t) + 36);
      default:
        return -slope * (130 + 20 * cos(3 * PI * t));
    }
  }
  function buildBranch(map, segment) {
    const { id, world } = map.level,
      [, names, dests] = plans[id],
      city = id === 4;
    const options = routeKeys(id);
    const start = map.flat(1320),
      x = map.x;
    const turn = x + (city ? 790 * cityScale : 1490 + ((id * 71) % 480));
    const split = turn + (city ? 1263 * cityScale : 1010 + ((id * 173) % 590));
    const end = split + (city ? 2860 : 1780 + ((id * 131) % 580)),
      join = end + 920;
    const b = (map.branch = {
      start,
      x,
      turn,
      split,
      end,
      join,
      options,
      names: names.split('|'),
      dests: dests.split('|'),
      lanes: [],
      links: {},
      finals: [],
      returns: [],
      scenes: [],
      segment,
    });
    const scale = cityScale,
      origin = x - 152 * scale,
      C = Z.contours;
    const imgX = (u) => (u - origin) / scale;
    const roof = (u) => (height(C.roof, imgX(u)) - 399) * scale;
    const ys = [
      city ? roof(turn) : -205 - ((id * 19) % 128),
      0,
      city ? 223 * scale : 185 + ((id * 37) % 140),
    ];
    const zs = [city ? -355 : -190 - ((id * 23) % 112), 0, city ? 270 : 206 + ((id * 43) % 134)];
    // Interior beats vary with the slope, the material and the length of each run.
    function piece(from, to, f, part, lane, mat) {
      const rail = map.curve(
        (t) => [from + (to - from) * t, f(t, from + (to - from) * t)],
        Math.ceil((to - from) / 12),
        mat || 'wood',
        'branch',
      );
      Object.assign(rail, { part, lane, locked: true, drive: [1460, 1110, 920][lane] });
      return rail;
    }
    const wave = (t, phase) =>
      sin(PI * t) ** 2 * (sin((2 + (id % 3)) * PI * t + phase) * 55 + 52 * cos(PI * t + world));
    if (city) {
      const gasse = { name: 'gasse', x: origin, y: -399 * scale, w: 2206 * scale };
      b.scenes.push(gasse);
      start.scene = map.startRail.scene = gasse;
    }
    for (const i of [0, 1, 2]) {
      const y = ys[i],
        z = zs[i];
      const path = piece(
        x,
        turn,
        (t, u) => {
          if (city && i === 0) {
            const px = imgX(u);
            if (px < 370) return roof(origin + 370 * scale) * ease((px - 152) / 218);
            if (px > 473 && px < 712) {
              const a = (px - 473) / 239;
              return (150 - 105 * sin(PI * a) ** 2 + 13 * a - 399) * scale;
            }
            return roof(u);
          }
          return y * ease(min(1, t * (city ? 3.3 : 1.87))) + (city || i === 1 ? 0 : wave(t, i));
        },
        0,
        i,
      );
      b.lanes.push(path);
      // A separate location beyond each exit, with its own ground profile.
      let finish, picture;
      if (city)
        picture = [
          ['first', 2098, 424],
          ['tram', 2206, 398],
          ['muehle', 2206, 329],
        ][i];
      if (i === 1 && id === 0) picture = ['sofa', 2098, 366];
      if (i === 0 && id === 12) picture = ['alpen', 2098, 374];
      if (picture) {
        const [name, w, foot] = picture,
          k = (end - split) / w;
        const scene = { name, x: split, y: z - foot * k, w: end - split, lane: i };
        b.scenes.push(scene);
        const contour = (_, x) => {
          const px = (x - split) / k;
          let line = foot;
          if (name === 'first') line = height(C.tiles, px);
          if (name === 'muehle') line = height(C.mill, px);
          if (name === 'sofa') line = height(C.sofa, px);
          if (name === 'alpen') line = height(px <= 1088 ? C.slope : C.exit, px);

          return z + (line - foot) * k;
        };
        if (name === 'alpen') {
          const tangent = split + 1088 * k;
          finish = piece(split, tangent, contour, 2, i);
          const loop = map.loop(finish, 227 * k);
          const slope = piece(tangent, end, contour, 2, i);
          finish.next = loop.next = slope;
          slope.prev = finish;
          loop.scene = slope.scene = scene;
          loop.locked = true;
          slope.locked = true;
          b.alpine = [loop, slope];
          map.trail(loop, '', 10, 0.07, 0.93);
          map.trail(slope, '', 4, 0.1, 0.84);
          for (const o of map.items.slice(-14)) o.branchRail = loop;
        } else finish = piece(split, end, contour, 2, i);
        finish.scene = scene;
      } else {
        finish = piece(
          split,
          end,
          (t) => z + wave(t, 1.2 * i + id * 0.82) * (i === 1 ? 0.57 : 1.36),
          2,
          i,
          i === 2 && world === 3 ? 'ice' : i === 0 && world === 5 ? 'belt' : 'wood',
        );
      }
      b.finals.push(finish);
      const approach = i === 0 && b.alpine ? b.alpine[1] : finish;
      const h = approach.points.at(-1)[1];
      const last = piece(end, join, (t) => h * (1 - ease(t)), 3, i);
      approach.next = last;
      last.prev = approach;
      b.returns.push(last);
    }
    for (const key of options) {
      const i = +key[0],
        j = +key[1],
        a = ys[i],
        d = zs[j];
      const link = piece(
        turn,
        split,
        (t, u) => {
          if (city) {
            const px = imgX(u);
            if (j === 0) {
              let y = roof(u);
              if (i === 1 && px < 1390)
                y =
                  height(
                    [
                      [942, 0],
                      [1109, -120],
                      [1186, -120],
                      [1390, roof(origin + 1390 * scale) / scale],
                    ],
                    px,
                  ) * scale;
              const tail = ease(max(0, (px - 1895) / 310));
              return y * (1 - tail) + d * tail;
            }
            if (i === 2 && j === 1) return a * (1 - ease(max(0, min(1, (px - 1690) / 410))));
            if (i === 0 && j === 1)
              return height(
                [
                  [942, a],
                  [1110, -120 * scale],
                  [1203, -120 * scale],
                  [1475, 0],
                ],
                px,
              );
            if (j === 2)
              return (
                (i === 2 ? a : a + (ys[2] - a) * ease(min(1, t * 3.4))) +
                (d - ys[2]) * ease(max(0, (t - 0.72) / 0.28))
              );
            return 0;
          }
          const relief = i !== j ? crossing(world, t, id % 4) : i === 1 ? 0 : wave(t, 2.4 + i + j);
          return a + (d - a) * ease(t) + relief;
        },
        1,
        j,
      );
      b.links[key] = link;
      if (i !== j && !city) {
        link.mat = ['carpet', 'cable', 'sauce', 'ice', 'rubber', 'belt', 'magnet', 'ice'][world];
        if (j === 2 && [3, 9, 15, 17, 24, 27, 30].includes(id)) link.tube = true;
        if (j === 1 && [0, 2, 5, 8, 10, 13, 19, 21, 23, 25, 28].includes(id)) {
          const q = Z.point(link, link.len * 0.59);
          map.prop(q.x, q.y, ['vase', 'plant', 'dishes', 'chair', 'tv'][id % 5]);
          map.items.at(-1).branchRail = link;
        }
      }
      link.prev = b.lanes[i];
      link.next = b.finals[j];
    }
    map.x = join;
    // Leave a longer landing before the following lift sequence.
    b.out = map.flat(id === 1 || id === 11 ? 760 : 660);
    for (const r of b.lanes) r.prev = start;
    for (const r of b.returns) r.next = b.out;
    // Each branch has its own trail. A visible accelerator feeds the upper
    // run, and the lower detour has the denser trail for building Zoom.
    for (const r of [...b.lanes, ...Object.values(b.links), ...b.finals]) {
      const first = map.items.length;
      const launch =
        r.part === 2 &&
        ((city && r.lane !== 2) || (r.lane === 0 && [1, 10, 16, 18, 20, 22, 26, 28, 30].includes(id)));
      if (launch) {
        // The launch and fish arc share the same ballistic solution. Once
        // airborne the usual brake, dash and landing rules apply.
        const a = Z.point(r, r.len * (city && r.lane === 0 ? 0.375 : 0.29)),
          goal = Z.point(r, r.len * 0.74);
        const seconds = (goal.x - a.x) / 1460,
          vy = (goal.y - a.y) / seconds - Z.G * seconds * 0.5;
        if (city && r.lane === 1) b.tram = { launch: a, landing: goal };
        map.put('launch', a.x, a.y, { rail: r, vy }, 90);
        for (let i = 1; i <= 5; i++) {
          const t = (seconds * i) / 6;
          map.put('fish', a.x + 1460 * t, a.y + vy * t + (Z.G * t * t) / 2 - 22);
        }
      } else map.trail(r, '', r.lane === 2 ? 9 : r.lane === 1 ? 5 : 4, 0.19, 0.85);
      if (r.part === 2 && r.lane !== 2) map.booster(r, r.lane === 0 || launch ? 0.14 : 0.36);
      if (r.part === 2 && r.lane === 2) map.booster(r, 0.28, true);
      for (let n = first; n < map.items.length; n++) map.items[n].branchRail = r;
    }
    select(b, 1, 1);
  }
  function select(b, i, j) {
    if (b.i === i && b.j === j) return;
    for (const r of b.active || []) r.locked = true;
    const a = b.lanes[i],
      mid = b.links['' + i + j],
      f = b.finals[j],
      last = b.returns[j];
    b.i = i;
    b.j = j;
    b.start.next = a;
    a.next = mid;
    f.prev = mid;
    b.out.prev = last;
    b.active = [a, mid, f, ...(j === 0 && b.alpine ? b.alpine : []), last];
    for (const r of b.active) r.locked = false;
  }
  // An edge of the jump/roll control queues a turn. Holding a key across
  // successive signs never orders two turns. Only intercept actual choices.
  function branchStep(b, p, k) {
    const press = k.jump && !b.up,
      roll = k.down && !b.down;
    b.up = !!k.jump;
    b.down = !!k.down;
    b.prompt = '';
    b.choosing = false;
    if (!k.jump) b.capture = false;
    if (p.x < b.start.left || p.x > b.out.right) {
      if (p.x < b.start.left) select(b, 1, 1);
      return k;
    }
    const first = p.x < b.x,
      target = first ? b.x : b.turn;
    if (p.x >= b.turn) {
      if (p.x < b.join) b.prompt = b.names[b.i] + '  ›  ' + b.dests[b.j];
    } else if (target - p.x <= max(930, max(p.vx, p.v) * 0.81) && p.v >= 0) {
      const i = first ? 1 : b.i;
      const can = (j) => first || b.options.includes('' + i + j);
      const up = i > 0 && can(i - 1),
        down = i < 2 && can(i + 1);
      const names = first ? b.names : b.dests;
      let j = first ? b.i : b.j;
      if (press && up) j = i - 1;
      if ((roll || (first && k.down)) && down) j = i + 1;
      if (first) select(b, j, j);
      else select(b, i, j);
      b.choosing = true;
      b.prompt =
        (first ? '1/2' : '2/2') +
        '   ' +
        (up ? '↑ Sprung   ' : '') +
        '→ ' +
        names[j] +
        (down ? '   ↓ Rolle' : '');
      if (press && up) b.capture = true;
    } else if (!first) b.prompt = b.names[b.i];
    if (b.capture) return { ...k, jump: false };
    return k;
  }
  function branchName(b) {
    return b.names[b.i] + ' › ' + b.dests[b.j];
  }
  Object.assign(Z, { withBranch, buildBranch, branchStep, branchName, routeKeys });
})();
