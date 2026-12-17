'use strict';
(() => {
  const T = THREE;
  function dispose(root) {
    root.traverse((o) => {
      o.geometry?.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (o.material) {
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    root.clear();
  }
  function lights(s) {
    s.add(new T.HemisphereLight(0xfffbf7, 0xe4ae96, 1.76));
    const sun = new T.DirectionalLight(0xfff1d8, 2.32);
    sun.position.set(-34, 55, 22);
    s.add(sun);
    const rim = new T.DirectionalLight(0xb9e4ff, 1.52);
    rim.position.set(10, 8, -24);
    s.add(rim);
  }
  function renderer(canvas, settings) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.autoClear = false;
    const cam = new T.PerspectiveCamera(71, 1, 0.07, 560),
      eye = new T.PerspectiveCamera(62, 1, 0.018, 7);
    const hand = new T.Scene(),
      guns = new Map(),
      pivot = new T.Group(),
      nozzle = new T.Group();
    lights(hand);
    hand.add(pivot);
    pivot.add(nozzle);
    const plume = window.boardingPlume(T, nozzle);
    let scene,
      land,
      fx,
      gun,
      game = null,
      buckets = new Map(),
      ratio = 1,
      shake = 0,
      flash = false,
      menuTime = 0,
      lastBlast = -1;
    const actorPaint = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    function resize() {
      r.setPixelRatio(Math.min(devicePixelRatio, settings.quality === 2 ? 1.6 : settings.quality === 1 ? 1 : ratio));
      r.setSize(innerWidth, innerHeight, false);
      eye.aspect = cam.aspect = innerWidth / innerHeight;
      cam.updateProjectionMatrix();
      eye.updateProjectionMatrix();
    }
    function load(g) {
      if (scene) {
        land.dispose();
        dispose(scene);
      }
      game = g;
      scene = new T.Scene();
      buckets.clear();
      lights(scene);
      const map = g ? g.map : ST.level(2);
      scene.fog = new T.FogExp2(
        map.m.id === 7 ? 0x191539 : map.m.id === 4 ? 0xd6edf7 : 0xffdbb0,
        map.m.id === 7 ? 0.0031 : 0.00445,
      );
      land = ST.scenery(scene, map, !g);
      fx = ST.effects(scene);
      shake = 0;
      flash = false;
      plume.clear();
      menuTime = 0;
      lastBlast = -1;
      resize();
    }
    function crowd(g) {
      for (const list of buckets.values()) for (const m of list) m.clear();
      for (const e of g.enemies) {
        if (e.hp <= 0) continue;
        const far = ST.dist(g.p, e) > (ratio < 0.95 ? 22 : 36) && !e.t.boss,
          key = e.id + (far ? 30 : 0);
        if (!buckets.has(key))
          buckets.set(
            key,
            ST.monster(e.id, far).map((geo) => ST.instances(scene, geo, actorPaint, 144)),
          );
        const [body, gear] = buckets.get(key),
          c = e.ice ? 0x6acaff : e.flash ? 0xff5144 : e.wind > 0 ? 0xffad6b : 0xffffff;
        const phase = e.clock * (5 + (e.id % 7)),
          bob = Math.sin(phase),
          w = e.r;
        const tilt = e.wind > 0 ? -0.23 : e.dash > 0 ? 0.42 : 0;
        const h =
          e.id === 0 || e.id === 18
            ? e.t.y * 0.83
            : e.id === 5
              ? 1.19
              : e.id === 20
                ? 5
                : e.id === 17 || e.id === 21
                  ? e.t.y * 0.82
                  : w;
        const rot = [10, 14].includes(e.id) ? 0 : e.id === 12 ? Math.sin(phase * 0.38) * 0.12 : bob * 0.045;
        body.put(e.x, e.y, e.z, w, h, w, c, tilt, e.yaw, rot);
        const spin = [4, 6, 13, 14, 20].includes(e.id);
        gear.put(
          e.x,
          e.y + Math.abs(bob) * w * 0.1,
          e.z,
          w,
          h,
          w,
          c,
          e.id === 10 ? phase : tilt + bob * 0.165,
          e.yaw + (e.id === 14 ? phase : 0),
          spin && e.id !== 14 ? phase : bob * (0.14 + (e.id % 4) * 0.054),
        );
      }
      for (const list of buckets.values()) for (const m of list) m.finish();
    }
    function view(g, dt, t) {
      const p = g.p,
        id = p.weapon;
      if (!guns.has(id)) guns.set(id, ST.weaponModel(id));
      if (gun !== guns.get(id)) {
        if (gun) pivot.remove(gun);
        gun = guns.get(id);
        pivot.add(gun);
        plume.clear();
      }
      const motion = settings.motion ? 1 : 0,
        step = p.moving * motion,
        sw = Math.sin(p.stride);
      const offset = eye.aspect < 1 ? 0.67 : 1,
        kick = p.kick;
      const heavy = [6, 7, 8, 10, 13, 14].includes(id);
      const reach = id === 0 ? 0.77 : id === 1 ? 0.6 : heavy ? 0.635 : 0.54;
      pivot.position.set(
        (id === 1 ? 0 : id === 0 ? 0.318 : heavy ? 0.353 : 0.303) * offset + sw * 0.012 * step,
        (id === 0 ? -0.25 : id === 1 ? -0.184 : heavy ? -0.304 : -0.231) +
          Math.sin(t * 2.6) * 0.004 +
          0.009 * Math.cos(p.stride * 2) * step -
          (0.37 * p.swap) / 0.16,
        -reach - 0.145 * (1 - offset) + kick * 0.062,
      );
      pivot.rotation.set(
        -0.016 + kick * 0.13 + (id === 0 ? -0.73 * kick : 0),
        id === 1 ? 0 : id === 0 ? 0.36 + kick * 1.32 : 0.17,
        -0.022 + 0.018 * sw * step + (id === 0 ? -0.054 : 0) - p.swap,
      );
      pivot.scale.x = offset;
      if (kick > 0.022) gun.userData.rotor.rotation.z += dt * (id === 6 ? 32 : 9);
      nozzle.position.set(id === 1 ? (g.shots % 2 ? -0.28 : 0.28) : 0, 0.135, 0);
      if (flash && id) plume.shot();
      flash = false;
      const kind =
        id === 1 ? 'pistol' : id === 2 || id === 3 ? 'shotgun' : id === 6 ? 'lmg' : id >= 7 ? 'sniper' : 'ar';
      plume.update(dt, { kind, id, end: -gun.userData.L }, {}, 0, cam.aspect, ratio < 0.9 ? 0 : 2, id === 0);
      r.clearDepth();
      r.render(hand, eye);
    }
    function event(k, ...args) {
      fx?.event(k, ...args);
      if (k === 'fire') flash = true;
      if (k === 'hurt') shake = 0.69;
      if (k === 'boom' && game && ST.dist(game.p, args[0]) < 26) shake = 0.94;
    }
    function draw(dt, t) {
      const g = game,
        p = g?.p;
      if (g) {
        shake *= Math.exp(-dt * 12);
        const motion = settings.motion ? 1 : 0;
        cam.position.set(p.x, p.y + 0.037 * Math.sin(p.stride * 2) * p.moving * motion, p.z);
        cam.rotation.set(p.pitch + motion * (p.kick * 0.011 + shake * 0.018), -p.yaw, shake * 0.02 * motion, 'YXZ');
        cam.fov = settings.fov + (p.power[7] ? 6 : 0);
        crowd(g);
      } else {
        menuTime += dt;
        const a = menuTime * 0.096;
        cam.fov = 59;
        // Cut between the ceremonial approach, pyramid flank and the high river crossing.
        const shot = Math.floor(menuTime / 13) % 3,
          local = menuTime % 13;
        if (shot === 0) {
          cam.position.set(4 + Math.sin(a) * 16, 7.6 + Math.sin(a * 0.77) * 3, 31 - 9 * Math.sin(a * 0.54));
          cam.lookAt(3 + Math.sin(a * 0.6) * 10, 13, -26);
        } else if (shot === 1) {
          cam.position.set(7 + local * 1.85, 11 + local * 0.39, -117 + local * 3.1);
          cam.lookAt(81, 18, -163);
        } else {
          cam.position.set(4 - local * 1.8, 16 - local * 0.51, -180 - local * 4.3);
          cam.lookAt(1, 23, -335);
        }
        if (Math.floor(menuTime / 2.7) > lastBlast) {
          lastBlast++;
          fx.event(
            'boom',
            {
              x: cam.position.x + Math.sin(lastBlast * 3.7) * 17 + (shot === 1 ? 44 : 0),
              y: 5,
              z: cam.position.z - 38,
            },
            9,
          );
        }
      }
      cam.updateProjectionMatrix();
      land.tick(g ? g.world : menuTime, cam, g ? g.cleared : 3);
      fx.tick(g, dt, t, cam);
      r.clear();
      r.render(scene, cam);
      if (g) view(g, dt, t);
    }
    const studio = new T.Scene(),
      inspect = new T.PerspectiveCamera(39, 1, 0.01, 120);
    lights(studio);
    let preview;
    function show(kind, id) {
      if (preview) {
        studio.remove(preview);
        dispose(preview);
      }
      preview = new T.Group();
      studio.add(preview);
      if (kind === 'weapon') preview.add(ST.weaponModel(id, false));
      else {
        const mat = new T.MeshPhongMaterial({ vertexColors: true, flatShading: true });
        for (const geo of ST.monster(id)) preview.add(new T.Mesh(geo, mat));
      }
      const bounds = new T.Box3().setFromObject(preview),
        centre = bounds.getCenter(new T.Vector3()),
        size = bounds.getSize(new T.Vector3());
      for (const o of preview.children) o.position.sub(centre);
      preview.scale.setScalar(1.8 / Math.max(size.x, size.y, size.z));
    }
    function previewFrame(box, t) {
      if (!preview || !box.width || !box.height) return;
      const { left, top, width: w, height: h } = box;
      r.setScissorTest(true);
      r.setScissor(left, innerHeight - top - h, w, h);
      r.setViewport(left, innerHeight - top - h, w, h);
      r.setClearColor(0x042730);
      r.clear();
      preview.rotation.set(0.16, t * 0.79, 0.03);
      inspect.aspect = w / h;
      inspect.position.z = 3.39 / Math.min(1, w / h);
      inspect.updateProjectionMatrix();
      r.render(studio, inspect);
      r.setScissorTest(false);
      r.setViewport(0, 0, innerWidth, innerHeight);
      r.setClearColor(0);
    }
    return {
      load,
      draw,
      event,
      resize,
      show,
      previewFrame,
      adapt(value) {
        ratio = value;
        resize();
      },
    };
  }
  ST.renderer = renderer;
})();
