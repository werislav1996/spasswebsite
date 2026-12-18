import { batches } from './effects/batch.js';
import { remains } from './effects/remains.js';
import { pyrotechnics } from './effects/pyro.js';

// Simulation emits between rendered frames. Delay visual dispatch until poses,
// muzzle sockets and terrain heights are current for this frame.
export function effects(scene) {
  const root = new THREE.Group();
  root.name = 'Aurelis · Treffer und Trümmer';
  scene.add(root);
  let seed = 739;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const draw = batches(root),
    bodies = remains(root, random),
    pyro = pyrotechnics(root, draw, random);
  const queue = [];
  function reset() {
    queue.length = 0;
    draw.begin();
    bodies.reset();
    pyro.reset();
  }
  function event(e) {
    if (
      ![
        'shot',
        'trail',
        'hit',
        'impact',
        'death',
        'break',
        'explode',
        'phase',
        'melee',
        'finisher',
        'special',
      ].includes(e.type)
    )
      return;
    if (queue.length >= 900 && e.type === 'trail') return;
    queue.push(e);
  }
  function update(dt, sim, world, cast, quality = 1, options = {}) {
    draw.begin();
    if (!sim) {
      if (
        queue.length ||
        bodies.dolls.size ||
        bodies.loose.length ||
        bodies.cracks.size ||
        bodies.missing.size
      )
        reset();
      return;
    }
    bodies.prepare(cast);
    pyro.begin(dt, world, quality, options);
    for (const e of queue) {
      if (e.type === 'death' || e.type === 'break' || e.type === 'phase') bodies.event(e, cast, quality);
      if (e.type === 'explode' && e.radius > 1.25) bodies.shock(e, e.radius, sim.space);
      pyro.event(e, cast);
    }
    queue.length = 0;
    bodies.update(dt, world, quality);
    pyro.update(sim);
    draw.end();
  }
  return { reset, event, update, root, bodies, draw };
}
