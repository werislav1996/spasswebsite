// Position-based rigid bodies. Each orientation is the world-space change from
// the captured pose. This also preserves scales and shear in a skinned hierarchy.
const T = THREE,
  V = (...v) => new T.Vector3(...v),
  Q = () => new T.Quaternion();
const v = V(),
  d = V(),
  a = V(),
  b = V(),
  n = V(),
  grad = V(),
  axis = V(),
  delta = Q(),
  tmp = Q(),
  m = new T.Matrix4();
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const upright = V(0, 1, 0);
export function body(center, radius, half, mass, velocity, angular, bounce = 0.12) {
  const inv = 1 / mass;
  return {
    p: center.clone(),
    old: center.clone(),
    q: Q(),
    prior: Q(),
    v: velocity.clone(),
    w: angular.clone(),
    half: half.clone(),
    radius,
    inv,
    inertia: inv / (radius * radius * 0.68 + half.lengthSq() * 0.55),
    bounce,
    supported: false,
    normal: V(),
    touch: 0,
  };
}
export function link(x, y, pivot, limit) {
  const joint = { x, y, a: pivot.clone().sub(x.p), b: pivot.clone().sub(y.p), limit };
  y.parent = x;
  return joint;
}
function rotate(obj, vec, factor) {
  const l = vec.length();
  if (l < 1e-8) return;
  obj.q
    .premultiply(tmp.setFromAxisAngle(axis.copy(vec).multiplyScalar(1 / l), clamp(l * factor, -0.35, 0.35)))
    .normalize();
}
function constrain(j) {
  const x = j.x,
    y = j.y;
  a.copy(j.a).applyQuaternion(x.q);
  b.copy(j.b).applyQuaternion(y.q);
  d.copy(y.p).add(b).sub(x.p).sub(a);
  const length = d.length();
  if (length > 0.00001) {
    n.copy(d).multiplyScalar(1 / length);
    v.crossVectors(a, n);
    grad.crossVectors(b, n);
    const k = (0.93 * length) / (x.inv + y.inv + x.inertia * v.lengthSq() + y.inertia * grad.lengthSq());
    x.p.addScaledVector(n, k * x.inv);
    y.p.addScaledVector(n, -k * y.inv);
    rotate(x, v, k * x.inertia);
    rotate(y, grad, -k * y.inertia);
  }
  delta.copy(y.q).multiply(tmp.copy(x.q).invert());
  const angle = 2 * Math.acos(Math.min(1, Math.abs(delta.w)));
  if (angle > j.limit) {
    v.set(delta.x, delta.y, delta.z).normalize();
    const k = ((angle - j.limit) * Math.sign(delta.w || 1) * 0.72) / (x.inertia + y.inertia);
    rotate(x, v, k * x.inertia);
    rotate(y, v, -k * y.inertia);
  }
}
function correct(o, offset, normal, depth) {
  if (depth <= 0) return;
  grad.crossVectors(offset, normal);
  const k = depth / (o.inv + o.inertia * grad.lengthSq());
  o.p.addScaledVector(normal, k * o.inv);
  rotate(o, grad, k * o.inertia);
  o.normal.add(normal);
  o.touch++;
}
function collide(o, world) {
  for (const sign of [-1, 1]) {
    a.copy(o.half).applyQuaternion(o.q).multiplyScalar(sign);
    b.copy(o.p).add(a);
    const r = o.radius;
    const floor = world.ground?.(b.x, b.z) || 0;
    correct(o, a, upright, floor + r - b.y);
    for (const box of world.obstacles || []) {
      if (!box.h || Math.abs(b.x - box.x) >= box.w * 0.5 + r || Math.abs(b.z - box.z) >= box.d * 0.5 + r)
        continue;
      const base = box.base ?? (world.ground?.(box.x, box.z) || 0),
        top = base + box.h;
      if (box.destroyed || b.y + r <= base || b.y >= top + r) continue;
      const dx = b.x - box.x,
        dz = b.z - box.z;
      const ex = box.w * 0.5 + r - Math.abs(dx),
        ez = box.d * 0.5 + r - Math.abs(dz);
      if (base > floor + r && b.y + r - base < Math.min(ex, ez, top + r - b.y))
        correct(o, a, n.set(0, -1, 0), b.y + r - base);
      else if (top + r - b.y < Math.min(ex, ez)) correct(o, a, upright, top + r - b.y);
      else if (ex < ez) correct(o, a, n.set(Math.sign(dx) || 1, 0, 0), ex);
      else correct(o, a, n.set(0, 0, Math.sign(dz) || 1), ez);
    }
  }
}
function separate(bodies) {
  for (let k = 1; k < bodies.length; k++) {
    const x = bodies[k];
    for (let j = 0; j < k; j++) {
      const y = bodies[j];
      if (x.parent === y || y.parent === x) continue;
      const limit = (x.radius + y.radius) * 0.83;
      if (Math.abs(y.p.x - x.p.x) > limit) continue;
      d.copy(y.p).sub(x.p);
      const l = d.lengthSq();
      if (l >= limit * limit || l < 1e-8) continue;
      const f = ((limit / Math.sqrt(l) - 1) * 0.75) / (x.inv + y.inv);
      x.p.addScaledVector(d, -f * x.inv);
      y.p.addScaledVector(d, f * y.inv);
    }
  }
}
export function advance(bodies, joints, dt, world, passes = 5) {
  if (!(dt > 0)) return;
  const steps = Math.ceil(Math.min(dt, 0.1) * 90),
    h = Math.min(dt, 0.1) / steps;
  for (let k = 0; k < steps; k++) {
    for (const o of bodies) {
      o.old.copy(o.p);
      o.prior.copy(o.q);
      o.normal.set(0, 0, 0);
      o.touch = 0;
      o.v.y -= 15 * h;
      o.p.addScaledVector(o.v, h);
      rotate(o, o.w, h);
    }
    for (let i = 0; i < passes; i++) {
      if (i % 2) for (let j = joints.length - 1; j >= 0; j--) constrain(joints[j]);
      else for (const j of joints) constrain(j);
      if (joints.length && i === 1) separate(bodies);
      if (i === 0 || i === passes - 1 || i === 2) for (const o of bodies) collide(o, world);
    }
    for (const o of bodies) {
      const incoming = o.v.dot(o.normal.normalize());
      o.v
        .copy(o.p)
        .sub(o.old)
        .multiplyScalar(0.997 / h)
        .clampLength(0, 24);
      delta.copy(o.q).multiply(tmp.copy(o.prior).invert());
      o.w
        .set(delta.x, delta.y, delta.z)
        .multiplyScalar((1.967 * Math.sign(delta.w || 1)) / h)
        .clampLength(0, 24);
      o.supported = o.touch > 0;
      if (!o.supported) continue;
      const normalSpeed = o.v.dot(o.normal);
      const bounce = incoming < -0.85 ? -incoming * o.bounce : 0;
      o.v
        .addScaledVector(o.normal, -normalSpeed)
        .multiplyScalar(0.84)
        .addScaledVector(o.normal, Math.max(bounce, normalSpeed * 0.22));
      o.w.multiplyScalar(0.81);
    }
  }
}
export function worldMatrix(o, out) {
  m.makeRotationFromQuaternion(o.q);
  v.copy(o.pivot).applyQuaternion(o.q).add(o.p);
  out.multiplyMatrices(m, o.bind).setPosition(v);
  return out;
}

