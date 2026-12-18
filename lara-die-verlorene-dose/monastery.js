// Kapitel 11. x nach Osten, z nach Norden, alle Masse in Metern.
// Der Hof, das Refektorium und der Chor sind drei echte Haltestellen desselben Schachts.
import { inside } from './terrain.js';

const stopNames = ['Lieferhof', 'Refektorium', 'Chorgalerie'];
const stopY = [0, 3, 6];
const atStop = (f) => f.y === stopY[f.target];
const riding = (deck, p) => inside(deck, p.x, p.z, -0.25) && Math.abs(p.y - deck.top) < 0.14;

export function buildMonastery(l) {
  const { add, area, item, prop, locks, traps, gates, items } = l;
  l.custom = true;
  l.spawn = { x: 0, z: 1.5, y: 0, yaw: 0 };
  l.tedSpawn = { x: -1.5, z: 1.5, y: 0 };
  l.opening = { x: -2.55, y: 6.55, z: 10.4 };
  l.ending = { x: 6, y: 7, z: 36 };
  // Der Bauplan dient gleichzeitig als Grundriss, Kollisionskörper und Massvorlage der Fassaden.
  const block = (x1, x2, z1, z2, base, top, type = 'wall', finish = 'stone') =>
    add((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1, top, base, type, { hidden: true, finish });
  const floor = (x1, x2, z1, z2, y, finish = 'stone', base = -1) =>
    block(x1, x2, z1, z2, base, y, 'floor', finish);
  const north = (x1, x2, z, y, h = 4.8, finish) =>
    block(x1, x2, z - 0.22, z + 0.22, y, y + h, 'wall', finish);
  const side = (x, z1, z2, y, h = 4.8, finish) => block(x - 0.22, x + 0.22, z1, z2, y, y + h, 'wall', finish);
  const pier = (x, z, y, h) => block(x - 0.31, x + 0.31, z - 0.31, z + 0.31, y, y + h, 'wall', 'pier');
  const roof = (x1, x2, z1, z2, y) => block(x1, x2, z1, z2, y, y + 0.24, 'roof', 'timber');
  const rise = (x1, x2, z1, z2, from, to, n, axis = 'z', wood = false) => {
    const dx = axis === 'x' ? (x2 - x1) / n : 0,
      dz = dx ? 0 : (z2 - z1) / n;
    for (let j = 0; j < n; j++) {
      const y = from + ((to - from) * (j + 1)) / n;
      const x = x1 + j * dx,
        z = z1 + j * dz,
        u = dx ? x + dx : x2,
        v = dz ? z + dz : z2;
      block(
        Math.min(x, u),
        Math.max(x, u),
        Math.min(z, v),
        Math.max(z, v),
        wood ? y - 0.31 : from - 0.2,
        y,
        'step',
        wood ? 'timber' : 'step'
      );
    }
  };
  const door = (x, z, w, d, y, k) => {
    const b = add(x, z, w, d, y + 4, y, 'gate', { k, side: w < d, sill: y, hidden: true, finish: 'door' });
    gates.push(b);
  };
  const special = (kind, x, z, y, k, label) => {
    item(kind, x, z, y, k, label);
    return Object.assign(items.at(-1), { hidden: true });
  };

  // Lieferhof. Der frühere Warenweg läuft unter der Küchenlaube zum Felsdurchlass.
  floor(-21, 21, -4, 14, 0, 'court');
  floor(21, 30, -4, 9, 0, 'court');
  north(-21, 30, -4, 0, 2.15, 'parapet');
  side(-21, -4, 14, 0, 3.6);
  side(30, -4, 9, 0, 3.6);
  north(21, 30, 9, 0, 2.15, 'parapet');
  side(-18, 4, 14, 0, 4.6);
  north(-18, -8, 4, 0, 4.6);
  north(-18, -13, 13.8, 0, 4.6);
  north(-10, -8, 13.8, 0, 4.6);
  side(-8, 4, 7, 0, 4.6);
  side(-8, 11.4, 14, 0, 4.6);
  roof(-18, -8, 4, 14, 4.6);
  // Kellerwand, Herd und hölzerne Vorratsstufen. Ted schlüpft oben unter dem Querbalken durch.
  block(-17.9, -15.8, 7, 11, 0, 2.1, 'wall', 'hearth');
  rise(-13, -10, 7.5, 12.5, 0, 3, 5);
  floor(-13, -10, 12.5, 14, 3, 'timber', 2.75);
  block(-13, -10, 13.45, 14.3, 3.78, 6.4, 'lintel', 'timber');
  block(-13.5, -13, 7.4, 14, 0, 4.5, 'wall', 'timber');
  block(-10, -9.5, 7.4, 14, 0, 4.5, 'wall', 'timber');
  item('relic', -14.8, 5.6, 0, 0);
  rise(-3.6, 3.6, 7, 14, 0, 3, 16);
  for (const x of [-3.95, 3.95]) {
    for (let j = 0; j < 4; j++) block(x - 0.32, x + 0.32, 7 + j * 1.75, 8.75 + j * 1.75, 0, 1.2 + 0.75 * j);
  }
  // Hof. Offene Arkaden begrenzen den Garten, ohne die Sicht zum Turm zu versperren.
  floor(-21, 26, 14, 28, 3, 'terrace');
  north(-21, -13.5, 14, 3, 2.1, 'parapet');
  north(-9.5, -4.2, 14, 3, 1.2, 'parapet');
  north(4.2, 15, 14, 3, 1.2, 'parapet');
  side(-21, 14, 34.5, 3, 6.4);
  block(-4, 8, 18.9, 23.9, 3, 3.27, 'floor', 'grass');
  block(0.1, 3.6, 19.7, 23.2, 3.27, 4.05, 'wall', 'spring');
  for (const x of [-5, 2, 9]) for (const z of [18, 24.8]) pier(x, z, 3, 4.25);
  roof(-8.9, 14.9, 14, 18.6, 7.25);
  roof(-8.9, 14.9, 24.2, 28, 7.25);
  for (const x of [-5.6, 9.6]) roof(x - 2.9, x + 2.9, 18.6, 24.2, 7.25);
  side(-9, 14, 16, 3, 5.7);
  side(-9, 20, 34.5, 3, 6.4);
  north(-21, -14, 20.5, 3, 5.7);
  north(-14, -9, 20.5, 6.8, 1.9);
  roof(-21, -9, 14, 20.5, 8.7);
  item('bell2', -16, 18, 3, 0, 'Hohe Glocke der Westkapelle');
  item('bell1', 12.1, 21.8, 3, 0, 'Mittlere Glocke am Ostbogen');
  special('score', -6.5, 16.05, 3, 0, 'Läutordnung lesen');
  traps.push({ type: 'swing', x: 6.9, z: 16.2, y: 3, k: 0 });
  prop('torch', -19, 19, 3);
  item('relic', 12.1, 26.5, 3, 2);

  // Der Treppenturm wendet am Schreibpult nach Süden. Die beiden Läufe schliessen genau an.
  floor(-21, -9, 28, 34.5, 3, 'terrace');
  rise(-13.8, -9.3, 23.5, 30.5, 3, 6, 17);
  floor(-21, -9, 30.5, 34.5, 6, 'terrace', 3);
  rise(-20.7, -14.45, 30.5, 23.5, 6, 9, 17);
  floor(-21, -14.45, 20.5, 23.5, 9, 'terrace', 3);
  side(-14.15, 20.5, 30.5, 3, 7.05);
  north(-21, -9, 34.5, 3, 11);
  side(-21, 20.5, 34.5, 9.4, 4.65);
  side(-9, 20.5, 34.5, 9.4, 4.65);
  north(-21, -14.45, 20.6, 9, 1.05, 'parapet');
  roof(-21, -9, 20.5, 34.5, 14);
  item('bell0', -17.5, 21.98, 9, 0, 'Tiefe Glocke des Turms');
  item('relic', -19.3, 33.4, 6, 1);
  prop('torch', -10.4, 32.9, 6);

  // Refektorium, Lastplatte und separate Treppe für den Rückweg.
  side(15, 14, 17.5, 3, 5.8);
  side(15, 21.5, 28, 3, 5.8);
  side(15, 17.5, 21.5, 7, 1.8);
  door(15, 19.5, 0.55, 4, 3, 0);
  north(15, 21, 14, 3, 5.8);
  side(26, 14, 25, 3, 5.8);
  roof(15, 26, 14, 28, 8.8);
  block(16.4, 24, 22.8, 23.98, 3, 4, 'wall', 'table');
  north(17, 26, 24.85, 3, 3.55);
  rise(17, 23.5, 25.1, 27.94, 3, 6, 15, 'x');
  floor(23.5, 26, 25.1, 28, 6, 'terrace', 3);
  const returnGate = block(25.76, 26.1, 25, 28, 6, 9.65, 'gate', 'service');
  item('block', 19.4, 19.5, 3, 1);
  item('key', 17.65, 15.15, 3, 2, 'Sternenschlüssel aus dem Bremsrad ziehen');
  prop('torch', 24.9, 22.5, 3);

  // Schacht ohne unsichtbaren Boden. Jede Haltestelle hat ihren eigenen Seilzug.
  const deck = block(21, 26, 9, 14, -0.38, 0, 'platform', 'deck');
  const safeDoors = [
    block(20.86, 21.14, 9, 14, 0, 10, 'gate', 'chain'),
    block(21, 26, 13.86, 14.14, 3, 10, 'gate', 'chain'),
    block(25.86, 26.14, 9, 14, 6, 10, 'gate', 'chain'),
  ];
  north(21, 26, 9, 0, 10, 'cage');
  const button = special('hoist', 23.5, 11.5, 0, 1, 'Lastenaufzug bedienen');
  for (const [n, [x, z]] of [
    [19.7, 11.5],
    [23.5, 15.4],
    [27.45, 11.5],
  ].entries()) {
    const o = special('callLift', x, z, stopY[n], 1, 'Aufzug rufen · ' + stopNames[n]);
    o.stop = n;
  }
  // Der Obergang überblickt den Hof. Die Nische liegt jenseits des Schachts auf festem Grund.
  floor(26, 30, 6.5, 35, 6, 'terrace');
  side(30, 6.5, 35, 6, 2.1, 'parapet');
  north(26, 30, 6.5, 6, 1.4, 'parapet');
  side(26, 6.5, 9, 6, 2.1, 'parapet');
  north(20, 30, 35, 6, 5);
  item('relic', 28.7, 7.65, 6, 3);
  floor(-9, 26, 28, 37, 6, 'choir');
  north(-9, 15, 28, 6, 5.6, 'choir');
  north(15, 26, 28, 6, 3.4);
  side(-9, 28, 37, 6, 5.6);
  north(-9, 4, 37, 6, 5.6);
  north(8, 26, 37, 6, 5.6);
  // Die beiden Sakristeien haben getrennte Zugänge, die Chorempore liegt eine Etage darüber.
  for (const x of [1.5, 10.5]) side(x, 31.6, 37, 6, 5.6);
  north(-9, -5.5, 31.6, 6, 2.55);
  north(-1.5, 1.5, 31.6, 6, 5.6);
  north(10.5, 13, 31.6, 6, 5.6);
  north(17, 20, 31.6, 6, 5.6);
  side(20, 31.6, 37, 6, 5.6);
  side(26, 35, 37, 6, 5.6);
  roof(-9, 20, 28, 37, 11.6);
  floor(-8.8, -5.5, 28, 31.38, 8.55, 'timber', 8.27);
  rise(-8.8, -5.5, 36.48, 31.8, 6, 8.55, 12, 'z', true);
  item('relic', -7.2, 29.4, 8.55, 4);
  item('lever', -3.45, 35.6, 6, 2, 'Westriegel lösen');
  item('lever2', 15.2, 35.6, 6, 2, 'Ostriegel lösen');
  north(1.5, 4, 35, 6, 5.6);
  north(8, 10.5, 35, 6, 5.6);
  north(4, 8, 35, 10, 1.6);
  door(6, 35, 4, 0.55, 6, 2);
  floor(4, 8, 37, 41, 6, 'choir');
  for (const x of [4, 8]) side(x, 35, 41, 6, 5.6);
  north(4, 8, 41, 6, 5.6);
  roof(4, 8, 37, 41, 11.6);
  item('exit', 6, 39.2, 6, 0, 'Durch den Bergstollen weiterreisen');
  for (const x of [3, 9]) prop('torch', x, 34, 6);

  locks.push(
    { k: 0, kind: 'bells', x: -17.5, z: 21.98, y: 9, start: 14, gx: 15, end: 19.5 },
    { k: 1, kind: 'block', x: 19.4, z: 19.5, y: 3, start: 14, gx: 23.5, end: 14, n: 3 },
    { k: 2, kind: 'lever', x: 15.2, z: 35.6, y: 6, start: 28, gx: 6, end: 35, needsKey: true }
  );
  area('Hof der drei Glocken', 3, 21, 24, 14);
  area('Refektorium', 20.5, 20.95, 10.9, 13.8);
  area('Beide Sakristeien', 5.5, 32.5, 29, 9);
  area('Lieferhof', 1, 7, 14, 14);
  area('Klosterküche', -13, 9, 10, 10);
  area('Westkapelle', -15, 17.2, 12, 6.4);
  area('Schreibstube', -15, 32.5, 12, 4);
  area('Glockenturm', -15, 25.5, 12, 10);
  area('Chorgalerie', 28, 20, 4, 26);
  area('Bergstollen', 6, 39, 4, 4);

  // Kollision auch für Mobiliar, Säulen und Baumstämme. Dekorative Details bleiben im Kunstmodul.
  const fixture = (x, z, y, w, d, h) => add(x, z, w, d, y + h, y, 'statue', { hidden: true, noMap: true });
  fixture(-6.15, 7.59, 0, 1.97, 1.87, 1.88);
  fixture(-6.5, 15.6, 3, 1.23, 0.63, 1.42);
  for (const x of [-8.65, -4.15, 4.15, 8.8, 14.6]) fixture(x, 14.1, 3, 0.59, 0.56, 3.95);
  for (const x of [-6.8, 7.6]) fixture(x, 13.3, 0, 1.2, 1.2, 7);
  for (const x of [-2.2, 6.2]) fixture(x, 21.35, 3.27, 1.2, 1.2, 5);
  fixture(1.85, 21.45, 4.05, 3.5, 3.5, 0.4);
  fixture(1.85, 21.45, 4.45, 0.63, 0.63, 1.5);
  for (const [x, y, z] of [
    [-16, 3, 18],
    [12.1, 3, 21.8],
    [-17.5, 9, 21.98],
  ]) {
    for (const j of [-1, 1]) fixture(x + 1.23 * j, z, y, 0.14, 0.14, 3.56);
  }
  const verticalRanges = [
    [2, 5],
    [2, 5],
    [5, 9],
    [-1, 2],
    [-1, 3],
    [2, 5],
    [5, 7],
    [2, 10],
    [5, 7],
    [5, 7],
  ];
  for (const [i, a] of l.areas.entries()) [a.minY, a.maxY] = verticalRanges[i];
  const next = (f, reverse) => (f.target + (reverse ? 2 : 1)) % 3;
  l.available = ({ s }, o) => {
    const f = s.hoist;
    if (o.kind === 'score') return !s.locks[0].done;
    if (o.kind === 'hoist') return s.locks[1].done && atStop(f) && riding(deck, s.p);
    if (o.kind === 'callLift') return atStop(f) && (!s.locks[1].done || f.target !== o.stop);
    if (o.kind === 'key') return s.locks[1].done && !s.locks[2].key;
    if (o.kind === 'block') return s.locks[0].done && !s.locks[1].done;
    if (o.kind === 'lever' || o.kind === 'lever2')
      return s.locks[1].done && !s.locks[2][o.kind === 'lever' ? 'left' : 'right'];
  };
  l.label = ({ s }, o) => {
    if (o.kind === 'hoist')
      return 'Seil ziehen · ' + stopNames[next(s.hoist, s.p.crawl)] + '  (C + E umgekehrt)';
    if (o.kind === 'callLift' && !s.locks[1].done) return 'Bremse untersuchen';
  };
  l.target = ({ s }) => {
    const [t, w, c] = s.locks,
      f = s.hoist;
    if (!t.done)
      return (
        'Drei Glocken · ' +
        t.seq +
        '/3 · ' +
        ['Tiefe Turmglocke', 'Hohe Westglocke', 'Mittlere Glocke am Ostbogen'][t.seq]
      );
    if (!w.done) return 'Refektorium · Den Wappenstein auf die Lastplatte schieben.';
    if (!c.key) return 'Das Bremsrad im Speisesaal trägt einen Sternenschlüssel.';
    if (!f.visited) return 'Mit dem Lastenaufzug zur Chorgalerie fahren.';
    if (!c.done)
      return (
        'Sakristeien · ' +
        (+c.left + +c.right) +
        '/2 · ' +
        (c.left ? 'Ostriegel lösen.' : c.right ? 'Westriegel lösen.' : 'Die beiden Riegel lösen.')
      );
    return 'Der Bergstollen hinter dem Chor ist offen.';
  };
  l.hint = (g) => {
    const { s } = g,
      [t, w, c] = s.locks;
    if (!t.done)
      return [
        'Im Hof liegt die Läutordnung auf einem Pult. Die grösste Glocke klingt am tiefsten.',
        'Die Treppen in der Westkapelle führen zur grossen Glocke. Oben um die Trennwand wenden.',
        [
          'Zuerst in den Turm. Von der Westkapelle nach Norden, am Schreibpult umkehren und weiter hinauf.',
          'Zurück zum Glockenseil unten in der Westkapelle.',
          'Durch den Kreuzgang nach Osten zur Glocke vor dem Speisesaal.',
        ][t.seq],
      ][Math.min(2, t.help++)];
    if (!w.done) return 'Im Ostsaal dreimal von Süden schieben. C + E zieht den Stein wieder zurück.';
    if (!c.key) return 'Neben der Saaltür liegt der Sternenschlüssel im grossen Bremsrad an der Südwand.';
    if (!s.hoist.visited)
      return 'Östlich des Bremsrads am Seil rufen. Auf der Plattform E drücken, bis die Chorgalerie erreicht ist.';
    if (!c.done)
      return 'Nimm oben die Ostgalerie nach Norden. Hinter den Türen links und rechts des Chors liegen beide Riegel.';
    return l.target(g);
  };
  l.use = (g, o, pull) => {
    const { s } = g,
      f = s.hoist;
    if (o.kind === 'score') {
      g.say(
        'Chorbuch · Erst die grosse Glocke im Turm. Dann die kleine im Westen. Zuletzt die mittlere im Osten.'
      );
      g.sound('clink');
      return true;
    }
    if (o.kind.startsWith('bell')) {
      f.bell = Number(o.kind.at(-1));
      f.struck = s.time;
    }
    if (o.kind !== 'hoist' && o.kind !== 'callLift') return false;
    if (!s.locks[1].done) {
      g.say('Lara · Das Seil ist blockiert. Die Bremse sitzt oben im Speisesaal.');
      return true;
    }
    if (!atStop(f)) return true;
    if (o.kind === 'hoist' && (!s.p.ground || !inside(deck, s.p.x, s.p.z, -0.58))) {
      g.say('Lara · Erst ganz auf die Plattform.');
      return true;
    }
    const goal = o.kind === 'callLift' ? o.stop : next(f, pull);
    if (goal !== f.target) {
      f.target = goal;
      g.nav = {};
      g.sound('creak');
      g.pose('lever', 0.45);
      g.say('Lastenaufzug · ' + stopNames[goal]);
      g.save();
    }
    return true;
  };
  l.solved = (g, k) => {
    const { s } = g;
    if (k === 0) {
      s.check = [11, 19.5, 3];
      g.shot = { x: 15, y: 4.5, z: 19.5, t: 1.95, side: true };
      g.say('Drei Riegel heben sich. Der Weg in den Speisesaal ist frei.');
    } else if (k === 1) {
      s.check = [17.3, 17.2, 3];
      s.hoist.target = 1;
      g.shot = { x: 23.5, y: 3.2, z: 11.5, t: 2.1 };
      g.say('Die Bremse gibt nach. Etwas glänzt am Bremsrad.');
    } else {
      s.check = [6, 32.2, 6];
      s.hoist.peal = s.time;
      g.shot = { x: 6, y: 7.7, z: 35, t: 2.1 };
      g.say('Lara · Hörst du das? Auf der anderen Seite des Bergs antwortet eine Glocke.');
    }
  };
  // Plattform und drei Schutzketten verwenden denselben Fahrzustand. Nur ein bündiger Halt
  // entriegelt den Übergang. Bei unterbrochener Fahrt wird der letzte Halt wiederhergestellt.
  l.sync = (g, dt) => {
    const { s } = g,
      f = (s.hoist ??= { y: 0, target: 0, last: 0, visited: false });
    if (!dt && !atStop(f)) {
      const y = stopY[f.last];
      for (const a of [s.p, s.ted])
        if (inside(deck, a.x, a.z)) {
          Object.assign(a, { y, leap: null });
          if (a === s.p) Object.assign(a, { ground: true, vy: 0, hang: null, pull: null });
        }
      f.target = f.last;
      f.y = y;
    }
    const old = f.y;
    const arrive = stopY[f.target];
    if (old !== arrive) {
      const dy = Math.sign(arrive - old) * Math.min(Math.abs(arrive - old), dt * 2.05);
      f.y = Math.abs(arrive - old) <= Math.abs(dy) ? arrive : old + dy;
      for (const a of [s.p, s.ted]) {
        if (!inside(deck, a.x, a.z)) continue;
        if (a !== s.p || a.ground || a.y <= f.y) {
          a.y = f.y;
          if (a === s.ted) a.leap = null;
        }
      }
      if (atStop(f)) {
        f.last = f.target;
        g.sound('clank');
        g.nav = {};
        if (f.target === 2) {
          f.visited = true;
          if (inside(deck, s.p.x, s.p.z)) s.check = [28, 13.2, 6];
        }
      }
    }
    deck.top = button.y = f.y;
    deck.base = f.y - 0.38;
    returnGate.disabled = f.visited;
    for (const [i, door] of safeDoors.entries()) {
      const open = atStop(f) && f.target === i && s.locks[1].done;
      // Am offenen Halt bleibt oberhalb des begehbaren Türrahmens ein Sturz.
      door.base = stopY[i] + (open ? 2.7 : 0);
      door.open = open;
    }
  };
  l.afterStep = (g, dt) => {
    const { s } = g,
      f = s.hoist;
    // Echte Türkontakte statt Timer. Ted wählt die Vorratsstufen, falls er der Küche nahe ist.
    if (!f.noted && s.p.y >= 2.9 && s.p.z > 14 && s.p.z < 24 && !s.locks[0].done) {
      f.noted = true;
      g.line(0);
    }
    if (!f.refectory && s.p.x > 15.6 && s.p.x < 26 && s.p.z > 14 && s.p.y === 3 && !s.locks[1].done) {
      f.refectory = true;
      g.line(1);
    }
    if (!f.choir && s.p.z > 28 && s.p.y === 6 && s.p.x < 20 && s.locks[1].done) {
      f.choir = true;
      g.line(2);
    }
    if (f.peal !== undefined) {
      const now = s.time - f.peal;
      for (const [j, n] of [0, 2, 1].entries()) {
        const when = 0.35 + j * 0.62;
        if (now >= when && now - dt < when) {
          g.sound('bell' + n);
          f.bell = n;
          f.struck = s.time;
        }
      }
    }
  };
}
