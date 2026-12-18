import { clamp, dist, ground, seeded } from './campaign.js';
import { projector, beamX } from './night.js';
const T = window.THREE;
export function weather(scene, sun, front, g) {
  const sky = scene.children.find((m) => m.isHemisphereLight);
  const rand = seeded(9421),
    light = new T.Color(0xc7d2d0),
    night = new T.Color(0x182739),
    storm = new T.Color(0x526775),
    cordite = new T.Color(0xa59a84),
    coastHaze = new T.Color(0xbbc8c7),
    dawnSun = new T.Color(0xffddb0);
  const warm = new T.Color(0xffedc2),
    moon = new T.Color(0x91bbef);
  const points = new Float32Array(950 * 6),
    geometry = new T.BufferGeometry();
  const attr = new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', attr);
  const rain = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: 0xc6dbea, transparent: true, opacity: 0.36, depthWrite: false })
  );
  rain.frustumCulled = false;
  scene.add(rain);
  const drops = Array.from({ length: 950 }, () => [rand() * 36, rand() * 20, rand() * 36]);
  const glow = new T.PointLight(0xff8c36, 0, 26, 1.5);
  const lamp = new T.SpotLight(0xffefae, 0, 68, projector.angle, .11, 1.3);
  lamp.position.copy(projector);
  const beamDirection = new T.Vector3();
  scene.add(lamp, lamp.target, glow);
  const beam = new T.Mesh(
    new T.ConeGeometry(Math.tan(projector.angle), 1, 24, 1, true).translate(0, -0.5, 0),
    new T.MeshBasicMaterial({
      color: 0xf5e5ac,
      opacity: 0.105,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    })
  );
  beam.position.copy(lamp.position);
  scene.add(beam);
  const down = new T.Vector3(0, -1, 0);
  let lastThunder = -1;
  return (s, cam, q) => {
    const t = s.t,
      dark = s.ch === 10,
      wet = s.ch === 11,
      dawn = s.ch === 9 && s.flags.nightDone;
    const phase = (t - s.enter) % 17,
      flash =
        wet && !g.opts.calm ? Math.max(0, 1 - Math.abs(phase - 6) * 7, 0.63 - Math.abs(phase - 6.38) * 8) : 0;
    if (wet && phase >= 7.2 && phase < 8.5 && lastThunder !== Math.floor((t - s.enter) / 17)) {
      lastThunder = Math.floor((t - s.enter) / 17);
      g.audio.boom({ x: cam.position.x + 22, y: 22, z: cam.position.z - 23 });
    }
    const day = dark
      ? 0.09
      : wet
        ? 0.36
        : dawn
          ? 0.48 + 0.52 * clamp((t - s.enter) / 85)
          : s.ch < 3
            ? 0.82
            : 1;
    s.lightLevel = day + flash * 0.65;
    scene.fog.color.copy(dark ? night : wet ? storm : light);
    if (dawn) scene.fog.color.lerp(storm, 1 - day);
    scene.fog.color.lerp(light, flash * 0.72);
    // A live gun has the same contrast and identifying silhouette at every quality.
    if (s.ch < 4) scene.fog.color.copy(coastHaze);
    scene.fog.density = wet ? 0.0135 : dark ? 0.012 : s.ch === 0 ? 0.00395 : 0.0052;
    const dust = clamp(1 - (t - (s.dustAt ?? -10)) / 6);
    if (dust) {
      scene.fog.color.lerp(cordite, dust * 0.51);
      scene.fog.density += 0.008 * dust;
    }
    sun.intensity = 0.43 + day * 1.68 + flash * 3.1;
    sky.intensity = 0.49 + day * 1.23 + flash * 1.75;
    sun.color.copy(moon).lerp(s.ch < 4 ? dawnSun : warm, day);
    if (s.ch < 4) {
      // Low, raking light across the relief of the upper shore.
      sun.position.set(s.p.x + 24, s.p.y + 20, s.p.z + 14);
      sky.color.setHex(0xd3e0e7);
      sky.groundColor.setHex(0x927458);
    } else {
      sky.color.setHex(0xf8f5ed);
      sky.groundColor.setHex(0x98866c);
    }
    front.color.copy(sun.color);
    front.intensity = 1.1 + day;
    rain.visible = wet && !s.inside;
    if (rain.visible) {
      const n = [170, 340, 650, 950][q];
      geometry.setDrawRange(0, n * 2);
      for (let j = 0; j < n; j++) {
        const [x, y, z] = drops[j],
          i = j * 6;
        points[i] = cam.position.x + ((x + t * 3.7) % 36) - 18;
        points[i + 1] = cam.position.y + 16 - ((y + t * 19) % 20);
        points[i + 2] = cam.position.z + z - 18;
        points[i + 3] = points[i] + 0.12;
        points[i + 4] = points[i + 1] - 0.66;
        points[i + 5] = points[i + 2] + 0.05;
      }
      attr.needsUpdate = true;
    }
    lamp.intensity = dark && !s.flags.dark ? 1750 : 0;
    beam.visible = !!lamp.intensity;
    if (beam.visible) {
      lamp.target.position.set(beamX(t), 6, -1426);
      beamDirection.subVectors(lamp.target.position, lamp.position);
      beam.scale.setScalar(beamDirection.length());
      beam.quaternion.setFromUnitVectors(down, beamDirection.normalize());
      beam.material.opacity = s.flags.alarm ? .16 : .105;
    }
    let nearest = 26;
    glow.intensity = 0;
    glow.color.setHex(0xff8c36);
    if (dark && s.flags.alarm && !s.flags.locatorOff) {
      // Reuse the local fire light for the nearest alarm beacon.
      for (const [x,z] of [[-28,-1454], [24,-1602], [-26,-1752]]) {
        const d = Math.hypot(cam.position.x-x, cam.position.z-z);
        if (d >= nearest) continue;
        nearest = d;
        glow.color.setHex(0xff3517);
        glow.position.set(x,11,z);
        glow.intensity = g.opts.calm ? 92 : 96 + 84*Math.sin(4*t);
      }
    }
    for (const v of [...g.world.fires, ...s.vehicles.filter((v) => v.destroyed && !v.air)]) {
      const d = dist(cam.position, v);
      if (d < nearest) {
        nearest = d;
        glow.color.setHex(0xff8c36);
        glow.position.set(v.x, v.y + 1.9, v.z);
        glow.intensity = 62 + 11 * Math.sin(t * 17) + 8 * Math.sin(t * 27);
      }
    }
  };
}
export function landing(s, fx, g) {
  if (s.ch === 1 && !s.movie && s.p.z > -20 && s.t >= (s.wadeAt || 0)) {
    s.wadeAt = s.t + 0.14;
    let budget = g.opts.quality ? 6 : 4;
    for (const a of s.actors) {
      if (a.speed < 0.7 || a.hp <= 0 || a.z < -4 || a.z > 10.5 || dist(a, s.p) > 28) continue;
      const side = Math.sin(a.phase) > 0 ? 1 : -1;
      fx.burst({ x: a.x + side * 0.145, y: 0.072, z: a.z }, 'foam', 3);
      if (--budget === 0) break;
    }
  }
  if (s.movie !== 'intro') return;
  // The flight path and its impact use the same story clock as the boat. Spray and
  // propeller wash are real-time so they never slow down when speech is playing.
  const elapsed = s.filmTime, t = elapsed < 63 ? elapsed / 3 : elapsed - 42;
  const at = s.nextSurf || 0;
  if (elapsed >= at) {
    s.nextSurf = elapsed + (g.opts.quality ? 0.126 : 0.19);
    for (const v of s.vehicles)
      if (v.kind === 'boat' && Math.abs(v.x) < 55 && t < 24) {
        for (const side of [-1, 1]) {
          fx.burst({ x: v.x + side * 1.72, y: 0.15, z: v.z - 4.7 }, 'foam', 2);
          if (v.id === 'boat0') {
            fx.burst({ x: v.x + side * 1.82, y: 0.18, z: v.z - 2.1 }, 'foam', 2);
            if (Math.sin(elapsed * 2.3 + side) > 0.6)
              fx.burst({ x: v.x + side * 1.84, y: 0.21, z: v.z - 4.1 }, 'water', 2);
          }
        }
      }
  }
  if (elapsed >= (s.nextSplash ?? 6) && elapsed < 66) {
    const sequence = s.surfIndex = (s.surfIndex || 0) + 1;
    const pressure = clamp(elapsed / 64);
    s.nextSplash = elapsed + 6.5 - 5.28 * pressure + Math.sin(sequence * 4.1) * 0.38;
    const side = sequence % 2 ? -1 : 1;
    const impact = {
      x: side * (7.9 + 18 * (1 - pressure) + 4 * Math.cos(sequence * 2.8)),
      y: 0.1, z: Math.max(0.3, s.p.z - 11 - 6 * Math.sin(sequence * 2.3)),
    };
    fx.burst(impact, 'water', 9 + Math.round(pressure * 12));
    g.audio.sample('water', 0.22 + pressure * 0.45, 0.68 + 0.18 * pressure, impact);
  }
  for (const [i, [time, x, z]] of [
    [3, -21, 55],
    [6, 14, 43],
    [8, 28, 20],
    [11, -10, 14],
    [14, 16, -6],
    [16, -8, -12],
    [18, 9, -24],
    [20, -19, -38],
    [22, 15, -52],
  ].entries()) {
    if (t < time || s.flags['raid' + i]) continue;
    s.flags['raid' + i] = true;
    const b = { x, y: Math.max(0, ground(x, z)), z };
    if (t - time < 0.7) {
      fx.burst(b, z > 0 ? 'water' : 'blast', 32);
      g.audio.boom(b);
      fx.line({ x: x - 29, y: 27, z: z + 43 }, b, 0xffae4e);
      if (z < 0) {
        fx.burst(b, 'dust', 9);
        fx.crater(b);
      }
      s.shake = Math.max(s.shake, 0.28);
    }
  }
}
