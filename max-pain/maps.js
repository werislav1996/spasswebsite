'use strict';
(() => {
  // MP_FLOORPLANS. Metres from the south entrance. Each plan describes its own
  // gates, evidence, side rooms, furniture, ambushes and a moving set piece.
  const plans = [
    [
      'home',
      8,
      10,
      24,
      36,
      3,
      -3,
      'fridge -1 6;phone 4 21;exit -2 34;paper -6 14',
      'sofa -4 4;table 4 5;shelf -6 8;counter -4 6;bed -5 18;chair 3 17;lamp 6 22;glass -5.77 11.89;table -4 29;tv 4 31;sofa 5 27;cabinet -6 32',
      'W 0 18',
      'W 3 30',
      'phone',
    ],
    [
      'garage',
      12,
      11,
      30,
      52,
      -5,
      6,
      'track 2 6;van -4 26;exit 7 50;paper 10 15.31',
      'car -6 5;pillar 6 6;car 6 17;pillar -1 16;box -8 21;car 2 24;pillar 9 24;ext -10 27;car -5 39;pillar 2 40;van 8 42;box -8 46;tyre 4 36;barrier -4 49',
      'W 0 20;W -6 17',
      'R 6 37;W -3 45',
      'alarm',
    ],
    [
      'diner',
      9,
      12,
      28,
      44,
      4,
      -4,
      'cook 0 7;till -4 25;exit 2 42;paper 7 36',
      'counter -3 7;table 5 5;lamp -6 3;booth -7 16;booth -7 21;table 2 19;glass 5 23;vending 7 16;chair -1 23;box -5 33;car 3 38;ext -7 40',
      'W -4 18;R 5 17',
      'W 4 32;R -2 39',
      'blackout',
    ],
    [
      'metro',
      11,
      10,
      34,
      56,
      0,
      7,
      'ticket -2 6;brake 6 31;key -5 54;paper -9 20',
      'vending 5 6;bench -6 3.56;pillar -4 16;bench 4 18;pillar 4 24;box -7 27;bin 8 15;glass -4 30;bench -6 41;vending 8 48;pillar 2 46;pillar -2 40;bin -9 50',
      'R 2 16;S -6 24',
      'W 5 41;S -4 49;R -7 45',
      'train',
    ],
    [
      'hotel',
      9,
      12,
      31,
      51,
      -4,
      0,
      'book 1 7;case 5 27;exit -4 49;paper -7 23',
      'counter -2 7;sofa 6 5;lamp -6 8;bed -6 17;lamp -7 20;sofa 6 17;cabinet 7 23;chair 4 25;table -4 27;glass 4 38;table -5 44;lamp 7 46;box 2 45',
      'W 0 19;R 5 23;W -4 25',
      'S -6 46;H 0 40',
      'stairs',
    ],
    [
      'club',
      11,
      10,
      29,
      48,
      5,
      -6,
      'record 1 6;mixer -5 25;token 6 46;paper 9 24',
      'booth -6 6;lamp 7 6;speaker -8 15;speaker 8 15;counter -6 20;glass 5 23;table 1 17;lamp 0 26;booth 7 33;box -5 37;chair 4 42;tv -8 44;ext 9 39',
      'R 5 16;R -4 15;M -1 23',
      'H -3 38;W 5 38;M 0 44',
      'beat',
    ],
    [
      'park',
      13,
      13,
      34,
      56,
      -6,
      5,
      'diana 1 6;gold 6 31;track 0 53;paper -11 46',
      'car -3 6;barrier 7 9;car 8.31 18.84;pillar -5 20;pillar 4 23;van -9 26;box 9 28.4;car -6 43;car 6 46;pillar 1 43;tyre 10 42;box -4 51.4',
      'S 7 26;R -1 18;W -8 20',
      'R 5 40;R -1 48;H -8 45',
      'van',
    ],
    [
      'dream',
      10,
      14,
      34,
      58,
      0,
      0,
      'clock 0 9;switch 0 31;ice 0 55;paper 8 42',
      'giant -5 5;giant 5 5;burger -6 11;burger 6 11;giant -5 18;giant 5 18;burger 0 24;giant -5 28;giant 5 28;giant -5 39;giant 5 39;burger -2 46;burger 3 50;giant -6 53;giant 6 53',
      'R 1 20;R -1 28;B 7 24',
      'B -1 42;R 4 45;E -4 49',
      'dream',
    ],
    [
      'depot',
      14,
      12,
      36,
      62,
      -7,
      7,
      'manifest -1 7;switch 6 33;book -7 59;paper 12 20',
      'box 5 6;box -6 8;van 10 5;rack -10 20;rack -4 26;box 4 20;box 7 26;rack 1 16;ext -12 32;belt -4 47;belt 4 47;box -9 51;rack 9 54;box 0 55;tyre 9 41',
      'H -7 20;S 6 30;B 2 24',
      'B 1 43;W 7 48;M -8 45;H -3 55',
      'belt',
    ],
    [
      'office',
      11,
      14,
      35,
      56,
      4,
      -5,
      'lara -1 8;lift -5 32;copier 6 53;paper 9 18',
      'table -5 6;chair -5 4;glass 5 8;tv 7 11;table 5 20;chair 7 22;glass 1 25;glass -6 21;desk -5 26;desk 7 29;vending -9 26;desk -6 43;chair 2 42;conference 4 46;glass -2 49;cabinet -9 52',
      'E 4 17;W -3 19;M 5 26',
      'S 6 52;R -2 42;W -6 47;B -2 44',
      'lift',
    ],
    [
      'roof',
      10,
      12,
      33,
      58,
      0,
      0,
      'radio 2 6;vault 0 29;antenna 0 55;paper -8 27',
      'desk -5 6;glass 5 8;pillar -6 14;pillar 6 14;conference 0 21;chair 3 20;chair -3 22;tv 7 27;glass 0 37;vent 4 42;vent -5 48;box 4 51;ext -8 40',
      'E -4 18;E 4 18;H 5 25;M -3 28',
      'S 6 48;B -4 40;R 0 46;E -5 53',
      'snow',
    ],
    [
      'hq',
      11,
      11,
      32,
      54,
      -5,
      5,
      'phone -1 7;switch 5 29;double 0 52;paper -8 47',
      'fridge -6 6;sofa 6 6;lamp 8 8;desk -6 17;desk 6 17;glass 0 21;tv -7 27;chair 4 24;rack -2 26;pillar 6 39;pillar -6 39;sofa -4 45;sofa 4 45;cabinet 8 49;fridge -5 50;fridge 5 50',
      'E 0 16;H -4 22;M -4 28;R 3 19',
      'B 0 40;E -7 40;E 7 43;M 0 48;H 3 49',
      'power',
    ],
  ];
  const sizes = {
    wall: [1, 5, 1],
    gate: [3.6, 4, 0.36],
    glass: [3, 3, 0.09, 1],
    shelf: [2.6, 2, 0.65, 6],
    sofa: [3, 0.98, 1.1, 8],
    booth: [2, 1.28, 2, 6],
    table: [2, 0.88, 1.3, 4],
    desk: [2.8, 1.44, 1.35, 5],
    conference: [3, 0.9, 6, 12],
    chair: [0.72, 1.13, 0.7, 2],
    lamp: [0.5, 1.9, 0.5, 1],
    cabinet: [1.65, 2, 0.68, 5],
    tv: [1.4, 1.52, 0.6, 2],
    counter: [3.6, 1.2, 0.9, 9],
    bed: [2.5, 0.8, 3, 9],
    car: [2.4, 1.52, 4.7],
    van: [2.6, 2.42, 5.5],
    pillar: [1.2, 5, 1.2],
    ext: [0.45, 1, 0.45, 1],
    vending: [1.4, 2.25, 0.85, 6],
    box: [1.35, 1.2, 1.35, 2],
    tyre: [1, 0.69, 1, 3],
    barrier: [5, 0.85, 0.65, 5],
    bench: [3, 0.95, 0.8, 6],
    bin: [0.76, 1.12, 0.76, 3],
    speaker: [1.6, 2.8, 1.3, 5],
    fridge: [1.26, 2.25, 0.96],
    giant: [3.8, 7, 3.2],
    burger: [2.8, 1.7, 2.8, 4],
    rack: [2.4, 4, 5],
    belt: [2.4, 1, 13],
    vent: [3, 1.54, 2.5],
    exit: [2.6, 3, 0.36],
    ice: [3, 4, 0.34],
    double: [4.5, 3.8, 0.4],
    vault: [3, 3, 0.8],
    lift: [3, 3, 0.6],
    antenna: [1, 6, 1],
    copier: [1.5, 1.4, 1],
    paper: [0.52, 0.8, 0.35],
    track: [1, 0.04, 0.82],
    diana: [0.6, 1.78, 0.6],
    lara: [0.6, 1.78, 0.6],
    cook: [0.6, 1.78, 0.6],
  };
  const parse = (s) =>
    s.split(';').map((row) => {
      let [kind, x, z] = row.split(' ');
      return { kind, x: +x, z: -z };
    });
  function build(index) {
    const [theme, w, a, b, l, g, h, obj, decor, first, last, event] = plans[index];
    const rise = { stairs: 2.4, van: 2, lift: 3, alarm: 1.8, beat: 2.6 }[event] || 0;
    const height = (z) => rise * Math.max(0, Math.min(1, (-z - b) / 6));
    const blocks = [],
      doors = [],
      items = [];
    function add(kind, x, z, dimensions, base) {
      const [width, tall, depth, hp] = dimensions || sizes[kind] || [1.08, 1.2, 0.72];
      const box = {
        kind,
        x,
        z,
        w: width,
        h: tall,
        d: depth,
        y: base ?? height(z),
        hp: hp || 0,
        id: blocks.length,
      };
      blocks.push(box);
      return box;
    }
    const outside = [2, 4, 6, 10].includes(index),
      high = { home: 3.32, diner: 3.85, dream: 10 }[theme] || 5;
    for (let s of [-1, 1]) {
      add('wall', s * (w + 0.2), -(b - 2) / 2, [0.4, high, b + 2], 0);
      add('wall', s * (w + 0.2), -(b + l) / 2, [0.4, outside ? 1.1 : high + rise, l - b], 0);
    }
    add('wall', 0, 2.2, [2 * w, high, 0.4]);
    add('wall', 0, -l - 0.2, [2 * w, outside ? 1.1 : high, 0.4]);
    for (const [distance, x] of [
      [a, g],
      [b, h],
    ]) {
      for (const s of [-1, 1]) {
        const len = w - s * x - 1.8;
        add('wall', x + s * (1.8 + len / 2), -distance, [len, high, 0.44]);
      }
      doors.push(add('gate', x, -distance));
    }
    // Interior partitions leave passages to rooms on each side.
    const walls = [
      [
        [-2, 19, 0.25, 4.27],
        [2, 13, 0.3, 4],
        [1, 30, 0.25, 5],
      ],
      [],
      [
        [-3, 13.35, 0.25, 2.45],
        [3, 32, 0.3, 5],
      ],
      [
        [0, 16, 0.6, 7],
        [0, 29, 0.6, 6],
      ],
      [
        [-2.5, 17.9, 0.3, 7.2],
        [2.5, 18, 0.3, 7],
        [-2.5, 28, 0.3, 5],
        [2.5, 28, 0.3, 5],
      ],
      [
        [3, 14, 0.35, 6],
        [-2, 23, 0.35, 7],
        [2, 39, 0.35, 6],
      ],
      [[0, 25, 0.5, 8]],
      [],
      [[1, 31, 6, 0.4]],
      [
        [0, 18, 0.3, 6],
        [0, 31, 0.3, 6],
        [0, 42, 0.3, 5],
      ],
      [[0, 16, 4, 0.3]],
      [
        [2, 14, 0.25, 5],
        [-2, 37, 0.3, 6],
      ],
    ];
    for (const [x, z, dx, dz] of walls[index]) add('wall', x, -z, [dx, high, dz]);
    for (const { kind, x, z } of parse(decor)) add(kind, x, z);
    for (const { kind, x, z } of parse(obj)) {
      const t = add(kind, x, z);
      t.clue = items.length;
      items.push(t);
    }
    // Smaller objects have independent hit volumes, resting on their parent.
    const loose = [];
    for (const p of blocks.slice()) {
      const shelves = {
        table: 'bottle',
        counter: 'wrap',
        desk: 'monitor',
        conference: 'bottle',
        cabinet: 'papers',
        bed: 'papers',
        bench: 'wrap',
        booth: 'bottle',
      };
      if (shelves[p.kind]) {
        const k = shelves[p.kind],
          small = add(
            k,
            p.x + 0.32,
            p.z,
            k === 'monitor'
              ? [0.86, 0.52, 0.18, 1]
              : k === 'bottle'
                ? [0.18, 0.46, 0.18, 1]
                : [0.44, 0.14, 0.35, 1],
            p.y + p.h,
          );
        small.parent = p.id;
        loose.push(small);
      }
    }
    const enemies = [first, last].flatMap((group, zone) => parse(group).map((o) => ({ ...o, zone })));
    // Append new fixtures after the original block IDs for v1 saves.
    const lead = Pain.chapters[index].lead;
    const addLead = (kind, x, z, size) => {
      const obj = add(kind, x, z, size);
      obj.clue = items.length;
      items.push(obj);
      return obj;
    };
    const extra = addLead(
      lead.kind,
      lead.x,
      lead.z,
      {
        ted: [0.7, 0.68, 0.8],
        grill: [2.8, 1.12, 1.24],
        scanner: [0.91, 0.82, 0.92],
        mirror: [1.65, 2.4, 0.3],
        pc: [1.62, 1.58, 0.88],
        camera: [1.2, 1.9, 0.65],
      }[lead.kind],
    );
    if (theme === 'home') {
      addLead('wax', -5.8, -1.8, [1.25, 0.04, 0.52]);
      // The bedroom is safe until Diana's recording ends.
      Object.assign(enemies[0], { x: -5, z: -26 });
      add('radio', 2, -7.9);
    }
    if (theme === 'diner') {
      for (const x of [-5, -0.5, 5.75]) {
        add('table', x, -14);
        add('chair', x + 1.3, -14);
      }
      add('counter', -6, -4);
    }
    if (theme === 'club') {
      for (const x of [-8, 0, 8]) add('glass', x, -40);
      add('radio', 8, -27);
    }
    if (theme === 'depot') {
      extra.y = 1.05;
      extra.parent = blocks.find((o) => o.kind === 'belt' && o.x === 4).id;
    }
    let balcony, elevator, traffic, carriage, roomDoor, shutter;
    if (theme === 'park') shutter = add('shutter', 0, -49.75, [5.5, 3.25, 0.24]);
    if (shutter) shutter.gone = true;
    if (theme === 'hotel') {
      balcony = add('gate', -7.55, -b, [2.9, 3.3, 0.3]);
      add('barrier', -5.94, -34, [0.24, 1.04, 5.5]);
      elevator = add('lift', 7, -28.7);
      add('wall', -6.7, -19, [4.6, 5, 0.24]);
      roomDoor = add('room', -3.52, -19, [1.76, 2.72, 0.18]);
      add('wall', 6.6, -20, [4.8, 5, 0.24]);
    }
    if (theme === 'garage' || theme === 'park') {
      const z = theme === 'garage' ? -33.3 : -14.52;
      traffic = add(theme === 'garage' ? 'car' : 'van', -w - 3, z, [4.52, 1.65, 2.1]);
      traffic.motor = true;
      traffic.gone = true;
      if (theme === 'garage') {
        add('pillar', -10.68, -14.75);
        add('pillar', 9, -47);
      }
    }
    if (theme === 'metro') {
      // The two old partitions become the shell of a carriage. Arrival is
      // behind a locked glass gate. Only the stopped train can be entered.
      const [left, right] = blocks.filter((o) => o.kind === 'wall' && o.x === 0 && o.w === 0.6);
      const parts = [left, right];
      for (const [s, o] of [
        [-1, left],
        [1, right],
      ]) {
        Object.assign(o, { x: 2.65 * s, z: -19, w: 0.17, h: 3.15, d: 16 });
        parts.push(add('wall', s * 2.65, -32, [0.17, 3.15, 3.6]));
        for (const z of [-14, -18, -24, -32]) parts.push(add('seat', s * 2.06, z, [0.91, 1.05, 2.25]));
        parts.push(add('gate', s * 2.65, -28.6, [0.17, 3.1, 3.2]));
      }
      const gap = add('gate', 0, -21.5, [5.2, 3.1, 0.18]);
      parts.push(gap);
      for (const part of parts) {
        part.trainZ = part.z;
        part.gone = true;
      }
      carriage = { parts, gap };
      Object.assign(enemies[0], { x: 0, z: -15 });
      // Seats share a narrow space with the original platform bench.
      blocks.find((o) => o.kind === 'bench' && o.z === -18).x = 6;
    }
    for (const s of [-1, 1]) {
      const pane = add('window', s * (w - 0.22), -7, [0.08, 2.1, 3.42, 1], theme === 'home' ? 0.99 : 1.45);
      pane.fixture = true;
      if (theme !== 'dream') add('pipe', s * (w - 0.38), -a - 2, [0.31, 3.8, 0.31, 2]);
    }
    if (theme === 'hq') add('vending', 8, -15);
    if (theme === 'office') add('chair', -6, -24);
    if (theme === 'park') add('radio', -10, -7);
    if (theme === 'roof') add('barrier', -5, -39);
    // MP_ARCHITECTURE. Keep the original block indices for saved damage and
    // discoveries. New pieces follow the last block of the previous edition.
    const wings = [],
      zones = [],
      passages = [],
      lanes = [];
    const place = (o, x, z) => Object.assign(o, { x, z, y: height(z) });
    const resize = (o, x, z, w, h, d, y = height(z)) => Object.assign(o, { x, z, w, h, d, y });
    const wall = (x, z, width, depth, tall = high, y = height(z)) =>
      add('wall', x, z, [width, tall, depth], y);
    const across = (left, right, z, tall = high, depth = 0.26, y = height(z)) =>
      wall((left + right) / 2, z, right - left, depth, tall, y);
    const along = (x, start, end, tall = high, depth = 0.26, y = height(-start)) =>
      wall(x, -(start + end) / 2, depth, end - start, tall, y);
    const zone = (name, left, right, start, end, finish) =>
      zones.push({ name, left, right, start, end, finish });
    const prop = (kind, x, distance, width, tall, depth) => add(kind, x, -distance, [width, tall, depth]);
    const door = (o, style, title, width, tall, top = high) => {
      Object.assign(o, { style, title, w: width, h: tall, d: 0.2, aperture: 0 });
      passages.push(o);
      if (top > tall) {
        const lintel = wall(o.x, o.z, width, 0.36, top - tall, o.y + tall);
        lintel.overhead = true;
      }
      return o;
    };
    // Both long sides return around the opening. A recessed doorway may
    // connect two rooms whose rear walls are at very different depths.
    const divide = (i, style, title, width, tall, leftDepth, rightDepth) => {
      const o = door(doors[i], style, title, width, tall);
      for (const s of [-1, 1]) {
        const edge = o.x + (s * width) / 2,
          span = w - s * edge;
        const depth = s < 0 ? leftDepth : rightDepth;
        const piece = blocks[o.id + (s < 0 ? -2 : -1)];
        const delta = depth - o.z;
        resize(piece, edge + (s * span) / 2, depth, span, high, 0.34, 0);
        if (Math.abs(delta) > 0.01) {
          wall(edge + s * 0.13, (o.z + depth) / 2, 0.26, Math.abs(delta) + 0.12, high, 0);
        }
      }
    };
    const bay = (o, style, title, width, tall, outer = width + 0.96) => {
      // A shaft, stair enclosure or service portal occupies the volume
      // behind the face. No free-standing leaf or walkable strip behind it.
      const top = outside && o === items[2] ? 3.87 : high,
        depth = Math.min(-o.z < b ? b + o.z - 0.16 : l + o.z, 2.9);
      const shell = wall(o.x, o.z - depth / 2 - 0.13, outer, depth - 0.26, top, o.y);
      shell.recess = true;
      for (const s of [-1, 1])
        wall(o.x + (s * (width + outer)) / 4, o.z, (outer - width) / 2, 0.55, top, o.y);
      door(o, style, title, width, tall, top);
      o.back = shell.id;
      return o;
    };
    const terminal = (style, title, width, tall) => {
      const o = items[2];
      if (!outside) {
        // Build into the actual back wall. Keep a short, illuminated reveal.
        place(o, o.x, -l + 0.42);
        const end = blocks[5];
        resize(end, 0, -l - 0.2, 2 * w, high, 0.4, height(-l));
        across(-w, o.x - width / 2, o.z, high, 0.56);
        across(o.x + width / 2, w, o.z, high, 0.56);
        door(o, style, title, width, tall);
        o.back = end.id;
      } else {
        const facade = theme === 'hotel' ? 9.5 : 10.8;
        bay(o, style, title, width, tall, facade);
        o.facade = facade;
      }
    };
    // Open stairs and ramps are bounded by actual landings, cheek walls
    // and service cores. The walking surface retains the collision slope.
    const stair = (left, right, steps) => {
      wings.push({ left, right, steps });
      for (const [lo, hi] of [
        [-w, left],
        [right, w],
      ]) {
        if (hi - lo < 0.05) continue;
        const core = wall((lo + hi) / 2, -b - 3, hi - lo, 6, high + rise, 0.0);
        core.core = true;
      }
    };
    const attached = (o, host, dx, dz, y) => {
      place(o, host.x + dx, host.z + dz);
      o.y = host.y + y;
      o.mount = host.id;
      return o;
    };
    const cars = blocks.filter((o) => ['car', 'van'].includes(o.kind) && !o.motor);
    function profile(mark, car, sign, length) {
      const wheelX = car.w * 0.46,
        wheelZ = car.d * 0.31;
      attached(mark, car, -wheelX, sign * (wheelZ + length), 0.0);
      mark.profile = { sign, length, wheelX, wheelZ };
    }
    if (theme === 'home') {
      divide(0, 'oak', 'Diele', 1.65, 2.45, -10, -8.75);
      divide(1, 'splinter', '4B · Treppenhaus', 1.7, 2.42, -22.6, -24);
      terminal('fire', 'Keller · B', 1.68, 2.45);
      zone('Küche', -7.97, 0.2, 5.15, 9.95, 'tile');
      across(-7.2, -0.32, -7.09, 3.36, 0.28);
      place(
        blocks.find((o) => o.kind === 'radio'),
        1.22,
        -9.39,
      );
      zone('Salon', -0.74, 6.86, 0.55, 7.02, 'rug');
      zone('Bad', 4.8, 7.96, 11, 16.1, 'tile');
      zone('Schlafzimmer', -7.9, -2.12, 16, 22.5, 'rug');
      zone('Diele', -1.52, 1.59, 10.4, 21.8, 'runner');
      along(-2, 10, 12.5);
      along(4.68, 10, 13.1);
      across(4.68, 8, -16.2);
      prop('basin', 6.9, 15.65, 1.42, 1.08, 0.85);
      prop('bath', 6.95, 11.04, 1.75, 1.93, 1.44);
      along(5.95, 0, 2.36);
      prop('coat', 7, 1.8, 1.16, 1.85, 0.64);
      across(-7.95, -4.2, -15.94);
      prop('cabinet', -3.13, 21.8, 1.42, 1.9, 0.7);
      along(-5.43, 27.5, 31.48);
      across(1.1, 5.67, -32.94);
      prop('bench', -5.9, 34.4, 2.6, 0.86, 0.75);
      prop('switchboard', -1.31, 22.33, 0.72, 1.55, 0.3);
      const fallen = prop('chair', 2.26, 5.37, 0.7, 1.08, 0.68);
      fallen.tip = 1;
      fallen.h = fallen.d;
      fallen.fallen = true;
      // Window by the wax drops. The old skyline sits behind it.
      for (const pane of blocks.filter((o) => o.kind === 'window' && o.x < 0)) pane.z = -2;
    } else if (theme === 'garage') {
      divide(0, 'roller', 'B2 · Ausfahrt', 5.35, 3.3, -10, -11);
      divide(1, 'roller', 'Rampe · B1', 5.1, 3.38, -29.3, -30);
      terminal('security', 'Ausfahrt', 3.3, 2.9);
      stair(2.8, 9.2, 0);
      zone('Kasse', 7.74, 11.93, 2.2, 10.8, 'tile');
      along(7.67, 3.6, 8.8);
      across(7.67, 12, -3.6);
      prop('machine', 9.96, 4.2, 1.1, 2.06, 0.72);
      along(-6.9, 18.3, 23.2);
      across(-12, -8.6, -23.1);
      zone('Technik', -12, -7, 18, 23, 'hazard');
      prop('switchboard', -10.3, 22.74, 2.85, 2.3, 0.5);
      prop('barrier', -1.2, 43, 4.5, 0.74, 0.5).vault = true;
      place(cars[0], -2.05, -6.13);
      profile(items[0], cars[0], 1, 2.35);
      const meter = prop('machine', -10, 7.52, 1.32, 2.1, 0.83);
      resize(extra, -10, -7, 0.37, 0.19, 0.12, 1.15);
      attached(extra, meter, 0, 0.48, 1.15);
    } else if (theme === 'diner') {
      place(doors[0], 3.3, -12);
      divide(0, 'swing', 'Gastraum', 4.2, 2.64, -12, -10.3);
      divide(1, 'fire', 'Hof', 1.86, 2.48, -27, -25.8);
      terminal('splinter', 'Lieferanteneingang', 1.83, 2.43);
      zone('Grill', -9, -3.8, 3, 11.85, 'tile');
      zone('Gastraum', -8.8, 8.88, 12.21, 21.88, 'check');
      zone('Büro', -8.85, -2.03, 22.7, 26.89, 'wood');
      zone('Kühlraum', 4.66, 8.94, 19.42, 25.62, 'frost');
      // Reinforced glass in the service hatch keeps this one solid wall for shots and navigation.
      along(-3.84, 8.1, 12).serviceHatch = true;
      across(-9, -5.8, -22.66);
      along(-2.1, 24.83, 26.24);
      across(4.55, 5.23, -19.26);
      along(4.55, 19.25, 21.07);
      prop('coldcase', 7.75, 24.74, 1.92, 2.48, 1.3);
      prop('bin', -6.52, 32.5, 0.82, 1.04, 0.82);
      along(5.7, 32.6, 38.9, 2.45);
      // Keep the landing strip between the booths and the numbered table clear.
      for (const o of blocks.filter((o) => o.z === -14)) {
        if (o.kind === 'chair') o.x += 0.13;
        o.z = -13.53;
      }
      place(enemies[0], 1.55, -21.4);
      place(enemies[1], 4.5, -17.95);
    } else if (theme === 'metro') {
      divide(0, 'train', 'Gleis 04', 3.65, 3.25, -8.85, -10);
      divide(1, 'glass', 'Ausgang · Nord', 3.1, 2.87, -34, -34);
      zone('Schalter', -10.92, -4, 6.35, 8.76, 'tile');
      across(-11, -7, -6.45);
      along(-4.1, 6.38, 8.85);
      prop('machine', -9.48, 3.66, 1.38, 2.16, 0.86);
      resize(extra, 7, -9.67, 1.39, 1.39, 0.26, 1.48);
      extra.fixture = true;
      zone('Fundbüro', -10.9, -3.21, 47, 55.83, 'tile');
      along(-3.13, 46.9, 52.6);
      across(-11, -6.65, -46.9);
      prop('locker', -9, 55.34, 3.4, 2.3, 0.89);
      across(3.9, 11, -43);
      along(3.92, 39.15, 43);
      prop('bench', 7.18, 42.42, 3, 0.93, 0.82);
    } else if (theme === 'hotel') {
      divide(0, 'oak', 'Gäste · 3. Stock', 2.28, 2.72, -12, -12);
      divide(1, 'glass', 'Dachterrasse', 2.6, 2.79, -31, -31);
      // A second route replaces the west part of the rear cross wall.
      const flank = blocks[doors[1].id - 2];
      flank.x += 1.45;
      flank.w -= 2.9;
      door(balcony, 'glass', 'Balkon', 2.9, 2.72);
      door(roomDoor, 'room', '306', 1.76, 2.57);
      bay(elevator, 'lift', 'Lift · 3', 2.32, 2.58, 3.39);
      terminal('oak', 'Dachbar', 2.05, 2.58);
      stair(-1.87, 1.87, 18);
      // The balcony bypass remains open along the west stair.
      const core = blocks.find((o) => o.core && o.x < 0);
      resize(core, -3.845, -34, 3.95, 6, high + rise, 0);
      wings.push({ left: -8.91, right: -6.08, steps: 18 });
      zone('Lobby', -4.62, 3.88, 1, 10.69, 'rug');
      zone('306', -8.93, -2.68, 12.24, 18.86, 'wood');
      zone('307', 2.65, 8.96, 20.2, 28.4, 'wood');
      zone('Korridor', -1.64, 1.64, 12, 30.72, 'runner');
      along(2.49, 12, 14.47);
      along(2.5, 21.4, 23.06);
      prop('bed', 7.03, 21.8, 2.46, 0.79, 2.95);
      place(
        blocks.find((o) => o.kind === 'cabinet'),
        3.54,
        -20.73,
      );
      prop('coat', -8.13, 25.79, 1, 1.85, 0.68);
      prop('bar', 4.46, 48.75, 5.75, 1.15, 1.04);
      place(extra, -6, -11.61);
      Object.assign(extra, { w: 2.41, h: 1.18, d: 0.29, y: 1.22 });
      extra.fixture = true;
    } else if (theme === 'club') {
      divide(0, 'velvet', 'Tanzsaal', 2.45, 2.69, -10, -8.86);
      divide(1, 'security', 'Galerie', 3.12, 2.85, -28.5, -29);
      stair(-8.25, -3.75, 15);
      zone('Garderobe', -11, -4, 1.38, 8.91, 'runner');
      prop('coat', -5.62, 9.4, 3.35, 2.06, 0.6);
      along(-3.55, 3.78, 10);
      zone('Tanzfläche', -4.85, 5.31, 12.77, 22.5, 'disco');
      zone('WC', 6.33, 11, 19.31, 28.77, 'tile');
      across(6.1, 11, -19.17);
      along(6.15, 19.2, 22.5);
      along(6.15, 25.2, 29);
      prop('basin', 8.4, 28.24, 3.7, 1.05, 0.91);
      prop('bar', -7.53, 23.09, 4.03, 1.11, 1.06);
      place(
        blocks.find((o) => o.kind === 'booth' && o.z === -33),
        7,
        -37.4,
      );
      zone('Backstage', 3.33, 10.77, 41, 47.81, 'rug');
      across(5.16, 11, -41.3);
      prop('locker', 9.11, 47.33, 2.8, 2.07, 0.77);
    } else if (theme === 'park') {
      divide(0, 'security', 'P3 · West', 4.2, 3.05, -11.6, -13);
      divide(1, 'roller', 'Dachparking', 4.6, 3.21, -32.5, -34);
      stair(1.96, 8.42, 0);
      const blue = cars[0];
      blue.paint = 0x164876;
      attached(items[0], blue, blue.w / 2 + 0.42, 0.2, 0);
      resize(items[3], 0, 0, 0.38, 0.19, 0.21);
      attached(items[3], blue, -blue.w / 2 - 0.09, 0.55, 1.05);
      items[3].glove = true;
      const courier = cars.find((o) => o.z === -46);
      place(courier, 1.1, -44.36);
      place(
        blocks.find((o) => o.kind === 'pillar' && o.z === -43),
        4.5,
        -43,
      );
      profile(items[2], courier, -1, 5.8);
      door(shutter, 'roller', 'West · 03', 5.5, 3.25, 3.77);
      across(-9.73, -2.75, shutter.z, 3.77);
      across(2.75, 13, shutter.z, 3.77);
      along(-9.73, 47.2, 49.8, 3.77);
      zone('Leitstand', 6.36, 12.82, 21, 27.31, 'tile');
      along(6.25, 21, 24.2);
      across(6.2, 13, -27.33);
      prop('locker', 11.65, 26.58, 1.91, 2.17, 0.91);
    } else if (theme === 'dream') {
      divide(0, 'ice', '01:01', 2.14, 3.9, -12.81, -14);
      divide(1, 'ice', '01:01', 1.82, 4.21, -34, -31.6);
      terminal('ice', 'Montag', 2.93, 4.12);
      zone('Spiegelgang', -1.61, 1.61, 1, 33.8, 'frost');
      place(extra, -8.71, -8.99);
      for (const sign of [-1, 1]) {
        along(sign * 2.86, 15.47, 20.4, 8.35);
        along(sign * 2.87, 26.3, 31.46, 7.65);
        along(sign * 2.86, 36.47, 42.06, 6.31);
        for (const n of [0, 1, 2]) prop('fridge', sign * (9 - n * 1.8), 46 + 1.6 * n, 1.37, 5.12 - n, 1);
      }
    } else if (theme === 'depot') {
      divide(0, 'roller', 'Verlad · C', 5.32, 3.81, -10.8, -12);
      divide(1, 'cold', 'Kühlkette', 3.81, 3.12, -34.53, -36);
      zone('Rampe', 6, 13.92, 0.3, 11.78, 'hazard');
      zone('Packerei', -3.1, 3.1, 37, 60.8, 'hazard');
      zone('Zoll', -14, -4.52, 53.2, 61.8, 'wood');
      across(-14, -8.25, -53.16);
      along(-4.45, 53.6, 61.88);
      prop('locker', -11.8, 61.39, 2.81, 2.25, 0.88);
      for (const x of [9.7, 12.11]) prop('rack', x, 26.43, 1.84, 3.6, 5);
      across(4, 9, -21.45, 1.13);
    } else if (theme === 'office') {
      divide(0, 'glass', 'Revision · 17', 2.87, 2.65, -14, -12.25);
      divide(1, 'fire', 'Treppenhaus', 2.14, 2.52, -35, -35);
      stair(-7.3, -2.63, 18);
      // Lift and stair share a lobby; the stair has its own approach.
      place(items[1], -8.92, -32);
      bay(items[1], 'lift', 'Lift · 17', 2.45, 2.62, 3.67);
      zone('Empfang', -8.67, 1.07, 2.1, 11.82, 'rug');
      zone('Archiv', -10.96, -3.76, 14.21, 21.8, 'wood');
      across(-11, -7.6, -22);
      along(-3.6, 14, 19.51);
      prop('locker', -9.15, 21.35, 2.61, 2.23, 0.85);
      zone('Konferenz', 0.38, 9.74, 41.61, 50.3, 'rug');
      along(8.71, 42, 50.24);
      across(3.16, 8.76, -50.26);
      prop('tv', 5.08, 49.81, 2.85, 1.91, 0.47);
      for (const x of [2, 6]) for (const z of [44, 47]) prop('chair', x, z, 0.69, 1.1, 0.69);
    } else if (theme === 'roof') {
      divide(0, 'security', 'Direktion · 72', 2.32, 2.7, -12, -10.72);
      divide(1, 'security', 'Dachzugang', 3.16, 3.04, -33, -33);
      zone('Sitzungssaal', -4.79, 4.79, 16.24, 25.37, 'wood');
      along(-4.93, 16.01, 22.26);
      along(4.93, 16.01, 22.26);
      across(-10, -7.12, -24.09);
      across(7.11, 10, -24.09);
      place(items[1], 4.92, -30.63);
      bay(items[1], 'vault', 'Tresor', 2.35, 2.47, 6.4);
      zone('Steg', -1.86, 1.86, 33.24, 53.36, 'hazard');
      for (const x of [-2.08, 2.08]) along(x, 39.4, 46.8, 1.16, 0.19);
    } else if (theme === 'hq') {
      divide(0, 'fire', 'Personal', 1.88, 2.47, -11, -9.24);
      divide(1, 'cold', 'Betriebsküche', 2.66, 2.67, -30.66, -32);
      terminal('swing', 'Küche · Zutritt', 2.59, 2.63);
      zone('Vorzimmer', -4.18, 4.17, 0.36, 8.9, 'runner');
      zone('Personal', -10.86, -3.29, 12.4, 22.2, 'wood');
      zone('Küche', -10.93, 10.93, 32.21, 43.38, 'check');
      along(-3.1, 11, 18.51);
      across(-11, -6.22, -21.74);
      prop('locker', -9.26, 21.14, 2.63, 2.18, 0.77);
      along(4.27, 14.42, 20.1);
      across(4.15, 11, -20.08);
      prop('grill', -7.86, 42.32, 4.15, 1.09, 1.19);
      prop('coldcase', 8.97, 41.06, 2.51, 2.32, 1.6);
      prop('counter', -2.4, 40.84, 3.2, 1.19, 0.91);
      zone('Direktion', -5.26, 5.26, 43.78, 53.45, 'rug');
    }
    // Small clues rest on an actual piece of furniture. Keep the surface
    // after the player picks up the evidence. Its slot remains independent.
    const display = (item, type, span, depth, heightTop, shape) => {
      const stand = prop(type, item.x, -item.z, span, heightTop, depth);
      [item.w, item.h, item.d] = shape;
      attached(item, stand, 0, 0, heightTop + 0.006);
      item.fixture = true;
    };
    if (theme === 'hotel') {
      display(items[0], 'lectern', 1.83, 0.93, 1.04, [0.84, 0.085, 0.55]);
      display(items[1], 'desk', 1.66, 1.03, 0.76, [1.17, 0.54, 0.36]);
    }
    if (theme === 'diner') display(items[1], 'counter', 1.85, 0.83, 0.92, [0.76, 0.48, 0.55]);
    if (theme === 'metro') display(items[2], 'counter', 2.16, 0.93, 1.01, [0.42, 0.12, 0.22]);
    if (theme === 'depot') {
      display(items[0], 'desk', 2.67, 1.23, 1.04, [0.81, 0.079, 0.55]);
      display(items[2], 'desk', 2.37, 1.14, 0.91, [0.78, 0.081, 0.52]);
    }
    if (theme === 'park') display(items[1], 'desk', 2.32, 0.97, 0.74, [0.26, 0.39, 0.26]);
    if (theme === 'club') display(items[2], 'desk', 1.92, 0.86, 0.92, [0.26, 0.066, 0.26]);
    if (theme === 'dream') display(items[0], 'cabinet', 1.6, 0.93, 0.74, [0.75, 0.76, 0.32]);
    if (theme !== 'park') {
      const type = { metro: 'locker', hotel: 'coldcase', garage: 'machine', depot: 'box' }[theme] || 'desk';
      const tall = type === 'locker' ? 2.13 : type === 'coldcase' ? 1.63 : type === 'machine' ? 1.78 : 0.83;
      if (tall > 1.4) {
        const paper = items[3],
          host = prop(type, paper.x, -paper.z, 1.45, tall, 0.83);
        Object.assign(paper, { w: 0.44, h: 0.21, d: 0.07 });
        attached(paper, host, 0, 0.457, 0.99);
        paper.fixture = true;
      } else display(items[3], type, 1.44, 0.87, tall, [0.57, 0.061, 0.42]);
    }
    const getaway = theme === 'park' ? add('van', -7.13, -48.25, [4.52, 1.65, 2.1]) : null;
    if (getaway) {
      getaway.motor = true;
      getaway.paint = 0xd6c7aa;
    }
    if (traffic) {
      const distance = theme === 'garage' ? 12.87 : 14.87;
      place(traffic, -w - 3, -distance);
      // Portal walls end at both jambs. A low continuous sill marks the
      // non-playable edges, with a real tunnel outside each side.
      for (const s of [-1, 1]) {
        const panel = blocks[s === -1 ? 0 : 2],
          half = 1.54;
        resize(panel, panel.x, (2 - distance + half) / 2, 0.4, high, 2 + distance - half, 0);
        along(panel.x, distance + half, b, high, 0.4, 0);
        const beam = wall(panel.x, -distance, 0.4, high - 3.18, 2 * half, 3.18);
        beam.overhead = true;
        add('sill', panel.x, -distance, [0.38, 0.17, 2 * half], -0.14);
        const pipe = blocks.find((o) => o.kind === 'pipe' && Math.sign(o.x) === s);
        pipe.z = -distance - 4.12;
        lanes.push({ x: panel.x, z: -distance, side: s, span: 2 * half });
      }
    }
    // MP_EDITION4. Append only, including fragments of existing walls.
    let tableFour, flankPane, decoy;
    if (theme === 'diner') {
      tableFour = blocks.find((o) => o.kind === 'table' && o.z === -19);
      tableFour.number = 4;
      flankPane = add('glass', 6.68, -19.26, [2.9, 2.92, 0.09, 1]);
      across(8.13, 9, -19.26);
      across(5.23, 8.13, -19.26, high - 2.92, 0.26, 2.92).overhead = true;
      const shelf = blocks.find((o) => o.kind === 'table' && o.x === 5.75);
      decoy = add('bottle', 5.15, shelf.z, [0.19, 0.52, 0.19, 1], shelf.h);
      decoy.parent = shelf.id;
    }
    // MP_ROUTES. Route markers belong to this map, shared by signs and dossier.
    const routes = [];
    const mark = (name, x, z, gate) => routes.push({ name, x, z, gate });
    if (theme === 'home') {
      place(items[4], 5.18, -3.29);
      mark('Teppich', 2, -1.7);
    }
    if (theme === 'garage') {
      const hurdle = add('barrier', -9, -18.35, [2.44, 0.47, 0.31, 5]);
      // The second watchman covers the yellow line crosswise. Leave the
      // walking lane on the pillar side and the run-out behind the box free.
      place(enemies[1], hurdle.x + hurdle.w / 2 + 0.13, hurdle.z + 1.6).crossfire = true;
      hurdle.support = true;
      hurdle.vault = true;
      place(
        blocks.find((o) => o.kind === 'box' && o.x === -8 && o.z === -21),
        -7.79,
        -20.41,
      );
      prop('pillar', -3.26, 17.58, 1.15, high, 1.15);
      mark('Hecht', hurdle.x, hurdle.z, hurdle);
      mark('Rampe', 6, -32.5);
    }
    if (theme === 'diner') {
      mark('Glas', flankPane.x, flankPane.z, flankPane);
      mark('4', tableFour.x, tableFour.z, tableFour);
    }
    if (theme === 'metro') {
      // Retain the old right wall ID and split its front bay between the seats.
      const side = carriage.parts[1];
      side.d = 10.2;
      side.trainZ = side.z = -21.9;
      const front = add('wall', 2.65, -13.1, [0.17, 3.15, 4.2]);
      const early = (carriage.early = add('gate', 2.65, -16, [0.17, 3.1, 1.6]));
      for (const part of [front, early]) {
        part.trainZ = part.z;
        part.gone = true;
        carriage.parts.push(part);
      }
      for (const s of [-1, 1]) along(2.65 * s, s < 0 ? 8.85 : 9.98, 11, 3.15, 0.17);
      zone('Perron', 3.4, 10.74, 11.1, 30.5, 'runner');
      mark('Express', 3.92, -16, early);
      mark('Abfahrtsperre', 5.6, -29);
    }
    if (theme === 'hotel') {
      prop('desk', 0.32, 38.97, 3.63, 1.31, 1.02);
      place(enemies[4], 0.2, -40.65);
      mark('West', -7.55, -32.8, balcony);
      mark('Barlift', 6.7, -26.7);
    }
    if (theme === 'club') {
      prop('bar', -4.87, 17.38, 1.08, 1.43, 3.36);
      mark('Bar', -6.7, -18.15);
    }
    if (theme === 'park') {
      place(
        blocks.find((o) => o.kind === 'box' && o.x === -4),
        -6.4,
        -53.8,
      );
      mark('Flucht', -11.3, -49);
    }
    if (theme === 'dream') {
      place(
        blocks.find((o) => o.kind === 'burger' && o.z === -24),
        -7.76,
        -24,
      );
      zone('Bruch', -5.65, 5.65, 21, 26, 'frost');
    }
    if (theme === 'depot') {
      // Split both conveyor runs at the same cross aisle; the red crate
      // occupies the unbroken middle stretch, visible from either side.
      for (const belt of blocks.filter((o) => o.kind === 'belt')) {
        resize(belt, belt.x, -47.33, 2.4, 1, 12.34);
        prop('belt', belt.x, 38.4, 2.4, 1, 1.33);
      }
      place(
        blocks.find((o) => o.kind === 'tyre'),
        11.43,
        -43.17,
      );
      zone('Querweg', -11, 11, 39.16, 41.03, 'runner');
    }
    if (theme === 'office') {
      flankPane = blocks.find((o) => o.kind === 'glass' && o.x === -6);
      resize(flankPane, -6.28, -22, 2.64, 2.91, 0.095);
      mark('Glas', -6.28, -22, flankPane);
    }
    if (theme === 'roof') {
      // Maintenance lane runs behind the western bank of fan housings.
      const rail = blocks.find((o) => o.kind === 'barrier');
      resize(rail, -4.65, -39.2, 2.83, 1.27, 0.29);
      const vents = blocks.filter((o) => o.kind === 'vent');
      place(vents[1], -4.77, -47.65);
      prop('vent', -4.78, 42.43, 3, 2.23, 4.42);
      prop('vent', -4.78, 51.23, 3, 2.15, 2.95);
      place(
        blocks.find((o) => o.kind === 'ext'),
        -9.56,
        -39.4,
      );
      place(enemies[5], -3.24, -38.1);
      place(enemies[7], -5, -54.1);
      zone('Wartung', -9.43, -6.35, 37.5, 53.4, 'runner');
      mark('Antenne', -1.7, -54);
    }
    if (theme === 'hq') {
      tableFour = add('table', 4.53, -37.24);
      tableFour.number = 4;
      const bottle = add('bottle', 4.83, tableFour.z, [0.18, 0.46, 0.18, 1], tableFour.h);
      bottle.parent = tableFour.id;
      mark('4', tableFour.x, tableFour.z, tableFour);
    }
    // MP_DELIVERY. Append new solids after all legacy objects. A secured
    // load can be cleared by diving, but is not a platform or a shortcut.
    if (theme === 'diner' || theme === 'depot') {
      const pallet =
        theme === 'diner'
          ? prop('pallet', -1.15, 34.6, 2.12, 0.4, 0.78)
          : prop('pallet', -7.25, 46.9, 2.28, 0.43, 0.81);
      pallet.vault = true;
      mark('Palette', pallet.x, pallet.z, pallet);
    }
    if (theme === 'home') {
      for (const o of blocks)
        if (o.z < -24 && ['table', 'tv', 'sofa', 'bottle'].includes(o.kind)) o.landingProp = true;
      mark('Keller', -2, -33.55);
    }
    if (theme === 'diner') {
      mark('Annahme', 7.1, -34.24);
      mark('Personal', 0, 0);
    }
    if (theme === 'garage') {
      items[1].plate = 'ZH 70441';
      cars[0].plate = items[1].plate;
    }
    if (theme === 'office') mark('Treppe', doors[1].x, doors[1].z + 2.2);
    // MP_APPROACH. B1 needs a longer run-up to clear the higher rail.
    for (const b of blocks) if (b.vault) b.takeoff = b.h > 0.5 ? 3 : 2.3;
    // MP_SURFACES. The platform bench, room 307 cabinet and club booth
    // moved after their loose contents were created. Resolve their final pose.
    for (const b of blocks) if (b.kind === 'table') b.restZ = b.z;
    for (const b of loose) {
      const host = blocks[b.parent];
      if (b.x === host.x + 0.32 && b.z === host.z && b.y === host.y + host.h) continue;
      Object.assign(b, { x: host.x + 0.32, y: host.y + host.h, z: host.z, reattached: true });
    }
    // Select where a facade can actually face the street. Service buildings
    // have concrete, porcelain tile or ventilation panels in these bays.
    const apertures = [
      [2, 7, 17.9, 29],
      [6.8, 18.6, 26, 42],
      [3.6, 8.02, 17],
      [5.03, 17.2, 26, 42.2],
      [4.7, 8.98, 16.52, 24],
      [4.55, 16, 24.6],
      [6.4, 19, 29],
      [7, 22, 46],
      [7, 18, 26.63, 51],
      [6.88, 18, 26, 45, 52],
      [6.5, 18.62, 25],
      [6, 16.85, 28.51, 46],
    ][index];
    for (const pane of blocks.filter((o) => o.kind === 'window')) {
      pane.z = -(theme === 'home' && pane.x < 0 ? 2 : apertures[0]);
    }
    return {
      wings,
      tableFour,
      flankPane,
      decoy,
      routes,
      zones,
      passages,
      lanes,
      apertures,
      cars,
      getaway,
      balcony,
      elevator,
      traffic,
      carriage,
      roomDoor,
      shutter,
      index,
      theme,
      w,
      a,
      b,
      l,
      g,
      h,
      high,
      outside,
      event,
      rise,
      height,
      blocks,
      doors,
      items,
      enemies,
    };
  }
  Object.assign(Pain, { build, sizes });
})();
