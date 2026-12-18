import { transport } from './battlefield.js';
const T = THREE,
  PI = Math.PI,
  sides = [-1, 1];

function airlock(api, z = -106) {
  const { box, beam, assembly } = api.forge;
  box('night', 0, 4, z - 0.83, 14, 8, 0.4);
  box('coal', 0, 7.39, z, 14, 1.31, 2);
  for (const s of sides) box('coal', s * 5.88, 3.6, z, 2.24, 7.24, 2);
  const hatch = assembly(0, 0, 0, () => {
    box('iron', 0, 3.28, z + 1, 9.4, 6.56, 0.56);
    for (const s of sides) {
      for (let i = 0; i < 4; i++) box('steel', s * 2.2, 0.71 + i * 1.53, z + 1.5, 4.2, 1.45, 0.3);
      box('brass', s * 4.7, 3.23, z + 1.39, 0.31, 6.5, 0.43);
      box('gCool', s * 4.9, 3.3, z + 1.65, 0.11, 6.4, 0.1);
      beam('gold', s * 4.23, 5.81, z + 1.71, s * 2.35, 3.31, z + 1.71, 0.25, 0.12);
      beam('gold', s * 4.23, 0.81, z + 1.71, s * 2.35, 3.31, z + 1.71, 0.25, 0.12);
    }
  });
  box('gCool', 0, 6.67, z + 1.29, 9.9, 0.13, 0.31);
  api.anim.push((t, dt, p) => {
    hatch.position.y = -Math.min(1, (p.travel || 0) * 1.6) * 6.84;
  });
}

