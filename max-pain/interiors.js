'use strict';
(() => {
  // MP_INTERIORS. Fit furniture to the existing walls and moving props. The
  // wall pieces are shallow, leaving the routes and the camera boom clear.
  window.Pain.interiors = function (k, m, animated, canvasMap, props) {
    const { box, bar, oval, root, group, plane } = k;
    const ink = 0x141c28,
      wood = 0x61352b,
      honey = 0xb67441,
      brass = 0xd6a455,
      porcelain = 0xebdfc8,
      wine = 0x9e3632,
      teal = 0x226363,
      steel = 0x778c9d;
    const find = (kind, x) => m.blocks.find((b) => b.kind === kind && (x === undefined || b.x === x));
    const at = (parent, x, y, z, angle = 0) => {
      const p = group(parent);
      p.position.set(x, y, z);
      p.rotation.y = angle;
      return p;
    };
    function print(p, x, y, z, width, height, draw) {
      const map = canvasMap(640, Math.round((640 * height) / width), draw);
      const art = plane(p, map, x, y, z, width, height);
      art.material.transparent = false;
      art.material.depthWrite = true;
      return art;
    }
    function disk(p, x, y, z, size, colour) {
      bar(p, x, y, z, size, 0.025, size, colour).rotation.x = Math.PI / 2;
    }
    // The chapter's printed time is the reading on both mechanical clocks.
    function clockFace(p, face, hands) {
      disk(p, 0, 0, 0.01, 2.08, brass);
      disk(p, 0, 0, 0.031, 1.956, face);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        box(p, Math.sin(a) * 0.836, Math.cos(a) * 0.836, 0.05, 0.047, 0.131, 0.017, hands).rotation.z = -a;
      }
      const [hour, minute] = Pain.chapters[m.index].time.split(':').map(Number);
      for (const [a, length, width] of [
        [((hour + minute / 60) * Math.PI) / 6, 0.534, 0.067],
        [(minute * Math.PI) / 30, 0.742, 0.038],
      ])
        box(
          p,
          (Math.sin(a) * length) / 2,
          (Math.cos(a) * length) / 2,
          0.079,
          width,
          length,
          0.023,
          hands,
        ).rotation.z = -a;
      disk(p, 0, 0, 0.105, 0.137, wine);
    }
    // A long folded runner, hem over the end, on top of the existing mattress.
    function dressBed(b, fabric, accent) {
      const p = props[b.id],
        w = b.w - 0.035,
        top = b.h * 0.655;
      box(p, 0, top + 0.062, 0.45, w, 0.13, b.d - 0.97, 0xd2c6b0);
      oval(p, 0, top + 0.131, -0.385, w, 0.155, 0.35, porcelain);
      box(p, 0, top + 0.155, 1, w + 0.04, 0.065, 0.89, fabric);
      for (const s of [-1, 1]) {
        box(p, s * 0.5 * w, top - 0.018, 1, 0.057, 0.36, 0.89, fabric);
        for (const stripe of [0.28, 0.36]) {
          box(p, 0, top + 0.19, 1 + s * stripe, w, 0.009, 0.029, accent);
          box(p, s * (w * 0.5 + 0.03), top - 0.018, 1 - stripe, 0.01, 0.36, 0.029, accent);
        }
      }
    }
    function towel(p, x, y, z, tint, width) {
      box(p, x, y, z, width, 0.77, 0.045, tint).finish = 'cloth';
      for (const off of [-0.29, -0.22]) box(p, x, y + off, z + 0.025, width, 0.036, 0.009, porcelain);
      box(p, x - width * 0.31, y + 0.012, z + 0.021, 0.057, 0.762, 0.041, tint).finish = 'cloth';
    }
    if (m.theme === 'home') {
      // A record corner in the opening sightline, above the playable radio.
      const radio = find('radio'),
        stereo = props[radio.id];
      const shelf = at(root, 0.95, Math.min(1.61, m.high - 1.693), -9.71);
      box(shelf, 0, 0, 0, 2.02, 0.089, 0.26, honey);
      for (const x of [-0.79, 0.78]) box(shelf, x, -0.099, -0.039, 0.059, 0.19, 0.15, brass);
      box(shelf, -0.26, 0.779, -0.031, 1.41, 1.46, 0.079, ink);
      print(shelf, -0.26, 0.777, 0.016, 1.32, 1.36, (c, w, h) => {
        c.fillStyle = '#edd19d';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#bb432e';
        c.beginPath();
        c.arc(328, 280, 238, 0, Math.PI * 2);
        c.fill();
        // Two sharp slivers of yellow in Ted's silhouette.
        c.fillStyle = '#152733';
        c.fill(
          new Path2D(
            'M103 433 Q211 368 257 294 L264 120 L333 190 L408 174 L474 87 L486 238 Q477 339 385 396 L594 430 L594 508 L52 508 Z',
          ),
        );
        c.fillStyle = '#f5d98a';
        for (const x of [305, 410]) {
          c.beginPath();
          c.ellipse(x, 249, 29, 10, x === 305 ? 0.3 : -0.3, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#152733';
        c.font = '900 91px Arial';
        c.fillText('NACHTJAZZ', 42, 608, 560);
      });
      const vinyl = at(shelf, 0.707, 0.355, 0.025);
      disk(vinyl, 0, 0, 0, 0.613, ink);
      disk(vinyl, 0, 0, 0.021, 0.218, wine);
      disk(vinyl, 0, 0, 0.039, 0.048, porcelain);
      box(shelf, 0.61, 0.115, 0.07, 0.68, 0.14, 0.064, teal);
      box(shelf, -0.26, 1.566, 0.043, 1.09, 0.069, 0.19, brass);
      box(shelf, -0.26, 1.522, 0.071, 0.95, 0.02, 0.119, 0xffc76f, true);
      for (let i = 0; i < 10; i++) box(stereo, -0.4 + i * 0.089, 0.42, 0.32, 0.041, 0.62, 0.028, honey);
      const needle = box(stereo, 0, 1.07, 0.397, 0.022, 0.103, 0.015, porcelain, true);
      animated.push((s, g) => {
        needle.position.x = radio.on ? 0.184 + (g.reduce ? 0 : 0.019 * Math.sin(s * 2)) : -0.19;
      });
      // Copper pans hang clear of the tin shelf and the working fridge door.
      box(root, -3.29, 1.926, -6.48, 4.83, 0.036, 0.066, 0xffbc73, true);
      for (let i = 0; i < 3; i++) {
        const x = -3.39 + i * 0.51;
        box(root, x, 1.802, -6.435, 0.052, 0.25, 0.056, ink);
        disk(root, x, 1.604, -6.41, 0.42 - i * 0.032, honey);
        disk(root, x, 1.604, -6.39, 0.345 - i * 0.032, 0x86402e);
      }
      const counter = props[find('counter').id];
      box(counter, 0, 1.01, 0.465, 3.48, 0.041, 0.047, brass);
      towel(counter, 1.17, 0.637, 0.484, 0x427b7a, 0.52);
      for (const x of [-1.42, -0.61]) {
        box(counter, x, 0.6, 0.416, 0.739, 0.664, 0.037, 0x975833);
        box(counter, x, 0.828, 0.45, 0.351, 0.033, 0.051, brass);
      }
      const sink = props[find('basin').id];
      box(root, 5.535, 1.87, -15.95, 1.05, 0.051, 0.078, steel);
      towel(root, 5.39, 1.505, -15.91, 0x287372, 0.56);
      towel(root, 5.863, 1.505, -15.91, 0xb35243, 0.31);
      bar(sink, 0.515, 1.253, -0.113, 0.173, 0.254, 0.173, teal);
      box(sink, 0.475, 1.413, -0.113, 0.143, 0.062, 0.063, porcelain);
      // In the hall, a shallow coat rail and telephone directories frame
      // the answering machine without adding furniture to the floor.
      const rack = at(root, 4.22, 1.898, -23.73);
      box(rack, 0, 0.023, 0, 4.555, 0.115, 0.284, honey);
      for (const side of [-1, 1]) box(rack, side * 2.083, -0.163, -0.012, 0.081, 0.333, 0.12, brass);
      const clock = at(rack, -0.153, 0.68, -0.029);
      clock.scale.setScalar(0.509);
      clockFace(clock, porcelain, ink);
      for (let i = 0; i < 6; i++) {
        const h = 0.477 + (i % 3) * 0.068,
          x = 0.729 + i * 0.198;
        box(rack, x, 0.086 + h / 2, 0.03, 0.181, h, 0.216, [teal, wine, honey][i % 3]);
        box(rack, x, 0.038 + h, 0.142, 0.143, 0.056, 0.018, porcelain);
      }
      bar(rack, -1.38, 0.247, 0.046, 0.325, 0.328, 0.281, 0xb45538);
      for (let i = -2; i <= 2; i++)
        oval(
          rack,
          -1.382 + i * 0.136,
          0.593,
          0.041,
          0.169,
          0.625 - Math.abs(i) * 0.056,
          0.103,
          i % 2 ? 0x5b925e : 0x2c6559,
        ).rotation.z = -0.443 * i;
      const phone = props[find('phone').id];
      for (const y of [0.203, 0.438]) {
        box(phone, 0, y, 0.372, 0.948, 0.198, 0.032, 0x955135);
        box(phone, 0, y, 0.401, 0.311, 0.032, 0.047, brass);
      }
      // MP_FLAT. The shopping list is pinned to the freezer, above the
      // hinged compartment. The blue crosses echo the wax on the sill.
      const note = at(props[find('fridge').id], 0.227, 1.754, 0.547);
      note.rotation.z = 0.14;
      print(note, 0, 0, 0, 0.397, 0.332, (c, w, h) => {
        c.fillStyle = '#ffedbc';
        c.fillRect(0, 0, w, h);
        for (const [i, item] of ['Brot', 'Milch', 'Gurken'].entries()) {
          const y = 175 + 147 * i;
          c.strokeStyle = '#a58d70';
          c.lineWidth = 7;
          c.strokeRect(35, y - 73, 63, 63);
          c.fillStyle = '#35292c';
          c.font = 'italic bold 114px Georgia';
          c.fillText(item, 147, y);
          if (i === 2) continue;
          c.beginPath();
          c.moveTo(38, y - 47);
          c.lineTo(63, y - 14);
          c.lineTo(127, y - 104);
          c.strokeStyle = '#275577';
          c.lineWidth = 16;
          c.stroke();
        }
      });
      // A drying pair of gloves and loose keys beneath the coat hooks.
      const hall = at(root, 2.164, 1.49, -12.89, Math.PI / 2);
      box(hall, 0, 0, 0, 1.81, 0.196, 0.046, wood);
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.372;
        disk(hall, x, 0, 0.062, 0.069, brass);
        if (i < 0) {
          const glove = at(hall, x, 0, 0.068);
          glove.rotation.z = i === -2 ? 0.22 : -0.15;
          glove.finish = 'cloth';
          box(glove, 0, -0.117, 0, 0.155, 0.304, 0.056, wine);
          box(glove, 0, -0.046, 0, 0.172, 0.063, 0.069, honey);
          oval(glove, 0.079, -0.159, 0, 0.09, 0.12, 0.06, wine).rotation.z = 0.44;
        } else if (i !== 1) {
          for (const side of [-1, 1]) {
            const key = at(hall, x, -0.025, 0.067 + side * 0.011);
            key.rotation.z = side * 0.32;
            box(key, 0, -0.071, 0, 0.024, 0.159, 0.014, brass);
            box(key, 0.021, -0.138, 0, 0.047, 0.036, 0.014, brass);
          }
        }
      }
      // Light from the answering machine is visible from the end of
      // the private corridor and extinguishes after Diana's message.
      const answer = box(phone, 0.167, 1.009, 0.311, 0.364, 0.06, 0.018, 0xff6739, true);
      animated.push((s, g) => {
        answer.visible = !g.has(1);
        answer.scale.x = g.reduce ? 0.364 : 0.297 + 0.066 * Math.sin(4 * s);
      });

      // MP_LANDING. The letter boxes are recessed into the west face of
      // the central return. The open flap is always inside the wall margin.
      const mail = at(root, 0.867, 1.701, -30.11, -Math.PI / 2);
      mail.finish = 'enamel';
      box(mail, 0, 0, 0, 3.89, 1.694, 0.102, ink);
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 5; col++) {
          const x = (col - 2) * 0.758,
            y = (1 - row) * 0.54;
          box(mail, x, y, 0.069, 0.73, 0.511, 0.083, row === 1 && col === 2 ? wine : teal);
          box(mail, x, y + 0.112, 0.114, 0.579, 0.062, 0.018, ink);
          box(mail, x, y + 0.149, 0.137, 0.613, 0.069, 0.056, brass).rotation.x = -0.44;
          box(mail, x - 0.092, y - 0.103, 0.12, 0.352, 0.085, 0.021, porcelain);
          disk(mail, x + 0.23, y - 0.104, 0.13, 0.079, steel);
        }
      const post = at(mail, 0, 0.088, 0.127);
      post.rotation.x = -0.67;
      post.rotation.z = 0.086;
      box(post, 0, -0.071, 0, 0.426, 0.153, 0.012, porcelain).finish = 'carton';
      box(post, 0.138, -0.047, 0.011, 0.062, 0.065, 0.013, wine);
      for (const y of [-0.083, -0.108]) box(post, -0.058, y, 0.008, 0.193, 0.009, 0.005, teal);
      box(mail, 0, 0.915, 0.074, 3.89, 0.098, 0.233, steel);
      box(mail, 0, 0.851, 0.128, 3.64, 0.037, 0.044, 0xffce88, true);
      // Thin spokes on a common print, handlebar, frame, chain and
      // pedal crank in the existing 3D kit. No invisible floor obstacle.
      const bikes = at(root, 3.39, 0, -32.791);
      const wheels = canvasMap(768, 320, (c) => {
        for (const x of [165, 603]) {
          for (const [radius, width, colour] of [
            [139, 25, '#111824'],
            [124, 6, '#bbbfab'],
          ]) {
            c.beginPath();
            c.arc(x, 160, radius, 0, Math.PI * 2);
            c.strokeStyle = colour;
            c.lineWidth = width;
            c.stroke();
          }
          c.beginPath();
          for (let k = 0; k < 18; k++) {
            const a = (k * Math.PI) / 9;
            c.moveTo(x, 160);
            c.lineTo(x + 125 * Math.cos(a), 160 + 125 * Math.sin(a));
          }
          c.lineWidth = 2.8;
          c.strokeStyle = '#8a98a6';
          c.stroke();
        }
      });
      box(bikes, 0, 1.032, 0.039, 4.27, 0.093, 0.079, steel);
      for (const side of [-1, 1]) {
        const bike = at(bikes, side * 1.022, 0.4, 0.161);
        const frame = side === 1 ? 0xcb4a32 : 0x60a89b;
        const wheelset = plane(bike, wheels, 0, 0, -0.013, 1.824, 0.76);
        wheelset.material.side = THREE.FrontSide;
        wheelset.material.alphaTest = 0.35;
        wheelset.material.depthWrite = true;
        wheelset.material.transparent = false;
        function tube(ax, ay, bx, by, diameter, colour) {
          const dx = bx - ax,
            dy = by - ay;
          box(
            bike,
            (ax + bx) / 2,
            (ay + by) / 2,
            0,
            Math.hypot(dx, dy) + 0.019,
            diameter,
            diameter,
            colour,
          ).rotation.z = Math.atan2(dy, dx);
        }
        tube(-0.52, 0, -0.108, 0.426, 0.032, frame);
        tube(-0.52, 0, -0.036, -0.049, 0.03, frame);
        tube(-0.036, -0.049, -0.135, 0.573, 0.052, frame);
        tube(-0.036, -0.049, 0.415, 0.385, 0.053, frame);
        tube(-0.109, side > 0 ? 0.42 : 0.18, 0.39, 0.48, 0.048, frame);
        tube(0.52, 0, 0.355, 0.643, 0.042, steel);
        tube(0.355, 0.643, 0.482, 0.711, 0.044, steel);
        box(bike, 0.482, 0.711, 0, 0.054, 0.055, 0.288, ink);
        box(bike, -0.128, 0.583, 0, 0.246, 0.064, 0.12, ink);
        disk(bike, -0.036, -0.049, 0.041, 0.191, steel);
        disk(bike, -0.036, -0.049, 0.059, 0.119, ink);
        box(bike, -0.058, -0.11, 0.082, 0.035, 0.18, 0.03, brass).rotation.z = -0.485;
        box(bike, -0.101, -0.183, 0.092, 0.125, 0.04, 0.09, ink);
        box(bike, -0.104, 0.625, -0.079, 0.04, 0.244, 0.141, steel);
      }
      // A lit enamel direction sign over the bicycles points left to B.
      box(bikes, 0, 2.086, 0.045, 3.104, 0.74, 0.075, ink);
      print(bikes, 0, 2.086, 0.088, 3.027, 0.662, (c, w, h) => {
        c.fillStyle = '#12524c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = c.fillStyle = '#f3dcad';
        c.lineWidth = 5;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.beginPath();
        c.moveTo(32, 70);
        c.lineTo(92, 24);
        c.lineTo(92, 54);
        c.lineTo(163, 54);
        c.lineTo(163, 86);
        c.lineTo(92, 86);
        c.lineTo(92, 117);
        c.closePath();
        c.fill();
        c.font = '900 83px Arial';
        c.fillText('KELLER B', 192, 100, 420);
      });
      box(bikes, 0, 2.502, 0.07, 3.132, 0.114, 0.242, steel);
      box(bikes, 0, 2.445, 0.152, 2.851, 0.036, 0.073, 0x97deeb, true);
      dressBed(find('bed'), 0x6b3136, 0xd7a465);
      // Shutters and a sliver of dawn on the bedroom wall.
      const shutters = at(root, -5.92, 2.017, -22.346);
      shutters.scale.y = 0.931;
      box(shutters, 0, 0, 0, 3.16, 2.18, 0.131, wood);
      box(shutters, 0, 0, 0.079, 2.98, 1.98, 0.014, 0x7798b6, true);
      for (let i = 0; i < 10; i++)
        box(shutters, 0, i * 0.197 - 0.881, 0.113, 3, 0.172, 0.043, i < 3 ? 0x253545 : 0x465361).rotation.x =
          0.27;
      for (const s of [-1, 1]) {
        box(shutters, s * 0.91, 0, 0.158, 0.044, 2.04, 0.029, wood);
        box(shutters, s * 1.46, -0.385, 0.139, 0.32, 3.21, 0.127, 0x69272d);
      }
      box(shutters, 0, -1.089, 0.081, 3.285, 0.084, 0.211, honey);
    }
    if (m.theme === 'hotel') {
      // Behind reception, the existing oak slats back the mail sorting rack.
      const mail = at(root, -0.42, 1.36, -11.602);
      box(mail, 0, 0.74, -0.03, 4.16, 1.55, 0.072, 0x371d22);
      for (let row = 0; row <= 3; row++) box(mail, 0, row * 0.49, 0.015, 4.22, 0.059, 0.244, honey);
      for (let col = 0; col <= 6; col++) box(mail, (col - 3) * 0.678, 0.73, 0, 0.059, 1.5, 0.194, wood);
      for (const n of [0, 1, 3, 5, 6, 9, 10, 13, 14, 17]) {
        const x = ((n % 6) - 2.5) * 0.678,
          y = Math.floor(n / 6) * 0.49;
        box(mail, x, y + 0.185, 0.045, 0.467, 0.268, 0.05, n === 10 ? wine : porcelain).rotation.z =
          ((n % 3) - 1) * 0.108;
        box(mail, x, y + 0.098, 0.103, 0.552, 0.135, 0.047, 0x8a4d2e);
      }
      // Four stars on the facade, only two still light up, as in the comic.
      box(mail, 0, 2.065, -0.06, 4.42, 1.077, 0.19, brass);
      print(mail, 0, 2.065, 0.042, 4.33, 1.018, (c, w, h) => {
        c.fillStyle = '#28202a';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffd587';
        c.font = 'bold 74px Georgia';
        c.textAlign = 'center';
        c.fillText('E D E L W E I S S', 320, 126, 571);
        for (let i = 0; i < 4; i++) {
          c.save();
          c.translate(228 + i * 61, 37);
          c.fillStyle = i === 0 || i === 2 ? '#ffe0a0' : '#785442';
          c.fill(new Path2D('M0 -26 L6 -7 L25 -7 L10 5 L15 24 L0 12 L-15 24 L-10 5 L-25 -7 L-6 -7 Z'));
          c.restore();
        }
        for (const x of [30, 447]) c.fillRect(x, 35, 163, 3);
      });
      const desk = props[find('counter').id];
      for (let j = -5; j <= 5; j++)
        box(desk, j * 0.293, 0.564, 0.429, 0.225, 0.87, 0.061, j % 2 ? wood : 0x905234);
      for (const y of [0.136, 1.048]) box(desk, 0, y, 0.475, 3.48, 0.043, 0.039, brass);
      // Stacking trays, pen and brass service bell flank the open register.
      for (let j = 0; j < 3; j++) {
        box(desk, -1.108, 1.245 + j * 0.119, 0, 0.78, 0.073, 0.553, 0x294445);
        box(desk, -1.108, 1.304 + j * 0.119, 0.029, 0.648, 0.046, 0.497, porcelain);
      }
      const stand = props[find('lectern').id];
      bar(stand, -0.657, 1.072, 0.054, 0.35, 0.068, 0.35, ink);
      oval(stand, -0.657, 1.12, 0.054, 0.314, 0.207, 0.314, brass);
      bar(stand, -0.657, 1.241, 0.054, 0.059, 0.086, 0.059, honey);
      bar(stand, -0.657, 1.29, 0.054, 0.121, 0.027, 0.121, brass);
      bar(stand, 0.628, 1.079, -0.162, 0.203, 0.08, 0.203, brass);
      bar(stand, 0.671, 1.284, -0.162, 0.032, 0.351, 0.032, ink).rotation.z = -0.24;
      const book = props[find('book').id];
      oval(book, -0.164, 0.084, 0.096, 0.105, 0.012, 0.086, ink);
      for (const n of [-1.5, -0.5, 0.5, 1.5])
        oval(book, -0.164 + n * 0.042, 0.084, 0.032 + n * n * 0.012, 0.032, 0.012, 0.04, ink);
      // A station clock, with long brass rays, marks the seating end of the lobby.
      const clock = at(root, 5.43, 2.57, -11.716);
      for (let i = 0; i < 12; i++)
        box(clock, 0, 0, -0.021, i % 2 ? 2.54 : 3.01, 0.038, 0.031, brass).rotation.z = (i * Math.PI) / 12;
      clockFace(clock, 0x203a3f, porcelain);
      const sofa = props[find('sofa', 6).id];
      for (const x of [-1.008, 1.008])
        box(sofa, x, 0.852, -0.183, 0.586, 0.546, 0.201, x > 0 ? honey : teal).rotation.z = x * 0.21;
      for (const b of m.blocks.filter((b) => b.kind === 'bed')) dressBed(b, wine, brass);
      // Refit the corridor side of 307's existing linen cabinet as the trolley.
      // Its brass frame, folded towels and wheels all stay on its footprint.
      const linen = find('cabinet'),
        cart = at(props[linen.id], 0, 0, -linen.d / 2, Math.PI);
      box(cart, 0, 1, 0.008, 1.635, 1.991, 0.024, ink);
      for (const sign of [-1, 1]) {
        bar(cart, sign * 0.75, 1.119, 0.064, 0.061, 1.956, 0.061, brass);
        disk(cart, sign * 0.609, 0.122, 0.052, 0.24, steel);
        disk(cart, sign * 0.609, 0.122, 0.07, 0.13, ink);
      }
      for (const y of [0.292, 0.855, 1.409, 1.953]) {
        box(cart, 0, y, 0.054, 1.59, 0.061, 0.147, brass);
        if (y > 1.5) continue;
        for (const sign of [-1, 1])
          for (let j = 0; j < 3; j++)
            box(
              cart,
              sign * 0.343,
              y + 0.113 + j * 0.144,
              0.067,
              0.617 - j * 0.034,
              0.128,
              0.105,
              j === 1 && sign === 1 ? 0x91bbbc : porcelain,
            );
      }
      // North face of the 307 partition, seen from the beds and the open case.
      const wall = at(root, 6.612, 2.46, -20.198, Math.PI);
      box(wall, 0, 0, 0, 3.64, 1.53, 0.137, brass);
      print(wall, 0, 0, 0.076, 3.52, 1.42, (c, w, h) => {
        c.fillStyle = '#c06546';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffdb87';
        c.beginPath();
        c.arc(451, 121, 88, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#3b6573';
        c.fill(new Path2D('M0 139L100 55L171 123L271 24L375 140L421 111L611 231H0Z'));
        c.fillStyle = '#f7dcb5';
        c.fill(
          new Path2D(
            'M49 98L100 55L146 100L104 78L97 107L82 85ZM177 118L271 24L339 100L282 67L263 99L262 68Z',
          ),
        );
        c.fillStyle = '#192a38';
        c.fill(new Path2D('M0 150L185 209L276 158L370 183L640 68V265H0Z'));
        c.fillRect(0, 183, w, 3);
        for (let i = 0; i < 7; i++) c.fillRect(i * 84 + 21, 183, 8, 74);
        c.fillStyle = '#d74535';
        c.fillRect(283, 158, 112, 24);
        c.fillStyle = '#ffe1a1';
        for (let i = 0; i < 7; i++) c.fillRect(291 + i * 15, 162, 10, 8);
      });
    }
    if (m.theme === 'office') {
      const blue = 0x265373,
        zinc = 0x526778,
        ice = 0xa1e4e6,
        signal = 0xe8613f;
      // A backlit wall of accounts behind Lara. The coloured folders recur
      // at the mail terminal and on the real workstations in the archive.
      const wall = at(root, -2.26, 0, -13.752);
      box(wall, 0, 2.769, 0.025, 6.98, 2.894, 0.154, ink);
      box(wall, 0, 2.769, 0.107, 6.81, 2.703, 0.032, zinc);
      const board = print(wall, 0, 2.769, 0.133, 6.717, 2.621, (c, w, h) => {
        c.fillStyle = '#112e3d';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#204250';
        for (let n = 0; n < w; n += 20) c.fillRect(n, 0, 1, h);
        for (let n = 0; n < h; n += 20) c.fillRect(0, n, w, 1);
        c.fillStyle = '#a5dee5';
        c.font = 'bold 24px Arial';
        c.fillText('KÜHLBUND     /     REVISION', 23, 38);
        c.fillStyle = '#f37558';
        c.fillRect(24, 54, 594, 3);
        for (let i = 0; i < 3; i++) {
          const x = 25 + i * 118;
          c.fillStyle = '#bdd0c6';
          c.fillRect(x, 78, 96, 147);
          c.fillStyle = '#27434e';
          c.fillRect(x + 9, 89, 41, 9);
          for (let j = 0; j < 6; j++) {
            c.fillRect(x + 9, j * 11 + 109, 24 + ((j + i) % 4) * 7, 3);
            c.fillRect(x + 68, j * 11 + 109, 17, 3);
          }
          c.fillStyle = '#ab382b';
          c.font = 'bold 23px monospace';
          c.fillText('9F42', x + 21, 208);
          c.strokeStyle = c.fillStyle;
          c.lineWidth = 3;
          c.strokeRect(x + 13, 184, 69, 31);
        }
        c.font = 'bold 17px Arial';
        c.fillStyle = '#cbeff1';
        c.fillText('PRÜFSUMME', 395, 100);
        c.fillStyle = '#ffab78';
        c.font = 'bold 45px monospace';
        c.fillText('3 × 9F42', 392, 151);
        c.fillStyle = '#7bbac5';
        for (let i = 0; i < 25; i++) c.fillRect(396 + i * 9, 179, 2 + (i % 5), 37);
      });
      board.material.color.setHex(0xe0edf4);
      for (const x of [-2.02, 1.98]) {
        box(wall, x, 4.246, 0.078, 2.82, 0.121, 0.247, zinc);
        box(wall, x, 4.172, 0.124, 2.6, 0.033, 0.158, ice, true);
      }
      // The file fronts project less than Martin's radius. No extra cover
      // is implied between the visitor chair, Lara and the glass door.
      box(wall, -1.685, 0.656, 0, 10.24, 1.233, 0.163, ink);
      for (let i = 0; i < 8; i++) {
        const x = -6.14 + i * 1.27;
        for (const y of [0.401, 0.968]) {
          box(wall, x, y, 0.093, 1.23, 0.517, 0.072, i % 2 ? zinc : 0x465867);
          box(wall, x, y + 0.113, 0.158, 0.419, 0.071, 0.064, ink);
          box(wall, x, y + 0.12, 0.193, 0.278, 0.03, 0.024, porcelain);
        }
      }
      box(wall, -1.685, 1.285, 0.04, 10.263, 0.072, 0.218, steel);
      // A bank of acoustic panels also wraps the boardroom upstairs. The
      // dark seams stop at the corner, away from the archive's glass route.
      function panelling(p, width, count) {
        const span = width / count;
        box(p, 0, 2.314, -0.023, width, 4.266, 0.075, ink);
        for (let i = 0; i < count; i++) {
          const x = span * (i + 0.5) - width / 2;
          box(p, x, 2.314, 0.038, span - 0.053, 4.219, 0.081, i % 2 ? 0x33505b : 0x2a4354);
        }
        box(p, 0, 1.064, 0.085, width, 0.048, 0.033, brass);
        box(p, 0, 3.542, 0.085, width, 0.056, 0.033, steel);
        for (const s of [-1, 1]) box(p, s * width * 0.367, 2.283, 0.11, 0.049, 1.835, 0.042, ice, true);
      }
      panelling(at(root, 8.249, 0, -12.01), 5.137, 8);
      panelling(at(root, 8.498, m.rise, -46.1, -Math.PI / 2), 7.835, 12);
      const screenWall = at(root, 5.859, m.rise, -50.057);
      panelling(screenWall, 5.326, 8);
      // Frosted company emblem on the reception partition, gone with the glass.
      const glass = find('glass', 5);
      const mark = at(props[glass.id], -0.556, 1.908, 0.058);
      for (let i = 0; i < 6; i++) {
        const arm = group(mark);
        arm.rotation.z = (i * Math.PI) / 3;
        box(arm, 0, 0.224, 0, 0.053, 0.433, 0.017, 0x91bac7, true);
        for (const side of [-1, 1])
          box(arm, 0.072 * side, 0.298, 0, 0.045, 0.211, 0.015, 0x91bac7, true).rotation.z = -0.79 * side;
      }
      // Spine labels on physical binders. Carry the three colours to the PC.
      const colours = [blue, signal, teal];
      function binders(p, x, y, z, count) {
        for (let i = 0; i < count; i++) {
          const u = x + 0.159 * i,
            h = i % 4 ? 0.546 : 0.494;
          box(p, u, y + h * 0.5, z, 0.144, h, 0.385, colours[i % 3]);
          box(p, u, y + 0.347, z + 0.195, 0.094, 0.2, 0.01, porcelain);
          disk(p, u, y + 0.116, z + 0.194, 0.066, ink);
        }
      }
      const pc = props[find('pc').id];
      for (const [i, color] of colours.entries()) {
        box(pc, -0.552, 0.156 + i * 0.226, 0.45, 0.377, 0.179, 0.035, color);
        box(pc, -0.552, 0.177 + i * 0.226, 0.474, 0.211, 0.036, 0.022, porcelain);
      }
      const table = find('table', -5);
      const work = at(props[table.id], 0, Pain.sizes.table[1], 0);
      box(work, 0, 0.01, 0.097, 1.31, 0.017, 0.91, 0x183b40);
      // The accountant turns a small preview display. The original terminal
      // behind the revision door is still required to collect the evidence.
      const screen = at(work, -0.241, 0.502, 0.083);
      bar(work, -0.241, 0.215, 0.083, 0.069, 0.394, 0.069, steel);
      box(work, -0.241, 0.054, 0.083, 0.498, 0.066, 0.306, steel);
      box(screen, 0, 0, 0, 0.759, 0.487, 0.064, ink);
      box(screen, 0, 0, 0.039, 0.686, 0.398, 0.019, blue);
      for (let i = 0; i < 3; i++) {
        box(screen, -0.241, 0.117 - 0.117 * i, 0.057, 0.087, 0.066, 0.02, i === 1 ? signal : brass, true);
        box(screen, 0.064, 0.117 - 0.117 * i, 0.057, 0.375, 0.023, 0.02, porcelain, true);
      }
      animated.push((s, g) => {
        const turn = g.reduce ? 1 : Pain.ease(Math.min(1, (s - (g.progress.examinedAt ?? -1)) / 0.63));
        screen.rotation.y = 1.38 - (g.has(0) ? 1.04 * turn : 0);
      });
      // Clamp-mounted task light follows the real table through a tip.
      const lamp = at(work, -0.858, 0, -0.328);
      box(lamp, 0, 0.057, 0, 0.213, 0.109, 0.168, steel);
      box(lamp, 0.089, 0.402, 0, 0.066, 0.702, 0.071, ink).rotation.z = -0.268;
      box(lamp, 0.443, 0.857, 0, 0.605, 0.061, 0.071, steel).rotation.z = 0.447;
      disk(lamp, 0.177, 0.732, 0.05, 0.143, signal);
      const shade = at(lamp, 0.731, 0.92, 0);
      shade.rotation.z = 0.35;
      bar(shade, 0, 0, 0, 0.5, 0.247, 0.5, teal, 0.62);
      oval(shade, 0, -0.126, 0, 0.443, 0.065, 0.443, 0xffedbb, true);
      const inbox = at(work, 0.589, 0, -0.406);
      binders(inbox, -0.192, 0, 0, 4);
      for (const side of [-1, 1]) box(inbox, 0.044 + side * 0.33, 0.133, 0, 0.031, 0.265, 0.434, steel);
      box(inbox, 0.044, 0.175, 0.217, 0.696, 0.061, 0.024, steel);
      for (const desk of m.blocks.filter((b) => b.kind === 'desk' && b.w > 2)) {
        const top = at(props[desk.id], 0, desk.h, 0);
        binders(top, -1.19, 0, -0.254, 4);
        box(top, 0.29, 0.024, 0.375, 0.985, 0.048, 0.344, zinc);
        for (let j = 0; j < 3; j++) box(top, 0.288, 0.052, 0.271 + j * 0.098, 0.892, 0.015, 0.055, 0xb8c5c2);
        oval(top, 1.055, 0.076, 0.354, 0.155, 0.143, 0.247, ink);
      }
      // Boardroom: pendant over the central inlay, four matching places.
      const conference = find('conference'),
        top = at(props[conference.id], 0, conference.h, 0);
      box(top, 0, 0.014, 0, 0.983, 0.024, 5.652, 0x192d3b);
      for (const x of [-0.5, 0.5]) box(top, x, 0.026, 0, 0.026, 0.011, 5.622, brass);
      const pendant = at(root, conference.x, conference.y + conference.h, conference.z);
      for (const s of [-1, 1]) {
        for (const z of [-1, 2]) {
          const place = at(top, s * 1.012, 0, z, (s * Math.PI) / 2);
          box(place, 0, 0.021, 0, 0.983, 0.042, 0.69, 0x293a43);
          box(place, -0.144, 0.053, 0, 0.435, 0.031, 0.535, porcelain);
          bar(place, 0.134, 0.065, 0, 0.025, 0.419, 0.025, signal).rotation.x = Math.PI / 2;
          bar(place, 0.342, 0.156, -0.207, 0.155, 0.229, 0.155, steel);
          bar(place, 0.342, 0.271, -0.207, 0.132, 0.009, 0.132, ink);
        }
        bar(pendant, 0, 3.474, s * 1.685, 0.033, 1.238, 0.033, steel);
      }
      box(pendant, 0, 2.806, 0, 0.837, 0.148, 4.767, ink);
      box(pendant, 0, 2.716, 0, 0.761, 0.038, 4.649, 0xbcebee, true);
      const tv = find('tv', 5.08);
      const chart = print(
        props[tv.id],
        0,
        tv.h * 0.55,
        tv.d / 2 + 0.033,
        tv.w * 0.825,
        tv.h * 0.715,
        (c, w, h) => {
          c.fillStyle = '#102435';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#e1dfc4';
          c.font = 'bold 38px Arial';
          c.fillText('SPESEN', 39, 70);
          c.font = 'bold 18px Arial';
          c.fillText('SERVIETTEN', 41, 194);
          c.fillStyle = '#ffb180';
          c.font = 'bold 42px Arial';
          c.fillText('1 000 000.–', 39, 252);
          c.lineWidth = 58;
          for (const [start, end, colour] of [
            [0, 1.7, '#f5825a'],
            [1.73, 1.985, '#81d2ce'],
          ]) {
            c.beginPath();
            c.strokeStyle = colour;
            c.arc(454, 186, 110, start * Math.PI, end * Math.PI);
            c.stroke();
          }
        },
      );
      animated.push(() => (chart.visible = !tv.broken));
    }
  };
})();
