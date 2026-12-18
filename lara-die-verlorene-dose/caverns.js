// The same shelf is visited at +7 and -4 m. Simulation coordinates use north = +z.
// Puzzle state lives entirely in the save, while these objects describe its physical surfaces.
import { clamp, inside } from './terrain.js';

const bottom = -4,
  summit = 12;
const landings = [
  [-20, 12.4, bottom, 0],
  [-21, 4.1, summit, 0],
];
const stops = [
  [-10, 31.5, 4, 0],
  [19, 19, 1, 0],
  [-17.5, 15, bottom, 0],
];
const directions = [
  [
    'In der hohen Felswand fängt ein Prisma das Licht.',
    'Bleib auf der hellen Ader am Nordufer.',
    'Drehe das Prisma mit E nach Südost. Die zweite Linse weist zur Winde.',
  ],
  [
    'Wo der Lichtstrahl endet, liegt eine Winde.',
    'Folge dem hohen Ufer nach Osten. Sammle dort auch das Bronzerad.',
    'An der Winde im Osten den Ablauf mit E öffnen. An den Messstäben erkennst du den Pegel.',
  ],
  [
    'Der Bohrkopf hängt unter dem Einstieg.',
    'Am Südufer stehen die Reste einer Messstation. Die rote Kiste trägt einen Stern.',
    'Nimm Schlüssel und Rad. Drehe den Bohrer im Westen bis zur vierten Kerbe und besteige den Förderkorb im Süden.',
  ],
];

function nextTask({ s }) {
  const [prism, winch, drill] = s.locks;
  if (!prism.done) return 'Fange das Licht am Prisma über dem See ein.';
  if (!winch.done) return 'Folge dem Licht zur Ablaufwinde am Ostufer.';
  if (winch.water < 1) return 'Die Pegelmarken werden sichtbar. Warte, bis die Strömung nachlässt.';
  if (!drill.key) return 'Durchsuche den Messkasten auf der freigelegten Südbank.';
  if (!drill.cog) return 'Hole das Bronzerad hinter der Winde am Ostufer.';
  if (!drill.done) return 'Ziehe den Bohrer unter dem Einstieg ein · ' + drill.dial + ' / 4';
  if (s.hoist?.paused) return 'Tritt aus dem Schacht, damit der Förderkorb weiterfahren kann.';
  if (s.hoist?.moving)
    return s.hoist.passenger ? 'Halt dich am Förderkorb fest.' : 'Die Rufleine bewegt sich.';
  return s.p.y > 11
    ? 'Folge dem Sonnenlicht bis zum Ausgang.'
    : 'Fahre im Südwesten mit dem Förderkorb hinauf.';
}

