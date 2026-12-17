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
      'sofa -4 4;table 4 5;shelf -6 8;counter -4 6;bed -5 18;chair 3 17;lamp 6 22;glass -2 15;table -4 29;tv 4 31;sofa 5 27;cabinet -6 32',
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
      'track 2 6;van -4 26;exit 7 50;paper 10 14',
      'car -6 5;pillar 6 6;car 6 17;pillar -1 16;box -8 21;car 2 24;pillar 9 24;ext -10 27;car -5 37;pillar 2 40;van 8 42;box -8 46;tyre 4 36;barrier -4 49',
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
      'counter -3 7;table 5 5;lamp -6 3;booth -7 16;booth -7 21;table 2 19;glass 5 23;vending 7 15;chair -1 23;box -5 33;car 3 38;ext -7 40',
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
      'vending 5 6;bench -6 5;pillar -4 16;bench 4 18;pillar 4 24;box -7 27;bin 8 15;glass -4 30;bench -6 41;vending 8 48;pillar 2 46;pillar -2 40;bin -9 50',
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
      'counter -2 7;sofa 6 5;lamp -6 8;bed -6 17;lamp -7 20;sofa 6 17;cabinet 7 23;chair 4 25;table -4 27;glass 4 37;table -5 44;lamp 7 46;box 2 45',
      'W 0 19;R 4 21;W -4 25',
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
      'H -3 38;W 7 38;M 0 44',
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
      'car -3 6;barrier 7 9;car 7 18;pillar -5 20;pillar 4 23;van -9 26;box 9 28;car -6 40;car 6 46;pillar 1 43;tyre 10 39;box -4 50',
      'S 7 26;R -1 18;W -8 20',
      'R 5 40;R -1 48;H -8 49',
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
      'table -5 6;chair -5 4;glass 5 8;tv 7 11;table 5 20;chair 7 22;glass 1 25;glass -6 21;desk -5 26;desk 7 29;vending -9 30;desk -6 43;chair 2 41;conference 4 46;glass -2 49;cabinet -9 52',
      'E 4 17;W -3 19;M 5 26',
      'S 6 50;R -2 40;W -6 47;B -2 44',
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
      'E 0 16;H -4 22;M -4 28;R 4 20',
      'B 0 40;E -7 42;E 7 43;M 0 48;H 3 49',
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
    const rise = event === 'stairs' ? 2.4 : event === 'van' ? 2 : event === 'lift' ? 3 : 0;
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
      high = theme === 'dream' ? 10 : 5;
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
        [-2, 19, 0.25, 6],
        [2, 13, 0.3, 4],
        [1, 30, 0.25, 5],
      ],
      [],
      [
        [-3, 15, 0.25, 5],
        [3, 32, 0.3, 5],
      ],
      [
        [0, 16, 0.6, 7],
        [0, 29, 0.6, 6],
      ],
      [
        [-2.5, 17, 0.3, 9],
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
      }
    }
    const enemies = [first, last].flatMap((group, zone) => parse(group).map((o) => ({ ...o, zone })));
    return {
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
  Object.assign(Pain, { build });
})();
