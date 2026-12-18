import { path } from '../lara-die-verlorene-dose/companion.js';
import { driver, harness } from './lara-route.mjs';
import { enter, start, recover, blocked } from '../lara-die-verlorene-dose/simulation.js';

// Eingaben ab Lieferhof. Das zusätzliche Szenario prüft Lastenaufzug und Rückweg,
// ohne im Browserdurchlauf den Spielstand oder die Kamera zu ersetzen.
export function monasteryRoute(g, extra = false) {
  let { run, go, hit, assert } = driver(g);
  const pick = (x, z) => {
    go(x, z);
    hit('relic');
  };
  const ride = (floor, reverse = false) => {
    go(23.5, 11.5);
    hit('hoist', { crouch: reverse });
    run(305);
    assert(g.s.p.ground && g.s.p.y === floor && g.s.hoist.y === floor, 'Halt ' + floor);
  };
  const stairs = () => {
    go(0, 6);
    go(0, 16);
  };
  go(-4.88, 5.45);
  go(-4.88, 10.34);
  go(-8.9, 10.34);
  go(-9, 5.6);
  if (extra) {
    const route = path(g.level, { x: -11, z: 6, y: 0 }, { x: -11, z: 16, y: 3 });
    assert(
      route.some((p) => p.z === 14 && p.x === -11 && p.y === 3),
      'Ted erreicht den Küchendurchlass'
    );
    assert(
      blocked(g.level, -11, 14, 3, 0.85, 0.28) && !blocked(g.level, -11, 14, 3, 0.55, 0.18),
      'Katzenöffnung passt nur Ted'
    );
    assert(
      blocked(g.level, 21, 11.5, 0) && blocked(g.level, 23.5, 14, 3) && blocked(g.level, 26, 11.5, 6),
      'Schacht vor Freigabe gesichert'
    );
  }
  pick(-14.4, 5.6);
  go(-9, 5.6);
  go(-9, 10.34);
  go(-4.8, 10.34);
  go(-4.8, 5.51);
  stairs();
  go(-6.65, 16.8);
  hit('score');
  go(-6.6, 18);
  go(-11.5, 18);
  if (extra) {
    go(-11.5, 17);
    go(-16, 17);
    hit('bell2');
    assert(g.s.locks[0].seq === 0 && !g.s.locks[0].done, 'Falscher Ton öffnet die Tür');
    go(-11.5, 17);
    go(-11.5, 18);
  }
  go(-11.5, 32.7);
  assert(g.s.p.y === 6, 'Podest');
  pick(-19, 32.7);
  go(-17.5, 32.7);
  go(-17.5, 22.15);
  assert(g.s.p.y === 9, 'Turm');
  hit('bell0');
  go(-17.5, 32.7);
  go(-11.5, 32.7);
  go(-11.5, 18);
  go(-11.5, 17);
  go(-16, 17);
  hit('bell2');
  go(-11.5, 17);
  go(-6.8, 18);
  go(-6.8, 26.45);
  pick(12.1, 26.45);
  go(12.1, 21.8);
  hit('bell1');
  assert(g.s.locks[0].done, 'Melodie');
  run(60);
  go(12, 19.5);
  go(17.4, 19.5);
  go(17.4, 18.05);
  for (let j = 0; j < 3; j++) {
    go(19.4 + j, 18.05);
    hit('block');
  }
  assert(g.s.locks[1].done, 'Bremse');
  go(17.65, 18.05);
  go(17.65, 15.7);
  hit('key');
  go(23.5, 15.6);
  run(160);
  go(23.5, 11.5);
  if (extra) {
    hit('hoist');
    run(50);
    const save = JSON.parse(JSON.stringify(g.s));
    assert(save.hoist.y > 3 && save.hoist.y < 6, 'Fahrt in Gang');
    assert(
      blocked(g.level, 21, 11.5, 0) && blocked(g.level, 23.5, 14, 3) && blocked(g.level, 26, 11.5, 6),
      'Schacht in Fahrt gesichert'
    );
    run(210, { y: 1, run: true });
    assert(g.s.p.z < 14 && g.s.p.ground && g.s.p.y === 6, 'Bei gedrückter Richtung sicher angekommen');
    enter(g, save);
    ({ run, go, hit, assert } = driver(g));
    assert(g.s.p.y === 3 && g.s.hoist.y === 3 && !g.s.hoist.visited, 'Letzter Halt beim Laden');
    ride(0, true);
    go(18.5, 11.5);
    go(4.85, 11.5);
    go(4.85, 6);
    stairs();
    go(0, 16.45);
    go(12, 16.45);
    go(12, 19.5);
    go(17.4, 19.5);
    go(17.4, 16);
    go(23.5, 15.6);
    hit('callLift');
    run(160);
  }
  ride(6);
  if (extra) {
    assert(!blocked(g.level, 26, 11.5, 6) && blocked(g.level, 23.5, 14, 3), 'Nur der obere Halt ist offen');
    ride(0);
    ride(6, true);
  }
  go(28.35, 11.5);
  pick(28.35, 7.65);
  go(28.35, 11.5);
  go(28.35, 26.5);
  if (extra) {
    go(16, 26.5);
    assert(g.s.p.y === 3, 'Rücktreppe');
    go(28.35, 26.5);
    assert(g.s.p.y === 6, 'Rücktreppe aufwärts');
  }
  go(28.35, 29.7);
  go(15.2, 29.7);
  const east = () => {
    go(15.2, 35.6);
    hit('lever2');
    go(15.2, 29.7);
  };
  if (!extra) east();
  go(-3.4, 29.7);
  go(-3.4, 35.6);
  hit('lever');
  go(-3.4, 36.5);
  go(-7.15, 36.5);
  pick(-7.15, 29.6);
  go(-7.15, 36.45);
  go(-3.4, 36.45);
  go(-3.4, 29.7);
  if (extra) {
    go(15.2, 29.7);
    east();
  }
  go(6, 29.7);
  assert(
    g.s.locks.every((v) => v.done),
    'Sakristeien'
  );
  if (extra) {
    recover(g);
    ({ run, go, hit, assert } = driver(g));
    const { x, z, y } = g.s.p;
    assert(y === 6 && !blocked(g.level, x, z, y), 'Freier Kontrollpunkt');
  }
  go(6, 39.1);
  hit('exit');
  const s = g.s;
  assert(
    s.found.length === 5 && s.areas.includes('Glockenturm') && s.areas.includes('Chorgalerie'),
    'Funde und Gebiete'
  );
  return { id: s.id, finds: s.found.length, areas: s.areas.length, solved: 3, hp: s.p.hp };
}
if (typeof window === 'undefined' && process.argv[1]?.endsWith('lara-monastery.mjs')) {
  for (const extra of [false, true]) {
    const g = harness();
    enter(g, start(11));
    console.log(monasteryRoute(g, extra));
    if (!g.finished) throw Error('Stollen nicht erreicht');
  }
}
