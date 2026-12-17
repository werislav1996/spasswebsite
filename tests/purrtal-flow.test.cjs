// Exercise the production menu controller and state transitions with the real
// simulations. Only rendering, browser services and audio are replaced.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { sandbox, rooms, replay, detours, shot, enter } = require('./purrtal-input.cjs');
const game = fs.readFileSync(require.resolve('../purrtal/game.js'), 'utf8');
const noop = () => {};
function browser(saved = {}, blocked = false) {
  let value = JSON.stringify(saved),
    sim,
    drawFrame,
    now = 100;
  const elements = new Map(),
    handlers = {};
  function element(id) {
    if (!elements.has(id))
      elements.set(id, {
        hidden: true,
        innerHTML: '',
        textContent: '',
        dataset: {},
        classList: { toggle: noop, add: noop, remove: noop },
        style: {},
        querySelector: (key) => element(id + key),
        addEventListener: noop,
        setAttribute: noop,
        focus: noop,
        replaceChildren: noop,
        getBoundingClientRect: () => ({ bottom: 56 }),
        clientWidth: 800,
        clientHeight: 600,
        children: [],
        firstElementChild: { style: {} },
        parentElement: { parentElement: { getBoundingClientRect: () => ({ bottom: 80 }) } },
      });
    return elements.get(id);
  }
  const document = {
    getElementById: element,
    querySelectorAll: () => [],
    querySelector: element,
    addEventListener: (k, fn) => (handlers[k] = fn),
  };
  const env = vm.createContext({
    ...sandbox.window,
    document,
    window: { addEventListener: noop },
    devicePixelRatio: 1,
    localStorage: {
      getItem: () => {
        if (blocked) throw Error('denied');
        return value;
      },
      setItem: (k, v) => {
        if (blocked) throw Error('denied');
        value = v;
      },
    },
    THREE: {
      WebGLRenderer: class {
        setSize() {}
      },
    },
    PurrTitle: class {
      hat = {};
      ready = Promise.resolve();
      draw() {}
    },
    PurrSound: class {
      constructor() {
        return new Proxy({}, { get: () => noop });
      }
    },
    PurrWorld: class {
      ted = { act: noop };
      camera = {
        projectionMatrix: new sandbox.window.THREE.Matrix4(),
        matrixWorldInverse: new sandbox.window.THREE.Matrix4(),
      };
      load(r) {
        sim = r;
      }
      event() {}
      draw() {
        return sim.aim();
      }
      aim() {
        return sim.aim();
      }
    },
    matchMedia: () => ({ matches: false }),
    ResizeObserver: class {
      observe() {}
    },
    requestAnimationFrame: (fn) => (drawFrame = fn),
  });
  vm.runInContext(game, env, { filename: 'purrtal/game.js' });
  return {
    element,
    document,
    get run() {
      return sim;
    },
    read: () => JSON.parse(value),
    cmd: (key) =>
      handlers.click({ target: { closest: (q) => (q === '[data-cmd]' ? { dataset: { cmd: key } } : null) } }),
    key: (code) => {
      handlers.keydown({ code, preventDefault: noop });
      handlers.keyup({ code });
    },
    frame: () => drawFrame((now += 50)),
    hide: (flag) => {
      document.hidden = flag;
      handlers.visibilitychange();
    },
  };
}
test('G01 · Fund, Neustart und Rückkehr behalten die laufende Simulation und die erste Uhr', () => {
  const b = browser({ progress: { unlocked: 3, current: 3, won: [1, 2] }, options: { stopwatch: true } });
  b.cmd('start');
  const original = b.run,
    l = rooms[2];
  for (let i = 0; i < 10; i++) b.frame();
  assert.match(b.element('goals').innerHTML, /0:00,0/);
  b.key('KeyQ');
  const [at, ...detour] = detours[2];
  const path = [
    ...l.walkthrough.slice(0, at),
    detour[0],
    ['look', sandbox.window.PurrTrials.seals[0].slice(1, 4)],
  ];
  replay(l, false, path, true, original);
  b.frame();
  assert.ok(original.seal.active);
  const snapshot = [original.time, original.player.p.clone(), original.cans[0].p.clone(), ...original.gates];
  b.key('KeyE');
  assert.equal(b.run.level.secret, 1);
  assert.deepEqual(b.read().progress.secrets, [1]);
  b.cmd('pause');
  b.cmd('reset');
  assert.equal(b.run.level.secret, 1);
  const branch = b.run;
  replay(branch.level, false, [shot(0, 0), shot(1, 1), enter(0), ['exit']], true, branch);
  b.frame();
  assert.deepEqual(b.read().progress.artifacts, [1]);
  b.cmd('return');
  assert.equal(b.run, original);
  assert.deepEqual([original.time, original.player.p, original.cans[0].p, ...original.gates], snapshot);
  assert.equal(b.read().progress.current, 3);
  assert.deepEqual(b.read().progress.won, [1, 2]);
  const after = browser(b.read());
  after.cmd('casefile');
  after.cmd('secret-1');
  after.cmd('pause');
  after.cmd('return');
  assert.equal(after.element('head').textContent, 'Teds Versuchsakte');
});
test('Stoppuhr und Maschinen pausieren bei Hilfe, Pause und verborgenem Tab', () => {
  const b = browser({ progress: { unlocked: 9, current: 9 } });
  b.cmd('start');
  b.key('KeyQ');
  b.frame();
  b.frame();
  const sim = b.run,
    t = sim.time,
    pos = sim.machines[0].p.clone();
  b.cmd('hint');
  b.frame();
  b.frame();
  b.cmd('resume');
  b.hide(true);
  b.frame();
  b.hide(false);
  b.frame();
  assert.equal(sim.time, t);
  assert.ok(pos.equals(sim.machines[0].p));
  b.cmd('resume');
  b.frame();
  assert.ok(sim.time > t);
  b.cmd('pause');
  b.cmd('difficulty');
  b.cmd('grade-pro');
  assert.equal(b.run.level.id, 9);
  assert.notEqual(b.run, sim);
  assert.ok(b.run.stamp);
  assert.equal(b.read().options.difficulty, 'pro');
});
test('Nachtschicht · Neustart speichert dieselbe Regel, Lage, Runde und bisherige Zeit', () => {
  const b = browser({
    progress: {
      unlocked: 19,
      won: [18],
      streak: { round: 29, seed: 'purr', expansionAt: 0, stats: { places: 4, time: 21 } },
    },
  });
  b.cmd('continueNight');
  b.key('KeyQ');
  b.frame();
  b.frame();
  b.cmd('pause');
  b.cmd('reset');
  const saved = b.read(),
    again = browser(saved);
  assert.ok(saved.progress.streak.stats.time > 21);
  again.cmd('continueNight');
  assert.equal(b.run.level.id, again.run.level.id);
  assert.equal(b.run.flipped, again.run.flipped);
  assert.equal(b.element('roomName').textContent, again.element('roomName').textContent);
  assert.deepEqual(again.read().progress.streak, saved.progress.streak);
});
test('Gesperrter Speicher lässt sich weiterspielen. Die Tageslösung wechselt zur Übung.', () => {
  const blocked = browser({}, true);
  blocked.cmd('start');
  blocked.frame();
  assert.equal(blocked.element('saveNotice').hidden, false);
  assert.ok(blocked.run.time > 0);
  const b = browser({ progress: { unlocked: 19, won: [18] } });
  b.cmd('daily');
  b.cmd('hint');
  const help = b.element('solution');
  help.open = true;
  help.ontoggle();
  const records = b.read().progress.records;
  assert.equal(
    Object.values(records).reduce((n, x) => n + x.attempts, 0),
    1,
  );
  assert.equal(Object.entries(records).find(([k]) => k.endsWith('-practice'))[1].attempts, 1);
});

