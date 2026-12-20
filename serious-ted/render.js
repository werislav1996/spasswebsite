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
      barrelPoint = new T.Vector3();
    lights(hand);
    const viewFx = ST.weaponEffects(hand);
    let zoom = 0;
    let scene,
      land,
      fx,
      gun,
      game = null,
      buckets = new Map(),
      ratio = 1,
      shake = 0,
      menuTime = 0,
      lastBlast = 0;
    const actorPaint = ST.weathered(-1, 'actor');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    // Der dynamische Startwert darf die feste Detailstufe nicht verkürzen.
    const detailRatio = () => settings.quality >= 2 ? 1.6 : settings.quality === 1 ? 1 : ratio;
    function resize() {
      r.setPixelRatio(Math.min(devicePixelRatio, detailRatio()));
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
      for (const e of fallen) e.until = 0;
      lights(scene);
      const map = g ? g.map : ST.level(2);
      scene.fog = new T.FogExp2(
        map.m.id === 7 ? 0x191539 : map.m.id === 4 ? 0xd6edf7 : 0xffdbb0,
        map.m.id === 7 ? 0.0031 : 0.00445,
      );
      land = ST.scenery(scene, map, !g);
      fx = ST.effects(scene, land.fires);
      shake = 0;
      viewFx.clear();
      zoom = 0;
      menuTime = 0;
      lastBlast = 0;
      resize();
    }
    const frustum = new T.Frustum(),
      bounds = new T.Sphere(),
      projection = new T.Matrix4();
    const root = new T.Object3D(),
      local = new T.Object3D(),
      transform = new T.Matrix4();
    const fallen = Array.from({ length: 32 }, () => ({ until: 0 }));
    // Bodies are visual snapshots. They never enter the live navigation grid.
    function drawActor(g, e, death = 0) {
      const w = e.r,
        h = e.t.fly ? w : e.t.y;
      bounds.center.set(e.x, e.y, e.z);
      bounds.radius = Math.max(w * 2.4, h * 1.66);
      if (!frustum.intersectsSphere(bounds)) return;
      const d = ST.dist(g.p, e),
        far = !e.t.boss && d > (settings.quality < 2 && ratio < 0.95 ? 19 : 32),
        key = e.id + (far ? ST.types.length : 0);
      let list = buckets.get(key);
      if (!list) {
        list = ST.monster(e.id, far).map((geo) => ({
          art: geo.userData,
          draw: ST.instances(scene, geo, actorPaint, 332),
        }));
        buckets.set(key, list);
      }
      const phase = e.clock + e.serial * 1.731,
        stride = e.gait + e.serial * 2.4;
      const moving = e.wind > 0 ? 0 : Math.min(1, Math.hypot(e.dx, e.dz));
      const armed = ST.clamp(e.wind / e.t.wind, 0, 1),
        wind = e.wind > 0 ? 1 - armed : 0;
      const blast = e.fired / 0.38,
        strike = Math.sin(blast * Math.PI),
        recoil = e.flash * 0.84;
      const reaction =
        (e.flinch > 0 ? Math.sin(Math.PI * Math.sqrt(1 - e.flinch / 0.26)) * e.impulse : 0) * (e.t.boss ? 0.28 : 1);
      const jolt = e.sideHit * reaction;
      const dead = e.hp <= 0;
      const tilt = dead ? ST.fallPose(e, death) : null;
      const lean = e.t.fly
        ? e.bank + Math.sin(phase * 2) * 0.065 + (e.dx * Math.cos(e.yaw) - e.dz * Math.sin(e.yaw)) * 0.19
        : Math.sin(stride) * moving * (e.t.boss ? 0.018 : 0.052);
      const height = dead
        ? e.y
        : e.y +
          h *
            (0.064 * moving * Math.abs(Math.sin(stride)) -
              0.13 * (e.stomp / 0.23) -
              (e.region < -0.29 ? 0.13 : 0.03) * reaction);
      root.position.set(e.x + e.impactX * reaction * 0.16, height, e.z + e.impactZ * reaction * 0.16);
      if (dead) root.rotation.set(...tilt, 'YXZ');
      else
        root.rotation.set(
          (e.dash > 0 ? 0.21 : 0) - wind * 0.149 - recoil - reaction * 0.126,
          e.yaw + jolt * 0.151,
          lean + jolt * (e.t.fly ? 0.51 : 0.16),
          'YXZ',
        );
      root.scale.set(w, h, w);
      root.updateMatrix();
      const c = e.ice
        ? 0x6acaff
        : e.flash
          ? 0xff5546
          : e.wind > 0
            ? 0xffb68d
            : e.burn > 0
              ? 0xff7621
              : e.boost > 0
                ? 0x72eaff
                : e.elite
                  ? 0xffc85a
                  : 0xffffff;
      for (const { art: a, draw } of list) {
        const s = a.side;
        let x = 0,
          y = 0,
          z = 0,
          rx = 0,
          ry = 0,
          rz = 0,
          scale = 1,
          tint = c;
        switch (a.role) {
          case 'leg': {
            const step = stride + Math.PI * (a.phase + (s < 0 ? 1 : 0)),
              reach = e.dash > 0 ? 0.51 : e.id === 8 ? 0.44 : 0.29;
            const lift = Math.max(0, Math.sin(step)) * moving;
            z = Math.cos(step) * reach * moving;
            y = lift * 0.169;
            rx = -z * 0.41 + (e.leap > 0 ? s * 0.55 : 0);
            rz = 0.08 * lift * s;
            if (e.id === 9) rx += Math.sin(e.clock * 12) * 0.37;
            break;
          }
          case 'head':
            rx = -0.075 * Math.sin(phase * 3) + strike * 0.34 + recoil;
            ry = 0.073 * Math.sin(phase * 1.47);
            break;
          case 'blade':
            z = wind * 0.31 + strike * 0.33;
          // fall through
          case 'arm':
            rx = -0.251 * moving * Math.cos(stride) * s + wind * 0.66 - strike * 1.11;
            rz = s * (0.09 + wind * 0.227);
            break;
          case 'summon':
            rx = -wind * 1.09;
            rz = s * (0.4 + 0.14 * Math.sin(phase * 4) + wind * 0.53);
            break;
          case 'rotor':
            rz = phase * (s || 1) * (e.id === 25 ? 0.58 : e.id === 16 ? 1.46 : 4.43 + wind * 6);
            break;
          case 'core': {
            const freq = e.id === 3 ? 5 + 22 * ST.clamp(1 - d / 34, 0, 1) : 5;
            scale = 1 + 0.073 * Math.sin(phase * freq) + wind * 0.226 + (e.id === 12 && e.warp < 1 ? 0.14 : 0);
            tint = e.ice ? c : 0xffffff;
            break;
          }
          case 'weak':
            scale = 1 + 0.098 * Math.sin(phase * 7);
            tint = 0xffffff;
            break;
          case 'node':
            if (e.nodes?.[s < 0 ? 0 : 1] <= 0) continue;
            scale = 1 + 0.16 * Math.sin(phase * 4 + s);
            break;
          case 'deploy': {
            if (e.phase < 2) continue;
            const open = e.phase === 3 ? 1 : 0.51;
            rz = -s * (0.24 + 0.44 * open + 0.064 * Math.sin(phase * 2));
            rx = wind * 0.29;
            x = s * open * 0.21;
            y = open * 0.16;
            scale = 0.55 + 0.57 * open;
            break;
          }
          case 'breakaway':
            if (e.phase > (s < 0 ? 1 : 2)) continue;
            rz = s * wind * 0.25;
            break;
          case 'turret': {
            const dx = (e.wind ? e.tx : g.p.x) - e.x,
              dz = (e.wind ? e.tz : g.p.z) - e.z;
            ry =
              Math.atan2(dx, dz) -
              e.yaw -
              (s * w * 0.63) / Math.max(3, d) +
              Math.sin(phase * 1.73 + s * 4) * 0.123 * (e.wind ? 0 : 1);
            rx = ST.clamp(Math.atan2(e.y + a.y * h - g.p.y, d), -0.43, 0.56);
            z = -0.227 * Math.max(0, blast - (s + 1) * 0.075);
            break;
          }
          case 'wing':
            rz = s * Math.sin(phase * (e.id === 1 ? 7 : 3)) * (e.id === 1 ? 0.34 : 0.093);
            rx = -lean * 0.86 + 0.14 * wind;
            break;
          case 'bay':
            rz = s * (0.077 + wind * 1.118 + blast * 0.89);
            break;
          case 'wheel':
            rx = e.gait * 1.21;
            break;
          case 'track':
            y = 0.02 * Math.sin(stride * 2 + s);
            break;
          case 'jaw':
            ry = s * (wind * 0.46 - strike * 0.32 + 0.114 * Math.sin(phase * 6));
            break;
          case 'petal': {
            const angle = a.phase * Math.PI * 0.4,
              v = 0.13 * Math.sin(phase * 2) + wind * 0.271;
            x = Math.sin(angle) * v;
            y = Math.cos(angle) * v;
            z = -blast * 0.187;
            break;
          }
          case 'shield':
            ry = -0.32 * wind + 0.07 * Math.sin(phase);
            z = wind * 0.19;
            break;
          case 'press':
            y = wind * 0.265 - strike * 0.316;
            rx = s * 0.11 * Math.sin(phase);
            break;
          case 'saw':
            rz = phase * s * 9;
            y = wind * 0.265 - strike * 0.316;
            break;
          case 'tendril':
            rx = 0.233 * Math.sin(phase * 3 + a.phase);
            rz = 0.211 * Math.cos(phase * 3.21 + a.phase);
            ry = s * wind * 0.59;
            break;
        }
        if (a.role === 'sun') {
          const q = phase * 0.58,
            f = dead ? ST.clamp((death - 0.056 * a.phase) * 2.1, 0, 1) : 0;
          const angle = ((a.phase * 3 + 1) * Math.PI) / 9 - q;
          rz = q + f * (a.phase % 2 ? 1 : -1);
          x = Math.sin(angle) * f * 0.92;
          y = Math.cos(angle) * f * 0.92 - f * f * 1.46;
          z = f * 0.66;
          scale *= 1 - f * 0.69;
        }
        if (!dead && reaction > 0) {
          if (a.role === 'head') {
            rx -= reaction * (e.region > 0.39 ? 0.64 : 0.22);
            ry += jolt * 0.49;
          }
          if (
            (a.role === 'arm' || a.role === 'blade' || a.role === 'wing' || a.role === 'shield') &&
            s * e.sideHit > 0
          ) {
            rz += jolt * 0.56;
            rx += reaction * 0.39;
            z -= reaction * 0.11;
          }
          if (a.role === 'leg' && e.region < -0.27) {
            rx += reaction * (s * e.sideHit > 0 ? -0.72 : 0.35);
            y += reaction * 0.15;
          }
          if (a.role === 'turret' || a.role === 'rotor') rx -= reaction * 0.28;
          if (a.role === 'core' && e.t.fly) scale *= 1 - 0.32 * reaction;
        }
        if (dead) {
          const f = death,
            sgn = s || e.spin;
          if (a.role === 'leg') {
            const fold = e.id === 21 ? ST.clamp(f * 2.6 - (a.phase % 3) * 0.4, 0, 1) : f;
            rx += fold * (e.heavy ? 1.06 : 0.74) * sgn;
            rz += fold * sgn * (e.id === 21 ? 0.95 : 0.35);
            y += fold * (e.id === 26 ? 0.54 : 0.21);
          }
          if (a.role === 'arm' || a.role === 'blade' || a.role === 'summon') {
            rx -= f * (e.id === 26 ? 1.71 : 0.62);
            rz += sgn * Math.sin(f * Math.PI) * 0.74;
            if (e.id === 18) {
              x += sgn * f * 0.68;
              y -= f * f * 0.82;
            }
          }
          if (a.role === 'head') rx += f * 0.58;
          if (a.role === 'wing' || a.role === 'bay') rz -= sgn * f * 0.98;
          if (a.role === 'press' || a.role === 'saw') {
            y -= f * (sgn > 0 ? 0.8 : 0.35);
            rz += sgn * f * 1.22;
          }
          if (a.role === 'rotor') {
            rz += f * 7.1;
            scale *= 1 - 0.88 * f;
          }
          if (a.role === 'turret') {
            rx += f * 1.15;
            ry += sgn * f * 0.32;
          }
          if (a.role === 'tendril') {
            rx -= f * 1.18;
            rz += f * sgn;
          }
          if (a.role === 'node' || a.role === 'weak' || a.role === 'core') {
            const off = e.id === 27 ? (a.role === 'weak' ? 0.72 : s < 0 ? 0.17 : 0.4) : e.id === 20 ? 0.24 : 0.41;
            if (f > off) tint = 0x231f2a;
            scale *= Math.max(0.2, 1 - f * 0.71);
          }
          if (e.shatter || (e.blown && !e.t.boss && !e.flying)) {
            const impulse = e.shatter ? 1 : 0.47;
            if (a.role !== 'body') {
              x += sgn * f * impulse;
              rz += f * sgn * 2;
              y += Math.sin(f * Math.PI) * impulse - f * 0.48;
            }
            if (e.shatter) scale *= Math.max(0, 1 - f * f);
          }
        }
        local.position.set(a.x + x, a.y + y, a.z + z);
        local.rotation.set(rx, ry, rz, 'YXZ');
        local.scale.setScalar(scale);
        local.updateMatrix();
        const m = local.matrix.elements;
        m[12] -= m[0] * a.x + m[4] * a.y + m[8] * a.z;
        m[13] -= m[1] * a.x + m[5] * a.y + m[9] * a.z;
        m[14] -= m[2] * a.x + m[6] * a.y + m[10] * a.z;
        draw.matrix(transform.multiplyMatrices(root.matrix, local.matrix), tint);
      }
    }
    function crowd(g) {
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const list of buckets.values()) for (const a of list) a.draw.clear();
      for (const e of g.enemies) if (e.hp > 0) drawActor(g, e);
      for (const e of fallen) if (e.until > g.world) drawActor(g, e, ST.advanceFall(g, e));
      for (const list of buckets.values()) for (const a of list) a.draw.finish();
    }
    function view(g, dt) {
      const p = g.p;
      const id = p.swap > 0.093 && p.previous != null ? p.previous : p.weapon;
      if (!guns.has(id)) guns.set(id, ST.weaponModel(id));
      if (gun !== guns.get(id)) {
        if (gun) hand.remove(gun);
        gun = guns.get(id);
        hand.add(gun);
      }
      ST.weaponPose(gun, g, dt, eye.aspect, settings.motion && !reducedMotion.matches);
      viewFx.tick(gun, g, dt);
      // Match the eye camera's projected muzzle to the world lens for tracer origins.
      const unit = gun.userData.units.find((u) => u.side === p.hand) || gun.userData.units[0];
      const out = unit.muzzles[g.shots % unit.muzzles.length];
      out.getWorldPosition(barrelPoint);
      const lens = Math.tan((cam.fov * Math.PI) / 360) / Math.tan((eye.fov * Math.PI) / 360);
      barrelPoint.x *= lens;
      barrelPoint.y *= lens;
      barrelPoint.applyQuaternion(cam.quaternion).add(cam.position);
      fx.attach(barrelPoint);
    }
    function event(k, ...args) {
      fx?.event(k, ...args);
      if (game && k === 'kill') ST.collapse(game, fallen, args[0]);
      if (k === 'hurt') shake = 0.69;
      if (k === 'boom' && game && ST.dist(game.p, args[0]) < 26) shake = 0.94;
    }
    function draw(dt, t) {
      const g = game,
        p = g?.p;
      if (g) {
        shake *= Math.exp(-dt * 12);
        const motion = settings.motion && !reducedMotion.matches ? 1 : 0;
        cam.position.set(p.x, p.y + 0.037 * Math.sin(p.stride * 2) * p.moving * motion, p.z);
        cam.rotation.set(p.pitch + motion * (p.kick * 0.011 + shake * 0.018), -p.yaw, shake * 0.02 * motion, 'YXZ');
        zoom += ((p.zoom ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 24));
        const fov = settings.fov + (p.power[7] ? 6 : 0);
        cam.fov = (Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + 3 * zoom)) * 360) / Math.PI;
      } else {
        menuTime += dt;
        const a = menuTime * 0.096;
        cam.fov = 59;
        // Cut between the ceremonial approach, pyramid flank and the high river crossing.
        const shot = Math.floor(menuTime / 13) % 3,
          local = menuTime % 13;
        if (shot === 0) {
          cam.position.set(32 + Math.sin(a) * 12, 10.4 + Math.sin(a * 0.7) * 3, 46 - 9 * Math.sin(a));
          cam.lookAt(-6 + Math.sin(a * 0.6) * 6, 17, -43);
        } else if (shot === 1) {
          cam.position.set(-33 + local * 1.85, 31 + local * 0.39, -87 + local * 2.1);
          cam.lookAt(81, 18, -163);
        } else {
          cam.position.set(71 - local * 1.8, 19 - local * 0.51, -315 - local * 2.8);
          cam.lookAt(12, 21, -423);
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
      if (g) {
        cam.updateMatrixWorld();
        crowd(g);
        view(g, dt);
      }
      land.tick(g ? g.world : menuTime, cam, g ? g.cleared : 3, g);
      fx.tick(g, dt, t, cam);
      r.clear();
      r.render(scene, cam);
      if (g && zoom < 0.51) {
        r.clearDepth();
        r.render(hand, eye);
      }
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
        const mat = ST.weathered(-1, 'actor');
        const t = ST.types[id];
        for (const geo of ST.monster(id)) {
          if (geo.userData.role === 'deploy') {
            geo.dispose();
            continue;
          }
          const part = new T.Mesh(geo, mat);
          part.scale.y = t.fly ? 1 : t.y / t.r;
          preview.add(part);
        }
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