export function buildCaverns(l) {
  const { add, area, item, climb, water } = l;
  l.custom = true;
  l.spawn = { x: -16.9, z: 18.6, y: 7, yaw: 1.27 };
  l.tedSpawn = { x: -16.85, z: 17.2, y: 7, yaw: 1.18 };
  l.opening = { x: 1.25, z: 24.1, y: 2.35 };
  l.ending = { x: -24, z: 3, y: 13, cameraZ: -4.6 };
  l.killY = -8;
  const slab = (x, z, w, d, top, base = -9, shape = 'shelf', type = 'floor') =>
    add(x, z, w, d, top, base, type, { hidden: true, shape });
  const incline = (x, z, w, d, from, to, axis = 'z') => {
    const b = slab(x, z, w, d, Math.max(from, to));
    b.slope = { axis, from, to };
  };
  const crag = (x, z, w, d, top, base = -9) => slab(x, z, w, d, top, base, 'crag', 'wall');
  const zone = (name, x, z, w, d, minY = -10, maxY = 30) => {
    area(name, x, z, w, d);
    Object.assign(l.areas.at(-1), { minY, maxY });
  };
  const device = (kind, x, z, y, k = 2, title = '', hidden = true) => {
    item(kind, x, z, y, k, title);
    const o = l.items.at(-1);
    o.hidden = hidden;
    return o;
  };
  const lock = (kind, x, z, y, n) => {
    const k = l.locks.length;
    l.locks.push({ x, z, y, n, k, kind, needsKey: k === 2, gx: stops[k][0], end: stops[k][1] });
    device(kind, x, z, y, k, '', kind === 'mirror');
  };

  // At full level there is one connected lake. The lowered surface remains visible
  // only in the deep pocket. Its gently terraced western lip doubles as a dive exit.
  water(0, 20, 56, 38, -5, 0, 1);
  l.pools[0].hidden = true;
  slab(0, 7, 56, 12, bottom, -9, 'salt');
  slab(0, 31, 56, 16, bottom, -9, 'salt');
  for (const side of [-1, 1]) {
    slab(side * 18, 18, 20, 10, bottom, -9, 'salt');
    for (let i = 0; i < 6; i++) slab(side * (7.5 - i), 18, 1, 10, bottom - (i + 1) * 0.36, -9, 'salt');
  }
  slab(0, 18, 4, 10, -6.5, -9, 'salt');

  // The outer shell cuts across the rectangular basin in tapering, broken strata.
  crag(0, 40, 60, 2, 28);
  crag(0, 0, 60, 2, 28);
  for (const d of [-1, 1]) crag(d * 29, 20, 2, 40, 28);
  for (const v of [
    [-27, 32, 2, 14, 22],
    [-21.5, 36.5, 5, 5, 19],
    [-17, 37, 4, 4, 16],
    [0, 37.5, 13, 3, 23],
    [22, 35.5, 12, 7, 21],
    [26.5, 29, 3, 6, 18],
    [27, 18, 2, 8, 19],
    [25.5, 7, 5, 14, 22],
    [20.5, 2, 5, 2, 15],
    [8, 2.5, 17, 3, 18],
    [-7, 3, 14, 4, 20],
    [-16, 3.5, 4, 5, 21],
    [-27, 5, 2, 8, 23],
    [-26.5, 17, 3, 11, 17],
    [-23, 17.5, 4, 4, 5],
    [9, 13.5, 2.5, 3.5, 2.4],
    [12.5, 14, 4.5, 2.5, -0.9],
    [-11, 17, 2, 3, -0.25],
    [-8, 22.5, 3, 1.5, 1.8],
    [6, 25.5, 5, 2, 2.3],
  ])
    crag(...v);

  // West: fissure and projecting cornice. The two climbable pitches provide
  // a way out after a fall into the lake, even before the prism has been used.
  slab(-20.5, 17.5, 9, 7, 7, 4.25);
  slab(-16, 12, 5, 4, 1.2);
  climb('ladder', -16.8, 10, 1.2, bottom);
  climb('rope', -17.8, 14, 7, 1.2);
  for (let i = 0; i < 10; i++) {
    const x = -20 + i * 0.44;
    incline(x, 21.5 + i, 6.8 + 0.65 * Math.sin(i), 1, 7 - i * 0.3, 7 - (i + 1) * 0.3);
  }
  crag(-25.5, 26.5, 1.8, 3.9, 5.1);
  slab(-23.8, 26.5, 3.6, 4, 5.2, 1.9);
  slab(-22.7, 26.5, 2.4, 2.6, 5.2, 1.9);
  // The narrow shelf can be jumped from the bend. A lower spur catches short jumps.
  slab(-21.5, 26.5, 2, 3.1, 4.9);
  slab(-17, 31, 5, 5, 4);
  slab(-10.5, 31, 9, 8, 4);
  slab(-12.5, 36.5, 6, 3, 4);
  crag(-12.5, 34.5, 6, 1.6, 7, 5.12);
  crag(-13.7, 25.4, 3.5, 2.8, 5.7);
  crag(-24.1, 15.3, 1.7, 2.2, 8.5, 7);
  crag(-10, 36.7, 1.2, 3.4, 10, 4);
  crag(-7, 33.9, 1.4, 2.1, 11, 4);
  lock('mirror', -10, 30, 4, 3);
  device('relic', -13, 36.5, 4, 0, '', false);
  device('relic', -24.5, 26.7, 5.2, 1, '', false);

  // North: inclined shelves descend past the geode toward the survey camp.
  for (let i = 0; i < 10; i++)
    incline(
      -5 + 2 * i,
      31 + 1.8 * Math.sin(0.49 * i),
      2,
      6.1 + 0.95 * Math.cos(0.8 * i),
      4 - 0.3 * i,
      4 - 0.3 * (i + 1),
      'x'
    );
  slab(9, 35.6, 2, 3.8, 1.6);
  slab(10, 37.3, 4, 2.2, 1.6);
  device('relic', 10, 37.3, 1.6, 2, '', false);
  slab(16, 28.5, 4, 7, 1);
  slab(21, 25, 6, 11, 1);
  slab(24.5, 24, 2, 5, 1);
  slab(21, 18.5, 8, 3, 1);
  crag(19, 27.5, 1.25, 2.5, 3.2, 1);
  // The winch frame and drill carriage obstruct the camera as well as Lara.
  slab(21, 21.18, 2.5, 1.45, 3.21, 1, 'machine', 'statue');
  slab(21, 20.31, 0.98, 0.56, 2.91, 1, 'machine', 'statue');
  slab(-20.1, 18.2, 1.1, 2.44, 4.3, bottom, 'machine', 'statue');
  lock('drain', 21, 20, 1, 0);
  device('cog', 24, 24, 1, 2, 'Bronzerad der Winde nehmen', false);

  // South: a walkable, scalloped shoreline. The current conceals the survey
  // box until the drain is open. The dry outer bank shelters Ted from the rockfall.
  for (let i = 0; i < 14; i++) {
    const x = 21 - 0.45 * i;
    incline(x, 16.55 - 0.9 * i, 4.7 + 0.6 * Math.sin(i * 0.7), 0.9, 1 - (5 * (i + 1)) / 14, 1 - (5 * i) / 14);
  }
  crag(0, 11.9, 5, 1.4, 1.35);
  crag(-7.6, 12.8, 2.5, 1.6, -1.25);
  crag(6.9, 13.6, 1.45, 2.9, -0.15);
  crag(-14.3, 5.7, 3.3, 2.1, 1.2);
  crag(15.5, 10.5, 1.7, 2.4, -1.55);
  crag(2.8, 23.9, 1.9, 2.4, 1.1);
  crag(-11, 6.4, 1.5, 2, 0.7);
  crag(-11, 11.1, 1.4, 2.4, 1.6);
  crag(-11, 8.8, 3.1, 4.2, 1.6, -0.65);
  crag(6.5, 6.3, 2.3, 2.3, 0.3);
  device('key', 3, 9, bottom, 2, 'Sternenschlüssel aus dem Messkasten nehmen', false);
  device('relic', -12.6, 7.4, bottom, 3, '', false);
  device('relic', 0, 18, -6.5, 4, '', false);
  l.traps.push({ type: 'fall', x: -5.5, z: 9.7, y: bottom, k: 1 });
  lock('gear', -18.7, 18, bottom, 4);

  // South-west shaft: the platform and both call lines belong to one saved hoist.
  const lift = slab(-21, 8, 5, 5, bottom, -4.45, 'cage', 'platform');
  const seat = device('cage', -21, 8, bottom);
  const lowCall = device('ropeCall', -19.6, 11.7, bottom);
  const highCall = device('ropeCall', -19.3, 4.6, summit);
  slab(-22, 3.25, 8, 4.5, summit, 10.6);
  crag(-25, 8.1, 2.4, 5.2, 19);
  device('exit', -24, 3, summit, 2, 'Durch den Lichtkamin in die Wüste', false);
  l.cage = lift;
  zone('Geodenherz', -12, 36.8, 6, 3.1, 3.5);
  zone('Echowarte', -24.25, 26.5, 4.8, 5.6, 4);
  zone('Lichtkamin', -21.5, 6, 10, 10, 1.5);
  zone('Prismendom', -9.5, 31.2, 14, 9, 2);
  zone('Ablaufwinde', 21, 23, 13, 14, 0.5);
  zone('Himmelsbohrer', -20, 17.5, 10, 10, -7, 1);
  zone('Abbruchkante', -20, 18.7, 14, 12, 3);
  zone('Salzbank', -1, 7.5, 36, 10, -7, -2);
  zone('Schwarzer See', 0, 20, 56, 38, -7, 1);
  zone('Die helle Ader', 0, 32, 55, 12, 0.8);

  l.target = nextTask;
  l.hint = (g) => {
    const k = g.s.locks.findIndex((a) => !a.done);
    if (k < 0 || (k === 2 && g.s.locks[1].water < 1)) return nextTask(g);
    const a = g.s.locks[k];
    if (k === 2 && a.key && !a.cog) return nextTask(g);
    return directions[k][Math.min(2, a.help++)];
  };

  l.available = ({ s }, o) => {
    const a = s.locks[2];
    if (o.kind === 'key') return !a.key && s.locks[1].water >= 1;
    if (o.kind === 'cage') return a.done && !s.hoist.moving;
    if (o.kind === 'ropeCall') return a.done && !s.hoist.moving && Math.abs(o.y - lift.top) > 0.5;
  };
  l.label = ({ s }, o) => {
    if (o?.kind === 'cage') return lift.top === bottom ? 'Förderkorb hinauf' : 'Förderkorb hinunter';
    if (o?.kind === 'ropeCall') return 'Förderkorb rufen';
    if (o?.kind === 'drain') return s.locks[0].done ? 'Ablaufwinde lösen' : 'Lichtsicherung prüfen';
    if (o?.kind === 'gear')
      return s.locks[2].key ? 'Bohrer einziehen · ' + s.locks[2].dial + ' / 4' : 'Bohrgehäuse prüfen';
  };
  l.solved = (g, k) => {
    g.s.check = [...stops[k]];
    if (k === 0) {
      g.shot = { x: 21, y: 2.3, z: 20, t: 2.2 };
      g.say('Lara · Das Licht löst die Sperre an der Winde.');
    } else if (k === 1) {
      g.shot = { x: 3, y: -0.4, z: 9, t: 2.2, overview: true };
      g.say('Lara · Der See läuft ab. Dort unten schimmert ein roter Kasten.');
    } else {
      g.shot = { x: -21, z: 8, y: -2.7, t: 1.9 };
      g.say('Lara · Der Schacht ist frei. Steig ein, Ted.');
    }
  };
  l.use = (g, o) => {
    const { s } = g;
    if (o.kind === 'drain' && !s.locks[0].done) {
      g.sound('clunk');
      g.say('Der Verschluss trägt das Zeichen des Prismas.');
      return true;
    }
    if (o.kind === 'gear' && (!s.locks[2].key || !s.locks[2].cog)) {
      g.say(nextTask(g));
      return true;
    }
    if (o !== seat && o !== lowCall && o !== highCall) return false;
    const h = s.hoist;
    if (h.moving || !s.locks[2].done) return true;
    if (o === seat && (!s.p.ground || Math.abs(s.p.y - h.y) > 0.1)) {
      g.say('Stell dich in die Mitte des Förderkorbs.');
      return true;
    }
    h.to = o === seat ? (h.y === bottom ? summit : bottom) : o.y;
    h.from = h.y;
    h.time = 0;
    h.moving = true;
    h.paused = false;
    h.passenger = o === seat;
    h.withTed = inside(lift, s.ted.x, s.ted.z, -0.13) && Math.abs(s.ted.y - h.y) < 0.14;
    if (h.withTed) s.ted.leap = null;
    g.nav = {};
    g.pose('lever', 0.47);
    g.sound('creak');
    g.say(
      o === seat
        ? h.to === summit
          ? 'Im Lichtkamin geht es aufwärts.'
          : 'Zurück zur Salzbank.'
        : 'Der Förderkorb kommt.'
    );
    g.save();
    return true;
  };
  // Restore moving geometry from the serialized phase before the first collision
  // and move the passengers by the actual vertical displacement, including on load.
  l.sync = (g, dt) => {
    const { s } = g;
    // Once the shelf is exposed only the central sink contains any water.
    // Map, swimming and Ted's dry-route search share that surviving footprint.
    const pool = l.pools[0];
    if (s.locks[1].water === 1 && pool.w !== 12) Object.assign(pool, { w: 12, d: 10, z: 18 });
    if (dt === 0 && s.time === 0) s.pitch = 0.31;
    const h = (s.hoist ??= { y: bottom, moving: false });
    if (h.moving && dt > 0) {
      // A summoned, empty car must not descend onto someone entering the shaft.
      // Stop while there is still enough headroom to walk back onto the landing.
      const obstructed =
        !h.passenger && h.to === bottom && inside(lift, s.p.x, s.p.z, 0.34) && s.p.y + 0.45 < h.y;
      if (obstructed && !h.paused) {
        h.paused = true;
        g.sound('clunk');
        g.say(nextTask(g));
      }
      if (!obstructed) {
        h.paused = false;
        h.time += dt;
      }
      const phase = clamp(h.time / 5.6, 0, 1);
      h.y = h.from + (h.to - h.from) * phase * phase * (3 - 2 * phase);
      if (h.passenger) s.p.y = h.y;
      if (h.withTed) s.ted.y = h.y;
      if (phase === 1) {
        h.y = h.to;
        h.moving = false;
        g.nav = {};
        g.sound('clank');
        if (h.passenger) {
          s.check = [...landings[Number(h.y === summit)]];
          g.say(
            h.y === summit
              ? 'Lara · Sonnenlicht! Draussen liegt Sand.'
              : 'Ted · Bitte nicht wieder nass machen.'
          );
        }
        h.arrived = true;
      }
    }
    lift.top = seat.y = h.y;
    lift.base = lift.top - 0.45;
  };
  l.afterStep = (g) => {
    const { s } = g,
      h = s.hoist;
    if (h.arrived) {
      h.arrived = false;
      g.save();
    }
    if (h.moving) {
      // Side rails close while the winding drum runs. Keep passengers within
      // the platform without touching their facing or the player's free look.
      if (h.passenger) {
        const p = s.p;
        p.x = clamp(p.x, lift.x - 1.96, lift.x + 1.96);
        p.z = clamp(p.z, lift.z - 1.96, lift.z + 1.96);
        p.y = h.y;
        p.vy = 0;
        p.ground = true;
        p.jumpDir = p.hang = p.pull = p.climb = null;
      }
      if (h.withTed) {
        const t = s.ted;
        t.x = clamp(t.x, lift.x - 2.16, lift.x + 2.16);
        t.z = clamp(t.z, lift.z - 2.16, lift.z + 2.16);
        t.y = h.y;
        t.leap = null;
      }
    }
    const a = s.locks[1];
    if (a.water === 1 && !a.exposed) {
      a.exposed = true;
      g.sound('secret');
      g.say('Die Strömung lässt nach. Der Messkasten am Südufer ist frei.');
      g.save();
    }
  };
  l.recover = ({ s }) => {
    // A fall from an upper landing never makes the call line inaccessible.
    if (s.hoist)
      Object.assign(s.hoist, {
        y: s.check[2] === summit ? summit : bottom,
        moving: false,
        passenger: false,
        withTed: false,
        arrived: false,
        paused: false,
      });
  };
}
