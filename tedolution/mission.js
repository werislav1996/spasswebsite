import { supplies } from './supplies.js';
import { rooms } from './world/terrain.js';
export const names = [
  'Die Landung',
  'Der Kathedralenplatz',
  'Die brennende Avenue',
  'Die letzte Brücke',
  'Der Maschinendom',
  'Die letzte Bastion',
  'Der letzte Kreuzzug',
];
export const levels = ['Rekrut', 'Veteran', 'Elite', 'Kommandant'];
// Keep the sequence of checkpoint indices stable. A change of position within
// a hold belongs to the same wave schedule and uses the same checkpoint.
const zone = (x, depth, radius = 0) => ({ x, z: -depth, radius });
const indoor = (chapter, room) => {
  const { x, z } = rooms(chapter)[room];
  return { x, z, radius: 3.6 };
};
const push = (area, title, waves, radio) => ({ ...area, title, waves, radio });
const use = (z, x, title, radio, action = 'activate') => ({ z: -z, x, title, radio, action });
const hold = (area, title, time, waves, radio, second) => ({ ...push(area, title, waves, radio), time, second });
const boss = (kind, radio) => ({
  ...push(zone(0, 82), 'Besiege ' + ['Gromm', 'Vorax', 'Malachor'][kind - 24], [[kind]], radio),
  boss: kind,
});
const station = (z, x = 0) => use(z, x, 'Rüste den Trupp aus', 'supply', 'supply');
const exit = (radio) => use(97, 0, 'Öffne das Schott', radio, 'exit');
export const chapters = [
  [
    push(
      zone(0, 20, 10),
      'Sichere die Landezone',
      [
        [0, 0, 1, 0],
        [0, 1, 0, 1, 2],
      ],
      'landing'
    ),
    use(20, 6, 'Aktiviere das Leitfeuer', 'beacon'),
    push(
      indoor(0, 0),
      'Sichere das Frachtterminal rechts',
      [
        [0, 1, 1, 2, 0, 0],
        [2, 3, 1, 0, 0, 1],
      ],
      'rescue'
    ),
    hold(
      zone(-8, 77, 7),
      'Halte den linken Landeplatz',
      25,
      [
        [1, 2, 0, 0, 1],
        [3, 1, 2, 0, 0],
        [3, 2, 1, 1, 0, 0],
        [0, 0, 3, 1, 1, 2],
      ],
      'evac'
    ),
    exit('door'),
  ],
  [
    push(
      zone(-8, 18, 6),
      'Entsetze die Vorhut links',
      [
        [0, 1, 0, 2, 0, 0, 1, 0],
        [1, 3, 0, 0, 2, 1, 3, 0],
        [5, 1, 3, 0, 0, 2],
      ],
      'church'
    ),
    use(20, -8, 'Schliesse die westliche Schleuse', 'west'),
    hold(
      zone(-11, 27, 5),
      'Halte die Treppe zur Seitenkapelle',
      56,
      [
        [0, 2, 1, 4, 1, 3, 0, 1],
        [6, 3, 2, 1, 4, 0],
        [5, 2, 3, 4, 3, 1, 0],
        [3, 2, 4, 5, 3],
        [6, 6, 1, 0, 1, 3],
        [7, 2, 2, 3, 0, 0],
        [4, 4, 2, 0, 3, 3, 5],
      ],
      'steps'
    ),
    push(
      zone(10, 83, 6),
      'Sichere das rechte Portal',
      [
        [3, 4, 4, 5, 1, 0, 1, 2],
        [6, 6, 0, 3, 1, 3, 2],
        [2, 6, 4, 4, 5, 1],
        [7, 3, 0, 2, 4, 1],
      ],
      'portal'
    ),
    station(96, 6),
    exit('avenue'),
  ],
  [
    push(
      zone(9, 19, 6),
      'Durchbrich die rechte Flanke',
      [
        [0, 16, 1, 17, 5, 18, 0, 17, 2, 19, 1, 16],
        [19, 4, 0, 1, 2, 20, 21, 17, 18],
        [5, 2, 3, 1, 22, 18, 16, 16, 20, 17],
      ],
      'iron'
    ),
    use(20, 8, 'Sprenge die Strassensperre', 'barricade'),
    push(
      zone(-11, 44, 5),
      'Stoppe den Panzerzug an der Zollhalle',
      [
        [16, 17, 20, 18, 21, 22, 19],
        [23, 21, 17, 16, 16, 19],
        [19, 19, 17, 21, 17, 18, 22],
        [20, 23, 22, 17, 18, 19, 21],
      ],
      'convoy'
    ),
    station(50, -8),
    boss(24, 'gromm'),
    exit('grommDead'),
  ],
  [
    push(
      zone(-10, 22, 6),
      'Erreiche den Brückenkopf',
      [
        [0, 0, 4, 4, 1, 3, 2, 1, 4],
        [3, 6, 4, 5, 1, 2, 4, 0],
      ],
      'bridge'
    ),
    use(20, -6, 'Schliesse den Magnetanker', 'anchor'),
    hold(
      zone(-7, 48, 6),
      'Verteidige den Übergang links',
      57,
      [
        [1, 2, 3, 0, 4, 4, 4, 0],
        [5, 6, 0, 0, 3, 4, 2, 1],
        [3, 2, 4, 6, 6, 1, 1, 3],
        [7, 4, 2, 4, 0, 1],
        [1, 4, 1, 6, 3, 4, 6, 2],
        [5, 4, 3, 2, 6, 1, 4],
      ],
      'swarm',
      { ...indoor(3, 1), title: 'Halte das Stellwerk rechts' }
    ),
    boss(25, 'vorax'),
    exit('voraxDead'),
  ],
  [
    push(
      zone(-11, 16, 5),
      'Brich den Ring im Westen',
      [
        [8, 8, 9, 10, 11, 8],
        [8, 12, 8, 9, 13, 10],
        [9, 10, 8, 11, 13, 12],
        [14, 8, 10, 9, 9, 11, 8],
      ],
      'ash'
    ),
    use(20, -12, 'Starte Verteiler I · Kühlung', 'power1'),
    hold(
      indoor(4, 0),
      'Schütze die Spule im Turbinenraum',
      45,
      [
        [9, 11, 8, 12, 8, 13],
        [10, 8, 14, 9, 11, 8],
        [8, 12, 9, 9, 11, 10],
        [12, 13, 8, 15, 10, 9],
      ],
      'coil'
    ),
    use(50, 12, 'Starte Verteiler II · Zündung', 'power2'),
    station(50, 1),
    push(
      zone(-9, 79, 6),
      'Störe die Resonanz am Westpfeiler',
      [
        [14, 15, 9, 8, 13, 10, 11],
        [13, 11, 9, 12, 8, 14, 8],
        [15, 8, 9, 12, 13, 10, 14],
        [13, 14, 10, 10, 12, 9, 8],
        [15, 9, 13, 14, 8, 10, 15],
      ],
      'resonance'
    ),
    use(80, -12, 'Starte Verteiler III · Netz', 'power3'),
    exit('powerOn'),
  ],
  [
    push(
      zone(8, 21, 6),
      'Sammle die Verteidiger rechts',
      [
        [5, 4, 1, 3, 9, 12, 8, 14, 18, 22, 17, 21, 19],
        [6, 0, 4, 15, 13, 10, 23, 21, 17, 20, 22, 8],
      ],
      'bastion'
    ),
    use(20, 5, 'Kopple die Geschützleitung', 'link'),
    hold(
      zone(-8, 50, 7),
      'Sichere das linke Relais',
      48,
      [
        [3, 6, 0, 2, 4, 1, 4, 8, 9, 12, 11, 15],
        [23, 21, 19, 16, 17, 14, 10, 13, 12, 4, 0, 2],
        [5, 7, 1, 0, 6, 11, 8, 13, 14, 22, 20, 17, 19],
        [18, 22, 20, 21, 23, 10, 9, 12, 1, 0, 2, 4],
        [15, 14, 9, 8, 8, 3, 2, 6, 5, 21, 23, 17, 16],
      ],
      'sync'
    ),
    use(50, -8, 'Überbrücke den Ausfall', 'outage'),
    hold(
      zone(9, 80, 6),
      'Halte den rechten Wall',
      39,
      [
        [7, 5, 4, 6, 4, 0, 2, 22, 19, 23, 21, 20, 16],
        [11, 13, 12, 14, 8, 9, 15, 5, 4, 3, 0, 1, 2],
        [23, 20, 21, 22, 10, 15, 8, 9, 7, 5, 6, 2],
        [15, 15, 13, 9, 8, 7, 4, 6, 23, 22, 18, 17, 20],
      ],
      'last'
    ),
    station(96, -7),
    exit('elevator'),
  ],
  [
    push(
      zone(-9, 19, 6),
      'Erobere die linke Plattform',
      [
        [9, 11, 8, 13, 10, 14, 15, 8],
        [14, 15, 9, 12, 13, 8, 8],
        [15, 14, 12, 9, 11, 10, 8],
        [9, 11, 8, 8],
      ],
      'reactor'
    ),
    use(20, -7, 'Löse die erste Verriegelung', 'seal1'),
    push(
      indoor(6, 1),
      'Vertreibe die Garde aus der Relaiskammer',
      [
        [12, 8, 9, 11, 10, 15, 14, 13],
        [15, 15, 8, 9, 13, 10, 12],
        [14, 8, 9, 11, 8],
        [14, 15, 15, 9, 8, 12, 13, 10],
      ],
      'order'
    ),
    use(50, 8, 'Löse die zweite Verriegelung', 'seal2'),
    boss(26, 'malachor'),
    use(96, 0, 'Aktiviere die Orbitalgeschütze', 'generator', 'finish'),
  ],
];
export const upgrades = {
  damage: 'Geschossschaden',
  rate: 'Feuerrate',
  armor: 'Panzerung',
  reload: 'Nachladen',
  special: 'Impulsaufladung',
  melee: 'Nahkampfkraft',
  grenades: 'Granatenvorrat',
  support: 'Truppunterstützung',
};
export function startMission({
  sim,
  chapter,
  index = 0,
  wave = 0,
  difficulty = 1,
  dispatch,
  obstacles = [],
  taken = [],
  limit = 18,
}) {
  let active = [],
    queue = [],
    waves = 0,
    elapsed = 0,
    since = 0,
    triggered = false,
    serial = 0,
    delayed = 0,
    guards = [],
    current;
  const p = sim.player;
  const loot = supplies(sim, chapter, wave, taken);
  const objective = {
    loot,
    chapter,
    index,
    wave,
    progress: { power: 0, phase: 1, defense: 0, collapse: 0, finale: 0, landing: 1 },
    get current() {
      return current;
    },
    step,
    select,
    get boss() {
      return active.find((e) => e.kind >= 24 && !e.dead);
    },
    get remaining() {
      return queue.length + active.filter((e) => !e.dead).length;
    },
    get elapsed() {
      return elapsed;
    },
  };
  function select(n) {
    objective.index = n;
    objective.progress.stage = n;
    active = [];
    waves = elapsed = since = serial = delayed = 0;
    triggered = false;
    queue = [];
    if (wave) {
      const amount = 5 + wave * 2,
        types = Array.from(
          { length: Math.min(50, amount) },
          (_, i) => ((wave + i) % 3) * 8 + ((i * 5 + wave) % Math.min(8, wave + 2))
        );
      if (wave % 5 === 0) types.push(24 + ((wave / 5 - 1) % 3));
      current = push(zone(0, 50), 'Welle ' + wave, [types], 'horde');
      current.horde = true;
    } else current = chapters[chapter][n];
    const cleared = wave ? [] : chapters[chapter].slice(0, n);
    objective.progress.power = chapter === 4 ? cleared.filter((o) => o.action === 'activate').length : 0;
    objective.progress.collapse = cleared.some((o) => o.boss === 25) ? 1 : 0;
    objective.progress.phase = cleared.some((o) => o.boss === 26) ? 3 : 1;
    objective.progress.defense = !current.time && cleared.some((o) => o.time) ? 1 : 0;
    for (const [i, a] of sim.squad.slice(1).entries())
      a.post = chapter === 5 && current.time
        ? { x: current.x + [-4, 0, 4][i], z: current.z + [3, -3, 3][i] }
        : null;
    dispatch('radio', current.radio);
    if ((chapter === 1 || chapter === 3 || chapter === 5) && !guards.length)
      for (const sign of [-1, 1]) guards.push(sim.spawn('guard', sign * 4, p.z - 7));
    if (current.waves && (!n || wave)) start();
  }
  function start() {
    triggered = true;
    addWave();
    if (current.boss) dispatch('arrival', current.boss);
  }
  const climbingSides = new Set();
  function addWave() {
    climbingSides.clear();
    const group = current.waves[waves++];
    queue.push(...group);
    if (!current.boss && !wave && difficulty >= 2)
      queue.push(group[0], ...(difficulty === 3 ? [group.at(-1), group[1] ?? group[0]] : []));
    since = 0;
    deploy();
  }
  function deploy() {
    let count = sim.units.filter((u) => !u.dead && typeof u.kind === 'number').length;
    while (queue.length && count < limit) {
      const kind = queue.shift(),
        side = (serial % 2 ? 1 : -1) * (current.x > 0 ? -1 : 1),
        row = Math.floor(serial / 2);
      let x = 0,
        z = wave && kind >= 24 ? -64 : current.z;
      if (kind < 24) {
        for (let retry = 0; retry < 24; retry++) {
          const flank = (waves > 1 || wave) && serial % 3 === 0;
          x = side * (1.8 + ((row * 3.7 + retry * 2.6) % 12));
          z = Math.max(-100, Math.min(2, current.z + (flank ? 12 : -1) - ((row * 5 + retry * 3) % 11)));
          if (
            Math.hypot(x - p.x, z - p.z) > 7 &&
            !obstacles.some(
              (o) =>
                !o.destroyed &&
                !o.overhead &&
                Math.abs(o.x - x) < o.w / 2 + 1 &&
                Math.abs(o.z - z) < o.d / 2 + 1
            )
          )
            break;
        }
      }
      const u = sim.spawn(kind, x, z);
      // The bridge has two open parapets at the defensive line.
      if (
        chapter === 3 &&
        !wave &&
        current.time &&
        waves > 1 &&
        kind < 7 &&
        kind !== 4 &&
        !climbingSides.has(side)
      ) {
        const edge = side * 15.25,
          opening = waves % 2 ? -46.38 : -69.38;
        if (Math.hypot(edge - p.x, opening - p.z) > 8) {
          sim.space.place(u, edge, opening);
          climbingSides.add(side);
          u.climb = 1;
          u.lift = -1.8;
          u.yaw = (side * Math.PI) / 2;
        }
      }
      active.push(u);
      count++;
      serial++;
    }
  }
  function next() {
    if (wave) {
      dispatch('intermission', wave);
      return;
    }
    if (current.action === 'exit') {
      dispatch('next', chapter + 1);
      return;
    }
    if (current.action === 'finish') {
      dispatch('victory');
      return;
    }
    const last = current;
    select(objective.index + 1);
    if (last.boss || current.boss || last.action || last.time || chapter === 0 || current.time) {
      sim.refill(true);
      dispatch('save');
    }
    if (last.action === 'supply') dispatch('supply');
    if (last.boss === 25) dispatch('bridge');
  }
  function step(dt, input) {
    objective.context = '';
    objective.marker = current;
    const canUse = input.interact && !sim.usedInteraction && !p.context && !p.melee && !p.dodge && !p.vault;
    const item = !p.context && loot.near();
    if (item) {
      objective.context = item.name + ' aufnehmen';
      if (canUse && loot.take(item)) {
        objective.context = '';
        return;
      }
    }
    const dist = Math.hypot(current.x - p.x, current.z - p.z);
    if (current.action) {
      objective.title = current.title;
      if (dist < 3.3) {
        objective.context = current.title;
        if (canUse) {
          dispatch('interact');
          next();
        }
      }
      return;
    }
    if (!triggered && (dist < (current.boss ? 23 : 30) || p.z < current.z + 16)) start();
    if (!triggered) {
      objective.title = current.title;
      return;
    }
    active = active.filter((a) => !a.dead);
    if (queue.length) deploy();
    const remaining = objective.remaining;
    let near = dist < current.radius;
    if (!current.time || near) elapsed += dt;
    since += dt;
    if (current.time) {
      const previous = objective.progress.defense;
      objective.progress.defense = Math.min(1, elapsed / current.time);
      if (previous < 0.5 && objective.progress.defense >= 0.5) {
        dispatch('radio', current.radio + 'Half');
        if (current.second) {
          current = { ...current, ...current.second };
          objective.marker = current;
          near = Math.hypot(current.x - p.x, current.z - p.z) < current.radius;
          dispatch('position', current.title);
        }
      }
      const seconds = Math.max(0, Math.ceil(current.time - elapsed));
      objective.title = current.title + ' · ' + seconds + ' s' + (!near && seconds ? ' · pausiert' : '');
    } else
      objective.title =
        current.title +
        (current.boss ? '' : ' · ' + waves + '/' + current.waves.length + ' · ' + remaining + ' Kontakte');
    if (objective.boss) objective.progress.phase = objective.boss.phase;
    if (
      waves < current.waves.length &&
      queue.length === 0 &&
      (current.time ? elapsed >= (current.time * waves) / current.waves.length : remaining <= 1 && since > 3)
    ) {
      addWave();
      return;
    }
    if (remaining && (!current.time || elapsed >= current.time) && active.length > 0 && active.length <= 3) {
      objective.marker = active.reduce((a, b) =>
        Math.hypot(p.x - a.x, p.z - a.z) < Math.hypot(p.x - b.x, p.z - b.z) ? a : b
      );
      if (current.time) objective.title = 'Sichere die Stellung · ' + remaining;
    }
    if (!remaining && waves === current.waves.length && (!current.time || elapsed >= current.time)) {
      if (!wave && !current.boss && !current.time && !near) {
        objective.title = 'Zum Ziel · ' + current.title;
        return;
      }
      delayed += dt;
      if (delayed > 0.85) next();
    }
  }
  select(index);
  return objective;
}
