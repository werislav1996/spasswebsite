// Reusable scenery for the three boss films. No combat, particles or input state outlives the cut.
export function staging(T, scene) {
  const root = new T.Group(),
    scrap = new T.Group(),
    shape = new T.BoxGeometry();
  const beam = new T.InstancedMesh(
    shape,
    new T.MeshBasicMaterial({
      color: 0xffffff,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
    142
  );
  beam.frustumCulled = false;
  const bit = new T.Object3D(),
    color = new T.Color();
  root.add(scrap, beam);
  scene.add(root);
  const steel = new T.MeshStandardMaterial({ color: 0x514236, roughness: 0.61, metalness: 0.66 }),
    enamel = new T.MeshStandardMaterial({ color: 0x99401f, roughness: 0.55, metalness: 0.42 }),
    rubber = new T.MeshStandardMaterial({ color: 0x191617, roughness: 0.85 });
  function wreck(x, y, z, w, h, d, angle, mat) {
    const m = new T.Mesh(shape, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.rotation.z = angle;
    m.castShadow = true;
    m.receiveShadow = true;
    scrap.add(m);
  }
  wreck(0, 0.165, 0, 2.54, 0.26, 1.38, -0.015, steel);
  wreck(-0.28, 0.51, 0.06, 1.57, 0.18, 1.41, 0.13, enamel);
  wreck(-0.56, 0.53, -0.35, 0.16, 0.8, 0.18, 0.46, steel);
  wreck(-0.17, 0.85, -0.33, 1.16, 0.095, 0.82, -0.26, enamel);
  for (const i of [-1, 1]) {
    wreck(i * 0.96, 0.235, 0.18, 0.46, 0.43, 1.27, -i * 0.12, rubber);
    wreck(i * 0.96, 0.245, 0.84, 0.29, 0.29, 0.09, -i * 0.12, steel);
    wreck(i * 1.17, 0.44, -0.06, 0.81, 0.14, 1.26, -i * 0.26, enamel);
  }
  scrap.position.set(-1.87, 0.018, 0.42);
  scrap.rotation.y = -0.31;
  const accents = [0xff6015, 0xffbd40, 0xffe39b, 0xe2f5ff, 0x9361ff];
  const rand = (i) => 0.5 + 0.5 * Math.sin(i * 912.43 + Math.cos(i * 9.5) * 16);
  return function update(b, f, density) {
    root.visible = !!b;
    if (!b) return;
    root.position.set(b.x, b.y, b.z);
    const crush = Math.min(1, Math.max(0, (f - 0.156) / 0.047));
    scrap.visible = b.kind === 24;
    scrap.scale.y = 1 - crush * 0.87;
    scrap.scale.x = 1 + crush * 0.21;
    let count = 0;
    function streak(x, y, z, dx, dy, dz, w, length, c, gain) {
      bit.position.set(x, y, z);
      bit.scale.set(w, w, length);
      bit.lookAt(x + dx, y + dy, z + dz);
      bit.updateMatrix();
      beam.setMatrixAt(count, bit.matrix);
      beam.setColorAt(count++, color.setHex(c).multiplyScalar(gain));
    }
    const n = Math.min(142, Math.round(118 * density));
    for (let i = 0; i < n; i++) {
      const u = rand(i + 10),
        v = rand(i + 174),
        a = 6.283 * rand(i + 49);
      if (b.kind === 24) {
        const mill = i % 5 !== 0;
        const t = 4.45 * (f - (mill ? 0.294 + 0.33 * u : 0.181 + 0.025 * u));
        if (t < 0 || t > 0.44) continue;
        const dx = (mill ? 5.8 : 0) + Math.sin(a) * (4 + 7 * v),
          dy = 1.3 + 5.6 * rand(i + 88),
          dz = 3.1 + Math.cos(a) * 5;
        const y = 0.08 + t * (dy - 12 * t);
        if (y > 0)
          streak(
            (mill ? 2.45 : -1.87) + dx * t,
            y,
            (mill ? 1.82 : 0.42) + dz * t,
            dx,
            dy - 24 * t,
            dz,
            0.017 + 0.023 * v,
            0.15 + 0.37 * v,
            accents[i % 3],
            4 - 8 * t
          );
      } else if (b.kind === 25) {
        const landing = i % 3 !== 0,
          t = 4.45 * (f - (landing ? 0.805 : 0.09 + 0.36 * u));
        const y = t * (v * 5.2 - 9 * t);
        if (t <= 0 || y < 0) continue;
        const r = (landing ? 2.55 : 1.6) + t * (2 + 5 * v);
        streak(
          (landing ? 0 : 16) + Math.sin(a) * r,
          y + 0.13,
          r * Math.cos(a),
          v,
          u,
          1,
          0.043,
          0.098,
          accents[i % 4 ? 3 : 4],
          0.68
        );
      } else {
        const t = (f * 1.92 + u) % 1,
          r = (1 - t) * (5.6 - v * 2) + 0.28,
          angle = a + 3 * t;
        const k = Math.min(1, f * 6, (1 - f) * 6);
        streak(
          r * Math.sin(angle),
          3.46 + r * Math.cos(angle),
          -0.68 - 1.1 * v,
          Math.cos(angle),
          -Math.sin(angle),
          0,
          0.008 + 0.018 * v,
          0.09 + 0.22 * t,
          accents[i % 3 ? 1 : 4],
          4 * k * Math.sin(t * Math.PI)
        );
      }
    }
    beam.count = count;
    beam.instanceMatrix.needsUpdate = true;
    if (beam.instanceColor) beam.instanceColor.needsUpdate = true;
  };
}
