'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const name of ['maps', 'physics', 'controls']) require('../miaulennium/' + name);
const { Input, World, makeMap } = globalThis.MIA,
  dt = 1 / 60;

function controls(t, touch) {
  const element = (id) => ({
    id,
    firstElementChild: { style: {} },
    classList: Object.assign(new Set(), { remove: Set.prototype.delete }),
    setPointerCapture() {},
    addEventListener(key, fn) { this[key] = fn; },
  });
  const elements = {},
    el = (id) => (elements[id] ??= element(id));
  global.window = element();
  global.matchMedia = () => ({ matches: touch });
  global.document = Object.assign(element(), {
    getElementById: el,
    querySelectorAll: () => Object.values(elements).filter((e) => e.classList.has('held')),
  });
  t.after(() => {
    delete global.document;
    delete global.window;
    delete global.matchMedia;
  });
  const player = { x: 0, y: -4, z: 14, vx: 0, vy: 0, vz: 0, grounded: true, warp: 0, launch: 0, yaw: 0 };
  let ranking = false;
  const input = new Input({}, () => ({ player }), () => true, () => input.clear(), (show) => { ranking = show; });
  const command = () => {
    const { jump, jumpHeld } = input.read(dt);
    return [jump, jumpHeld];
  };
  const press = (pointerId = 1) =>
    el('touch').pointerdown({ target: { closest: () => el('jump') }, pointerId, preventDefault() {} });
  const release = (pointerId = 1, type = 'pointerup') => el('touch')[type]({ type, pointerId });
  const key = (down, repeat = false) =>
    document[down ? 'keydown' : 'keyup']({ code: 'Space', repeat, preventDefault() {} });
  return { input, player, command, press, release, key, button: el('jump'), ranking: () => ranking };
}

for (const touch of [false, true]) {
  const mode = touch ? 'Touch' : 'Space';
  test(mode + ' · ein Tipp zwischen zwei Ticks bleibt genau einmal erhalten', (t) => {
    const { press, release, key, command } = controls(t, touch);
    if (touch) {
      press();
      release();
    } else {
      key(true);
      key(false);
    }
    assert.deepEqual(command(), [true, false]);
    assert.deepEqual(command(), [false, false]);
  });
  test(mode + ' · bis zur Wasserlinie aufsteigen, halten, loslassen und sinken', (t) => {
    const { input, player, press, release, key } = controls(t, touch);
    const world = new World(makeMap(5));
    let jumps = 0;
    world.fx = (type) => { if (type === 'jump') jumps++; };
    if (touch) press();
    else key(true);
    for (let j = 0; j < 120; j++) {
      if (!touch && j === 20) key(true, true);
      const i = input.read(dt);
      assert.equal(i.jump, j === 0);
      assert.equal(i.jumpHeld, true);
      world.move(player, i, dt);
      if (j >= 29) {
        assert.equal(player.y, world.map.waterY);
        assert.equal(player.vy, 0);
      }
    }
    assert.equal(jumps, 0);
    if (touch) release();
    else key(false);
    for (let j = 0; j < 30; j++) world.move(player, input.read(dt), dt);
    assert.ok(player.y < world.map.waterY);
  });
}

test('Zwei Finger halten dieselbe Taste bis zur letzten Freigabe, ohne zweiten Sprung', (t) => {
  const { press, release, command, button } = controls(t, true);
  press(1);
  assert.deepEqual(command(), [true, true]);
  press(2);
  assert.deepEqual(command(), [false, true]);
  release(1);
  assert.ok(button.classList.has('held'));
  assert.deepEqual(command(), [false, true]);
  release(2);
  assert.ok(!button.classList.has('held'));
  assert.deepEqual(command(), [false, false]);
});

test('Abbruch, Fokusverlust, Pause und Wechsel zur Maus löschen anstehende und gehaltene Sprünge', (t) => {
  const { input, press, release, command, key, ranking } = controls(t, true);
  for (const type of ['pointercancel', 'lostpointercapture']) {
    press();
    release(1, type);
    assert.deepEqual(command(), [false, false]);
  }
  key(true);
  window.blur();
  assert.deepEqual(command(), [false, false]);
  press();
  document.hidden = true;
  document.visibilitychange();
  document.hidden = false;
  assert.deepEqual(command(), [false, false]);
  press();
  document.keydown({ code: 'Escape' });
  assert.deepEqual(command(), [false, false]);
  press();
  document.keydown({ code: 'Tab', preventDefault() {} });
  assert.ok(ranking());
  document.pointerdown({ pointerType: 'mouse' });
  assert.ok(!ranking());
  assert.equal(input.touch, false);
  assert.equal(input.pointers.size, 0);
  assert.deepEqual(command(), [false, false]);
});

test('Ein Touch-Abbruch löscht keinen gleichzeitigen Tastendruck', (t) => {
  const { press, release, command, key } = controls(t, true);
  press();
  key(true);
  release(1, 'pointercancel');
  assert.deepEqual(command(), [true, true]);
  press();
  key(false);
  assert.deepEqual(command(), [false, true]);
  release();
  assert.deepEqual(command(), [false, false]);
});
