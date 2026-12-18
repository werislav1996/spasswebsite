// Structural pieces retain their instance index through fracture. Destroyed
// modules immediately stop blocking shots and movement. Fragments are cosmetic.
const T = THREE;
const powers = [31, 23, 30, 72, 162, 12, 16, 166, 154, 50, 46, 24, 64, 124, 105, 61, 94, 53];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export function demolition(root, obstacle, ground, rand, level, material) {
  const members = [],
    pieces = [],
    awake = new Set(),
    obj = new T.Object3D(),
    color = new T.Color();
  const cap = 64 + level * 48;
  let mesh;
  function module(x, z, w, d, h, base, style = 0, overhead = 0) {
    // Embed the foot of each wall into the slope, including the visible
    // foundation in the hitbox. Roof and lintel heights stay absolute.
    if (!overhead) {
      const foot = Math.min(
        base,
        ...[-1, 1].flatMap((s) => [-1, 1].map((k) => ground(x + s * w * 0.5, z + k * d * 0.5)))
      );
      h += base - foot;
      base = foot;
    }
    const box = obstacle(x, z, w, d, h, base, overhead);
    const index = members.length;
    Object.assign(box, { breakable: 1, destroyed: 0, metal: style === 1 ? 0 : 1 });
    const strength = style === 1 ? 169 : style === 2 ? 124 : 101;
    const m = { box, index, strength, hp: strength, h, parts: [], supported: [] };
    members.push(m);
    const cross = w < d,
      length = cross ? d : w,
      thickness = cross ? w : d;
    const columns = Math.max(2, Math.ceil(length / 1.55)),
      rows = Math.max(1, Math.ceil(h / 1.13));
    function part(dx, dy, dz, sx, sy, sz, tint) {
      const id = pieces.length;
      const p = {
        id,
        tint,
        rest: new T.Vector3(x + (cross ? dz : dx), base + dy, z + (cross ? dx : dz)),
        pos: new T.Vector3(),
        vel: new T.Vector3(),
        spin: new T.Vector3(),
        attitude: new T.Quaternion(),
        scale: new T.Vector3(cross ? sz : sx, sy, cross ? sx : sz),
      };
      p.pos.copy(p.rest);
      pieces.push(p);
      m.parts.push(p);
    }
    for (let a = 0; a < rows; a++) {
      const step = length / columns;
      for (let b = 0; b < columns; b++) {
        const x = (b + 0.5) * step - length * 0.5,
          y = ((a + 0.5) * h) / rows;
        const tints = style === 1 ? [0x998579, 0x867a6f, 0xa79984] : [0x49505b, 0x666771, 0x495867];
        part(x, y, 0, step - 0.019, h / rows - 0.014, thickness, tints[(b + a) % 3]);
      }
    }
    for (const sign of [-1, 1]) {
      part(sign * length * 0.38, h * 0.5, 0, 0.18, h + 0.05, thickness + 0.04, 0x363541);
      part(sign * length * 0.38, h * 0.69, 0, 0.187, 0.27, thickness + 0.07, 0xf9b555);
    }
    part(0, h - 0.088, 0, length + 0.027, 0.2, thickness + 0.063, style === 1 ? 0xa08257 : 0x252932);
    return m;
  }
  function transform(p, scale = 1) {
    obj.position.copy(p.pos);
    obj.quaternion.copy(p.attitude);
    obj.scale.copy(p.scale).multiplyScalar(scale);
    obj.updateMatrix();
    mesh.setMatrixAt(p.id, obj.matrix);
  }
  function finish() {
    if (!pieces.length) return;
    mesh = new T.InstancedMesh(new T.BoxGeometry(), material, pieces.length);
    mesh.name = 'Mauerwerk und Bruchstücke';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    for (const p of pieces) {
      mesh.setColorAt(p.id, color.set(p.tint));
      transform(p);
    }
  }
  function detach(m, source, energy, silent = false) {
    if (m.box.destroyed) return;
    m.box.h = 0;
    m.box.destroyed = 1;
    for (const p of m.parts) {
      if (silent || awake.size >= cap) {
        transform(p, 0.00001);
        continue;
      }
      const dir = p.vel.copy(p.pos).sub(source);
      dir.y += 0.41;
      const mass = p.scale.x * p.scale.y * p.scale.z * 1.6 + 0.45;
      const impulse = clamp((energy * 0.024) / Math.sqrt(mass), 1.35, 9);
      dir.normalize().multiplyScalar(impulse);
      dir.x += (rand() - 0.5) * 2.7;
      dir.z += (rand() - 0.5) * 2.7;
      dir.y += 2.5 + rand() * 1.2;
      p.spin.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(5.6 / Math.sqrt(mass));
      p.age = 0;
      p.sleep = false;
      awake.add(p);
    }
    mesh.instanceMatrix.needsUpdate = true;
    for (const other of m.supported) detach(other, source, energy * 0.76, silent);
  }
  function impact(e) {
    if (!mesh || (e.type === 'shot' && e.projectile)) return 0;
    const shot = e.type === 'shot' || e.type === 'trail',
      blast = e.type === 'explode' || e.type === 'special';
    if (!shot && !blast && e.type !== 'strike') return 0;
    const pos = shot ? { x: e.tx, y: e.ty, z: e.tz } : e;
    if (!Number.isFinite(pos.x + pos.y + pos.z)) return 0;
    const range = blast ? e.radius || 5.3 : shot ? (e.type === 'trail' ? 0.12 : 0.075) : 2.41;
    const power = e.power || e.damage || (blast ? 220 : powers[e.weapon] || 36);
    let destroyed = 0;
    for (const m of members) {
      const b = m.box;
      if (b.destroyed) continue;
      const x = Math.max(0, Math.abs(pos.x - b.x) - b.w * 0.5);
      const z = Math.max(0, Math.abs(pos.z - b.z) - b.d * 0.5);
      const y = Math.max(0, b.base - pos.y, pos.y - b.base - b.h);
      if (x > range || z > range || y > range) continue;
      const dist = Math.hypot(x, y, z);
      if (dist > range) continue;
      if (
        !shot &&
        !blast &&
        e.unit &&
        -(b.x - pos.x) * Math.sin(e.unit.yaw) - (b.z - pos.z) * Math.cos(e.unit.yaw) < 0
      )
        continue;
      const damage = power * (blast ? 1 - (0.76 * dist) / range : 1);
      m.hp -= damage;
      if (m.hp <= 0) {
        detach(m, pos, Math.max(power, m.strength));
        destroyed++;
      } else {
        for (const p of m.parts)
          mesh.setColorAt(p.id, color.set(p.tint).multiplyScalar(0.5 + (0.5 * m.hp) / m.strength));
        mesh.instanceColor.needsUpdate = true;
      }
    }
    return destroyed;
  }
  const deltaQ = new T.Quaternion(),
    rotation = new T.Matrix4(),
    lever = new T.Vector3();
  function integrate(p, h) {
    const v = p.vel,
      w = p.spin,
      s = p.scale;
    v.y -= 9.81 * h;
    p.pos.addScaledVector(v, h);
    deltaQ.set(w.x * h * 0.5, w.y * h * 0.5, w.z * h * 0.5, 1).normalize();
    p.attitude.premultiply(deltaQ).normalize();
    // Project the oriented cuboid on the ground normal. The lowest corner
    // gives the lever arm of the contact impulse, even for a long beam.
    const r = rotation.makeRotationFromQuaternion(p.attitude).elements;
    lever
      .set(-Math.sign(r[1]) * s.x * 0.5, -Math.sign(r[5]) * s.y * 0.5, -Math.sign(r[9]) * s.z * 0.5)
      .applyQuaternion(p.attitude);
    const floor = ground(p.pos.x + lever.x, p.pos.z + lever.z);
    if (p.pos.y + lever.y >= floor) return;
    p.pos.y = floor - lever.y;
    // Use the mean moment of inertia of a box, divided by its mass.
    const inverseInertia = 18 / (s.lengthSq() + 0.06);
    const approach = v.y + w.z * lever.x - w.x * lever.z;
    const impulse = Math.max(
      0,
      (-1.24 * approach) / (1 + (lever.x * lever.x + lever.z * lever.z) * inverseInertia)
    );
    v.y += impulse;
    w.z += lever.x * impulse * inverseInertia;
    w.x -= lever.z * impulse * inverseInertia;
    v.x *= 0.84;
    v.z *= 0.84;
    w.multiplyScalar(0.85);
    if (v.lengthSq() + w.lengthSq() < 0.06) p.sleep = true;
  }
  function update(dt) {
    if (!awake.size || dt <= 0) return;
    const steps = Math.ceil(Math.min(0.15, dt) * 60),
      h = Math.min(0.15, dt) / steps;
    for (const p of awake) {
      p.age += dt;
      for (let i = 0; i < steps && !p.sleep; i++) integrate(p, h);
      transform(p, Math.max(0.00001, Math.min(1, 8 - p.age)));
      if (p.age >= 8) awake.delete(p);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  function destroyed() {
    return members.filter((m) => m.box.destroyed).map((m) => m.index);
  }
  function resetDamage() {
    if (!mesh) return;
    awake.clear();
    for (const m of members) {
      m.hp = m.strength;
      m.box.h = m.h;
      m.box.destroyed = 0;
      for (const p of m.parts) {
        p.pos.copy(p.rest);
        p.attitude.identity();
        transform(p);
        mesh.setColorAt(p.id, color.set(p.tint));
      }
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  }
  function restoreDamage(indices = []) {
    resetDamage();
    for (const i of indices) if (Number.isInteger(i) && members[i]) detach(members[i], null, 0, true);
  }
  return { module, finish, impact, update, destroyed, resetDamage, restoreDamage };
}