function hangar(api) {
  const { forge: f, arch, anim, root, fx } = api;
  const { box, ring, beam, tube, local, part, assembly } = f;
  // Low dais. Its top is exactly world zero.
  tube('night', 0, -0.225, 0, 5.4, 0.34, 5.4);
  tube('steel', 0, -0.08, 0, 4.86, 0.158, 4.86);
  ring('brass', 0, -0.007, 0, 4.48, 0.33, 0, PI / 2);
  ring('gGold', 0, -0.007, 0, 4.6, 0.32, 0, PI / 2);
  for (let i = 0; i < 32; i++) {
    const a = i * 0.19635;
    box(i % 4 ? 'gold' : 'gGold', 2.5 * Math.sin(a), -0.146, 2.5 * Math.cos(a), 0.094, 0.14, 0.27, a);
  }
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const z = 2 - i * 9;
      const x = s * (i === 0 ? 6.4 : 9.5);
      box('coal', x, 6.14, z, 1.44, 13, 2.1);
      box('steel', x, 4.84, z + 1.01, 0.48, 10.5, 0.43);
      box('brass', x, 1.1, z, 2.17, 2.51, 2.7);
      box('night', x, 1.1, z + 0.23, 2.23, 1.94, 2.72);
      box('gCool', x, 6.35, z + 1.27, 0.11, 6.07, 0.16);
      beam('steel', x, 8, z, s * 4.9, 13.46, z, 1.23, 1.27);
      box('gold', x, 8.5, z, 2.16, 0.32, 2.63);
      for (let j = 0; j < 3; j++) box('gGold', x + s * 1.2, 2.71 + j * 0.79, z, 1.7, 0.09, 0.31);
      if (i === 1 || i === 3) arch.pennant(s * 7.31, 6.54, z, 11.1, -s * 0.26);
      box('steel', 0, 13.64, z, 24, 0.89, 1.86);
      box('gWhite', 0, 13.15, z, 9.3, 0.14, 0.68);
    }
    for (let j = 0; j < 7; j++) {
      const z = -3 - j * 4.4;
      box('coal', s * 11.56, 4, z, 2.15, 9, 4.36);
      box('gHeat', s * 10.4, 3.68, z, 0.28, 0.25, 3.39);
      box('brass', s * 4, -0.267, z, 0.13, 0.07, 4.13);
      box('steel', s * 3.67, -0.27, z, 0.46, 0.06, 4.33);
      box('gGold', s * 3.65, -0.23, z, 0.11, 0.06, 1.4);
      box('gCool', s * 2.26, -0.218, z - 1, 0.29, 0.06, 0.22);
      fx.glow(s * 3.65, -0.213, z, 1.05, 3.81, 0xff770d, 0.85, -PI / 2);
    }
    local(s * 10, 1.08, -25, 0.3 + s * 0.48, () => transport(f, 1.28));
    // A freestanding maintenance arm with an articulated servo joint.
    const arm = assembly(s * 4.6, -0.3, -3.9, () => {
      tube('iron', 0, 0.51, 0, 1.62, 1);
      tube('gold', 0, 1.04, 0, 1.15, 0.21);
      beam('steel', 0, 1, 0, -s * 0.37, 3.42, -0.21, 0.61, 0.51);
      beam('brass', 0, 1, 0.34, -s * 0.37, 3.42, 0.1, 0.16, 0.11);
      tube('coal', -s * 0.38, 3.42, 0, 0.76, 0.68, 0.76, 0, PI / 2);
      beam('gold', -s * 0.38, 3.42, 0, -s * 1.67, 2.31, 0.11, 0.39, 0.37);
      box('iron', -s * 1.76, 2.14, 0.2, 0.44, 0.72, 0.59);
      box('gCool', -s * 1.77, 2.07, 0.52, 0.23, 0.14, 0.11);
      for (const k of sides) box('steel', -s * 1.76 + k * 0.21, 1.71, 0.23, 0.11, 0.48, 0.13, 0, 0, k * 0.25);
    });
    anim.push((t) => {
      arm.rotation.y = s * 0.51 * Math.sin(t * 0.73 + s);
    });
    fx.fire(s * 4.03, -0.56, -7.1, 0.69, true);
    // Volumetric shaft and source on the far roof.
    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.16, 3.25, 18, 20, 1, true),
      new T.MeshBasicMaterial({
        color: 0xc4dcff,
        transparent: true,
        opacity: 0.046,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      })
    );
    shaft.position.set(s * 6, 6.97, -9);
    root.add(shaft);
    anim.push((t) => {
      shaft.rotation.z = -s * (0.37 + 0.26 * Math.sin(t * 0.42 + s));
    });
    fx.glow(s * 6.1, 4, -31, 4, 4, 0xff9931, 0.75);
  }
  box('iron', 0, 14.72, -13, 24, 1.6, 45);
  box('coal', 0, 12.4, -34, 33, 6.8, 4);
  for (let j = -4; j <= 4; j++) {
    box('steel', j * 2.6, 11.42, -31.9, 0.54, 5.7, 0.91);
    box('gHeat', j * 2.6, 9.12, -31.33, 1.82, 0.21, 0.14);
  }
  const light = new T.PointLight(0xff6c23, 31, 9);
  light.position.set(-1.6, 2.4, -3.2);
  root.add(light);
  anim.push((t) => {
    light.intensity = 30 + Math.sin(t * 1.71) * 5;
  });
}

