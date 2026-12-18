// Distant troops, engines and tracer salvos have no gameplay hitboxes.
const T = THREE,
  PI = Math.PI,
  sides = [-1, 1];
export function transport(f, scale = 1, capital = false) {
  const { box, tube, beam, part, local } = f;
  local(
    0,
    0,
    0,
    0,
    () => {
      box('coal', 0, 0, 0, 3.3, 1.8, 9);
      box('steel', 0, 0.75, 0.9, 2.74, 1.32, 6.82);
      box('night', 0, 0.85, 3.73, 2.95, 0.65, 1.96, 0, 0.29);
      box('steel', 0, -0.41, 4.41, 3.3, 1.19, 1.7, 0, 0.39);
      for (const s of sides) {
        box('coal', s * 3, 0.16, -0.93, 5.8, 0.44, 2.32, s * 0.32);
        box('brass', s * 4.59, 0.17, -1.58, 0.53, 0.51, 2.27, s * 0.32);
        tube('iron', s * 2.52, 0, -1.6, 1.86, 5.37, 1.86, 0, PI / 2);
        tube('gold', s * 2.52, 0, -3.71, 1.92, 0.38, 1.92, 0, PI / 2);
        tube('gCool', s * 2.52, 0, -4.37, 1.38, 0.43, 1.38, 0, PI / 2);
        box('steel', s * 2.4, 1.23, -3.17, 0.39, 2.44, 1.36, 0, -0.3, -s * 0.25);
        box('gRed', s * 5.55, 0.11, -1.82, 0.3, 0.37, 0.65);
        for (let i = 0; i < 5; i++) box('gGold', s * 1.69, 0.12, 3.51 - i * 0.75, 0.13, 0.186, 0.31);
      }
      if (capital) {
        box('coal', 0, 0, 7, 3.44, 2.52, 14);
        box('coal', 0, -0.55, 13.74, 3.01, 1.86, 2.67, 0, 0.44);
        for (let j = 0; j < 8; j++) {
          box('brass', 0, 0, 2 + j * 1.48, 3.56, 2.68, 0.25);
          box('gGold', 0, 0.6, 2.69 + j * 1.48, 3.5, 0.21, 0.67);
        }
        box('iron', 0, 2.02, 3, 2.35, 2.4, 2.23);
        box('gold', 0, 3.26, 3, 2.93, 0.44, 2.25);
        box('gRed', 0, -1.26, 12, 1.15, 0.13, 0.36);
      }
    },
    scale
  );
}

