(() => {
  'use strict';
  const M = globalThis.MIA,
    T = THREE,
    PI = Math.PI;
  const tint = (t) => (t === 0 ? 0xff413f : t === 1 ? 0x399eff : 0xffc857);
  function lights(scene) {
    const key = new T.DirectionalLight(0xffdcaa, 2.63),
      rim = new T.DirectionalLight(0x83c6ff, 3.75);
    key.position.set(-2.7, 4, 3.2);
    rim.position.set(3.3, 2.4, -3.5);
    scene.add(new T.HemisphereLight(0xc9e5ff, 0x76647a, 1.66), key, rim);
  }
  function circleTexture(stain = false) {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const ctx = c.getContext('2d'),
      g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [p, v] of [
      [0, 1],
      [0.12, 0.95],
      [0.34, 0.38],
      [0.62, 0.12],
      [1, 0],
    ])
      g.addColorStop(p, 'rgba(255,255,255,' + v + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    if (stain)
      for (let i = 0; i < 180; i++) {
        const a = i * 2.4,
          r = Math.random() * 32;
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(48 + Math.cos(a) * r, 48 + Math.sin(a) * r, 2, 2);
      }
    return new T.CanvasTexture(c);
  }
  // Dieselbe einmal erzeugte Wolke liefert die glühende Gasfront und den
  // Rauch. Mehrere Rauschskalen brechen die Silhouette bis zum Rand auf.
  function cloudTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d'),
      image = ctx.createImageData(128, 128);
    let seed = 173;
    const grid = Float32Array.from({ length: 64 * 64 }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    const smooth = (x) => x * x * (3 - 2 * x);
    function noise(x, y) {
      const i = Math.floor(x) + Math.floor(y) * 64,
        u = smooth(x % 1),
        v = smooth(y % 1);
      return (grid[i] * (1 - u) + grid[i + 1] * u) * (1 - v) + (grid[i + 64] * (1 - u) + grid[i + 65] * u) * v;
    }
    for (let i = 0; i < 128 * 128; ++i) {
      const x = i % 128,
        y = Math.floor(i / 128);
      const f =
        noise(x / 21, y / 21) * 0.48 +
        noise(x / 8, y / 8) * 0.31 +
        noise(x / 4, y / 4) * 0.14 +
        noise(x / 2.1, y / 2.1) * 0.07;
      const radius = Math.hypot(x - 64, y - 64) / 64;
      image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = 97 + 158 * f;
      image.data[i * 4 + 3] = 255 * Math.max(0, 1 - radius * radius) * Math.max(0, 2.5 * (f + 0.17 - radius));
    }
    ctx.putImageData(image, 0, 0);
    return new T.CanvasTexture(c);
  }
  // Beim Auswählen einmal die Drehkreise bestimmen. Die grösste Ausdehnung
  // nach oben und unten liegt an einem der beiden Scheitelpunkte des Kreises.
  // Damit bleibt die Brennweite auch beim Ziehen und Drehen konstant.
  function turntable(subject, focus, actor) {
    const point = new T.Vector3(),
      roll = new T.Matrix4().makeRotationZ(actor ? 0 : -0.13);
    const slope = actor ? 0.114 : 0.13;
    const angle = Math.atan(slope) + (actor ? 0 : 0.13);
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const span = Math.tan((51 * PI) / 360);
    let radius = 0,
      vertical = 0,
      top = 0;
    subject.updateMatrixWorld(true);
    subject.traverseVisible((mesh) => {
      if (!mesh.isMesh || mesh.material?.transparent) return;
      const pos = mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(roll);
        const r = Math.hypot(point.x, point.z),
          y = point.y - focus;
        radius = Math.max(radius, r);
        top = Math.max(top, y);
        const py = y * c - r * s;
        // Unter den Stiefeln bleibt die Drehtaste auch im Querformat frei.
        const margin = actor && py < 0 ? 0.685 : 0.87;
        const d = y * s + r * c + Math.abs(py) / (span * margin);
        vertical = Math.max(vertical, d);
      }
    });
    return (aspect) => {
      const horizontal = top * s + radius * Math.hypot(c, 1 / (span * aspect * 0.93));
      return Math.max(vertical, horizontal) / Math.hypot(1, slope);
    };
  }
  const vec = (p) => new T.Vector3(p.x, p.y, p.z);
  // Alle Leuchtspuren, Funken und Splitter teilen sich einen Zeichenaufruf.
  // Der Ringpuffer ersetzt bei Überlast zuerst die ältesten Elemente.
  class Streaks {
    constructor(limit) {
      this.slots = Array.from({ length: limit }, () => ({
        p: new T.Vector3(),
        v: new T.Vector3(),
        color: new T.Color(),
        axis: new T.Vector3(),
        left: 0,
      }));
      this.mesh = new T.InstancedMesh(
        new T.OctahedronGeometry(1),
        new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
        limit,
      );
      this.mesh.frustumCulled = false;
      this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.mesh.setColorAt(0, new T.Color());
      this.mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      this.mesh.renderOrder = 3;
      this.tmp = new T.Object3D();
      this.forward = new T.Vector3(0, 0, 1);
      this.tint = new T.Color();
      this.clear();
    }
    clear() {
      this.mesh.removeFromParent();
      this.mesh.count = this.cursor = 0;
      this.mesh.visible = false;
      for (const slot of this.slots) slot.left = 0;
    }
    add(p, color, width, time) {
      const o = this.slots[this.cursor];
      this.cursor = (this.cursor + 1) % this.limit;
      o.p.copy(p);
      o.color.set(color);
      o.width = width;
      o.left = o.life = time;
      return o;
    }
    trail(from, to, color, width, time) {
      const o = this.add(from, color, width, time);
      o.gravity = null;
      o.axis.subVectors(to, from);
      o.length = o.axis.length() * 0.56;
      o.axis.normalize();
      o.p.lerp(to, 0.5);
    }
    burst(p, normal, color, count, speed, width, time, gravity = 16, lift = 0) {
      for (let i = 0; i < count; ++i) {
        const o = this.add(
          p,
          i % 4 ? color : 0xfff5da,
          width * (0.5 + Math.random()),
          time * (0.5 + Math.random() * 0.8),
        );
        // Nur aus der getroffenen Fläche heraus, auch bei Rampen und Decken.
        const v = o.v.randomDirection();
        if (normal) v.addScaledVector(normal, 0.12 + Math.abs(v.dot(normal)) - v.dot(normal));
        v.normalize().multiplyScalar(speed * (0.3 + Math.random() * 0.7));
        v.y += lift;
        o.gravity = gravity;
      }
    }
    draw(dt) {
      const { mesh, tmp } = this;
      let n = 0;
      for (let i = 0; i < this.limit; i++) {
        const o = this.slots[i];
        if (o.left <= 0 || (o.left -= dt) <= 0) continue;
        const f = o.left / o.life;
        if (o.gravity !== null) {
          o.v.y -= dt * o.gravity;
          o.p.addScaledVector(o.v, dt);
          o.length = Math.max(o.width, o.v.length() * 0.022 * f);
          o.axis.copy(o.v).normalize();
        }
        const width = o.width * (0.34 + f * 0.66);
        tmp.position.copy(o.p);
        tmp.scale.set(width, width, o.length);
        tmp.quaternion.setFromUnitVectors(this.forward, o.axis);
        tmp.updateMatrix();
        mesh.setMatrixAt(n, tmp.matrix);
        mesh.setColorAt(n++, this.tint.copy(o.color).multiplyScalar(f * f));
      }
      mesh.count = n;
      mesh.visible = n > 0;
      if (n) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
  }
  // Hülsen in derselben Kameraperspektive wie die Hand. Nach dem Auswurf
  // folgen sie weder dem Schlitten noch dem nächsten Waffenwechsel.
  class Casings {
    constructor(scene) {
      this.pool = Array.from({ length: 16 }, () => ({ pos: new T.Vector3(), age: 1 }));
      const profile = [[0, -1.55], [0.54, -1.55], [0.54, -1.36], [0.43, -1.36],
        [0.43, -1.21], [0.5, -1.21], [0.5, 1.55], [0.41, 1.55], [0.41, 0.94], [0, 0.94]];
      this.mesh = new T.InstancedMesh(
        new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), 10),
        new T.MeshPhongMaterial({ color: 0xca862e, specular: 0xffebad, shininess: 26 }),
        this.pool.length,
      );
      this.mesh.frustumCulled = false;
      this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.tmp = new T.Object3D();
      this.cursor = this.mesh.count = 0;
      scene.add(this.mesh);
    }
    eject(gun, id) {
      const o = this.pool[this.cursor++ % this.pool.length];
      gun.userData.ejector.getWorldPosition(o.pos);
      o.side = gun.userData.side;
      o.size = id === 7 ? 0.019 : 0.014;
      o.age = 0;
      o.lift = 0.89 + (this.cursor % 5) * 0.065;
    }
    draw(dt, clear) {
      let n = 0;
      for (const o of this.pool) {
        if (clear) o.age = 1;
        if (o.age >= 0.49) continue;
        const t = o.age, m = this.tmp;
        m.position.set(o.pos.x + o.side * t * 1.2, o.pos.y + t * (o.lift - 4.9 * t), o.pos.z + 0.31 * t);
        m.rotation.set(0.6 + t * 23, t * 12, o.side * (1 + t * 31));
        m.scale.setScalar(o.size);
        m.updateMatrix();
        this.mesh.setMatrixAt(n++, m.matrix);
        o.age += dt;
      }
      this.mesh.count = n;
      this.mesh.visible = n > 0;
      if (n) this.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  M.compactDetail = (settings) => {
    const detail = settings.detail ?? (matchMedia('(pointer:coarse)').matches ? 0 : 1);
    return detail === 0 || (detail !== 2 && settings.resolution <= 75);
  };
  M.antialias = (settings) => settings.detail === 2 || !matchMedia('(pointer:coarse)').matches;
  class View {
    constructor(canvas, settings) {
      this.settings = settings;
      this.canvas = canvas;
      this.antialias = M.antialias(settings);
      const r = (this.r = new T.WebGLRenderer({
        canvas,
        antialias: this.antialias,
        alpha: true,
        powerPreference: 'high-performance',
      }));
      r.autoClear = false;
      this.cam = new T.PerspectiveCamera(65, 1, 0.042, 520);
      this.fpCam = new T.PerspectiveCamera(60, 1, 0.012, 8);
      this.hand = new T.Scene();
      lights(this.hand);
      this.flash = new T.PointLight(0xffffff, 0, 1.4, 1.65);
      this.hand.add(this.flash);
      this.casings = new Casings(this.hand);
      this.streaks = new Streaks(448);
      this.fxGeo = {
        sphere: new T.SphereGeometry(1, 16, 10),
        box: new T.BoxGeometry(1, 1, 1),
        ring: new T.TorusGeometry(1, 0.035, 5, 32),
        wave: new T.TorusGeometry(1, 0.012, 4, 64),
        mark: new T.PlaneGeometry(1, 1),
        disc: new T.CylinderGeometry(1, 1, 0.18, 12),
        tip: new T.ConeGeometry(1, 2, 10),
      };
      this.glow = circleTexture();
      this.cloud = cloudTexture();
      this.scorch = circleTexture(true);
      // Das weiche Kontaktlicht liegt nur im Ausstellungsraum. Auch nach
      // einem Figurenwechsel bleiben Textur und Zeichenpuffer dieselben.
      this.contact = new T.Mesh(
        this.fxGeo.mark,
        new T.MeshBasicMaterial({
          map: this.glow,
          color: 0x010711,
          transparent: true,
          opacity: 0.89,
          depthWrite: false,
        }),
      );
      this.contact.rotation.x = -PI / 2;
      this.contact.scale.set(1.61, 1.38, 1);
      this.guns = new Map();
      this.gloves = M.gauntlets(this.hand);
      this.shake = 0;
      this.mats = new Map();
      this.world = new T.Scene();
      this.reset();
    }
    reset() {
      for (const o of this.fxList || []) o.mesh.material.dispose();
      if (this.terrain) {
        const resources = new Set();
        this.terrain.traverse((m) => {
          if (m.isInstancedMesh) m.dispose();
          m.shadow?.dispose?.();
          if (m.geometry) resources.add(m.geometry);
          if (m.customDepthMaterial) resources.add(m.customDepthMaterial);
          for (const mat of [].concat(m.material || [])) {
            resources.add(mat);
            for (const v of Object.values(mat)) if (v?.isTexture) resources.add(v);
          }
        });
        if (this.world.background?.isTexture) resources.add(this.world.background);
        for (const resource of resources) resource.dispose();
      }
      this.world = new T.Scene();
      this.r.setClearColor(0x000000, 0);
      this.terrain = null;
      this.game = null;
      this.updateMap = this.updatePassages = this.updateDecor = null;
      this.actorViews = [];
      this.fxList = [];
      this.beams = [];
      this.flares = [];
      this.streaks.clear();
      this.casings.draw(0, true);
      this.lastPose = null;
      this.gloves.clear();
      this.flash.intensity = this.recoil = this.swayX = this.swayY = 0;
      this.watch = null;
      this.missiles = new Map();
      this.lamps = [];
      this.shake = 0;
      this.subject = this.pivot = this.distanceForAspect = null;
      this.contact.removeFromParent();
      this.flyby = null;
    }
    resize() {
      const w = this.canvas.clientWidth | 0,
        h = this.canvas.clientHeight | 0;
      if (w < 2 || h < 2) return false;
      const scale = Math.min(devicePixelRatio, this.settings.resolution / 100, Math.sqrt(3000000 / (w * h)));
      if (this.canvas.width !== Math.floor(w * scale) || this.canvas.height !== Math.floor(h * scale))
        this.r.setSize((w * scale) | 0, (h * scale) | 0, false);
      this.cam.aspect = this.fpCam.aspect = w / h;
      this.fpCam.updateProjectionMatrix();
      return true;
    }
    load(map, game = null) {
      this.reset();
      this.map = map;
      this.game = game;
      this.compact = M.compactDetail(this.settings);
      this.r.shadowMap.enabled = !this.compact;
      this.r.shadowMap.type = T.PCFSoftShadowMap;
      this.streaks.limit = this.compact ? 160 : this.streaks.slots.length;
      const scene = this.world;
      this.updateMap =
        map.id === 8 ? M.dominion(scene, map, this.settings) : M.environment(scene, map, this.settings);
      this.updatePassages = M.passages?.(scene, map, this.settings);
      this.updateDecor = M.decorView?.(scene, map, game, this.settings);
      // Kartenressourcen getrennt von wiederverwendbaren Waffen und Figuren verwalten.
      this.terrain = new T.Group();
      this.terrain.add(...scene.children.slice());
      scene.add(this.terrain);
      this.view = map.views[0];
      for (let i = 0; i < 3; i++) {
        const l = new T.PointLight(0xffffff, 0, 11, 1.6);
        this.lamps.push(l);
        scene.add(l);
      }
      const items = game ? game.items : map.items;
      this.items = items.map((item) => {
        const o = M.pickup(item.type, item.weapon);
        o.position.set(item.x, item.y + 0.65, item.z);
        scene.add(o);
        return o;
      });
      this.cans = (!game || game.mode === 'ctc' ? map.bases : []).map((p, i) => {
        const stand = this.solid('disc', tint(i));
        stand.position.set(p.x, p.y + 0.045, p.z);
        stand.scale.set(1.1, 0.45, 1.1);
        const o = M.can(i);
        scene.add(stand, o);
        return o;
      });
      this.relays =
        game && ['dom', 'assault'].includes(game.mode)
          ? game.points.map((p) => {
              const o = new T.Group();
              o.position.copy(p);
              scene.add(o);
              for (let j = 0; j < 3; j++) {
                const ring = this.solid('ring', 0xffcc66);
                ring.scale.setScalar(1.65 - j * 0.26);
                ring.rotation.x = PI / 2;
                ring.position.y = 0.09 + j * 0.5;
                o.add(ring);
              }
              const c = this.solid('box', 0xffcc66);
              c.scale.set(0.16, 3, 0.16);
              c.position.y = 1.5;
              o.add(c);
              return o;
            })
          : [];
      if (!game) return;
      scene.add(this.streaks.mesh);
      this.watch = game.player;
      this.actorViews = game.actors.map((a) => {
        const model = M.character(a.index, a.team);
        if (!this.compact)
          model.traverse((part) => {
            if (part.isMesh && /\/(suit|helm)$/.test(part.name)) part.castShadow = true;
          });
        const halo = this.solid('ring', 0x71dfff);
        halo.rotation.x = PI / 2;
        halo.scale.setScalar(0.69);
        const marker = this.solid('tip', tint(a.team));
        marker.scale.set(0.14, 0.21, 0.14);
        marker.rotation.x = PI;
        const shadow = this.solid('disc', 0x0f1620);
        shadow.scale.set(0.39, 0.025, 0.31);
        scene.add(model, marker, shadow, halo);
        return { model, marker, shadow, halo };
      });
    }
    solid(shape, color) {
      const key = shape + color;
      if (!this.mats.has(key)) this.mats.set(key, new T.MeshBasicMaterial({ color }));
      return new T.Mesh(this.fxGeo[shape], this.mats.get(key));
    }
    title() {
      this.reset();
      this.terrain = new T.Group();
      this.world.add(this.terrain);
      this.flyby = M.flight(this.terrain);
    }
    exhibit(type, index) {
      this.reset();
      lights(this.world);
      this.kind = type;
      const actor = type === 'actor';
      const o = (this.subject = actor ? M.character(index, -1) : M.weapon(index, true));
      const pivot = (this.pivot = new T.Group());
      this.world.add(pivot);
      pivot.add(o);
      const box = o.userData.bounds || new T.Box3().setFromObject(o),
        size = box.getSize(new T.Vector3());
      if (!actor) o.position.sub(box.getCenter(new T.Vector3()));
      this.focus = actor ? 0.868 : 0;
      this.lastExhibitTime = null;
      if (actor) {
        this.world.add(this.contact);
        this.radius = 2.35 * 0.96;
      } else {
        pivot.rotation.z = -0.13;
        this.radius = Math.max(0.46, size.z, size.x, size.y * 1.27) * 1.32 * 0.8;
      }
      this.sample = {
        exhibit: true,
        regalia: this.settings.regalia || 0,
        index,
        weapon: actor ? [9, 8, 5, 10, 4, 7, 10, 6, 1, 0, 5, 8, 3, 4, 7, 11][index] : index,
        yaw: 0,
        pitch: 0,
        vx: 0,
        vz: 0,
        vy: 0,
        grounded: true,
        health: 100,
        armor: 100,
        charge: 0,
        spin: 0,
        hit: 0,
        kick: 0,
        swap: 0,
        dead: false,
        carry: -1,
        team: -1,
      };
      this.subject.userData.animate?.(this.sample, 0, 0);
      this.distanceForAspect = turntable(this.subject, this.focus, actor);
    }
    preview(time, dt) {
      if (!this.resize()) return;
      const cam = this.cam;
      if (this.flyby) {
        this.flyby(time, cam);
      } else if (this.subject) {
        const actor = this.kind === 'actor';
        this.pivot.rotation.y = actor ? PI + 0.37 + time * 0.37 : PI / 2 + time * 0.48;
        this.pivot.rotation.x = actor ? 0 : 0.13;
        this.sample.spin = 1;
        this.sample.charge = 0.5 + Math.sin(time * 2) * 0.4;
        // Die Menüzeit steuert Drag und Pause, auch bei laufenden Rotoren.
        const step = this.lastExhibitTime === time ? 0 : dt;
        this.lastExhibitTime = time;
        this.subject.userData.animate?.(this.sample, time, step);
        const distance = Math.max(
          this.distanceForAspect(cam.aspect),
          this.radius * Math.max(1, (actor ? 1.42 : 1.45) / cam.aspect),
        );
        cam.position.set(0, this.focus + distance * (actor ? 0.114 : 0.13), distance);
        cam.fov = 51;
        cam.lookAt(0, this.focus, 0);
      } else if (this.updateMap) {
        const { eye, target } = this.view;
        cam.position.copy(eye);
        cam.position.x += Math.sin(time * 0.24) * 1.6;
        cam.position.y += Math.sin(time * 0.33) * 0.45;
        cam.lookAt(vec(target));
        cam.fov = 65;
        this.animate(time, dt);
      } else return;
      cam.updateProjectionMatrix();
      this.r.clear();
      this.r.render(this.world, cam);
    }
    animate(time, dt) {
      this.updateMap?.(time, this.cam);
      this.updatePassages?.(time, this.cam, dt);
      this.updateDecor?.(time, this.cam, dt);
      const g = this.game;
      this.items.forEach((o, j) => {
        o.visible = !(g?.items[j].wait > 0);
        o.rotation.y = time * 1.2 + j;
        if (o.visible) o.userData.animate?.({}, time, dt);
        o.position.y = (g ? g.items : this.map.items)[j].y + 0.68 + Math.sin(time * 2 + j) * 0.08;
      });
      this.cans.forEach((o, j) => {
        const c = g ? g.cans[j] : this.map.bases[j],
          a = c.carrier;
        o.visible = !a || a !== this.watch || !!a.remote;
        o.position.set(c.x, c.y + (a ? 2.33 : 0.86 + Math.sin(time * 2) * 0.085), c.z);
        o.rotation.y = time;
      });
      this.relays.forEach((o, i) => {
        o.visible = g.mode !== 'assault' || (!g.overtime && g.points[i] === g.target());
        o.children.forEach((m, j) => {
          m.material = this.material(tint(g.points[i].team));
          if (j === 1 || j === 2) m.position.y = 0.8 + 0.65 * Math.sin(time * 2 + j);
        });
      });
      if (!g) return;
      for (const a of g.actors) {
        const { model, marker, shadow, halo } = this.actorViews[a.id];
        model.visible = (a !== this.watch || !!a.remote) && (!a.dead || g.time - a.deathTime < 1.6);
        if (model.visible && a.invis && a.carry < 0 && (a.team < 0 || a.team !== this.watch.team) && a.hit <= 0)
          model.visible = (time * 8) % 1 < 0.12;
        model.position.copy(a);
        model.rotation.y = -a.yaw;
        model.userData.animate?.(g.mode === 'insta' ? { ...a, insta: true } : a, time, dt);
        halo.visible = model.visible && !a.dead && (a.shield > 0 || a.damage > 0);
        if (halo.visible) {
          halo.material = this.material(a.shield > 0 ? 0x5ffaff : 0xff50dd);
          halo.position.copy(a);
          halo.position.y += 1 + 0.62 * Math.sin(time * 6);
        }
        shadow.visible = model.visible && a.grounded && !a.dead;
        shadow.position.copy(a);
        shadow.position.y += 0.013;
        marker.visible = model.visible && !a.dead && (a.carry >= 0 || (g.teams && a.team === this.watch.team));
        marker.position.set(a.x, a.y + (a.carry >= 0 ? 3.1 : 2.34), a.z);
      }
      this.projectiles(g, dt);
    }
    material(c) {
      if (!this.mats.has(c)) this.mats.set(c, new T.MeshBasicMaterial({ color: c }));
      return this.mats.get(c);
    }
    effect(shape, p, color, size, life, expand = 0, velocity = null, light = 0) {
      // Reserve für laufende Feuerstrahlen und Lichtblitze freihalten.
      const limit = this.compact ? 94 : 186;
      if (
        !this.game ||
        this.fxList.length >= limit ||
        ((shape === 'mark' || shape === 'smoke') && this.fxList.length >= limit * 0.56)
      )
        return null;
      const cloud = shape === 'smoke' || shape === 'flame',
        sprite = shape === 'glow' || cloud,
        mark = shape === 'mark';
      const props = {
        color,
        transparent: true,
        depthWrite: false,
        blending: shape === 'smoke' || mark ? T.NormalBlending : T.AdditiveBlending,
      };
      const mesh = sprite
        ? new T.Sprite(new T.SpriteMaterial({ ...props, map: cloud ? this.cloud : this.glow }))
        : new T.Mesh(
            this.fxGeo[shape],
            new T.MeshBasicMaterial(mark ? { ...props, map: this.scorch, side: T.DoubleSide } : props),
          );
      mesh.position.copy(p);
      mesh.scale.setScalar(size);
      if (cloud) mesh.material.rotation = Math.random() * PI * 2;
      this.world.add(mesh);
      mesh.material.opacity = shape === 'smoke' ? 0.48 : 0.94;
      this.fxList.push({ mesh, size, life, left: life, expand, velocity, shape, light });
      return mesh;
    }
    muzzle(actor, weapon, hand) {
      if (actor.weapon !== weapon || actor.dead) return null;
      if (actor !== this.watch) {
        const model = this.actorViews[actor.id]?.model;
        const tip = hand < 0 ? model?.userData.leftMuzzle : model?.userData.muzzle;
        return model?.visible && tip ? tip.getWorldPosition(new T.Vector3()) : null;
      }
      if (actor.zoom > 1 || actor.remote) return null;
      const gun = this.guns.get(weapon === 2 && hand < 0 ? 13 : weapon);
      const tip = gun?.userData.muzzle;
      if (!gun?.visible || !tip) return null;
      // Die Handkamera steht im Ursprung. Gleicher Bildpunkt bei unterschiedlichen Sichtfeldern.
      const pos = tip.getWorldPosition(new T.Vector3());
      const scale = this.fpCam.projectionMatrix.elements[5] / this.cam.projectionMatrix.elements[5];
      pos.x *= scale;
      pos.y *= scale;
      return pos.applyMatrix4(this.cam.matrixWorld);
    }
    drawBeams() {
      for (const d of this.beams) {
        const pos = this.muzzle(d.actor, d.weapon, d.hand) || d.origin;
        const { to, color } = d;
        const size = d.weapon === 4 ? 0.06 : d.weapon === 5 ? 0.095 : 0.017;
        const mesh = this.effect('box', pos, color, size, d.weapon === 5 ? 0.1 : 0.13);
        if (mesh) {
          mesh.position.lerp(to, 0.5);
          mesh.scale.z = to.distanceTo(pos);
          mesh.lookAt(to);
          if (d.weapon === 4 || d.weapon === 5) {
            const core = this.effect('box', mesh.position, 0xe4fdff, d.weapon === 5 ? 0.033 : 0.012, 0.091);
            if (core) {
              core.scale.z = mesh.scale.z;
              core.quaternion.copy(mesh.quaternion);
            }
            const radius = d.weapon === 4 ? 1.48 : 1.01;
            this.effect('glow', to, color, radius, 0.14, radius * 1.6);
            if (d.weapon === 5 && d.link)
              for (const f of [0.18, 0.42, 0.66, 0.89])
                this.effect('glow', pos.clone().lerp(to, f), 0x36ffbc, 0.47, 0.13, 1.28);
          }
        }
      }
      this.beams.length = 0;
    }
    surface(p, d, color) {
      const n = d.normal
        ? vec(d.normal).normalize()
        : d.nx == null
          ? null
          : new T.Vector3(d.nx, d.ny, d.nz).normalize();
      const pos = vec(p);
      if (n) pos.addScaledVector(n, 0.011);
      const cold = d.material === 'ice' || d.material === 'glass',
        stone = d.material === 'stone',
        water = d.material === 'water',
        arc = d.material === 'armor' || d.material === 'energy',
        power = d.weapon === 4 || d.weapon === 10 || d.rebound;
      const tint = cold || water ? 0x87f1ff : stone ? 0xffc088 : arc ? color : 0xffad49;
      const far = this.compact || pos.distanceToSquared(this.cam.position) > 900;
      if (water) {
        for (let i = 0; i < (far ? 1 : 2); ++i) {
          const ring = this.effect('ring', pos, tint, 0.04 + i * 0.12, 0.55, 0.7 + i * 0.16);
          if (ring) ring.rotation.x = PI / 2;
        }
        this.streaks.burst(pos, n, tint, far ? 5 : 12, 4.8, 0.021, 0.34, 22);
        return;
      }
      if (n && !arc) {
        const mark = this.effect('mark', pos, cold ? 0xa6e5ff : 0x190e0b, power ? 0.9 : 0.52, cold ? 2 : 6);
        if (mark) {
          mark.lookAt(vec(p).add(n));
          mark.rotateZ(Math.random() * PI);
        }
        if (!far && (stone || cold)) {
          this.effect('smoke', pos, cold ? 0xc4e9ff : 0xb0997c, 0.38, 0.55, 1.12, n.clone().multiplyScalar(0.67));
        }
      }
      if (d.rebound && n) {
        const ricochet = this.effect('ring', pos, color, 0.11, 0.18, 0.38);
        if (ricochet) ricochet.lookAt(vec(p).add(n));
      }
      this.effect('glow', pos, arc || power ? color : tint, power ? 0.96 : 0.53, 0.16, 0.47, null, power ? 10 : 4);
      this.streaks.burst(
        pos,
        n,
        tint,
        far ? 3 : power ? 13 : 7,
        arc ? 5 : stone ? 4.7 : 9.2,
        stone || cold ? 0.031 : 0.016,
        0.24,
        arc ? 2 : 16,
      );
    }
    fx(type, p, d) {
      if (!this.game) return;
      const color = d.link ? 0x71ffbd : d.color || 0xffa23e;
      if (type === 'boost' || (type === 'jump' && d.air) || (type === 'dodge' && d.wall)) {
        const m = this.effect('ring', vec(p), type === 'boost' ? 0xffc854 : 0x7addff, 0.18, 0.34, 1.8);
        if (m) m.rotation.x = PI / 2;
      }
      if (type === 'beam') {
        // Erst nach dem Animieren der Hand zeichnen. Ein Bild kann mehrere Simulationsschritte enthalten.
        if (this.beams.length < 96)
          this.beams.push({
            origin: vec(p),
            to: vec(d.to),
            actor: d.actor,
            hand: d.actor.hand,
            weapon: d.weapon,
            link: d.link,
            color,
          });
        return;
      }
      if (type === 'fire') {
        if (this.flares.length < 40)
          this.flares.push({ actor: d.actor, hand: d.actor.hand, weapon: d.weapon, color });
        if (this.watch === d.actor && !this.settings.calmDamage) {
          const kick = [7, 1, 4, 4, 6, 1.5, 3, 2, 10, 8, 9, 12, 2][d.weapon] || 2;
          this.recoil = Math.min(0.013, this.recoil + 0.001 * kick);
        }
        return;
      }
      if (type === 'break') return this.surface(p, { ...d, material: 'glass', rebound: true }, color);
      if (type === 'impact') return this.surface(p, d, color);
      if (type === 'kill' || type === 'teleport') {
        const kill = type === 'kill',
          pos = vec(p);
        const hue = kill
          ? d.victim.team >= 0
            ? tint(d.victim.team)
            : M.weapons[d.weapon]?.color || 0xffae33
          : 0x63faff;
        pos.y += kill ? 0.92 : -0.58;
        // Der eigene Tod bleibt lesbar, auch wenn die Kamera auf Bodenniveau fällt.
        const self = kill && d.victim === this.watch;
        if (!self) this.effect('glow', pos, hue, 1.65, 0.33, 1.9, null, 24);
        this.streaks.burst(pos, null, hue, this.compact || self ? 11 : 30, 4.9, 0.026, 0.57, 9, 2.9);
        for (let j = 0; j < (self ? 1 : 3); j++) {
          const center = pos.clone();
          center.y += (j - 1) * 0.59;
          const band = this.effect(
            'ring',
            center,
            j === 1 ? 0xfff9ec : hue,
            kill ? 0.46 : 0.18,
            0.3 + j * 0.06,
            kill ? -0.41 : 1.03,
            new T.Vector3(0, kill ? 1.6 : -1, 0),
          );
          if (band) band.rotation.x = PI / 2;
        }
        return;
      }
      if (type !== 'boom') return;
      const pos = vec(p),
        size = Math.min(12, d.radius || 4);
      const energy = d.combo || d.weapon === 3 || d.weapon === 4 || d.weapon === 6;
      const core = energy ? 0xccfaff : 0xffe69c;
      const close = !this.compact && pos.distanceToSquared(this.cam.position) < 1600;
      this.effect('glow', pos, color, size * 1.15, 0.39, size * 1.48, null, 32 + 12 * size);
      this.effect('glow', pos, core, size * 0.67, 0.18, size * 0.62);
      if (energy) this.effect('sphere', pos, color, 0.18, 0.18, size * 0.31);
      else this.effect('flame', pos, 0xffad50, size * 0.43, 0.36, size * 0.51);
      for (let i = 0; i < (d.combo ? 3 : 1); ++i) {
        const ring = this.effect('wave', pos, i ? core : color, 0.14, 0.37, size * 0.93);
        if (ring) ring.rotation.set(i ? 0.43 : PI / 2, (i * PI) / 2, 0);
      }
      if (!this.settings.calmDamage)
        this.shake = Math.max(this.shake, Math.min(0.14, (0.1 * size) / (1 + pos.distanceTo(this.cam.position))));
      this.streaks.burst(pos, null, color, close ? 35 : 15, 7 + size * 1.8, 0.035, 0.47, energy ? 1.5 : 17, 2.3);
      if (!energy) {
        for (let i = 0; i < (close ? 5 : 2); ++i) {
          const v = new T.Vector3().randomDirection().multiplyScalar(size * 0.35);
          if (close)
            this.effect(
              'flame',
              pos.clone().addScaledVector(v, 0.43),
              i % 2 ? 0xff6a25 : 0xffc952,
              size * 0.21,
              0.32 + i * 0.046,
              size * 0.46,
              v.clone().multiplyScalar(1.72),
            );
          v.y = 0.84 + Math.abs(v.y);
          this.effect(
            'smoke',
            pos.clone().addScaledVector(v, 0.17),
            i % 2 ? 0x5d5755 : 0x383034,
            0.4,
            0.72 + 0.14 * i,
            size * 0.76,
            v,
          );
        }
      }
    }

    muzzleLight(dt) {
      this.flash.intensity *= Math.exp(-dt * 23);
      for (const d of this.flares) {
        const p = this.muzzle(d.actor, d.weapon, d.hand);
        if (!p) continue;
        const first = d.actor === this.watch,
          heavy = [8, 9, 10, 11].includes(d.weapon);
        if (first) {
          const gun = this.guns.get(d.weapon === 2 && d.hand < 0 ? 13 : d.weapon);
          gun.userData.muzzle.getWorldPosition(this.flash.position);
          this.flash.position.y += 0.085;
          this.flash.color.set(d.color);
          this.flash.intensity = this.settings.calmDamage ? 0.04 : heavy ? 0.38 : 0.22;
          if (gun.userData.ejector && !this.settings.calmDamage) this.casings.eject(gun, d.weapon);
        }
        const size = (first ? 0.32 : 0.86) * (heavy ? 1.5 : 1);
        this.effect('glow', p, d.color, size, heavy ? 0.125 : 0.098, -size * 0.46, null, heavy ? 18 : 8);
        const powder = d.weapon === 2 || d.weapon === 7 || d.weapon === 8 || d.weapon === 9;
        if (first && !this.settings.calmDamage) {
          if (d.weapon === 4 || d.weapon === 5) {
            // Ein nachlaufender Ring löst sich von der Mündung und bleibt in
            // der Welt stehen, auch wenn der Spieler die Waffe schon senkt.
            const shock = d.weapon === 4;
            const ring = this.effect('wave', p, d.color, 0.039, shock ? 0.139 : 0.089, shock ? 0.16 : 0.089);
            if (ring) ring.quaternion.copy(this.cam.quaternion);
          } else if (powder) {
            const count = d.weapon === 8 ? 9 : heavy ? 6 : 3;
            this.streaks.burst(p, null, d.color, this.compact ? Math.ceil(count * 0.6) : count, 1.8, 0.007, 0.121, 2.3, 0.41);
          }
        }
        // Das sparsame Profil behält die eigenen Rauchfahnen. Für entfernte
        // Waffen sowie sämtliche Spuren gelten weiterhin die festen Puffergrenzen.
        if ((first && powder && !this.settings.calmDamage) || (heavy && !this.compact))
          this.effect('smoke', p, 0xa69d91, size * 0.27, 0.24, size * 0.47, new T.Vector3(0, 0.45, 0));
      }
      this.flares.length = 0;
      this.casings.draw(dt, !this.watch || this.watch.dead || this.watch.remote || this.watch.zoom > 1 || this.settings.calmDamage);
    }
    projectiles(g, dt) {
      this.muzzleLight(dt);
      for (const l of this.lamps) l.intensity = l.userData.weight = 0;
      // Die drei stärksten Lichtquellen aus Sicht der Kamera. Die Zahl der
      // Lichter bleibt konstant, damit Three keine neuen Shader erzeugen muss.
      const lamp = (p, col, power) => {
        const weight = power / (5 + this.cam.position.distanceToSquared(p));
        let lamp = this.lamps[0];
        for (let k = 1; k < this.lamps.length; ++k)
          if (this.lamps[k].userData.weight < lamp.userData.weight) lamp = this.lamps[k];
        if (weight <= lamp.userData.weight) return;
        lamp.userData.weight = weight;
        lamp.position.copy(p);
        lamp.color.set(col);
        lamp.intensity = this.settings.calmDamage ? 0.36 * power : power;
      };
      for (let i = this.fxList.length - 1; i >= 0; i--) {
        const o = this.fxList[i],
          m = o.mesh;
        o.left -= dt;
        if (o.left <= 0) {
          this.world.remove(m);
          m.material.dispose();
          this.fxList.splice(i, 1);
          continue;
        }
        const fade = o.left / o.life;
        if (o.velocity) m.position.addScaledVector(o.velocity, dt);
        if (o.expand) m.scale.setScalar(o.size + o.expand * (1 - fade));
        const alpha =
          o.shape === 'smoke'
            ? 0.53 * Math.min(1, (1 - fade) * 5)
            : this.settings.calmDamage && (o.shape === 'glow' || o.shape === 'flame')
              ? 0.42
              : 0.94;
        m.material.opacity = fade * alpha;
        if (o.shape === 'box' && m.scale.z > 2 && o.size > 0.025) lamp(m.position, m.material.color, 9 * fade);
        if (o.light) lamp(m.position, m.material.color, o.light * fade * fade);
      }
      for (const [p, o] of this.missiles)
        if (!g.projectiles.includes(p)) {
          this.world.remove(o);
          this.missiles.delete(p);
        }
      for (const p of g.projectiles) {
        if (p === this.watch.remote) continue;
        let o = this.missiles.get(p);
        if (!o) {
          o = new T.Group();
          this.missiles.set(p, o);
          o.userData.previous = new T.Vector3();
          o.userData.bounces = p.bounces;
          o.userData.age = p.age;
          o.userData.smokeAt = 0;
          // Nur die erste kurze Flugstrecke optisch an die Hand anpassen. Abpraller und
          // abseits entstandene Splitter behalten ihre tatsächliche Position.
          if (p.owner === this.watch && p.age < 0.09 && !p.stuck) {
            const origin = vec(p).addScaledVector(new T.Vector3(p.vx, p.vy, p.vz), -p.age);
            const tip = origin.distanceToSquared(this.cam.position) < 0.36 && this.muzzle(p.owner, p.weapon, 1);
            if (tip) o.userData.launchOffset = tip.sub(origin);
          }
          this.world.add(o);
          const disc = ['disc', 'beacon'].includes(p.kind),
            rocket = ['rocket', 'nova'].includes(p.kind);
          const m = this.solid(disc ? 'disc' : rocket ? 'tip' : 'sphere', p.color);
          const size = Math.max(0.048, p.radius || 0.09) * (rocket ? 1.42 : 1);
          m.scale.setScalar(size);
          o.add(m);
          if (rocket) {
            m.rotation.x = PI / 2;
            m.scale.y *= 2;
          }
          if (disc || rocket) {
            const core = this.solid('disc', 0x354564);
            core.scale.set(size * 0.77, size * 2.15, size * 0.77);
            if (rocket) {
              core.rotation.x = PI / 2;
              core.position.z = -size;
            }
            o.add(core);
          }
          const key = 'a' + p.color;
          if (!this.mats.has(key))
            this.mats.set(
              key,
              new T.SpriteMaterial({
                color: p.color,
                map: this.glow,
                depthWrite: false,
                blending: T.AdditiveBlending,
              }),
            );
          const halo = new T.Sprite(this.mats.get(key));
          halo.scale.setScalar(size * (disc ? 3 : 6));
          o.add(halo);
          if (p.kind === 'orb') {
            for (let k = 0; k < 2; k++) {
              const band = this.solid('ring', k ? 0xd095ff : 0xfce8ff);
              band.scale.setScalar(size * (1.38 + k * 0.28));
              band.rotation.x = (k * PI) / 2;
              o.add(band);
            }
            halo.scale.setScalar(size * 9);
          }
          if (rocket) {
            const jet = this.solid('tip', 0xffae46);
            jet.scale.set(size * 0.6, size * 3.25, size * 0.6);
            jet.rotation.x = -PI / 2;
            jet.position.z = -size * 3.4;
            o.add(jet);
          }
        }
        const history = o.userData;
        history.previous.copy(o.position);
        o.position.copy(p);
        if (history.launchOffset && p.age < 0.09 && !p.stuck)
          o.position.addScaledVector(o.userData.launchOffset, (1 - p.age / 0.09) ** 2);
        if (p.kind === 'rocket' || p.kind === 'nova')
          o.lookAt(o.position.x + p.vx, o.position.y + p.vy, o.position.z + p.vz);
        else if (p.kind === 'orb') o.rotation.set(g.time * 4.28, g.time * 5.6, g.time * 1.52);
        else if (p.kind === 'disc') {
          o.rotation.y = g.time * 22;
          o.rotation.z = 0.22;
        }
        if (p.kind !== 'shard') lamp(o.position, p.color, p.kind === 'nova' ? 44 : p.kind === 'orb' ? 28 : 12);
        // Spur zwischen zwei tatsächlich dargestellten Positionen. Nach einem
        // Abpraller oder einer Pause keine Abkürzung durch die Wand zeichnen.
        const rocket = p.kind === 'rocket' || p.kind === 'nova';
        const elapsed = p.age - history.age;
        if (!p.stuck && elapsed > 0 && elapsed < 0.13 && history.bounces === p.bounces) {
          const width = (p.radius || 0.09) * (rocket ? 0.57 : 0.35);
          this.streaks.trail(
            history.previous,
            o.position,
            p.color,
            width,
            rocket ? 0.21 : p.kind === 'shard' ? 0.083 : 0.14,
          );
          if (rocket && p.age >= history.smokeAt) {
            const water = g.map.waterY != null && p.y < g.map.waterY;
            history.smokeAt = p.age + (this.compact ? 0.105 : 0.065);
            this.effect(
              'smoke',
              history.previous,
              water ? 0x87c7d6 : 0x91867e,
              0.36,
              0.57,
              1.14,
              new T.Vector3(0, 0.46, 0),
            );
          }
        }
        history.age = p.age;
        history.bounces = p.bounces;
      }
      this.streaks.draw(dt);
    }
    draw(a, dt) {
      if (!this.resize()) return;
      const g = this.game,
        cam = this.cam,
        t = g.time,
        s = this.settings;
      if (this.watch !== a || a.dead || s.calmDamage) this.recoil = this.flash.intensity = 0;
      this.watch = a;
      this.recoil *= Math.exp(-dt * 16);
      this.shake = s.calmDamage ? 0 : this.shake * Math.exp(-11 * dt);
      // Augenhöhe und Schussachse bleiben beim Laufen und Landen deckungsgleich.
      cam.position.copy(a.remote || a);
      if (!a.remote) cam.position.y += a.dead ? 0.45 : 1.6;
      cam.rotation.set(
        a.pitch + this.recoil + (Math.random() - 0.5) * this.shake,
        -a.yaw,
        (Math.random() - 0.5) * this.shake * 0.5,
        'YXZ',
      );
      cam.fov =
        (360 / PI) *
        Math.atan(Math.tan((s.fov * PI) / 360) / Math.min(1.85, Math.max(1, cam.aspect)) / (a.zoom || 1));
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      const inHand = !a.remote && !a.dead && !(a.zoom > 1);
      if (inHand) this.poseHands(a, t, dt, cam.aspect);
      else {
        this.lastPose = null;
        this.gloves.clear();
        for (const gun of this.guns.values()) gun.visible = false;
      }
      this.animate(t, dt);
      this.drawBeams();
      this.r.clear();
      this.r.render(this.world, cam);
      if (inHand) {
        this.r.clearDepth();
        this.r.render(this.hand, this.fpCam);
      }
    }
    poseHands(a, t, dt, aspect) {
      const motion = this.settings.bob && !this.settings.calmDamage;
      const gait = M.gait(a, motion);
      const lean = gait.wall - gait.dodge;
      // Kurzer Nachlauf bei einem Schwenk. Er wirkt nur auf das Handmodell.
      const prev = this.lastPose;
      if (!prev || prev.actor !== a || !motion) {
        this.swayX = this.swayY = 0;
        this.lastPose = { actor: a, yaw: a.yaw, pitch: a.pitch };
      } else {
        const settle = Math.exp(-dt * 13);
        const lag = (v) => Math.max(-0.011, Math.min(0.011, v));
        this.swayX = lag(this.swayX * settle - Math.sin(a.yaw - prev.yaw) * 0.068);
        this.swayY = lag(this.swayY * settle - (a.pitch - prev.pitch) * 0.059);
        prev.yaw = a.yaw;
        prev.pitch = a.pitch;
      }
      for (const gun of this.guns.values()) gun.visible = false;
      this.gloves.clear();
      for (const side of a.dual && a.weapon === 2 ? [1, -1] : [1]) {
        const key = side < 0 ? 13 : a.weapon;
        let m = this.guns.get(key);
        if (!m) {
          m = M.weapon(a.weapon, true);
          m.userData.side = side;
          m.scale.x = side;
          m.userData.gripFrame = this.gloves.bind(m, a.weapon);
          this.guns.set(key, m);
          this.hand.add(m);
        }
        const { x, y, z, rx, ry, rz } = m.userData.pose(side);
        const factor = Math.min(1, aspect / 1.26);
        const [lift, depth, offset] = this.gloves.placement[a.weapon];
        const adjust = factor * factor;
        m.visible = true;
        m.position.set(
          (x + side * offset) * factor + this.swayX + gait.sway * 0.012 + lean * 0.022,
          y + lift * adjust + this.swayY - (1 - factor) * 0.076 + gait.lift * 0.009 - gait.landing * 0.046,
          z - depth - (1 - factor) * 0.49 + gait.landing * 0.023,
        );
        m.rotation.set(
          rx - (a.weapon === 11 ? 0.123 : 0.067) * adjust - (1 - factor) * 0.065,
          ry * (0.15 + 0.85 * factor),
          rz + gait.sway * 0.021 + lean * 0.044,
        );
        // Zwischen zwei Bildern können mehrere Simulationsschritte liegen.
        // Nur die tatsächlich feuernde Hand bekommt dann den ersten Lichtimpuls.
        const shotPulse = this.flares.some((d) =>
          d.actor === a && d.weapon === a.weapon && (a.weapon !== 2 || !a.dual || d.hand === side));
        m.userData.animate({ ...a, fp: true, shotPulse, calm: this.settings.calmDamage, insta: this.game.mode === 'insta' }, t, dt);
        this.gloves.pose(m.userData.gripFrame, side, a, t, gait, factor, this.settings.calmDamage);
      }
    }
  }
  M.View = View;
})();
