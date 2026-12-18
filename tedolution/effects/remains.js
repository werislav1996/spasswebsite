import { advance, fromBounds, ragdoll, worldMatrix } from './physics.js';

const T = THREE,
  V = (...a) => new T.Vector3(...a);
const cache = new WeakMap();
function coverMesh(mesh, bone, plate) {
  const src = mesh.geometry;
  if (!cache.has(src)) cache.set(src, new Map());
  const parts = cache.get(src);
  if (parts.has(bone.name)) return parts.get(bone.name);
  const g = new T.BufferGeometry();
  const indices = src.index.array,
    skin = src.attributes.skinIndex;
  const index = mesh.skeleton.bones.indexOf(bone);
  const vertices = [],
    selected = [],
    lookup = new Map();
  const first = plate?.indexStart ?? 0,
    stop = first + (plate?.indexCount ?? indices.length);
  for (let k = first; k < stop; k += 3) {
    if (skin.getX(indices[k]) !== index) continue;
    for (let j = 0; j < 3; j++) {
      const id = indices[k + j];
      if (!lookup.has(id)) {
        lookup.set(id, vertices.length);
        vertices.push(id);
      }
      selected.push(lookup.get(id));
    }
  }
  if (!selected.length) return null;
  for (const key of ['position', 'normal', 'uv', 'color']) {
    const a = src.attributes[key],
      arr = new Float32Array(vertices.length * a.itemSize);
    for (let i = 0; i < vertices.length; i++) {
      const start = vertices[i] * a.itemSize;
      for (let j = 0; j < a.itemSize; j++) arr[i * a.itemSize + j] = a.array[start + j];
    }
    g.setAttribute(key, new T.BufferAttribute(arr, a.itemSize));
  }
  g.setIndex(selected);
  // Match the original skinned surface at the break frame, including its atlas.
  g.applyMatrix4(mesh.skeleton.boneInverses[index].clone().multiply(mesh.bindMatrix));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  parts.set(bone.name, g);
  return g;
}

