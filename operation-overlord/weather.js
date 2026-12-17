import { clamp, dist, ground, seeded } from './campaign.js';
const T = window.THREE;
export function weather(scene, sun, front, g) {
  const sky = scene.children.find((m) => m.isHemisphereLight);
  const rand = seeded(9421),
    light = new T.Color(0xc7d2d0),
    night = new T.Color(0x182739),
    storm = new T.Color(0x526775);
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
  const lamp = new T.SpotLight(0xffefae, 0, 68, 0.19, 0.5, 1.3);
  lamp.position.set(-28, 15, -1454);
  scene.add(lamp, lamp.target, glow);
  const beam = new T.Mesh(
    new T.ConeGeometry(5, 1, 24, 1, true).translate(0, -0.5, 0),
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
    scene.fog.density = [0.012, 0.009, 0.0078, 0.0069][q] * (wet ? 1.72 : dark ? 1.5 : s.ch === 0 ? 0.81 : 1);
    const dust = clamp(1 - (t - (s.dustAt ?? -10)) / 6);
    if (dust) {
      scene.fog.color.lerp(new T.Color(0xa59a84), dust * 0.51);
      scene.fog.density += 0.023 * dust;
    }
    sun.intensity = 0.43 + day * 1.68 + flash * 3.1;
    sky.intensity = 0.49 + day * 1.23 + flash * 1.75;
    sun.color.copy(moon).lerp(warm, day);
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
      lamp.target.position.set(-28 + Math.sin(t * 0.55) * 19, 6, -1426);
      const delta = lamp.target.position.clone().sub(lamp.position);
      beam.scale.y = delta.length();
      beam.quaternion.setFromUnitVectors(down, delta.normalize());
    }
    let nearest = 26;
    glow.intensity = 0;
    for (const v of [...g.world.fires, ...s.vehicles.filter((v) => v.destroyed && !v.air)]) {
      const d = dist(cam.position, v);
      if (d < nearest) {
        nearest = d;
        glow.position.set(v.x, v.y + 1.9, v.z);
        glow.intensity = 62 + 11 * Math.sin(t * 17) + 8 * Math.sin(t * 27);
      }
    }
  };
}
export function landing(s, fx, g) {
  const t = s.filmTime;
  if (s.movie !== 'intro') return;
  const at = s.nextSurf || 0;
  if (t >= at) {
    s.nextSurf = t + 0.14;
    for (const v of s.vehicles)
      if (v.kind === 'boat' && Math.abs(v.x) < 55 && t < 24) {
        for (const side of [-1, 1]) fx.burst({ x: v.x + side * 1.72, y: 0.15, z: v.z - 4.7 }, 'foam', 2);
      }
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