function landing(api) {
  const { root, forge: f, fx, anim, carrier, barricade, arch } = api;
  const { box, tube, beam, assembly, local } = f;
  for (const s of sides) {
    // The side walls match the collision shell. The aft camera has a clear opening.
    api.obstacle(s * 5.19, -0.28, 1, 10.44, 5.68);
    box('night', s * 5.19, 2.69, -0.28, 1, 5.82, 10.44);
    for (let j = 0; j < 6; j++) {
      const z = 4.11 - j * 1.81;
      box('steel', s * 4.65, 2.4, z, 0.36, 4.86, 0.27);
      beam('brass', s * 4.61, 3.93, z, s * 3.08, 5.43, z, 0.34);
      box('gRed', s * 4.41, 3.4, z, 0.16, 0.37, 0.29);
      box('gRed', s * 3.84, 0.051, z, 0.19, 0.072, 0.94);
      const handle = assembly(s * 2.13, 5.12, z, () => {
        box('gold', 0, -0.56, 0, 0.069, 1.16, 0.075);
        tube('coal', 0, -1.14, 0, 0.13, 0.68, 0.13, 0, 0, PI / 2);
      });
      anim.push((t) => {
        handle.rotation.x = 0.17 * Math.sin(4 * t + 0.45 * j);
      });
    }
    box('gRed', s * 2.81, 5.17, 0, 0.21, 0.17, 10.16);
    tube('steel', s * 4.42, 0.96, 0, 0.36, 10.56, 0.36, 0, PI / 2);
    tube('iron', s * 5.55, 2.4, 0.46, 2.41, 10, 2.41, 0, PI / 2);
    tube('gCool', s * 5.55, 2.4, -4.67, 1.8, 0.59, 1.8, 0, PI / 2);
    for (const z of [-21, -43, -66, -89]) {
      box('steel', s * 19.1, 3.25, z, 3.2, 6.5, 4.3);
      box('gGold', s * 19.1, 5.52, z, 3.3, 0.41, 4.51);
      box('coal', s * 19.1, 7.25, z, 3.86, 1.83, 5.04);
      arch.pennant(s * 18.94, 4.33, z + 2.72, 7.6, -s * 0.39);
      local(s * 25.3, 1.89, z - 5.52, s * 0.31, () => transport(f, 1.41));
    }
  }
  box('iron', 0, 5.59, 0.71, 10.94, 0.64, 12.51);
  // Pressure bulkhead behind the team for the reverse shot.
  box('coal', 0, 2.71, 7.16, 10.79, 5.68, 0.65);
  box('steel', 0, 2.56, 6.79, 4.41, 5.14, 0.37);
  box('night', 0, 2.61, 6.53, 0.091, 5.32, 0.17);
  for (const s of sides) {
    box('brass', s * 2.24, 2.57, 6.7, 0.23, 5.18, 0.43);
    box('gRed', s * 2.47, 2.57, 6.6, 0.108, 4.71, 0.19);
    box('gRed', s * 1.06, 3.16, 6.57, 1.54, 0.18, 0.27);
    for (let i = 0; i < 6; i++) box('iron', s * 3.62, 0.75 + i * 0.71, 6.74, 1.61, 0.31, 0.42);
  }
  const shuttle = assembly(-4, 22, -44, () => transport(f, 1.47));
  shuttle.rotation.y = 0.36;
  anim.push((t, dt, p) => {
    const land = p.landing ?? 1;
    shuttle.visible = land < 0.32;
    shuttle.position.set(-8 + land * 32, 28 - land * 26, -59 + land * 109);
    shuttle.rotation.z = -0.13 + 0.17 * Math.sin(land * 8);
    shuttle.rotation.x = -0.17 + land * 1.11;
  });
  const ramp = assembly(0, -0.13, -5.57, () => {
    box('iron', 0, 2.7, 0, 9.98, 5.61, 0.25);
    for (let j = -3; j <= 3; j++) box('steel', j * 1.4, 2.67, 0.16, 1.28, 5.41, 0.15);
    for (let j = -2; j <= 2; j++) box('gold', j * 1.41, 2.6, 0.26, 0.46, 2.71, 0.09, 0, 0, -0.52);
  });
  const light = new T.PointLight(0xff2814, 38, 9);
  light.position.set(0, 3.7, -2);
  root.add(light);
  anim.push((t, dt, p) => {
    const u = Math.max(0, Math.min(1, ((p.landing ?? 1) - 0.65) / 0.35));
    ramp.rotation.x = (-u * (2 - u) * PI) / 2;
    ramp.position.y = -0.13 - 0.21 * u;
    light.intensity = (1.2 - u) * 42 * (1 + 0.46 * Math.sin(t * 6));
  });
  for (const [x, z] of [
    [-10, -14],
    [8, -33],
    [-7, -43],
    [9, -73],
    [-9, -88],
  ])
    barricade(x, z, 5.12);
  carrier(-11, -64);
  carrier(11, -90, false);
  for (const z of [-22, -73]) {
    ringPath(f, z, 10.34);
    for (const s of sides) {
      box('white', s * 1.67, 0.019, z, 0.38, 0.024, 4.1);
      box('white', s * 0.79, 0.021, z, 1.58, 0.023, 0.34);
    }
  }
  fx.fire(18, 0.21, -40, 1.37);
  fx.fire(-15, 0.75, -25, 1.8);
  airlock(api);
}