const shapes = new WeakMap();
function jointBounds(mesh) {
  const g = mesh.geometry;
  if (shapes.has(g)) return shapes.get(g);
  const boxes = mesh.skeleton.bones.map(() => new T.Box3());
  const { position, skinIndex } = g.attributes;
  for (let i = 0; i < position.count; i++)
    boxes[skinIndex.getX(i)].expandByPoint(v.fromBufferAttribute(position, i));
  const result = boxes.map((box, i) => box.applyMatrix4(mesh.skeleton.boneInverses[i]));
  shapes.set(g, result);
  return result;
}

export function fromBounds(box, bind, velocity, spin, mass, part = false) {
  const span = box.getSize(V()),
    scale = V().setFromMatrixScale(bind);
  span.multiply(scale);
  const dims = [span.x, span.y, span.z].sort((x, y) => x - y);
  const r = Math.max(0.03, (dims[0] * 0.56 + dims[1] * 0.44) * (part ? 0.36 : 0.415));
  const half = V(+(span.x === dims[2]), +(span.y === dims[2]), +(span.z === dims[2]));
  half.transformDirection(bind).multiplyScalar(Math.max(0, dims[2] * 0.48 - r));
  const c = box.getCenter(V()).applyMatrix4(bind);
  const o = body(c, r, half, mass, velocity, spin, part ? 0.35 : 0.12);
  o.pivot = V().setFromMatrixPosition(bind).sub(c);
  o.bind = bind.clone();
  return o;
}
const physical =
  /^(hips|spine|torso|head|neck|(?:leg|toe)[LR]\d+|(?:claw|wing|thigh|shin|boot|arm|elbow|fist)[LR])$/;
