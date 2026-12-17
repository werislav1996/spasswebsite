(() => {
  'use strict';
  const M = globalThis.MIA,
    T = THREE,
    PI = Math.PI;
  const tint = (t) => (t === 0 ? 0xff413f : t === 1 ? 0x399eff : 0xffc857);
  function lights(scene) {
    const key = new T.DirectionalLight(0xffe6bf, 2.4),
      rim = new T.DirectionalLight(0x8ecaff, 3.2);
    key.position.set(3, 5, 2);
    rim.position.set(-2, 2, -4);
    scene.add(new T.HemisphereLight(0xe6f3ff, 0x90848c, 1.9), key, rim);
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
  const vec = (p) => new T.Vector3(p.x, p.y, p.z);
  class View {
    constructor(canvas, settings) {
      this.settings = settings;
      this.canvas = canvas;
      const r = (this.r = new T.WebGLRenderer({
        canvas,
        antialias: !matchMedia('(pointer:coarse)').matches,
        alpha: true,
        powerPreference: 'high-performance',
      }));
      r.autoClear = false;
      this.cam = new T.PerspectiveCamera(65, 1, 0.042, 520);
      this.fpCam = new T.PerspectiveCamera(60, 1, 0.012, 8);
      this.hand = new T.Scene();
      lights(this.hand);
      this.fxGeo = {
        sphere: new T.SphereGeometry(1, 12, 8),
        box: new T.BoxGeometry(1, 1, 1),
        ring: new T.TorusGeometry(1, 0.035, 5, 32),
        mark: new T.PlaneGeometry(1, 1),
        disc: new T.CylinderGeometry(1, 1, 0.18, 12),
        tip: new T.ConeGeometry(1, 2, 10),
      };
      this.glow = circleTexture();
      this.scorch = circleTexture(true);
      this.guns = new Map();
      this.shake = 0;
      this.stride = 0;
      this.mats = new Map();
      this.world = new T.Scene();
      this.reset();
    }
    reset() {
      for (const o of this.fxList || []) o.mesh.material.dispose();
      if (this.terrain) {
        const resources = new Set();
        this.terrain.traverse((m) => {
          if (m.geometry) resources.add(m.geometry);
          for (const mat of [].concat(m.material || [])) {
            resources.add(mat);
            for (const v of Object.values(mat)) if (v?.isTexture) resources.add(v);
          }
        });
        if (this.world.background?.isTexture) resources.add(this.world.background);
        for (const resource of resources) resource.dispose();
      }
      this.world = new T.Scene();
      this.terrain = null;
      this.game = null;
      this.updateMap = null;
      this.actorViews = [];
      this.fxList = [];
      this.missiles = new Map();
      this.lamps = [];
      this.shake = 0;
      this.subject = null;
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
      const scene = this.world;
      this.updateMap = M.environment(scene, map);
      // Own scenery separately so global model and weapon caches survive a level change.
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
      this.actorViews = game.actors.map((a) => {
        const model = M.character(a.index, a.team);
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
      this.focus = actor ? 1 : 0;
      this.radius = actor ? 2.35 : Math.max(0.46, size.z, size.x) * 1.32;
      this.sample = {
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
    }
    preview(time, dt) {
      if (!this.resize()) return;
      const cam = this.cam;
      if (this.subject) {
        const actor = this.kind === 'actor';
        this.pivot.rotation.y = actor ? PI + Math.sin(time * 0.62) * 0.67 : PI / 2 + time * 0.48;
        this.pivot.rotation.x = actor ? 0 : 0.13;
        this.sample.spin = 1;
        this.sample.charge = 0.5 + Math.sin(time * 2) * 0.4;
        this.subject.userData.animate?.(this.sample, time, dt);
        cam.position.set(0, this.focus + this.radius * 0.13, this.radius * Math.max(1, 1.45 / cam.aspect));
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
      const g = this.game;
      this.items.forEach((o, j) => {
        o.visible = !(g?.items[j].wait > 0);
        o.rotation.y = time * 1.2 + j;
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
        model.userData.animate?.(a, time, dt);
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
    effect(shape, p, color, size, life, expand = 0, velocity = null) {
      if (!this.game || this.fxList.length > 190) return null;
      const sprite = shape === 'glow' || shape === 'smoke',
        mark = shape === 'mark';
      const props = {
        color,
        transparent: true,
        depthWrite: false,
        blending: shape === 'smoke' || mark ? T.NormalBlending : T.AdditiveBlending,
      };
      const mesh = sprite
        ? new T.Sprite(new T.SpriteMaterial({ ...props, map: this.glow }))
        : new T.Mesh(
            this.fxGeo[shape],
            new T.MeshBasicMaterial(mark ? { ...props, map: this.scorch, side: T.DoubleSide } : props),
          );
      mesh.position.copy(p);
      mesh.scale.setScalar(size);
      this.world.add(mesh);
      this.fxList.push({ mesh, size, life, left: life, expand, velocity, shape });
      return mesh;
    }
    fx(type, p, d) {
      if (!this.game) return;
      const color = d.color || 0xffa23e;
      if (type === 'beam') {
        const pos = vec(p),
          to = vec(d.to);
        if (d.actor === this.watch) {
          pos.y -= 0.22;
          pos.x += 0.26 * Math.cos(d.actor.yaw);
          pos.z += 0.26 * Math.sin(d.actor.yaw);
        }
        const size = d.weapon === 4 ? 0.06 : d.weapon === 5 ? 0.095 : 0.017;
        const mesh = this.effect('box', pos, color, size, d.weapon === 5 ? 0.1 : 0.13);
        if (mesh) {
          mesh.position.lerp(to, 0.5);
          mesh.scale.z = to.distanceTo(pos);
          mesh.lookAt(to);
        }
      }
      if (type === 'impact' && d.nx != null) {
        const n = new T.Vector3(d.nx, d.ny, d.nz),
          m = this.effect('mark', vec(p).addScaledVector(n, 0.009), 0x13100e, 0.48, 6);
        if (m) m.lookAt(vec(p).add(n));
      }
      if (type === 'boom' || type === 'impact' || type === 'teleport' || type === 'kill') {
        const big = type === 'boom',
          size = big ? Math.min(12, d.radius || 4) : type === 'impact' ? 0.44 : 1.6;
        const pos = vec(p);
        if (type === 'kill') pos.y += 0.9;
        this.effect('glow', pos, color, size * 1.2, 0.32, size * 1.7);
        if (big || type === 'teleport') {
          const m = this.effect('ring', pos, color, 0.1, 0.43, size * 0.92);
          if (m) m.rotation.x = PI / 2;
          this.effect('sphere', pos, color, 0.14, 0.21, size * 0.39);
          this.shake = Math.max(this.shake, Math.min(0.17, (0.1 * size) / (1 + pos.distanceTo(this.cam.position))));
        }
        for (let j = 0; j < (big ? 17 : 4); j++) {
          const v = new T.Vector3(Math.random() - 0.5, Math.random() - 0.22, Math.random() - 0.5).multiplyScalar(
            big ? 17 : 6,
          );
          if (big && j % 4 === 0) this.effect('smoke', pos, 0x605a5c, 1, 1.15, 3, v.multiplyScalar(0.27));
          else
            this.effect(
              'box',
              pos,
              j % 2 ? 0xffd888 : color,
              big ? 0.065 : 0.035,
              0.29 + Math.random() * 0.24,
              0,
              v,
            );
        }
      }
    }

    projectiles(g, dt) {
      let lit = 0;
      const lamp = (p, col, n) => {
        if (lit >= this.lamps.length) return;
        const l = this.lamps[lit++];
        l.position.copy(p);
        l.color.set(col);
        l.intensity = n;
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
        if (o.velocity) {
          m.position.addScaledVector(o.velocity, dt);
          if (o.shape !== 'smoke') o.velocity.y -= dt * 15;
        }
        if (o.expand) m.scale.setScalar(o.size + o.expand * (1 - o.left / o.life));
        m.material.opacity = (o.left / o.life) * (o.shape === 'smoke' ? 0.52 : 0.96);
        if (o.shape === 'box' && o.mesh.scale.z > 2 && o.mesh.scale.x > 0.025)
          lamp(m.position, m.material.color, 9);
        if (o.shape === 'glow' && o.size > 1) lamp(m.position, m.material.color, 36 * m.material.opacity);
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
        }
        o.position.copy(p);
        if (p.kind === 'rocket' || p.kind === 'nova') o.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
        else if (p.kind === 'disc') {
          o.rotation.y = g.time * 22;
          o.rotation.z = 0.22;
        }
        if (p.kind !== 'shard') lamp(p, p.color, p.kind === 'nova' ? 34 : 9);
        if (!p.stuck && p.kind !== 'shard' && p.kind !== 'disc' && Math.random() < dt * 30)
          this.effect('glow', p, p.color, p.kind === 'nova' ? 1.4 : 0.45, 0.18);
      }
      while (lit < this.lamps.length) this.lamps[lit++].intensity = 0;
    }
    draw(a, dt) {
      if (!this.resize()) return;
      const g = this.game,
        cam = this.cam,
        t = g.time,
        s = this.settings;
      this.watch = a;
      this.shake *= Math.exp(-11 * dt);
      const bob = s.bob && a.grounded && !a.dead ? Math.min(1, Math.hypot(a.vx, a.vz) / 9.5) : 0;
      this.stride += dt * 12;
      cam.position.copy(a.remote || a);
      if (!a.remote) cam.position.y += a.dead ? 0.45 : 1.6 + 0.033 * bob * Math.sin(this.stride * 2);
      cam.rotation.set(
        a.pitch + (Math.random() - 0.5) * this.shake,
        -a.yaw,
        (Math.random() - 0.5) * this.shake * 0.5,
        'YXZ',
      );
      cam.fov =
        (360 / PI) *
        Math.atan(Math.tan((s.fov * PI) / 360) / Math.min(1.85, Math.max(1, cam.aspect)) / (a.zoom || 1));
      cam.updateProjectionMatrix();
      this.animate(t, dt);
      this.r.clear();
      this.r.render(this.world, cam);
      if (a.remote || a.dead || a.zoom > 1) return;
      for (const gun of this.guns.values()) gun.visible = false;
      for (const side of a.dual && a.weapon === 2 ? [1, -1] : [1]) {
        const key = side < 0 ? 13 : a.weapon;
        let m = this.guns.get(key);
        if (!m) {
          m = M.weapon(a.weapon, true);
          m.userData.side = side;
          m.scale.x = side;
          this.guns.set(key, m);
          this.hand.add(m);
        }
        const { x, y, z, rx, ry, rz } = m.userData.pose(side);
        const factor = Math.min(1, cam.aspect / 1.26);
        m.visible = true;
        m.position.set(
          x * factor + Math.sin(this.stride) * bob * 0.012,
          y + Math.cos(this.stride * 2) * bob * 0.009,
          z,
        );
        m.rotation.set(rx, ry, rz + Math.sin(this.stride) * bob * 0.021);
        m.userData.animate({ ...a, fp: true }, t, dt);
      }
      this.r.clearDepth();
      this.r.render(this.hand, this.fpCam);
    }
  }
  M.View = View;
})();