function ringPath(f, z, size) {
  f.ring('brass', 0, 0.016, z, size, 0.47, 0, -PI / 2);
  f.ring('gold', 0, 0.018, z, size * 0.88, 0.52, 0, -PI / 2);
  for (const s of sides) f.box('brass', s * size * 0.31, 0.012, z, 0.16, 0.022, size * 0.46);
}

function avenue(api) {
  const { forge: f, fx, arch, carrier, barricade } = api;
  const { box, beam, part, tube } = f;
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      const z = 1 - i * 15;
      const h = 10 + api.rand() * 25;
      box('ash', s * 24, h * 0.5, z, 10.8, h, 14.43);
      for (let j = 0; j < Math.floor(h / 4); j++) {
        box('coal', s * 18.28, j * 4 + 2.32, z, 0.98, 3.21, 13.21);
        for (let k = -2; k <= 2; k++)
          box((k + j + i) % 5 ? 'night' : 'gHeat', s * 17.74, j * 4 + 2.19, z + k * 2.56, 0.13, 2.22, 1.44);
        box('stone', s * 18.13, j * 4 + 0.51, z, 1.57, 0.27, 14.61);
      }
      for (let j = 0; j < 4; j++)
        box(
          'basalt',
          s * 20,
          h + 0.71,
          z + j * 3.6 - 5.9,
          3.51,
          1 + api.rand() * 5,
          2.9,
          0,
          api.rand() * 0.76
        );
      if (i % 3 === 1) fx.fire(17.68 * s, 3.51, z, 2.5);
      if (i % 2 === 0) arch.pennant(s * 17.63, 8.61, z + 3.45, 10, -s * 1.4);
    }
    tube('rust', s * 17.86, 5.93, -50, 1.53, 114, 1.53, 0, PI / 2);
    tube('steel', s * 17.52, 4.61, -50, 0.74, 114, 0.74, 0, PI / 2);
    for (let z = 0; z >= -100; z -= 6) tube('coal', s * 17.84, 5.92, z, 1.76, 0.32, 1.76, 0, PI / 2);
    const x = s * 11.47;
    box('basalt', x, 9.1, -47, 14.95, 1.47, 6.58, 0, 0, s * 0.21);
    for (let j = -3; j <= 3; j++)
      beam('rust', s * 8, 9, -47 + j, s * (1 + api.rand() * 3.6), 6.1, -47 + j, 0.15);
    for (const z of [-44, -50]) beam('iron', s * 4.41, 9, z, s * 18, 11.76, z, 0.45);
    fx.fire(x, 10, -47, 2.66);
    for (const z of [-24, -63, -92]) {
      // A lowered brim of fractured asphalt around a blackened impact.
      tube('soot', s * 11.41, -0.07, z, 6.31, 0.17, 4.82);
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12;
        part(
          'lump',
          'basalt',
          s * 11.41 + Math.cos(a) * 3.09,
          0.03,
          z + Math.sin(a) * 2.32,
          0.68,
          0.4,
          0.65,
          a
        );
      }
    }
  }
  carrier(-8, -10);
  carrier(10, -36);
  carrier(-11, -57);
  for (const [x, z] of [
    [9, -14],
    [-7, -30],
    [8, -43],
    [7, -61],
  ])
    barricade(x, z, 5.47);
  for (let i = 0; i < 23; i++) box('gold', 0, 0.015, 4 - i * 4.85, 0.151, 0.026, 2.51);
  airlock(api);
}