test('Pausenmenü · nur die gewählte Dose oder den Wagen zurückholen', () => {
  const b = browser({ progress: { unlocked: 6, current: 6, won: [1, 2, 3, 4, 5] } });
  b.cmd('start');
  const sim = b.run;
  replay(sim.level, false, sim.level.walkthrough.slice(0, 13), true, sim);
  b.cmd('pause');
  assert.match(b.element('content').innerHTML, /Dose links zurückholen/);
  assert.match(b.element('content').innerHTML, /Dose rechts zurückholen/);
  assert.doesNotMatch(b.element('content').innerHTML, /Wagen zurückrufen/);
  b.cmd('can-1');
  b.frame();
  assert.ok(!sim.held && sim.stats.recalls === 1 && sim.pads[0]);
  b.cmd('room2');
  for (let i = 0; i < 14; i++) b.frame();
  const m = b.run.machines[0];
  b.cmd('pause');
  assert.match(b.element('content').innerHTML, /Wagen zurückrufen/);
  b.cmd('carriage');
  assert.ok(m.returning);
});
test('Aktenschrank · bisherige Rekorde stehen weiterhin beim umgebauten Raum', () => {
  const b = browser({
    progress: {
      unlocked: 2,
      current: 1,
      won: [1],
      records: { '3/story/normal/1/': { completions: 1, time: 4.1, gates: 1 } },
    },
  });
  b.cmd('casefile');
  assert.match(b.element('content').innerHTML, /Vor dem Umbau/);
});
