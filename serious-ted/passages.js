'use strict';
(() => {
  const amber = 0xe49334,
    brass = 0xe6ad51,
    iron = 0x394553,
    night = 0x172333,
    blue = 0x196278,
    cold = 0x87f4ff,
    ivory = 0xf7dcac,
    brick = 0xa64426,
    ash = 0x605349,
    bark = 0x60361f,
    oak = 0xac6936,
    pale = 0xeca962;
  const half = Math.PI / 2,
    sides = [-1, 1];
  // The static parts are baked into the district mesh with its terrain datum.
  // Keep only pieces that change with the encounter on their own pivots.
  function passages(scene, map, b, material, animate, random) {
    const id = map.m.id,
      state = map.state;
    const ground = (x, z) => map.height(x, z, true) - map.datum(z);
    const phase = (t, when, speed = 1) => (when == null ? 0 : ST.clamp((t - when) * speed, 0, 1));
    function moving(x, y, z, build, tick) {
      const geo = ST.batch(true);
      build(geo);
      const o = new THREE.Mesh(geo.build(), material);
      scene.add(o);
      o.position.set(x, y, z);
      return animate(o, tick);
    }
    function seam(color, x, z, u, v, width, y = 0.056) {
      const ax = (x + u) / 2,
        az = (z + v) / 2,
        length = Math.hypot(x - u, z - v);
      b.box(
        color,
        ax,
        ground(ax, az) + y,
        az,
        width,
        0.022,
        length,
        Math.atan2(ground(x, z) - ground(u, v), length),
        Math.atan2(u - x, v - z),
      );
    }
    // Scuffs follow the actual direction through a doorway. No decorative prop
    // occupies the central dodge lane.
    function ruts(x, z, u, v, spacing, color, wide) {
      const n = Math.ceil(Math.hypot(x - u, z - v) / 1.6);
      for (const s of sides)
        for (let j = 0; j < n; j++) {
          const f = j / n,
            next = (j + 0.82) / n;
          const a = x + s * spacing + (u - x) * f + Math.sin(4 * f),
            c = z + (v - z) * f;
          seam(
            j % 4 === 1 ? ash : color,
            a,
            c,
            x + s * spacing + (u - x) * next + Math.sin(4 * next),
            z + (v - z) * next,
            wide * (0.7 + random() * 0.44),
            0.047,
          );
          if (j % 4 === 2) b.box(color, a + 0.2, ground(a, c) + 0.058, c, 0.71, 0.028, 0.12, 0, 0.38 * s);
        }
    }
    function chips(x, z, n, color, range = 4) {
      for (let j = 0; j < n; j++) {
        const u = x + (random() - 0.5) * range,
          v = z + (random() - 0.5) * range;
        if (!map.legal(u, v, 0.12, 3, true)) continue;
        const w = 0.13 + random() * 0.67;
        b.rock(j % 4 ? color : ash, u, ground(u, v) + 0.032, v, w, 0.07 + random() * 0.23, w * 1.4, 0, random() * 6);
      }
    }
    function farm() {
      const roof = map.canopies.find((r) => r.workshop);
      const { x, z, w, d } = roof;
      for (const s of sides) {
        const u = x + s * 10.9;
        b.box(bark, u, 5, z, 1.15, 10, d);
        for (let j = 0; j < 22; j++) {
          const v = z + j - 10.5;
          b.box([0x963820, 0xb1522a, 0x893121, 0xb34828][j % 4], u, 5, v, 1.23, 9.8, 0.956);
          if (!(j % 3)) b.box(oak, u - s * 0.65, 5, v, 0.16, 10, 0.24);
        }
        for (const y of [0.42, 4.6, 9.5]) b.box(oak, u, y, z, 1.55, 0.44, d + 0.29);
        for (let j = -2; j <= 2; j++) {
          const v = z + j * 5.33;
          b.box(pale, u, 5, v, 1.7, 10, 0.42);
          b.box(oak, x + s * 8.1, 8.61, v, 5.21, 0.54, 0.42, 0, 0, s * -0.54);
          b.box(bark, x, 10.2, v, w, 0.62, 0.73);
        }
        b.box(0x59342a, x + s * 5.95, 12.14, z, 12.86, 0.69, d + 2.4, 0, 0, -s * 0.32);
        for (let j = 0; j < 15; j++)
          b.box(j % 3 ? brick : 0x7b2b1b, x + s * 5.95, 12.54, z + (j - 7) * 1.6, 13, 0.2, 1.54, 0, 0, -s * 0.32);
        b.box(bark, x, 9, z + s * 10.91, 19, 3.26, 0.48);
        for (let j = -5; j <= 5; j++) b.box(oak, x + j * 1.8, 10.1, z + s * 10.85, 1.76, 7.2 - Math.abs(j) * 1.1, 0.37);
        for (const a of sides) b.box(pale, x + a * 8.65, 4.32, z + s * 11.04, 0.76, 8.64, 0.65);
        for (const j of [-1, 1]) {
          b.tube(iron, x + s * 4, 8.75, z + j * 4, 0.07, 2.5, 0.07);
          b.tube(iron, x + s * 4, 7.48, z + j * 4, 1.14, 0.33, 1.14);
          b.orb(0xffdd88, x + s * 4, 7.27, z + j * 4, 0.84, 0.52, 0.84);
        }
      }
      const a = map.blocks.find((o) => o.site === 'bench');
      b.box(ash, a.x, 0.6, z, 2.9, 1.16, 5.92);
      b.box(pale, a.x, 1.19, z, 3, 0.17, 6.05);
      for (let j = -2; j <= 2; j++) {
        b.box(bark, a.x + 1.46, 0.75, z + 1.14 * j, 0.1, 0.54, 1.06);
        b.box(iron, a.x + 1.53, 0.82, z + 1.14 * j, 0.12, 0.08, 0.56);
        b.box(iron, a.x - 1.42, 2.55, z + 1.14 * j, 0.16, 1.13, 0.13, 0, 0, 0);
        b.ring(iron, a.x - 1.42, 3.17, z + 1.14 * j, 0.42, 0.42, 0.28, 0, half);
        b.box(j % 2 ? brick : amber, a.x - 1.4, 2.17, z + 1.14 * j, 0.17, 0.47, 0.16);
      }
      for (const dz of [-2.5, 2.3]) {
        b.tube(brick, a.x, 1.65, z + dz, 0.56, 0.81, 0.56);
        b.tube(iron, a.x, 2.13, z + dz, 0.25, 0.16, 0.25);
      }
      for (const c of map.centres) {
        for (const o of map.blocks.filter((o) => o.i === c.i && ['pod', 'wreck', 'tractor', 'well'].includes(o.site)))
          chips(o.x, o.z + o.d * 0.5, 18, oak, 7);
      }
      ruts(4, 35, 24, -53, 1.4, 0x755136, 0.45);
      ruts(22, -92, 6, -144, 1.18, 0x715030, 0.39);
      ruts(6, -167, 26, -232, 1.18, 0x795135, 0.4);
      ruts(20, -276, 1, -345, 1.58, 0x5e4930, 0.45);
      // Two independent leaves come loose as the herd reaches the pasture.
      for (const [x, z, s] of [
        [27, -172, -1],
        [63, -181, 1],
      ]) {
        moving(
          x,
          0.21,
          z,
          (q) => {
            for (const y of [0.54, 1.33, 2.12]) q.box(oak, s * 6, y, 0, 12.3, 0.32, 0.29);
            for (let j = 0; j < 5; j++) q.box(pale, s * j * 3, 1.38, 0, 0.45, 2.8, 0.42);
            q.box(bark, s * 6, 1.3, 0.2, 12, 0.25, 0.22, 0, 0, 0.14 * s);
          },
          (o, t) => {
            const u = phase(t, state.herd, 1.17);
            o.rotation.x = u * 1.52;
            o.rotation.y = s * u * 0.54;
            o.position.y = 0.21 + (1 - u) * u * 8;
            o.position.z = z + u * 6;
          },
        );
        for (let j = 0; j < 11; j++)
          b.box(
            j % 2 ? oak : bark,
            x + s * random() * 10,
            0.15,
            z + 6 + random() * 6,
            1 + random() * 2.4,
            0.18,
            0.34,
            0,
            random() * 3,
          );
      }
    }
    function valley() {
      const a = map.links[1],
        path = map.floors.find((o) => o.bypass && o.link === 2);
      // A split masonry channel and a broken lip spill into the lower crossing.
      for (const s of sides) {
        for (let j = -2; j <= 2; j++) {
          const v = a.z + j * 6.25;
          b.box(0x90724f, a.x + s * 5.16, 1.57, v, 0.92, 3.1, 5.98);
          b.box(0xc8a877, a.x + s * 5.16, 3.22, v, 1.26, 0.3, 6.02);
          b.box(0x4b7773, a.x + s * 5.16, 2.76, v, 1.07, 0.33, 5.97);
        }
        for (let j = -6; j <= 6; j++)
          b.box(
            j % 2 ? 0x555544 : 0x99906f,
            path.x + s * 5.49,
            0.11,
            path.z + j * 2.26,
            0.97,
            0.34,
            2.13,
            0,
            random() * 0.2,
          );
      }
      for (const c of map.centres) {
        const edge = c.x + c.w * 0.5;
        for (let j = 0; j < 12; j++) {
          const z = c.z + 18 - j * 3.4;
          b.rock(0x768476, edge + 5, 4, z, 9, 11 + random() * 12, 7);
          b.rock(0x315744, edge + 2, 7, z, 4, 3.5, 4);
        }
        for (const o of map.blocks.filter((o) => o.i === c.i && o.site === 'pillar'))
          chips(o.x, o.z + o.d / 2, 20, 0xb0a67b, 7);
      }
      const x = path.x + 6.5,
        z = path.z;
      b.box(0x71614a, x + 2.25, 8, z, 4.4, 16, 14);
      b.box(0x3e6e60, x, 15.5, z, 6, 0.78, 15);
      for (let j = 0; j < 3; j++)
        moving(
          x - j * 0.75,
          15,
          z,
          (q) => {
            for (let k = 0; k < 11; k++) {
              q.box(
                j === 2 ? 0xb2efe2 : 0x378f9f,
                0,
                -7.64,
                k - 5,
                0.78,
                14.64 + random() * 2.1,
                0.95,
                0.049,
                0,
                -0.06,
              );
              q.box(0x92d3cc, -0.39, -3.6 - random() * 7, k - 5, 0.15, 2 + random() * 4, 0.27);
            }
          },
          (o, t) => {
            const level = 1 - phase(t, map.activated[1], 0.55);
            o.position.x = x - (0.6 + 1.7 * j) * level + 0.1 * Math.cos(7 * t + j);
            o.scale.set(0.12 + 0.95 * level, 0.94 + 0.07 * Math.sin(6 * t + j), 0.66 + 0.34 * level);
          },
        );
    }
    function tomb() {
      // The carved gates use the same sill and clear width as the projectile shells.
      for (const a of map.links) {
        const z = a.z + a.d / 2 - 2;
        moving(
          a.x,
          0,
          z,
          (q) => {
            q.box(0x794621, 0, 2.5, 0, a.w, 5, 0.42);
            for (const s of sides)
              for (let j = 0; j < 5; j++) {
                const x = (s * (j + 0.5) * a.w) / 10;
                q.box(j % 2 ? 0xbb8954 : 0xad7242, x, 2.53, 0.21, a.w / 10 - 0.045, 4.87, 0.24);
                q.box(blue, x, 2.55, 0.39, 0.24, 3.31, 0.12);
                q.gem(brass, x, 2.6, 0.51, 0.68, 1.16, 0.14);
              }
            for (const y of [0.46, 4.55]) {
              q.box(blue, 0, y, 0.36, a.w, 0.64, 0.14);
              q.box(brass, 0, y, 0.47, a.w, 0.15, 0.15);
            }
            q.tube(night, 0, 2.5, 0.56, 4.38, 0.32, 4.38, half);
            q.ring(brass, 0, 2.5, 0.8, 4.2, 4.2, 0.52);
            q.tube(brass, 0, 2.5, 0.82, 1.74, 0.41, 1.74, half);
            for (let j = 0; j < 12; j++) {
              const ang = (j * Math.PI) / 6;
              q.gem(amber, Math.sin(ang) * 1.43, 2.5 + Math.cos(ang) * 1.43, 0.85, 0.32, 0.78, 0.24, 0, 0, -ang);
            }
          },
          (o, t) => {
            const at = state.opening[a.link];
            const u = state.cleared < a.link ? 0 : at == null ? 1 : phase(t, at, 1.22);
            o.position.y = 10 * u * (2 - u);
          },
        );
        for (let i = 0; i < 19; i++) {
          const v = a.z + ((i - 9) * (a.d - 5)) / 19;
          const delta = (map.datum(v - 1) - map.datum(v + 1)) / 2;
          b.box(i % 5 ? 0xbe8651 : 0x976342, a.x, 0.056, v, a.w - 1, 0.09, 1.24, Math.atan(delta));
          for (const s of sides) b.box(brass, a.x + s * 7.9, 0.13, v, 0.32, 0.12, 1.82);
        }
      }
      for (const a of map.blocks.filter((a) => a.site === 'relief')) {
        const { x, z, w, d, h } = a;
        b.box(0x98633b, x, h / 2, z, w, h, d);
        b.box(brass, x, h - 0.18, z, w + 0.21, 0.24, d + 0.22);
        b.box(blue, x, h * 0.47, z, w + 0.04, h * 0.69, d + 0.06);
        for (const s of sides)
          for (let i = -2; i <= 2; i++) {
            b.gem(i % 2 ? ivory : brass, x + s * w * 0.52, h * 0.53, z + 1.5 * i, 0.28, 1.68, 0.87);
            b.box(brass, x + s * w * 0.52, h * 0.38, z + 1.5 * i, 0.24, 0.12, 1.08);
          }
        chips(x - w * 0.61, z, 15, 0xbd8d58, 9);
      }
      for (const c of map.centres) {
        for (const s of sides) {
          const u = c.x + s * (c.i === 1 ? 9 : 7);
          for (let i = -6; i <= 6; i++) {
            const v = c.z + 7.75 * i;
            b.box(0x965b37, u, 0.035, v, 0.85, 0.039, 7.69);
            b.box(i % 3 ? brass : blue, u, 0.071, v, 0.5, 0.038, 7.34);
            b.box(0xefbc69, u, 0.101, v, 1.49, 0.062, 1.49, 0, 0.785);
            if (random() < 0.5) chips(u, v, 5, 0xc69755);
          }
        }
      }
      for (const [x, z] of [
        [-77, -164],
        [-77, -213],
        [-68, -223],
      ])
        chips(x, z, 18, 0xcf904c, 6);
      for (let j = 0; j < 21; j++) {
        const z = -168 - j * 2.28;
        for (const s of sides) {
          const x = -79 + s * 5;
          b.box(j % 6 ? 0xdfad64 : blue, x, ground(x, z) + 0.104, z, 1.22, 0.087, 1.02, 0, 0.75);
        }
      }
      // The inlaid paired tracks run from the actual seal to the lever ahead.
      const [key, exit] = ST.scripts[2][1],
        c = map.centres[1];
      for (const s of sides) {
        const startX = c.x + key.x + s * 0.68,
          startZ = c.z + key.z;
        const dx = exit.x - key.x,
          dz = exit.z - key.z;
        seam(blue, startX, startZ, startX + dx, startZ + dz, 0.74, 0.087);
        seam(brass, startX, startZ, startX + dx, startZ + dz, 0.34, 0.106);
        moving(
          startX,
          0.18,
          startZ,
          (q) => {
            for (let j = 0; j < 6; j++)
              q.gem(j === 0 ? ivory : cold, -dx * j * 0.026, 0.05, -dz * j * 0.026, 0.62 - j * 0.06, 0.32, 0.52);
          },
          (o, t) => {
            o.visible = state.seal != null && map.activated[1] == null;
            const f = ((t - (state.seal ?? 0)) * 0.69) % 1;
            o.position.x = startX + f * dx;
            o.position.z = startZ + f * dz;
          },
        );
        const gen = map.centres[2];
        // Feed lines from the two flanking towers meet at the generator.
        seam(blue, gen.x, gen.z - 31, gen.x + s * 30, gen.z - 20, 1.24, 0.085);
        seam(cold, gen.x, gen.z - 31, gen.x + s * 30, gen.z - 20, 0.34, 0.104);
      }
    }

    function diner() {
      const lane = map.floors.find((o) => o.bypass);
      ruts(11, -55, 11, -96, 2.6, 0x5c5855, 0.49);
      b.box(iron, lane.x, 6, -61.2, 11.5, 2.4, 0.37);
      for (const s of sides) {
        b.box(iron, lane.x + s * 5.5, 3.2, -61.2, 0.24, 6.4, 0.37);
        b.box(brass, lane.x + s * 4.2, 0.109, lane.z, 0.21, 0.036, lane.d);
      }
      for (const a of map.blocks.filter((a) => a.site === 'mall' || a.site === 'ruin' || a.diner)) {
        const z = a.z + a.d * 0.5 + 0.15;
        b.box(ash, a.x, 4.8, z, a.w * 0.91, 1.67, 0.37);
        for (let j = 0; j < 13; j++) {
          const x = a.x + ((j - 6) * a.w) / 14;
          b.box(j % 3 ? 0x473732 : night, x, 5 + random() * 0.52, z + 0.21, a.w / 15, random() * 1.8 + 0.62, 0.14);
        }
        b.box(brick, a.x, 4, z + 0.53, a.w * 0.88, 0.26, 1.26, 0.14);
        chips(a.x, z, 18, brick, 10);
      }
      const { x, z } = map.centres[1];
      // Shutters above the two sides of the cold room release in sequence.
      b.box(iron, x, 6.6, z - 5, 13, 2.46, 0.6);
      for (const s of sides) {
        b.box(cold, x + s * 5.8, 6.7, z - 4.6, 0.56, 2.03, 0.19);
        for (const u of [4, 12]) {
          b.tube(iron, x + s * u, 9.2, z - 5, 0.27, 4.4, 0.27);
          b.tube(amber, x + s * u, 8.28, z - 5, 0.33, 0.5, 0.33);
        }
        b.box(iron, x + s * 12.88, 5.03, z - 5, 0.53, 4.35, 0.68);
        b.box(cold, x + s * 12.88, 5.03, z - 4.62, 0.24, 3.82, 0.12);
        b.box(iron, x + s * 9.5, 6.9, z - 5, 6.9, 1.34, 0.8);
        moving(
          x + s * 9.5,
          6.3,
          z - 5,
          (q) => {
            for (let j = 0; j < 9; j++)
              q.box(j === 8 ? amber : j % 2 ? 0x837c76 : 0xb0beba, 0, -0.34 * j, 0, 6.1, 0.323, 0.28);
          },
          (o, t) => {
            const task = map.activeTask;
            const u =
              task?.kind === 'guard' && task.started
                ? phase(map.clock, task.until - 19 - (s + 1) * 0.75, 1)
                : state.cleared > 1
                  ? 1
                  : 0;
            o.position.y = 6.3 + 3 * u + 0.06 * Math.sin(t * 33) * u * (1 - u) * 4;
          },
        );
      }
      for (let j = 0; j < 11; j++) {
        b.box(j % 2 ? cold : 0x477a88, x - 5 + j, 0.044, z - 4.9, 0.84, 0.057, 1.8);
        b.box(j % 2 ? ivory : brick, 22 - 5 + j, 0.08, -320, 0.93, 0.05, 2.05);
      }
    }
    function shelter() {
      const roof = map.canopies.find((r) => r.span);
      const { x, z, w, d, base: h } = roof;
      const alpine = id === 4,
        deck = alpine ? 0x78746c : iron,
        edge = alpine ? 0xdce6ed : cold;
      b.box(deck, x, h + 0.9, z, w, 1.8, d);
      b.box(edge, x, h + 1.65, z, w + 0.28, 0.43, d + 0.27);
      for (const s of sides) {
        b.box(deck, x + s * w * 0.485, h - 0.23, z, 0.69, 0.78, d);
        for (let j = -2; j <= 2; j++) {
          const v = z + j * (d - 1) * 0.25,
            u = x + s * w * 0.48;
          b.box(deck, u, h * 0.5, v, 0.79, h, 1.31);
          b.box(alpine ? ash : blue, u - s * 0.93, h - 1.07, v, 0.71, 3.8, 1.23, 0, 0, -s * 0.75);
          b.box(edge, u, h - 0.62, v, 1.08, 0.17, 1.46);
          b.box(alpine ? brick : amber, u, 1.3, v, 0.91, 0.7, 1.39);
          b.box(edge, u, 1.73, v, 0.93, 0.17, 1.44);
          if (s === 1) b.box(alpine ? 0x4d5458 : night, x, h - 0.081, v, w, 0.35, 0.87);
        }
        b.box(alpine ? brick : cold, x + s * 3.93, 0.108, z, 0.13, 0.048, d);
      }
    }
    function alps() {
      shelter();
      for (const c of map.centres) {
        for (let j = 0; j < 13; j++) {
          let x = c.x + (random() - 0.5) * c.w * 0.76,
            z = c.z + 37 - random() * 68;
          for (let k = 0; k < 5; k++) {
            const u = x + (random() - 0.5) * 6,
              v = z - 1 - random() * 3.4;
            seam(0x467182, x, z, u, v, 0.06 + 0.057 * random());
            seam(0xc8f7ff, x + 0.127, z, u + 0.12, v, 0.081, 0.064);
            if (k === 2) seam(0x76a3b8, u, v, u + 4, v - 0.54, 0.089);
            x = u;
            z = v;
          }
        }
        for (const a of map.blocks.filter((a) => a.i === c.i && a.site === 'cliff'))
          chips(a.x, a.z + a.d * 0.55, 18, 0xc4eaff, 9);
      }
      const a = map.links[0];
      moving(
        a.x,
        19,
        a.z,
        (q) => {
          for (let j = 0; j < 20; j++) {
            const v = (j - 9.5) * 2.6;
            q.box(night, 0, 3.1 * (v / 26) ** 2, v, 0.16, 0.18, 2.78, (-0.238 * v) / 26);
          }
          q.box(iron, 0, -1.41, 0, 0.26, 3, 0.26);
          q.box(brick, 0, -4.5, 0, 4, 3.56, 5);
          q.box(0x296375, 0, -4.1, 0, 4.12, 1.72, 5.12);
          q.box(0xe9eced, 0, -2.69, 0, 4.26, 0.23, 5.19);
        },
        (o, t) => {
          o.rotation.z = 0.07 * Math.sin(1.52 * t);
          o.position.z = a.z - 18 * phase(t, map.activated[0], 0.067);
        },
      );
    }
    function jungle() {
      for (const sill of map.floors.filter((a) => a.sluice !== undefined)) {
        const { x, z, w, d } = sill;
        moving(
          x,
          0,
          z,
          (q) => {
            q.box(0x575946, 0, -0.85, 0, w, 1.69, d);
            const n = Math.ceil(w / 2.72);
            for (let j = 0; j < n; j++) {
              const u = -w / 2 + ((j + 0.5) * w) / n;
              q.box(j % 3 ? 0x87907a : 0x748371, u, -0.07, 0, w / n - 0.029, 0.23, d);
              for (const s of sides)
                q.box(j % 3 ? 0x527345 : 0x8fc7b1, u, 0.043, s * (d / 2 - 0.71), w / n, 0.13, 1.07);
            }
            for (const s of sides) q.box(0x77cab0, 0, 0.081, s * d * 0.26, w, 0.05, 0.18);
          },
          (o) => {
            o.visible = state.defended.includes(sill.sluice);
          },
        );
      }
      for (const a of map.floors.filter((a) => !a.link && a.sluice === undefined && a.d > 34)) {
        for (const s of sides) {
          b.box(0x485946, a.x + s * a.w * 0.5, -1.32, a.z, 0.13, 2.49, a.d);
          b.box(0x98ac83, a.x + s * (a.w * 0.5 + 0.04), -0.31, a.z, 0.15, 0.19, a.d);
          for (let j = 0; j < 12; j++) {
            const h = 0.41 + random() * 1.32;
            b.box(
              j % 3 ? 0x426838 : 0x84964e,
              a.x + s * (a.w * 0.5 + 0.1),
              -0.5 * h,
              a.z + (random() - 0.5) * a.d,
              0.21,
              h,
              0.7 + random(),
            );
          }
        }
      }
      for (const a of map.blocks.filter((a) => a.site === 'broken')) chips(a.x, a.z + a.d / 2, 23, 0x81925b, 11);
    }
    function factory() {
      for (const c of map.centres) {
        const u = c.x + (c.i === 1 ? -17 : 14);
        // Steam escapes at the coupling, away from the centre of the conveyor.
        for (const v of [-25, 15]) {
          const z = c.z + v;
          b.tube(iron, u, 4.5, z, 1.08, 10, 1.08);
          b.tube(0xa5522e, u - 1.44, 4, z, 0.96, 3.31, 0.96, 0, 0, half);
          b.tube(brass, u - 3.05, 4, z, 1.18, 0.45, 1.18, 0, 0, half);
          for (const y of [1, 3.3, 4.7, 8.6]) b.tube(brass, u, y, z, 1.35, 0.3, 1.35);
        }
        for (const s of sides) {
          b.box(iron, c.x + s * 9.7, 0.071, c.z - 5, 0.46, 0.092, 82);
          for (let j = -9; j <= 9; j++)
            b.box(j % 2 ? 0xcbb089 : brass, c.x + s * 9.7, 0.136, c.z - 5 + j * 4.2, 0.44, 0.028, 1.65);
        }
      }
      const c = map.centres[1];
      for (let j = 0; j < 7; j++) {
        const z = c.z + 30 - 12 * j;
        for (const s of sides)
          for (let k = 0; k < 6; k++)
            b.box(k % 2 ? amber : night, c.x + s * (7.9 + 0.56 * k), 0.073, z, 0.46, 0.065, 5.3, 0, 0.24 * s);
        moving(
          c.x,
          4.7,
          z,
          (q) => {
            for (const s of sides) {
              q.orb(0xff3913, 10 * s, 0, 0, 0.95, 0.95, 0.95);
              q.box(0xff4313, 0, -4.51, s * 2.5, 19, 0.16, 0.19);
            }
          },
          (o) => {
            const task = map.activeTask;
            const until = task?.kind === 'escape' && task.leg !== 2 ? ST.pressTime(task, j) - map.clock : Infinity;
            o.visible = until < 1.1 && until > -0.29 && (until < 0.31 || Math.cos(until * 27) > 0.08);
          },
        );
      }
    }
    function carrier() {
      shelter();
      const a = map.links[1];
      for (let j = -4; j <= 4; j++) {
        const v = a.z + j * 4;
        b.box(night, a.x, -0.19, v, a.w, 0.48, 0.4);
        for (const s of sides) {
          b.box(cold, a.x + s * 6.34, 0.105, v, 0.31, 0.12, 2.55);
          b.box(blue, a.x + s * 4.5, -4.5, v, 0.82, 0.74, 12.1, 0, 0.78 * s);
        }
      }
      for (const c of map.centres.slice(0, 2)) {
        for (const s of sides) {
          const x = c.x + s * 18;
          moving(
            x,
            0,
            c.z,
            (q) => {
              for (let j = 0; j < 18; j++) {
                const u = (random() - 0.5) * 12,
                  v = (random() - 0.5) * 52;
                q.rock(j % 4 ? iron : 0x77e9fa, u, 0.19, v, 0.27 + random() * 0.61, 0.44, 1.15, random(), 0, random());
              }
            },
            (o, t) => {
              const f = phase(t, map.activated[0], 0.23);
              o.position.y = f * (7.8 + Math.sin(t * 1.5 + s));
              o.rotation.x = 0.19 * f * Math.sin(t * 0.76 + s);
              o.rotation.y = 0.12 * f * t * s;
            },
          );
        }
      }
      const c = map.centres[2];
      for (const s of sides) {
        const x = c.x + s * 67,
          z = c.z - 56;
        b.box(night, x, 12, z - 1, 35, 28, 1.3);
        for (const j of sides) {
          b.box(iron, x + 17 * j, 12, z, 3, 27, 4);
          b.box(cold, x + 15.3 * j, 12, z + 2.07, 0.63, 23, 0.43);
          moving(
            x + j * 7.32,
            11.7,
            z,
            (q) => {
              q.box(iron, 0, 0, 0, 14.6, 23, 0.87);
              for (let k = -3; k <= 3; k++) {
                q.box(night, 0, k * 3, 0, 14.24, 2.19, 1.18);
                q.box(k === 0 ? amber : blue, 0, k * 3, 0.63, 12.33, 0.67, 0.19);
              }
            },
            (o, t) => {
              o.position.x =
                x +
                j * (7.32 + 13.91 * phase(t, state.hangar == null ? null : state.hangar + (s === 1 ? 0.9 : 0), 0.48));
            },
          );
        }
        b.box(iron, x, 24, z, 36, 2.8, 3);
        b.box(0xd75b28, x, 24, z + 1.5, 29, 0.64, 0.27);
      }
    }
    [farm, valley, tomb, diner, alps, jungle, factory, carrier][id]();
    // Paint the actual threshold of every crossing, including service lanes.
    // Dark edging keeps the inlays legible on snow and sand. Use the existing
    // district batch and the local gradient instead of adding decal meshes.
    for (const a of map.floors) {
      if (!a.link) continue;
      const z = a.z + a.d / 2 - 2;
      const alternate = a.bypass || (a.link === 2 && map.runways[1] === a);
      const paint = alternate ? cold : [pale, ivory, brass, amber, 0xff8036, brass, amber, 0xff7749][id];
      for (const s of sides) {
        for (let i = 0; i < 2; i++) {
          const x = a.x + s * 1.75, v = z + 3 + i * 1.75;
          seam(night, a.x, v, x, v + 1.06, 0.79, 0.112);
          seam(paint, a.x, v, x, v + 1.06, 0.42, 0.134);
        }
      }
    }
  }
  ST.passages = passages;
})();
