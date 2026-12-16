/* Bounded, local-coordinate scenery. The path is straight, an eight-metre
   quarter-circle, then straight again. Geometry is streamed past the camera. */
(() => {
  'use strict';
  const T = window.THREE;
  const { sin, cos, PI, min, max, abs, floor, exp } = Math;
  const HALF = PI / 2,
    R = 8 / HALF,
    WIDTH = 3.74;
  const walls = [
    0xf2c67f, 0x82c6ad, 0xb3cce1, 0x8cbfa2, 0xe6a584, 0x88ddec, 0xf1bd81, 0xdb7157, 0x364261, 0x73a866,
    0xaedadd,
  ];
  const dado = [
    0x466a70, 0xd28750, 0x5579a4, 0x3d8978, 0x51647b, 0xe0ad79, 0x85462b, 0xad4c36, 0x213040, 0x45844a,
    0x217f83,
  ];
  const trim = [
    0x764126, 0x994823, 0x34557a, 0x24584b, 0x293f5b, 0x73443b, 0x673b25, 0x552b26, 0x101e2e, 0x685226,
    0x253f59,
  ];
  const cloth = [0xc04545, 0x288ba0, 0xe9972a, 0x6e93d1];
  const clamp = (x, a, b) => max(a, min(x, b));

  class Path {
    set(m) {
      this.s = m.distance;
      this.rooms = m.rooms;
      this.base = this.height(this.s);
      this.turn = m.turns.find((t) => t.z + 8 > this.s - 10 && t.z < this.s + 52);
      this.angle = this.X = this.Z = 0;
      if (this.turn) {
        this.at(this.s);
        this.X = this.x;
        this.Z = this.z;
        this.angle = this.yaw;
      }
      this.c = cos(this.angle);
      this.sn = sin(this.angle);
    }
    at(s) {
      const d = s - this.turn.z,
        a = clamp(d / R, 0, HALF);
      this.x = this.turn.dir * (R * (1 - cos(a)) + max(0, d - 8));
      this.z = -R * sin(a) - min(0, d);
      this.yaw = -this.turn.dir * a;
    }
    height(s) {
      let section = this.rooms[0];
      for (const next of this.rooms) {
        if (next.z > s) break;
        section = next;
      }
      const f = clamp((s - section.z) / 39, 0, 1);
      return section.height + section.rise * f * f * (3 - 2 * f);
    }
    move(s) {
      this.y = this.height(s) - this.base;
      if (!this.turn) {
        this.x = 0;
        this.z = this.s - s;
        this.yaw = 0;
      } else {
        this.at(s);
        const x = this.x - this.X,
          z = this.z - this.Z;
        this.x = x * this.c - z * this.sn;
        this.z = x * this.sn + z * this.c;
        this.yaw -= this.angle;
      }
      this.right = cos(this.yaw);
      this.side = sin(this.yaw);
    }
  }
  class Pool {
    constructor(scene, geo, mat, count) {
      this.mesh = new T.InstancedMesh(geo, mat, count);
      this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.mesh.frustumCulled = false;
      this.mesh.count = 0;
      scene.add(this.mesh);
    }
    put(matrix, color) {
      const i = this.mesh.count++;
      this.mesh.setMatrixAt(i, matrix);
      this.mesh.setColorAt(i, color);
    }
    done() {
      this.mesh.visible = !!this.mesh.count;
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }
  class Floor {
    constructor(scene, map) {
      this.g = new T.BufferGeometry();
      this.pos = new T.BufferAttribute(new Float32Array(6 * 3 * 128), 3);
      this.uv = new T.BufferAttribute(new Float32Array(6 * 2 * 128), 2);
      this.g.setAttribute('position', this.pos);
      this.g.setAttribute('uv', this.uv);
      const floor = new T.Mesh(this.g, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
      floor.frustumCulled = false;
      scene.add(floor);
    }
    slice(x1, z1, x2, z2, x3, z3, x4, z4, v, y1, y2) {
      const n = this.n,
        u = v + 0.0625;
      this.pos.setXYZ(n, x1, y1, z1);
      this.pos.setXYZ(n + 1, x2, y1, z2);
      this.pos.setXYZ(n + 2, x3, y2, z3);
      this.pos.setXYZ(n + 3, x2, y1, z2);
      this.pos.setXYZ(n + 4, x4, y2, z4);
      this.pos.setXYZ(n + 5, x3, y2, z3);
      this.uv.setXY(n, 0, v);
      this.uv.setXY(n + 1, 1, v);
      this.uv.setXY(n + 2, 0, u);
      this.uv.setXY(n + 3, 1, v);
      this.uv.setXY(n + 4, 1, u);
      this.uv.setXY(n + 5, 0, u);
      this.n += 6;
    }
    done() {
      this.g.setDrawRange(0, this.n);
      this.pos.needsUpdate = this.uv.needsUpdate = true;
    }
  }

  class TedWorld {
    constructor(canvas) {
      this.renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.renderer.setClearColor(0xffdfa7);
      this.camera = new T.PerspectiveCamera(53, 1, 0.07, 62);
      this.scene = new T.Scene();
      const sc = this.scene;
      sc.fog = new T.Fog(0xffe5bb, 13, 42);
      sc.add(new T.HemisphereLight(0xfff2df, 0xc3ada7, 1.78));
      const key = new T.DirectionalLight(0xfff1d6, 2.1);
      key.position.set(-4, 7, 3);
      sc.add(key);
      const rim = new T.DirectionalLight(0xffedc4, 1.15);
      rim.position.set(3, 4, -5);
      sc.add(rim);
      const mats = createTedScenery(),
        solid = new T.MeshLambertMaterial();
      const basic = (map, params) => new T.MeshBasicMaterial({ map, ...params });
      const square = new T.PlaneGeometry(1, 1);
      this.pools = {
        box: new Pool(sc, new T.BoxGeometry(), solid, 2200),
        ball: new Pool(sc, new T.SphereGeometry(0.5, 12, 8), solid, 650),
        small: new Pool(sc, new T.SphereGeometry(0.5, 7, 5), solid, 580),
        tube: new Pool(sc, new T.CylinderGeometry(0.5, 0.5, 1, 16), solid, 480),
        pot: new Pool(sc, new T.CylinderGeometry(0.5, 0.32, 1, 12), solid, 160),
        coin: new Pool(
          sc,
          new T.SphereGeometry(0.5, 14, 9),
          new T.MeshPhongMaterial({ specular: 0xf4aa33, shininess: 30, emissive: 0x563100 }),
          200,
        ),
        window: new Pool(sc, square, basic(mats.window), 72),
        label: new Pool(sc, square, basic(mats.paw, { transparent: true, depthWrite: false }), 40),
        sign: new Pool(sc, square, basic(mats.turn), 32),
        shade: new Pool(
          sc,
          square,
          basic(mats.shade, { transparent: true, depthWrite: false, opacity: 0.72 }),
          180,
        ),
      };
      if (location.protocol !== 'file:') {
        const photo = new T.TextureLoader().load('../assets/cast/martin.webp');
        photo.colorSpace = T.SRGBColorSpace;
        this.pools.martin = new Pool(sc, square, basic(photo, { transparent: true, alphaTest: 0.2 }), 6);
      }
      for (const [name, art] of Object.entries(TedPowerArt)) {
        const map = new T.CanvasTexture(art.canvas);
        map.colorSpace = T.SRGBColorSpace;
        this.pools[name] = new Pool(sc, square, basic(map, { transparent: true, depthWrite: false }), 6);
      }
      for (const name of ['parcels', 'laundry', 'trail', 'safe', 'fast']) {
        this.pools[name] = new Pool(
          sc,
          square,
          basic(mats[name], { transparent: name === 'trail', depthWrite: name !== 'trail' }),
          48,
        );
      }
      this.pools.glow = new Pool(sc, new T.BoxGeometry(), new T.MeshBasicMaterial(), 160);
      this.batches = Object.values(this.pools);
      this.floors = mats.floors.map((map) => new Floor(sc, map));
      this.path = new Path();
      this.obj = new T.Object3D();
      this.obj.rotation.order = 'YXZ';
      this.color = new T.Color();
      this.cat = new TedCat();
      sc.add(this.cat.root);
      this.camX = 0;
      this.pressure = 0;
      this.quality = 1;
      this.bursts = [];
      this.canvas = canvas;
      this.resize();
    }
    resize() {
      const w = this.canvas.clientWidth || innerWidth,
        h = this.canvas.clientHeight || innerHeight;
      const ratio = min(devicePixelRatio || 1, 1.65, Math.sqrt(1900000 / (w * h))) * this.quality;
      this.renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
      const a = w / h;
      this.camera.aspect = a;
      this.narrow = clamp((1.28 - a) / 0.8, 0, 1);
      this.camera.fov = 53 + 13 * this.narrow;
      this.camera.updateProjectionMatrix();
    }
    reset(collar) {
      this.camX = 0;
      this.pressure = 1;
      this.zoom = 0;
      this.bursts = [];
      this.cat.setCollar(collar);
    }
    draw(type, color, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
      const o = this.obj,
        p = this.path;
      o.position.set(p.x + x * p.right + z * p.side, y + p.y, p.z - x * p.side + z * p.right);
      o.scale.set(w, h, d);
      o.rotation.set(rx, ry + p.yaw, rz, 'YXZ');
      o.updateMatrix();
      this.pools[type].put(o.matrix, this.color.setHex(color));
    }
    box(c, x, y, z, w, h, d, ry = 0, rz = 0) {
      this.draw('box', c, x, y, z, w, h, d, ry, 0, rz);
    }
    ball(c, x, y, z, w, h, d, rz = 0) {
      this.draw(max(w, h, d) < 0.54 ? 'small' : 'ball', c, x, y, z, w, h, d, 0, 0, rz);
    }
    shadow(x, z, w, d) {
      this.draw('shade', 0xffffff, x, 0.013, z, w, d, 1, 0, -HALF);
    }
    roomAt(s) {
      let room = this.rooms[0].room;
      for (const r of this.rooms) {
        if (r.z > s) break;
        room = r.portal && s < r.portal ? 2 : r.room;
      }
      return room;
    }
    environment(m) {
      const p = this.path,
        begin = floor(m.distance) - 6,
        end = begin + 48;
      this.rooms = m.rooms;
      for (const f of this.floors) f.n = 0;
      const gaps = m.obstacles.filter((o) => o.prop === 'gap' && o.z > begin - 1 && o.z < end + 1);
      let x1, z1, x2, z2, y1;
      for (let s = begin; s <= end; s += 0.5) {
        p.move(s);
        const a = p.right * WIDTH,
          b = p.side * WIDTH;
        const x3 = p.x - a,
          z3 = p.z + b,
          x4 = p.x + a,
          z4 = p.z - b;
        if (s !== begin && !gaps.some((o) => abs(o.z - (s - 0.25)) < 0.62))
          this.floors[this.roomAt(s - 0.25)].slice(
            x1,
            z1,
            x2,
            z2,
            x3,
            z3,
            x4,
            z4,
            ((s - 0.5) % 8) / 8,
            y1,
            p.y,
          );
        y1 = p.y;
        x1 = x3;
        z1 = z3;
        x2 = x4;
        z2 = z4;
      }
      for (const f of this.floors) f.done();
      const turn = p.turn;
      for (let s = begin; s < end; s++) {
        if (turn?.fork && !turn.accepted && !turn.passed && s > turn.z - 1 && s < turn.z + 9) continue;
        const rm = this.roomAt(s + 0.5);
        const curved = turn && s > turn.z - 1 && s < turn.z + 8;
        p.move(s + 0.5);
        const len = curved ? 1.81 : 1.035;
        if (rm === 5 || rm === 7 || rm === 9) {
          this.outside(rm, s, len);
          continue;
        }
        this.box(rm === 8 ? 0x283955 : 0xf1d8b2, 0, 5, 0, 7.85, 0.25, len);
        for (const side of [-1, 1]) {
          this.box(walls[rm], side * 3.8, 2.43, 0, 0.18, 5.05, len);
          this.box(dado[rm], side * 3.68, 0.51, 0, 0.09, 1.04, len);
          this.box(trim[rm], side * 3.61, 0.088, 0, 0.13, 0.174, len);
          this.box(0xffeac4, side * 3.615, 1.06, 0, 0.14, 0.1, len);
          if (!curved && s % 2 === 0) this.box(trim[rm], side * 3.63, 0.54, 0, 0.08, 0.95, 0.055);
        }
      }
      for (let i = floor(begin / 4); i <= Math.ceil(end / 4); i++) {
        const s = i * 4 + 1;
        if (turn && s > turn.z - 2 && s < turn.z + 10) continue;
        const room = this.roomAt(s),
          k = abs(i);
        p.move(s);
        if (this.motion && m.section.scene === 'chase' && m.sceneTime < 5) {
          p.x += 0.078 * sin(23 * m.time + i);
          p.y += 0.044 * abs(cos(21 * m.time + i));
        }
        if (room >= 5) {
          this.district(room, k, m);
          continue;
        }
        for (const side of [-1, 1]) {
          const code = (k + (side === 1 ? 2 : 0)) % 4;
          if (
            s >= m.section.z &&
            s - m.section.z < 60 &&
            ((m.section.scene === 'chase' && side === 1) ||
              m.section.scene === 'parcels' ||
              m.section.scene === 'flood')
          ) {
            if (code % 2) this.window(side, room);
            else this.decorate(side, code, room);
            continue;
          }
          if (room === 4 && code !== 0) {
            this.parcelShelf(side, k);
            continue;
          }
          if (side === -1 || code === 0 || room === 3) this.window(side, room);
          else this.decorate(side, code, room);
          if (code === 2 || (room === 3 && code !== 1)) this.plant(side, code);
          else if (room === 0 && code === 1) this.couch(side, cloth[k % 4]);
          else if (room === 1 && code !== 0) this.cupboard(side, k);
          else if (room === 2 && code % 2) this.washer(side);
          else if (code === 3 && room !== 3) this.table(side, k);
        }
        if (i % 2 === 0) {
          this.box(trim[room], 0, 4.74, 0, 7.55, 0.35, 0.21);
          this.draw('tube', 0x42343a, 0, 4.35, 0, 0.044, 0.65, 0.044);
          this.draw('pot', 0x236061, 0, 3.96, 0, 0.81, 0.29, 0.81, 0, PI);
          this.ball(0xffedb6, 0, 3.83, 0, 0.49, 0.32, 0.49);
        }
      }
    }
    window(side, r) {
      const x = side * 3.57;
      this.box(trim[r], x, 2.56, 0, 0.12, 2.61, 3.18);
      this.draw('window', 0xffffff, x - side * 0.074, 2.56, 0, 2.96, 2.37, 1, -side * HALF);
      this.box(0xfff5d9, x - side * 0.1, 2.56, 0, 0.05, 2.54, 0.078);
      this.box(0xfff5d9, x - side * 0.1, 2.89, 0, 0.05, 0.078, 3);
      this.box(0xffe4b7, x - side * 0.11, 1.278, 0, 0.34, 0.11, 3.29);
      if (r === 0 || r === 2)
        for (const z of [-1.44, 1.44]) {
          this.box(r === 0 ? 0xb84837 : 0x316881, x - side * 0.18, 2.72, z, 0.17, 2.58, 0.29);
          this.box(0xffce6e, x - side * 0.19, 2.27, z, 0.19, 0.13, 0.32);
        }
    }
    decorate(side, k, r) {
      const x = 3.59 * side;
      this.box(trim[r], x, 2.45, 0, 0.14, 1.43, 1.96);
      this.box(0xffeccb, x - side * 0.093, 2.45, 0, 0.09, 1.28, 1.79);
      this.box(cloth[(k + r) % 4], x - side * 0.15, 2.45, 0, 0.045, 1.1, 1.6);
      this.draw('label', 0xffffff, x - side * 0.18, 2.47, 0, 0.93, 0.93, 1, -side * HALF);
    }
    plant(side, k) {
      const x = 3.08 * side;
      this.shadow(x, 0, 1.32, 1.38);
      this.draw('pot', 0xc1653e, x, 0.344, 0, 0.73, 0.68, 0.73);
      this.draw('tube', 0xec9550, x, 0.66, 0, 0.78, 0.12, 0.78);
      this.draw('tube', 0x654036, x, 0.73, 0, 0.68, 0.02, 0.68);
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4 + k,
          y = 1.02 + (j % 3) * 0.19;
        this.draw(
          'ball',
          [0x57893f, 0x2c6c4b, 0x77a73b][j % 3],
          x + sin(a) * 0.26,
          y,
          cos(a) * 0.31,
          0.28,
          1.04,
          0.19,
          a,
          0.65 + 0.35 * cos(j),
        );
      }
    }
    couch(side, col) {
      const x = side * 3.11;
      this.box(0x533330, x, 0.2, 0, 0.95, 0.21, 2.86);
      this.box(0x245466, x, 0.47, 0, 1.01, 0.5, 2.88);
      this.box(0x21465b, side * 3.47, 0.88, 0, 0.34, 1.05, 2.9);
      for (const z of [-1.32, 1.32]) this.box(0x367184, x, 0.76, z, 1.09, 0.64, 0.29);
      for (const z of [-0.58, 0.58]) {
        this.box(0x418191, x - side * 0.12, 0.76, z, 0.76, 0.19, 1.11);
        this.draw('box', col, x, 0.99, z, 0.28, 0.62, 0.64, 0, 0.22, -side * 0.23);
      }
    }
    cupboard(side, k) {
      this.box(0x226459, 3.12 * side, 0.61, 0, 0.92, 1.18, 3.17);
      for (const z of [-1, 0, 1]) {
        this.box(0x71a899, 2.64 * side, 0.62, z, 0.064, 1.01, 0.93);
        this.box(0xe1b052, 2.57 * side, 0.96, z, 0.07, 0.06, 0.37);
      }
      this.box(0xffedc6, 3.1 * side, 1.235, 0, 1.08, 0.117, 3.21);
      for (let j = 0; j < 3; j++) {
        this.draw('tube', cloth[(k + j) % 4], 3.06 * side, 1.49, 0.53 * j, 0.37, 0.4, 0.37);
        this.draw('tube', 0xffd886, 3.06 * side, 1.71, 0.53 * j, 0.4, 0.065, 0.4);
      }
    }
    washer(side) {
      const x = side * 3.1;
      this.box(0xf8f6ed, x, 0.72, 0, 1.06, 1.43, 1.49);
      this.box(0xd4dce6, x - side * 0.55, 1.23, 0, 0.07, 0.21, 1.45);
      this.draw('tube', 0x668295, x - side * 0.57, 0.65, 0, 0.94, 0.14, 0.94, 0, 0, HALF);
      this.draw('tube', 0x213854, x - side * 0.66, 0.65, 0, 0.74, 0.091, 0.74, 0, 0, HALF);
      this.box(0x346270, x - side * 0.6, 1.23, 0.32, 0.05, 0.13, 0.49);
      for (let j = 0; j < 3; j++) this.box(cloth[j], x, 1.49 + 0.13 * j, 0.18, 0.78, 0.13, 0.87);
    }
    table(side, k) {
      for (const z of [-0.75, 0.75]) this.box(0x77472a, 2.83 * side, 0.48, z, 0.117, 1.03, 0.117);
      this.box(0xa45f32, 3.09 * side, 1, 0, 1.0, 0.13, 1.83);
      this.draw('pot', cloth[k % 4], 3.2 * side, 1.24, 0, 0.38, 0.4, 0.38);
      this.ball(0xffdb62, 3.21 * side, 1.54, 0, 0.43, 0.35, 0.43);
    }
    burst(m, type) {
      if (this.bursts.length >= 6) this.bursts.shift();
      this.bursts.push({ x: m.x, y: m.y, z: m.distance, t: m.time, type });
    }
    effects(m, end) {
      const now = m.time + end;
      while (this.bursts.length && now - this.bursts[0].t > 0.52) this.bursts.shift();
      for (const b of this.bursts) {
        const u = clamp((now - b.t) / 0.52, 0, 1),
          fish = b.type === 'fish',
          dust = b.type === 'land';
        // Keep pickup glints on the far side of the head during a shoulder look.
        this.path.move(fish ? m.distance + 0.86 : b.z + (m.distance - b.z) * 0.72);
        for (let j = 0; j < (dust ? 6 : 9); j++) {
          const a = j * 2.4,
            v = 0.13 + u * (dust ? 0.77 : 0.8),
            x = b.x + cos(a) * v;
          const y = dust ? 0.04 + 0.16 * sin(u * PI) : b.y + 0.52 + sin(a) * v * 0.7 + 0.7 * u;
          const w = (1 - u) * (dust ? 0.105 : 0.065);
          if (y < 0.025) continue;
          if (dust) this.ball(0xe4be90, x, y, 0.45 + 0.31 * sin(a), w * 1.5, w, w);
          else {
            const col = fish ? (j % 2 ? 0xffffa1 : 0xffb511) : j % 2 ? 0xf04c26 : 0xffedb5;
            this.box(col, x, y, 0.1, 0.035 * (1 - u), w * 2.15, w * 0.44, 0, a + u * 4);
            if (fish) this.box(col, x, y, 0.1, w * 1.9, w * 0.35, w * 0.43, 0, a + u * 4);
          }
        }
      }
      this.path.move(m.distance);
    }
    parcelShelf(side, k) {
      const x = side * 3.17;
      for (const z of [-1.52, 1.52]) {
        this.box(0x2a4159, x, 1.74, z, 0.83, 3.48, 0.08);
        this.box(0xfbc447, x - side * 0.41, 1.05, z, 0.09, 0.51, 0.14);
      }
      for (let shelf = 0; shelf < 3; shelf++) {
        const y = shelf * 1.03 + 0.24;
        this.box(0x39546d, x, y, 0, 0.91, 0.11, 3.12);
        this.box(0xfeac3d, x - side * 0.455, y, 0, 0.037, 0.071, 3.12);
        for (let col = -1; col <= 1; col++) {
          const code = (col + 1 + k + shelf) % 3,
            h = 0.49 + code * 0.16;
          this.box([0xc78545, 0xe5ac6a, 0xb77841][code], x, y + h * 0.5 + 0.06, col * 0.97, 0.71, h, 0.9);
          this.box(0xf7d39a, x, y + h * 0.5 + 0.06, col * 0.97, 0.726, h + 0.016, 0.128);
          this.box(0xffedc2, x - side * 0.366, y + h * 0.57, col * 0.97 + 0.21, 0.021, 0.23, 0.228);
        }
      }
      this.box(0x2a4159, x, 3.38, 0, 0.92, 0.17, 3.12);
      if (k % 2 === 0) this.draw('parcels', 0xffffff, x - side * 0.472, 3.34, 0, 1.62, 0.5, 1, -side * HALF);
    }
    cart(o, dz) {
      const x = o.x,
        dir = o.openLane;
      this.shadow(x, 0, 3.05, 1.41);
      for (const side of [-1, 1]) {
        const cx = x + side * 0.88;
        for (const z of [-0.34, 0.34]) {
          this.draw('tube', 0x192737, cx, 0.183, z, 0.36, 0.15, 0.36, 0, HALF);
          this.draw('tube', 0xc6dddf, cx, 0.183, z + 0.081, 0.19, 0.033, 0.19, 0, HALF);
        }
        this.box(0xf7e7ba, x + side * 1.09, 0.88, 0, 0.085, 1.15, 0.87);
      }
      this.box(0x235878, x, 0.84, 0, 2.23, 1.04, 0.86);
      for (const y of [0.38, 1.34]) this.box(0xb5dedb, x, y, 0, 2.35, 0.125, 0.95);
      for (let i = -4; i <= 4; i++) this.box(0x78adaf, x + i * 0.23, 0.86, 0.44, 0.08, 0.83, 0.042);
      for (let i = -1; i <= 1; i++)
        this.ball(cloth[i + 1], x + i * 0.65, 1.37, 0.035, 0.83, 0.54 + 0.12 * sin(2 * i), 0.69);
      this.draw('laundry', 0xffffff, x, 0.889, 0.48, 1.29, 0.4, 1);
      if (dz > 1.25)
        for (const side of [-1, 1])
          this.draw(
            'glow',
            0xffed69,
            1.65 * dir + side * 0.146,
            0.026,
            0.9,
            0.41,
            0.026,
            0.103,
            side * -0.63,
          );
    }
    // The guide follows the original route even while the magnet pulls fish toward Ted.
    thread(m) {
      let prev;
      for (const fish of m.pickups) {
        if (fish.bonus || fish.z < m.distance - 3) continue;
        if (fish.z > m.distance + 27) break;
        if (prev) {
          const dz = fish.z - prev.z,
            dx = (fish.lane - prev.lane) * 1.65;
          const count = Math.ceil(Math.hypot(dz, dx) / 0.38);
          for (let i = 0; i < count; i++) {
            const a = (i + 0.5) / count,
              z = prev.z + a * dz;
            if (z < m.distance + 0.25) continue;
            this.path.move(z);
            this.draw(
              'glow',
              0xffe457,
              prev.lane * 1.65 + a * dx,
              0.045,
              0,
              0.079,
              0.033,
              0.29,
              -Math.atan2(dx, dz),
            );
          }
        }
        prev = fish;
      }
    }
    obstacles(m) {
      const p = this.path;
      for (const o of m.obstacles) {
        const dz = o.z - m.distance;
        if (dz < -2.8 || dz > 36) continue;
        p.move(o.z);
        const x = 1.65 * o.lane;
        if (
          (m.effects.ghost || m.effects.boost || m.recovery || o.protected) &&
          dz < 0.82 &&
          (o.kind !== 'box' || Math.abs(m.x - x) < 0.88)
        ) {
          if (dz > -0.25) this.draw('trail', 0xffffff, m.x, 0.044, 0.07, 0.74, 0.74, 1, 0, -HALF);
          continue;
        }
        if (this.hazard(o, m, dz, x)) continue;
        if (o.kind === 'cart') {
          if (dz > -0.55 || Math.abs(o.x - m.x) > 1.4) this.cart(o, dz);
        } else if (o.kind === 'box') {
          const hit = o.passed && Math.abs(x - m.x) < 0.83;
          const h = 1.42 * clamp(hit ? (dz + 0.53) / 1.19 : (dz + 2.8) / 2, 0.004, 1);
          this.shadow(x, 0, 1.98, 1.61);
          this.box(0xbe7336, x, h * 0.5, 0, 1.23, h, 1.06);
          this.box(0xeaab60, x, h * 0.905, 0, 1.27, h * 0.18, 1.09);
          this.box(0xf9c678, x, h * 0.5, 0, 0.194, h * 1.007, 1.1);
          this.box(0x73422b, x, h * 0.135, 0.538, 1.235, h * 0.086, 0.025);
          this.box(0xffdeb0, x + 0.244, h * 0.53, 0.553, 0.54, h * 0.36, 0.032);
          this.draw('label', 0xffffff, x + 0.244, h * 0.53, 0.572, 0.433, h * 0.29, 1);
          this.box(0x774435, x - 0.365, h * 0.64, 0.544, 0.25, 0.061, 0.03);
        } else if (o.kind === 'jump') {
          this.shadow(0, 0, 6.2, 1.04);
          this.box(0x791f2b, 0, 0.17, 0, 5.48, 0.34, 0.49);
          this.box(0xe04633, 0, 0.27, 0, 5.52, 0.25, 0.5);
          this.box(0xffd776, 0, 0.38, 0, 5.55, 0.065, 0.52);
          for (const x of [-2.5, -1.65, -0.8, 0, 0.8, 1.65, 2.5]) {
            this.box(0xffda8a, x - 0.077, 0.212, 0.259, 0.254, 0.078, 0.027, 0, 0.68);
            this.box(0xffda8a, x + 0.077, 0.212, 0.259, 0.254, 0.078, 0.027, 0, -0.68);
          }
        } else {
          // The shelf lifts out of camera view once Ted is under it.
          const lift = max(0, -dz + (o.passed ? 0.25 : -0.32)) * 4.9;
          for (const x of [-2.65, 2.65]) {
            this.box(0x612d21, x, 0.93, 0, 0.17, 1.86, 0.41);
            this.shadow(x, 0, 0.81, 0.91);
          }
          this.box(0x267c87, 0, 1.18 + lift, 0, 5.44, 1.02, 0.46);
          this.box(0x103855, 0, 0.71 + lift, 0, 5.52, 0.134, 0.51);
          this.box(0x77472b, 0, 1.74 + lift, 0, 5.69, 0.17, 0.61);
          for (const x of [-1.65, 0, 1.65]) {
            this.box(0xffdf78, x - 0.143, 1.18 + lift, 0.244, 0.468, 0.144, 0.039, 0, -0.73);
            this.box(0xffdf78, x + 0.143, 1.18 + lift, 0.244, 0.468, 0.144, 0.039, 0, 0.73);
            this.box(0xffdf78, x, 1.325 + lift, 0.244, 0.144, 0.49, 0.039);
            this.box(0xe95b43, x, 1.88 + lift, 0, 0.72, 0.156, 0.49);
            this.box(0xffc354, x + 0.092, 2.02 + lift, 0, 0.69, 0.139, 0.47);
          }
        }
      }
      for (const t of m.turns) {
        const dz = t.z - m.distance;
        if (dz < -9 || dz > 29) continue;
        if (t.fork && !t.accepted && !t.passed) {
          p.move(t.z);
          this.box(0xbd8354, 0, -0.09, -4.6, 22, 0.14, 9.6);
          this.box(0x315568, 0, 2.4, -9, 22, 5, 0.2);
          for (const side of [-1, 1]) {
            this.box(0x473222, side * 1.65, 2.32, -2.8, 3.28, 1.15, 0.1);
            this.draw(side < 0 ? 'safe' : 'fast', 0xffffff, side * 1.65, 2.32, -2.72, 3.16, 1, 1);
          }
          continue;
        }
        for (let j = 0; j < 4; j++) {
          p.move(t.z + 1.1 + j * 1.91);
          const x = -t.dir * 3.43,
            flip = t.dir === 1 ? 0 : PI;
          this.box(0xffcf48, x, 1.64, 0, 0.096, 1.63, 1.69);
          this.draw('sign', 0xffffff, x + t.dir * 0.065, 1.64, 0, 1.46, 1.42, 1, t.dir * HALF, 0, flip);
        }
      }
      for (const power of m.powers) {
        const dz = power.z - m.distance;
        if (power.taken || dz < -0.21 || dz > 37) continue;
        p.move(power.z);
        const x = power.lane * 1.65,
          a = m.time * 3.7 + power.z;
        this.shadow(x, 0, 1.25, 0.72);
        this.draw(
          power.kind,
          0xffffff,
          x,
          power.y + 0.12 * sin(a),
          0,
          1.27,
          1.27,
          1,
          0.35 * sin(a * 0.9),
          0,
          0.084 * sin(a * 0.82),
        );
      }
      if (m.effects.magnet) this.thread(m);
      if (m.effects.ghost)
        for (let i = 0; i < 9; i++) {
          p.move(m.distance + (i - (m.distance % 0.96) / 0.96) * 0.96);
          this.draw('trail', 0xffffff, m.x + (i % 2 ? 0.18 : -0.18), 0.04, 0, 0.46, 0.53, 1, 0, -HALF);
        }
      for (const item of m.pickups) {
        if (item.taken || item.z - m.distance < -0.35 || item.z - m.distance > 32) continue;
        if (item.bonus && !m.effects.magnet && !item.pull) continue;
        const t = item.pull || 0,
          blend = t * t * (3 - 2 * t);
        p.move(item.z - (item.z - m.distance) * blend * 0.67);
        const x = item.lane * 1.65 * (1 - blend) + m.x * blend,
          a = sin(m.time * 3 + item.z * 0.4),
          y = (item.y + 0.055 * a) * (1 - blend) + (0.48 + m.y) * blend + 0.39 * sin(PI * t),
          fishColor = item.value === 3 ? 0xffcf19 : item.value === 2 ? 0xc1deed : 0xf18536;
        this.shadow(x, 0, 0.55, 0.32);
        this.draw('coin', fishColor, x, y, 0, 0.46, 0.293, 0.174, 0, 0, 0.16 * a);
        this.draw('pot', fishColor, x - 0.221, y - 0.023 * a, 0, 0.28, 0.17, 0.169, 0, 0, 1.48 + 0.16 * a);
        this.ball(0x602b14, x + 0.114, y + 0.034, 0.072, 0.048, 0.048, 0.039);
        this.ball(0xfff9cb, x + 0.018, y + 0.078, 0.068, 0.122, 0.032, 0.028, 0.078 * a);
        this.draw('coin', fishColor, x, y + 0.117, 0, 0.149, 0.094, 0.06, 0, 0, -0.63);
      }
      p.move(m.distance);
    }
    vacuum(m, ending) {
      const p = this.path;
      p.move(m.distance);
      const x = m.x * 0.86 + 0.06 * sin(m.time * 14);
      const z = 2.29 - 1.02 * this.pressure + 0.16 * this.narrow - ending * 0.64;
      const y = 0.03 + 0.017 * sin(m.time * 21);
      this.shadow(x, z, 2.43, 1.19);
      this.box(0x232734, x, y + 0.094, z, 1.94, 0.165, 0.51);
      this.box(0xe02222, x, y + 0.233, z, 1.91, 0.199, 0.477);
      this.box(0x880f22, x, y + 0.262, z + 0.134, 1.69, 0.16, 0.3);
      this.box(0xff5a35, x, y + 0.344, z - 0.151, 1.68, 0.025, 0.061);
      for (const d of [-1, 1]) {
        this.box(0x1d2637, x + d * 0.919, y + 0.143, z, 0.135, 0.213, 0.55);
        this.box(0xffdaa0, x + d * 0.678, y + 0.339, z + 0.016, 0.223, 0.042, 0.096);
      }
      this.ball(0x2a2f3a, x, y + 0.279, z + 0.121, 0.739, 0.651, 0.592);
      this.draw('tube', 0x222632, x, y + 0.544, z + 0.802, 0.433, 1.54, 0.433, 0, 1.23);
      for (let j = 0; j < 10; j++)
        this.draw(
          'tube',
          0x495260,
          x,
          y + 0.37 + j * 0.037,
          z + 0.32 + j * 0.104,
          0.49,
          0.041,
          0.49,
          0,
          1.23,
        );
    }
    render(m, dt, pose) {
      for (const b of this.batches) b.mesh.count = 0;
      this.motion = pose.motion;
      this.path.set(m);
      this.sky(m, dt);
      this.environment(m);
      this.routeDetails(m);
      this.setPiece(m);
      if (!pose.intro || pose.pullback > 0.55) this.obstacles(m);
      else this.path.move(m.distance);
      const cam = this.camera,
        k = this.narrow;
      const follow = 1 - exp(-(11 + 6 * k) * dt);
      this.camX += (m.x * (0.68 + 0.21 * k) - this.camX) * follow;
      const danger =
        m.danger > 0
          ? 0.72 + 0.28 * min(1, m.danger / 3)
          : max(0, min(1, (3.05 - m.time) * 0.55), 0.46 * abs(pose.look));
      const pursuit =
        (m.section.scene === 'chase' && m.sceneTime < 5) ||
        (m.section.scene === 'escape' && m.sceneTime > 2.8 && m.sceneTime < 5);
      this.pressure +=
        ((pose.caught ? 1 : pursuit ? max(0.85, danger) : danger) - this.pressure) * (1 - exp(-6 * dt));
      const end = pose.end || 0;
      if (!pose.intro || pose.pullback > 0.78) this.vacuum(m, end);
      if (pose.motion) this.effects(m, end * 0.52);
      this.path.move(m.distance);
      this.shadow(m.x, 0.02, 1.37 - m.y * 0.23, 1.85 - m.y * 0.18);
      const root = this.cat.root;
      root.position.set(m.x, m.y * (1 - end) + end * 0.43 + m.rail * 0.29, 0);
      root.rotation.y = pose.intro
        ? PI * (1 - pose.turn)
        : -pose.lean * 0.235 + pose.slip * 0.33 * sin(m.time * 19);
      root.rotation.z = -0.19 * pose.bank + pose.slip * 0.19 * sin(m.time * 22);
      if (pose.intro) root.position.y = 0.157 * sin(pose.turn * PI);
      this.cat.update(dt, pose);
      for (const b of this.batches) b.done();
      const shake = (pose.shake || 0) + (pursuit && pose.motion ? 0.29 : 0);
      const targetZoom = pose.motion && !pose.intro ? clamp((m.speed - 6.3) * 0.061, 0, 0.66) : 0;
      this.zoom += (targetZoom - this.zoom) * (1 - exp(-3.7 * dt));
      cam.position.set(
        this.camX + shake * 0.05 * sin(81 * m.time),
        1.83 + this.zoom * 0.34 + 0.25 * k + shake * 0.044 * sin(40 * m.time) + 0.089 * m.y,
        3.34 + 0.57 * k + this.zoom,
      );
      const turn = this.path.turn;
      let yaw = 0;
      if (turn && pose.motion !== false) {
        const f = clamp((m.distance - turn.z + 3) / 12, 0, 1);
        yaw = -turn.dir * sin(f * PI) * 0.139;
      }
      cam.rotation.set(-0.202 + 0.019 * k + 0.025 * m.y, yaw, -pose.lean * 0.014 - 0.026 * pose.bank, 'YXZ');
      if (pose.intro) {
        const t = 1 - pose.pullback;
        cam.position.z += (1.71 + 0.49 * k - cam.position.z) * t;
        cam.position.y += (0.918 - cam.position.y) * t;
        cam.rotation.x += (-0.132 - cam.rotation.x) * t;
      }
      this.renderer.render(this.scene, cam);
      return this.cat.contacts;
    }
  }
  window.TedWorld = TedWorld;
})();
