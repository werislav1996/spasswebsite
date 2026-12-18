// Survey route with all relics. Only the driver sends movement or interaction inputs.
import { driver, harness } from './lara-route.mjs';
import { enter, start, heal } from '../lara-die-verlorene-dose/simulation.js';
import { pattern, combine } from '../lara-die-verlorene-dose/puzzles.js';
import { command } from '../lara-die-verlorene-dose/companion.js';
export function journeyRoute(g, inventory) {
  const { go, run, hit, jump, assert } = driver(g);
  const { s, level: l } = g;
  const id = s.id;
  const walk = (...points) => {
    for (const [x, z] of points) {
      go(x, z, {}, 1500);
      if (s.p.hp < 70) heal(g, 'small') || heal(g, 'big');
    }
  };
  const use = (kind, x, z, count = 1) => {
    walk([x, z]);
    for (let i = 0; i < count; i++) hit(kind);
    run(52);
  };
  const grab = (x, z) => use('relic', x, z);
  const block = (x, z) => {
    for (let j = 0; j < 3; j++) use('block', x + j, z - 1.42);
  };
  const cat = (x, z, k) => {
    walk([x, z - 0.5]);
    assert(command(g, 'press'), 'command');
    run(1250);
    assert(s.locks[k].through && s.locks[k].pressed, 'hatch ' + JSON.stringify(s.ted));
  };
  const symbols = (x, z, k) => {
    walk([x, z - 0.5]);
    for (const value of pattern(l.locks[k].n)) {
      for (let i = 0; i < 4 && s.locks[k].dial !== value; i++) run(1, { turn: 1 });
      hit('symbols');
    }
    run(52);
  };
  const seal = (x, z) => {
    if (inventory) inventory('combine');
    else assert(combine(g), 'seal');
    use('combine', x, z);
  };
  const up = (x, z) => {
    walk([x, z - 0.57]);
    hit('climb');
    for (let i = 0; i < 250 && (s.p.climb || s.p.pull); i++) run(1, { y: 1 });
    run(30);
    assert(s.p.ground, 'ladder');
  };
  const drain = (x, z) => {
    go(0, z, { crouch: true });
    run(90, { crouch: true });
    go(x, z, { crouch: true });
    assert(s.p.dive, 'dive');
    hit('drain', { crouch: true });
    run(330);
  };
  switch (id) {
    case 1:
      grab(4, 3);
      use('lever', -7, 9);
      walk([-9, 10], [-17, 10]);
      grab(-18, 8);
      walk([-18, 10], [-8, 10]);
      use('lever2', 7, 11);
      walk([-7, 11], [-7, 28], [-9, 29]);
      up(-9, 32.5);
      grab(-11, 35);
      use('panel', -9, 35);
      walk([-9, 29]);
      run(80);
      block(2, 31);
      walk([12, 29]);
      grab(19, 31);
      use('cache', 18, 25);
      walk([18, 16], [14.5, 15], [14.5, 9]);
      cat(18, 10, 2);
      grab(21, 7);
      break;
    case 2:
      grab(-3, 4);
      walk([-3, 10]);
      use('cog', -10, 11);
      grab(-12, 8);
      walk([-10, 10]);
      use('gear', 3, 10, 2);
      walk([24, 10]);
      grab(26, 14);
      walk([24, 14], [24, 32]);
      use('rope', 16, 32, 2);
      use('panel', 13, 30);
      walk([13, 34], [2, 34], [2, 10]);
      use('cache', 4, 7);
      walk([2, 10], [2, 34], [-9, 34]);
      grab(-8, 36);
      use('timer', -11, 40);
      walk([-11, 58], [9, 58]);
      grab(9, 60);
      break;
    case 3:
      grab(-12, 5);
      symbols(14, 6, 0);
      walk([14, 6], [27, 6]);
      grab(27, 15);
      walk([27, 37]);
      grab(20, 39);
      block(3, 37);
      walk([-17, 35]);
      grab(-20, 32);
      use('panel', -15, 19);
      walk([-15, 21], [1, 21]);
      cat(6, 21, 2);
      use('cache', 8, 18);
      walk([9, 22], [19, 22]);
      grab(20, 24);
      break;
    case 5:
      grab(9, 6);
      use('mirror', -4, 10, 2);
      walk([0, 11], [0, 40]);
      symbols(0, 41, 1);
      walk([-20, 41]);
      grab(-20, 39);
      use('half', -20, 33);
      walk([-20, 54]);
      grab(-20, 55);
      use('panel', -17, 53);
      walk([-20, 53], [-20, 42], [18, 42]);
      grab(16, 28);
      use('half2', 18, 24);
      walk([18, 42], [0, 42], [0, 58]);
      use('cache', -7, 58);
      seal(0, 59);
      grab(7, 60);
      walk([0, 60]);
      break;
    case 6:
      grab(5, 4);
      use('rope', -4, 10, 3);
      walk([0, 11], [0, 28], [-24, 28]);
      grab(-28, 28);
      walk([-25, 28], [-25, 55]);
      use('timer', -18, 55);
      walk([0, 55]);
      grab(0, 56);
      walk([24, 55]);
      use('panel', 26, 50);
      grab(23, 33);
      walk([24, 30], [12, 30], [12, 45]);
      use('lever', 11, 45);
      use('lever2', -12, 47);
      grab(-10, 43);
      walk([0, 44], [0, 28]);
      use('cache', 4, 27);
      break;
    case 7:
      grab(-8, 6);
      walk([0, 7]);
      drain(-5, 16);
      grab(10, 16);
      walk([0, 16]);
      up(0, 22);
      walk([0, 27]);
      grab(-21, 27);
      cat(7, 27, 1);
      walk([14, 27]);
      up(14, 34);
      grab(18, 40);
      walk([14, 38]);
      use('panel', -4, 38);
      walk([-6, 39]);
      grab(-22, 41);
      walk([-21, 32]);
      run(60);
      walk([-25, 32], [-25, 25]);
      use('cache', 21, 25);
      walk([14, 25]);
      up(14, 34);
      walk([14, 38], [-8, 38]);
      use('mirror', -8, 40, 3);
      walk([-6, 41]);
      break;
    case 8:
      grab(-6, 35);
      walk([0, 41], [-25, 41]);
      use('half', -25, 43);
      grab(-27, 50);
      use('cog', -25, 55);
      walk([-25, 41], [25, 41]);
      use('half2', 25, 43);
      grab(24, 53);
      use('panel', 26, 48);
      walk([25, 41]);
      seal(0, 43);
      walk([0, 55]);
      use('cache', -6, 63);
      use('pylon', -8, 59);
      walk([-25, 59], [-25, 69]);
      grab(-17, 69);
      use('gear', 0, 69, 4);
      walk([0, 64]);
      grab(9, 64);
      use('pylon', 8, 59);
      use('guardian', 0, 61);
      use('open', 0, 73);
      if (inventory) inventory('final');
      else {
        assert(g.film === 'final', 'golden tin');
        return stats();
      }
      walk([0, 81]);
      jump(0, 84);
      jump(2, 88);
      jump(-1, 92);
      jump(0, 96);
      break;
    case 9:
      use('lever', 4, 12);
      use('lever2', -12, 10);
      grab(-14, 15);
      grab(0, 15);
      walk([-4, 15], [-4, 40]);
      grab(0, 43);
      walk([0, 40], [17, 40], [17, 37]);
      cat(21, 38, 1);
      walk([25, 37]);
      use('key', 26, 41);
      grab(28, 35);
      walk([24, 34], [24, 9]);
      grab(19, 6);
      use('mirror', 24, 8, 2);
      walk([24, 9]);
      break;
    case 10:
      grab(5, 7);
      walk([0, 8]);
      drain(0, 21);
      grab(-7, 24);
      walk([3, 24]);
      up(3, 30);
      use('cog', 10, 39);
      use('gear', 5, 37, 3);
      walk([5, 36], [-24, 36]);
      grab(-26, 35);
      use('key', -24, 28);
      walk([-24, 27], [-24, 10]);
      grab(-21, 9);
      walk([-24, 9], [-24, 36], [15, 36]);
      use('timer', 17, 35);
      walk([20, 40], [20, 44]);
      jump(21, 48);
      jump(19, 52);
      jump(20, 56);
      grab(24, 61);
      break;
    case 13:
      grab(5, 5);
      walk([5, 11], [20, 11]);
      use('cog', 20, 14);
      grab(18, 8);
      walk([18, 11]);
      use('gear', -3, 11, 2);
      walk([-27, 11]);
      grab(-30, 13);
      use('timer', -27, 20);
      walk([-27, 43]);
      grab(-28, 46);
      walk([-24, 43], [6, 43]);
      use('key', 6, 45);
      walk([6, 38]);
      block(9, 40);
      cat(18, 40, 2);
      walk([22, 39], [22, 42]);
      grab(34, 41);
      walk([29, 42], [29, 25]);
      break;
    case 14:
      grab(-6, 4);
      walk([0, 9], [-23, 9]);
      use('half', -23, 17);
      grab(-26, 31);
      walk([-26, 9], [23, 9]);
      use('half2', 23, 22);
      grab(26, 31);
      walk([26, 9]);
      seal(0, 9);
      up(0, 12);
      walk([0, 30]);
      block(-5, 33);
      cat(4, 33, 1);
      walk([0, 32]);
      use('key', 0, 38);
      walk([0, 56]);
      grab(6, 56);
      symbols(0, 59, 2);
      walk([0, 74]);
      grab(-5, 74);
      break;
  }
  const exit = l.items.find((o) => o.kind === 'exit');
  use('exit', exit.x, exit.z);
  return stats();
  function stats() {
    assert(s.found.length === 5 && s.locks.every((a) => a.done), 'incomplete');
    assert(id >= 9 || s.cache, 'secret');
    return {
      id,
      finds: s.found.length,
      areas: s.areas.length,
      solved: 3,
      hp: s.p.hp,
      seconds: Math.floor(s.time),
    };
  }
}
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('lara-journey.mjs')) {
  for (const id of process.argv.length > 2
    ? process.argv.slice(2).map(Number)
    : [1, 2, 3, 5, 6, 7, 8, 9, 10, 13, 14]) {
    const g = harness();
    enter(g, start(id));
    try {
      console.log(journeyRoute(g));
    } catch (e) {
      console.error(
        id,
        e.message,
        e.stack.split('\n').find((l) => l.includes('journeyRoute'))
      );
      process.exitCode = 1;
    }
  }
}
