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
    0xb68d71, 0x88a297, 0x768899, 0x66887a, 0xa87857, 0x88ddec, 0xf1bd81, 0xdb7157, 0x364261, 0x73a866,
    0xaedadd,
  ];
  const dado = [
    0x23474a, 0x9d6848, 0x415666, 0x315550, 0x394354, 0xe0ad79, 0x85462b, 0xad4c36, 0x213040, 0x45844a,
    0x217f83,
  ];
  const trim = [
    0x764126, 0x994823, 0x34557a, 0x24584b, 0x293f5b, 0x73443b, 0x673b25, 0x552b26, 0x101e2e, 0x685226,
    0x253f59,
  ];
  const cloth = [0x853b32, 0x254e51, 0xb7783e, 0x465e66];
  const clamp = (x, a, b) => max(a, min(x, b));

  class Path {
    set(m, motion) {
      this.s = m.distance;
      this.clock = motion ? m.time : 0;
      this.bridge = m.rooms.find((r) => r.room === 9 && r.z <= this.s + 48 && r.z >= this.s - 135);
      this.bridgeEnd = this.bridge && m.turns.find((t) => t.z > this.bridge.z)?.z;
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
      const f = clamp((s - section.z) / (section.gradeLength || 39), 0, 1);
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
      // Anchor both ends of the suspension bridge. The same lateral offset is
      // applied to the deck, the guide, obstacles and Ted in track space.
      this.sway = 0;
      if (this.clock && this.bridge && s > this.bridge.z && s < this.bridgeEnd) {
        const u = (s - this.bridge.z) / (this.bridgeEnd - this.bridge.z);
        this.sway = 0.21 * sin(u * PI) * sin(this.clock * 2.9 + u * 3);
        this.x += this.sway * this.right;
        this.z -= this.sway * this.side;
      }
    }
  }
  // A shared rounded cube for upholstered and enamel objects.
  function roundedCube(radius) {
    const geometry = new T.BoxGeometry(1, 1, 6, 6, 6);
    const { position, normal } = geometry.attributes;
    const v = new T.Vector3(), core = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      core.copy(v).clampScalar(radius - 0.5, 0.5 - radius);
      v.sub(core).normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(radius).add(core);
      position.setXYZ(i, v.x, v.y, v.z);
    }
    return geometry;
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
    constructor(scene, map, roof) {
      this.g = new T.BufferGeometry();
      // Regular decks split into up to three lanes per strip. A roof also
      // needs space for the individual tiles at the moving break fronts.
      const capacity = 6 * (roof ? 768 : 384);
      this.pos = new T.BufferAttribute(new Float32Array(3 * capacity), 3);
      this.uv = new T.BufferAttribute(new Float32Array(2 * capacity), 2);
      this.g.setAttribute('position', this.pos);
      this.g.setAttribute('uv', this.uv);
      const floor = new T.Mesh(this.g, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
      floor.frustumCulled = false;
      scene.add(floor);
    }
    slice(a, b, from, to, age = 0, slide = 0) {
      // Clip in track space; preserve UVs across holes and partial end slices.
      const n = this.n;
      const centre = (from + to) / 2;
      const angle = age * (3.4 + sin(a.s * 13)) * (centre < 0 ? -1 : 1);
      const c = cos(angle), h = sin(angle);
      const vertex = (i, p, x) => {
        const offset = centre + (x - centre) * c + slide;
        // The high edge pivots down from deck height. Neither end may lift
        // through Ted or the surviving lane when the board starts rotating.
        const y = p.y - 8.8 * age * age + (x - centre) * h - abs(h) * (to - from) / 2;
        this.pos.setXYZ(n + i, p.x + offset * p.right, y, p.z - offset * p.side);
        this.uv.setXY(n + i, 0.5 + x / (2 * WIDTH), p.s / 8);
      };
      vertex(0, a, from);
      vertex(1, a, to);
      vertex(2, b, from);
      vertex(3, a, to);
      vertex(4, b, to);
      vertex(5, b, from);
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
      const finish = (map, shininess, specular, bumpScale) => new T.MeshPhongMaterial({
        map, bumpMap: map, bumpScale, shininess, specular,
      });
      const enamel = finish(mats.metal, 48, 0x7c7974, 0.002);
      const clay = finish(mats.clay, 9, 0x17110f, 0.009);
      this.pools = {
        box: new Pool(sc, new T.BoxGeometry(), solid, 2200),
        wood: new Pool(sc, new T.BoxGeometry(), finish(mats.wood, 18, 0x2b1c11, 0.007), 1000),
        cloth: new Pool(sc, roundedCube(0.185), finish(mats.cloth, 6, 0x171719, 0.004), 160),
        metal: new Pool(sc, roundedCube(0.09), enamel, 250),
        clay: new Pool(sc, new T.BoxGeometry(), clay, 600),
        ball: new Pool(sc, new T.SphereGeometry(0.5, 12, 8), solid, 650),
        small: new Pool(sc, new T.SphereGeometry(0.5, 7, 5), solid, 580),
        tube: new Pool(sc, new T.CylinderGeometry(0.5, 0.5, 1, 16), solid, 480),
        pot: new Pool(sc, new T.CylinderGeometry(0.5, 0.32, 1, 12), clay, 160),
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
      this.pools.glow = new Pool(sc, new T.BoxGeometry(), new T.MeshBasicMaterial(), 320);
      this.pools.halo = new Pool(sc, square, basic(mats.halo, {
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      }), 120);
      this.pools.salon = new Pool(sc, square, basic(mats.window), 24);
      this.pools.facade = new Pool(sc, square, basic(mats.window), 24);
      if (location.protocol !== 'file:') {
        const load = (name, ready) => new T.TextureLoader().load(name, (map) => {
          map.colorSpace = T.SRGBColorSpace;
          ready(map);
        });
        load('alps.webp', (map) => {
          map.anisotropy = 8;
          this.panorama = map;
          const view = map.clone();
          view.needsUpdate = true;
          this.pools.window.mesh.material.map = view;
          this.resize();
        });
        load('courtyard.webp', (map) => {
          map.anisotropy = 8;
          this.pools.facade.mesh.material.map = map;
        });
        load('salon.webp', (map) => {
          map.anisotropy = 8;
          this.pools.salon.mesh.material.map = map;
          this.salon = true;
        });
      }
      this.batches = Object.values(this.pools);
      this.floors = mats.floors.map((map, room) => new Floor(sc, map, room === 7));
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
      if (this.panorama) {
        const sky = this.panorama;
        sky.repeat.set(min(1, a / 2), min(1, 2 / a));
        sky.offset.set((1 - sky.repeat.x) * 0.5, (1 - sky.repeat.y) * 0.5);
      }
      this.narrow = clamp((1.28 - a) / 0.8, 0, 1);
      this.camera.fov = 53 + 13 * this.narrow;
      this.camera.updateProjectionMatrix();
    }
    reset(collar) {
      this.camX = 0;
      this.pressure = 1;
      this.zoom = this.pullAway = 0;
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
    wood(c, x, y, z, w, h, d, ry = 0, rz = 0) {
      this.draw('wood', c, x, y, z, w, h, d, ry, 0, rz);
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
    isOutside(room) {
      return room === 5 || room === 7 || room === 9;
    }
    roomAt(s) {
      let room = this.rooms[0].room;
      for (const r of this.rooms) {
        if (r.z > s) break;
        room = r.portal ? TedRunModel.floorAt(r, s) : r.room;
      }
      return room;
    }
    deckSlice(a, b, gaps, m) {
      const mid = (a.s + b.s) / 2;
      const room = this.roomAt(mid);
      const surface = this.floors[room];
      const behind = this.motion && (room === 9 || room === 3 || room === 7) && b.s < m.distance - 0.55;
      const row = gaps.find((o) => abs(mid - o.z) < o.half);
      if (!behind && (!row || (this.motion && m.breakAge(row) < 0))) {
        surface.slice(a, b, -WIDTH, WIDTH);
        return;
      }
      const edges = [-WIDTH, -0.825, 0.825, WIDTH];
      for (let lane = -1; lane <= 1; lane++) {
        const gap = row && gaps.find((o) => o.z === row.z && (o.prop === 'gap' || o.lane === lane));
        const start = edges[lane + 1], stop = edges[lane + 2];
        if (gap && !this.motion) continue;
        if (!gap && !behind) {
          surface.slice(a, b, start, stop);
          continue;
        }
        // Each board retains its real UVs from the intact floor. The intact
        // route only gives way after Ted has cleared it, including on landing.
        const age = gap ? m.breakAge(gap) : (m.distance - b.s - 0.55) / 3.5;
        const tiles = room === 7;
        const parts = tiles ? Math.ceil((stop - start) / 0.5) : 1;
        for (let j = 0; j < parts; j++) {
          const delay = gap ? 0.12 * (1 + sin(mid * 14 + lane * 2 + j)) : 0;
          const elapsed = max(0, age - delay);
          const t = tiles ? max(0, elapsed - 0.16) : elapsed;
          if (t > 0.79) continue;
          const width = (stop - start) / parts;
          const slide = tiles ? (lane || 1) * min(0.64, 4.6 * elapsed * elapsed) : 0;
          surface.slice(a, b, start + j * width, start + (j + 1) * width, t, slide);
        }
      }
    }
    junction(turn, m) {
      // Build the T once in the incoming reference frame. Both exits stay
      // put while the track beyond the doorway is routed left or right.
      this.path.move(turn.z);
      const width = R + WIDTH;
      this.wood(0xb17e55, 0, -0.09, -width / 2, 2 * R + 0.04, 0.18, width + 0.02);
      this.box(0x315568, 0, 2.45, -width - 0.1, 2 * R + 0.3, 5, 0.2);
      this.wood(0x644331, 0, 0.28, -width, 2 * R, 0.56, 0.14);
      this.box(0xe2c7a3, 0, 4.99, -width / 2, 2 * R + 0.4, 0.24, width + 0.6);
      for (const side of [-1, 1]) {
        this.wood(0x493022, side * 2.16, 2.34, -width + 0.12, 3.68, 1.24, 0.15);
        this.draw(side < 0 ? 'safe' : 'fast', 0xffffff, side * 2.16, 2.34,
          -width + 0.21, 3.54, 1.1, 1);
        // Fill the inside corners, leaving the full track width at each exit.
        this.box(0x315568, side * (R + WIDTH) / 2, 2.41, -(R - WIDTH) / 2,
          R - WIDTH + 0.08, 4.98, R - WIDTH + 0.05);
        for (const z of [-width, -R + WIDTH]) {
          this.wood(0x593827, side * R, 2.4, z, 0.26, 5, 0.26);
        }
        this.wood(0x593827, side * R, 4.68, -R, 0.34, 0.42, 2 * WIDTH);
      }
      // The unchosen living room still needs a floor and walls when looking
      // across the junction. Its full geometry now runs out onto the balcony.
      if (turn.dir > 0) {
        this.wood(0x915838, -R - 4, -0.09, -R, 8, 0.18, 2 * WIDTH);
        this.box(walls[0], -R - 4, 4.99, -R, 8, 0.24, 2 * WIDTH);
        for (const side of [-1, 1]) {
          this.box(walls[0], -R - 4, 2.44, -R + side * WIDTH, 8, 5, 0.2);
          this.box(dado[0], -R - 4, 0.52, -R + side * WIDTH, 8, 1.04, 0.32);
        }
        this.box(dado[0], -R - 8, 2.44, -R, 0.2, 5, 2 * WIDTH);
      }
      this.breakWall(turn, m);
    }
    environment(m) {
      const p = this.path,
        begin = floor(m.distance) - 6,
        end = begin + 48;
      for (const f of this.floors) f.n = 0;
      const gaps = m.obstacles.filter((o) => o.half && o.z + o.half > begin && o.z - o.half < end);
      const turn = p.turn;
      const fork = turn?.fork && turn.z <= end && turn.z + 8 >= begin - 2;
      if (fork) this.junction(turn, m);
      const cuts = new Set();
      // Put the change of flooring exactly on the window sill / doorway.
      for (const room of m.rooms) {
        for (const z of [room.portal, room.apartment]) {
          if (z && z > begin && z < end) cuts.add(z);
        }
      }
      if (fork) {
        cuts.add(clamp(turn.z, begin, end));
        cuts.add(clamp(turn.z + 8, begin, end));
      }
      for (let s = begin; s <= end; s += 0.5) cuts.add(s);
      for (const o of gaps) {
        cuts.add(max(begin, o.z - o.half));
        cuts.add(min(end, o.z + o.half));
        if (o.lane === 1 && this.roomAt(o.z) === 9) this.arch(o.z + o.half + 2);
        if (!this.motion || m.breakAge(o) >= 0) this.fracture(o, m);
        else if (m.breakAge(o) > -0.42) this.cracks(o);
      }
      let a;
      for (const s of [...cuts].sort((x, y) => x - y)) {
        p.move(s);
        const b = { s, x: p.x, z: p.z, y: p.y, right: p.right, side: p.side };
        if (a && (!fork || s <= turn.z || a.s >= turn.z + 8)) this.deckSlice(a, b, gaps, m);
        a = b;
      }
      for (const f of this.floors) f.done();
      // Seal the far end in full fog, including when viewed from an outdoor section.
      if (!this.isOutside(this.roomAt(end - 0.5))) {
        p.move(end);
        this.box(0x584335, 0, 2.45, 0, 7.9, 5.3, 0.12);
      }
      for (let s = begin; s < end; s++) {
        if (fork && s + 0.5 >= turn.z && s + 0.5 < turn.z + 8) continue;
        const rm = this.roomAt(s + 0.5);
        const curved = turn && s > turn.z - 1 && s < turn.z + 8;
        p.move(s + 0.5);
        const len = curved ? 1.81 : 1.035;
        if (this.isOutside(rm)) {
          this.outside(rm, s, len, gaps.find((o) => abs(o.z - s - 0.5) < o.half + 0.5));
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
          const salon = room === 0 && this.salon;
          if (m.obstacles.some((o) => o.prop === 'wardrobe' && o.lane === side && abs(o.z - s) < 2.4)) {
            if (!salon) this.window(side, room);
            continue;
          }
          if (salon && i % 2 === 0 && (!turn || s < turn.z - 4 || s > turn.z + 12)) {
            this.draw('salon', 0xffffff, side * 3.54, 2.43, 0, 8.01, 4.89, 1, -side * HALF);
            this.box(0x412924, side * 3.49, 2.45, 4, 0.19, 4.89, 0.19);
          }
          if (gaps.some((o) => abs(o.z - s) < o.half + 1.45 && o.lane === side)) {
            if (!salon) this.window(side, room);
            continue;
          }
          if (
            s >= m.section.z &&
            s - m.section.z < 60 &&
            ((m.section.scene === 'chase' && side === (m.section.mirror ? -1 : 1)) ||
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
          if (!salon) {
            if (side === -1 || code === 0 || room === 3) this.window(side, room);
            else this.decorate(side, code, room);
          }
          if (code === 2 || (room === 3 && code !== 1)) this.plant(side, code);
          else if (room === 0 && code === 1) this.couch(side, cloth[k % 4]);
          else if (room === 1 && code !== 0) this.cupboard(side, k);
          else if (room === 2 && code % 2) this.washer(side);
          else if (code === 3 && room !== 3) this.table(side, k);
        }
        if (i % 2 === 0) {
          this.wood(trim[room], 0, 4.74, 0, 7.55, 0.35, 0.21);
          this.draw('tube', 0x42343a, 0, 4.35, 0, 0.044, 0.65, 0.044);
          this.draw('pot', 0x62452d, 0, 3.96, 0, 0.81, 0.29, 0.81, 0, PI);
          this.ball(0xffedb6, 0, 3.83, 0, 0.49, 0.32, 0.49);
          this.draw('halo', 0xffbe65, 0, 3.78, 0.3, 2.35, 2.35, 1);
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
          this.box(r === 0 ? 0x7a2631 : 0x316881, x - side * 0.18, 2.72, z, 0.17, 2.58, 0.29);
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
      this.shadow(x, 0, 1.8, 3.54);
      this.wood(0x533330, x, 0.2, 0, 0.95, 0.21, 2.86);
      this.draw('cloth', 0x245466, x, 0.47, 0, 1.01, 0.5, 2.88);
      this.draw('cloth', 0x21465b, side * 3.47, 0.88, 0, 0.34, 1.05, 2.9);
      for (const z of [-1.32, 1.32]) this.draw('cloth', 0x367184, x, 0.76, z, 1.09, 0.64, 0.29);
      for (const z of [-0.58, 0.58]) {
        this.draw('cloth', 0x418191, x - side * 0.12, 0.76, z, 0.76, 0.19, 1.11);
        this.draw('cloth', col, x, 0.99, z, 0.28, 0.62, 0.64, 0, 0.22, -side * 0.23);
      }
    }
    cupboard(side, k) {
      this.shadow(side * 3.05, 0, 1.78, 3.78);
      this.wood(0x31665a, 3.12 * side, 0.61, 0, 0.92, 1.18, 3.17);
      for (const z of [-1, 0, 1]) {
        this.wood(0x36534b, 2.61 * side, 0.62, z, 0.08, 1.11, 0.99);
        this.wood(0x71a899, 2.55 * side, 0.62, z, 0.064, 1.01, 0.93);
        this.draw('metal', 0xe1b052, 2.47 * side, 0.96, z, 0.07, 0.06, 0.37);
      }
      this.draw('clay', 0xffedc6, 3.1 * side, 1.235, 0, 1.08, 0.117, 3.21);
      for (let j = 0; j < 3; j++) {
        this.draw('tube', cloth[(k + j) % 4], 3.06 * side, 1.49, 0.53 * j, 0.37, 0.4, 0.37);
        this.draw('tube', 0xffd886, 3.06 * side, 1.71, 0.53 * j, 0.4, 0.065, 0.4);
      }
    }
    washer(side) {
      const x = side * 3.1;
      this.draw('metal', 0xf8f6ed, x, 0.72, 0, 1.06, 1.43, 1.49);
      this.draw('metal', 0xd4dce6, x - side * 0.55, 1.23, 0, 0.07, 0.21, 1.45);
      this.draw('tube', 0x668295, x - side * 0.57, 0.65, 0, 0.94, 0.14, 0.94, 0, 0, HALF);
      this.draw('tube', 0x213854, x - side * 0.66, 0.65, 0, 0.74, 0.091, 0.74, 0, 0, HALF);
      this.draw('metal', 0x346270, x - side * 0.6, 1.23, 0.32, 0.05, 0.13, 0.49);
      for (let j = 0; j < 3; j++) this.draw('metal', cloth[j], x, 1.49 + 0.13 * j, 0.18, 0.78, 0.13, 0.87);
    }
    table(side, k) {
      for (const z of [-0.75, 0.75]) this.wood(0x77472a, 2.83 * side, 0.48, z, 0.117, 1.03, 0.117);
      this.wood(0x542d21, 3.09 * side, 0.913, 0, 0.96, 0.11, 1.77);
      this.wood(0xb27646, 3.09 * side, 1, 0, 1.0, 0.13, 1.83);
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
        if (o.half || dz > 36 || dz < (o.smashedAt === undefined ? -2.8 : -10)) continue;
        p.move(o.z);
        const x = 1.65 * o.lane;
        if (o.smashedAt !== undefined) {
          this.smashed(o, m, x);
          continue;
        }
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
          const h = 1.42 * clamp(hit && !o.crushed ? (dz + 0.53) / 1.19 : (dz + 2.8) / 2, 0.004, 1);
          this.shadow(x, 0, 1.98, 1.61);
          this.wood(0xbe7336, x, h * 0.5, 0, 1.23, h, 1.06);
          this.wood(0xeaab60, x, h * 0.905, 0, 1.27, h * 0.18, 1.09);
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
          const clearance = m.clearance(o);
          p.move(o.z + clearance.offset);
          // Only lift the scenery behind the entire swept contact volume.
          const lift = max(0, -dz - clearance.rear) * 4.9;
          for (const x of [-2.65, 2.65]) {
            this.box(0x612d21, x, 0.93, 0, 0.17, 1.86, 0.41);
            this.shadow(x, 0, 0.81, 0.91);
          }
          this.box(0x267c87, 0, 1.18 + lift, 0, 5.44, 1.02, 0.46);
          this.box(0x103855, 0, clearance.height + 0.067 + lift, 0, 5.52, 0.134, 0.51);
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
        if (t.fork) continue;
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
        // Do not display a left-hand trail before the player picks an exit.
        if (p.turn?.fork && !p.turn.accepted && !p.turn.passed && item.z > p.turn.z) continue;
        if (item.taken || item.z - m.distance < -0.35 || item.z - m.distance > 32) continue;
        if (item.bonus && !m.effects.magnet && !item.pull) continue;
        const t = item.pull || 0,
          blend = t * t * (3 - 2 * t);
        p.move(item.z - (item.z - m.distance) * blend * 0.67);
        const x = item.lane * 1.65 * (1 - blend) + m.x * blend,
          a = sin(m.time * 3 + item.z * 0.4),
          y = (item.y + 0.055 * a) * (1 - blend) + (0.48 + m.y) * blend + 0.39 * sin(PI * t),
          fishColor = item.value === 3 ? 0xffcf19 : item.value === 2 ? 0xffe487 : 0xffb821;
        const choice = p.turn?.chosenAt;
        const reveal = this.motion && choice !== undefined && item.z > p.turn.z
          ? clamp((m.time - choice) / 0.2, 0, 1) : 1;
        if (!reveal) continue;
        if (item.y < 1) this.shadow(x, 0, 0.55 * reveal, 0.32 * reveal);
        this.draw('halo', 0xffa72c, x, y, 0, 1.05 * reveal, 0.85 * reveal, 1);
        this.draw('coin', fishColor, x, y, 0, 0.46 * reveal, 0.293 * reveal, 0.174 * reveal, 0, 0, 0.16 * a);
        this.draw('pot', fishColor, x - 0.221 * reveal, y - 0.023 * a * reveal, 0, 0.28 * reveal, 0.17 * reveal, 0.169 * reveal, 0, 0, 1.48 + 0.16 * a);
        this.ball(0x602b14, x + 0.114 * reveal, y + 0.034 * reveal, 0.072 * reveal, 0.048 * reveal, 0.048 * reveal, 0.039 * reveal);
        this.ball(0xfff9cb, x + 0.018 * reveal, y + 0.078 * reveal, 0.068 * reveal, 0.122 * reveal, 0.032 * reveal, 0.028 * reveal, 0.078 * a);
        this.draw('coin', fishColor, x, y + 0.117 * reveal, 0, 0.149 * reveal, 0.094 * reveal, 0.06 * reveal, 0, 0, -0.63);
      }
      p.move(m.distance);
    }
    vacuum(m, ending) {
      const p = this.path;
      p.move(m.distance);
      const x = m.x * 0.86 + 0.06 * sin(m.time * 14);
      const z = 2.29 - 1.02 * this.pressure + 0.16 * this.narrow - ending * 0.64;
      const y = 0.03 + 0.017 * sin(m.time * 21);
      if (![3, 7, 9].includes(m.room) || !this.motion) this.shadow(x, z, 2.43, 1.19);
      this.draw('metal', 0x232734, x, y + 0.094, z, 1.94, 0.165, 0.51);
      this.draw('metal', 0xe02222, x, y + 0.233, z, 1.91, 0.199, 0.477);
      this.draw('metal', 0x880f22, x, y + 0.262, z + 0.134, 1.69, 0.16, 0.3);
      this.draw('metal', 0xff5a35, x, y + 0.344, z - 0.151, 1.68, 0.025, 0.061);
      for (const d of [-1, 1]) {
        this.draw('metal', 0x1d2637, x + d * 0.919, y + 0.143, z, 0.135, 0.213, 0.55);
        this.draw('metal', 0xffdaa0, x + d * 0.678, y + 0.339, z + 0.016, 0.223, 0.042, 0.096);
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
      this.path.set(m, this.motion);
      this.rooms = m.rooms;
      // Reveal the outside behind the bricks as soon as the wall opens.
      // Waiting until the room switches at the exit makes the sky pop in.
      const fork = this.path.turn;
      const balcony = fork?.brokenAt !== undefined && m.distance < fork.z + 8;
      this.sky(balcony ? 5 : this.roomAt(m.distance), dt);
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
      if (this.motion && !pose.intro && [0, 7, 9].includes(m.room)) {
        for (let i = 0; i < 39; i++) {
          const s = (i * 7.13 - m.distance % 16 + 16) % 16;
          this.path.move(m.distance + s);
          const dust = m.room !== 9;
          const x = 3.28 * sin(17 * i) + 0.2 * cos(m.time + i);
          const y = 1.9 + 1.68 * sin(i * 7.43 + m.time * (dust ? 0.34 : 0.9));
          if (dust) this.draw('glow', 0xffdb92, x, y, 0, 0.018, 0.018, 0.018);
          else this.draw('box', i % 2 ? 0xa98b32 : 0x97a446, x, y, 0, 0.12, 0.018, 0.055, i, m.time * 2 + i, i);
        }
      }
      if (!m.fell && (!pose.intro || pose.pullback > 0.78)) this.vacuum(m, end);
      if (pose.motion) this.effects(m, end * 0.52);
      this.path.move(m.distance);
      const aboveGap = m.obstacles.some((o) => o.half && abs(o.z - m.distance) <= o.half &&
        (o.prop === 'gap' || abs(m.x - o.lane * 1.65) < 0.825));
      if (!aboveGap) this.shadow(m.x, 0.02, 1.37 - m.y * 0.23, 1.85 - m.y * 0.18);
      const root = this.cat.root;
      root.position.set(m.x + this.path.sway, m.y * (1 - end) + end * 0.43 + m.rail * 0.29, 0);
      root.rotation.x = 0;
      if (m.fell) {
        root.position.y = -4.5 * end * end;
        root.position.z = -0.75 * end;
        root.rotation.x = -end * 0.45;
      } else if (aboveGap && !m.jump) root.position.y += 0.25;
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
      const collapsing = pose.motion && !pose.intro && [3, 7, 9].includes(m.room);
      this.pullAway += ((collapsing ? 1 : 0) - this.pullAway) * (1 - exp(-4 * dt));
      cam.position.set(
        this.camX + shake * 0.05 * sin(81 * m.time),
        2.16 + this.zoom * 0.34 + 0.25 * k + shake * 0.044 * sin(40 * m.time) + 0.089 * m.y,
        3.34 + 0.57 * k + this.zoom + 0.72 * this.pullAway,
      );
      const turn = this.path.turn;
      let yaw = 0;
      if (turn && pose.motion !== false && (!turn.fork || turn.accepted || turn.passed)) {
        // Ease the camera's angular speed at each end of the circular track.
        // The path already rotates with Ted, so apply just the difference.
        const d = m.distance - turn.z;
        const ramp = (x) => x <= -2 ? 0 : x >= 2 ? x : (x + 2) ** 2 / 8;
        const heading = ramp(d) - ramp(d - 8);
        const blend = turn.chosenAt === undefined ? 1 : clamp((m.time - turn.chosenAt) / 0.18, 0, 1);
        yaw = -turn.dir * (heading - clamp(d, 0, 8)) / R * blend;
        cam.position.x += sin(yaw) * cam.position.z;
        cam.position.z *= cos(yaw);
      }
      cam.rotation.set(-0.251 + 0.019 * k + 0.025 * m.y, yaw, -pose.lean * 0.014 - 0.026 * pose.bank, 'YXZ');
      if (pose.intro) {
        const t = 1 - pose.pullback;
        cam.position.z += (1.71 + 0.49 * k - cam.position.z) * t;
        cam.position.y += (0.918 - cam.position.y) * t;
        cam.rotation.x += (-0.132 - cam.rotation.x) * t;
      }
      if (!pose.intro) {
        // Follow the leap through the window without slowing the input clock.
        if (pose.motion && m.throughWindow && m.jump) {
          const sweep = sin(PI * (0.30 - m.windowLead) / 0.51) ** 2;
          cam.position.z += 0.54 * sweep;
          cam.position.y -= 0.22 * sweep;
          cam.rotation.x += 0.052 * sweep;
        }
        const grade = (this.path.height(m.distance + 5) - this.path.height(m.distance - 1)) / 6;
        cam.rotation.x += Math.atan(grade) * 0.74 - 0.045 * this.pullAway;
        cam.position.y -= grade * 2.7;
        cam.rotation.z += this.path.sway * 0.09;
      }
      if (m.fell && pose.motion) cam.rotation.x -= 0.32 * end;
      this.renderer.render(this.scene, cam);
      return this.cat.contacts;
    }
  }
  window.TedWorld = TedWorld;
})();
