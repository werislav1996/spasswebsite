/* Local props share the instanced geometry, track transform and simulation clock. */
(() => {
  'use strict';
  const { sin, cos, PI, max, min, abs } = Math;
  const clamp = (v) => max(0, min(1, v));
  const ease = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const cloth = [0xf36545, 0x318dc1, 0xf7b242, 0x55b791];
  const navy = 0x17364c,
    steel = 0x95b9cd,
    yellow = 0xffd047;
  Object.assign(TedWorld.prototype, {
    sky(room, dt) {
      const fog = this.scene.fog;
      if (!this.tint) this.tint = new THREE.Color();
      const sky = { 5: 0xedba99, 7: 0xd79a88, 8: 0x394962, 9: 0x829d9b, 10: 0xbbe8f1 }[room];
      // Indoors the clear colour must match the distance fog, even at open forks.
      this.scene.background = this.isOutside(room) && this.panorama ? this.panorama : null;
      fog.color.lerp(this.tint.setHex(sky || 0xd5ac84), dt ? min(1, 4 * dt) : 1);
      fog.near = room === 8 ? 7 : 13;
      this.renderer.setClearColor(fog.color);
    },
    cracks(o) {
      const centre = o.lane * 1.65;
      for (let i = 0; i < 8; i++) {
        this.path.move(o.z - o.half + 0.14 + i * 0.18);
        this.wood(0x44261b, centre + sin(i * 1.7) * 0.13, 0.014, 0, 0.042, 0.022, 0.36, cos(i * 1.7));
      }
    },
    fracture(o, m) {
      const room = this.roomAt(o.z);
      const roof = o.prop === 'gap';
      const left = roof || o.lane === -1 ? -3.74 : o.lane * 1.65 - 0.825;
      const right = roof || o.lane === 1 ? 3.74 : o.lane * 1.65 + 0.825;
      const w = right - left, x = (right + left) / 2;
      const stone = room === 7;
      const cut = stone ? 0x8a443a : 0x754427;
      const raw = stone ? 0xe88352 : 0xe2a263;
      const p = this.path;
      for (const side of [-1, 1]) {
        p.move(o.z + side * o.half);
        this.box(cut, x, -0.16, -side * 0.08, w, 0.32, 0.16);
        this.box(raw, x, -0.03, -side * 0.025, w, 0.06, 0.06);
        const count = Math.ceil(w * 4);
        for (let j = 0; j < count; j++) {
          const xx = left + w * (j + 0.5) / count;
          const length = 0.14 + 0.29 * abs(sin(o.id + j * 19 + side));
          this.draw('box', j % 3 ? cut : raw, xx, -0.09, 0, w / count * 0.9, 0.09,
            length, 0.18 * sin(j), side * 0.49, 0.13 * cos(j));
        }
        if (roof && side < 0)
          for (const lane of [-1, 0, 1])
            for (const d of [-1, 1])
              this.box(yellow, lane * 1.65 + d * 0.14, 0.09, 0.17, 0.38, 0.068, 0.08, 0, -d * 0.52);
      }
      p.move(o.z);
      if (room === 0 || room === 3) {
        // A lower storey under the broken parquet, with lighting and exposed joists.
        this.box(0x34232c, x, -3.7, 0, w, 0.2, o.half * 2);
        this.box(0x503538, x, -1.89, -o.half, w, 3.5, 0.1);
        this.draw('glow', 0xffbc68, x, -1.23, -o.half + 0.08, w * 0.56, 1.35, 0.06);
        this.box(0x362429, x, -1.23, -o.half + 0.13, 0.09, 1.4, 0.1);
        this.box(0x362429, x, -1.23, -o.half + 0.13, w * 0.6, 0.09, 0.1);
        for (const d of [-1, 1]) {
          this.box(0x4e2e23, x + d * w * 0.47, -0.45, 0, 0.15, 0.42, 2 * o.half);
          this.box(0x493338, x + d * w * 0.5, -1.95, 0, 0.07, 3.6, 2 * o.half);
        }
      } else if (room === 9) {
        p.move(o.z);
        this.box(0x31252a, o.lane * 0.75, -0.17, 0, 0.13, 0.27, 2 * o.half);
      } else {
        this.box(0x273044, x, -7, 0, w, 0.1, o.half * 2);
        this.box(0x50333a, x, -3.55, -o.half, w, 6.8, 0.12);
        for (let j = 0; j < Math.floor(w); j++)
          this.draw('glow', 0xffc57d, left + 0.58 + j, -1.22, -o.half + 0.1, 0.47, 0.95, 0.07);
      }
      if (!this.motion) return;
      const age = m.breakAge(o);
      for (let j = 0; j < 8; j++) {
        const t = age - j * 0.036;
        if (t < 0 || t > 1.2) continue;
        const xx = x + w * 0.36 * sin(j * 31 + o.id);
        this.draw(stone ? 'clay' : 'wood', j % 2 ? cut : raw, xx, 0.04 + t * (1.6 - 6 * t),
          o.half * 0.72 * cos(j * 12.4) - t, stone ? 0.22 : w * 0.14, 0.055, 0.1, j + t, 4 * t, j + 2 * t);
      }
    },
    arch(s) {
      this.path.move(s);
      for (const side of [-1, 1]) {
        this.draw('facade', 0xe5ded1, side * 7.66, -0.5, 0, 8.15, 14, 1);
        this.box(0x61544a, side * 3.62, 1.08, 0, 0.58, 2.25, 0.87);
        for (let j = 0; j < 6; j++) {
          const a = (j + 0.5) * PI / 12;
          this.box(j % 2 ? 0x928676 : 0x786e61, side * 3.62 * cos(a), 2.18 + 3.62 * sin(a),
            0, 0.64, 0.96, 0.89, 0, side * a);
          this.ball(0x375136, side * (3.55 + 0.26 * j), 4 + sin(j * 2), 0.33, 1.12, 1.51, 0.92);
        }
        this.draw('glow', 0xffcd75, side * 3.45, 2.1, 0.57, 0.23, 0.4, 0.2);
        this.draw('halo', 0xffbc53, side * 3.45, 2.1, 0.69, 1.8, 1.8, 1);
      }
    },
    outside(room, s, len, gap) {
      for (const side of [-1, 1]) {
        const x = side * 3.48;
        if (room === 7) {
          if (gap && (gap.prop === 'gap' || gap.lane === side)) continue;
          this.draw('clay', 0x703a31, x, 0.05, 0, 0.48, 0.19, len);
          this.draw('clay', 0xc27545, x, 0.15, 0, 0.37, 0.08, len * 0.98);
          continue;
        }
        if (room === 9) {
          if (gap) continue;
          const phase = (s + 0.5) * PI / 2;
          this.box(0x513527, x, -0.13, 0, 0.32, 0.29, len);
          if (s % 4 === 0) {
            this.wood(0x573b2e, x, 0.58, 0, 0.23, 1.63, 0.23);
            for (const y of [0.84, 1.13, 1.24]) this.draw('tube', 0xb28c59, x, y, 0, 0.35, 0.08, 0.35);
          }
          this.draw('box', 0xb99059, x, 0.98 + 0.17 * cos(phase), 0, 0.085, 0.09, len * 1.04,
            0, -0.24 * sin(phase));
          continue;
        }
        if (gap && gap.lane === side) continue;
        this.box(navy, x, 0.62, 0, 0.071, 1.26, 0.071);
        this.box(0xaa4733, x, 1.22, 0, 0.14, 0.11, len);
        this.box(steel, x, 0.13, 0, 0.09, 0.19, len);
      }
    },
    district(room, k, m) {
      const t = this.motion ? m.time : 0;
      for (const side of [-1, 1]) {
        const x = 3.12 * side;
        if (room === 5 || room === 7) {
          const h = -0.62 + sin(k * 34 + side) * 1.45;
          const bx = side * (7 + (k % 3));
          this.box([0x935f4a, 0x724847, 0xbc8960][k % 3], bx, h - 4.6, 0, 3.83, 9, 3.92);
          // Stepped gable under the sloping roofs, with attic and shuttered windows.
          for (let j = 0; j < 6; j++)
            this.box(0x804f41, bx, h + j * 0.15, 0, 3.82 - j * 0.62, 0.16, 3.91);
          this.box(0x493334, bx, h + 0.23, 1.97, 0.64, 0.67, 0.08);
          this.draw('glow', 0xffbd68, bx, h + 0.23, 2.02, 0.46, 0.5, 0.04);
          for (const d of [-1, 1]) {
            this.box(0x573a31, bx + d * 0.89, h - 1.15, 1.98, 0.88, 1.39, 0.08);
            this.draw('glow', 0xffcf81, bx + d * 0.89, h - 1.15, 2.03, 0.67, 1.18, 0.04);
            this.box(0x563334, bx + d * 0.89, h - 1.15, 2.06, 0.055, 1.18, 0.04);
            this.box(0x563334, bx + d * 0.89, h - 1.04, 2.06, 0.67, 0.055, 0.04);
            this.box(k % 2 ? 0x563c40 : 0x68362c, bx + d, h + 0.35, 0, 2.42, 0.18, 4, 0, -d * 0.47);
            this.draw('glow', 0xffce83, bx - 1.93 * side, h - 1.35, d, 0.09, 1, 0.65);
          }
          this.box(0x6d4841, bx + 0.7, h + 1.1, 0.7, 0.45, 1.36, 0.5);
          this.box(0x442d33, bx + 0.7, h + 1.77, 0.7, 0.56, 0.15, 0.61);
          if (room === 5 && !m.obstacles.some((o) => o.half && abs(o.z - (k * 4 + 1)) < o.half + 1)) {
            this.plant(side, k % 4);
            this.box(cloth[k % 4], x, 1.03, 0, 0.52, 0.59, 1.09, 0, 0.09 * sin(t * 4));
          }
        } else if (room === 6) {
          this.box(navy, x, 0.62, 0, 0.13, 1.26, 0.13);
          this.draw('box', 0xf8bc61, x, 1.28, 0, 0.2, 0.15, 4.22, 0, -0.13);
          this.window(side, 0);
        } else if (room === 8) {
          for (const y of [2.8, 3.36]) {
            this.draw('tube', y < 3 ? 0xb16342 : steel, x, y, 0, 0.37, 4.45, 0.37, 0, PI / 2);
            this.draw('tube', navy, x, y, 0, 0.45, 0.16, 0.45, 0, PI / 2);
          }
          this.box(0x283443, x, 0.87, 0, 0.66, 1.74, 1.32);
          this.draw('glow', k % 4 || sin(t * 3) > -0.7 ? 0xffdf8c : 0x866440, x, 2.04, 0, 0.42, 0.58, 0.53);
          this.box(yellow, x, 0.91, 0.68, 0.39, 0.37, 0.02, 0, PI / 4);
        } else if (room === 9) {
          if (k % 3 === 1) {
            this.draw('facade', 0xffffff, side * 8, -0.5, 0, 12.05, 14, 1, -side * PI / 2);
            this.box(0x33332f, side * 8, 6.5, 0, 0.88, 0.39, 12.1);
          }
          this.box(0x414339, side * 7.88, -1, 0, 0.28, 12.2, 0.29);
          this.box(0x443529, side * 7.42, 1.4, 0, 1, 0.15, 3.88);
          for (let n = 0; n < 7; n++) {
            this.ball(n % 2 ? 0x42542a : 0x657441, side * 7.06, 1.45 - 0.53 * abs(sin(k * 3 + n)),
              n * 0.34 - 1, 0.45, 0.82, 0.46);
          }
          this.box(0x213d3c, side * 4.5, -7.2, 0, 9, 0.2, 4.2);
          if (k % 2 && !m.obstacles.some((o) => o.half && abs(o.z - (k * 4 + 1)) < o.half + 0.5)) {
            this.box(0x45312b, x, 0.56, 0, 0.16, 1.21, 0.16);
            this.draw('glow', 0xffcc75, x, 1.3, 0, 0.24, 0.32, 0.24);
            this.box(0x3b2825, x, 1.49, 0, 0.36, 0.08, 0.36);
            this.draw('halo', 0xff963d, x, 1.33, 0.15, 1.42, 1.42, 1);
          }
          for (let j = 0; j < 5; j++) {
            this.ball(j % 2 ? 0x234e3e : 0x456449, side * (7.6 + 0.35 * cos(j)),
              -3.6 + 1.3 * sin(k * 13 + j), j - 2, 2.6, 3, 2.1);
          }
        } else {
          this.box(0x244758, x, 1.46, 0, 0.72, 2.92, 3.64);
          for (let j = 0; j < 4; j++) {
            this.box(0xe9f4d8, x, 0.27 + 0.67 * j, 0, 0.96, 0.12, 3.69);
            for (let i = -3; i <= 3; i++)
              this.box(
                cloth[(i + 3 + j + k) % 4],
                x - side * 0.22,
                0.59 + 0.67 * j,
                i * 0.494,
                0.46,
                0.49,
                0.39,
              );
          }
          this.box(0xe84435, x, 3.14, 0, 0.91, 0.46, 3.69);
          this.draw('glow', 0xfff9d1, side * 1.8, 4.8, 0, 0.31, 0.08, 3.58);
        }
      }
    },
    routeDetails(m) {
      for (const r of m.rooms) {
        if (r.room !== 6 || r.z - m.distance > 32 || r.z - m.distance < -20) continue;
        for (let j = 0; j < 13; j++) {
          this.path.move(r.z + j + 0.5);
          const f = min(1, (j + 0.5) / 3.25, (12.5 - j) / 3.25);
          for (const x of [-1.65, 0, 1.65]) {
            this.box(navy, x, 0.13 * f, 0, 0.12, 0.26 * f, 0.17);
            this.draw(
              'box',
              0xffce62,
              x,
              0.28 * f,
              0,
              0.32,
              0.09,
              1.05,
              0,
              j < 3 ? 0.058 : j > 9 ? -0.22 : -0.09,
            );
          }
        }
      }
      if (m.room === 9) {
        if (this.dogSection !== m.section) {
          this.dogSection = m.section;
          this.dogSide = m.lane === 1 ? -1 : 1;
        }
        // Let the dog drop behind the camera before the path narrows.
        const bridge = m.obstacles.find((o) =>
          o.prop === 'breach' && o.z >= m.section.z && this.roomAt(o.z) === 9);
        const clearance = bridge ? abs(bridge.z - m.distance) - bridge.half : Infinity;
        const retreat = ease((11 - clearance) / 6);
        this.path.move(m.distance - 5 * retreat);
        const t = this.motion ? m.time : 0;
        const x = m.x * 0.83 + this.dogSide * (1.38 - 0.31 * this.narrow) + 0.06 * sin(3 * t);
        const y = 0.54 + 0.07 * sin(13 * t);
        this.shadow(x, 0.18, 1, 1.5);
        this.ball(0xb96d39, x, y, 0.18, 0.69, 0.59, 1.12);
        this.ball(0xd58943, x, y + 0.33, -0.19, 0.83, 0.78, 0.77);
        this.ball(0xffe6c3, x, y + 0.23, -0.47, 0.44, 0.34, 0.4);
        this.ball(navy, x, y + 0.31, -0.65, 0.21, 0.16, 0.15);
        for (const s of [-1, 1]) {
          this.ball(0x623827, x + s * 0.38, y + 0.34, -0.19, 0.23, 0.61, 0.39, s * (0.4 + 0.3 * sin(13 * t)));
          this.ball(navy, x + s * 0.17, y + 0.44, -0.53, 0.085, 0.12, 0.09);
          for (const d of [-1, 1])
            this.ball(
              0xab612b,
              x + s * 0.23,
              y - 0.27,
              0.18 + d * 0.32 + s * d * 0.2 * sin(15 * t),
              0.18,
              0.46,
              0.21,
            );
        }
        this.ball(0xf6c58d, x + 0.25 * sin(12 * t), y + 0.23, 0.78, 0.19, 0.74, 0.25, -sin(12 * t));
      }
      this.path.move(m.distance);
    },
    setPiece(m) {
      const scene = m.section.scene;
      const u = m.sceneTime;
      if (!scene || u >= 6.7) return;
      const t = this.motion ? m.time : 0;
      const p = this.path;
      if (scene === 'chase' && u < 4.3) {
        // Martin rushes past at the edge, leaving all three lanes clear.
        p.move(m.distance + 9 - 2.65 * u);
        const x = 2.53 + 0.16 * sin((PI * u) / 5);
        this.martin(x, 0.1 * abs(sin(12 * t)), 12 * t);
        this.box(0xb62425, x - 0.47, 0.14, 0.89, 0.97, 0.27, 0.49);
        this.draw('tube', steel, x - 0.43, 0.69, 0.49, 0.11, 1.41, 0.11, 0, -0.64);
      } else if (scene === 'flood') {
        p.move(m.section.z + 13);
        const tip = ease(u * 1.7);
        this.draw('tube', navy, -2.47, 0.54, 0, 1.29, 1.05, 1.29, 0, 0, -1.48 * tip);
        this.draw(
          'tube',
          steel,
          -2.47 + 0.55 * tip,
          0.54 + 0.52 * (1 - tip),
          0,
          1.37,
          0.14,
          1.37,
          0,
          0,
          -1.48 * tip,
        );
        this.box(navy, -2.38, 1.12, 0, 0.16, 0.66, 0.18);
        for (let j = 0; j < 12; j++) {
          const side = j % 2 ? 1 : -1;
          p.move(m.distance + 1.55 * j - 2);
          const f = ease((u - 0.11 * j) * 1.8);
          const x = side * (3.29 - 0.53 * f);
          this.ball(0x3caadb, x, 0.033, 0, 0.08 + 1.35 * f, 0.16, 2.68);
          this.draw(
            'tube',
            j % 3 ? 0xfff4cc : 0x81d3f5,
            x,
            0.17 + 0.23 * abs(sin(t * 7 + j)),
            0,
            0.72,
            0.072,
            0.72,
            0,
            t + j,
            t * 3 + j,
          );
          this.ball(0xaefaff, x - 0.28 * side, 0.22 + 0.23 * sin(j * 24 + t * 8), 0.4, 0.17, 0.14, 0.15);
        }
      } else if (scene === 'parcels') {
        for (let j = 0; j < 15; j++) {
          const z = m.section.z + 6 + 3.5 * j;
          if (z < m.distance - 2 || z > m.distance + 29) continue;
          p.move(z);
          const f = clamp((z - m.distance - 3) / 11);
          const x = (j % 2 ? 1 : -1) * 2.98;
          this.shadow(x, 0, 1.72, 1.63);
          this.packageAt(x, 3.53 * f + 0.11 * abs(sin(9 * t + j)), 0, 0.5 * f * sin(t + j));
        }
      } else if (scene === 'escape' && u < 3) {
        p.move(m.section.portal);
        for (const s of [-1, 1]) {
          this.box(0x397786, 3.01 * s, 1.95, 0, 0.34, 4.02, 0.61);
          const angle = 1.49 * ease(u / 1.34);
          const x = s * (2.78 - 1.39 * cos(angle)),
            z = -1.39 * sin(angle);
          for (const y of [0.48, 1.97, 3.67]) this.box(0xfff0bc, x, y, z, 2.83, 0.14, 0.16, -s * angle);
          this.box(0xfff0bc, 2 * x - s * 2.78, 2.04, z * 2, 0.13, 3.34, 0.16);
          if (this.motion && u > 2.35)
            for (let i = 0; i < 8; i++) {
              const a = i * 2.71;
              this.box(
                0xfff8c2,
                s * (1.44 + sin(a)),
                1.3 + cos(a),
                4 * (u - 2.4) + sin(a),
                0.083,
                0.045,
                0.47,
                a,
                a + t,
              );
            }
        }
        this.box(0x397786, 0, 3.88, 0, 6.41, 0.33, 0.61);
      }
      p.move(m.distance);
    },
    martin(x, y, phase) {
      this.shadow(x, 0, 1.6, 1.1);
      for (const s of [-1, 1]) {
        const step = s * sin(phase);
        this.draw('box', 0x354870, x + s * 0.22, y + 0.45, 0.11 * step, 0.31, 0.84, 0.34, 0, 0.48 * step);
        this.ball(navy, x + s * 0.22, y + 0.13 + 0.09 * step, 0.11 + 0.31 * step, 0.4, 0.22, 0.56);
        this.ball(0xefaa73, x + s * 0.56, y + 1.3 + step * 0.26, 0.19, 0.24, 0.69, 0.24, s * 0.36);
      }
      this.ball(0x167981, x, y + 1.13, 0, 0.98, 1.05, 0.65);
      this.ball(0x6a3d29, x, y + 1.91, 0, 1.09, 1.15, 0.9);
      if (this.pools.martin)
        this.draw('martin', 0xffffff, x, y + 1.86, 0.45, 1.14, 1.14, 1, 0, 0, 0.1 * sin(phase));
      else {
        this.ball(0xf3b888, x, y + 1.83, 0.23, 1, 1, 0.7);
        for (const s of [-1, 1]) this.ball(navy, x + s * 0.2, y + 1.87, 0.56, 0.08, 0.11, 0.04);
        this.box(0x8c4526, x, y + 1.64, 0.56, 0.25, 0.05, 0.025);
      }
    },
    packageAt(x, y, z, tilt = 0) {
      this.box(0xc8783d, x, y + 0.56, z, 1.17, 1.12, 0.99, 0, tilt);
      this.box(0xffc275, x, y + 0.56, z, 0.2, 1.14, 1.015, 0, tilt);
      this.box(0xffe8c8, x + 0.24, y + 0.68, z + 0.51, 0.5, 0.34, 0.02, 0, tilt);
      this.draw('label', 0xffffff, x + 0.24, y + 0.68, z + 0.53, 0.43, 0.31, 1, 0, 0, tilt);
    },
    breakWall(turn, m) {
      // The balcony is sealed until the right-hand route is chosen.
      const age = turn.brokenAt === undefined ? 0 : m.time - turn.brokenAt;
      if (age >= 1.2 || (turn.brokenAt !== undefined && !this.motion)) return;
      this.path.move(turn.z);
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i < 10; i++) {
          const z = -8.55 + 0.79 * i + (j % 2) * 0.33;
          const t = max(0, age - 0.025 * (abs(i - 5) + abs(j - 2)));
          const dir = i < 5 ? -1 : 1;
          const y = 0.35 + j * 0.7 + 1.6 * t - 13 * t * t;
          if (y < -1) continue;
          this.draw('clay', [0x9a6550, 0xc18968, 0x93563b][(i + j) % 3],
            3.84 + t * (1.1 + 0.22 * j), y, z + dir * t * (4 + i % 3),
            0.28, 0.69, 0.78, dir * t * 4, t * j, -t * i);
        }
      }
    },
    wardrobe(side, left) {
      // Hinge around the bottom inner edge. The fallen cabinet spans just
      // the blocked outside lane and leaves the centre lane untouched.
      const f = this.motion ? clamp((1.53 - left) / 1.05) : 1;
      const angle = side * (PI / 2) * f * f;
      const part = (material, colour, u, h, z, w, height, depth) => {
        this.draw(material, colour, side * 2.67 + side * u * cos(angle) - h * sin(angle),
          h * cos(angle) + side * u * sin(angle), z, w, height, depth, 0, 0, angle);
      };
      part('wood', 0x734325, 0.42, 0.87, 0, 0.81, 1.74, 1.32);
      for (const d of [-1, 1]) {
        part('wood', 0xb87b49, 0.06, 0.88, d * 0.32, 0.09, 1.57, 0.6);
        part('wood', 0x865531, 0.015, 0.89, d * 0.33, 0.04, 1.34, 0.44);
        part('metal', 0xe3b25e, 0.01, 0.92, d * 0.09, 0.1, 0.18, 0.07);
      }
      for (const h of [0.08, 1.68]) part('wood', 0x502c20, 0.43, h, 0, 0.87, 0.13, 1.41);
      part('wood', 0xb07948, 0.84, 0.87, 0, 0.05, 1.52, 1.23);
      if (this.motion && left < 0.48 && left > 0.14) {
        const t = 0.48 - left;
        for (let i = 0; i < 7; i++)
          this.ball(0xd9b18b, side * (1.05 + i * 0.17), 0.1 + t * (2.5 - 6 * t), sin(i) * (0.6 + t), 0.1, 0.1, 0.1);
      }
    },
    smashed(o, m, x) {
      const t = m.time - o.smashedAt;
      if (!this.motion || t > 0.48) return;
      for (let j = 0; j < 12; j++) {
        const side = j % 2 ? 1 : -1;
        this.draw('wood', j % 3 ? 0xb57540 : 0xffdb95, x + side * (0.28 + t * (2 + j % 4)),
          0.24 + (2 + j % 5) * t - 10 * t * t, 0.12 - m.speed * t * 0.78 + sin(j) * 0.4,
          0.33, 0.09, 0.15, j + t, j * t, t * 7);
      }
    },
    hazard(o, m, dz, laneX) {
      const prop = o.prop;
      if (!prop || ['cart', 'box', 'shelf', 'bar'].includes(prop)) return false;
      if (dz < -0.6 && !o.crushed) return true;
      const left = o.at - m.trackTime;
      const t = this.motion ? m.time : 0;
      // End the warning motion before the leading edge of the collider.
      const approach = ease((1.62 - left) / 1.18);
      const x = o.kind === 'cart' ? o.x : laneX;
      const s = o.lane || 1;
      if (o.kind === 'box') {
        this.shadow(x, 0, 1.88, 1.74);
        if (left > 0.15 && left < 2.35) {
          for (const i of [-1, 1]) this.box(0xf55938, x, 0.028, 0.48, 1.14, 0.033, 0.12, i * 0.65);
        }
      }
      if (o.kind === 'cart') {
        this.shadow(x, 0, 3, 1.45);
        for (const k of [-1, 1])
          this.draw('glow', yellow, 1.65 * o.openLane + k * 0.14, 0.04, 0.91, 0.42, 0.04, 0.1, -k * 0.7);
      }
      if (o.kind === 'slide') {
        const lift = max(0, -dz) * 5 + (1 - approach) * (prop === 'shutter' ? 2.38 : 0.73);
        const y = 0.73 + lift;
        for (const k of [-1, 1]) this.box(navy, k * 2.76, 1.44, 0, 0.13, 2.88, 0.19);
        if (prop === 'shutter') {
          for (let j = 0; j < 7; j++) this.box(j % 2 ? steel : 0x497b8f, 0, y + 0.21 * j, 0, 5.5, 0.2, 0.29);
        } else if (prop === 'pipe') {
          this.draw('tube', 0xb4714f, 0, y + 0.25, 0, 0.62, 5.6, 0.62, 0, 0, PI / 2);
          for (const k of [-2, 0, 2]) this.box(steel, k, y + 0.25, 0, 0.18, 0.7, 0.68);
        } else {
          this.box(steel, 0, y + 1.25, 0, 5.64, 0.06, 0.09);
          for (let j = -2; j <= 2; j++) {
            this.box(cloth[(j + 2) % 4], j, y + 0.68, 0.04, 0.8, 1.19, 0.09, 0, 0.07 * sin(t * 5 + j));
            this.box(0xffe3ac, j, y + 1.26, 0.12, 0.09, 0.2, 0.09);
          }
          if (prop === 'rack')
            for (const k of [-1, 1])
              for (const d of [-1, 1])
                this.draw('box', steel, 2.61 * k, 1, 0, 0.1, 2.29, 0.1, 0, d * (0.3 + 0.28 * approach));
        }
        this.box(0x117bb0, 0, y + 0.06, 0.34, 5.56, 0.31, 0.09);
        for (const k of [-1, 0, 1])
          for (const d of [-1, 1])
            this.box(yellow, 1.65 * k + d * 0.13, y + 0.08, 0.41, 0.37, 0.1, 0.04, 0, d * 0.58);
      } else if (prop === 'robot') {
        this.draw('tube', navy, x, 0.16, 0, 2.27, 0.29, 1.08);
        this.draw('tube', 0xf5e7c9, x, 0.33, 0, 2.2, 0.12, 1.03);
        this.draw('tube', 0xdd4934, x + 0.43 * s, 0.42, 0, 0.43, 0.13, 0.43);
        this.box(0x40efe9, x, 0.18, 0.539, 0.57, 0.07, 0.04);
        for (let i = 0; i < 3; i++) this.box(steel, x - 0.97 * s, 0.07, 0.17, 0.65, 0.06, 0.07, t * 12 + i);
      } else if (prop === 'chair' || prop === 'trolley') {
        for (const k of [-1, 1]) {
          this.box(steel, x + k * 0.53, 0.25, 0, 1, 0.11, 0.17);
          this.ball(navy, x + k * 0.92, 0.15, 0, 0.32, 0.32, 0.22);
        }
        this.box(steel, x, 0.52, 0, 0.15, 0.62, 0.15);
        this.box(navy, x, 0.74, 0, 2.07, 0.22, 0.98);
        if (prop === 'chair') {
          this.box(0x197688, x, 1.24, -0.37, 1.78, 0.97, 0.28, 0.21 * sin(t * 4));
          for (const k of [-1, 1]) this.box(navy, x + k * 0.96, 0.92, 0, 0.16, 0.38, 0.94);
        } else {
          for (let i = -5; i <= 5; i++) this.box(steel, x + i * 0.2, 1.12, 0.43, 0.07, 0.74, 0.07);
          this.box(0xc53437, x, 1.49, 0, 2.22, 0.09, 1);
          for (let i = -1; i <= 1; i++) this.ball(cloth[i + 1], x + i * 0.56, 1.52, 0, 0.56, 0.5, 0.56);
        }
      } else if (prop === 'martin') {
        this.martin(x + (1 - approach) * s * 1.13, 0.56 * sin(PI * approach), t * 10);
      } else if (prop === 'wardrobe') {
        this.wardrobe(s, left);
      } else if (prop === 'fridge') {
        const a = (1 - approach) * 1.5 * s;
        const cx = x + s * 0.72 * (1 - cos(a));
        this.draw('metal', 0xe3eeee, cx, 1.22, 0, 1.48, 2.44, 0.19, a);
        this.box(0x436079, cx, 1.64, 0.11, 1.46, 0.05, 0.06, a);
        this.box(navy, cx - 0.5 * s * cos(a), 1.19, 0.15 + 0.5 * s * sin(a), 0.085, 0.57, 0.11);
        this.box(0xe55738, cx, 1.93, 0.13, 0.39, 0.26, 0.06, a, 0.21);
      } else if (prop === 'peel') {
        for (let j = 0; j < 4; j++) {
          const a = (j * PI) / 2 + 0.34;
          this.draw('ball', yellow, x + 0.31 * cos(a), 0.13, -0.31 * sin(a), 0.76, 0.17, 0.28, a, 0, -0.29);
        }
        this.draw('pot', yellow, x, 0.31, 0, 0.18, 0.55, 0.23, 0, 0, 0.22);
        this.ball(0x6d4029, x - 0.064, 0.59, 0, 0.15, 0.11, 0.15);
      } else if (prop === 'parcel') {
        this.packageAt(x, 3.1 * (1 - approach), 0, (1 - approach) * 0.38 * s);
      } else if (prop === 'collapse') {
        for (const k of [-1, 1])
          this.box(navy, x + k * 0.53, 0.78, 0, 0.09, 1.56, 0.76, 0, 0.24 * s * approach);
        for (let j = 0; j < 3; j++) {
          const h = 0.19 + j * (0.82 - 0.51 * approach);
          this.box(0x88442e, x, h, 0, 1.38, 0.13, 0.88, 0, 0.22 * s * approach);
          this.box(cloth[j], x, h + 0.19, 0, 0.66, 0.29, 0.67, 0, -0.24 * s * approach);
        }
      } else if (prop === 'planter') {
        this.draw('pot', 0xae4731, x, 0.41, 0, 1.22, 0.82, 1.22);
        for (let j = -2; j <= 2; j++) this.ball(0x318a57, x + j * 0.19, 1.04, 0, 0.31, 0.96, 0.48, -j * 0.49);
        this.ball(0xf35d53, x, 1.48, 0, 0.52, 0.47, 0.51);
      } else if (prop === 'chimney') {
        for (let j = 0; j < 5; j++)
          this.draw('clay', j % 2 ? 0x883d36 : 0xb55438, x, 0.16 + 0.3 * j, 0, 1.1, 0.29, 0.9);
        this.box(navy, x, 1.48, 0, 1.35, 0.16, 1.14);
      } else if (prop === 'water') {
        this.ball(0x239dce, 0, 0.038, 0, 6, 0.13, 1.18);
        for (let j = -5; j <= 5; j++)
          this.ball(
            0xadeff6,
            0.49 * j,
            0.106 + 0.04 * sin(j + t * 7),
            0.24 * cos(t * 3 + j),
            0.46,
            0.09,
            0.23,
          );
      } else if (prop === 'belt' || prop === 'ledge' || prop === 'window') {
        this.box(navy, 0, 0.16, 0, 5.5, 0.32, 0.72);
        if (prop === 'belt')
          for (let j = -5; j <= 5; j++)
            this.box(steel, j * 0.47 + ((t * 2) % 0.47), 0.34, 0, 0.19, 0.04, 0.71);
      } else return false;
      if (o.kind === 'jump') {
        for (const d of [-1, 1]) this.box(0xc5382a, 0, 0.07, d * 0.62, 5.72, 0.12, 0.11);
        for (const i of [-1, 0, 1])
          for (const k of [-1, 1])
            this.box(yellow, i * 1.65 + k * 0.13, 0.18, 0.68, 0.38, 0.08, 0.08, 0, -k * 0.65);
      }
      return true;
    },
  });
})();
