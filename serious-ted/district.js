'use strict';
(() => {
  const T = THREE,
    pi = Math.PI,
    stone = 0xc68e56,
    ivory = 0xe2bb83,
    blue = 0x14415a,
    brass = 0xd39438,
    iron = 0x3d4b56,
    dark = 0x1c222e,
    light = 0x74e5ed,
    rust = 0x923820;
  function district(scene, map, b, mat, animate, rand, helpers) {
    const { chalet, tower, statue, column } = helpers,
      id = map.m.id;
    const steel = id === 3 || id >= 6;
    const masonry =
      id === 5 ? 0x667445 : id === 4 ? 0x7c8786 : id === 0 ? 0xae8255 : id === 7 ? 0x363150 : steel ? iron : stone;
    function moving(build, x, y, z, tick) {
      const batch = ST.batch();
      build(batch);
      const mesh = new T.Mesh(batch.build(), mat);
      scene.add(mesh);
      mesh.position.set(x, y, z);
      animate(mesh, tick);
      return mesh;
    }
    function solar(x, y, z, r) {
      b.bevel(blue, x, y, z, 2.43 * r, 2.43 * r, 0.3);
      b.rim(brass, x, y, z + 0.21, 2.27 * r, 2.27 * r, 1.19 * r);
      b.bevel(brass, x, y, z + 0.28, r * 0.86, r * 0.86, 0.29);
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8;
        b.gem(
          i % 2 ? ivory : brass,
          x + Math.sin(a) * r * 0.723,
          y + Math.cos(a) * r * 0.723,
          z + 0.32,
          0.144 * r,
          r * (i % 2 ? 0.28 : 0.477),
          0.21,
          0,
          0,
          -a,
        );
      }
      // Bent bronze ears above the sun disc are the seal of the city.
      for (const s of [-1, 1])
        b.fin(brass, x + s * 0.292 * r, y + 0.39 * r, z + 0.37, 0.32 * r, 0.32 * r, 0.51 * r, -1.51, 0, -s * 0.334);
    }
    function palm(x, z, h) {
      const trunk = ST.batch(true);
      for (let j = 0; j < 11; j++)
        trunk.drum(
          j % 2 ? 0x85542e : 0x634320,
          Math.sin(j * 0.185) * 0.69,
          (j * h) / 11,
          0,
          h * (0.087 - j * 0.0027),
          h * 0.111,
          h * 0.077,
          0,
          0,
          -0.095,
        );
      const tree = new T.Mesh(trunk.build(), mat);
      scene.add(tree);
      tree.position.set(x, map.datum(z), z);
      moving(
        (leaves) => {
          for (let k = 0; k < 13; k++) {
            const a = k * 2.39996,
              len = h * (0.36 + rand() * 0.26),
              c = [0x45662c, 0x254c28, 0x6b8232, 0x2a6738][k % 4];
            for (let j = 0; j < 5; j++) {
              const q = (j + 0.5) / 5,
                d = len * q;
              const y = h * (0.182 * Math.sin(q * 3.2) - (0.033 + 0.054 * (k % 4)) * q);
              leaves.fin(
                c,
                Math.sin(a) * d,
                y,
                Math.cos(a) * d,
                (1.3 - q) * h * 0.114,
                h * 0.027,
                len * 0.373,
                -0.57 * Math.cos(q * 3.14) + 0.042 * (k % 4),
                a,
              );
            }
          }
        },
        x + 0.65,
        h * 0.942,
        z,
        (o, t) => {
          o.rotation.z = 0.041 * Math.sin(t * 1.5 + x);
          o.rotation.x = 0.027 * Math.cos(t + z);
        },
      );
    }
    function pool(x, z, w, d) {
      const m = new T.MeshPhongMaterial({
        color: id === 4 ? 0x8ac6db : 0x227d87,
        shininess: 65,
        specular: 0xdfffff,
        transparent: true,
        opacity: 0.84,
      });
      const clock = { value: 0 };
      m.onBeforeCompile = (s) => {
        s.uniforms.tWater = clock;
        s.fragmentShader =
          'uniform float tWater;\n' +
          s.fragmentShader.replace(
            '#include <normal_fragment_maps>',
            `
          #include <normal_fragment_maps>
          float t=tWater;
          vec2 uv=vViewPosition.xy+vViewPosition.zz;
          float wave=sin(uv.y*4.+sin(uv.x*3.)+t*2.)+sin(uv.x*2.7-t*1.4);
          normal=normalize(normal+.094*vec3(wave,0.,cos(uv.x+t)));
          diffuseColor.rgb+=vec3(.065,.129,.108)*smoothstep(1.09,2.,wave);
        `,
          );
      };
      const water = new T.Mesh(new T.PlaneGeometry(w, d), m);
      scene.add(water);
      water.position.set(x, 0.081, z);
      water.rotation.x = -pi / 2;
      animate(water, (o, t) => (clock.value = t));
      for (const s of [-1, 1]) {
        b.box(ivory, x + (s * w) / 2, 0.081, z, 0.29, 0.19, d + 0.22);
        b.box(ivory, x, 0.081, z + (s * d) / 2, w, 0.19, 0.29);
      }
    }
    function fire(x, y, z) {
      moving(
        (a) => {
          for (let j = 0; j < 12; j++)
            a.talon(
              j % 3 ? 0xf37420 : 0xffc63c,
              rand() * 3 - 1,
              rand() * 2,
              rand() * 3 - 1.5,
              1.3,
              1.6,
              3 + rand() * 2,
              -1.48,
              0,
              rand() - 0.5,
            );
        },
        x,
        y,
        z,
        (o, t) => (o.scale.y = 1 + 0.22 * Math.cos(19 * t + x)),
      );
      moving(
        (a) => {
          for (let j = 0; j < 17; j++)
            a.low(
              j % 2 ? 0x48413e : 0x625854,
              j * 0.37,
              j * 0.82,
              Math.sin(j) * 1.4,
              2 + j * 0.36,
              2 + j * 0.31,
              3 + j * 0.36,
            );
        },
        x,
        y + 3,
        z,
        (o, t) => {
          o.rotation.z = 0.12 * Math.sin(t + x);
          o.position.y = y + 3 + 0.63 * Math.sin(2 * t);
        },
      );
    }
    function stronghold(a) {
      const { x, z, w, d, h, site } = a;
      switch (site) {
        case 'home':
          chalet(b, x, z, w, h, d, id === 4);
          for (const sign of [-1, 1]) {
            b.box(0x573829, x + sign * w * 0.498, h * 0.627, z, 0.58, 0.497, d * 1.043);
            for (let k = -1; k <= 1; k++) {
              const v = z + k * d * 0.287;
              b.box(0xe1dabe, x + sign * w * 0.514, h * 0.392, v, 0.24, h * 0.31, d * 0.18);
              b.box(0x335a71, x + sign * w * 0.532, h * 0.392, v, 0.19, h * 0.259, d * 0.139);
              b.box(0xc6c7aa, x + sign * w * 0.546, h * 0.392, v, 0.09, h * 0.256, 0.083);
              for (const side of [-1, 1])
                b.box(0x4c5d32, x + sign * w * 0.538, h * 0.391, v + side * d * 0.114, 0.28, h * 0.306, d * 0.058);
            }
          }
          break;
        case 'church':
          chalet(b, x, z, w, h, d);
          b.box(0xedd9ae, x, 12, z + 5, 6.91, 24, 7);
          b.roof(0x2b424b, x, 30, z + 5, 7.71, 13, 8);
          b.bevel(ivory, x, 20, z + 8.59, 4.9, 4.9, 0.32);
          b.rim(dark, x, 20, z + 8.82, 4.9, 4.9, 2.35);
          b.box(dark, x, 20.6, z + 8.95, 0.15, 1.5, 0.11);
          b.box(dark, x + 0.57, 20, z + 8.97, 1.36, 0.17, 0.12);
          b.box(brass, x, 36, z + 5, 0.29, 4, 0.29);
          b.box(brass, x, 36.8, z + 5, 2.34, 0.3, 0.31);
          break;
        case 'barn':
          b.box(0x8b3823, x, h * 0.41, z, w, h * 0.82, d);
          for (const s of [-1, 1]) {
            b.box(0x493025, x + s * w * 0.241, h * 0.916, z, w * 0.598, 0.756, d + 1.62, 0, 0, -s * 0.515);
            b.box(0x592d20, x + s * w * 0.141, 3.62, z + d * 0.51, w * 0.274, 7.19, 0.61);
            b.box(ivory, x + s * w * 0.142, 3.618, z + d * 0.529, 0.29, 8.89, 0.179, 0, 0, s * 0.692);
          }
          break;
        case 'well':
          b.tube(0x736858, x, 0.396, z, w, 0.77, d);
          b.tube(0x327e8c, x, 0.799, z, w * 0.883, 0.06, d * 0.883);
          b.tube(stone, x, 1.38, z, 0.671, 2.76, 0.671);
          b.rim(iron, x, 2.523, z, 1.64, 1.249, 0.951);
          for (let j = 0; j < 10; j++) b.orb(light, x + j * 0.155, 2.56 - 0.021 * j * j, z, 0.167);
          break;
        case 'hay':
          for (let j = 0; j < 3; j++) {
            const u = x + (j - 1) * w * 0.298;
            b.bevel(0xc5903f, u, h * 0.43, z, w * 0.326, h * 0.85, d);
            b.rim(0x764f26, u, h * 0.43, z + d * 0.5, w * 0.271, h * 0.713, 0.66);
          }
          break;
        case 'tractor':
        case 'wreck': {
          const truck = site === 'tractor';
          b.plate(truck ? 0x45602e : 0x523d39, x, h * 0.361, z, w, h * 0.433, d * 0.8, 0, 0, truck ? 0 : 0.096);
          b.plate(iron, x - w * 0.156, h * 0.754, z, w * 0.439, h * 0.471, d * 0.701);
          b.plate(0x162739, x - w * 0.156, h * 0.781, z, w * 0.449, h * 0.28, d * 0.712);
          for (const side of [-1, 1])
            for (const k of [-1, 1]) {
              const r = truck && k < 0 ? h * 0.76 : h * 0.496;
              b.bevel(dark, x + k * w * 0.32, r * 0.5, z + side * d * 0.398, r, r, d * 0.217);
              b.bevel(
                steel ? iron : rust,
                x + k * w * 0.32,
                r * 0.5,
                z + side * d * 0.504,
                r * 0.52,
                r * 0.52,
                d * 0.067,
              );
            }
          if (!truck) fire(x + w * 0.234, h * 0.541, z);
          break;
        }
        case 'pod': {
          b.carapace(dark, x, h * 0.436, z, w * 0.936, h * 0.8, d * 0.946, 0.14);
          for (let j = 0; j < 7; j++) {
            const a = (j * pi * 2) / 7;
            b.fin(
              iron,
              x + Math.sin(a) * w * 0.36,
              h * 0.454,
              z + Math.cos(a) * d * 0.36,
              w * 0.29,
              d * 0.231,
              h * 0.97,
              -1.47,
              a,
            );
            b.bevel(
              0xfb6431,
              x + Math.sin(a) * w * 0.409,
              h * 0.521,
              z + Math.cos(a) * d * 0.409,
              0.21,
              0.28,
              h * 0.581,
              1.607,
              a,
            );
          }
          break;
        }
        case 'cliff':
          for (let j = 0; j < 8; j++)
            b.crag(
              id === 4 ? (j > 5 ? 0xe4f1ed : 0x636974) : id === 5 ? 0x58613b : j % 3 ? 0xa7472a : 0xc87740,
              x + Math.sin(j * 2) * w * 0.029,
              ((j + 0.45) * h) / 8,
              z,
              w * (1.039 - j * 0.016),
              d * (1.121 - j * 0.011),
              h * 0.186,
              -pi / 2,
              0,
              rand() * 0.13,
            );
          break;
        case 'idol':
          statue(b, x, z, Math.min(w, d) * 1.33);
          break;
        case 'broken':
          b.rock(masonry, x, h * 0.328, z, w, h * 0.866, d);
          b.tube(0x94663e, x, h * 0.76, z, w * 0.44, d * 0.86, w * 0.46, 0.38, 0, 1.33);
          break;
        case 'pillar': {
          const main = id === 5 ? 0x777855 : ivory;
          b.tube(main, x, h * 0.5, z, w * 0.776, h, d * 0.776);
          for (let j = 0; j < 12; j++)
            b.tube(
              j === 2 || j === 10 ? (id === 5 ? 0x465730 : blue) : masonry,
              x,
              (h * (j + 0.5)) / 12,
              z,
              w * 0.85,
              h * (j === 2 || j === 10 ? 0.068 : 0.013),
              d * 0.85,
            );
          b.box(masonry, x, h - 0.59, z, w, 1.18, d);
          if (id === 2) for (let j = 0; j < 5; j++) b.gem(brass, x, 3 + j * 1.95, z + d * 0.396, 0.928, 1.46, 0.162);
          break;
        }
        case 'obelisk':
          b.box(0x714330, x, 1.62, z, w, 3.24, d);
          b.box(stone, x, h * 0.48, z, w * 0.717, h * 0.877, d * 0.717);
          b.roof(brass, x, h * 0.96, z, w * 0.718, h * 0.158, d * 0.718);
          for (let j = 0; j < 8; j++) b.gem(j % 2 ? blue : brass, x, 4.4 + 2 * j, z + d * 0.373, 1.58, 1.527, 0.286);
          break;
        case 'bunker':
          b.plate(0x555e58, x, h * 0.45, z, w, h * 0.9, d);
          b.plate(0xd3e7ef, x, h * 0.92, z, w * 1.03, h * 0.18, d * 1.06);
          b.box(0x111922, x, h * 0.626, z, w * 1.004, 0.803, d * 1.005);
          break;
        case 'mall':
        case 'parking':
        case 'rack':
          b.box(dark, x, h * 0.49, z, w * 0.972, h * 0.98, d * 0.958);
          for (let i = 0; i < h; i += 3.59) {
            b.box(iron, x, i, z, w, 0.728, d);
            for (let j = -2; j <= 2; j++)
              b.box(
                site === 'rack' ? rust : site === 'parking' ? 0x66635e : 0x588299,
                x + j * w * 0.193,
                i + 1.619,
                z,
                w * 0.138,
                2.37,
                d,
              );
          }
          break;
        case 'ruin':
          if (id === 3) {
            tower(b, x, z, w, h, d, id);
            moving(
              (a) => {
                for (let j = 0; j < 6; j++)
                  a.plate(
                    j % 2 ? iron : 0x9f927d,
                    x - w * 0.39 + j * w * 0.15,
                    0,
                    0,
                    w * 0.143,
                    7,
                    1,
                    0,
                    0,
                    rand() * 0.29,
                  );
              },
              0,
              h - 3,
              z + d * 0.488,
              (o, t) => {
                const f = ST.clamp((t - 5 - a.i * 12) * 0.48, 0, 1);
                o.position.y = h - 3 - f * f * (h - 4);
                o.rotation.x = f * 1.38;
              },
            );
          } else if (id === 5) {
            for (let j = 0; j < 6; j++) b.box(masonry, x, ((j + 0.5) * h) / 6, z, w - j * 1.3, h / 6, d - j * 1.15);
          } else {
            chalet(b, x, z, w, h, d, id === 4);
            if (id === 0) fire(x, h, z);
          }
          break;
      }
    }
    for (const a of map.blocks) if (a.site) stronghold(a);
    for (const a of map.canopies) {
      const { x, z, w, d, base: h } = a;
      if (id === 2 && a.i === 1) continue;
      const trim = steel ? light : id === 2 ? brass : masonry;
      b.box(masonry, x, h + 0.91, z, w, 1.82, d);
      for (let j = 0; j < 7; j++) b.box(j % 2 ? dark : masonry, x, h - 0.16, z + (d * (j - 3)) / 7, w, 0.47, 0.94);
      for (const s of [-1, 1]) {
        b.box(trim, x, h + 0.461, z + s * d * 0.5, w, 0.38, 0.29);
        b.box(masonry, x + s * w * 0.49, h + 0.48, z, 1.421, 2.94, d);
        // Pin the roof to existing solid buildings and pillars on its own side.
        const anchors = map.blocks
          .filter((o) => o.i === a.i && (o.x - x) * s > 0 && !o.owner && o.h > 3)
          .sort((l, r) => Math.hypot(l.x - x, l.z - z) - Math.hypot(r.x - x, r.z - z));
        if (!anchors.length) continue;
        for (const anchor of anchors.slice(0, 2)) {
          const u = x + s * w * 0.432,
            v = ST.clamp(anchor.z, z - d * 0.43, z + d * 0.43);
          const length = Math.hypot(u - anchor.x, v - anchor.z);
          if (anchor.h < h + 0.26)
            b.box(
              masonry,
              anchor.x,
              (h + anchor.h) * 0.5,
              anchor.z,
              Math.min(3, anchor.w),
              h - anchor.h + 0.61,
              Math.min(anchor.d, 3),
            );
          if (length > 1) {
            const angle = Math.atan2(anchor.x - u, anchor.z - v);
            b.box(masonry, (anchor.x + u) * 0.5, h + 0.461, (anchor.z + v) * 0.5, 2.78, 1.94, length + 1.91, 0, angle);
            b.box(trim, (anchor.x + u) * 0.5, h + 1.379, (anchor.z + v) * 0.5, 2.94, 0.246, length + 2.1, 0, angle);
          }
        }
      }
      if (id === 2) solar(x, h + 1, z + d / 2 + 0.33, 3.04);
    }
    // Outline exposed edges only. A doorway or a transition between decks must
    // remain clear, even if the two rectangles overlap by only a few metres.
    if (map.campaign)
      for (const a of map.floors) {
        if (a.link) continue;
        for (const vertical of [true, false])
          for (const s of [-1, 1]) {
            const len = vertical ? a.d : a.w,
              fixed = (vertical ? a.x : a.z) + s * (vertical ? a.w : a.d) * 0.5,
              start = (vertical ? a.z : a.x) - len * 0.5;
            let first = null;
            for (let j = 0; j <= len; j++) {
              const u = start + j + 0.5,
                x = vertical ? fixed + s * 0.36 : u,
                z = vertical ? u : fixed + s * 0.36;
              const open =
                j < len &&
                !map.floors.some((f) => f !== a && map.inside(f, x, z)) &&
                !map.rooms.some((r) => map.inside(r, x, z));
              if (open && first === null) first = j;
              if (!open && first !== null) {
                const span = j - first,
                  mid = start + (j + first) / 2,
                  xx = vertical ? fixed : mid,
                  zz = vertical ? mid : fixed;
                b.box(masonry, xx, 0.33, zz, vertical ? 0.51 : span, 0.73, vertical ? span : 0.51);
                b.box(steel ? light : ivory, xx, 0.73, zz, vertical ? 0.58 : span, 0.107, vertical ? span : 0.58);
                first = null;
              }
            }
          }
      }
    for (const c of map.centres) {
      const { x, z, w, d, i } = c,
        gate = map.links[i] || map.exit;
      if (id === 2 || id === 1) {
        const v = z - d * 0.5 - 2;
        // Processional gateways carry a unique sun, star and ear relief.
        const gap = id === 2 ? 13 : 10;
        const top = id === 1 ? 26 : i === 2 ? 41 : 31;
        for (const s of [-1, 1]) {
          const u = gate.x + s * (gap + 8);
          b.box(masonry, u, top * 0.5, v, 15, top, 6);
          for (let j = 0; j < 8; j++)
            b.box(j % 3 === 0 ? blue : ivory, u, top * 0.156 + j * top * 0.11, v, 15.46, 0.551, 6.467);
          for (let j = 0; j < 4; j++) solar(u, 4.03 + 5.961 * j, v + 3.379, 1.598);
          b.roof(brass, u, top + 3.51, v, 15, 7.2, 8);
        }
        b.box(masonry, gate.x, top - 0.21, v, gap * 2 + 31, 6, 7);
        b.box(blue, gate.x, top - 2.99, v, gap * 2 + 34, 1.06, 7.58);
        b.box(brass, gate.x, top - 3.62, v, gap * 2 + 33, 0.36, 7.67);
        solar(gate.x, top, v + 4, 5.47);
      }
      if (id === 2 && i !== 1) {
        for (const s of [-1, 1]) {
          const u = x + s * (i ? 68 : 57);
          pool(u, z - 24, 12, 25);
          for (let j = 0; j < 4; j++) palm(u + s * (8 + (j % 2) * 3), z - 34 + j * 6, 8 + rand() * 5);
          for (let j = 0; j < 4; j++) {
            const rx = x + s * (w * 0.5 + 47 + j * 34),
              rz = z - 88 - j * 48;
            if (j % 2) {
              for (let k = 0; k < 12; k++)
                b.box(k === 10 ? brass : masonry, rx, 3.4 * k, rz, 89 - k * 6, 3.61, 89 - k * 6);
            } else b.roof(0xc28a4a, rx, 36, rz, 114, 91, 114);
          }
          for (let j = 0; j < 12; j++)
            b.carapace(
              0xd3a760,
              x + s * (w * 0.5 + 31 + rand() * 46),
              1,
              z + 64 - rand() * 134,
              41,
              6 + rand() * 14,
              68,
              0,
              rand(),
            );
        }
        for (const s of [-1, 1])
          for (let j = -7; j <= 7; j++) {
            b.box(0x9a5c37, x + s * 9, 0.061, z + j * 5, 1.21, 0.037, 4.96);
            b.gem(blue, x + s * 9, 0.086, z + j * 5, 0.779, 0.054, 1.811);
          }
      }
      if (id === 1) {
        const v = z - 32;
        for (let j = -4; j <= 4; j++) {
          const u = x + j * 19;
          b.box(0xa65e36, u, 26, v, 19.1, 3.5, 5);
          if (Math.abs(j) > 2) b.box(stone, u, 11.981, v, 4, 24, 5);
          for (let k = -3; k <= 3; k++)
            b.box(0x97532d, u + k * 2.64, 23.2 - 0.259 * k * k, v, 2.91, 2.68, 5, 0, 0, -0.188 * k);
        }
        if (i === 1) pool(x + 11, z + 5, 8, 47);
      }
      if (id === 4) {
        if (i === 1) pool(x - 12, z + 21, 17, 34);
        for (const s of [-1, 1])
          for (let j = 0; j < 6; j++)
            b.rock(j % 2 ? 0xabc2cf : 0xe4f1ee, x + s * (w / 2 + 12), 2, z - 46 + j * 7, 15, 10 + rand() * 9, 13);
      }
      if (id === 5) {
        for (const s of [-1, 1]) {
          for (let j = 0; j < 5; j++) palm(x + s * (w * 0.5 + 6 + rand() * 8), z + 48 - j * 24, 9 + rand() * 14);
          const u = x + s * (w * 0.5 + 44);
          for (let j = 0; j < 12; j++) {
            b.box(j % 3 ? 0x777752 : 0x525f37, u, 1.712 * j, z - 44, 68 - j * 4, 1.83, 67 - j * 4);
            b.box(0x3a602c, u, 1.712 * j + 0.87, z - 44, 69 - j * 4, 0.27, 68 - j * 4);
          }
          for (let j = 0; j < 30; j++)
            b.talon(0x395329, u + rand() * 24 - 12, 17, z - 31 + rand() * 4, 0.633, 0.624, 7 + rand() * 11, 1.639);
        }
      }
      if (id === 6 || id === 3) {
        const u = x + w * 0.5 + 8;
        b.box(iron, u, 17, z - 17, 4, 34, 4);
        b.box(0xc08129, u - 31, 32, z - 17, 83, 2.83, 3);
        for (let j = 0; j < 14; j++)
          b.box(dark, u + 7 - j * 5.76, 32, z - 15.4, 0.32, 6.11, 0.36, 0, 0, j % 2 ? 1.076 : -1.076);
        b.tube(dark, u - 37, 27, z - 17, 0.161, 10, 0.161);
        b.box(rust, u - 37, 21, z - 17, 9, 4, 4);
        if (id === 6)
          for (const s of [-1, 1]) {
            b.box(iron, x + s * w * 0.289, 10, z + 19, 17, 7, 12);
            b.box(0x478c97, x + s * w * 0.289, 11, z + 19, 17.15, 2.13, 12.19);
            for (let k = 0; k < 3; k++) b.box(iron, x + s * w * 0.289, 14, z + 15 + k * 4, 21, 1, 1);
          }
      }
      if (id === 7) {
        for (const s of [-1, 1]) {
          const u = x + s * (w * 0.5 + 6);
          for (let j = -3; j <= 3; j++) {
            const v = z + j * 18;
            b.fin(dark, u, 17, v, 11, 23, 69, -1.26, 0, s * 0.51);
            b.talon(0x692942, u - s * 3.3, 13, v, 6, 7, 42, -1.37, s * 0.08, s * 0.41);
            for (let k = 0; k < 4; k++)
              b.bevel(k % 2 ? light : 0xb3446f, u - s * (2 + k), 11, v + 3, 1, 1, 34, -1.29, 0, s * 0.373);
          }
          b.rim(0x473873, u + s * 23, -5, z, 68, 68, 22, pi / 2);
          b.rim(light, u + s * 23, -7, z, 61, 61, 11, pi / 2);
          for (let j = 0; j < 5; j++) b.rim(0x8c42bb, u + s * 23, -15 - 8 * j, z, 58, 58, 15, pi / 2);
        }
      }
    }
  }
  ST.district = district;
})();
