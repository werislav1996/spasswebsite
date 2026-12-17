import { generalTed } from './ted-model.js';
import { weaponModel } from './weapon-models.js';
import { media } from './media.js';
import { clamp, seeded } from './campaign.js';
const T = window.THREE,
  pi = Math.PI;
const forms = [
  new T.BoxGeometry(),
  new T.SphereGeometry(0.5, 10, 7),
  new T.CylinderGeometry(0.46, 0.5, 1, 10),
];
const paint = new T.MeshLambertMaterial(),
  portraits = {};
function face(name) {
  if (!portraits[name]) {
    const map = new T.TextureLoader().load(media[name]);
    map.colorSpace = T.SRGBColorSpace;
    portraits[name] = new T.MeshBasicMaterial({ map, alphaTest: 0.29, side: T.DoubleSide });
  }
  return portraits[name];
}
// Last Boarding's articulated palette technique. Joint matrices remain local to each soldier.
export function uniform(a) {
  if (a.id === 'ted') return generalTed(weaponModel(a.gun, false));
  const root = new T.Group(),
    parts = [[], [], []],
    dummy = new T.Object3D(),
    matrix = new T.Matrix4(),
    inv = new T.Matrix4();
  const axis = a.side === 'axis',
    civil = a.side === 'civil',
    martin = a.id === 'martin';
  const rand = seeded([...a.id].reduce((n, c) => n * 31 + c.charCodeAt(0), 193));
  const skin = [0xc78f6d, 0xe0ae84, 0xab7153, 0xd19870][Math.floor(rand() * 4)];
  const coat = civil
    ? 0x8f6956
    : axis
      ? [0x545d56, 0x525b50, 0x626658][Math.floor(rand() * 3)]
      : [0x79784e, 0x73694a, 0x757652][Math.floor(rand() * 3)];
  const edge = axis ? 0x393e38 : 0x444831,
    leather = 0x423629,
    canvas = axis ? 0x45473c : 0x90835b,
    black = 0x262529;
  const joint = (parent, x = 0, y = 0, z = 0) => {
    const n = new T.Group();
    parent.add(n);
    n.position.set(x, y, z);
    return n;
  };
  function part(parent, type, c, x, y, z, w, h, d, rz = 0, rx = 0) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(rx, 0, rz);
    dummy.updateMatrix();
    parts[type].push({ parent, c, m: dummy.matrix.clone() });
  }
  const body = joint(root),
    head = joint(body, 0, 1.59, 0),
    hat = joint(head),
    legs = [],
    arms = [];
  const width = 0.48;
  part(body, 1, coat, 0, 1.12, 0, width + 0.09, 0.79, 0.39);
  part(body, 2, coat, 0, 0.99, 0, width, 0.41, 0.35);
  part(body, 2, leather, 0, 0.92, 0, width + 0.044, 0.115, 0.41);
  part(body, 0, 0xab9669, 0, 0.923, -0.221, 0.112, 0.079, 0.026);
  for (const side of [-1, 1]) {
    const leg = joint(body, side * 0.124, 0.86, 0),
      arm = joint(body, side * width * 0.51, 1.36, 0);
    legs.push(leg);
    arms.push(arm);
    part(leg, 1, edge, 0, -0.22, 0, 0.239, 0.57, 0.277);
    part(leg, 2, edge, 0, -0.554, 0, 0.18, 0.36, 0.19);
    part(leg, 2, leather, 0, -0.65, 0, 0.208, 0.23, 0.212);
    part(leg, 1, leather, 0, -0.78, -0.053, 0.217, 0.188, 0.347);
    part(leg, 0, black, 0, -0.843, -0.05, 0.205, 0.046, 0.321);
    part(arm, 1, coat, 0, -0.147, 0, 0.199, 0.469, 0.241);
    part(arm, 1, coat, 0, -0.414, -0.09, 0.17, 0.349, 0.184, 0, 0.5);
    part(arm, 1, skin, 0, -0.558, -0.172, 0.153, 0.184, 0.182);
    if (!civil) {
      part(body, 0, canvas, side * width * 0.29, 1.217, -0.157, 0.068, 0.55, 0.085, -side * 0.19);
      for (let j = 0; j < 2; j++)
        part(body, 0, canvas, side * (0.118 + j * 0.11), 0.941, -0.192, 0.099, 0.156, 0.115);
      part(body, 0, edge, side * 0.167, 1.42, -0.049, 0.172, 0.052, 0.23);
    }
  }
  if (martin) {
    const width = 0.36,
      height = 0.418;
    const portrait = new T.PlaneGeometry(width, height, 18, 10);
    const positions = portrait.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const u = (2 * positions.getX(i)) / width,
        v = (2 * positions.getY(i)) / height;
      positions.setZ(i, -width * (0.21 * u * u + 0.08 * v * v));
    }
    portrait.computeVertexNormals();
    const photo = new T.Mesh(portrait, face('martin'));
    photo.position.z = -0.184;
    photo.rotation.y = pi;
    head.add(photo);
  }
  part(head, 1, skin, 0, 0, 0, 0.31, 0.406, 0.33);
  if (!martin) {
    part(head, 1, skin, 0, -0.019, -0.166, 0.066, 0.085, 0.08);
    for (const s of [-1, 1]) {
      part(head, 1, black, s * 0.067, 0.012, -0.149, 0.032, 0.02, 0.014);
      part(head, 0, leather, s * 0.068, 0.039, -0.153, 0.064, 0.014, 0.014, s * 0.13);
      part(head, 1, skin, s * 0.152, -0.024, 0, 0.051, 0.094, 0.064);
    }
    part(head, 0, leather, 0, -0.087, -0.145, 0.093, 0.014, 0.013);
  }

  part(hat, 1, civil ? leather : edge, 0, 0.135, 0, 0.396, 0.281, 0.431);
  part(hat, 2, civil ? leather : edge, 0, 0.106, -0.014, 0.447, 0.059, 0.488);
  if (!civil) {
    part(hat, 2, axis ? 0x5f665f : 0x6b704c, 0, 0.155, 0, 0.403, 0.038, 0.439);
    if (axis) part(hat, 1, edge, 0, 0.067, 0.095, 0.41, 0.126, 0.259);
    const pack = a.role === 'Funker';
    if (pack) {
      part(body, 2, black, 0.174, 1.75, 0.29, 0.014, 0.87, 0.014);
      for (let i = 0; i < 4; i++) part(body, 0, black, 0, 1.25 + i * 0.04, 0.359, 0.25, 0.018, 0.018);
    }
    if (a.role === 'Sanitäter') {
      for (const [w, h] of [
        [0.15, 0.045],
        [0.045, 0.15],
      ])
        part(body, 0, 0xba3228, 0, 1.25, 0.366, w, h, 0.024);
    }
  }
  // Owen's bandolier, Baker's entrenching tool and Cole's handset read from behind.
  if (a.id === 'owen') {
    for (let i = 0; i < 13; i++)
      part(body, 2, 0xb29956, 0.21 - i * 0.034, 1.43 - i * 0.034, -0.193, 0.026, 0.105, 0.028, -0.78);
    part(body, 0, 0x51583c, -0.28, 0.9, 0.14, 0.22, 0.3, 0.42);
  }
  if (a.id === 'baker' || a.id === 'returningBaker') {
    part(body, 2, 0x765337, -0.1, 1.33, 0.4, 0.045, 0.77, 0.045, 0.31);
    part(body, 1, 0x3c4138, 0.025, 0.98, 0.41, 0.23, 0.31, 0.052, 0.31);
  }
  if (a.id === 'cole') {
    part(body, 0, 0x434834, 0, 1.23, 0.27, 0.44, 0.58, 0.22);
    part(head, 2, black, -0.172, 0, 0, 0.125, 0.068, 0.125, 1.57);
  }
  const photo = joint(arms[0], 0, -0.56, -0.21);
  if (a.id === 'mason') {
    part(photo, 0, 0xecdcc1, 0, 0, 0, 0.155, 0.218, 0.018);
    part(photo, 0, 0x775e44, 0, 0.008, -0.011, 0.127, 0.168, 0.012);
  }
  const ration = joint(body, -0.11, 1.06, -0.514),
    lid = joint(ration, 0, 0.122, -0.112);
  if (martin) {
    part(ration, 2, 0x99977a, 0, 0, 0, 0.256, 0.23, 0.256);
    part(ration, 2, 0x635636, 0, 0.114, 0, 0.237, 0.02, 0.237);
    part(ration, 2, 0x667449, 0, 0, 0, 0.261, 0.144, 0.261);
    for (let j = 0; j < 9; j++)
      part(
        ration,
        1,
        j % 2 ? 0xb34c22 : 0x7f8b39,
        Math.cos(j * 1.27) * 0.07,
        0.121,
        Math.sin(j * 1.27) * 0.07,
        0.057,
        0.042,
        0.054
      );
    part(lid, 2, 0xb1ae97, 0, 0, 0.112, 0.244, 0.013, 0.244);
  }
  if (!civil) {
    for (let j = 0; j < 3; j++) part(body, 0, 0x918365, 0, 0.993 + j * 0.139, 0.351, 0.366, 0.036, 0.027);
    for (const side of [-1, 1]) {
      part(body, 0, leather, side * 0.14, 1.21, 0.359, 0.032, 0.39, 0.028);
      part(body, 0, 0x968457, side * 0.137, 1.08, 0.384, 0.051, 0.044, 0.018);
    }
  }
  const batches = parts.map((list, i) => {
    const m = new T.InstancedMesh(forms[i], paint, list.length);
    m.frustumCulled = false;
    m.castShadow = true;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(m);
    list.forEach((p, i) => m.setColorAt(i, new T.Color(p.c)));
    return m;
  });
  const gun = civil ? null : weaponModel(a.gun, false);
  if (gun) body.add(gun);
  const foot = new T.Mesh(
    new T.CircleGeometry(0.38, 12),
    new T.MeshBasicMaterial({ color: 0x1b1710, transparent: true, opacity: 0.29, depthWrite: false })
  );
  foot.rotation.x = -pi / 2;
  foot.position.y = 0.037;
  foot.scale.y = 0.63;
  root.add(foot);
  root.animate = (a, t) => {
    root.position.set(a.x, a.y, a.z);
    root.rotation.y = -a.yaw;
    const stride = Math.sin(a.phase) * clamp(a.speed / 2.7),
      sit = a.pose === 'sit' || a.seated,
      prone = a.pose === 'prone' || a.hp <= 0;
    const fall = prone
      ? clamp((t - (a.fellAt ?? a.dead ?? -2)) / 0.46)
      : 1 - clamp((t - (a.riseAt ?? -2)) / 0.93);
    const duck = prone ? 0 : Math.max(a.duck, Math.sin(fall * pi) * 0.8),
      armLift = a.pose === 'wave',
      scan = a.pose === 'scan',
      checking = a.pose === 'map',
      talk = a.pose === 'radio',
      load = a.pose === 'load';
    const recoil = clamp(1 - (t - (a.lastShot ?? -2)) * 7);
    body.rotation.set(
      -1.43 * fall + (1 - fall) * (sit ? -0.08 : -0.18 * duck - 0.08 * clamp(a.speed / 4)),
      stride * 0.054,
      0.036 * stride + (a.brace || 0) + 0.29 * Math.sin(fall * pi)
    );
    body.position.y = prone
      ? 0.11
      : sit
        ? a.seated
          ? -0.38
          : -0.155
        : 0.035 * Math.abs(stride) - duck * 0.42 + 0.009 * Math.sin(t * 2.8);
    head.rotation.set(
      1.25 * fall + (checking ? 0.49 : duck * 0.14),
      Math.sin(t * (a.seated ? 1.54 : 0.92)) * (a.seated ? 0.98 : 0.18),
      Math.sin(t * 2.65) * 0.036
    );
    const offer = martin ? clamp((a.dinner - 5.6) / 1.2) * (1 - clamp((a.dinner - 9.4) / 1.2)) : 0;
    if (martin) {
      head.rotation.y = 0.07 + 0.34 * offer;
      head.rotation.x = -0.12 * (1 - offer);
      ration.scale.setScalar(clamp((a.dinner - 4.55) * 2, 0.001, 1));
      ration.rotation.y = -1.17;
      lid.rotation.x = -clamp((a.dinner - 5.18) * 1.15) * 2.4;
    }
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1;
      legs[j].rotation.x = sit ? 1.03 : s * stride * 0.68 + duck * 0.54;
      legs[j].scale.y = sit ? 1 : 1 - duck * 0.43;
      arms[j].rotation.set(
        civil
          ? -0.55 * s * stride
          : scan
            ? 1.46
            : load
              ? 0.7 + 0.22 * Math.sin(t * 12 + j)
              : 0.88 + 0.15 * s - 0.11 * stride,
        0,
        -s * 0.17
      );
      if (fall > 0) arms[j].rotation.x = 0.72 + 1.28 * fall + 0.12 * Math.sin(t * 3 + j);
      if (a.pose === 'throw' && j === 1) arms[j].rotation.x = 2.6 - (a.throwUntil - t) * 2;
      if (a.pose === 'aid') arms[j].rotation.x = 0.47 + 0.2 * Math.sin(t * 6 + j);
      if (armLift && j === 1) arms[j].rotation.z = 2.45 + Math.sin(t * 8) * 0.31;
      if (talk && j === 0) arms[j].rotation.x = 2.34;

      if (martin) {
        arms[j].rotation.x = 0.83 + 0.07 * Math.sin(a.dinner * 2) + 0.22 * offer;
        if (j === 0) {
          arms[j].rotation.z = 0.06 - 0.78 * offer;
          // Keep the open tin upright as Martin extends his arm toward Ted.
          ration.position.set(0, -0.558, -0.172).applyQuaternion(arms[j].quaternion).add(arms[j].position);
          ration.position.x += 0.095;
          ration.position.y += 0.06;
          ration.position.z += 0.026;
        }
      }
    }
    if (gun) {
      gun.visible =
        a.pose !== 'aid' &&
        a.pose !== 'throw' &&
        !scan &&
        !checking &&
        !sit &&
        !armLift &&
        !talk &&
        a.pose !== 'photo' &&
        !a.wounded &&
        !a.seated;
      gun.pose({ time: t, kick: recoil, fire: Math.max(0, 3 * recoil - 2), ammo: a.clip });
      gun.position.set(0.16, 1.32 - 0.07 * duck, -0.14 + recoil * 0.055);
      gun.rotation.set(
        load ? (a.deck ? -1.31 : -0.46) : prone ? 1.3 : a.target ? 0.035 : -0.24 + stride * 0.039,
        0.17,
        load ? -0.81 : 0.09
      );
    }
    photo.scale.setScalar(a.pose === 'photo' ? 1 : 0.001);
    root.updateMatrixWorld(true);
    inv.copy(root.matrixWorld).invert();
    parts.forEach((list, i) => {
      list.forEach((p, n) => {
        matrix.multiplyMatrices(inv, p.parent.matrixWorld).multiply(p.m);
        batches[i].setMatrixAt(n, matrix);
      });
      batches[i].instanceMatrix.needsUpdate = true;
    });
  };
  root.dispose = () => {
    for (const m of batches) m.dispose();
    gun?.dispose();
    foot.geometry.dispose();
    foot.material.dispose();
    head.children.forEach((c) => c.geometry?.dispose());
  };
  return root;
}