function bridge(api) {
  const { forge: f, arch, anim, barricade, fx } = api;
  const { box, assembly, tube, beam, part } = f;
  for (const s of sides) {
    for (const z of [-12, -88]) {
      box('stone', s * 18.8, 4, z, 4.87, 57, 5.74);
      box('coal', s * 18.8, 31, z, 5.16, 2, 6);
      part('spike', 'brass', s * 18.8, 35.63, z, 3.51, 9.21, 3.51);
      arch.pennant(s * 18.65, 14.24, z + 3.14, 23, -s * 0.24);
      for (let k = 1; k <= 5; k++) {
        const span = z + (z === -12 ? -1 : 1) * k * 6.58;
        beam('iron', s * 17.29, 29.04, z, s * 16.7, 0.64, span, 0.22);
        box('brass', s * 16.7, 0.71, span, 0.68, 1.5, 0.96);
      }
    }
    for (let j = 0; j < 20; j++) {
      const z = 5.37 - j * 5.75;
      if (j === 9 || j === 13 || j === 17) continue;
      box('steel', 16.7 * s, 0.4, z, 0.94, 0.83, 5.67);
      box('brass', 16.7 * s, 0.89, z, 0.81, 0.11, 5.59);
      box('gCool', 16.13 * s, 0.49, z, 0.18, 0.16, 2.32);
    }
    for (let j = 0; j < 7; j++) {
      const z = -j * 17;
      tube('ash', s * 41, -32, z, 9.28, 41, 9.28);
      tube('iron', s * 41, -12, z, 9.89, 2.65, 9.89);
      tube('gHeat', s * 41, -11, z, 9.94, 0.42, 9.94);
      fx.fire(s * 41, -13, z, 1.7, true);
    }
  }
  for (const z of [-12, -88]) arch.ogive(0, 8, z, 18.18, 16.4, 1.06, 1.68, 'stone');
  for (const [x, z] of [
    [-10, -8],
    [7, -29],
    [-6, -41],
    [9, -58],
    [-10, -63],
  ])
    barricade(x, z, 5.57);
  const train = assembly(0, -5.88, -38, () => {
    for (let j = 0; j < 7; j++) {
      box('steel', -j * 8.32, 0, 0, 8.02, 3.11, 3.42);
      box('night', -j * 8.32, 0.56, 0, 7.78, 1.18, 3.56);
      for (let k = -2; k <= 2; k++) box('gGold', -j * 8.32 + k * 1.29, 0.56, 0, 0.81, 0.87, 3.68);
    }
  });
  box('iron', 0, -7.98, -38, 210, 1.53, 5.37);
  const beast = assembly(36, 10, -108, () => {
    part('lump', 'soot', 0, 2, 0, 13, 10, 29);
    for (const s of sides) {
      for (let j = 0; j < 5; j++) {
        part('spike', 'basalt', s * 6, 1, j * 5 - 11, 3, 15 + j, 4, 0, -0.68, -s * 0.87);
        part('spike', 'soot', s * 7, -3, j * 5 - 11, 3, 14, 4, 0, PI + 0.63, s * 0.51);
      }
      box('gRed', s * 3.47, 4.8, 10, 1.42, 0.86, 1.74);
    }
  });
  const slab = assembly(22, -0.8, -64, () => {
    box('basalt', 0, 0, 0, 10, 1.59, 16);
    box('iron', 2, 1, 0, 0.94, 1.52, 16);
    for (let i = 0; i < 8; i++) box('steel', 0, 1.23, i * 1.9 - 7.59, 8, 0.27, 1.73);
  });
  anim.push((t, dt, p) => {
    const u = p.collapse || 0;
    slab.position.y = -0.8 - u * u * 41;
    slab.rotation.z = -u * 1.6;
    train.position.x = ((t * 20) % 235) - 95;
    beast.position.x = 36 * Math.cos(t * 0.107);
    beast.position.y = 9 + 3 * Math.sin(t * 0.38);
  });
  airlock(api);
}

