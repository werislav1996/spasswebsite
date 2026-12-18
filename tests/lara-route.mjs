// Input-only walkthrough. No player, level or puzzle state is assigned by this driver.
import { tick, start, enter, nearby, available, heal } from '../lara-die-verlorene-dose/simulation.js';
import { pattern, combine } from '../lara-die-verlorene-dose/puzzles.js';
export function harness() {
  return {
    profile: { assist: true, collection: [], best: null },
    pose(name, n) {
      this.s.p.pose = name;
      this.s.p.action = n;
    },
    sound() {},
    save() {},
    store() {},
    say(t) {
      this.msg = t;
    },
    line() {},
    finish() {
      this.finished = true;
    },
    movie(name) {
      this.film = name;
    },
  };
}
export function driver(g) {
  const s = g.s,
    l = g.level,
    initial = s.p;
  const trace = () =>
    JSON.stringify([
      l.id,
      Math.round(s.p.x * 100) / 100,
      Math.round(s.p.z * 100) / 100,
      s.p.y,
      s.p.pose,
      nearby(g)?.kind,
      g.msg,
    ]);
  function assert(b, msg) {
    if (!b) throw Error(msg + ' ' + trace());
  }
  const run = (frames, input = {}) => {
    for (let j = 0; j < frames; j++) {
      if (g.shot) g.shot = null;
      const { x = 0, y = 0 } = input,
        c = Math.cos(s.yaw),
        sn = Math.sin(s.yaw);
      tick(g, { ...input, x: x * c - y * sn, y: y * c + x * sn }, 1 / 90);
      if (g.s.p !== initial) throw Error('unexpected checkpoint ' + trace());
    }
  };
  function go(x, z, input = {}, max = 700) {
    for (let j = 0; j < max; j++) {
      const p = g.s.p,
        dx = x - p.x,
        dz = z - p.z,
        d = Math.hypot(dx, dz);
      if (d < 0.2) {
        run(26, { ...input, x: 0, y: 0, run: false });
        return;
      }
      const v = Math.min(0.99, d * 0.95) / d;
      run(1, { x: dx * v, y: dz * v, ...input });
    }
    assert(false, 'blocked en route to ' + x + ',' + z);
  }
  function hit(kind, input = {}) {
    assert(nearby(g)?.kind === kind, 'cannot reach ' + kind);
    run(1, { hit: 1, ...input });
    run(3, input);
  }
  function jump(x, z) {
    const p = s.p,
      dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz);
    run(1, { jump: 1, x: dx / d, y: dz / d, run: true });
    go(x, z, { run: d > 3.45 });
    run(44);
    assert(s.p.ground, 'landing');
  }
  return { run, go, hit, jump, assert };
}
import { journeyRoute } from './lara-journey.mjs';
export function play(g, bridge) {
  if (g.level.custom) return journeyRoute(g, bridge);
  const { run, go, hit, jump, assert } = driver(g),
    l = g.level,
    s = g.s;
  const id = s.id,
    sign = id % 2 ? 1 : -1;
  const pick = (k, input = {}) => {
    hit('relic', input);
    assert(s.found.includes((id - 1) * 5 + k), 'wrong relic ' + k);
  };
  go(0, 5.6);
  go(sign * 10, 5.6);
  go(sign * 10, 2, { crouch: true });
  pick(0, { crouch: true });
  go(sign * 10, 5.6, { crouch: true });
  for (const q of l.locks) {
    const { x, z, k, n, kind, gx, end } = q,
      a = s.locks[k],
      base = k * 23;
    go(0, base + 5.6);
    if (k === 1) {
      go(18.5, 28.4);
      if (id === 1) {
        go(23.45, 28.4);
        run(1, { jump: 1, x: 1 });
        run(42, { x: 1, grip: 1 });
        assert(s.p.hang, 'loft');
        run(1, { jump: 1 });
        run(65);
      }
      if (id === 6) {
        go(21, 28.4);
        run(220);
        assert(s.p.y > 3.5, 'lift up');
      }
      go(26, 28.4);
      pick(2);
      go(27.5, 27);
      hit('panel');
      go(26, 28.4);
      if (id === 6) {
        go(22, 28.4);
        run(220);
        assert(s.p.y < 0.1, 'lift down');
      }
      go(0, 28.4);
      const gate = l.locks[0].gx;
      go(gate, 25);
      go(gate, 20);
      go(gate, 17.2);
      if (id === 1) {
        go(0, 18.9);
        go(10.4, 18.9);
        go(14.5, 18.5);
      }
      go(14, 17.2);
      go(18, 16);
      go(20.55, 16);
      if (id % 2 === 0) jump(24.3, 15.5);
      else go(24.04, 16);
      go(24.35, 15.43);
      go(26.5, 15.43);
      hit('climb');
      run(185, { y: 1 });
      go(26.5, 18);
      hit('cache');
      assert(s.cache, 'hidden room');
      go(26.5, 14.8);
      run(60);
      go(24.5, 15.45);
      if (id % 2 === 0) jump(20.6, 16);
      else {
        go(24.04, 16);
        go(20.6, 16);
      }
      go(18, 16);
      go(14, 17.2);
      if (id === 1) {
        go(14.5, 18.5);
        go(10.4, 18.9);
        go(0, 18.9);
      }
      go(gate, 17.2);
      go(gate, 25);
      go(0, 28.4);
    }
    if (k === 2) {
      go(-11, 51.3);
      pick(3);
      go(0, 51.4);
    }
    if (kind === 'gear' || kind === 'combine') {
      const o = l.items.find((o) => o.k === k && ['cog', 'half'].includes(o.kind));
      if (id === 4) {
        go(-12, 28.4);
        go(-12, 36.5);
        go(-18, 36.5);
        go(-18, 30, { crouch: true });
        run(100, { crouch: true });
        hit('cog', { crouch: true });
        go(-18, 25, { crouch: true });
        go(-18, 23.5);
        hit('climb');
        for (let n = 0; n < 240 && (s.p.climb || s.p.pull); n++) run(1, { y: 1 });
        assert(s.p.ground && s.p.y === 0, 'west canal exit');
        go(-18, 17.2);
        go(-4, 17.2);
        go(-4, 25);
      } else {
        go(o.x, base + 5.3);
        if (available(g, o)) hit(o.kind);
      }
      go(0, base + 5.6);
    }
    if (kind === 'flood' || kind === 'drain') {
      go(0, base + 10, { crouch: true });
      go(x, base + 10.15, { crouch: true });
      go(x, z, { crouch: true });
      run(70, { crouch: true });
      hit(kind, { crouch: true });
      run(330);
      go(x, base + 14.6);
      go(0, base + 14.6);
      go(0, base + 15.43);
      if (s.p.y < -0.2) {
        hit('climb');
        run(203, { y: 1 });
      }
      go(0, base + 17.2);
    } else {
      const c = l.climbs.find((c) => c.z === base + 8);
      if (c) {
        go(c.x, base + 5.5);
        go(c.x, base + 7.45);
        hit('climb');
        run(125, { y: 1 });
        assert(s.p.y >= 2.6, 'climb failed');
        go(0, base + 10);
        go(0, base + 14.55);
        run(52);
      } else go(0, base + 13);
      if (kind === 'guardian') {
        if (s.p.hp < 85) heal(g, 'small');
        go(0, 59);
        go(-8, 59);
        hit('pylon');
        if (s.p.hp < 70) heal(g, 'big');
        go(8, 59);
        hit('pylon');
        go(0, 59);
      }
      if (kind === 'combine') {
        go(9, base + 16.6);
        hit('half2');
        if (bridge) bridge('combine');
        else assert(combine(g), 'missing half');
      }
      if (kind === 'block') {
        go(0, z - 1.46);
        for (let j = 0; j < 3; j++) {
          go(x + j, z - 1.46);
          hit('block');
        }
      } else {
        go(x, z - 0.62);
        if (kind === 'symbols')
          for (const mark of pattern(n)) {
            while (mark !== a.dial) run(1, { turn: 1 });
            hit(kind);
          }
        else if (['mirror', 'gear', 'rope'].includes(kind)) {
          for (let j = 0; j < n; j++) hit(kind);
        } else hit(kind);
        if (kind === 'lever') {
          go(0, z - 0.62);
          go(0, z + 4.53);
          go(-x, z + 4.53);
          hit('lever2');
        }
        if (kind === 'cat') {
          run(810);
          assert(a.done, 'cat did not trigger plate');
        }
      }
      if (kind === 'block') go(0, z - 1.46);
      else if (kind === 'cat') go(0, z - 0.62);
      else go(0, Math.max(z - 0.6, base + 14.6));
    }
    if (!k) {
      go(0, 17.15);
      go(-18.6, 17.15);
      if (id === 3) {
        go(-23.45, 17.15);
        run(1, { jump: 1, x: -1 });
        run(42, { x: -1, grip: 1 });
        assert(s.p.hang, 'jungle lip');
        run(1, { jump: 1 });
        run(65);
      }
      if ([4, 7].includes(id)) {
        go(-21.3, 17.15, { crouch: true });
        run(100, { crouch: true });
        go(-26.1, 17.15, { crouch: true });
        pick(1, { crouch: true });
        go(-21.3, 17.15, { crouch: true });
        run(110);
        run(1, { jump: 1, x: 1 });
        run(40, { x: 1 });
      } else {
        go(-26, 17.15);
        pick(1);
      }
      go(0, 17.15);
    }
    if (k === 2) {
      if (s.p.hp < 68) heal(g, 'small');
      go(0, 64.7);
      go(11, 64.7);
      if (id === 4) {
        go(21, 64.6);
        go(21, 55);
        pick(4);
        go(19.9, 55);
        go(19.9, 51);
        go(21, 51);
        go(21, 46, { crouch: true });
        go(22.1, 46);
        go(22.1, 42);
        go(21, 42);
        go(21, 28.4);
        assert(s.areas.includes('Östlicher Wartungsgang'), 'dry inspection tunnel');
        go(0, 28.4);
        go(0, 37.4);
        go(4, 37.4);
        run(1, { defend: true });
        go(4, 47.4, { run: true });
        go(10, 51);
        go(10, 64.7);
      } else pick(4);
      go(0, 64.7);
    }
    if (s.p.hp < 65 && !heal(g, 'big')) heal(g, 'small');
    if (k === 1) run(1, { defend: true });
    if (kind !== 'timer') assert(a.done, 'puzzle ' + kind);
    go(gx, end - 3.55);
    go(gx, end + 1.43, { run: true });
    assert(a.done, 'gate ' + kind);
    if (k < 2) go(0, end + 1.51);
  }
  assert(s.found.length === 5, 'finds');
  go(0, 71.7);
  if (id === 8) {
    hit('open');
    if (bridge) bridge('final');
    else {
      assert(g.film === 'final', 'final cut');
      g.film = null;
    }
    go(0, 73.4);
    for (const [j, x] of [0, 2, 0, -2, 0].entries()) jump(x, 76.5 + j * 4);
    jump(0, 95.7);
  } else go(0, 72.9);
  if (bridge || id !== 8) hit('exit');
  return {
    id,
    finds: s.found.length,
    solved: s.locks.filter((a) => a.done).length,
    areas: s.areas.length,
    seconds: Math.floor(s.time),
    hp: s.p.hp,
  };
}
export function villa(g) {
  const { run, go, hit, jump, assert } = driver(g),
    s = g.s;
  go(0, 6);
  go(-13.9, 6);
  hit('climb');
  run(142, { y: 1 });
  go(-14, 2);
  hit('note');
  go(-14, 6.5);
  run(60);
  go(-18, 7.6);
  hit('secret');
  assert(s.secret, 'vault');
  go(-14, 7);
  go(-14, 13);
  go(-16, 13.5);
  hit('block');
  go(-15, 13.6);
  hit('block', { crouch: true });
  assert(s.locks[0].dial === 0, 'pull');
  go(-14, 15);
  go(-14, 18);
  go(-14, 14);
  go(-14, 6);
  go(14, 6);
  hit('martin');
  go(14, 14);
  go(12, 17.8);
  hit('diana');
  go(12, 17);
  go(0, 17);
  go(0, 26);
  go(3, 30, { crouch: true });
  run(80, { crouch: true });
  assert(s.p.dive && s.p.air < 100, 'dive');
  run(100, { rise: true });
  assert(!s.p.dive && s.p.swim, 'surface');
  go(0, 30);
  go(0, 23.3);
  go(0, 25.4);
  go(-12, 25.4);
  go(-14, 40.4);
  hit('climb');
  run(139, { y: 1 });
  go(-14, 43.95);
  run(60);
  go(-14, 48);
  run(45);
  assert(s.areas.includes('Schatzkammer'), 'treasury');
  go(-14, 45);
  go(-14, 43.96);
  go(-6, 43.96);
  go(-4, 40);
  hit('start');
  go(0, 41.53);
  run(1, { jump: 1, y: 1 });
  run(41, { y: 1, grip: 1 });
  assert(s.p.hang, 'ledge');
  const x = s.p.x;
  run(25, { x: 1 });
  assert(s.p.x > x + 0.4, 'shimmy');
  run(1, { jump: 1 });
  run(64);
  assert(s.p.y > 2.5, 'pull-up');
  go(1.2, 45);
  jump(4, 48);
  go(10, 48);
  go(14, 48);
  go(16, 51);
  hit('finish');
  assert(g.profile.best > 0, 'finish');
  return [s.areas, g.profile.best];
}
if (typeof window === 'undefined' && process.argv[1]?.endsWith('lara-route.mjs')) {
  const v = harness();
  enter(v, start(0));
  try {
    console.log(villa(v));
  } catch (e) {
    console.error(e.stack);
    process.exitCode = 1;
  }
  for (let j = 1; j <= 8; j++) {
    const g = harness();
    enter(g, start(j));
    try {
      console.log(play(g));
    } catch (e) {
      console.error(e.stack.split('\n').slice(0, 5).join('\n'));
      process.exitCode = 1;
    }
  }
}