export function remains(root, rng = Math.random) {
  const dolls = new Map(),
    missing = new Map(),
    cracks = new Map(),
    loose = [];
  function release(unit) {
    const d = dolls.get(unit);
    if (d) {
      d.rig.release();
      dolls.delete(unit);
    }
    delete unit.ragdollPosition;
  }
  function restore(unit) {
    const record = missing.get(unit);
    if (record) for (const [bone, scale] of record.parts) bone.scale.copy(scale);
    missing.delete(unit);
  }
  function reset() {
    cracks.clear();
    for (const u of dolls.keys()) release(u);
    for (const u of missing.keys()) restore(u);
    for (const item of loose) item.mesh.removeFromParent();
    loose.length = 0;
  }
  function prepare(cast) {
    for (const [u, record] of cracks)
      if (cast.get(u) !== record.model || u.armor > record.armor + 0.01) cracks.delete(u);
    for (const [u, d] of dolls) if (!u.dead || cast.get(u) !== d.model) release(u);
    for (const [u, record] of missing)
      if (cast.get(u) !== record.model || (!u.dead && (record.wasDead || u.armor > record.armor + 0.01)))
        restore(u);
  }
  function impulse(e, scale = 1) {
    const u = e.unit,
      a = e.target;
    const f = e.origin
      ? V(u.x - e.origin.x, 0, u.z - e.origin.z)
      : Number.isFinite(e.dx)
        ? V(e.dx, 0, e.dz)
        : V(u.x - (a?.x ?? u.x), 0, u.z - (a?.z ?? u.z));
    if (f.lengthSq() < 0.01) f.set(Math.sin(u.yaw || 0), 0, Math.cos(u.yaw || 0));
    const heavy = [3, 4, 7, 8, 13, 14, 18, 19].includes(e.weapon),
      blade = e.weapon >= 12 && e.weapon < 18;
    const power = ((heavy ? 5.4 : blade ? 3.9 : 2.1) * scale) / Math.max(0.78, Math.sqrt(u.radius || 0.5));
    f.normalize().multiplyScalar(power);
    f.y = power * (heavy ? 0.91 : 0.56) + (e.dy || 0) * scale;
    return f;
  }
  function detach(u, model, e, both, quality) {
    const { body: skin, j, plates } = model.userData;
    if (!skin?.skeleton || !j) return;
    let record = missing.get(u);
    if (!record) {
      record = { model, parts: new Map(), armor: u.armor };
      missing.set(u, record);
    }
    record.wasDead = u.dead;
    record.armor = u.armor;
    model.updateWorldMatrix(true, true);
    const choices = plates?.length ? plates : [{ boneName: 'padL' }, { boneName: 'padR' }];
    const struck = Math.abs(e.side || 0) > 0.03 ? Number(e.side > 0) : u.id % 2;
    for (let i = 0; i < choices.length; i++) {
      const desc = choices[i],
        bone = j[desc.boneName];
      if (!bone || record.parts.has(bone) || (!both && i !== struck)) continue;
      const geo = coverMesh(skin, bone, desc);
      if (!geo) continue;
      const velocity = impulse(e, e.blast ? 0.94 : 0.55);
      velocity.add(
        V(i ? 1 : -1, 0.7, 0)
          .transformDirection(model.matrixWorld)
          .multiplyScalar(e.blast ? 0.55 + rng() * 0.91 : 2.6 + rng() * 2)
      );
      velocity.y += 0.74 + rng() * 1.35;
      const o = fromBounds(
        geo.boundingBox,
        bone.matrixWorld,
        velocity,
        V((rng() - 0.5) * 24, (rng() - 0.5) * 22, (i ? -1 : 1) * (5 + rng() * 9)),
        0.65,
        true
      );
      record.parts.set(bone, bone.scale.clone());
      bone.scale.setScalar(0.0001);
      const part = new T.Mesh(geo, skin.material);
      part.matrixAutoUpdate = false;
      part.matrix.copy(bone.matrixWorld);
      part.matrixWorldNeedsUpdate = true;
      root.add(part);
      if (loose.length >= [6, 10, 16, 24][quality]) loose.shift().mesh.removeFromParent();
      loose.push({ mesh: part, body: o, bodies: [o], life: 2.2 + rng() * 1.45 });
    }
  }
  function event(e, cast, quality) {
    const u = e.unit,
      model = cast.get(u);
    if (!model || !model.userData.body?.skeleton) return;
    // A live plate flashes and cracks before its fastener gives way.
    // A lethal impact instead carries the same vector straight into the fall.
    if (e.type === 'break' && e.material && !u.dead) {
      cracks.set(u, { model, e, armor: u.armor, delay: 0.052 });
      return;
    }
    cracks.delete(u);
    if (e.type === 'break' || e.type === 'phase' || (e.type === 'death' && u.spec)) {
      detach(u, model, e, !!u.spec && (e.type !== 'death' || u.spec.boss || u.spec.armor > 0), quality);
    }
    if (e.type !== 'death' || !u.dead || dolls.has(u)) return;
    const velocity = impulse(e);
    const torque = 0.86 + (e.height ?? 0.56);
    const roll = V(velocity.z, (rng() - 0.5) * 2 + (e.side || 0) * 3.2, -velocity.x).multiplyScalar(torque);
    const rig = ragdoll(model, velocity, roll, rng);
    if (!rig.bodies.length) {
      rig.release();
      return;
    }
    const hip = rig.bodies.find((b) => b.bone.name === 'hips') || rig.bodies[0];
    u.ragdollPosition = hip.p;
    dolls.set(u, { model, rig, time: 0, quiet: 0, sleep: false });
  }
  function shock(p, radius, space) {
    // Existing debris and fallen bodies receive secondary blasts. Actors
    // killed by this explosion inherit its origin from the later death event.
    function kick(o) {
      const n = o.p.distanceTo(p);
      if (n >= radius || n < 0.01 || (space && !space.clear(p, o.p))) return false;
      const k = (1 - n / radius) * 5.1;
      o.v.addScaledVector(V().subVectors(o.p, p), k / n);
      o.v.y += k * 0.65;
      return true;
    }
    for (const part of loose) kick(part.body);
    for (const d of dolls.values()) {
      let touched = false;
      for (const o of d.rig.bodies) if (kick(o)) touched = true;
      if (touched) {
        d.sleep = false;
        d.quiet = d.time = 0;
      }
    }
  }
  function update(dt, world, quality) {
    for (const [unit, record] of cracks) {
      record.delay -= dt;
      if (record.delay > 0) continue;
      detach(unit, record.model, record.e, false, quality);
      cracks.delete(unit);
    }
    let active = 0;
    for (const d of dolls.values()) if (!d.sleep) active++;
    const cap = [3, 5, 8, 12][quality];
    for (const [u, d] of dolls) {
      const { rig } = d;
      if (d.sleep) continue;
      if (d.time >= 2.36 && rig.bodies.some((o) => o.supported)) {
        d.sleep = true;
        continue;
      }
      const reduced = active > cap && !u.spec?.boss && u.team !== 'ted';
      active--;
      d.time += dt;
      advance(rig.bodies, rig.links, dt, world, reduced ? 2 : quality < 2 ? 4 : 6);
      rig.pose();
      if (d.time > 0.57 && rig.bodies.every((o) => o.v.lengthSq() < 0.065 && o.w.lengthSq() < 0.25))
        d.quiet += dt;
      else d.quiet = 0;
      if (d.quiet > 0.24) d.sleep = true;
    }
    for (const [u, record] of missing) {
      record.wasDead ||= u.dead;
      record.armor = Math.min(record.armor, u.armor);
      for (const bone of record.parts.keys()) bone.scale.setScalar(0.0001);
    }
    for (let i = loose.length - 1; i >= 0; i--) {
      const item = loose[i];
      item.life -= dt;
      if (item.life <= 0) {
        item.mesh.removeFromParent();
        loose.splice(i, 1);
        continue;
      }
      advance(item.bodies, [], dt, world, 2);
      worldMatrix(item.body, item.mesh.matrix);
      if (item.life < 0.32) item.mesh.matrix.scale(V(1, 1, 1).multiplyScalar(item.life / 0.32));
      item.mesh.matrixWorldNeedsUpdate = true;
    }
  }
  return { prepare, event, shock, update, reset, dolls, missing, loose, cracks };
}