function machine(api) {
  const { forge: f, arch, fx, anim, fill, key, barricade, pillar, root } = api;
  const { box, beam, ring, tube, part, assembly } = f;
  box('iron', 0, 20, -48, 46, 3.3, 127);
  box('steel', 0, 8.94, -109, 46, 21, 1.65);
  for (const side of sides) {
    for (let j = 0; j < 4; j++) tube('brass', side * (6 + 3.4 * j), 8.6, -107.6, 1.76, 21, 1.76);
    arch.pennant(side * 10, 9, -106.31, 14.68);
  }
  for (const s of sides) {
    box('night', s * 21.9, 8, -48, 3.9, 22, 129);
    for (let j = 0; j < 10; j++) {
      const z = 3 - j * 12;
      box('steel', s * 19.43, 8, z, 3.09, 19, 2.79);
      box('brass', s * 19.43, 2, z, 4.08, 4, 3.63);
      box('iron', s * 19.43, 1.89, z, 4.25, 3.11, 3.75);
      beam('coal', s * 17.91, 10, z, s * 10.68, 18.2, z, 2.58, 2.4);
      box('gGold', s * 17.8, 6.6, z, 0.35, 7.1, 0.4);
      box('coal', 0, 17.56, z, 34, 1.48, 2.45);
      box('gHeat', 0, 16.78, z, 13.26, 0.11, 0.34);
      if (j % 2 === 0) arch.pennant(s * 16.81, 9.55, z + 1.53, 11.93, -s * 1.29);
    }
    for (let i = 0; i < 3; i++)
      tube(i % 2 ? 'brass' : 'steel', s * (7.73 + i * 1.8), 15.18, -49, 1.44, 114, 1.44, 0, PI / 2);
    for (const z of [-23, -58, -89]) fx.fire(s * 16.19, 0.24, z, 1.04, true);
  }
  const panels = [];
  for (let i = 0; i < 3; i++) {
    const s = i === 1 ? 1 : -1,
      z = -20 - 30 * i,
      x = s * 16.73;
    // Coils beyond the playable edge leave the entire transverse route open.
    tube('iron', s * 19.22, 7.4, z, 5.98, 14.8);
    for (let j = 0; j < 7; j++) {
      tube('brass', s * 19.22, j * 1.8 + 1, z, 6.39, 0.54);
      tube('gHeat', s * 19.22, j * 1.8 + 1.57, z, 6.25, 0.26);
    }
    const gear = assembly(s * 13.14, 9.32, z - 4.5, () => {
      ring('gold', 0, 0, 0, 8.97, 10.75);
      ring('steel', 0, 0, 0, 6.79, 13);
      tube('brass', 0, 0, 0, 2.07, 1.34, 2.07, 0, PI / 2);
      for (let j = 0; j < 22; j++) {
        const a = (PI * j) / 11;
        box('brass', 4.58 * Math.cos(a), 4.58 * Math.sin(a), 0, 1.04, 0.71, 1.09, 0, 0, a);
        if (j % 2 === 0) beam('steel', 0, 0, 0, 4 * Math.cos(a), 4 * Math.sin(a), 0, 0.47, 0.77);
      }
    });
    const mat = new T.MeshBasicMaterial({ color: 0xff4a17 });
    const lamp = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 13, 8), mat);
    lamp.position.set(x, 9, z);
    root.add(lamp);
    const point = new T.PointLight(0x62d5ff, 0, 22);
    point.position.set(x * 0.68, 4.78, z);
    root.add(point);
    panels.push({ lamp, point, gear, s });
    ringPath(f, z, 8.7);
  }
  for (const [x, z] of [
    [7, -11],
    [-9, -30],
    [8, -39],
    [-8, -56],
    [9, -64],
    [-7, -74],
    [10, -89],
  ])
    barricade(x, z, 6.3, 1.39);
  for (const [x, z] of [
    [-10, -9],
    [9, -30],
    [-10, -41],
    [10, -58],
    [-9, -69],
    [8, -87],
  ])
    pillar(x, z, 15.72);
  anim.push((t, dt, p) => {
    const count = p.power || 0;
    fill.intensity = 1.03 + 0.29 * count;
    key.intensity = 1.37 + 0.25 * count;
    for (let i = 0; i < panels.length; i++) {
      const { lamp, point, gear, s } = panels[i],
        on = count > i;
      gear.rotation.z += dt * s * (on ? 0.61 : 0.11);
      lamp.material.color.set(on ? 0x75eaff : 0xff5120).multiplyScalar(on ? 2.03 : 1.15);
      point.intensity = on ? 117 + Math.cos(t * 7.5) * 4 : 0;
    }
  });
  airlock(api);
}

