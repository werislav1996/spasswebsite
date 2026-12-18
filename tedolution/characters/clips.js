// Additive tracks are keyed in contact time, independent of the actual
// duration of the simulation action. Values are [pitch, yaw, roll, reach].
const finishers = [
  [
    [1.17, -0.74, -0.28, 0.09],
    [0.06, 0.07, 0.67, -0.109],
    [-0.12, 1.07, 0.74, 0.031],
  ],
  [
    [0.63, 0.71, -0.27, 0.02],
    [0.31, 0.17, -0.98, -0.12],
    [0.85, -0.67, -0.68, 0.064],
  ],
  [
    [1.57, 0.1, 0.39, 0.09],
    [-0.72, 0.02, 0.081, -0.191],
    [-0.97, 0.31, 0.07, -0.079],
  ],
  [
    [0.81, -1.42, -0.41, 0.033],
    [-0.1, 0.137, 0.51, -0.087],
    [0.14, 1.43, 0.95, 0.061],
  ],
  [
    [-0.22, -0.48, -0.17, 0.205],
    [0.067, 0.044, 0.031, -0.138],
    [0.18, 0.31, 0.14, 0.061],
  ],
  [
    [-0.73, 0.56, -0.37, 0.18],
    [0.73, 0.12, -0.19, -0.09],
    [1.25, 0.23, -0.72, 0.008],
  ],
  [
    [0.42, 1.18, -0.85, 0.059],
    [-0.11, 0.06, -0.61, -0.118],
    [-0.41, -1.2, -0.72, -0.036],
  ],
  [
    [1.41, -0.28, 0.263, 0.145],
    [-0.63, 0.076, 0.023, -0.175],
    [-0.36, 0.233, -0.173, -0.081],
  ],
  [
    [0.87, -0.84, -1.21, 0.129],
    [-0.16, 0.01, -1.01, -0.162],
    [-0.364, 1.101, -0.81, -0.055],
  ],
  [
    [1.45, 0.59, 0.422, 0.085],
    [-0.37, -0.09, 0.413, -0.129],
    [-0.96, -0.68, 0.782, 0.03],
  ],
  [
    [0.04, 0.498, 0.017, 0.24],
    [0.165, 0.109, -0.25, -0.203],
    [0.065, -0.36, 0.26, 0.036],
  ],
  [
    [-0.09, -0.71, -0.74, 0.11],
    [0.41, 0.112, -0.639, -0.196],
    [0.921, 0.97, -0.458, -0.081],
  ],
];
const lower = [0, 0, 0, 0],
  out = [0, 0, 0, 0];
export function finish(index, p, contact) {
  const keys = finishers[index],
    times = [0, contact * 0.57, contact, contact + (1 - contact) * 0.47, 1];
  const frames = [lower, ...keys, lower];
  let k = 1;
  while (k < 4 && p > times[k]) k++;
  const a = frames[k - 1],
    b = frames[k],
    v = (p - times[k - 1]) / (times[k] - times[k - 1]),
    blend = v * v * (3 - 2 * v);
  for (let n = 0; n < 4; n++) out[n] = a[n] + (b[n] - a[n]) * blend;
  return out;
}
// A short impulse forces the weapon up, even when firing from the hip.
// Lowering is delayed so bursts do not strobe between two unrelated poses.
export function actionWeights(data, s, dt) {
  if (s.fire > 0) data.raise = 0.43;
  else data.raise = Math.max(0, (data.raise || 0) - dt);
  const raised = s.aim || data.raise > 0.19 || s.spin > 0.16 || s.charge > 0;
  data.aim += (Number(raised) - data.aim) * (1 - Math.exp(-dt * (raised ? 23 : 8)));
  if (s.fire > 0.6) data.aim = 1;
  data.defend += (Number(!!s.block) - data.defend) * (1 - Math.exp(-dt * 24));
  data.skid +=
    (Math.min(1, Math.max(0, data.velocity - (s.speed || 0)) * 0.63) - data.skid) * (1 - Math.exp(-dt * 9));
  data.velocity = s.speed || 0;
  data.turn += (Math.max(-4, Math.min(4, s.turn || 0)) - data.turn) * (1 - Math.exp(-dt * 9));
}
export function feedBelt(parent) {
  const T = THREE,
    brass = new T.MeshStandardMaterial({ color: 0xc78f44, roughness: 0.42, metalness: 0.49 });
  const links = new T.InstancedMesh(new T.CylinderGeometry(0.022, 0.024, 0.137, 8), brass, 29);
  const strap = new T.InstancedMesh(
    new T.BoxGeometry(0.076, 0.031, 0.117),
    new T.MeshStandardMaterial({ color: 0x22212a }),
    29
  );
  strap.frustumCulled = links.frustumCulled = false;
  parent.add(links, strap);
  const direction = new T.Vector3(0, 0, 1);
  const start = new T.Vector3(0.396, 0.434, 0.477),
    end = new T.Vector3(),
    support = new T.Vector3(1.211, -0.451, 0.117);
  const curve = new T.QuadraticBezierCurve3(start, support, end);
  const shell = new T.Object3D(),
    forward = new T.Vector3(0, 1, 0),
    tangent = new T.Vector3();
  return function (wrist, t, fire) {
    end.set(0.145, 0.109, -0.21).applyQuaternion(wrist.quaternion).add(wrist.position);
    support.y = -0.46 + 0.031 * Math.sin(t * 3.54) + 0.043 * fire;
    for (let k = 0; k < links.count; k++) {
      const u = (k + 0.25 * fire) / links.count;
      curve.getPoint(u, shell.position);
      curve.getTangent(u, tangent);
      shell.quaternion.setFromUnitVectors(direction, tangent);
      shell.updateMatrix();
      strap.setMatrixAt(k, shell.matrix);
      shell.quaternion.setFromUnitVectors(forward, tangent.cross(forward).normalize());
      shell.updateMatrix();
      links.setMatrixAt(k, shell.matrix);
    }
    links.instanceMatrix.needsUpdate = strap.instanceMatrix.needsUpdate = true;
  };
}