export function ragdoll(model, velocity, turn, random = Math.random) {
  model.updateWorldMatrix(true, true);
  const { body: mesh } = model.userData,
    bones = mesh.skeleton.bones;
  const boxes = jointBounds(mesh),
    links = [],
    bodies = [],
    byName = new Map(),
    mat = new T.Matrix4();
  const oldCull = mesh.frustumCulled;
  mesh.frustumCulled = false;
  for (const [i, bone] of bones.entries()) {
    if (!physical.test(bone.name)) continue;
    const main = /^(hips|spine|torso)$/.test(bone.name);
    const box = boxes[i].isEmpty() ? new T.Box3(V(-0.14, -0.1, -0.14), V(0.14, 0.1, 0.14)) : boxes[i];
    const spin = turn
      .clone()
      .multiplyScalar(main ? 0.64 : 1)
      .add(V(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(5));
    const o = fromBounds(
      box,
      bone.matrixWorld,
      velocity,
      spin,
      main ? 5 : /head|neck/.test(bone.name) ? 1.6 : 1
    );
    if (bone.name === 'neck') o.radius = Math.max(0.205, o.radius);
    if (bone.name === 'hips') o.radius = Math.min(0.32 * model.userData.height, o.radius);
    o.bone = bone;
    o.auto = bone.matrixAutoUpdate;
    bone.matrixAutoUpdate = false;
    o.v.addScaledVector(velocity, ((o.p.y - model.position.y) / model.userData.height) * 0.42 - 0.21);
    bodies.push(o);
    byName.set(bone.name, o);
  }
  for (const o of bodies) {
    const name = o.bone.name;
    let parent = byName.get(o.bone.parent.name);
    if (name === 'torso') parent = byName.get('hips');
    if (name.startsWith('fist')) parent = byName.get('elbow' + name.at(-1)) || parent;
    if (!parent) continue;
    const limit = /head|neck|boot|fist/.test(name)
      ? 0.65
      : /spine|torso/.test(name)
        ? 0.49
        : /toe|shin|elbow/.test(name)
          ? 1.45
          : 1.88;
    links.push(link(parent, o, V().setFromMatrixPosition(o.bind), limit));
  }
  function pose() {
    // Parent first: skinned meshes use the true local inverse of the resolved
    // parent, even when its bind scale differs across the three axes.
    model.updateWorldMatrix(true, true);
    for (const o of bodies) {
      const bone = o.bone;
      worldMatrix(o, bone.matrixWorld);
      bone.matrix.multiplyMatrices(mat.copy(bone.parent.matrixWorld).invert(), bone.matrixWorld);
    }
    mesh.updateMatrixWorld(true);
  }
  function release() {
    mesh.frustumCulled = oldCull;
    for (const o of bodies) {
      o.bone.matrixAutoUpdate = o.auto;
      o.bone.updateMatrix();
    }
  }
  return { bodies, links, pose, release };
}