function battery(api, x, z, final = false) {
  const { forge: f, anim } = api;
  const { box, tube, assembly } = f;
  tube('coal', x, 1.7, z, 8.14, 4.4);
  tube('brass', x, 3.61, z, 8.3, 0.49);
  const rack = assembly(x, 5.54, z, () => {
    box('steel', 0, 0, 0, 5.42, 3.75, 7.6);
    for (const s of sides) {
      box('coal', s * 2.89, 0, 0, 1.66, 4.22, 7.08);
      tube('iron', s * 1.5, 0, -7.34, 1.71, 10.67, 1.71, 0, PI / 2);
      for (let i = 0; i < 5; i++) tube('steel', s * 1.5, 0, -5.49 - i * 1.68, 1.92, 0.4, 1.92, 0, PI / 2);
      tube('gCool', s * 1.5, 0, -12.67, 1.19, 0.43, 1.19, 0, PI / 2);
    }
  });
  const shot = assembly(x, 5.54, z, () => {
    for (const s of sides) tube('gCool', s * 1.5, 0, -58, 0.66, 92, 0.66, 0, PI / 2);
  });
  anim.push((t, dt, p) => {
    const u = p.finale || 0;
    rack.rotation.x = final ? 0.13 + Math.min(1, u * 2.11) * 0.89 : 0.49 + Math.sin(t * 0.4) * 0.15;
    rack.rotation.y = Math.sign(x) * (0.34 + 0.12 * Math.sin(t * 0.62 + z));
    shot.rotation.copy(rack.rotation);
    shot.visible = final ? u > 0.48 && u < 0.85 : Math.sin(t * 3 + z) > 0.972;
  });
}
function bastion(api) {
  const { forge: f, carrier, barricade, arch, anim, fx } = api;
  const { box, assembly, beam } = f;
  for (const s of sides) {
    for (let i = 0; i < 7; i++) {
      const z = -i * 15;
      box('basalt', s * 20.1, 1.6, z, 6.6, 3.2, 13.92);
      box('steel', s * 19.2, 3.3, z, 5.5, 0.52, 14.2);
      if (i % 2 === 0) battery(api, s * 21.5, z);
      else arch.pennant(s * 17.31, 2.44, z + 5, 4.52, -s * 0.5);
    }
    const wall = assembly(s * 23, 4, -64, () => {
      box('stone', 0, 6, 0, 7, 12, 8);
      for (let i = -1; i <= 1; i++) box('coal', 0, 13.11, 3 * i, 7, 3.12, 1.88);
      beam('iron', 0, 10, 0, -s * 3, 15, 2, 0.72);
    });
    anim.push((t, dt, p) => {
      const u = Math.max(0, ((p.defense || 0) - 0.38) * 2.4);
      wall.rotation.z = -s * u;
      wall.position.y = 4 - 7 * u;
    });
    fx.fire(s * 18.21, 3.6, -64, 2.27);
  }
  for (const [x, z] of [
    [-8, -11],
    [8, -28],
    [-9, -41],
    [10, -58],
    [-9, -74],
    [8, -88],
  ])
    barricade(x, z, 6.61);
  carrier(9, -12, false);
  carrier(-10, -59);
  carrier(-9, -90, false);
  ringPath(f, -50, 14.36);
  airlock(api);
}
function reactor(api) {
  const { forge: f, fx, barricade, anim, sky, fill } = api;
  const { box, tube, part, ring, assembly } = f;
  ringPath(f, -82, 28.61);
  ringPath(f, -82, 12.4);
  for (let j = 0; j < 24; j++) {
    const a = (j * PI) / 12;
    box(
      j % 3 === 0 ? 'gCool' : 'brass',
      12.87 * Math.sin(a),
      0.027,
      -82 + 12.87 * Math.cos(a),
      0.38,
      0.053,
      1.91,
      a
    );
  }
  for (const s of sides) {
    for (const z of [-9, -33, -62, -99]) {
      battery(api, s * 22.13, z, true);
      tube('basalt', s * 22.13, -18, z, 9.1, 36.14);
      fx.fire(s * 26, -1.3, z - 4, 1.74);
    }
    for (const z of [-21, -47, -79, -91]) {
      const tower = assembly(s * 20.31, 0, z, () => {
        tube('coal', 0, 4.39, 0, 4.95, 9.7);
        for (let j = 0; j < 6; j++) tube('gCool', 0, j * 1.08 + 2.39, 0, 5.07, 0.22);
        part('spike', 'gold', 0, 12.4, 0, 4.72, 7.56, 4.72);
        tube('gCool', 0, 24, 0, 0.31, 18);
      });
      anim.push((t, dt, p) => {
        const down = (p.phase >= 2 && z === -79) || (p.phase >= 3 && z === -91);
        tower.rotation.z += (down ? -s * 1.55 - tower.rotation.z : -tower.rotation.z) * Math.min(1, dt * 2.8);
      });
    }
  }
  for (const [x, z] of [
    [-9, -13],
    [9, -29],
    [-7, -43],
    [9, -57],
  ])
    barricade(x, z, 5.74);
  const generator = assembly(0, 7, -110, () => {
    ring('brass', 0, 0, 0, 19, 27);
    ring('steel', 0, 0, 0, 16, 23);
    ring('gCool', 0, 0, 0, 14, 13);
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6;
      box('brass', Math.sin(a) * 7, Math.cos(a) * 7, 0, 0.91, 4.32, 1.07, 0, 0, -a);
      box('gCool', Math.sin(a) * 8, Math.cos(a) * 8, 0.75, 0.26, 1.75, 0.31, 0, 0, -a);
    }
  });
  const core = assembly(0, 7, -109.91, () => {
    part('lump', 'gCool', 0, 0, 0, 3.79, 3.79, 3.79);
    for (let i = 0; i < 3; i++) ring('gold', 0, 0, 0, 7.5 + i, 8, i * 0.9, 0.41 * i);
  });
  anim.push((t, dt, p) => {
    const u = p.finale || 0;
    generator.rotation.z = t * 0.12 + u * 3;
    core.rotation.set(t * 0.29, t * 0.45, u * 4);
    sky.material.uniforms.burst.value = Math.sin(u * PI) ** 4;
    fill.intensity = 1.38 + Math.sin(u * PI) * 1.57;
  });
}

export function locations(api) {
  const location = [hangar, landing, null, avenue, bridge, machine, bastion, reactor][api.chapter + 1];
  if (location) location(api);
}
