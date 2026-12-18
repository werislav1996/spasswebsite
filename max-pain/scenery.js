'use strict';
(() => {
  const ink = 0x182634,
    steel = 0x607688,
    brass = 0xc99048,
    paper = 0xf7dfb3,
    berry = 0x8c3031,
    jade = 0x20706c,
    green = 0x78e3af,
    amber = 0xffbf51,
    oak = 0x704538,
    pi = Math.PI;

  // MP_LANDING_PROPS. Use the old footprints, damage rules and parent IDs.
  // The workbench still tips. The solvent bottle can fall off its edge.
  Pain.stairwellProp = ({ box, bar, group, label }, b, p, animated) => {
    const { w, h, d } = b;
    if (b.kind === 'sofa') {
      p.finish = 'oak';
      for (const x of [-1.32, 0, 1.32]) box(p, x, 0.23, 0, 0.124, 0.46, 0.9, ink);
      for (const z of [-0.36, 0, 0.36]) box(p, 0, 0.427, z, w, 0.11, 0.336, oak);
      for (const [x, weight, colour] of [
        [-1.02, 0.88, 0x967044],
        [0.015, 0.97, 0xad8151],
        [1.11, 0.68, 0x957356],
      ]) {
        const crate = group(p);
        crate.position.set(x, 0.482, 0);
        crate.finish = 'carton';
        box(crate, 0, 0.246, 0, weight, 0.488, 0.935, colour);
        box(crate, 0, 0.247, 0, 0.125, 0.497, 0.945, 0xd9b782);
        box(crate, 0.161, 0.247, 0.473, 0.25, 0.129, 0.016, paper);
        for (const a of [0.111, 0.19]) box(crate, a, 0.241, 0.484, 0.019, 0.07, 0.009, ink);
      }
      label(p, '4A  ·  FRAGIL', -1.04, 0.7, 0.491, 0.71, 0.165, berry, paper);
    } else if (b.kind === 'tv') {
      p.finish = 'steel';
      box(p, 0, h / 2, 0, w, h, d, ink);
      for (const side of [-1, 1]) {
        box(p, side * 0.34, 0.762, 0.302, 0.652, 1.416, 0.047, 0x557379);
        for (let j = 0; j < 5; j++) box(p, side * 0.34, 0.228 + j * 0.046, 0.327, 0.49, 0.02, 0.021, ink);
        box(p, side * 0.092, 0.716, 0.351, 0.049, 0.207, 0.055, brass);
      }
      label(p, '230 V', -0.34, 1.15, 0.334, 0.49, 0.196, ink, amber);
      const live = box(p, 0.312, 1.22, 0.34, 0.178, 0.062, 0.033, green, true);
      animated.push(() => (live.visible = !b.broken));
    } else if (b.kind === 'table') {
      for (const x of [-0.85, 0.85])
        for (const z of [-0.52, 0.52]) box(p, x, 0.4, z, 0.125, 0.8, 0.125, steel);
      box(p, 0, h - 0.072, 0, w, 0.144, d, 0x6e7979).finish = 'steel';
      for (const end of [-0.94, 0.94]) box(p, end, 0.808, 0, 0.105, 0.146, d + 0.012, brass);
      // The flat tools stay clipped into the top when the bench tips.
      box(p, -0.39, h + 0.004, 0.05, 0.76, 0.012, 0.76, ink).finish = 'rubber';
      for (let i = 0; i < 4; i++) {
        const x = -0.65 + i * 0.17;
        box(p, x, h + 0.025, 0.01, 0.032, 0.029, 0.456, steel);
        box(p, x, h + 0.026, 0.195, 0.062, 0.041, 0.178, i % 2 ? amber : berry);
      }
    } else {
      bar(p, 0, h * 0.43, 0, w, h * 0.86, d, 0x947144);
      bar(p, 0, h * 0.89, 0, w * 0.57, h * 0.22, d * 0.57, berry);
      bar(p, 0, h * 0.43, 0, w + 0.006, h * 0.34, d + 0.006, paper);
    }
  };

  Pain.pallet = ({ box }, p, b) => {
    const { w, h, d } = b;
    p.finish = 'oak';
    for (const z of [-1, 0, 1]) box(p, 0, 0.036, z * d * 0.367, w, 0.072, d * 0.249, oak);
    for (const x of [-1, 0, 1]) box(p, x * (w / 2 - 0.124), 0.128, 0, 0.215, 0.126, d, 0xa27649);
    for (let j = 0; j < 6; j++) box(p, 0, 0.221, ((j - 2.5) * d) / 6, w, 0.076, d / 6 - 0.012, 0xc09561);
    for (let j = 0; j < 3; j++)
      box(
        p,
        0,
        0.261 + ((h - 0.261) * (j + 0.5)) / 3,
        0,
        w - 0.052,
        (h - 0.267) / 3,
        d - 0.037,
        j % 2 ? ink : steel,
      ).finish = 'steel';
    for (const s of [-1, 1])
      box(p, s * w * 0.338, h / 2, 0, 0.081, h + 0.012, d + 0.019, amber).finish = 'enamel';
  };

  // A damped response uses world time. It never changes the physical prop.
  function disturbance(g, s, x, y, z, reach) {
    const beat = g.shock;
    if (!beat || g.reduce) return 0;
    const age = s - beat.time;
    if (age < 0 || age > 1.6) return 0;
    const strength = Math.max(0, 1 - Math.hypot(beat.x - x, beat.y - y, beat.z - z) / reach);
    return (x >= beat.x ? 1 : -1) * strength * Math.sin(age * 10) * Math.exp(-2.9 * age);
  }
  Pain.pendant = ({ group, bar, oval }, animated, x, y, z, drop, colour) => {
    const hook = group();
    hook.position.set(x, y, z);
    bar(hook, 0, -0.05, 0, 0.2, 0.1, 0.2, ink);
    bar(hook, 0, -drop / 2, 0, 0.035, drop, 0.035, ink);
    bar(hook, 0, -drop, 0, 0.99, 0.36, 0.99, colour, 0.28);
    bar(hook, 0, -drop - 0.195, 0, 1.02, 0.064, 1.02, brass);
    oval(hook, 0, -drop - 0.215, 0, 0.92, 0.104, 0.92, 0xffdf97, true);
    animated.push((s, g) => {
      hook.rotation.z = 0.29 * disturbance(g, s, x, y - drop, z, 4.25);
    });
  };
  // MP_WAYFINDING. The props share colour, numbers and movement with the
  // evidence they point to. Every update follows the simulation clock.
  Pain.scenery = (k, m, animated, canvasMap, props) => {
    const { group, box, bar, oval, label, root, plane } = k;
    const at = (parent, x, y, z, yaw = 0) => {
      const p = group(parent);
      p.position.set(x, y, z);
      p.rotation.y = yaw;
      return p;
    };
    const host = (n) => props[m.items[n].id];
    function plaque(p, title, x, y, z, w, h, colour = jade, fg = paper, angle = 0) {
      const sign = at(p, x, y, z, angle);
      box(sign, 0, 0, 0, w + 0.08, h + 0.07, 0.06, ink);
      return label(sign, title, 0, 0, 0.034, w, h, fg, colour);
    }
    // Fasteners, hinges and a cut-in vision panel sit on the existing wall.
    function entrance(p, staff) {
      p.finish = 'enamel';
      box(p, 0, 1.19, 0, 1.79, 2.38, 0.066, ink);
      box(p, 0, 1.17, 0.046, 1.665, 2.296, 0.046, staff ? jade : berry);
      box(p, 0, 1.56, 0.076, 1.35, 1.01, 0.038, brass);
      box(p, 0, 1.56, 0.099, 1.285, 0.951, 0.024, 0x304259).finish = 'glass';
      for (let i = 0; i < 9; i++)
        box(p, 0, 1.96 - i * 0.088, 0.13, 1.28, 0.032, 0.038, steel).rotation.x = -0.39;
      box(p, 0, 0.23, 0.084, 1.637, 0.33, 0.04, steel);
      box(p, 0, 0.945, 0.133, 1.437, 0.078, 0.079, brass);
      plaque(p, staff ? 'PERSONAL' : 'GESCHLOSSEN', 0, 1.54, 0.168, 1.19, 0.284, staff ? jade : berry);
    }
    if (m.theme === 'diner') {
      entrance(at(root, 0, 0, 1.945, pi), true);
      // A shuttered customer door just past the drinks machine.
      entrance(at(root, 8.89, 0, -14.17, -pi / 2), false);
      plaque(root, 'AUSGABE  ↑    ·    KASSE  →', -1.68, 2.78, -12.212, 3.04, 0.385, berry, paper, pi);
      // Both sides of one locked delivery hatch. Guests never need to pass
      // through it, and the fire door still gates the playable back yard.
      for (const dir of [-1, 1]) {
        const hatch = at(root, 6.77, 0, -25.8 + dir * 0.221, dir > 0 ? 0 : pi);
        box(hatch, 0, 1.406, 0, 3.41, 2.81, 0.068, ink);
        for (let i = 0; i < 14; i++)
          box(hatch, 0, 0.112 + i * 0.177, 0.061, 3.1, 0.166, 0.074, i % 2 ? 0x526576 : 0x5f7785).finish =
            'steel';
        box(hatch, 0, 0.102, 0.114, 3.15, 0.129, 0.062, brass);
        plaque(hatch, 'KÜHLWARE   ·   04', 0, 2.687, 0.076, 2.37, 0.34);
        for (const s of [-1, 1]) box(hatch, s * 1.59, 1.243, 0.139, 0.084, 2.486, 0.112, steel);
        box(hatch, 0, 0.85, 0.135, 0.568, 0.064, 0.075, ink);
      }
      // Suspend the till sign from the ceiling at the office entrance.
      for (const x of [-3.21, -2.21]) bar(root, x, 3.146, -22.422, 0.028, 1.409, 0.028, steel);
      plaque(root, 'KASSE  ←', -2.71, 2.285, -22.422, 1.41, 0.32, berry);
      const slip = at(root, 0.678, 1.51, -25.41);
      for (const x of [-0.895, 0.895]) box(slip, x, -0.157, -0.072, 0.039, 0.319, 0.103, ink);
      plaque(slip, '←   ABRECHNUNG', 0, 0, 0, 2.03, 0.29, jade);
      animated.push((s, g) => (slip.visible = g.has(4)));
    }
    if (m.theme === 'garage') {
      const plate = m.items[1].plate;
      const ticket = host(4);
      label(ticket, plate, 0, 0.095, 0.074, 0.362, 0.11, ink, paper);
      const pickup = box(ticket, 0, 0.204, 0.046, 0.42, 0.032, 0.076, amber, true);
      animated.push((s, g) => (pickup.visible = !g.has(4) && (g.reduce || Math.sin(s * 4) > -0.42)));
      // Courier code is also visible on the back doors when flanking.
      plaque(host(1), 'C 07  ·  ' + plate, 0, 0.63, -m.items[1].d / 2 - 0.096, 1.67, 0.265, ink, paper, pi);
    }
    if (m.theme === 'metro') {
      const brake = host(1);
      plaque(brake, 'ABFAHRT SPERREN', 0, 0.886, 0.448, 1.29, 0.238, berry);
      const lamp = box(brake, 0, 1.224, 0, 0.849, 0.05, 0.224, amber, true);
      const notice = at(root, 5.94, 2.44, -33.763);
      plaque(notice, '04   ·   HALT', 0, 0, 0, 2.65, 0.549, berry);
      animated.push((s, g) => {
        notice.visible = g.has(1);
        lamp.tint.setHex(g.has(1) ? 0xe43522 : amber);
      });
      // A brown string through the stamped lost-property slip.
      const key = host(2);
      const tag = at(key, 0.341, 0.022, 0.038, 0.26);
      box(tag, 0, 0, 0, 0.42, 0.023, 0.223, 0xb69568).finish = 'carton';
      label(tag, '307   ·   04', 0, 0.015, 0, 0.385, 0.135, ink, paper).rotation.x = -pi / 2;
      bar(tag, -0.163, 0.014, 0.002, 0.027, 0.028, 0.027, brass);
    }
    if (m.theme === 'hotel') {
      const reg = host(0);
      label(reg, 'T. KATER    307', 0.17, 0.099, 0.049, 0.41, 0.119, ink, paper).rotation.x = -pi / 2;
      const stubs = at(host(1), 0.101, 0.318, 0.171);
      for (const s of [-1, 1]) {
        const ticket = at(stubs, 0.141 * s, 0.027 * s, 0.078 - s * 0.016);
        ticket.rotation.z = s * 0.22;
        box(ticket, 0, 0, 0, 0.461, 0.166, 0.01, berry);
        label(ticket, 'ROTLICHT', 0, 0, 0.009, 0.42, 0.126, paper, berry);
      }
      animated.push((s, g) => {
        stubs.visible = g.has(1);
      });
    }
    if (m.theme === 'club') {
      const p = host(1);
      const meter = at(p, 0, 1.296, -0.314);
      box(meter, 0, 0, 0, 1.066, 0.462, 0.088, ink);
      const bars = Array.from({ length: 4 }, (_, i) => {
        const h = 0.093 + i * 0.061;
        return box(meter, (i - 1.5) * 0.239, 0.5 * h - 0.154, 0.055, 0.189, h, 0.031, amber, true);
      });
      plaque(p, 'FUNK   ·   4', 0, 0.477, 0.392, 0.981, 0.241, ink);
      animated.push((s, g) =>
        bars.forEach((bar, i) => {
          const complete = g.has(1) || g.linked;
          bar.tint.setHex(complete ? green : g.clubBeat === i + 1 ? (i === 3 ? 0xff508e : amber) : 0x333047);
        }),
      );
    }
    if (m.theme === 'park') {
      const route = at(root, 8.48, 1.61, -26.877);
      plaque(route, 'STANDBILD    ·    P3 WEST  ←', 0, 0, 0, 3.01, 0.399, jade);
      animated.push((s, g) => (route.visible = g.has(4)));
    }
    if (m.theme === 'dream') {
      // Martin recognises his flat in the ice, then sees the diner order
      // repeated where the light switches should be. Keep the path open.
      const print = canvasMap(480, 320, (c) => {
        c.fillStyle = '#291e39';
        c.fillRect(0, 0, 480, 320);
        c.fillStyle = '#c04142';
        c.beginPath();
        c.arc(295, 147, 111, 0, pi * 2);
        c.fill();
        c.fillStyle = '#ffdfaa';
        c.font = '900 53px Georgia';
        c.fillText('4B', 24, 78);
        c.fillStyle = '#120f22';
        for (let j = 0; j < 13; j++) c.fillRect(j * 42, 174 - Math.cos(j * 6.9) * 39, 42, 156);
        c.fillStyle = '#cbe1f4';
        c.font = 'bold 20px monospace';
        c.fillText('W I E D I K O N     07.42', 19, 297);
      });
      const memory = at(root, -2.57, 2.09, -12.53);
      memory.rotation.z = -0.12;
      box(memory, 0, 0, 0, 2.34, 1.67, 0.067, brass);
      plane(memory, print, 0, 0, 0.041, 2.2, 1.53);
      const slip = at(root, 2.53, 2.29, -31.29);
      box(slip, 0, 0, 0, 1.65, 2.52, 0.081, paper).finish = 'carton';
      plaque(slip, '441', 0, 0.46, 0.073, 1.25, 0.64, berry, paper);
      for (let j = 0; j < 6; j++)
        box(slip, 0, -j * 0.143 - 0.182, 0.071, j % 2 ? 0.93 : 1.21, 0.047, 0.035, ink);
      animated.push((s, g) => {
        slip.rotation.z = g.reduce || g.has(1) ? 0.17 : 0.17 + 0.064 * Math.sin(s * 1.42);
        memory.rotation.z = g.reduce || g.has(0) ? -0.12 : -0.12 - 0.068 * Math.sin(s);
      });
    }
    if (m.theme === 'depot') {
      const load = host(4);
      plaque(load, '17', 0, 0.41, 0.496, 0.52, 0.299, paper, ink);
      // Suspended over the customs aisle, clear of the moving belts.
      const rack = at(root, -7.36, 3.05, -53.12);
      for (const x of [-1.14, 1.14]) bar(rack, x, 0.97, 0, 0.031, 1.945, 0.031, steel);
      plaque(rack, 'ZOLL    ·    17', 0, 0, 0, 2.48, 0.51, ink);
      const strip = box(rack, 0, -0.326, 0, 2.45, 0.063, 0.089, amber, true);
      animated.push((s, g) => strip.tint.setHex(g.progress.trackClear ? green : g.has(4) ? amber : berry));
    }
    if (m.theme === 'office') {
      const signs = at(root, -5, 3.49, -34.749);
      plaque(signs, 'KONFERENZ   ↑   18', 0, 0, 0, 3.38, 0.439, ink);
      const light = box(host(1), 0, 3.36, 0.286, 2.33, 0.097, 0.11, amber, true);
      animated.push((s, g) => light.tint.setHex(g.linked || g.phase === 2 ? green : amber));
    }
    if (m.theme === 'roof') {
      const mast = host(2);
      // The repeaters are legible from both ends of the run, including
      // the blind side of the ventilation shafts.
      // One housing keeps each bank of LEDs clear of the side panels.
      box(mast, 0, 2.38, 0, 1.21, 0.462, 1.21, ink);
      for (const rotation of [0, -pi / 2, pi / 2]) {
        const frame = at(mast, 0, 2.38, 0, rotation);
        const leds = Array.from({ length: 3 }, (_, i) =>
          box(frame, (i - 1) * 0.372, 0, 0.627, 0.32, 0.317, 0.042, ink, true),
        );
        animated.push((s, g) =>
          leds.forEach((led, i) => {
            const single = g.linked;
            led.visible = !single || i === 1;
            led.scale.x = single ? 1.066 : 0.32;
            const fraction = (single ? 1 : 3) * g.sendProgress;
            const n = single ? 0 : i;
            led.tint.setHex(
              fraction >= n + 1 ? green : g.progress.waiting && fraction >= n ? amber : 0x3e5365,
            );
          }),
        );
      }
      for (const x of [-0.398, 0.398]) bar(mast, x, 2.064, 0.519, 0.038, 0.194, 0.038, steel);
      plaque(mast, 'KANAL  7', 0, 1.81, 0.519, 1.13, 0.318, ink);
    }
    if (m.theme === 'hq') {
      for (const n of [1, 4]) {
        const start = m.items[n],
          shade = n === 1 ? amber : 0x75dcfc;
        // Twin overhead conduits converge at the guard's charging rail.
        const h = n === 1 ? 3.88 : 4.19;
        const points = [
          [start.x, 1.21, start.z - 0.246],
          [start.x, h, start.z - 0.246],
          [start.x, h, -30.32],
          [n === 1 ? 0.18 : -0.18, h, -30.32],
          [n === 1 ? 0.18 : -0.18, h, -40.14],
        ];
        const wire = [];
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1],
            b = points[i];
          const dims = b.map((v, j) => Math.max(0.089, Math.abs(v - a[j]) + 0.052));
          const mid = b.map((v, j) => (a[j] + v) / 2);
          box(root, mid[0], mid[1] + 0.083, mid[2] - 0.07, ...dims, ink);
          wire.push(box(root, ...mid, ...dims, shade, true));
        }
        for (const z of [-32.32, -35.81, -39.34])
          bar(root, n === 1 ? 0.18 : -0.18, (h + 5) / 2, z, 0.043, 5 - h, 0.043, steel);
        const end = box(root, n === 1 ? 0.18 : -0.18, 3.43, -40.14, 0.251, 0.19, 0.385, shade, true);
        wire.push(end);

        plaque(host(n), n === 1 ? 'HAUPT   A' : 'WACHE   B', 0, 0.39, 0.406, 0.893, 0.237, ink, shade);
        animated.push((s, g) => {
          for (const part of wire) part.tint.setHex(g.has(n) ? 0x334354 : shade);
        });
      }
      box(root, 0, 3.74, -40.14, 1.42, 0.477, 0.51, ink);
      plaque(root, 'WACHDIENST', 0, 3.75, -39.86, 1.26, 0.314, berry);
    }
    const loose = m.blocks.filter(
      (b) => ['bottle', 'paper', 'papers', 'wrap'].includes(b.kind) && !b.fixture,
    );
    if (loose.length)
      animated.push((s, g) => {
        for (const b of loose) {
          if (b.gone || b.fall !== undefined) continue;
          const object = props[b.id],
            bottle = b.kind === 'bottle';
          const q = disturbance(g, s, b.x, b.y, b.z, bottle ? 2.16 : 2.94);
          object.rotation.z = q * (bottle ? 0.2 : 0.48);
          object.position.y += Math.abs(q) * (bottle ? 0.021 : 0.26);
        }
      });
  };
})();
