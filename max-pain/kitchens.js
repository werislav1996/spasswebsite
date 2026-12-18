'use strict';
(() => {
  const ink = 0x152129,
    petrol = 0x216164,
    mint = 0x68aaa3,
    oxblood = 0x8c2426,
    red = 0xca4232,
    cream = 0xf1dec2,
    brass = 0xd8a85f,
    nickel = 0x99afbb,
    shade = 0x3a515c,
    amber = 0xffc471,
    pi = Math.PI;

  // MP_SERVICE_HATCH. The glass replaces only the visible middle of the wall.
  // The wall's single solid box still stops shots, AI, the camera and Martin.
  Pain.serviceHatch = (k, p, b, canvasMap) => {
    const { box, plane } = k;
    const sill = 1.17,
      top = 2.83,
      span = b.d - 0.68;
    box(p, 0, sill / 2, 0, b.w, sill, b.d, petrol);
    box(p, 0, (b.h + top) / 2, 0, b.w, b.h - top, b.d, 0x566060);
    for (const side of [-1, 1]) {
      box(p, 0, 2, side * (span / 2 + 0.17), b.w, top - sill, 0.34, ink);
      box(p, 0, 2, (side * span) / 2, b.w + 0.045, top - sill, 0.051, nickel);
      box(p, 0, b.h / 2, side * (b.d / 2 + 0.005), b.w + 0.05, b.h, 0.032, petrol);
    }
    for (const y of [sill, top]) box(p, 0, y, 0, 0.42, 0.081, b.d, nickel);
    box(p, 0, 2.77, 0, 0.21, 0.035, span, amber, true);
    const wired = canvasMap(512, 256, (c) => {
      c.fillStyle = '#6bc5e435';
      c.fillRect(0, 0, 512, 256);
      c.strokeStyle = '#abdeec54';
      for (let x = -256; x < 768; x += 42)
        for (const r of [-1, 1]) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x + r * 256, 256);
          c.stroke();
        }
      c.transform(1, 0, -0.47, 1, 0, 0);
      c.fillStyle = '#d4fbff40';
      for (const x of [130, 158, 497]) c.fillRect(x, 0, x === 130 ? 21 : 6, 256);
    });
    plane(p, wired, 0, 2, 0, span, top - sill, pi / 2).material.forceSinglePass = true;
  };

  // Worn rubber under the worktops and tracks left by a delivery dolly.
  // Baked in the same metre grid as the existing floor. No extra draw calls.
  Pain.kitchenFloor = (c, m, density) => {
    c.save();
    c.translate(m.w * density, m.l * density);
    c.scale(density, density);
    for (const [x, z, w] of [
      [-6, -3.1, 3.5],
      [-3, -6.12, 3.76],
      [-6, -8.95, 2.96],
      [-4, -24.12, 1.94],
    ]) {
      c.fillStyle = '#111c23e6';
      c.fillRect(x - w / 2, z - 0.46, w, 0.92);
      c.fillStyle = '#58757c64';
      for (let a = -w / 2 + 0.08; a < w / 2 - 0.05; a += 0.11) c.fillRect(x + a, z - 0.39, 0.037, 0.78);
      c.strokeStyle = '#c5995c8f';
      c.lineWidth = 0.032;
      c.strokeRect(x - w / 2 + 0.04, z - 0.42, w - 0.08, 0.84);
    }
    // Soft contact shadows for fixed workstations. They never cover the
    // player's outline and use no additional light, render pass or texture.
    for (const [x, z, w, d] of [
      [0, -7, 0.8, 0.46],
      [-6, -10, 2.5, 1.13],
      [7.75, -24.74, 1.57, 1.21],
      [-4, -25, 1.55, 0.96],
    ]) {
      c.save();
      c.translate(x, z);
      c.scale(w, d);
      const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      fade.addColorStop(0, '#020813cc');
      fade.addColorStop(1, '#02081300');
      c.fillStyle = fade;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    c.lineWidth = 0.083;
    for (const x of [-0.32, 0.32]) {
      c.beginPath();
      c.moveTo(-4 + x, -28);
      c.bezierCurveTo(-4 + x, -34, -2 + x, -33.5, -1.9 + x, -38);
      c.strokeStyle = '#0d1620a6';
      c.stroke();
    }
    c.restore();
  };

  // Each work surface owns its contents, even if the player breaks or tips it.
  Pain.kitchens = (k, m, animated, canvasMap, props, rad) => {
    const diner = m.theme === 'diner';
    if (!diner && m.theme !== 'hq') return;
    const { root, box, group, bar, oval } = k;
    // These are flat transfers and pools of light. Their back faces cover the
    // same pixels, so they need only one transparent pass in either direction.
    const flat = (mesh) => {
      mesh.material.forceSinglePass = true;
      return mesh;
    };
    const plane = (...args) => flat(k.plane(...args));
    const label = (...args) => flat(k.label(...args));
    const byKind = (kind) => m.blocks.filter((b) => b.kind === kind);
    const at = (parent, x, y, z, yaw = 0) => {
      const p = group(parent);
      p.position.set(x, y, z);
      p.rotation.y = yaw;
      return p;
    };
    const age = (s, time) => (time === undefined ? Infinity : Math.max(0, s - time));
    function halo(parent, x, y, z, w, h, color, alpha) {
      const light = plane(parent, rad, x, y, z, w, h, 0, alpha);
      light.material.blending = THREE.AdditiveBlending;
      light.material.color.setHex(color);
      return light;
    }
    function rattle(tray, area, host) {
      const rest = tray.position.y,
        radius = host.kind === 'booth' ? 2.62 : 2.35;
      let shockAt;
      animated.push((s, g) => {
        // A shot shakes only the nearby stack. A heavy landing keeps
        // the original room-wide rattle. Both use the slowed world clock.
        const hit = g.shock;
        if (
          hit &&
          hit.time !== shockAt &&
          Math.hypot(hit.x - host.x, hit.y - host.y - host.h, hit.z - host.z) < radius
        )
          shockAt = hit.time;
        const t = Math.min(
          age(s, shockAt),
          area === g.progress.trayArea ? age(s, g.progress.trayAt) : Infinity,
        );
        const shake = !g.reduce && t < 0.52 ? Math.exp(-8 * t) * Math.sin(t * 48) : 0;
        tray.position.y = rest + 0.06 * Math.abs(shake);
        tray.rotation.z = 0.084 * shake;
      });
    }
    function slip() {
      return canvasMap(192, 256, (c) => {
        c.fillStyle = '#fff2cd';
        c.fillRect(0, 0, 192, 256);
        c.fillStyle = '#ad241c';
        c.fillRect(0, 0, 192, 36);
        c.fillRect(0, 226, 192, 30);
        c.fillStyle = '#fff2cd';
        c.textAlign = 'center';
        c.font = 'bold 23px Arial';
        c.fillText('BESTELLUNG', 96, 27);
        c.fillStyle = '#331c15';
        c.font = '900 103px Arial';
        c.fillText('441', 96, 130, 175);
        c.font = 'bold 26px monospace';
        c.fillText('4 × BURGER', 96, 172);
        c.font = 'bold 21px monospace';
        c.fillText('1 OHNE GURKE', 96, 206);
      });
    }
    const order = slip();
    function board(parent, x, y, z, width, title) {
      const p = at(parent, x, y, z);
      box(p, 0, 0, 0, width, 1.49, 0.108, 0x76442d);
      box(p, 0, 0, 0.057, width - 0.11, 1.38, 0.024, 0xa7754f);
      label(p, title, 0, 0.47, 0.078, width - 0.2, 0.33, cream, petrol);
      for (let i = 0; i < 3; i++) {
        const sheet = at(p, (i - 1) * width * 0.285, i === 1 ? -0.19 : -0.14, 0.081);
        sheet.rotation.z = [0.087, 0, -0.055][i];
        box(sheet, 0, 0, 0, width * 0.245, 0.74, 0.016, i === 2 ? 0xf1be69 : cream);
        for (let j = 0; j < 5; j++)
          box(
            sheet,
            0,
            0.17 - j * 0.093,
            0.012,
            width * (j === 4 ? 0.12 : 0.18),
            0.026,
            0.009,
            i === 1 && j === 1 ? red : shade,
          );
        oval(sheet, 0, 0.32, 0.021, 0.064, 0.061, 0.047, red);
      }
    }

    function steelFront(b) {
      const p = props[b.id],
        { w, h, d } = b;
      p.finish = 'enamel';
      box(p, 0, h - 0.068, 0, w + 0.015, 0.15, d + 0.015, nickel);
      box(p, 0, h * 0.457, 0, w - 0.09, h * 0.87, d * 0.84, ink);
      for (const side of [-1, 1]) {
        box(p, side * (w / 2 - 0.057), h * 0.45, 0, 0.055, h * 0.85, d * 0.94, petrol);
        box(p, 0, h - 0.106, side * (d * 0.5 + 0.012), w, 0.047, 0.021, cream);
        box(p, -w * 0.236, 0.47 * h, side * 0.44 * d, w * 0.465, h * 0.72, 0.048, petrol);
        box(p, -w * 0.24, h * 0.695, side * 0.473 * d, w * 0.21, 0.063, 0.055, nickel);
        for (const i of [0, 1, 2]) {
          const y = h * (0.161 + i * 0.215);
          box(p, w * 0.232, y, side * 0.44 * d, w * 0.417, 0.036, 0.074, nickel);
          box(p, w * 0.232, y + 0.085, side * 0.445 * d, w * 0.355, 0.097, 0.061, i === 1 ? red : mint);
          box(p, w * 0.232, y + 0.12, side * 0.482 * d, w * 0.365, 0.032, 0.03, cream);
        }
      }
    }
    for (const b of byKind('counter')) steelFront(b);

    const grill = byKind('grill')[0],
      hood = props[grill.id];
    box(hood, 0, 2.6, 0, grill.w + 0.06, 0.1, grill.d + 0.04, nickel);
    box(hood, 0, 2.535, 0.31, grill.w * 0.95, 0.05, 0.16, amber, true);
    for (let i = -5; i <= 5; i++)
      box(
        hood,
        (i * grill.w) / 12,
        2.758,
        0.5 * grill.d + 0.013,
        grill.w / 18,
        0.172,
        0.036,
        ink,
      ).rotation.z = -0.15;
    for (const y of [3.07, (3.07 + m.high) / 2, m.high - 0.09])
      box(hood, 0, y, 0, grill.w * 0.69, 0.084, grill.d * 0.81, shade);
    for (const x of [-0.82, -0.33, 0.17]) bar(hood, x, grill.h + 0.075, -0.1, 0.385, 0.096, 0.385, 0x78361f);
    const plume = halo(hood, -0.43, 1.89, -0.08, 0.78, 1.28, 0xffe2b3, 0.26);
    animated.push((s, g) => {
      plume.visible = !g.reduce && !(diner ? g.has(1) : g.linked);
      plume.position.x = -0.44 + 0.14 * Math.sin(s * 2.8);
      plume.scale.x = 1 + 0.23 * Math.sin(s * 4.7);
    });

    // The last four orders under the heat lamps echo the production line in HQ.
    const counter = byKind('counter')[0],
      pass = props[counter.id];
    const rail = at(pass, 0, counter.h, 0);
    for (const x of [-1, 1]) box(rail, x * (counter.w / 2 - 0.083), 0.604, -0.34, 0.054, 1.23, 0.065, nickel);
    box(rail, 0, 1.23, -0.061, counter.w, 0.17, 0.72, petrol);
    box(rail, 0, 1.25, 0.305, counter.w, 0.056, 0.014, brass);
    const strip = box(rail, 0, 1.132, -0.036, counter.w - 0.17, 0.033, 0.58, amber, true);
    const glow = halo(rail, 0, 0.86, 0.32, 4.2, 1.22, 0xff8026, 0.52);
    animated.push((s, g) => (glow.visible = strip.visible = !(diner ? g.has(1) : g.linked)));
    function bag(p, x, y, z, i) {
      const h = i % 3 === 0 ? 0.55 : 0.48;
      box(p, x, y + h / 2, z, 0.39, h, 0.292, i % 2 ? 0xd69249 : 0xebae61);
      box(p, x, y + h - 0.038, z, 0.4, 0.093, 0.315, 0xf8d590);
      box(p, x, y + h * 0.46, z + 0.151, 0.23, 0.18, 0.018, oxblood);
      for (const dy of [-0.035, 0, 0.035])
        box(p, x, y + h * 0.46 + dy, z + 0.164, dy ? 0.118 : 0.16, 0.016, 0.01, cream);
    }
    if (diner) {
      const wrap = byKind('wrap')[0];
      for (const [i, x] of [-1.18, -0.68, -0.18, 0.32].entries()) {
        if (i === 3) bag(props[wrap.id], 0, 0, 0, i);
        else bag(rail, x, 0, 0, i);
      }
      const tag = at(props[wrap.id], 0, 0.39, 0.18);
      tag.rotation.z = -0.13;
      label(tag, 'OHNE GURKE', 0, 0, 0, 0.46, 0.109, ink, cream);
    } else {
      for (let row = 0; row < 2; row++) {
        if (row) box(rail, 0, 0.564, 0, 3.19, 0.046, 0.83, nickel);
        for (let i = 0; i < 7; i++) bag(rail, -1.32 + 0.44 * i, 0.59 * row, 0, 1);
      }
      plane(rail, order, 0, 0.58, 0.44, 0.42, 0.56);
    }

    const four = props[m.tableFour.id],
      top = Pain.sizes.table[1];
    const napkin = at(four, -0.44, top + 0.01, 0.142, 0.28);
    box(napkin, 0, 0, 0, 0.425, 0.012, 0.37, cream);
    bar(napkin, 0.011, 0.026, 0, 0.173, 0.035, 0.147, 0x789639);
    animated.push(() => (napkin.position.z = 0.142 - 0.51 * (m.tableFour.tip || 0)));
    if (!diner) {
      // MP_STAFF. Dress the long, previously blank side that faces the player.
      const rack = byKind('rack')[0],
        shelf = at(props[rack.id], rack.w / 2, 0, 0, pi / 2);
      box(shelf, 0, 1.98, 0.01, 4.94, 3.89, 0.025, ink);
      for (let i = -2; i <= 2; i++) {
        box(shelf, i * 1.18, 1.97, 0.056, 0.063, 3.91, 0.088, nickel);
        box(shelf, 0, 2.01 + i * 0.94, 0.058, 4.82, 0.062, 0.091, nickel);
      }
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const x = (i - 1.5) * 1.18,
            y = 0.19 + 0.94 * j;
          if (j === 1 && i === 1) {
            for (const dx of [-0.31, 0, 0.31]) {
              oval(shelf, x + dx, y + 0.58, 0.067, 0.13, 0.13, 0.061, brass);
              box(shelf, x + dx, y + 0.43, 0.069, 0.046, 0.24, 0.04, brass);
              box(shelf, x + dx, y + 0.25, 0.071, 0.178, 0.21, 0.023, red);
            }
          } else if (j === 2 || (j === 1 && i === 2)) {
            for (let n = 0; n < 5; n++) {
              const dx = x - 0.414 + 0.19 * n;
              box(shelf, dx, y + 0.356, 0.049, 0.17, 0.712, 0.067, n + i === 3 ? red : petrol);
              box(shelf, dx, y + 0.47, 0.09, 0.114, 0.28, 0.019, cream);
            }
          } else {
            box(shelf, x, y + 0.327, 0.05, 1.037, 0.64, 0.072, (i + j) % 2 ? 0x92654b : shade);
            box(shelf, x, y + 0.54, 0.092, 1.063, 0.049, 0.029, ink);
            box(shelf, x + 0.2, y + 0.27, 0.097, 0.33, 0.175, 0.024, cream);
          }
        }
      board(root, 1.57, 2.19, -30.42, 2.64, 'PERSONAL  /  SCHICHTEN');
      box(root, 3.24, 1.58, -30.38, 0.49, 0.74, 0.184, nickel);
      box(root, 3.24, 1.74, -30.27, 0.39, 0.24, 0.051, ink);
      for (let j = -1; j <= 1; j++) box(root, 3.24 + j * 0.1, 1.74, -30.231, 0.055, 0.088, 0.02, mint, true);
      const signal = [];
      for (const b of [m.items[1], m.items[4]]) {
        const p = props[b.id];
        box(p, 0, 0.075, 0, 1.12, 0.15, 0.77, ink);
        box(p, 0, 0.205, 0.37, 0.94, 0.05, 0.046, brass);
        for (const x of [-0.36, 0.36]) {
          box(p, x, 1.608, -0.24, 0.067, 0.83, 0.069, shade);
          for (const y of [1.32, 1.976]) box(p, x, y, -0.24, 0.128, 0.09, 0.131, nickel);
        }
        signal.push(box(p, 0, 1.208, 0.15, 0.82, 0.025, 0.058, red, true));
        box(p, 0, 1.68, -0.22, 0.68, 0.59, 0.071, ink);
        for (const x of [-0.16, 0.16]) signal.push(box(p, x, 1.68, -0.17, 0.205, 0.073, 0.063, red, true));
      }
      for (const x of [4.64, 5.36]) {
        box(root, x, 0.019, -30.42, 0.075, 0.036, 2.774, shade);
        box(root, x, 0.043, -30.42, 0.031, 0.012, 2.774, brass);
      }
      box(root, 5, 4.82, -30.65, 0.94, 0.14, 3.86, shade);
      box(root, 5, 4.61, -31.73, 3.25, 0.147, 0.13, nickel);
      box(root, 6.5, 3.62, -31.73, 0.13, 2.07, 0.13, nickel);
      for (const b of byKind('pillar')) {
        const p = props[b.id];
        for (const y of [1.08, 1.28, 3.78])
          box(p, 0, y, 0, b.w + 0.024, 0.086, b.d + 0.024, y === 1.28 ? brass : petrol);
      }
      const path = at(root, 0, 0.014, -51);
      for (const x of [-1.14, 1.14]) box(path, x, 0, 0, 0.054, 0.014, 4.8, 0x91eabb, true);
      animated.push((s, g) => {
        path.visible = !!g.linked;
        for (const light of signal) light.tint.setHex(g.linked ? 0x243437 : 0xff5435);
      });
      return;
    }

    // MP_DISH_PIT. Steel sink, gooseneck tap and a rack of washed mugs.
    const sink = byKind('counter').find((b) => b.z === -4);
    const wash = at(props[sink.id], 0, sink.h, 0);
    box(wash, -0.54, 0.025, 0, 1.64, 0.035, 0.686, shade);
    box(wash, -0.54, 0.047, 0, 1.51, 0.023, 0.59, ink);
    for (const x of [-0.77, -0.31]) {
      bar(wash, x, 0.123, -0.33, 0.083, 0.243, 0.083, nickel);
      bar(wash, x, 0.243, -0.33, 0.117, 0.046, 0.117, x < -0.6 ? red : mint);
    }
    bar(wash, -0.54, 0.356, -0.335, 0.086, 0.71, 0.086, nickel);
    bar(wash, -0.54, 0.687, -0.144, 0.082, 0.435, 0.082, nickel).rotation.x = pi / 2;
    bar(wash, -0.54, 0.61, 0.043, 0.089, 0.17, 0.089, nickel);
    for (const z of [-0.3, 0.3]) {
      for (const y of [0.057, 0.211]) box(wash, 1.03, y, z, 1.32, 0.035, 0.045, nickel);
      for (let i = 0; i < 6; i++) box(wash, 0.41 + i * 0.25, 0.135, z, 0.039, 0.181, 0.034, nickel);
    }
    for (let i = 0; i < 5; i++) {
      const x = 0.53 + 0.24 * i;
      bar(wash, x, 0.19, 0.095, 0.2, 0.319, 0.2, i === 3 ? red : cream);
      bar(wash, x, 0.358, 0.095, 0.184, 0.026, 0.184, mint);
      bar(wash, x, 0.21, -0.132, 0.175, 0.37, 0.175, 0x9ebeca);
    }
    const tapDrop = oval(wash, -0.54, 0.28, 0.043, 0.037, 0.074, 0.037, 0xbde8ff, true);
    animated.push((s, g) => {
      const t = (s % 2.2) / 0.34;
      tapDrop.visible = !g.reduce && t < 1;
      tapDrop.position.y = 0.515 - 0.43 * Math.min(t * t, 1);
    });

    // MP_PREP. The magnetic rail and produce bins run along the kitchen
    // wall between the dish pit and grill. The splashback clears the
    // window frame and its fittings stay within the wall collision margin.
    const prep = at(root, -8.782, 0, -7.456, pi / 2);
    prep.scale.z = 0.54;
    for (const x of [-1.742, 1.742]) box(prep, x, 1.638, -0.151, 0.061, 1.362, 0.488, nickel);
    prep.finish = 'steel';
    box(prep, 0, 1.614, 0.031, 3.604, 1.297, 0.061, shade);
    for (const y of [1.124, 2.293]) {
      box(prep, 0, y, 0.155, 3.608, 0.072, 0.293, nickel);
      box(prep, 0, y - 0.019, 0.283, 3.627, 0.121, 0.044, petrol);
    }
    box(prep, 0, 2.219, 0.205, 3.4, 0.048, 0.112, 0xffe1ab, true);
    for (let i = 0; i < 5; i++) {
      const x = i * 0.693 - 1.377;
      box(prep, x, 1.272, 0.164, 0.641, 0.246, 0.222, nickel);
      box(prep, x, 1.383, 0.164, 0.673, 0.034, 0.243, ink);
      for (let j = -2; j <= 2; j++)
        oval(
          prep,
          x + j * 0.111,
          1.391,
          0.18,
          0.136,
          0.113 + 0.038 * Math.cos(j * 7 + i),
          0.127,
          [0x93b05b, red, 0xeac86c, 0x80943d, 0x9e443d][i],
        );
    }
    box(prep, -0.798, 1.804, 0.091, 1.862, 0.098, 0.065, ink);
    for (let j = 0; j < 4; j++) {
      const x = -1.519 + j * 0.385;
      box(prep, x, 1.75, 0.143, 0.137 + 0.032 * j, 0.384, 0.022, nickel);
      box(prep, x - 0.029, 2.045, 0.14, 0.068, 0.216, 0.041, j === 0 ? red : ink);
    }
    for (const [i, colour] of [mint, cream, red].entries()) {
      const x = 0.476 + i * 0.47;
      box(prep, x, 1.814, 0.095, 0.422, 0.643, 0.052, colour).finish = 'enamel';
      box(prep, x, 2.061, 0.124, 0.199, 0.03, 0.014, shade);
    }
    // The nickel basket sits over the rightmost hotplate.
    const fryer = at(hood, 0.855, grill.h + 0.1, -0.04);
    box(fryer, 0, 0, 0, 0.809, 0.146, 0.81, nickel);
    box(fryer, 0, 0.082, 0, 0.737, 0.021, 0.732, 0x58311d);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.098;
      box(fryer, x, 0.104, 0, 0.024, 0.031, 0.691, nickel);
      box(fryer, x, 0.153, 0.331, 0.024, 0.122, 0.029, nickel);
      box(fryer, x, 0.167, 0.015, 0.047, 0.18 + 0.093 * Math.cos(i * 9), 0.054, 0xffb94e).rotation.z =
        i * 0.106;
    }
    box(fryer, 0, 0.218, 0.331, 0.682, 0.031, 0.036, nickel);
    box(fryer, 0, 0.271, 0.478, 0.134, 0.08, 0.371, ink).rotation.x = -0.38;

    // Narrow flush lockers on the entry wall, away from the window,
    // the apron and the wide route towards the swinging door.
    const lockers = at(root, 8.969, 0, 0.398, -pi / 2);
    lockers.scale.x = 0.9;
    box(lockers, 0, 0.058, 0.063, 3.06, 0.116, 0.152, ink);
    lockers.finish = 'enamel';
    box(lockers, 0, 1.245, 0.044, 3.118, 2.35, 0.127, ink);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.766;
      box(lockers, x, 1.247, 0.125, 0.732, 2.277, 0.069, i === 1 ? mint : petrol);
      for (const y of [0.389, 1.889])
        for (const j of [-1, 0, 1]) box(lockers, x, y + j * 0.077, 0.166, 0.399, 0.033, 0.019, ink);
      box(lockers, x, 1.58, 0.166, 0.288, 0.088, 0.016, cream);
      box(lockers, x - 0.253, 1.149, 0.19, 0.057, 0.279, 0.067, nickel);
    }
    box(lockers, 0, 2.47, 0.128, 3.159, 0.113, 0.289, nickel);

    // The ticket faces the cook as well as players arriving directly at the grill.
    const hatch = m.blocks.find((b) => b.serviceHatch);
    const hook = at(props[hatch.id], 0.518, 2.182, 1.28, 0.57);
    box(props[hatch.id], 0.269, 2.422, 1.28, 0.538, 0.081, 0.093, nickel);
    box(hook, 0, 0.24, 0, 0.854, 0.086, 0.09, ink);
    box(hook, 0, 0.188, 0.05, 0.18, 0.123, 0.051, red);
    const ticket = plane(hook, order, 0, -0.27, 0.059, 0.675, 0.9);
    // Identical printing on the grill side, readable from either approach.
    ticket.material.side = THREE.FrontSide;
    const back = plane(hook, order, 0, -0.27, 0.053, 0.675, 0.9, pi);
    back.material.side = THREE.FrontSide;
    const shine = halo(hook, 0, -0.26, 0.036, 1.57, 1.67, 0xff8829, 0.44);
    animated.push((s, g) => {
      ticket.visible = back.visible = shine.visible = !g.has(4);
      hook.rotation.z = g.reduce ? 0 : Math.sin(s * 2.43) * 0.024;
    });
    const bell = m.serviceBell;
    const cloche = at(pass, bell.x - counter.x, counter.h, bell.z - counter.z);
    bar(cloche, 0, 0.039, 0, 0.383, 0.074, 0.383, ink);
    bar(cloche, 0, 0.078, 0, 0.344, 0.034, 0.344, brass);
    const bellTop = at(cloche, 0, 0, 0);
    oval(bellTop, 0, 0.121, 0, 0.304, 0.199, 0.304, brass);
    bar(bellTop, 0, 0.22, 0, 0.036, 0.118, 0.036, ink);
    bar(bellTop, 0, 0.289, 0, 0.096, 0.044, 0.096, red);
    const ready = box(cloche, 0, -0.066, 0.256, 0.357, 0.049, 0.043, amber, true);
    animated.push((s, g) => {
      const t = age(s, g.progress.bellAt);
      bellTop.position.y = t < 0.28 && !g.reduce ? -0.046 * Math.sin((t * pi) / 0.28) : 0;
      ready.visible = g.has(0) && g.progress.bellAt === undefined && !g.has(1);
    });
    const trays = at(pass, 0.865, counter.h, -0.096);
    for (let j = 0; j < 4; j++)
      box(trays, 0, 0.037 + j * 0.054, 0, 0.483, 0.051, 0.54, j % 2 ? cream : oxblood);
    rattle(trays, 'kitchen', counter);

    // A hand-lettered menu behind the cook. Cream ceramic tiles and a red
    // belt line meet the door jambs, not the glass or the running lane.
    for (const [x, z, w] of [
      [-1.265, -11.806, 4.72],
      [7.28, -10.106, 3.29],
      [-6.49, -11.806, 4.93],
    ]) {
      box(root, x, 0.779, z, w, 1.347, 0.035, petrol);
      for (const y of [1.33, 1.49, m.high - 0.09])
        box(root, x, y, z + 0.033, w, 0.061, 0.052, y === 1.33 ? red : cream);
      for (let i = 0.26; i < w; i += 0.42)
        box(root, x - w / 2 + i, 0.743, z + 0.023, 0.017, 1.08, 0.02, mint);
    }
    const menu = canvasMap(960, 400, (c) => {
      c.fillStyle = '#172f32';
      c.fillRect(0, 0, 960, 400);
      c.lineWidth = 5;
      c.strokeStyle = '#d4a360';
      c.strokeRect(11, 11, 938, 378);
      c.fillStyle = '#933528';
      c.fillRect(22, 22, 916, 94);
      c.fillStyle = '#ffe6af';
      c.font = '900 68px Georgia';
      c.fillText('LANGSTRASSE', 54, 94);
      c.font = 'italic bold 64px Georgia';
      c.fillText('Grill', 738, 92);
      for (const [i, [food, price]] of [
        ['Hausburger', '14.50'],
        ['Pommes', '6.00'],
        ['Kaffee', '4.80'],
      ].entries()) {
        const y = 192 + i * 81;
        c.fillStyle = '#f9db98';
        c.font = 'bold 38px monospace';
        c.fillText('0' + (i + 1), 56, y);
        c.fillStyle = '#f3e8cd';
        c.font = 'bold 55px Arial';
        c.fillText(food.toUpperCase(), 146, y);
        c.textAlign = 'right';
        c.fillText(price, 899, y);
        c.textAlign = 'left';
        if (i < 2) {
          c.fillStyle = '#49625a';
          c.fillRect(50, y + 17, 852, 3);
        }
      }
    });
    box(root, -1.23, 2.65, -11.754, 4.29, 1.89, 0.13, ink);
    plane(root, menu, -1.23, 2.65, -11.675, 4.14, 1.739);
    box(root, -1.23, 3.626, -11.596, 4.42, 0.092, 0.34, shade);
    box(root, -1.23, 3.57, -11.511, 4.18, 0.026, 0.116, amber, true);
    board(root, 7.5, 2.29, -10.031, 2.18, 'DIENSTPLAN');
    const breakTable = byKind('table').find((b) => b.x === 5);
    const paper = at(props[breakTable.id], -0.31, top + 0.013, 0.079, -0.19);
    paper.finish = 'carton';
    box(paper, 0, 0, 0, 0.69, 0.024, 0.74, cream);
    box(paper, 0, 0.014, -0.231, 0.61, 0.009, 0.147, oxblood);
    for (let j = 0; j < 6; j++) box(paper, 0, 0.016, -0.071 + j * 0.069, 0.542, 0.01, 0.022, shade);
    for (const d of [0.308, 0.261])
      bar(paper, 0.82, d > 0.3 ? 0.005 : 0.009, 0.193, d, 0.011, d, d > 0.3 ? 0x3c241b : 0x704538);
    // Apron and a row of enamelled coat hooks.
    box(root, 8.91, 2.13, -7.57, 0.086, 0.164, 3.81, brass);
    for (const z of [-6.18, -7, -7.82, -8.64]) box(root, 8.82, 2.149, z, 0.23, 0.078, 0.083, shade);
    box(root, 8.784, 1.336, -7.82, 0.071, 1.024, 0.64, cream).finish = 'cloth';
    for (const side of [-1, 1])
      box(root, 8.78, 1.978, -7.82 + 0.107 * side, 0.056, 0.449, 0.054, cream).rotation.x = -side * 0.47;
    box(root, 8.74, 1.21, -7.82, 0.04, 0.21, 0.413, oxblood).finish = 'cloth';

    // MP_BOOTHS. Ribbed upholstery and a tray within the existing cover.
    for (const b of byKind('booth')) {
      const p = props[b.id];
      box(p, 0, 0.927, -0.722, 1.962, 0.655, 0.206, oxblood);
      for (let j = -4; j <= 4; j++)
        box(p, j * 0.207, 0.958, -0.58, 0.188, 0.562, 0.117, j % 2 ? 0xba3225 : 0xad2824);
      box(p, 0, 1.24, -0.615, 1.92, 0.046, 0.201, cream);
      box(p, 0, 0.857, 0.19, 1.663, 0.143, 1.16, red);
      box(p, 0, 0.21, 0.989, 1.964, 0.193, 0.057, petrol);
      box(p, 0, 1.226, 0.12, 1.931, 0.096, 0.91, 0xb28158);
      box(p, 0, 1.191, 0.593, 1.956, 0.064, 0.052, brass);
      for (const x of [-0.59, 0.59]) box(p, x, 1.052, 0.13, 0.096, 0.274, 0.084, shade);
      const tray = at(p, -0.309, 1.293, 0.114, b.z === -16 ? 0.09 : -0.071);
      box(tray, 0, 0, 0, 0.927, 0.052, 0.677, b.z === -16 ? red : petrol);
      box(tray, 0, 0.031, 0, 0.849, 0.012, 0.595, cream);
      rattle(tray, 'booth', b);
      if (b.z === -16) {
        bar(tray, -0.134, 0.096, -0.038, 0.38, 0.117, 0.38, 0x8b4622);
        box(tray, -0.134, 0.159, -0.038, 0.352, 0.042, 0.313, 0xeeba33).rotation.y = 0.44;
        oval(tray, -0.134, 0.194, -0.038, 0.39, 0.151, 0.394, 0xdc8a3f);
      } else {
        bar(tray, -0.234, 0.186, -0.086, 0.201, 0.293, 0.201, cream, 1.124);
        bar(tray, -0.234, 0.343, -0.086, 0.243, 0.029, 0.243, red);
        bar(tray, -0.215, 0.436, -0.086, 0.019, 0.179, 0.019, cream).rotation.z = -0.211;
        box(tray, 0.108, 0.044, 0.043, 0.338, 0.016, 0.295, 0xb03929).rotation.y = 0.27;
        for (let j = 0; j < 4; j++)
          box(tray, 0.079 + j * 0.042, 0.067, -0.039, 0.032, 0.034, 0.231, 0xfec25e).rotation.y =
            0.198 * (j - 2);
      }
      // Wall panels stay after a booth is destroyed.
      box(root, -8.94, 1.61, b.z, 0.092, 2.92, 3.52, 0x632c28);
      for (let i = -5; i <= 5; i++) box(root, -8.871, 1.65, b.z + i * 0.3, 0.072, 2.85, 0.062, 0x9f6142);
      box(root, -8.795, 3.125, b.z, 0.253, 0.092, 3.49, amber, true);
    }

    // Low-profile stainless stock shelves run along the cooler wall.
    // Their fronts stop inside the player's existing radius from the wall.
    const cold = at(root, 8.99, 0, -22.247, -pi / 2);
    box(cold, 0, 1.32, 0.017, 2.908, 2.55, 0.033, shade);
    for (const x of [-1.441, 0, 1.441]) box(cold, x, 1.364, 0.228, 0.057, 2.655, 0.062, nickel);
    for (let i = 0; i < 4; i++) {
      const y = 0.31 + i * 0.605;
      box(cold, 0, y, 0.142, 2.96, 0.061, 0.284, nickel);
      for (let j = 0; j < 6; j++) {
        const x = -1.181 + j * 0.471;
        if (i === 2 && j === 2) {
          box(cold, x, y + 0.05, 0.144, 0.422, 0.011, 0.225, 0xc6eeea);
          continue;
        }
        const h = (i + j) % 3 ? 0.293 : 0.391;
        box(cold, x, y + 0.034 + h / 2, 0.135, 0.404, h, 0.203, i === 0 ? 0x9b7450 : j % 2 ? mint : 0xc4d2c4);
        box(cold, x, y + 0.035 + h, 0.137, 0.426, 0.047, 0.235, i === 0 ? brass : 0x406e82);
        box(cold, x, y + 0.18, 0.242, 0.215, 0.09, 0.012, cream);
        box(cold, x - 0.061, y + 0.18, 0.251, 0.05, 0.086, 0.012, (j + i) % 3 ? red : petrol);
      }
    }
    box(cold, 0, 2.73, 0.135, 2.88, 0.075, 0.201, 0xb4f8ff, true);
    const frost = byKind('coldcase')[0];
    for (const side of [-1, 1]) {
      const p = props[frost.id];
      box(p, side * 0.458, 1.984, 0.666, 0.78, 0.387, 0.068, shade);
      for (let i = 0; i < 4; i++) box(p, side * 0.458, 1.864 + 0.08 * i, 0.709, 0.674, 0.035, 0.032, nickel);
    }
    const till = props[m.items[1].id];
    box(till, -0.59, 0.146, 0, 0.362, 0.296, 0.408, nickel);
    box(till, -0.59, 0.305, 0, 0.326, 0.021, 0.074, ink);
    const receipt = plane(till, order, -0.59, 0.31, 0, 0.292, 0.408);
    const drawer = at(till, 0, 0.04, 0.25);
    box(drawer, 0, 0, 0, 0.658, 0.109, 0.334, ink);
    for (let j = -2; j <= 2; j++) bar(drawer, j * 0.116, 0.077, 0.048, 0.091, 0.035, 0.091, brass);
    animated.push((s, g) => {
      const f = g.has(1) ? (g.reduce ? 1 : Pain.ease(Math.min(1, age(s, g.progress.printAt) / 0.65))) : 0;
      receipt.visible = f > 0;
      receipt.scale.y = f;
      receipt.position.y = 0.313 + 0.204 * f;
      drawer.position.z = 0.092 + 0.401 * f;
    });
    // MP_DUPLICATE. A visual link between the order in the kitchen,
    // the signed ledger in the office and the rail delivery in the yard.
    const ledger = at(root, -6.96, 2.067, -26.748);
    const daybook = canvasMap(896, 478, (c, w, h) => {
      c.fillStyle = '#f2ddb1';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#124d50';
      c.fillRect(0, 0, w, 101);
      c.fillStyle = '#fff6db';
      c.font = '900 68px Arial';
      c.fillText('TAGESABRECHNUNG', 36, 75, w - 72);
      for (const [i, text] of [
        '439   2 × Burger',
        '440   1 × Pommes',
        '441   4 × Burger',
        '441   4 × Burger',
      ].entries()) {
        const y = 175 + i * 86;
        if (i >= 2) {
          c.fillStyle = '#ecc176';
          c.fillRect(0, y - 59, w, 71);
        }
        c.fillStyle = i >= 2 ? '#882a22' : '#2b3c41';
        c.font = 'bold 55px monospace';
        c.fillText(text, 32, y);
        c.textAlign = 'right';
        c.fillText(['29.00', '6.00', '58.00', '58.00'][i], w - 38, y);
        c.textAlign = 'left';
        c.fillStyle = '#af8c67';
        c.fillRect(20, y + 12, w - 40, 3);
      }
      c.beginPath();
      c.ellipse(83, 391, 73, 81, -0.12, 0, 2 * pi);
      c.strokeStyle = '#bd3226';
      c.lineWidth = 8;
      c.stroke();
    });
    box(ledger, 0, 0, 0, 3.241, 1.799, 0.096, 0x624231).finish = 'oak';
    plane(ledger, daybook, 0, 0, 0.054, 3.072, 1.639);
    box(ledger, 0, 0.936, 0.065, 3.31, 0.107, 0.285, petrol);
    box(ledger, 0, 0.872, 0.142, 3.078, 0.039, 0.061, 0xffd687, true);
    const dispatch = canvasMap(512, 244, (c, w, h) => {
      c.fillStyle = '#ffe4ab';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#932c27';
      c.fillRect(0, 0, w, 65);
      c.fillStyle = '#fff5d3';
      c.font = '900 43px Arial';
      c.fillText('ABHOLUNG   441', 21, 49);
      c.fillStyle = '#202a38';
      c.font = '900 97px Arial';
      c.fillText('GLEIS 04', 21, 166, w - 40);
      c.fillStyle = '#922d23';
      c.font = 'bold 39px monospace';
      c.fillText('HOF   /   NORD', 25, 221);
    });
    const release = at(ledger, 0.854, 0.151, 0.08);
    release.rotation.z = 0.061;
    plane(release, dispatch, 0, 0, 0, 1.246, 0.594);
    oval(release, 0.02, 0.259, 0.01, 0.069, 0.07, 0.044, red);
    animated.push((s, g) => {
      // Pin the dispatch slip above the two matching lines.
      const ageOfPrint = age(s, g.progress.printAt);
      release.visible = g.has(1) && (g.reduce || ageOfPrint > 0.45);
      release.rotation.z = 0.061 + (!g.reduce && ageOfPrint < 1.4 ? 0.036 * Math.sin(13 * ageOfPrint) : 0);
    });

    // MP_RECEIVING. A shallow loading canopy is cantilevered from the
    // existing divider. The log, binder and pen follow the destructible
    // desk and the paper prop rather than floating when either is lost.
    const divider = m.blocks.find((b) => b.kind === 'wall' && b.x === 5.7 && b.z < -30);
    const bay = at(props[divider.id], 0, 0, 0, pi / 2);
    box(bay, 0, 2.494, 1.624, 4.156, 0.092, 3.26, petrol).finish = 'steel';
    for (const x of [-2.013, 2.013]) {
      box(bay, x, 2.429, 1.624, 0.119, 0.162, 3.26, nickel);
      box(bay, x, 2.243, 0.436, 0.091, 0.092, 0.742, nickel).rotation.x = -0.527;
    }
    box(bay, 0, 2.354, 1.264, 3.268, 0.037, 0.191, 0xffe7bc, true);
    box(bay, 0, 1.769, 0.142, 2.963, 0.794, 0.064, ink);
    plane(bay, dispatch, 0, 1.769, 0.186, 1.524, 0.727);
    for (const x of [-1.078, 1.078])
      for (let j = -1; j <= 1; j++) box(bay, x, 1.773 + j * 0.18, 0.19, 0.412, 0.064, 0.024, amber);
    label(bay, 'WARENANNAHME', 0, 1.625, -0.144, 3.565, 0.63, cream, petrol, pi);
    const book = m.items[3],
      paperDesk = props[book.mount],
      recipe = props[book.id];
    box(recipe, 0, 0.005, 0, 0.594, 0.018, 0.447, oxblood).finish = 'cloth';
    box(recipe, 0, 0.075, 0, 0.594, 0.017, 0.447, oxblood).finish = 'cloth';
    box(recipe, -0.285, 0.041, 0, 0.032, 0.074, 0.446, oxblood);
    const cover = at(recipe, 0, 0.086, 0);
    cover.rotation.x = -pi / 2;
    label(cover, 'REZEPTE', 0, 0, 0, 0.503, 0.134, cream, oxblood);
    box(paperDesk, 0.463, 0.859, -0.11, 0.313, 0.059, 0.479, cream).finish = 'carton';
    box(paperDesk, 0.461, 0.898, -0.299, 0.183, 0.02, 0.077, nickel);
    box(paperDesk, 0.518, 0.902, -0.064, 0.028, 0.027, 0.257, oxblood).rotation.y = -0.23;
    for (const s of [-1, 1]) {
      box(paperDesk, -0.492, 0.943, s * 0.119, 0.239, 0.219, 0.182, petrol);
      box(paperDesk, -0.492, 1.055, s * 0.119, 0.246, 0.029, 0.186, cream);
    }

    // Delivery returns fit under the canopy behind the existing bin and crate.
    box(root, -6.721, 3.58, -28.365, 4.39, 0.218, 2.6, petrol);
    box(root, -6.721, 3.448, -29.597, 4.41, 0.119, 0.142, brass);
    for (const x of [-8.64, -5.52])
      box(root, x, 3.954, -28.381, 0.057, 0.056, 2.636, shade).rotation.x = 0.32;
    const returns = byKind('box')[0],
      crates = props[returns.id];
    for (const y of [0.284, 0.867]) {
      box(crates, 0, y, 0, 1.381, 0.559, 1.381, petrol);
      for (const h of [-0.23, 0.108, 0.226]) box(crates, 0, y + h, 0, 1.407, 0.063, 1.407, mint);
      for (let i = -2; i <= 2; i++) box(crates, i * 0.246, y, 0.695, 0.079, 0.494, 0.025, shade);
    }
    for (const x of [-0.42, 0, 0.42])
      for (const z of [-0.416, 0, 0.416]) bar(crates, x, 1.238, z, 0.132, 0.163, 0.132, 0x2c4730);
    const awning = at(root, -6.77, 3.4, -29.619);
    for (let j = 0; j < 13; j++)
      box(awning, (j - 6) * 0.33, -0.193, 0, 0.33, 0.387, 0.041, j % 2 ? oxblood : cream);
    animated.push((s, g) => {
      const t = age(s, g.progress.printAt);
      awning.rotation.x = g.reduce || t > 3 ? 0 : 0.57 * Math.sin(8 * t) * Math.exp(-t);
    });
  };
})();