function walker(api) {
  const { forge: f, anim, chapter } = api;
  const { box, beam, assembly } = f;
  const cathedral = chapter === 1;
  const legs = [];
  const body = assembly(0, 0, 0, () => {
    box('iron', 0, 12, 0, 8, 4.6, 12);
    box('steel', 0, 15, 1, 6.5, 5.4, 6.21);
    box('coal', 0, 15, 5.16, 8.16, 4.42, 3.96, 0.0, 0.26);
    box('gHeat', 0, 15.6, 6.96, 5.6, 0.42, 0.42);
    box('gold', 0, 15.03, 7.04, 1.28, 2.56, 0.41);
    box('night', 0, 15.03, 7.39, 0.81, 1.63, 0.31);
    box('gRed', 0, 15.03, 7.62, 0.34, 0.86, 0.19);
    for (let i = -3; i <= 3; i++) box('steel', i * 0.79, 13.5, 6.58, 0.41, 1.13, 0.6, 0, 0.32);
    for (let j = -1; j <= 1; j++) {
      box('steel', 0, 18.24, j * 1.52, 4.11, 0.78, 1.29);
      box('gGold', 0, 18.68, j * 1.52, 3.24, 0.16, 0.4);
    }
    api.arch.pennant(0, 9.34, 6.74, 6.74);
    for (const s of sides) {
      box('brass', s * 3.6, 12.4, 4.75, 0.78, 6.75, 1.5);
      box('night', s * 3.57, 17.2, -3.1, 1.32, 8.2, 1.54);
      box('gRed', s * 3.57, 21.2, -3.1, 1.42, 0.33, 1.69);
      box('coal', s * 5.23, 13.9, 0.38, 3.44, 4.94, 10.21);
      box('gGold', s * 5.23, 14.32, 5.62, 2.52, 0.2, 0.13);
      box('brass', s * 6.87, 14.27, 0.11, 0.71, 4.32, 1.3);
      box('brass', s * 6.87, 14.27, -3.28, 0.71, 4.32, 0.68);
      for (let j = 0; j < 7; j++)
        box('steel', s * 6.9, 14.89, j * 0.46 + 1.26, 0.53, 1.51, 0.31, 0.09, 0, s * 0.17);
      for (let k = 0; k < 5; k++) box('steel', s * 3.57, 18.5 + k * 0.51, -3.1, 1.52, 0.19, 1.74);
      for (let i = 0; i < 3; i++) {
        box('brass', s * 5.3, 12.7 + i * 0.54, 12.18, 0.85, 0.57, 0.81);
        box('gHeat', s * 5.3, 12.7 + i * 0.54, 13.24, 0.33, 0.24, 0.14);
      }
      for (let i = 0; i < 3; i++) box('iron', s * 5.3, 12.7 + i * 0.54, 8.6, 0.71, 0.51, 9.22);
      for (let j = 0; j < 2; j++) {
        const leg = assembly(s * 3.72, 11.1, j * 7.19 - 4.12, () => {
          beam('steel', 0, 0, 0, s * 2.3, -4.37, 1.73, 2.51, 2.14);
          beam('iron', s * 2.3, -4.37, 1.73, s * 2.75, -10, -1.76, 2.09, 2.73);
          box('brass', s * 2.3, -4.37, 1.73, 2.75, 1.23, 2.77);
          box('gGold', s * 2.3, -4.37, 3.16, 1.81, 0.21, 0.21);
          beam('brass', s * 1.54, -4.37, 3.11, s * 2.29, -9.71, 0.36, 0.34);
          beam('steel', s * 3.1, -4.37, 3.11, s * 3.31, -9.71, 0.36, 0.43);
          for (let n = -1; n <= 1; n++) box('steel', s * 2.75 + n, -10.48, 1.85, 0.78, 1.44, 1.42, 0, 0.26);
          box('coal', s * 2.75, -10.32, -1.12, 3.75, 1.68, 4.97);
        });
        legs.push({ leg, offset: (j + (s === 1 ? 1 : 0)) * PI });
      }
    }
  });
  const scale = cathedral ? 1.54 : 1.75;
  body.scale.setScalar(scale);
  body.position.set(cathedral ? -46 : 0, 0, cathedral ? -45 : -129);
  body.rotation.y = cathedral ? 0 : -PI / 2;
  anim.push((t) => {
    const step = t * 1.27,
      delta = ((t * 2.1 + 34) % 151) - 75;
    body.position.y = 0.38 * Math.sin(step * 2);
    if (cathedral) body.position.z = -45 + delta;
    else body.position.x = -delta;
    for (const { leg, offset } of legs) {
      leg.rotation.x = 0.16 * Math.sin(step + offset);
      leg.position.y = 11.1 + Math.max(0, Math.cos(step + offset)) * 0.89;
    }
  });
}

function brigades(api) {
  const { forge: f, chapter, anim } = api;
  const { assembly, box, local } = f;
  const deck = chapter === -1 ? -0.31 : chapter === 3 ? -9 : 0;
  for (const s of sides) {
    const xpos = chapter === -1 ? s * 6.9 : s * 27;
    const zpos = chapter === -1 ? -14 : chapter === 1 ? -45 : -70;
    if (chapter !== -1) box('basalt', xpos, deck - 0.72, zpos, 16, 1.44, 56);
    const army = assembly(xpos, deck, zpos, () => {
      const width = chapter === -1 ? 4 : 6 + api.level;
      const count = chapter === -1 ? 32 : width * (8 + api.level);
      for (let i = 0; i < count; i++) {
        const x = ((i % width) - (width - 1) * 0.5) * 1.3,
          z = -Math.floor(i / width) * 1.78;
        local(x, 0, z, s * 0.33 + PI, () => {
          box(s === 1 ? 'blue' : 'coal', 0, 1.09, 0, 0.61, 0.71, 0.41);
          box('steel', 0, 1.61, 0, 0.42, 0.42, 0.44);
          box('gGold', 0, 1.6, 0.22, 0.31, 0.075, 0.08);
          box('iron', 0.22, 1.19, 0.44, 0.22, 0.21, 1.11);
          for (const k of sides) box('coal', k * 0.18, 0.38, k * 0.12, 0.22, 0.77, 0.27, 0, k * 0.29);
        });
      }
    });
    anim.push((t) => {
      army.position.z = zpos + Math.sin(t * 0.23) * 5;
      army.position.y = deck + Math.abs(Math.cos(t * 5.4)) * 0.08;
    });
  }
}

