import { fabric, clothingBatch } from './uniform-fabric.js';
import { generalTed } from './ted-model.js';
import { weaponModel } from './weapon-models.js';
import { media } from './media.js';
import { clamp, seeded, ground } from './campaign.js';
const T = window.THREE,
  pi = Math.PI;
const portraits = {};
const down = new T.Vector3(0, -1, 0), direction = new T.Vector3();
// Bone models extend from their joint along local -Y in unit coordinates.
function bone(node, start, end) {
  direction.subVectors(end, start);
  node.position.copy(start);
  node.scale.y = Math.max(.01, direction.length());
  node.quaternion.setFromUnitVectors(down, direction.normalize());
}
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
  function part(parent, type, c, x, y, z, w, h, d, rz = 0, rx = 0, finish) {
    finish ??= c === skin ? fabric.skin : c === leather ? fabric.leather :
      c === coat || c === edge ? fabric.wool : c === canvas ? fabric.webbing : fabric.brass;
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(rx, 0, rz);
    dummy.updateMatrix();
    parts[type].push({ parent, c, finish, m: dummy.matrix.clone() });
  }
  const body = joint(root),
    head = joint(body, 0, 1.59, 0),
    hat = joint(head),
    legs = [],
    arms = [];
  // Seed variation by soldier, independent of the battle's random stream.
  const width = martin ? .48 : .444 + rand() * .063, pace = rand() * pi * 2;
  const helmet = rand() < (axis ? .18 : .43) ? fabric.net : fabric.steel;
  const hair = [0x46332a, 0x2d241e, 0x765339, 0x503c2f][Math.floor(rand() * 4)];
  root.name = 'Soldat · ' + a.id;
  head.scale.setScalar(.96 + .085 * rand());
  part(body, 1, coat, 0, 1.12, 0, width + 0.09, 0.79, 0.39);
  part(body, 2, coat, 0, 0.99, 0, width, 0.41, 0.35);
  part(body, 2, leather, 0, 0.92, 0, width + 0.044, 0.115, 0.41);
  part(body, 0, 0xab9669, 0, 0.923, -0.221, 0.112, 0.079, 0.026);
  for (const side of [-1, 1]) {
    const thigh = joint(root), shin = joint(root), boot = joint(root);
    const upper = joint(body), sleeve = joint(body), hand = joint(body);
    legs.push({ thigh, shin, boot });
    arms.push({ upper, sleeve, hand });
    part(thigh, 1, edge, 0, -.49, 0, .234, 1.32, .26);
    part(shin, 2, edge, 0, -.31, 0, .185, .81, .197);
    part(shin, 2, leather, 0, -.74, 0, .197, .59, .206, 0, 0, fabric.gaiter);
    part(shin, 2, canvas, 0, -.54, 0, .206, .13, .215);
    part(boot, 1, leather, 0, -.016, -.055, .206, .156, .348, 0, 0, fabric.gaiter);
    part(boot, 0, black, 0, -.077, -.049, .195, .043, .326, 0, 0, fabric.gaiter);
    part(upper, 1, coat, 0, -.46, 0, .192, 1.46, .213);
    part(sleeve, 1, coat, 0, -.46, 0, .161, 1.24, .167);
    part(sleeve, 2, edge, 0, -.79, 0, .161, .19, .159);
    part(hand, 1, skin, 0, 0, 0, .105, .126, .136);
    part(hand, 1, skin, -side * .044, .023, -.033, .046, .097, .056, side * .44);
    for (let f = 0; f < 4; f++)
      part(hand, 1, skin, -side * .009, -.041 + f * .026, -.056, .092, .032, .061);
    if (!civil) {
      part(body, 0, canvas, side * width * .27, 1.185, -.156, .059, .467, .029, -side * .19, .11);
      part(body, 0, canvas, side * width * .36, 1.424, -.087, .062, .184, .041, -side * .12, 1.06);
      for (let j = 0; j < 2; j++)
        part(body, 0, canvas, side * (0.118 + j * 0.11), 0.941, -0.192, 0.099, 0.156, 0.115);
      part(body, 1, edge, side * .167, 1.406, -.049, .175, .046, .23);
      part(body, 0, coat, side * .13, 1.197, -.178, .126, .156, .059);
      part(body, 0, canvas, side * .13, 1.239, -.214, .13, .055, .019);
      part(body, 1, 0x8c8256, side * .13, 1.238, -.227, .026, .026, .01);
      for (let j = 0; j < 2; j++) {
        const x = side * (.118 + j * .11);
        part(body, 0, leather, x, .978, -.252, .095, .052, .018);
        part(body, 1, 0xab9669, x, .967, -.264, .019, .019, .008);
      }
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
  if (martin) part(head, 1, skin, 0, 0, 0, .31, .406, .33);
  else {
    parts.push([]);
    part(head, 3, skin, 0, 0, 0, 1, 1, 1);
    part(head, 1, hair, 0, .036, .06, .322, .309, .255, 0, 0, fabric.wool);
    for (const s of [-1, 1]) {
      part(head, 1, hair, s * .059, .01, -.154, .017, .016, .011);
      part(head, 1, black, s * .059, .01, -.159, .009, .011, .007);
      part(head, 1, hair, s * .058, .036, -.163, .064, .012, .017, s * .11, 0, fabric.wool);
      part(head, 1, skin, s * .152, -.024, 0, .041, .081, .051);
      part(head, 1, 0x895839, s * .17, -.024, 0, .012, .044, .033, 0, 0, fabric.skin);
      part(head, 1, 0xcbbba6, s * .057, .011, -.147, .044, .014, .018, 0, 0, fabric.skin);
      part(head, 1, 0x6e4739, s * .014, -.05, -.193, .01, .005, .009, 0, 0, fabric.skin);
      if (!civil) part(head, 0, leather, s * .124, -.05, -.059, .022, .264, .021, -s * .3, .34);
    }
    part(head, 1, 0x9e624f, 0, -.09, -.178, .076, .018, .02, 0, 0, fabric.skin);
    part(head, 1, 0x542e28, 0, -.089, -.187, .074, .005, .007, 0, 0, fabric.skin);
  }

  part(hat, 1, civil ? leather : edge, 0, 0.135, 0, 0.396, 0.281, 0.431, 0, 0, civil ? fabric.leather : helmet);
  part(hat, 2, civil ? leather : edge, 0, 0.106, -0.014, 0.447, 0.059, 0.488, 0, 0, civil ? fabric.leather : fabric.steel);
  if (!civil) {
    part(hat, 2, axis ? 0x5f665f : 0x6b704c, 0, 0.155, 0, 0.403, 0.038, 0.439);
    if (axis) part(hat, 1, edge, 0, 0.067, 0.095, 0.41, 0.126, 0.259);
    part(hat, 2, 0x767057, 0, .083, -.014, .45, .012, .49, 0, 0, fabric.steel);
    const pack = a.role === 'Funker';
    if (!pack) {
      part(body, 0, canvas, 0, 1.213, .223, .371, .435, .235);
      part(body, 1, canvas, 0, 1.39, .267, .414, .186, .213);
      part(body, 0, edge, 0, 1.298, .342, .348, .133, .027);
    }
    // Canteen with a crimped metal cap, shoulder roll and webbing keepers.
    part(body, 1, 0x525b41, .247, .917, .12, .154, .255, .176, -.17, 0, fabric.steel);
    part(body, 2, 0x79765a, .264, 1.05, .12, .068, .05, .069, -.17);
    part(body, 0, canvas, .247, .916, .12, .151, .081, .181);
    for (let i = 0; i < 4; i++) part(body, 1, 0x8b866b, 0, 1.081 + i * .091, -.196, .023, .024, .016);
    if (pack) {
      part(body, 2, black, 0.174, 1.75, 0.29, 0.014, 0.87, 0.014);
      part(body, 0, 0x444c36, 0, 1.23, .27, .434, .566, .222, 0, 0, fabric.steel);
      part(body, 0, 0x586145, 0, 1.456, .273, .446, .108, .239, 0, 0, fabric.steel);
      part(body, 0, 0x313b32, 0, 1.272, .389, .236, .219, .024, 0, 0, fabric.steel);
      for (let i = 0; i < 6; i++)
        part(body, 0, black, 0, 1.202 + i * .027, .404, .185, .014, .017);
      for (const side of [-1, 1]) {
        part(body, 0, leather, side * .152, 1.235, .392, .036, .541, .025);
        part(body, 0, 0x8f8754, side * .152, 1.418, .405, .059, .042, .013);
        part(body, 2, black, side * .073, 1.065, .397, .063, .057, .063, 0, pi / 2);
        part(body, 0, 0xb1a588, side * .073, 1.065, .426, .01, .034, .006, side * .6);
      }
      part(body, 2, 0x79785a, .174, 1.536, .29, .049, .093, .049);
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
  const ammoBox = a.id === 'owen' ? joint(body) : null;
  if (ammoBox) {
    part(body, 0, leather, 0, 1.22, -.232, .055, .619, .035, -.78);
    for (let i = 0; i < 17; i++) {
      const x = .208 - i * .026, y = 1.43 - i * .026;
      part(body, 2, 0xb29956, x, y, -.251, .021, .069, .023, .78);
      part(body, 1, 0xa57045, x - .031, y + .031, -.251, .016, .034, .017, .78);
      part(body, 2, 0x514d41, x, y, -.251, .023, .023, .025, .78);
    }
    part(ammoBox, 0, 0x51583c, 0, 0, 0, .382, .228, .174, 0, 0, fabric.steel);
    part(ammoBox, 0, 0x63684e, 0, .105, 0, .394, .045, .189, 0, 0, fabric.steel);
    part(ammoBox, 0, 0x25291e, 0, .14, 0, .138, .025, .037);
    for (const side of [-1, 1]) part(ammoBox, 0, 0x8c8256, side * .13, .086, -.099, .036, .065, .01);
    for (let i = 0; i < 9; i++) {
      const x = -.125 + .032 * i;
      part(ammoBox, 2, 0xb29956, x, .087 - .002 * i * i, -.126, .024, .084, .025, 0, 1.42);
    }
  }
  if (a.id === 'baker' || a.id === 'returningBaker') {
    part(body, 2, 0x765337, -0.1, 1.33, 0.4, 0.045, 0.77, 0.045, 0.31);
    part(body, 1, 0x3c4138, 0.025, 0.98, 0.41, 0.23, 0.31, 0.052, 0.31);
  }
  if (a.id === 'cole') {
    part(head, 2, black, -0.172, 0, 0, 0.125, 0.068, 0.125, 1.57);
  }
  const photo = joint(arms[0].hand, 0, .045, -.075);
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
    const m = clothingBatch(i, list);
    m.frustumCulled = false;
    m.castShadow = true;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(m);
    list.forEach((p, i) => m.setColorAt(i, new T.Color(p.c)));
    return m;
  });
  const gun = civil || a.station ? null : weaponModel(a.gun, false);
  if (gun) body.add(gun);
  const foot = new T.Mesh(
    new T.CircleGeometry(0.38, 12),
    new T.MeshBasicMaterial({ color: 0x1b1710, transparent: true, opacity: 0.29, depthWrite: false })
  );
  foot.rotation.x = -pi / 2;
  foot.position.y = 0.037;
  foot.scale.y = 0.63;
  root.add(foot);
  const hip = new T.Vector3(), knee = new T.Vector3(), shoulder = new T.Vector3(), elbow = new T.Vector3(),
    reach = new T.Vector3(), rest = new T.Vector3(), bend = new T.Vector3();
  let previous, drive = 0;
  root.animate = (a, t) => {
    root.position.set(a.x, a.y, a.z);
    root.rotation.y = -a.yaw;
    const dt = t - previous;
    previous = t;
    drive += (clamp(a.speed / 3.2) - drive) * (dt >= 0 && dt < .4 ? 1 - Math.exp(-dt * 15) : 1);
    const phase = a.phase + pace, stride = Math.sin(phase) * drive,
      vault = a.leap ? Math.sin(pi * a.leap.u) : a.jump ? Math.sin(pi * a.jump) : 0,
      charge = clamp((a.speed - 3) / 2), aim = !!a.target || a.pose === 'fire',
      shock = Math.max(clamp(1 - (t - (a.hitAt ?? -5)) * 4), clamp((a.stun - t) * 4)),
      working = a.pose === 'aid', operating = (a.station || a.pose === 'gun') && a.hp > 0,
      nerves = a.deck ? Math.sin(t * 5.6 + pace) : 0,
      sit = a.pose === 'sit' || a.seated,
      prone = a.pose === 'prone' || a.hp <= 0;
    const fall = prone
      ? clamp((t - (a.fellAt ?? a.dead ?? -2)) / 0.46)
      : 1 - clamp((t - (a.riseAt ?? -2)) / 0.93);
    const duck = Math.max(a.duck * (1 - fall), Math.sin(fall * pi) * .8, .8 * +working * (1 - fall)),
      armLift = a.pose === 'wave',
      scan = a.pose === 'scan',
      checking = a.pose === 'map',
      talk = a.pose === 'radio',
      load = a.pose === 'load';
    const recoil = clamp(1 - (t - (a.lastShot ?? -2)) * 7);
    const delivering = ammoBox && load && !a.deck && !(a.reload > t) && a.hp > 0;
    if (ammoBox) {
      if (delivering) {
        ammoBox.position.set(.013, 1.096 + .044 * Math.sin(t * 4), -.385);
        ammoBox.rotation.y = 0;
      } else {
        ammoBox.position.set(-.275, .97, .164);
        ammoBox.rotation.y = -pi / 2;
      }
    }
    body.rotation.set(
      -1.47 * fall + (1 - fall) * (sit ? -.08 : -.19 * duck - .072 * drive - .08 * charge -
        .19 * vault - .14 * +working + .095 * shock),
      stride * 0.054,
      .036 * stride + (a.brace || 0) + .29 * Math.sin(fall * pi) + .13 * shock
    );
    body.position.y = sit ? (a.seated ? -.38 : -.155) :
      .119 * fall - .032 * Math.abs(stride) - .45 * duck + .008 * Math.sin(t * 2.8 + pace);
    body.position.z = .76 * fall;
    body.updateMatrix();
    foot.visible = !a.seated && !vault && fall < .45;
    head.rotation.set(
      1.25 * fall + (checking || a.pose === 'photo' ? -.41 : working ? -.38 : -.16 * duck) -
        .1 * shock + .055 * nerves,
      Math.sin(t * (a.seated ? 1.54 : .92) + pace) * (a.seated ? .98 : aim ? .035 : .18) +
        (a.deck ? .37 * Math.sin(t * .55 + pace) ** 7 : 0),
      Math.sin(t * 2.65 + pace) * .036 - .12 * shock
    );
    const offer = martin ? clamp((a.dinner - 5.6) / 1.2) * (1 - clamp((a.dinner - 9.4) / 1.2)) : 0;
    if (martin) {
      head.rotation.y = 0.07 + 0.34 * offer;
      head.rotation.x = -0.12 * (1 - offer);
      ration.scale.setScalar(clamp((a.dinner - 4.55) * 2, 0.001, 1));
      ration.rotation.y = -1.17;
      lid.rotation.x = -clamp((a.dinner - 5.18) * 1.15) * 2.4;
    }
    if (gun) {
      gun.visible = !operating && !delivering && !working && a.pose !== 'throw' && !scan && !checking &&
        !sit && !armLift && !talk && a.pose !== 'photo' && !a.wounded && !prone;
      if (gun.visible) {
        gun.pose({ time: t, kick: recoil, fire: Math.max(0, 3 * recoil - 2), ammo: a.clip });
        gun.position.set(.157, (aim ? 1.377 : 1.256) - .07 * duck, .08 + recoil * .059);
        gun.rotation.set(
          load ? (a.deck ? -.76 : -.42) : aim ? -body.rotation.x + (a.pitch || 0) + recoil * .045 :
            -.25 + stride * .054 - .25 * charge,
          aim ? .02 : .23,
          load ? -.78 + .16 * Math.sin(t * 7 + pace) : .09
        );
        gun.updateMatrix();
      }
    }
    for (let j = 0; j < 2; j++) {
      const side = j ? 1 : -1, { thigh, shin, boot } = legs[j], { upper, sleeve, hand } = arms[j];
      const step = Math.max(0, side * Math.cos(phase)) * drive;
      // The planted sole stays at ankle height above the same floor as the actor.
      hip.set(side * .124, .86, 0).applyMatrix4(body.matrix);
      const x = side * (.125 + .048 * duck + .084 * fall);
      const z = sit ? -.38 : side * stride * (.268 + .074 * charge) * (1 - .67 * duck) +
        side * duck * .18 + fall * .65;
      const terrain = a.deck || sit || vault ? 0 : clamp(ground(
        a.x + x * Math.cos(a.yaw) - z * Math.sin(a.yaw),
        a.z + z * Math.cos(a.yaw) + x * Math.sin(a.yaw)
      ) - ground(a.x, a.z), -.083, .083);
      boot.position.set(x, .099 + terrain + .145 * step + vault * (j ? .39 : .17) +
        (a.seated ? .044 : 0), z);
      boot.rotation.set(.36 * step + .92 * fall, -.11 * side, 0);
      knee.copy(hip).lerp(boot.position, .51);
      const flexion = Math.sqrt(Math.max(.002, .158 - .25 * hip.distanceToSquared(boot.position)));
      knee.z -= flexion * (1 - fall) + .14 * vault;
      knee.x += side * (.059 * duck + .073 * fall);
      knee.y = Math.max(.103, knee.y - .17 * fall);
      bone(thigh, hip, knee);
      bone(shin, knee, boot.position);

      // Solve both arms to the actual trigger and support contacts from the weapon rig.
      shoulder.set(side * width * .51, 1.36, 0);
      reach.set(side * .31, .815, -.17 - side * stride * .255);
      hand.rotation.set(0, 0, -.17 * side);
      if (gun?.visible) {
        reach.fromArray(gun.contacts[1 - j]).multiplyScalar(.001);
        reach.z += gun.mountOffset;
        reach.applyMatrix4(gun.matrix);
        if (load && !j) {
          const cycle = .5 + .5 * Math.sin(t * 5 + pace);
          reach.lerp(rest.set(.016, 1.014, -.276), cycle * .82);
        }
        hand.quaternion.copy(gun.quaternion);
      } else if (operating) {
        reach.set(side * .155, a.station ? 1.23 : 1.327, a.station ? -.145 : -.426);
        reach.sub(body.position).applyQuaternion(dummy.quaternion.copy(body.quaternion).invert());
      } else if (delivering) {
        reach.copy(ammoBox.position);
        reach.x += .207 * side;
      } else if (working) {
        reach.set(side * .105, .826 + .062 * Math.sin(8 * t + j), -.421 + .07 * Math.sin(t * 4 + j));
      } else if (scan || checking || a.pose === 'photo') {
        reach.set(side * .139, scan ? 1.513 : 1.229, -.4 + .01 * nerves);
      } else if (armLift && j) {
        reach.set(.428 + .142 * Math.sin(t * 6), 1.856, -.12);
      } else if (talk && !j) {
        reach.set(-.197, 1.469, -.107);
      } else if (a.pose === 'throw' && j) {
        const angle = 1.01 + (a.throwUntil - t) * 3;
        reach.set(.321, 1.36 - .58 * Math.cos(angle), -.55 * Math.sin(angle));
      } else if (martin) {
        reach.set(side * (.16 - .06 * offer), 1.033 + .11 * offer, -.407 - .218 * offer);
        if (!j) ration.position.copy(reach).add(rest.set(.095, .06, .026));
      } else if (sit) reach.set(side * .206, 1.044, -.375);
      if (fall > 0) reach.lerp(rest.set(.343 * side, 1.63 - .14 * side, -.184), fall);
      hand.position.copy(reach);
      elbow.copy(shoulder).lerp(reach, .51);
      direction.subVectors(reach, shoulder).normalize();
      bend.set(.46 * side, -1, .56);
      bend.addScaledVector(direction, -bend.dot(direction)).normalize();
      elbow.addScaledVector(bend, Math.sqrt(Math.max(.002, .112 - .25 * shoulder.distanceToSquared(reach))));
      bone(upper, shoulder, elbow);
      bone(sleeve, elbow, reach);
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
