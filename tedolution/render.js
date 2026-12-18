import { effects } from './effects.js';
import { caseModels } from './supplies.js';
import { buildWorld } from './world.js';
import { createModel, pose, resetPose } from './characters.js';
const T = THREE,
  { sin, cos, min, max, PI, abs } = Math,
  V = (...a) => new T.Vector3(...a);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function view(canvas, options) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(58, 1, 0.055, 300),
    actor = new T.Group(),
    cast = new Map(),
    pool = new Map(),
    v = V(),
    ray = new T.Ray(),
    bounds = new T.Box3();
  const physical = effects(scene),
    cases = caseModels(T, scene),
    consoleRoot = new T.Group();
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  let keyLight = null;
  function localShadows() {
    renderer.shadowMap.enabled = level >= 2;
    keyLight = world.root.children.find((o) => o.isDirectionalLight);
    if (!keyLight || !renderer.shadowMap.enabled) return;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.setScalar(level === 3 ? 2048 : 1024);
    Object.assign(keyLight.shadow.camera, { near: 1, far: 97, left: -15, right: 15, bottom: -15, top: 15 });
    keyLight.shadow.camera.updateProjectionMatrix();
    keyLight.shadow.normalBias = 0.028;
    keyLight.shadow.bias = -0.00032;
    world.root.add(keyLight.target);
    world.root.traverse((o) => {
      if (o.isMesh && !o.material?.transparent && !o.material?.isShaderMaterial) o.receiveShadow = true;
    });
  }
  function moveLight(p) {
    if (!keyLight?.castShadow) return;
    const x = Math.round(p.x * 16) / 16,
      z = Math.round(p.z * 16) / 16 - 4;
    keyLight.target.position.set(x, p.y, z);
    keyLight.position.set(
      x + (sceneId < 0 ? 16 : -24),
      p.y + (sceneId < 0 ? 14 : 27),
      z + (sceneId < 0 ? 13 : -22)
    );
  }
  const make = (g, c, lit = false) =>
    new T.Mesh(
      g,
      lit
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.6 })
    );
  function terminal(g, c, x, y, z, lit = false) {
    const m = make(g, c, lit);
    m.position.set(x, y, z);
    consoleRoot.add(m);
    return m;
  }
  terminal(new T.CylinderGeometry(0.43, 0.55, 0.18, 8), 0x8b6236, 0, 0.09, 0);
  terminal(new T.BoxGeometry(0.68, 1.08, 0.53), 0x213441, 0, 0.68, 0);
  for (const s of [-1, 1]) terminal(new T.BoxGeometry(0.06, 1.18, 0.56), 0xb48c52, s * 0.34, 0.69, 0);
  terminal(new T.BoxGeometry(0.97, 0.58, 0.33), 0xae834d, 0, 1.42, 0).rotation.x = -0.39;
  terminal(new T.BoxGeometry(0.85, 0.455, 0.35), 0x3ba7be, 0, 1.42, 0, true).rotation.x = -0.39;
  for (let i = -1; i <= 1; i++)
    terminal(
      new T.BoxGeometry(0.6 - 0.12 * i, 0.024, 0.012),
      0xcdfbff,
      0,
      1.49 + i * 0.1,
      0.176 - i * 0.04,
      true
    );
  const beacon = terminal(new T.OctahedronGeometry(0.17), 0x99ebff, 0, 2, 0, true);
  scene.add(actor, consoleRoot);
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const ctx = dot.getContext('2d'),
    gradient = ctx.createRadialGradient(32, 32, 3, 32, 32, 32);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.65, '#fff6');
  gradient.addColorStop(1, '#fff0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(dot),
    transparent: true,
    color: 0x070808,
    opacity: 0.76,
    depthWrite: false,
  });
  const shadows = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), shade, 140),
    mat = new T.Matrix4();
  shadows.frustumCulled = false;
  scene.add(shadows);
  const beams = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshBasicMaterial({ toneMapped: false }),
      500
    ),
    dummy = new T.Object3D(),
    colour = new T.Color();
  beams.frustumCulled = false;
  scene.add(beams);
  const circles = new T.InstancedMesh(
    new T.RingGeometry(0.975, 1, 64).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: T.DoubleSide,
      toneMapped: false,
    }),
    52
  );
  circles.frustumCulled = false;
  scene.add(circles);
  function warnings(sim, goal) {
    let n = 0;
    function ring(x, z, r, c, y = 0.066) {
      if (n >= 52) return;
      mat.makeScale(r, 1, r);
      mat.setPosition(x, y + world.ground(x, z), z);
      circles.setMatrixAt(n, mat);
      circles.setColorAt(n++, colour.setHex(c));
    }
    if (sim) {
      if (goal?.time && options.markers) ring(goal.x, goal.z, 12, 0xecd383);
      for (const u of sim.units) {
        if (u.dead) continue;
        if (u.shield > 0) ring(u.x, u.z, u.radius * 1.6, 0x63d5ea);
        if (u.windup && u.heavy) {
          const w = u.windup;
          if (w.aoe) {
            ring(u.x, u.z, w.radius, 0xff6632);
            ring(u.x, u.z, w.radius * u.attack, 0xffbd64);
          } else if (w.ranged) ring(w.goal.x, w.goal.z, 0.8 + u.attack, 0xff6840);
          else if (w.action === 'charge')
            for (let j = 1; j <= 7; j++)
              ring(u.x - sin(u.yaw) * 2 * j, u.z - cos(u.yaw) * 2 * j, 0.7, 0xff743b);
        }
      }
    }
    circles.count = n;
    circles.instanceMatrix.needsUpdate = true;
    if (circles.instanceColor) circles.instanceColor.needsUpdate = true;
  }
  const sparks = Array.from({ length: 420 }, () => ({ life: 0, pos: V(), vel: V(), end: V() }));
  let cursor = 0,
    sceneId = -9,
    level,
    world,
    shown,
    spin = 0,
    zoom = 1,
    time = 0,
    kick = 0,
    bump = 0,
    arm = 4,
    side = 0.78,
    scale = 1,
    slow = 0,
    nFrames = 0,
    elapsed = 0,
    detail,
    gain = 1;
  const api = {
    renderer,
    camera,
    scene,
    cast,
    load,
    prepare,
    show,
    rotate,
    draw,
    event,
    resize,
    ray: rayData,
    project,
    quality: 2,
    fps: 0,
    stats: null,
    get world() {
      return world;
    },
    get time() {
      return time;
    },
    get model() {
      return shown;
    },
    get zoom() {
      return zoom;
    },
    get scale() {
      return scale;
    },
    set angle(a) {
      spin = a;
    },
    set zoom(x) {
      zoom = x;
    },
  };
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    const cap = [0.8, 1, 1.32, 1.78][api.quality];
    renderer.setPixelRatio(Math.min(cap, devicePixelRatio, 1440 / innerHeight) * scale);
    renderer.setSize(innerWidth, innerHeight, false);
  }
  function obtain(kind) {
    let m = pool.get(kind)?.pop();
    if (m) resetPose(m);
    else m = createModel(kind);
    m.visible = true;
    m.traverse((o) => {
      if (o.isMesh && !o.material?.transparent && !o.material?.isShaderMaterial) {
        o.castShadow = o.isSkinnedMesh || o.geometry?.attributes?.position?.count > 450;
        o.receiveShadow = true;
      }
    });
    actor.add(m);
    return m;
  }
  function store(m) {
    if (!pool.has(m.userData.kind)) pool.set(m.userData.kind, []);
    pool.get(m.userData.kind).push(m);
    m.removeFromParent();
  }
  // Build only the next visible district while the player approaches the exit.
  let queued = null;
  const detailLevel = () =>
    options.quality < 0 ? (matchMedia('(pointer: coarse)').matches ? 1 : 2) : options.quality;
  function prepare(id) {
    if (queued || sceneId + 1 !== id) return;
    const job = { id, detail: detailLevel() };
    queued = job;
    const build = () => {
      if (queued !== job) return;
      job.scene = new T.Scene();
      job.world = buildWorld(job.scene, id, job.detail);
    };
    if (window.requestIdleCallback) window.requestIdleCallback(build, { timeout: 850 });
    else setTimeout(build, 100);
  }
  function load(id) {
    physical.reset();
    for (const m of cast.values()) store(m);
    cast.clear();
    if (shown) {
      store(shown);
      shown = null;
    }
    for (const s of sparks) s.life = 0;
    arm = 4;
    side = 0.78;
    kick = bump = 0;
    level = detailLevel();
    const ready = queued?.id === id && queued.detail === level && queued.world;
    if (!ready) queued?.world?.dispose();
    if (sceneId !== id || level !== detail) {
      keyLight?.shadow.dispose();
      world?.dispose();
      if (ready) {
        world = queued.world;
        scene.fog = queued.scene.fog;
        scene.background = queued.scene.background;
        scene.add(world.root);
      } else world = buildWorld(scene, id, level);
      sceneId = id;
      detail = level;
      api.quality = level;
      localShadows();
      scale = 1;
      resize();
    }
    queued = null;
    return world;
  }
  function show(kind) {
    if (sceneId !== -1) load(-1);
    if (shown) store(shown);
    shown = obtain(kind);
    shown.position.set(0, 0, 0);
    shown.rotation.set(0, PI, 0);
    spin = 0.26;
    zoom = 1;
  }
  function rotate(a, b) {
    spin += a;
    zoom = min(3.4, max(0.75, zoom + b));
  }
  function project(x, y, z) {
    v.set(x, y, z).project(camera);
    return { x: (1 + v.x) * 50, y: (1 - v.y) * 50, behind: v.z > 1 || v.z < -1 };
  }
  function rayData() {
    camera.getWorldDirection(v);
    return { x: camera.position.x, y: camera.position.y, z: camera.position.z, dx: v.x, dy: v.y, dz: v.z };
  }
  function effect(pos, end, c, size, life) {
    const s = sparks[cursor++ % sparks.length];
    s.life = life;
    s.start = life;
    s.pos.copy(pos);
    s.c = c;
    s.size = size;
    s.line = !!end;
    if (end) s.end.copy(end);
    else s.vel.set((Math.random() - 0.5) * 7, Math.random() * 5, (Math.random() - 0.5) * 7);
  }
  function event(e) {
    const p = e.unit?.kind === 'ted',
      pos = V(e.x, e.y, e.z),
      weapon = e.weapon ?? 0;
    physical.event(e);
    const destroyed = world?.impact(e);
    if (p && e.type === 'shot') kick = min(0.105, max(0.013, e.recoil ?? 0.03));
    if (e.type === 'explode' || e.type === 'special') bump = e.radius < 1.25 ? 0.032 : 0.16;
    if (p && (e.type === 'death' || e.type === 'hit')) bump = 0.074;
    if (['step', 'parry', 'armor'].includes(e.type) && p) {
      if (e.type === 'step') pos.y = e.unit.y + 0.08;
      const amount = (e.type === 'step' ? 3 : 6) * options.effects;
      for (let i = 0; i < amount; i++)
        effect(
          pos,
          null,
          e.type === 'step' ? 0x9c8971 : e.type === 'parry' ? 0xffb03e : 0x71eaff,
          e.type === 'step' ? 0.03 : 0.06,
          0.12 + Math.random() * 0.28
        );
    }
    return destroyed;
  }
  function particles(dt, sim) {
    let n = 0;
    const draw = (pos, c, w, h, d, end) => {
      if (n >= 500) return;
      dummy.position.copy(pos);
      if (end) {
        dummy.lookAt(end);
        dummy.position.lerp(end, 0.5);
      } else dummy.rotation.set(time * 6, 0, n);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      beams.setMatrixAt(n, dummy.matrix);
      beams.setColorAt(n++, colour.setHex(c));
    };
    for (const s of sparks)
      if (s.life > 0) {
        s.life -= dt;
        const a = s.size * max(0.2, s.life / s.start);
        if (!s.line) {
          s.pos.addScaledVector(s.vel, dt);
          s.vel.y -= dt * 10;
        }
        if (s.pos.y >= 0)
          draw(s.pos, s.c, a, a, s.line ? s.pos.distanceTo(s.end) : a * 1.8, s.line ? s.end : null);
      }
    beams.count = n;
    beams.instanceMatrix.needsUpdate = true;
    if (beams.instanceColor) beams.instanceColor.needsUpdate = true;
    bump *= Math.exp(-dt * 10);
    kick *= Math.exp(-dt * 13);
  }
  function follow(sim, input, dt, boss) {
    const p = sim.player,
      melee = p.melee > 0,
      fin = p.finisher >= 0;
    const width = camera.aspect < 1.43 ? 4 : 0;
    const distance = fin ? 3.05 : p.aim ? 2.68 : boss ? 5.12 : melee ? 4.94 : 4.38;
    const lens = (p.aim ? 46 : p.sprinting ? 72 : boss ? 70 : 65) + width;
    camera.fov = damp(camera.fov, lens, 9, dt);
    const yaw = input.yaw + (fin ? 0.52 * sin(p.melee * PI) : 0),
      pitch = input.pitch + kick;
    const step = sin((p.stride * PI) / 0.89) * min(1, p.speed / 4);
    side = damp(side, (fin ? 1.4 : p.aim ? 0.91 : 1.02) * input.shoulder, 11, dt);
    const x = p.x,
      z = p.z,
      y = 1.64 + p.y + abs(step) * 0.04;
    ray.origin.set(x, y, z);
    ray.direction.set(
      sin(yaw) * distance * cos(pitch) + cos(yaw) * side,
      -sin(pitch) * distance + 0.12,
      cos(yaw) * distance * cos(pitch) - sin(yaw) * side
    );
    let length = ray.direction.length();
    ray.direction.normalize();
    function test(x, y, z, w, h, d) {
      bounds.min.set(x - w - 0.16, y - 0.18, z - d - 0.16);
      bounds.max.set(x + w + 0.16, y + h + 0.18, z + d + 0.16);
      if (ray.intersectBox(bounds, v)) length = min(length, ray.origin.distanceTo(v) - 0.07);
    }
    for (const o of world.obstacles)
      if (!o.destroyed && o.h > 0) test(o.x, o.base || 0, o.z, o.w / 2, o.h, o.d / 2);
    for (const a of sim.units)
      if (a !== p && !a.dead && a.spec && a.radius > 0.75) test(a.x, a.y, a.z, a.radius, a.height, a.radius);
    arm = max(0.44, min(length, damp(arm, length, 8, dt)));
    camera.position.copy(ray.origin).addScaledVector(ray.direction, arm);
    camera.position.y = max(world.ground(camera.position.x, camera.position.z) + 0.28, camera.position.y);
    camera.position.x = max(-16.8, min(16.8, camera.position.x));
    camera.position.z = max(-105, min(6.4, camera.position.z));
    camera.rotation.set(
      pitch + bump * sin(time * 73) * 0.17,
      yaw + 0.018 * step * (p.sprinting ? 1 : 0.23),
      step * 0.007 + bump * 0.05,
      'YXZ'
    );
    cast.get(p).visible = arm > 1.32;
    // A squadmate crossing the short arc of the boom should never fill the reticle.
    for (const a of sim.squad.slice(1)) {
      const m = cast.get(a);
      if (m && m.visible && Math.hypot(camera.position.x - a.x, camera.position.z - a.z) < 1.38)
        m.visible = false;
    }
  }
  function draw(dt, frame) {
    const { sim, mission, control, preview, cinematic } = frame;
    time += dt;
    nFrames++;
    elapsed += frame.realDt || dt;
    if (elapsed > 1.25) {
      api.fps = nFrames / elapsed;
      nFrames = elapsed = 0;
      if (options.quality === -1 && frame.playing) {
        const next = max(0.64, min(1, scale + (api.fps < 29 ? -0.09 : api.fps > 55 ? 0.05 : 0)));
        if (next !== scale) {
          scale = next;
          resize();
        }
      }
    }
    world.update(time, dt, mission?.progress || {});
    let sn = 0;
    function shadow(x, z, r) {
      mat.makeScale(r * 3.8, 1, r * 2.75);
      mat.setPosition(x, world.ground(x, z) + 0.023, z);
      shadows.setMatrixAt(sn++, mat);
    }
    consoleRoot.visible = false;
    cases(sim ? mission?.loot?.items : null, time);
    moveLight(sim?.player || { x: 0, y: 0, z: 4 });
    if (shown) {
      pose(shown, preview || {}, time, dt);
      shown.rotation.y = PI + spin + 0.045 * sin(time * 0.53);
      const h = shown.userData.height || 2.25;
      const f = innerWidth < innerHeight ? 54 : 39;
      camera.fov = f;
      const height = h * (0.51 + min(0.36, (zoom - 1) * 0.185));
      const k = shown.userData.kind,
        wide = k < 8 || k === 25;
      const depth = (h * (wide ? 0.92 : 0.615)) / Math.tan((f * PI) / 360) / zoom;
      const offset = innerWidth < innerHeight ? 0 : -depth * (wide ? 0.119 : 0.142) * camera.aspect;
      camera.position.set(offset, height + 0.09, depth);
      camera.lookAt(offset, height, 0);
      shadow(0, 0, h * 0.28);
    } else if (sim) {
      const live = new Set(sim.units);
      for (const [a, m] of cast)
        if (!live.has(a)) {
          store(m);
          cast.delete(a);
        }
      for (const a of sim.units) {
        let m = cast.get(a);
        if (!m) {
          m = obtain(a.kind);
          cast.set(a, m);
        }
        const dist = Math.hypot(a.x - sim.player.x, a.z - sim.player.z);
        m.visible =
          (!a.cloaked || a.hit > 0 || Math.sin(time * 13) > 0.67) && (a.team === 'ted' || a.deathTimer < 2.4);
        if (dist > 54 && !a.spec?.boss && a.spec && level < 2) m.visible = false;
        if (!m.visible) continue;
        if (!a.spec) {
          const fx = cos(a.yaw) * 0.3,
            fz = -sin(a.yaw) * 0.3,
            h = world.ground(a.x, a.z);
          a.feet ??= [0, 0];
          a.feet[0] = world.ground(a.x - fx, a.z - fz) - h;
          a.feet[1] = world.ground(a.x + fx, a.z + fz) - h;
        }
        const climb = a.climb || 0;
        m.position.set(a.x + Math.sign(a.x) * 2.25 * climb, a.y, a.z);
        m.rotation.set(climb * 1.45, a.yaw, 0, 'YXZ');
        if (dist < 22 || a.spec?.boss || (nFrames + a.id) % 3 === 0)
          pose(m, a, time, dt * (dist >= 22 && !a.spec?.boss ? 3 : 1));
        if (!climb) shadow(a.ragdollPosition?.x ?? a.x, a.ragdollPosition?.z ?? a.z, a.radius);
      }
      const target = mission?.current;
      if (target?.action) {
        consoleRoot.visible = true;
        consoleRoot.position.set(target.x, world.ground(target.x, target.z), target.z);
        beacon.rotation.y = time * 2;
        beacon.position.y = 2.02 + sin(time * 3) * 0.12;
      }
      follow(sim, control, dt, mission?.boss);
      if (cinematic) cinematic(camera, time);
    }
    shadows.count = sn;
    shadows.instanceMatrix.needsUpdate = true;
    physical.update(dt, sim, world, cast, level, options);
    warnings(sim, mission?.current);
    particles(dt, sim);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  addEventListener('resize', resize);
  resize();
  return api;
}