function wreck(api) {
  const { forge: f, anim, fx, chapter, root } = api;
  const s = chapter % 2 ? 1 : -1,
    z = chapter === 3 ? -67 : -95;
  const carrier = f.assembly(0, 0, 0, () => transport(f, 1.46));
  const burst = new T.PointLight(0xff6931, 0, 19);
  root.add(burst);
  anim.push((t) => {
    const age = (t + chapter * 2.6) % 40;
    carrier.visible = age < 6;
    carrier.position.set(s * (42 - age * 3), 35 - age ** 2 * 1.66, z + age * 3.7);
    carrier.rotation.set(0.36 + age * 0.21, -s * 0.54, s * age * 0.79);
    burst.position.set(s * 28, 3.3, z + 17.51);
    burst.intensity = age >= 4.42 && age < 5.72 ? 315 * (5.72 - age) : 0;
  });
  fx.fire(s * 28, 0, z + 17.51, 2.42);
}

export function battlefield(api) {
  const { root, chapter, level, forge: f, rand, anim } = api;
  if (chapter === 4) return;
  const menu = chapter === -1;
  if (menu) {
    const escort = f.assembly(-4, 5.64, -41, () => transport(f, 0.69));
    escort.rotation.y = 1.93;
    anim.push((t) => {
      escort.position.set(
        -4.9 + 2.3 * Math.sin(t * 0.21),
        5.6 + Math.cos(t * 0.51) * 0.55,
        -41 + Math.cos(t * 0.28) * 2.7
      );
      escort.rotation.z = -0.15 + 0.09 * Math.cos(t * 0.49);
    });
    api.fx.glow(-3, 3.8, -58, 22, 15, 0xff6721, 0.93);
  }
  if (chapter === 1 || chapter === 5) walker(api);
  if (level > 0 && [0, 3, 5].includes(chapter)) wreck(api);
  if (chapter !== 6) brigades(api);
  if (!menu) salvos(api);
  // The two lines of ships move across one another over the city.
  for (let i = 0; i < (menu ? 2 : 3); i++) {
    const big = i === 0;
    const flotilla = f.assembly(0, 0, 0, () => {
      for (let j = 0; j < (big ? 2 : 3); j++) {
        f.local(j * 4 + (j % 2) * 8, j * 2.8, -j * (big ? 27 : 11), 0, () =>
          transport(f, big ? (menu ? 1.56 : 2.31) : 0.67, big)
        );
      }
    });
    flotilla.rotation.set(0, i % 2 ? 1.31 : -1.18, big ? -0.11 : 0.19);
    anim.push((t, dt, p) => {
      const cycle = big ? 1.34 : 16.5;
      const x =
        (i % 2 ? 1 : -1) *
        (((t * cycle + [106 + chapter * 7, 69 + chapter * 14, 81 + chapter * 13][i]) % 227) - 113);
      flotilla.position.set(
        x,
        (menu
          ? big
            ? 11
            : 4.6
          : big
            ? chapter === 1
              ? 64
              : chapter === 5
                ? 49
                : 38
            : (chapter === 1 || chapter === 2 ? 38 : 12) + i * 3) +
          Math.sin(t * (big ? 0.13 : 0.8) + i) * 1.42 +
          (p.finale || 0) * 30,
        menu ? -55 - i * 13 : big ? -136 : i === 1 ? -76 : -31
      );
    });
  }
  const bullets = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({ fog: false }),
    menu ? 16 : 32 + 12 * level
  );
  const streaks = [],
    obj = new T.Object3D(),
    tint = new T.Color();
  bullets.frustumCulled = false;
  root.add(bullets);
  for (let i = 0; i < bullets.count; i++) {
    const a = rand() - 0.5;
    const x = rand() * 125 - 62;
    const h = rand() * (menu ? 26 : 29) + 6;
    const z = -30 - rand() * 98;
    bullets.setColorAt(i, tint.set(i % 3 ? 0xff8036 : 0x70e1ff).multiplyScalar(3.8));
    streaks.push({
      x,
      h,
      z,
      speed: rand() + 0.38,
      angle: a * 2.34,
      seed: rand(),
      length: 1.4 + rand() * 3.66,
    });
  }
  anim.push((t) => {
    for (let i = 0; i < streaks.length; i++) {
      const { x, h, z, speed, angle, seed, length } = streaks[i];
      const u = (seed + t * speed) % 1;
      obj.position.set(
        x - (u - 0.5) * 43 * Math.sin(angle),
        Math.max(5.75, h + (u - 0.5) * 31 * Math.cos(angle)),
        z
      );
      obj.scale.set(0.06, u < 0.73 ? length : 0.001, 0.06);
      obj.rotation.z = angle;
      obj.updateMatrix();
      bullets.setMatrixAt(i, obj.matrix);
    }
    bullets.instanceMatrix.needsUpdate = true;
  });
}

