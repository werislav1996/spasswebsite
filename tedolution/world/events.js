// Only the mission changes a stage. These visual events can be reconstructed
// from any checkpoint and do not mutate the navigation or combat geometry.
const T = THREE;
const PI = Math.PI;
export function stageEvents({ chapter, forge: f, anim, root }) {
  const { box, ring, beam, tube, assembly, part } = f;
  if (chapter < 0 || chapter === 4) return;
  const tasks = [];
  const effect = (stage, fn) => tasks.push({ stage, fn, amount: 0 });
  if (chapter === 0) {
    const beacon = assembly(6, 0, -20, () => {
      tube('gCool', 0, 15, 0, 0.09, 30);
      for (let i = 0; i < 3; i++) ring('gCool', 0, 2.3 + i * 0.4, 0, 1.51 - i * 0.38, 0.72, 0, PI / 2);
      for (const s of [-1, 1]) box('gGold', s * 0.66, 0.51, 0, 0.11, 0.93, 0.11);
    });
    effect(2, (v, t) => {
      beacon.visible = v > 0.01;
      beacon.scale.y = v;
      beacon.position.y = 0.1 * Math.sin(t * 4);
    });
  } else if (chapter === 1) {
    // The west shutter drops between the two transept arches.
    const shutter = assembly(-17.5, 0, -20, () => {
      box('iron', 0, 4, 0, 0.68, 8, 9.5);
      for (let i = -4; i <= 4; i++) box('steel', 0.34, 4, i, 0.13, 7.91, 0.21);
      for (let i = 0; i < 4; i++) box('brass', 0.36, i * 2 + 0.59, 0, 0.18, 0.24, 9.75);
      ring('gold', 0.59, 4.1, 0, 4.37, 5, PI / 2);
      box('gGold', 0.71, 4.1, 0, 0.13, 3.4, 0.12);
      box('gGold', 0.71, 4.6, 0, 0.13, 0.12, 2);
    });
    effect(2, (v) => {
      shutter.position.y = (1 - v * v) * 8;
    });
  } else if (chapter === 2) {
    // Split the overhead barrier into two counterweighted hinged sections.
    const pieces = [];
    for (const s of [-1, 1]) {
      const piece = assembly(s * 17.2, 5.31, -26, () => {
        box('coal', -s * 8.57, 0, 0, 17.14, 1.92, 0.92);
        for (let i = 0; i < 11; i++) {
          box('gold', -s * (0.81 + i * 1.52), 0, 0.51, 0.58, 1.64, 0.1, 0, 0, -s * 0.61);
          box('gRed', -s * (0.81 + i * 1.52), -0.92, 0.53, 0.67, 0.17, 0.12);
        }
        box('gRed', -s * 8.57, -1.18, 0, 17.14, 0.13, 0.13);
      });
      pieces.push({ piece, s });
      box('steel', s * 17.2, 2.97, -26, 1.02, 5.94, 1.19);
    }
    const debris = assembly(0, 5, -26, () => {
      for (let i = 0; i < 21; i++) {
        const a = (i * PI) / 10.5;
        part(
          'lump',
          i % 2 ? 'gGold' : 'gHeat',
          Math.sin(a),
          Math.cos(a),
          Math.sin(i * 13),
          0.068,
          0.12,
          0.046,
          a
        );
      }
    });
    const flash = new T.PointLight(0xff6329, 0, 18);
    flash.position.set(0, 4.18, -25.7);
    root.add(flash);
    effect(2, (v) => {
      for (const { piece, s } of pieces) piece.rotation.z = -s * 1.44 * Math.sqrt(v);
      debris.visible = v > 0.001 && v < 1;
      debris.scale.setScalar(1 + v * 6.23);
      debris.position.y = 5 - v * v * 3;
      flash.intensity = 390 * Math.sin(PI * v) ** 5;
    });
  } else if (chapter === 3) {
    const link = assembly(-6, 0.045, -20, () => {
      for (let i = 0; i < 3; i++) ring('gCool', 0, 0.027 + i * 0.006, 0, 1.61 + i * 0.57, 0.5, 0, PI / 2);
      box('gCool', -5.2, 0.011, 0, 10.41, 0.025, 0.17);
    });
    const piston = assembly(-16.77, 0, -20, () => {
      tube('steel', 0, 1.11, 0, 1.48, 2.22);
      tube('gold', 0, 2.26, 0, 1.73, 0.39);
      tube('gCool', 0, 2.53, 0, 0.94, 0.21);
    });
    effect(2, (v) => {
      link.visible = v > 0.45;
      piston.position.y = -1.75 * v;
    });
  } else if (chapter === 5) {
    const gunlines = assembly(0, 0, 0, () => {
      for (const s of [-1, 1]) {
        box('gGold', s * 13, 0.04, -50, 0.073, 0.06, 91);
        box('gGold', s * 6.5, 0.04, -20, 13, 0.06, 0.073);
      }
    });
    const release = assembly(0, 0, 0, () => {
      for (const s of [-1, 1]) {
        box('gCool', s * 6.5, 0.04, -50, 13, 0.06, 0.13);
        for (let i = 0; i < 9; i++)
          beam('gCool', s * 12.8, 0.054, -11 * i, s * 14, 0.054, -11 * i, 0.14, 0.08);
      }
    });
    effect(2, (v) => {
      gunlines.visible = v > 0.14;
    });
    effect(4, (v) => {
      release.visible = v > 0.14;
    });
  }
  if (chapter === 6) {
    // Mechanical locks retract independently and leave a lit trace back to
    // the console. Their positions come directly from the two mission beats.
    for (const s of [-1, 1]) {
      const z = s < 0 ? -20 : -50,
        x = s < 0 ? -7 : 8;
      const clamp = assembly(s * 17.66, 0, z, () => {
        box('gold', 0, 3.16, 0, 1.85, 6.32, 3.34);
        for (let i = 0; i < 4; i++) box('gRed', 0, 1.23 * i + 0.88, 0, 1.96, 0.37, 3.51);
        box('steel', 0, 6.44, 0, 2.12, 0.44, 3.78);
      });
      const power = assembly(x, 0.04, z, () => {
        ring('gCool', 0, 0, 0, 2.73, 0.46, 0, PI / 2);
        box('gCool', s * 4.75, 0, 0, 9.52, 0.037, 0.11);
      });
      effect(s < 0 ? 2 : 4, (v) => {
        clamp.position.y = -v * 6.19;
        power.visible = v > 0.5;
      });
    }
  }
  let initialized = false;
  anim.push((t, dt, p) => {
    const stage = p.stage ?? 0;
    for (const task of tasks) {
      const goal = stage >= task.stage ? 1 : 0;
      if (!initialized || dt <= 0 || goal === 0) task.amount = goal;
      else task.amount = Math.min(1, task.amount + dt * 1.31);
      task.fn(task.amount, t);
    }
    if (p.stage !== undefined) initialized = true;
  });
}
