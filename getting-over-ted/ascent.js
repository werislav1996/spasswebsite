/* Course 2. World coordinates are in metres. The course shares the original
   props and landmarks, but its routes need not follow array or height order. */
(() => {
  'use strict';
  function layout(map, add) {
    const { at, rooms, paths } = map;
    function place(key, x, y, width) {
      const l = at(key);
      l.x = l.ox = x;
      if (y !== undefined) l.y = l.oy = y;
      if (width) l.w = l.width = width;
      return l;
    }
    function span(zone, left, right, positions) {
      Object.assign(rooms[zone], { left, right });
      for (const [key, x] of Object.entries(positions)) place(key, x);
    }
    function extra(key, zone, x, y, w, kind, mat, motion = '') {
      return add(key, x, y, w, kind, mat, motion, zone);
    }
    function branch(zone, keys) {
      const names = keys.split(' ');
      if (!rooms[zone].alternatives) rooms[zone].alternatives = [];
      rooms[zone].alternatives.push(names);
      paths.push(names);
    }
    // The shaft opens up at the hatch. A pile on the other wall is a
    // second way past the collapsing cartons.
    span(0, -4, 4, {
      parcel: 1.62,
      manuals: 0.72,
      cartons: -0.34,
      tyre: -1.28,
      trunk: -0.13,
      hatch: 1.09,
      atlas: 2.41,
      rack: 0.92,
      carpet: -0.15,
    });
    extra('crate', 0, 1.66, 3.86, 1.37, 'boxes', 'card');
    branch(0, 'manuals crate trunk');
    at('manuals').motion = 'tip';
    // Low left sofa, high shelves and a trolley across the middle.
    span(1, -8, 8, {
      sofa: -1.6,
      novels: -2.6,
      lamp: -3.77,
      tv: -1.55,
      shelf: 0.32,
      recliner: 2.04,
      chair: 3.67,
      tree: 5.14,
      landing: 3.09,
    });
    place('sofa-hook', -1.01, 13.19);
    at('sofa-hook').to = 'stereo';
    extra('ottoman', 1, 0.23, 12.63, 1.54, 'pillow', 'bounce');
    extra('bookcase', 1, 1.67, 13.87, 1.72, 'books', 'paper');
    extra('stereo', 1, 0.48, 15.69, 1.8, 'shelf', 'wood');
    branch(1, 'sofa ottoman bookcase stereo shelf');
    // The narrow route along the counter and a bypass above the butter.
    span(2, -7, 7, {
      skillet: 4.92,
      toaster: 3.36,
      butter: 1.96,
      burger: 0.35,
      fridge: -1.35,
      drawer: -3.15,
      pan: -4.9,
      sink: -3.25,
      counter: -5.11,
    });
    place('butter', 1.96, 27.09, 2.25);
    extra('spoon', 2, 4.97, 26.75, 1.65, 'pan', 'metal', 'pan');
    extra('lid', 2, 3.64, 28.22, 1.55, 'pan', 'metal', 'tip');
    extra('board', 2, 2.03, 29.38, 1.38, 'shelf', 'wood');
    branch(2, 'toaster spoon lid board burger');
    // Lines and rails carry the box under load. Coordinates describe the
    // parked location, travel describes the displacement to the other bank.
    span(3, -10.5, 10.5, {
      pot: -6.85,
      laundry: -5.2,
      hammock: 0.62,
      basil: 2.15,
      bench: 3.82,
      parasol: 5.47,
      hoist: 7.16,
      awning: 5.43,
      roof: 4.08,
    });
    Object.assign(at('laundry'), { motion: 'line', travel: 4.34, journey: 2.9 });
    place('pot-hook', -5.92, 37.58);
    at('pot-hook').to = 'awning-west';
    extra('balustrade', 3, -7.96, 36.99, 1.7, 'railing', 'metal', 'hoist');
    extra('awning-west', 3, -6.59, 38.45, 1.92, 'awning', 'cloth');
    extra('linen', 3, -4.92, 39.58, 1.47, 'washing', 'cloth', 'wind');
    extra('sling', 3, -3.15, 40.42, 1.77, 'hammock', 'cloth', 'swing');
    extra('awning-east', 3, -1.29, 40.12, 1.53, 'awning', 'cloth');
    extra('trough', 3, 0.23, 39.45, 1.5, 'herbs', 'soil');
    branch(3, 'pot balustrade awning-west linen sling awning-east trough basil bench');
    // Across the rails or along the power wires. The tram stops by the dish.
    span(4, -12, 12, {
      flue: 6.4,
      gutter: 7.86,
      neon: 8.85,
      antenna: 7.24,
      dish: -5.73,
      eaves: -7.25,
      tiles: -9.28,
      mast: -7.48,
      stack: -9.73,
    });
    Object.assign(extra('tram', 4, 5.46, 53.35, 2.52, 'tram', 'metal', 'line'), {
      travel: -9.5,
      journey: 4.15,
    });
    paths[4].splice(paths[4].indexOf('dish'), 0, 'tram');
    const wires = ['antenna'];
    for (let i = 0; i < 7; i++) {
      const key = 'pylon-' + i;
      extra(
        key,
        4,
        5.55 - i * 1.62,
        54.17 + 1.98 * Math.sin((i * Math.PI) / 6),
        1.15,
        i % 2 ? 'gutter' : 'aerial',
        'metal',
        i % 2 ? '' : 'wind',
      );
      wires.push(key);
    }
    branch(4, [...wires, 'dish'].join(' '));
    for (const [i, key] of wires.entries()) at(key).wireTo = wires[i + 1] || 'dish';
    // The crane returns west over a scaffold. Both paths meet on the plank.
    span(5, -10.5, 7.5, {
      girder: -8.02,
      pipe: -6.32,
      ladder: -5.04,
      loo: -3.29,
      lever: -1.3,
      cargo: 0.33,
      beam: -5.47,
      steel: -4.12,
      plank: -5.83,
    });
    at('ladder').solid = 0; // Open rungs can be reached through from below.
    Object.assign(at('cargo'), { motion: 'ferry', travel: -4.35, journey: 3.35, boost: false });
    place('beam', -5.47, 69.2, 1.68);
    place('steel', -3.51, 70.71, 1.54);
    place('plank', -5.53, 72.77, 2.72);
    extra('joist', 5, -2.88, 67.95, 1.7, 'plank', 'wood');
    extra('brace', 5, -4.51, 68.47, 1.4, 'steel', 'metal');
    extra('rungs', 5, -6.73, 70.85, 1.68, 'ladder', 'wood', 'tip');
    branch(5, 'lever joist brace beam rungs plank');
    // Ice chute: one continuous height function with a level valley and
    // a tangent launch. The high ridge and the rescue route are independent.
    span(6, -11, 11, {
      ice: -7.45,
      sign: -8.89,
      pine: -7.23,
      bell: -8.84,
      snow: 5.65,
      gondola: 7.13,
      chalet: 8.52,
      chocolate: 6.91,
      pass: 8.53,
    });
    Object.assign(at('ice'), { kind: 'notch', mat: 'stone', motion: '', fixed: true, flush: true });
    // A short reverse slope into soft snow, before the long jump.
    Object.assign(extra('first-frost', 6, -8.75, 74.21, 1.15, 'chute', 'ice'), {
      fixed: true,
      smooth: true,
      depth: 0.41,
      recordY: 73.8,
      contour: [
        [-9.325, 73.8, 0.08],
        [-8.175, 74.21, 0.17],
      ],
    });
    extra('soft-bank', 6, -9.83, 73.71, 1.15, 'powder', 'snow', 'powder').fixed = true;
    branch(6, 'ice first-frost soft-bank sign');
    Object.assign(at('snow'), { motion: '', fragile: 0, kind: 'notch', mat: 'stone' });
    place('bell', -8.82, 78.34, 1.48);
    place('snow', 5.65, 80.5, 1.8);
    place('gondola', 7.1, 81.85, 1.85);
    place('ice-hook', -6.36, 75.86);
    at('ice-hook').to = 'pine';
    // The east wall starts above the entrance, leaving room to climb
    // into the shaft from the final plank. Its crown forms a second grip.
    for (const [key, x, top, base] of [
      ['west-wall', -10.44, 79.2, 72.77],
      ['east-wall', -5.64, 77.05, 74.96],
    ]) {
      const wall = extra(key, 6, x, top, 0.78, 'rockface', 'stone');
      wall.solid = top - base;
      wall.fixed = true;
    }
    branch(6, 'pine east-wall bell');
    branch(6, 'bell west-wall saddle');
    Object.assign(extra('saddle', 6, -8.68, 79.4, 1.36, 'notch', 'stone'), { rest: true, fixed: true });
    const chute = extra('chute', 6, -4, 79.4, 8, 'chute', 'ice');
    chute.fixed = true;
    chute.smooth = true;
    chute.recordY = 76.8;
    chute.contour = [
      [-8, 79.4, -0.19],
      [-5.35, 77.76, -0.68],
      [-2.2, 76.8, 0],
      [0, 77.5, 0.745],
    ];
    chute.depth = 2.6;
    extra('lip', 6, 3.86, 77.2, 1.65, 'notch', 'stone').fixed = true;
    extra('spur', 6, 5.27, 78.43, 1.56, 'notch', 'stone');
    extra('ledge', 6, 3.93, 79.51, 1.43, 'snow', 'snow');
    const drift = extra('powder', 6, 2.48, 74.6, 5.75, 'powder', 'snow', 'powder');
    drift.fixed = true;
    extra('rescue-low', 6, 2.85, 75.56, 1.25, 'notch', 'stone');
    extra('rescue-high', 6, 4.39, 76.36, 1.44, 'notch', 'stone');
    const ridge = ['saddle'];
    for (const [i, [x, y]] of [
      [-7, 80.77],
      [-5.28, 81.95],
      [-3.54, 82.84],
      [-1.83, 83.39],
      [-0.06, 83.02],
      [1.62, 82.05],
      [3.41, 81.13],
    ].entries()) {
      const name = 'ridge-' + i;
      const l = extra(
        name,
        6,
        x,
        y,
        1.49,
        i === 2 ? 'floe' : i === 4 ? 'bell' : 'notch',
        i === 2 ? 'stone' : i === 4 ? 'metal' : 'stone',
        i === 2 ? 'fracture' : i === 4 ? 'swing' : '',
      );
      if (i === 2) l.fragile = 2.6;
      ridge.push(name);
    }
    branch(6, [...ridge, 'snow'].join(' '));
    rooms[6].bone = 'ridge-3';
    paths[6].splice(paths[6].indexOf('snow'), 0, 'saddle', 'chute', 'lip', 'spur', 'ledge');
    // Reachable even after coming to a complete stop on the ice.
    extra('ice-step', 6, -3.1, 78.23, 1.61, 'notch', 'stone');
    extra('ice-step-east', 6, -1.13, 78.34, 1.56, 'notch', 'stone');
    extra('crossing', 6, 0.45, 79.45, 1.54, 'notch', 'stone');
    extra('arete', 6, 2.02, 80.22, 1.52, 'notch', 'stone');
    branch(6, 'chute ice-step ice-step-east crossing arete ridge-6 snow');
    branch(6, 'chute powder rescue-low rescue-high lip');
    // Connected cliff faces. The rock bridge has a real underside and
    // a clear passage below it. Its top can be approached from either side.
    const arch = extra('bridge', 6, -4.44, 81.1, 2.24, 'arch', 'stone');
    arch.solid = 0.31;
    arch.fixed = true;
    arch.contour = [
      [-5.56, 81.1, 0.12],
      [-4.44, 81.26, 0],
      [-3.32, 81.1, -0.12],
    ];
    branch(6, 'ridge-0 bridge ridge-2');
    // A wide arc of islands and one last upward push.
    span(7, -9.5, 8.5, {
      pillow: 6.9,
      mist: 5.37,
      fish: 3.72,
      moon: 2.03,
      scratch: 0.4,
      star: -1.36,
      cloud: -2.94,
      crown: -4.32,
      bed: -6.62,
    });
    extra('wool', 7, 6.87, 90.45, 1.55, 'yarn', 'cloth', 'float');
    extra('comet', 7, 5.27, 91.97, 1.5, 'cloud', 'cloth', 'float');
    extra('orbit', 7, 3.45, 93.19, 1.45, 'star', 'bounce', 'orbit');
    extra('silk', 7, 1.86, 93.48, 1.46, 'yarn', 'cloth', 'float');
    branch(7, 'mist wool comet orbit silk scratch');

    // Append the fallbacks after the old course. Motion phases and saved ledge IDs
    // depend on insertion order. The original ascent always remains the first exit.
    for (const [zone, from, key, x, y, width, kind, material] of [
      [0, 'cartons', 'packing-box', -2.12, 1.57, 1.4, 'boxes', 'card'],
      [1, 'novels', 'floor-cushion', -4.4, 12.33, 1.48, 'pillow', 'cloth'],
      [2, 'drawer', 'cutting-board', -4.85, 28.76, 1.42, 'shelf', 'wood'],
      [3, 'bench', 'sunshade', 5.55, 38.74, 1.55, 'awning', 'cloth'],
      [4, 'eaves', 'rain-gutter', -9.10, 53.72, 1.55, 'gutter', 'metal'],
      [5, 'steel', 'safety-plank', -1.72, 69.1, 1.54, 'plank', 'wood'],
    ]) {
      extra(key, zone, x, y, width, kind, material).rescueFrom = from;
      branch(zone, [from, key, from].join(' '));
    }
    // A paw can catch the loose loop on the way down. The box swings freely
    // towards the star without opening a gate or changing the summit route.
    extra('wool-loop', 7, -3.42, 95.63, 0.68, 'wool-loop', 'cloth', 'swing');
    branch(7, 'cloud wool-loop star');
    for (const room of rooms) {
      const start = at(room.entry);
      room.left = Math.min(room.left, start.ox - 0.51);
      room.right = Math.max(room.right, start.ox + 0.51);
    }
  }
  // Cubic Hermite interpolation. The same samples drive rendering,
  // contact normals, braking and the exit tangent.
  function sample(l, x, slope = false) {
    const pts = l.contour;
    let i = 1;
    while (i < pts.length - 1 && x > pts[i][0]) i++;
    const [a, y, p] = pts[i - 1],
      [b, z, q] = pts[i],
      d = b - a;
    const f = Math.max(0, Math.min(1, (x - a) / d));
    const u = 3 * (z - y) - d * (2 * p + q),
      v = 2 * (y - z) + d * (p + q);
    return slope ? p + (f * (2 * u + 3 * f * v)) / d : y + f * (d * p + f * (u + f * v));
  }
  const api = { layout, sample };
  if (typeof module !== 'undefined') module.exports = api;
  else window.TedAscent = api;
})();
