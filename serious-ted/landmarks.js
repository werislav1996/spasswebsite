'use strict';
(() => {
  const T = THREE,
    pi = Math.PI,
    metal = 0x334052,
    dark = 0x162435,
    brass = 0xf9b32e,
    cyan = 0x5befff,
    cream = 0xffe7c1;
  function landmarks(scene, map, b, mat, animate, rand) {
    const id = map.m.id;
    function add(geo, x, y, z, material = mat) {
      const obj = new T.Mesh(geo, material);
      scene.add(obj);
      obj.position.set(x, y, z);
      return obj;
    }
    function sign(x, y, z, text, w, color) {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 192;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1024, 192);
      ctx.strokeStyle = ctx.fillStyle = '#fff3bd';
      ctx.lineWidth = 9;
      ctx.strokeRect(10, 10, 1004, 172);
      ctx.font = '900 italic 120px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(text, 512, 138, 952);
      const texture = new T.CanvasTexture(canvas);
      texture.colorSpace = T.SRGBColorSpace;
      add(
        new T.PlaneGeometry(w, (w * 192) / 1024),
        x,
        y,
        z,
        new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }),
      );
    }
    if (map.campaign) {
      if (id === 0) sign(7, 9, -143.7, 'HOFWERKSTATT', 16, '#983b23');
      if (id === 3) {
        sign(11, 6, -61, 'ANLIEFERUNG', 11, '#2d5561');
        sign(66, 6.6, -167.66, 'KÜHLRAUM', 11, '#176586');
      }
      if (id === 7) sign(50.5, 8.3, -273.25, 'WARTUNG  08', 11, '#1b465d');
    }
    function reactor(x, z, w, h) {
      b.tube(dark, x, h * 0.5, z, w * 0.72, h, w * 0.72);
      b.tube(cyan, x, h * 0.54, z, w * 0.81, h * 0.94, w * 0.81);
      for (let i = 0; i < 7; i++) {
        const a = (i * pi * 2) / 7;
        b.box(
          i % 2 ? metal : 0x58427d,
          x + w * 0.46 * Math.sin(a),
          h * 0.49,
          z + w * 0.46 * Math.cos(a),
          w * 0.25,
          h * 0.86,
          w * 0.19,
          0,
          a,
        );
        b.box(
          i % 3 ? 0x8c4dff : cyan,
          x + w * 0.562 * Math.sin(a),
          h * 0.5,
          z + w * 0.562 * Math.cos(a),
          0.21,
          h * 0.7,
          0.12,
          0,
          a,
        );
      }
      for (const y of [0.06, 0.24, 0.82, 0.98]) {
        b.tube(metal, x, h * y, z, w * 1.22, 1.15, w * 1.22);
        b.tube(0xda58ff, x, h * y + 0.58, z, w * 1.23, 0.14, w * 1.23);
      }
      b.gem(0xc165ff, x, h + 1.8, z, w * 0.66, 4.6, w * 0.66);
    }
    function vat(x, z, w, h) {
      b.tube(0x9ba8af, x, h * 0.48, z, w, h * 0.96, w);
      b.tube(0xc74224, x, h * 0.54, z, w * 1.01, h * 0.49, w * 1.01);
      for (const k of [0.04, 0.19, 0.86, 0.96]) b.tube(metal, x, h * k, z, w * 1.056, 0.36, w * 1.056);
      b.tube(0x58514d, x, h + 1, z, w * 0.39, 2.5, w * 0.39);
      b.tube(brass, x, h + 2.3, z, w * 0.43, 0.35, w * 0.43);
      for (const s of [-1, 1]) b.box(brass, x + s * w * 0.24, h * 0.5, z + w * 0.47, 0.18, h * 0.91, 0.24);
      for (let j = 1; j < h; j++) b.box(0xd3d4d0, x, j, z + w * 0.51, w * 0.5, 0.12, 0.14);
    }
    const can = ST.batch();
    can.tube(0xd64221, 0, 0, 0, 1.7, 2.1, 1.7);
    for (const k of [-1, 1]) can.tube(0xb6c1c6, 0, k * 1.02, 0, 1.84, 0.21, 1.84);
    can.orb(cream, 0, 0, 0.81, 1.03, 0.63, 0.21);
    can.cone(cream, -0.52, 0, 0.81, 0.64, 0.49, 0.16, 0, 0, -pi / 2);
    const tin = can.build();
    for (const a of map.stations) {
      const { x, z, name } = a;
      b.tube(dark, x, 0.36, z, 2.2, 0.72, 2.2);
      b.tube(brass, x, 0.66, z, 0.44, 0.62, 0.44);
      sign(x, 6, z, name.toUpperCase(), 10, '#155552');
    }
    for (const lane of map.runways) {
      const fast = lane === map.runways[0],
        color = fast ? 0xff7125 : cyan;
      sign(lane.x, 8, lane.z + 15, fast ? 'EXPRESS' : 'LADESTEG', 14, fast ? '#a13818' : '#146273');
      for (const side of [-1, 1]) {
        b.box(color, lane.x + side * (lane.w / 2 - 1.2), 0.063, lane.z, 0.25, 0.025, lane.d);
        for (let j = -3; j <= 3; j++)
          b.box(color, lane.x + side * 1.34, 0.066, lane.z + j * 5, 3.5, 0.032, 0.55, 0, -side * 0.61);
      }
    }
    for (const c of map.centres) {
      const { x, z, w, i } = c;
      // Architectural shadows stay fixed in the light direction, including on mobile.
      const surface = document.createElement('canvas');
      surface.width = surface.height = 512;
      const pen = surface.getContext('2d');
      pen.scale(512 / w, 512 / c.d);
      pen.translate(w / 2 - x, c.d / 2 - z);
      for (const a of map.blocks.filter((a) => a.i === i && !a.owner)) {
        const left = a.x - a.w / 2,
          right = a.x + a.w / 2,
          front = a.z + a.d / 2,
          back = a.z - a.d / 2,
          u = a.h * 0.68,
          v = -a.h * 0.4;
        pen.beginPath();
        pen.moveTo(left, front);
        pen.lineTo(right, front);
        pen.lineTo(right + u, front + v);
        pen.lineTo(right + u, back + v);
        pen.lineTo(left + u, back + v);
        pen.lineTo(left, back);
        pen.closePath();
        pen.fillStyle = '#211934';
        pen.fill();
      }
      for (const roof of map.canopies.filter((a) => a.i === i)) {
        pen.fillStyle = '#14142ad8';
        pen.fillRect(roof.x - roof.w * 0.5 + 3, roof.z - roof.d * 0.5, roof.w, roof.d);
      }
      // Contact darkening on both the lit side and the cast-shadow side.
      for (const a of map.blocks.filter((a) => a.i === i && !a.owner)) {
        const r = Math.max(a.w, a.d) * 0.75;
        pen.save();
        pen.translate(a.x, a.z);
        pen.scale(a.w / r, a.d / r);
        const ao = pen.createRadialGradient(0, 0, 0.33 * r, 0, 0, 0.91 * r);
        ao.addColorStop(0, '#151022de');
        ao.addColorStop(1, '#15102200');
        pen.fillStyle = ao;
        pen.fillRect(-r, -r, 2 * r, 2 * r);
        pen.restore();
      }
      const shade = new T.CanvasTexture(surface);
      add(
        new T.PlaneGeometry(w, c.d),
        x,
        0.048 + map.datum(z),
        z,
        new T.MeshBasicMaterial({ map: shade, transparent: true, opacity: id === 2 ? 0.56 : 0.445, depthWrite: false }),
      ).rotation.x = -pi / 2;
      // Each approach has its own skyline. The main sight lines stay clear.
      if (id === 2) {
        if (i === 1) {
          // The playable hall is buried under a terraced mastaba with a central opening.
          b.box(0x553528, x, 19, z, w + 8, 5, c.d - 7);
          for (let j = 0; j < 8; j++) {
            b.box(j === 6 ? brass : 0xc98e51, x, 22 + j * 2.3, z, w + 14 - j * 6, 2.4, c.d - 7 - j * 7);
          }
          for (const s of [-1, 1]) {
            const jamb = x + s * 34;
            b.box(0xb87b3d, jamb, 8.5, z + c.d / 2 - 5, 44, 17, 5);
            for (let j = 0; j < 6; j++) {
              const xx = x + s * (14 + j * 7);
              b.gem(j % 2 ? brass : 0x356884, xx, 9, z + c.d / 2 - 2.32, 3.4, 10, 1.1);
            }
            for (const dz of [-42, 42]) {
              const coffin = ST.batch();
              coffin.box(0x243954, 0, 0, 0, 5, 9, 1.7);
              for (let j = -2; j <= 2; j++) coffin.box(brass, 0, 1.5 * j, 0, 5.1, 0.43, 1.9);
              coffin.gem(cyan, 0, 1.2, 1.05, 2, 2, 0.47);
              animate(add(coffin.build(), x + s * 36, 4.5, z + dz), (o, t) => {
                const open = map.activated[i];
                o.position.y = 4.5 - (open == null ? 0 : Math.min(1, (t - open) * 0.85) * 9.6);
              });
            }
          }
          for (let j = -3; j <= 3; j++) {
            b.box(0x925733, x, 16.5, z + j * 18, w, 2, 3);
            for (const side of [-1, 1]) {
              const u = x + side * (w / 2 - 1);
              b.box(0x7c4a31, u, 9, z + j * 18, 2, 17, 9);
              b.gem(brass, u - side * 1.5, 9, z + j * 18, 1, 7, 4);
            }
          }
        }
        for (const side of [-1, 1])
          for (let j = -4; j <= 4; j++) {
            const u = x + side * (w / 2 + 2),
              v = z + j * 14;
            b.tube(0xb67441, u, 8, v, 4, 16, 4);
            b.tube(brass, u, 12, v, 4.22, 1, 4.22);
            b.box(0x8a4722, u, 16, v, 6, 2, 14.2);
          }
      }
      if (id === 5) {
        for (const side of [-1, 1])
          for (let j = 0; j < 7; j++) {
            const xx = x + side * (w / 2 + 24 + j * 2.1);
            b.tube(0x878760, xx, 1, z + j * 12 - 48, 6, 12 + (j % 3) * 6, 6, 0.28, 0, side * 0.43);
            b.box(0x566337, xx, 4, z + j * 12 - 49, 8, 2, 8, 0.4);
          }
      }
      if (id === 0 && i === 0) {
        const barn = ST.batch();
        for (const s of [-1, 1]) {
          barn.box(0x963426, s * 10, 0, 0, 4, 19, 4);
          barn.box(cream, s * 10, 5, 0, 4.2, 1.5, 4.2);
        }
        barn.box(0x8b3326, 0, 10, 0, 25, 4, 4);
        add(barn.build(), map.links[0].x, 9, z - c.d / 2);
        sign(map.links[0].x, 19, z - c.d / 2 + 2.1, 'MILCHZENTRALE', 19, '#992018');
      }
      if (id === 4 && i === 2) {
        for (const side of [-1, 1]) {
          const glacier = ST.batch();
          glacier.rock(0x687c95, 0, 21, 0, 66, 74, 39);
          glacier.rock(0xe0f8ff, 0, 44, 0, 56, 47, 38);
          for (let j = 0; j < 9; j++) glacier.cone(0x89c6db, side * (j * 5 - 17), 13 + (j % 3) * 2, 16, 6, 18, 6, pi);
          animate(add(glacier.build(), x, 0, z - 81), (o, t) => {
            const age = map.split == null ? 0 : Math.min(1, (t - map.split) * 0.66);
            o.position.x = x + side * (26 + age * 35);
            o.position.y = -age * 8;
          });
        }
      }
      if (id === 4) {
        for (const side of [-1, 1])
          for (let j = -2; j <= 2; j++) {
            const xx = x + side * (w / 2 + 32),
              zz = z + j * 38;
            b.rock(0x50616c, xx, 18, zz, 47, 68, 45);
            b.rock(0xe2f3ff, xx, 39, zz, 43, 38, 38);
          }
      }
      if (id === 6 && i === 1) {
        for (let j = 0; j < 7; j++) {
          const press = ST.batch();
          press.box(metal, 0, 4, 0, 4, 9, 4);
          press.box(0xa33d24, 0, -1, 0, 19, 3, 5);
          for (let k = -4; k <= 4; k++) press.box(brass, k * 2, -1, 2.56, 0.8, 2.7, 0.1, 0, 0, 0.39);
          animate(add(press.build(), x, 11, z + 30 - j * 12), (o, t) => {
            const task = map.activeTask;
            const delta = task?.kind === 'escape' && task.leg !== 2 ? map.clock - ST.pressTime(task, j) : Infinity;
            const closed = ST.clamp(1 - Math.abs(delta) * 2.5, 0, 1);
            const idle = 11 + Math.sin(t * 2 + j * 0.8) * 3;
            o.position.y = idle + (2.58 - idle) * closed;
          });
        }
      }
      if (id === 0) {
        // Swiss flags and the walking track between the two pastures.
        for (const s of [-1, 1]) {
          b.tube(0x53483e, x + s * 37, 6, z - 36, 0.21, 12, 0.21);
          b.box(0xdb241c, x + s * 37 + 2, 10, z - 36, 4, 4, 0.14);
          b.box(0xffffff, x + s * 37 + 2, 10, z - 36, 0.73, 2.8, 0.21);
          b.box(0xffffff, x + s * 37 + 2, 10, z - 36, 2.8, 0.73, 0.21);
        }
        for (let j = -8; j < 9; j++)
          b.box(0xbaa271, x + Math.sin(j * 0.6) * 2, 0.012, z + 5.45 * j, 4, 0.027, 5.39, 0, Math.cos(j * 0.6) * 0.22);
      }
      if (id === 1 || id === 5) {
        for (const s of [-1, 1]) {
          const bank = x + s * (w / 2 - 3.5);
          b.box(0x25bad0, bank, 0.018, z, 6, 0.028, 93);
          for (let k = 0; k < 55; k++)
            b.box(0x92f5e6, bank + rand() * 5 - 2.5, 0.041, z + rand() * 91 - 45, 0.12, 0.02, rand() * 3);
          if (id === 5)
            for (let k = -4; k <= 4; k++) {
              const xx = bank + s * 6,
                zz = z + k * 11;
              b.tube(0x5b4027, xx, 9, zz, 1.3, 18, 1.3);
              for (let l = 0; l < 4; l++)
                b.rock(
                  l % 2 ? 0x187642 : 0x519832,
                  xx + (rand() - 0.5) * 13,
                  16 + rand() * 5,
                  zz + (rand() - 0.5) * 9,
                  17,
                  8,
                  14,
                );
              for (let l = 0; l < 8; l++)
                b.drum(
                  0x4d842c,
                  xx - s * (4 + rand() * 5),
                  15,
                  zz + rand() * 7,
                  rand() * 0.35 + 0.1,
                  4 + rand() * 12,
                  0.2,
                  0,
                  0,
                  rand() * 0.13,
                );
            }
        }
      }
      if (id === 2 && !map.campaign) {
        for (const s of [-1, 1]) {
          const xx = x + s * 32;
          b.box(0xb7773a, xx, 11, z - 39, 3.1, 22, 3.1);
          b.roof(brass, xx, 24, z - 39, 3.1, 4, 3.1);
          for (let j = 0; j < 9; j++) {
            b.gem(j % 2 ? brass : 0x245769, xx, 3 + j * 2, z - 37.37, 1.47, 1.66, 0.26);
            b.box(0x75452b, xx, 2 + j * 2, z - 37.4, 2.5, 0.11, 0.29);
          }
        }
      }
      if (id === 3) {
        b.box(0x3f4049, x, 0.012, z, 15, 0.02, 95);
        for (let j = -7; j <= 7; j++) b.box(0xe5d5bb, x, 0.036, z + j * 6, 0.28, 0.022, 3.6);
        for (let j = -4; j <= 4; j++) b.box(0xf2f0dd, x + j * 1.55, 0.049, z + 14, 0.78, 0.02, 5);
        for (const s of [-1, 1]) {
          const xx = x + s * (w / 2 - 7);
          for (const zz of [z - 32, z, z + 32]) {
            b.tube(metal, xx, 5, zz, 0.17, 10, 0.17);
            b.box(metal, xx - 1.4 * s, 10, zz, 3, 0.21, 0.19);
            b.box(cream, xx - 2.8 * s, 9.86, zz, 2, 0.32, 0.8);
          }
          for (let j = 0; j < 10; j++) b.box(j % 2 ? 0xc92218 : cream, x + s * (29 + j * 2), 6, z - 37, 2, 1, 4, 0.22);
          b.box(0x762d24, x + s * 38, 4, z - 41, 20, 8, 6);
          for (let j = 0; j < 5; j++) b.box(0x3e8098, x + s * (30 + j * 4), 2.9, z - 37.9, 3.53, 4.8, 0.15);
          sign(
            x + s * 38,
            9.3,
            z - 37.6,
            i === 1 ? 'SHOPPING MALL' : i === 2 ? 'PATTY  FACTORY' : 'MARTIN’S',
            21,
            '#af2718',
          );
          for (let j = 0; j < 2; j++) {
            const hold = ST.batch();
            hold.box(0xa33625, 0, 0, 0, 10, 3, 3.81);
            hold.box(cream, 0, 0, 0, 10.1, 0.5, 3.84);
            hold.box(0x304567, -4, 0, 0, 2.4, 2.3, 4);
            hold.tube(cyan, 3, -1.5, 0, 2, 0.52, 2);
            animate(add(hold.build(), 0, 0, 0), (o, t) =>
              o.position.set(x + 64 * Math.sin(t * 0.25 + j * 2 + s), 14 + 4 * j, z - 29 + j * 28 + s * 7),
            );
          }
        }
      }
      if (id === 4 && i === 1) {
        const ice = add(
          new T.CircleGeometry(34, 48),
          x,
          0.039,
          z,
          new T.MeshPhongMaterial({ color: 0x73bedf, shininess: 28, specular: 0xabebff }),
        );
        ice.rotation.x = -pi / 2;
        for (let j = 0; j < 74; j++)
          b.box(0xb9f5ff, x + rand() * 40 - 20, 0.052, z + rand() * 40 - 20, 0.082, 0.016, rand() * 9, 0, rand() * pi);
      }
      if (id === 6) {
        for (const s of [-1, 1]) {
          for (let j = 0; j < 4; j++) vat(x + s * (w / 2 + 8), z - 40 + j * 25, 12, 19 + rand() * 11);
          for (const y of [14, 16]) b.tube(y === 14 ? brass : metal, x, y, z - 27, 1.64, w + 19, 1.64, 0, 0, pi / 2);
          b.box(metal, x + s * 36, 7, z - 27, 2, 14, 3);
          for (let j = 0; j < 9; j++) {
            const o = add(tin, x, 0, z);
            animate(o, (a, t) => {
              a.position.set(x + s * 35, 1.1, z + 44 - ((j * 10 + t * 4) % 90));
              a.rotation.y = t * 1.6;
            });
          }
        }
        sign(x, 15, z - 25.92, ['WARENEINGANG', 'TED • NASSFUTTER', 'PORTAL  09'][i], 22, '#9e3814');
        const ring = ST.batch();
        ring.ring(0x8328cc, 0, 0, 0, 15, 15, 9);
        ring.ring(cyan, 0, 0, 0, 12, 12, 6);
        for (let j = 0; j < 12; j++)
          ring.box(dark, Math.sin((j * pi) / 6) * 6.5, Math.cos((j * pi) / 6) * 6.5, 0, 1.8, 1.8, 1.8);
        animate(add(ring.build(), x, 7, z - 40), (o, t) => (o.rotation.z = t * 0.48));
      }
      if (id === 7) {
        for (let j = 0; j < 4; j++) {
          const zz = z - 42 + 28 * j;
          b.ring(j % 2 ? 0x643997 : metal, x, 1, zz, w * 1.39, 104, 24);
          b.ring(j % 2 ? cyan : 0xec72ff, x, 1, zz, w * 1.365, 98, 5);
        }
        for (const s of [-1, 1]) {
          for (let j = 0; j < 4; j++) b.box(j % 2 ? 0xd64fea : cyan, x + s * (9 + j * 1.24), 0.021, z, 0.35, 0.025, 94);
          b.box(dark, x + s * (w / 2 + 6), 1, z - 39, 11, 2, 7);
        }
      }
    }
    for (const a of map.blocks) {
      if (a.owner) continue;
      if (id === 7 && (!a.site || a.site === 'core')) reactor(a.x, a.z, a.w, a.h);
      if (id === 6 && (!a.site || a.site === 'tank')) vat(a.x, a.z, a.w, a.h);
    }
  }
  ST.landmarks = landmarks;
})();
