import { weather, landing } from './weather.js';
import { world } from './world.js';
import { effects } from './effects.js';
import { uniform } from './cast.js';
import { vehicleModel } from './vehicle-models.js';
import { weaponModel, mountShape } from './weapon-models.js';
import { fieldLOD } from './field-lod.js';
import { mountFrame, stationFrame } from './mount-frame.js';
import { weapons, eye, throwDuration, releaseTime, grenadeFuse } from './weapons.js';
import { clamp, dist, ground, pt, mounts, person, mix, road } from './campaign.js';
import { movies } from './missions.js';
const T = window.THREE,
  pi = Math.PI;
function lights(scene) {
  scene.add(new T.HemisphereLight(0xf8f5ed, 0x98866c, 1.72));
  const sun = new T.DirectionalLight(0xffedc2, 2.07);
  sun.position.set(8, 13, 7);
  scene.add(sun, sun.target);
  return sun;
}
export function renderer(g, canvas) {
  const r = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  r.autoClear = false;
  r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(71, 1, 0.045, 650),
    sun = lights(scene);
  const fore = new T.Scene(),
    view = new T.PerspectiveCamera(60, 1, 0.01, 10),
    front = lights(fore);
  fore.add(view);
  front.position.set(-3, 5, -1);
  scene.fog = new T.FogExp2(0xc7d2d0, 0.008);
  const w = (g.world = world(scene)),
    fx = (g.fx = effects(scene, g));
  const climate = weather(scene, sun, front, g);
  const lod = fieldLOD(scene), visible = [], flashes = [];
  const recoilLight = new T.PointLight(0xffb75a, 0, 4.5, 1.8);
  scene.add(recoilLight);
  const handLight = new T.PointLight(0xffab58, 0, 1.48, 1.38);
  fore.add(handLight);
  const bore = new T.Vector3(), port = new T.Vector3();
  // The two cameras have different fields of view, especially while aiming.
  // Preserve depth but transfer the animated contact's screen coordinates.
  function worldContact(node, out) {
    node.getWorldPosition(out);
    const depth = Math.max(.09, -out.z);
    out.project(view);
    out.z = tmp.set(0, 0, -depth).applyMatrix4(cam.projectionMatrix).z;
    return out.unproject(cam);
  }
  const barrier = new T.Group(),
    railMat = new T.MeshLambertMaterial({ color: 0x8a673f }),
    chalk = new T.MeshLambertMaterial({ color: 0xe6d6ab });
  for (const x of [-2, 2]) {
    const post = new T.Mesh(new T.BoxGeometry(0.15, 1.65, 0.16), railMat);
    post.position.set(x, 0.825, 0);
    barrier.add(post);
  }
  for (let j = 0; j < 12; j++) {
    const plank = new T.Mesh(new T.BoxGeometry(0.434, 0.38, 0.127), j % 2 ? railMat : chalk);
    plank.position.set((j - 5.5) * 0.43, 1.36, 0.127);
    barrier.add(plank);
  }
  scene.add(barrier);
  const pool = new Map(),
    hands = new Map(),
    used = new Set(),
    tmp = new T.Vector3();
  const martin = person('martin', 'us', -4.91, -1256.15, 'Schütze', 'garand');
  martin.pose = 'sit';
  martin.yaw = 2.86;
  const baseMat = new T.MeshLambertMaterial({ color: 0x474a3d });
  // Timeline shared by the rider's camera, arms, and personal weapon.
  function grip(s, id) {
    if (s.transition?.id !== id) return s.mount === id ? 1 : 0;
    const u = clamp(s.transition.time / .62);
    const k = s.transition.exit ? 1 - u : u;
    return k * k * (3 - 2 * k);
  }
  const turretEuler = new T.Euler(0, 0, 0, 'YXZ'), turretRotation = new T.Quaternion();
  function mountedCamera(s) {
    const id = s.transition?.id || s.mount;
    if (!id) return;
    const f = mountFrame(s, id), t = grip(s, id), v = f.vehicle;
    if (s.transition) {
      const start = s.transition.exit ? s.returnPoint : s.transition;
      cam.position.set(start.x, start.y + (start.eye ?? 1.61), start.z);
    }
    cam.position.lerp(f.camera, t);
    if (!s.transition) {
      // The view tracks the yoke. Only the driver's chassis carries roll.
      turretRotation.setFromEuler(turretEuler.set(f.pitch, -f.yaw, 0, 'YXZ'));
      cam.quaternion.identity();
      if (v) cam.quaternion.setFromEuler(turretEuler.set(v.pitch || 0, -v.yaw, v.roll || 0, 'YXZ'));
      cam.quaternion.multiply(turretRotation);
      if (!g.opts.calm) {
        const shake = clamp(1 - (s.t - (s.guns[id].firedAt ?? -1)) * 14);
        cam.translateZ(.006 * shake);
        cam.rotateZ(.0022 * shake * Math.sin(s.t * 71));
      }
    }
  }
  function take(id, create) {
    used.add(id);
    if (!pool.has(id)) {
      const m = create();
      pool.set(id, m);
      scene.add(m);
    }
    const obj = pool.get(id);
    obj.visible = true;
    return obj;
  }
  // Keep the last visible pose when a switch interrupts a reach. Lower that
  // complete model before raising its replacement, including on a reversal.
  let shown, lowering, lastViewTime, wall = 0, transfer, startFov;
  const smooth = u => (u = clamp(u), u * u * (3 - 2 * u));
  function clear() {
    shown = lowering = lastViewTime = transfer = null;
    wall = 0;
    for (const m of pool.values()) {
      scene.remove(m);
      m.dispose?.();
    }
    pool.clear();
    for (const a of neighbours) a.volley = 0;
    fx.reset();
  }
  // Observe sustained frame time, never a single shader compilation or
  // unpause. The user's selected density is a ceiling, not a persistent edit.
  let maxRatio = 1, ratio = 1, elapsed = 0, frames = 0, weak = 0, ample = 0;
  function adapt(dt) {
    if (!g.playing || g.frozen || document.hidden || dt <= 0) return;
    frames++;
    elapsed += dt;
    if (elapsed < 1.5) return;
    const fps = frames / elapsed;
    elapsed = frames = 0;
    weak = fps < (g.touch ? 28 : 45) ? weak + 1 : 0;
    ample = fps > (g.touch ? 40 : 56) ? ample + 1 : 0;
    let next = ratio;
    if (weak >= 2) next = Math.max(g.touch ? .64 : .72, ratio - (g.touch ? .12 : .08));
    if (ample >= 3) next = Math.min(1, ratio + .06);
    if (next !== ratio) {
      ratio = next;
      weak = ample = 0;
      r.setPixelRatio(maxRatio * ratio);
    }
  }
  function resize() {
    const q = g.opts.quality;
    maxRatio = Math.min(2.4, (Math.min(devicePixelRatio, [0.77, 1, 1.42, 2][q]) * g.opts.resolution) / 100);
    ratio = 1;
    elapsed = frames = weak = ample = 0;
    r.setPixelRatio(maxRatio);
    r.setSize(innerWidth, innerHeight, false);
    cam.aspect = view.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    view.updateProjectionMatrix();
    r.shadowMap.enabled = sun.castShadow = q >= 2;
    const c = sun.shadow.camera;
    c.left = c.bottom = -23;
    c.right = c.top = 23;
    c.far = 100;
    c.updateProjectionMatrix();
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.035;
    sun.shadow.mapSize.setScalar(q === 3 ? 2048 : 1024);
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    scene.fog.density = .0052;
  }
  function camera(s) {
    const p = s.p,
      t = s.t,
      calm = g.opts.calm,
      shake = calm ? 0 : s.shake;
    const sway = (calm ? 0 : 1) * (1 - p.aim) * p.moving;
    const boat = s.vehicles[0],
      roll = s.ch === 0 ? boat.roll : s.mount === 'rear' ? s.vehicles.find((v) => v.id === 'ride').roll : 0;
    cam.position.set(
      p.x,
      p.y + p.eye + 0.034 * sway * Math.sin(p.stride * 2) + 0.025 * shake * Math.sin(t * 84),
      p.z
    );
    cam.rotation.set(
      p.pitch +
        (!calm && s.ch === 0 ? boat.pitch || 0 : 0) +
        0.017 * shake * Math.sin(65 * t) +
        (calm ? 0 : g.gait.pitch),
      -p.yaw,
      (calm ? 0 : roll + g.gait.roll + 0.009 * sway * Math.sin(p.stride)) + 0.012 * shake * Math.sin(57 * t),
      'YXZ'
    );
    // Mounting clears the controls immediately. Ease out of the last sight
    // picture while the personal weapon is being lowered.
    if (transfer !== s.transition) {
      transfer = s.transition;
      startFov = cam.fov;
    }
    const fov = g.opts.fov - 23 * p.aim + 4 * p.sprint;
    cam.fov = transfer ? mix(startFov, fov, smooth(transfer.time / .24)) : fov;
    mountedCamera(s);
    if (s.movie && s.movie !== 'intro') {
      const id = s.movie,
        u = clamp(s.filmTime / movies[id][0]),
        ted = s.actors[0],
        end = id === 'outro';
      const focus =
        id === 'bunker' && s.filmTime < 5.6
          ? s.actors.find((a) => a.id === (s.filmTime < 2.6 ? 'cole' : 'owen'))
          : id === 'relief' && s.filmTime < 2.6 && s.vehicles.some((v) => v.id === 'relief')
            ? s.vehicles.find((v) => v.id === 'relief')
            : id === 'tank'
              ? s.vehicles.find((v) => v.id === 'support')
              : id === 'battery'
                ? s.vehicles.find((v) => v.kind === 'battery')
                : id === 'village'
                  ? s.vehicles.find((v) => v.id === 'ride')
                  : ted;
      const angle = end ? 3.21 : id === 'tank' ? 1.88 : 2.84;
      const d = end
        ? 3.8 - Math.sin(u * pi) * 0.79
        : id === 'tank' || id === 'battery'
          ? 13 - u * 4
          : 4.2 - u * 1.2;
      const a = angle + u * (end ? 0.21 : 0.57);
      tmp.set(
        focus.x + Math.sin(a) * d,
        focus.y + (end ? 1.52 : focus === ted ? 1.06 : 1.8) + Math.sin(pi * u) * (d * (end ? 0.081 : 0.18)),
        focus.z - Math.cos(a) * d + (end ? Math.max(0, 1.32 / cam.aspect - 1) * 2.52 : 0)
      );
      const k = end ? clamp(s.filmTime / 0.55) : clamp(Math.min(u * 6, (1 - u) * 6));
      const smooth = k * k * (3 - 2 * k);
      const focusHeight = end ? 1.19 : focus === ted ? 0.71 : 1.26;
      const focusEye = { x: focus.x, y: focus.y + focusHeight, z: focus.z };
      const diff = tmp.clone().sub(focusEye),
        limit = diff.length();
      const barrier = w.ray(focusEye, diff.normalize(), limit, focus.id);
      if (barrier.hit && barrier.distance > 0.54)
        tmp.set(focusEye.x, focusEye.y, focusEye.z).addScaledVector(diff, barrier.distance - 0.28);
      const original = cam.quaternion.clone();
      cam.position.lerp(tmp, smooth);
      cam.lookAt(focus.x - (end ? 0.47 : 0), focus.y + focusHeight, focus.z);
      cam.quaternion.slerp(original, 1 - smooth);
      cam.fov = mix(cam.fov, end ? 49 : focus === ted ? 45 : 59, smooth);
      if (id === 'pickup') {
        cam.position.set(-3, 7.3, -484);
        cam.lookAt(0, 7.1, -488);
        cam.fov = 57 - u * 3;
      }
      if (id === 'crossing') {
        // Rise out of the river bed to follow the engineers, then hand the view back to Martin.
        const sweep = calm ? 0.5 : u;
        cam.position.set(13 - 11 * sweep, 6.35 + sweep * 6, -1074 - 14 * sweep);
        cam.lookAt(0, 7.15, -1060 - 25 * sweep);
        cam.fov = 56;
        const back = clamp((u - 0.83) / 0.17);
        cam.position.lerp(new T.Vector3(p.x, p.y + p.eye, p.z), back);
        cam.quaternion.slerp(original, back);
        cam.fov = mix(cam.fov, g.opts.fov, back);
      }
      if (['night', 'storm', 'dawn'].includes(id)) {
        const rail = id === 'night',
          lookX = rail ? -18 : id === 'storm' ? 17 : -25;
        cam.position.set(p.x + (rail ? -18 : 15) * (1 - u), p.y + 2 + 13 * (1 - u), p.z - 24 * (1 - u));
        cam.lookAt(lookX, p.y + 1, p.z - 43);
        cam.fov = 64;
      }
      if (end && s.actors.some((a) => a.id === 'returningBaker') && s.filmTime > 11) {
        const move = clamp((s.filmTime - 11) / 5);
        cam.position.x -= move * 1.35;
        cam.position.y += move * 0.83;
        cam.position.z += move * 2.3;
        cam.lookAt(focus.x - mix(0.47, 1, move), focus.y + mix(focusHeight, 1.34, move), focus.z);
      }
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    sun.position.set(p.x + 17, p.y + 31, p.z + 9);
    sun.target.position.set(p.x, p.y, p.z);
  }
  // Adjacent columns stay beyond the playable boundary. They use the same articulated
  // rigs and slope as the active squad but cannot steal targets or alter kill counts.
  const neighbours = Array.from({ length: 16 }, (_, i) =>
    person('column' + i, 'us', 0, 0, 'Schütze', i % 3 ? 'garand' : 'bar')
  );
  function flanks(s) {
    if (s.activity || s.movie === 'outro' || s.ch >= 10) return;
    const beach = s.ch <= 2,
      river = s.ch === 8;
    const base = [12, 12, -36, -110, -202, -341, -474, -907, -1016, -1100][s.ch];
    const t = s.t - s.enter + (s.ch === 1 ? 26 : 0);
    const span = beach ? 106 : 146;
    for (const side of [-1, 1]) {
      const x = side * (beach ? 69 : 64);
      const start = base - ((t * 3.5 + (side > 0 ? 33 : 3)) % span);
      if (!river && Math.abs(start - s.p.z) < 138) {
        const tank = take('flank' + side, () => vehicleModel('sherman'));
        tank.position.set(x, ground(x, start), start);
        tank.rotation.set(0, 0, 0.026 * Math.sin(t * 3));
        tank.animate(t, 3.5);
      }
      const limit = g.opts.quality ? 8 : 4;
      for (let j = 0; j < limit; j++) {
        const i = j + (side > 0 ? 8 : 0);
        const a = neighbours[i];
        a.x = x + side * (3 + (j % 3) * 1.9 + Math.sin(t * 0.53 + j));
        a.z = base - ((t * 3.5 + span + (side > 0 ? 33 : 3) - j * 2.85) % span);
        if (river && a.z < -1058) continue;
        if (dist(a, s.p) > 145) continue;
        a.y = ground(a.x, a.z);
        a.speed = 3.5;
        a.phase = t * 10.5 + i;
        a.pose = 'move';
        // Flanking columns are outside the playable corridor. They share the
        // same instance batches as distant squads, with independent strides.
        lod.actor(a, dist(a, s.p), s.t);
        if (!s.quiet && s.t > (a.volley || 0)) {
          a.volley = s.t + 2.4 + (i % 5) * 0.61;
          const from = { ...a, y: a.y + 1.34 };
          const to = pt(x * 0.52, a.z - 37, 1.24);
          fx.line(from, to, 0xffd778);
          g.audio.shot(a.gun, from);
        }
      }
    }
  }
  function atmosphere(s, dt) {
    flanks(s);
    const p = s.p;
    fx.smoke([...w.fires, ...s.vehicles.filter((v) => v.destroyed && !v.air)], p, s.t, g.opts.quality);
    if (s.t > (s.nextSmoke || 0)) {
      s.nextSmoke = s.t + 0.28;
      for (const b of [...w.fires, ...s.vehicles.filter((v) => v.destroyed && !v.air)])
        if (dist(b, p) < 191) {
          fx.burst(b, 'plume');
          fx.burst(b, 'flame');
        }
      if (s.mount === 'rear') fx.burst(p, 'dust', 2);
      if (s.ch === 0) fx.burst({ x: p.x + 1.8, y: 0.06, z: p.z - 4 }, 'water', 2);
    }
    if (
      s.t > (s.nextGuns || 0) &&
      !s.finished &&
      !s.quiet &&
      !s.activity &&
      !s.movie?.includes('outro') &&
      (s.ch < 4 || (s.ch === 4 && !s.step) || ((s.ch === 8 || s.ch === 9) && s.step < 5))
    ) {
      s.nextGuns = s.t + 1.7 + Math.random() * 2.8;
      const x = p.x + Math.random() * 88 - 44,
        z = p.z - 22 - Math.random() * 55,
        b = pt(x, z);
      if (z > -4) b.y = 0;
      fx.burst(b, z > -4 ? 'water' : 'blast', 17);
      g.audio.boom(b);
      fx.line({ ...b, y: b.y + 22, x: b.x + 21 }, b, 0xffb861);
    }
    for (let i = 0; i < 3; i++) {
      const v = take('fly' + i, () => vehicleModel('fighter')),
        u = (s.t * 18 + i * 91) % 460;
      v.position.set(
        u - 230,
        35 + i * 12,
        (s.ch < 3 ? -40 : s.ch === 5 ? -490 : -1190) + i * 31 + Math.sin(u * 0.026) * 17
      );
      v.rotation.set(0.02, -1.57, 0.19);
      v.animate(s.t, 0);
      v.visible = !(s.ch === 5 && s.step === 5) && Math.abs(p.z - v.position.z) < 230;
    }
    const flareAge = s.t - (s.flareAt ?? -8);
    if (flareAge < 4) {
      const light = take('red-flare', () => {
        const mesh = new T.Mesh(
          new T.SphereGeometry(0.28, 8, 6),
          new T.MeshBasicMaterial({ color: 0xff4721 })
        );
        mesh.add(new T.PointLight(0xff4b24, 80, 13));
        mesh.dispose = () => {
          mesh.geometry.dispose();
          mesh.material.dispose();
        };
        return mesh;
      });
      if (s.ch === 9) {
        const target = s.vehicles.find(v=>v.id==='estatePanzer');
        const origin = s.flareOrigin || p;
        const t = clamp(flareAge / 2.8);
        light.position.set(mix(origin.x,target.x,t), 8.4 + 19*t*(1-t), mix(origin.z,target.z,t));
      } else {
        light.position.set(-3 + 3 * flareAge, 14.9 + 13 * flareAge - 2.8 * flareAge ** 2, -219 - 13 * flareAge);
      }
      fx.burst(light.position, 'smoke');
    }
    landing(s, fx, g);
    if (s.ch === 0 || s.ch === 1) {
      const t = s.ch === 0 ? (s.filmTime < 63 ? s.filmTime / 3 : s.filmTime - 42) : s.t - s.enter + 26;
      for (let i = 0; i < 5; i++) {
        const plane = take('raid' + i, () => vehicleModel('fighter'));
        plane.position.set(
          (i - 2) * 10 + Math.sin(t * 0.31) * 5,
          15 + Math.abs(i - 2) * 3,
          170 - t * 12 + Math.abs(i - 2) * 9
        );
        plane.rotation.set(-0.025, 0.1, 0.14 * Math.sin(t * 0.37 + i * 0.45), 'YXZ');
        plane.animate(t, 40);
        plane.visible = t < 34;
        // Stagger the drops so the planes, falling ordnance and impact plumes share one clock.
        const impact = 14 + i * 2,
          u = (t - (impact - 2.15)) / 2.15;
        if (u >= 0 && u < 1) {
          const bomb = take('bomb' + i, () => {
            const mesh = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), baseMat);
            mesh.scale.z = 3;
            mesh.dispose = () => mesh.geometry.dispose();
            return mesh;
          });
          const z = [-6, -12, -24, -38, -52][i];
          bomb.position.set(
            mix(plane.position.x, [16, -8, 9, -19, 15][i], u),
            mix(plane.position.y, ground(0, z), u * u),
            mix(plane.position.z, z, u)
          );
          bomb.rotation.x = -u * 1.27;
        }
      }
    }
    fx.tick(dt, g.opts.quality, w);
  }
  function draw(s, dt) {
    const p = s.p,
      q = g.opts.quality;
    barrier.visible = s.ch === 6;
    barrier.position.set(road(-681), 6, -681);
    barrier.rotation.x = s.flags.barrier ? -clamp((s.drive - 191) * 0.49) * 1.6 : 0;
    adapt(dt);
    camera(s);
    climate(s, cam, q);
    w.update(cam, s, q);
    used.clear();
    lod.begin();
    atmosphere(s, dt);
    const focus = cam.position;
    for (const v of s.vehicles) {
      if (dist(v, focus) > (v.kind === 'ship' ? 330 : 236) || (v.air && v.y < 0)) continue;
      const model = take('v' + v.id, () => vehicleModel(v.kind));
      model.identify?.(v);
      model.position.set(v.x, v.y, v.z);
      model.rotation.set(v.destroyed && !v.air ? -0.11 : v.pitch || 0, -v.yaw, v.roll || 0, 'YXZ');
      if (model.ramp) {
        model.ramp.rotation.x = (-pi / 2) * v.ramp;
        model.release?.(v.latch ?? clamp(v.ramp * 8));
      }
      model.damage?.(v.destroyed ? 2 : v.disabled || v.immobile || v.damaged || (v.hp && v.hp < (v.armour ? 300 : 145)) ? 1 : 0);
      if (model.bore) model.bore.rotation.x = v.disabled ? -0.21 : 0.24;
      if (model.turret)
        model.turret.rotation.y = v.destroyed
          ? 1.26
          : v.aim !== undefined
            ? -v.aim
            : 0.17 * Math.sin(s.t * 0.33);
      if (v.immobile) model.rotation.z += v.brokenSide * 0.084;
      if (v.disabled && model.turret) model.turret.rotation.z = -0.13;
      model.animate(s.t, v.speed);
      if (v.destroyed && v.air) fx.burst(v, 'smoke');
    }
    recoilLight.intensity = 0;
    for (const id of Object.keys(mounts)) {
      if (id !== 'rear' && dist(mounts[id], focus) > 188) continue;
      const f = mountFrame(s, id), v = f.vehicle, k = s.guns[id];
      if (id === 'rear' && (!v || dist(v, focus) > 188)) continue;
      const base = take('m' + id, () => mountShape(id));
      base.position.copy(f.base);
      if (v) base.rotation.set(v.pitch || 0, -v.yaw, v.roll || 0, 'YXZ');
      base.traverseRing.rotation.y = -f.yaw;
      base.elevation.rotation.x = f.pitch;
      base.operator.position.copy(f.camera);
      base.updateMatrixWorld(true);
      base.elevation.worldToLocal(base.operator.position);
      const age = s.t - (k.firedAt ?? -1);
      const fire = clamp(1 - age / .052), contact = clamp((grip(s, id) - .55) / .45);
      const kick = clamp(1 - age / (id === 'aa' ? .137 : .077));
      base.gun.pose({
        time: s.t, ammo: k.ammo, reserve: k.reserve, heat: k.heat, wear: k.wear, fire, kick, contact, shotAge: age,
        reload: k.reload ? 1 - k.reload / weapons[k.id].reload : 0,
      });
      if (fire) lod.flash(f.muzzle, cam, dist(focus, f.muzzle), 1.24 + .46 * fire);
      if (fire && dist(focus, f.muzzle) < 14) {
        recoilLight.intensity = (g.opts.calm ? 1.6 : 6.5) * fire;
        recoilLight.position.copy(f.muzzle);
      }
    }
    visible.length = flashes.length = 0;
    martin.dinner = s.filmTime;
    const actors = s.movie === 'outro' ? [...s.actors, martin] : s.actors;
    for (const a of actors) {
      if (a.carried) continue;
      const d = dist(a, focus);
      const active = a.hp > 0 && !a.disabled;
      const fired = active && s.t - (a.lastShot ?? -1) < .098;
      if (d > (s.ch <= 2 ? 286 : 185) || (!a.station && !a.hp && s.t - a.dead > 14)) continue;
      tmp.set(a.x, a.y + (a.pose === 'prone' ? .34 : 1.2), a.z).project(cam);
      if (d > 12 && (tmp.z > 1 || Math.abs(tmp.x) > 1.28 || Math.abs(tmp.y) > 1.35)) continue;
      const within = tmp.z >= -1 && tmp.z <= 1 && Math.abs(tmp.x) <= 1 && Math.abs(tmp.y) <= 1;
      if (within && active) visible.push(a.id);
      let frame;
      if (a.station) {
        frame = stationFrame(a);
        const emplacement = take('post-' + a.id, () => mountShape('nest', true));
        emplacement.position.set(frame.pivot.x, a.y, frame.pivot.z);
        emplacement.traverseRing.rotation.y = -a.yaw;
        emplacement.elevation.rotation.x = active ? a.pitch || 0 : -.21;
        emplacement.gun.pose({
          time: s.t, ammo: a.clip, fire: fired ? 1 : 0, kick: fired ? .6 : 0,
          reload: a.reload > s.t ? 1 - (a.reload - s.t) / weapons.mg42.reload : 0,
        });
        if (!active && s.t - a.dead > 14) continue;
      }
      if (fired) {
        const at = a.muzzle || frame?.muzzle || {
          x: a.x + Math.sin(a.yaw) * .88, y: eye(a).y - .15, z: a.z - Math.cos(a.yaw) * .88,
        };
        lod.flash(at, cam, d, a.station ? 1.22 : .85);
        if (within) flashes.push(a.id);
      }
      if (d > [31, 39, 48, 58][q] && a.id !== 'ted' && a.id !== 'martin' && a.side !== 'civil') {
        lod.actor(a, d, s.t);
        continue;
      }
      const b = take('a' + a.id, () => uniform(a));
      if (d < 23 || fired || s.t >= (b.userData.next || 0)) {
        const talking = a.id === 'ted' && s.dialog?.who === 'Ted' && s.dialog.until > s.t;
        const onWall = a.id === 'ted' && s.movie === 'outro';
        b.animate(
          onWall ? { ...a, dinner: s.filmTime } : a,
          s.t,
          talking,
          talking ? g.audio.articulation() : null,
          p
        );
        b.userData.next = s.t + (d > 68 ? 0.19 : 0.082);
      }
    }
    lod.finish();
    for (const b of s.activity?.targets || []) {
      const target = take('plate' + b.index, () => {
        const group = new T.Group();
        for (const [i, c] of [0x332a22, 0xfaf0d2, 0xb7402c, 0xffebcb, 0x302923].entries()) {
          const disk = new T.Mesh(
            new T.CircleGeometry(0.68 - i * 0.135, 28),
            new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })
          );
          disk.position.set(0, 1.44, i * 0.007);
          group.add(disk);
        }
        const stick = new T.Mesh(new T.BoxGeometry(0.078, 1.44, 0.09), baseMat);
        stick.position.set(0, 0.72, -0.08);
        group.add(stick);
        group.dispose = () =>
          group.children.forEach((o) => {
            o.geometry.dispose();
            if (o.material !== baseMat) o.material.dispose();
          });
        return group;
      });
      target.position.set(b.x, b.y - 1.44, b.z);
      target.rotation.x = b.until > s.t ? -1.49 * clamp(Math.min(b.until - s.t, 2.3 - b.until + s.t) * 8) : 0;
    }
    for (const b of s.loot)
      if (dist(b, p) < 29) {
        const m = take(b.key, () => weaponModel(b.id, false));
        m.position.set(b.x, b.y + 0.05 * Math.sin(s.t * 2), b.z);
        m.rotation.set(0.04, s.t * 0.46, -0.21);
      }
    for (const [i, b] of s.thrown.entries()) {
      if (b.held > 0) continue;
      const m = take('gren-' + b.id + i, () => weaponModel(b.id, false));
      m.pose({ toss: 1, released: true });
      m.position.set(b.x, b.y, b.z);
      // The physics origin is the eye. Start the rendered object at the
      // releasing fist and converge on the existing trajectory over 80 ms.
      if (b.held != null) {
        const age = Math.max(0, grenadeFuse - releaseTime - b.life);
        const offset = 1 - smooth(age / .08);
        m.position.addScaledVector(tmp.set(.063, -.076, -.591).applyQuaternion(cam.quaternion), offset);
        m.rotation.x = .45 + age * (b.id === 'stick' ? 5.7 : 8);
      } else m.rotation.x = s.t * 8;
    }
    for (const [key, m] of pool)
      if (!used.has(key)) {
        m.visible = false;
        if (pool.size > 92) {
          m.dispose?.();
          scene.remove(m);
          pool.delete(key);
        }
      }
    const mountWeight = s.transition || s.mount ? grip(s, s.transition?.id || s.mount) : 0;
    handLight.intensity = 0;
    fore.visible = mountWeight < .38 && (!s.movie || (s.movie === 'intro' && s.filmTime > 66.9));
    if (fore.visible) {
      const k = p.gear[p.slot], elapsed = throwDuration - (p.throwing || 0);
      const throwing = p.throwing > .14;
      const grenade = throwing && s.thrown.find(b => b.held != null && b.life > grenadeFuse - throwDuration);
      const held = grenade ? grenade.id : k.id;
      if (!hands.has(held)) {
        const model = weaponModel(held);
        view.add(model);
        hands.set(held, model);
      }
      const model = hands.get(held);
      const since = lastViewTime == null ? Infinity : Math.max(0, s.t - lastViewTime);
      const near = w.ray(eye(p), cam.getWorldDirection(tmp), 1.32).distance;
      const target = clamp((1.12 - near) / .69);
      wall = mix(wall, target, 1 - Math.exp(-since * (target > wall ? 28 : 16)));
      const lowerTime = throwing ? .075 : .14;
      const boarding = s.transition && !s.transition.exit;
      const switching = shown !== model && (throwing ? elapsed < lowerTime : p.swap > .28);
      if (shown && !lowering && (boarding || (!mountWeight && switching))) {
        lowering = { time: lastViewTime, y: shown.position.y, pitch: shown.rotation.x };
        shown.getObjectByName('muzzle-flash').visible = false;
      }
      lastViewTime = s.t;
      const down = boarding ? mountWeight / .38 : lowering ? smooth((s.t - lowering.time) / lowerTime) : 1;
      if (lowering && down < 1 && (boarding || (p.swap && !s.transition))) {
        shown.position.y = lowering.y - .64 * down;
        shown.rotation.x = lowering.pitch - .39 * down;
      } else {
        lowering = null;
        shown = model;
        const age = grenade ? Infinity : g.combat.shotAge(k);
        const height = clamp((1.61 - p.eye) / .55) + clamp((1.06 - p.eye) / .59);
        let drop = smooth(p.swap / .28);
        if (mountWeight) drop = clamp(mountWeight / .38);
        else if (s.movie === 'intro') drop = mix(1, .76, clamp((s.filmTime - 66.9) / 1.1));
        else if (grenade) drop = 1 - smooth((elapsed - .075) / .09) + smooth((elapsed - releaseTime) / .10);
        else if (p.throwing) drop = smooth(p.throwing / .14);
        else if (p.raiseAt != null) drop = Math.max(drop, clamp((.32 - (s.t - p.raiseAt)) / .42));
        model.pose({
          time: s.t, stanceLevel: height, calm: g.opts.calm, shotAge: age, aim: p.aim,
          sprint: g.opts.calm || grenade ? 0 : p.sprint, stride: p.stride,
          walk: g.opts.calm || grenade ? 0 : p.moving,
          reload: !grenade && k.reload ? 1 - k.reload / weapons[k.id].reload : 0,
          kick: clamp(1 - age * 7.5), swap: drop, wall: grenade ? 0 : wall,
          thrust: p.thrust ? Math.sin((Math.PI * p.thrust) / .44) : 0,
          toss: grenade ? clamp(elapsed / releaseTime) : 0,
          released: !!grenade && grenade.held <= 0,
          heat: k.heat, ammo: k.ammo, reserve: k.reserve, wear: k.wear,
          // Do not lose the peak to a slow first frame on a touch device.
          flashAge: age < .16 && fx.handShots.some(e => e.gun === k && e.hit) ? 0 : age,
        });
        if (model.port && (model.reflection || fx.handShots.length)) {
          worldContact(model.muzzle, bore);
          if (fx.handShots.length) {
            worldContact(model.port, port);
            const short = weapons[k.id].kind === 'pistol' || weapons[k.id].kind === 'smg';
            fx.release(k, bore, port, model.powder * (1 - .47 * p.aim), short ? .42 : .86);
          }
          handLight.position.setFromMatrixPosition(model.muzzle.matrixWorld);
          handLight.position.y += .09;
          handLight.position.z += .14;
          handLight.intensity = .57 * model.reflection;
          if (4.6 * model.reflection > recoilLight.intensity) {
            recoilLight.intensity = 4.6 * model.reflection;
            recoilLight.position.copy(bore);
          }
        }
      }
      for (const m of hands.values()) m.visible = m === shown;
    }
    r.clear();
    r.render(scene, cam);
    if (fore.visible) {
      r.clearDepth();
      r.render(fore, view);
    }
  }
  resize();
  return { draw, clear, resize, cam, r, scene, fore,
    visibleActors: () => visible.slice(), visibleFlashes: () => flashes.slice() };
}
export function inspectWeapon(canvas, id) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 2.6, 0.01, 40);
  lights(scene);
  const gun = weaponModel(id, false);
  scene.add(gun);
  const box = new T.Box3().setFromObject(gun),
    size = box.getSize(new T.Vector3()),
    center = box.getCenter(new T.Vector3());
  gun.position.sub(center);
  cam.position.set(Math.max(size.z * 0.89, size.y * 2.25, size.x * 1.46), size.y * 0.47, 0.12 * size.z);
  cam.lookAt(0, 0, 0);
  r.setSize(936, 360, false);
  r.render(scene, cam);
  return () => {
    gun.dispose();
    r.dispose();
    r.forceContextLoss();
  };
}
