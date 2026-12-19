import { harness, driver } from './lara-route.mjs';
import { enter, start } from '../lara-die-verlorene-dose/simulation.js';
import { World } from '../lara-die-verlorene-dose/world.js';

const width = 320, height = 350, hz = 90;
const T = globalThis.THREE;
export function capture() {
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  const camera = new T.PerspectiveCamera(59, 16 / 9, 0.045, 135);
  const side = new T.PerspectiveCamera(30, width / height, 0.045, 135);
  const shots = {};
  function villa() {
    const g = harness();
    enter(g, start(0));
    const { go, run, assert } = driver(g);
    const p = g.s.p;
    const world = new World(g);
    const update = g.level.afterStep;
    g.level.afterStep = (game, dt) => {
      update?.call(g.level, game, dt);
      world.update(game.s.time, dt, camera);
    };
    function series(key, ticks, input) {
      const frames = (shots[key] = []);
      for (let n = 0; n <= ticks.at(-1); ++n) {
        if (n) run(1, input(n));
        if (!ticks.includes(n)) continue;
        assert(world.hero.root.visible, 'hidden hero');
        // Preserve the actual collision-tested camera, including its transient lag.
        // Render just the central portrait crop at full resolution.
        const crop = camera.clone();
        const h = 590;
        crop.setViewOffset(h * camera.aspect, h, (h * camera.aspect - width) / 2, h * 0.56 - height / 2, width, height);
        const at = new T.Vector3(p.x, p.y + (p.swim ? 0.52 : 0.96), -p.z);
        // While Lara folds over the lip her feet trail the collision body.
        // Track the real joints and keep the same lens and distance in both runs.
        if (key === 'Hochziehen' || key === 'Herablassen') {
          const { head, limbs } = world.hero;
          const y = (joint) => joint.getWorldPosition(new T.Vector3()).y;
          const low = Math.min(...limbs.map((l) => y(l.foot))) - 0.102;
          const high = Math.max(y(head) + 0.195, ...limbs.map((l) => y(l.hand) + 0.07));
          at.y = (low + high) / 2 - 0.075;
        }
        const x = p.swim ? 5.25 : key === 'Herablassen' ? -4.65 : 4.65;
        const z = key === 'Wechselgriff' ? 2.65 : 0.86;
        side.position.copy(at).add(new T.Vector3(x, p.swim ? 0 : 0.37, z));
        side.lookAt(at);
        const render = (cam) => {
          renderer.render(world.scene, cam);
          return renderer.domElement.toDataURL();
        };
        frames.push({ n, y: p.y, pose: p.pose, side: render(side), game: render(crop) });
      }
    }
    return { go, run, assert, series, p, dispose: () => world.dispose() };
  }
  {
    const { go, run, assert, series, p, dispose } = villa();
    go(0, 25.4);
    go(-12, 25.4);
    go(-12, 40);
    go(-4, 40);
    go(0, 41.53);
    run(1, { jump: 1, y: 1 });
    run(41, { y: 1, grip: 1 });
    assert(p.hang, 'ledge');
    series('Wechselgriff', [0, 4, 8, 12, 16, 20, 25], () => ({ x: 1 }));
    series('Hochziehen', [0, 3, 12, 24, 34, 43, 56], (n) => ({ jump: n === 1 }));
    run(9);
    assert(p.ground && p.y === 2.6, 'top');
    go(p.x, 42.28);
    series('Herablassen', [0, 1, 16, 33, 49, 65, 83], (n) => ({ hit: n === 1 }));
    assert(p.hang, 'descent');
    dispose();
  }
  {
    const { go, assert, series, p, dispose } = villa();
    go(0, 5);
    series('Landung', [45, 62, 69, 70, 75, 83, 95], (n) => ({ jump: n === 1, y: 1 }));
    assert(p.ground && shots.Landung.some((f) => f.pose === 'land'), 'landing');
    dispose();
  }
  {
    const { go, assert, series, p, dispose } = villa();
    go(0, 24.5);
    series('Kraulen', [126, 163, 194, 199, 200, 211, 250], () => ({ y: 1 }));
    assert(p.swim && shots.Kraulen.every((f) => f.pose === 'swim'), 'front crawl');
    dispose();
  }
  renderer.dispose();
  return shots;
}

export async function sheet(key, current, before) {
  const pad = 24, gap = 5, top = 94, bar = 45;
  const rows = ['side', 'game'].flatMap((view) =>
    before ? [[view, 'Vorher', before], [view, 'Nachher', current]] : [[view, 'Aktuell', current]]
  );
  const canvas = document.createElement('canvas');
  canvas.width = pad * 2 + (width + gap) * current.length - gap;
  canvas.height = top + rows.length * (height + bar) + pad;
  const c = canvas.getContext('2d');
  c.fillStyle = '#101e22';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#ffda87';
  c.font = 'bold 36px sans-serif';
  c.fillText('LARA   /   ' + key, pad, 45);
  c.fillStyle = '#d3dfdd';
  c.textAlign = 'right';
  c.font = '21px sans-serif';
  c.fillText('Trainingsvilla     ·     ' + hz + ' Simulationsschritte pro Sekunde     ·     Höhen in Metern', canvas.width - pad, 44);
  for (const [index, [view, label, frames]] of rows.entries()) {
    const y = top + index * (height + bar);
    c.textAlign = 'left';
    c.fillStyle = label === 'Vorher' ? '#cdd5d4' : '#72e1c5';
    c.font = 'bold 21px sans-serif';
    c.fillText(label + '  /  ' + (view === 'side' ? 'Seitenansicht' : 'Spielkamera, Ausschnitt'), pad, y - 10);
    for (const [i, frame] of frames.entries()) {
      const img = new Image();
      img.src = frame[view];
      await img.decode();
      const x = pad + i * (width + gap);
      c.drawImage(img, x, y);
      c.fillStyle = '#07181be6';
      c.fillRect(x, y + height - 26, width, 26);
      c.fillStyle = '#f0efdf';
      c.font = '16px monospace';
      c.fillText('Tick ' + String(frame.n).padStart(3, '0') + '   ' + frame.pose, x + 9, y + height - 7);
      c.fillText('y ' + frame.y.toFixed(2), x + width - 88, y + height - 7);
    }
  }
  return canvas.toDataURL('image/jpeg', 0.93);
}