// Counter-battery fire behind the playable district. Each gun owns an arc,
// a trail and a delayed incandescent plume at the opposite bank.
function salvos({ root, forge: f, chapter, level, anim, rand }) {
  const batteries = [],
    count = level * 2 + 4;
  const sparks = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({
      fog: true,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
    count * 8
  );
  const colour = new T.Color(),
    o = new T.Object3D();
  sparks.frustumCulled = false;
  root.add(sparks);
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1,
      deck = 4 + rand() * 7;
    const x = side * (26 + rand() * 15),
      z = -28 - (i / count) * 88;
    const finish = -side * (22 + rand() * 12),
      endZ = z - 11 - rand() * 12;
    const height = (chapter === 1 ? 27 : 14) + rand() * 14;
    const gun = f.assembly(x, deck, z, () => {
      f.tube('iron', 0, 0.55, 0, 4.25, 1.1);
      f.box('coal', 0, 1.51, 0, 3.12, 1.73, 3.61);
      for (const j of [-1, 1]) {
        f.beam('steel', 0, 1.9, j * 0.89, -side * 4.3, 5.2, j * 0.89 - 0.93, 0.5, 0.5);
        f.box('gHeat', -side * 4.3, 5.2, j * 0.89 - 0.93, 0.54, 0.52, 0.61);
      }
    });
    f.box('basalt', x, deck * 0.5 - 1, z, 7, deck + 2, 7);
    f.box('steel', x, deck - 0.25, z, 7.4, 0.5, 7.5);
    batteries.push({
      x: x - side * 4.3,
      y: deck + 5.2,
      z: z - 0.93,
      finish,
      endZ,
      side,
      height,
      gun,
      deck,
      delay: rand() * 4,
      period: 3.7 + rand() * 3.1,
    });
    for (let j = 0; j < 8; j++)
      sparks.setColorAt(
        i * 8 + j,
        colour.set(j > 4 ? 0xff4a14 : side === 1 ? 0x80cfff : 0xffb851).multiplyScalar(3.4)
      );
  }
  function point(i, x, y, z, r) {
    o.position.set(x, y, z);
    o.scale.setScalar(Math.max(0.0001, r));
    o.updateMatrix();
    sparks.setMatrixAt(i, o.matrix);
  }
  anim.push((t) => {
    batteries.forEach(({ x, y, z, finish, endZ, height, gun, deck, delay, period }, i) => {
      const age = (t + delay) % period;
      gun.position.y = deck - 0.37 * Math.max(0, 1 - age * 2);
      for (let j = 0; j < 5; j++) {
        const u = (age - j * 0.019) / 1.69;
        point(
          i * 8 + j,
          x + (finish - x) * u,
          y + (6 - y) * u + 4 * height * u * (1 - u),
          z + (endZ - z) * u,
          u >= 0 && u <= 1 ? 0.27 - j * 0.042 : 0
        );
      }
      point(i * 8 + 5, x, y, z, Math.max(0, 1 - age * 4) * 2.33);
      const hit = age - 1.69,
        flare = hit <= 0 ? 0 : Math.max(0, 1 - hit * 1.75);
      point(i * 8 + 6, finish, 6 + hit * 6, endZ, 3.28 * flare);
      point(i * 8 + 7, finish - 1.15, 6 + hit * 13, endZ + 0.71, 2.32 * flare);
    });
    sparks.instanceMatrix.needsUpdate = true;
  });
}
