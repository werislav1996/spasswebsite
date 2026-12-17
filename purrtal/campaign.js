// Persistent campaign state and the optional equipment room.
((root) => {
  'use strict';
  const chapters = ['Keramikhalle', 'Waschküche', 'Küchendienst', 'Luftpost', 'Lichtarchiv', 'Nachtschicht'];
  const total = chapters.length * 6;
  const list = (a) =>
    Array.isArray(a) ? [...new Set(a.filter((id) => Number.isInteger(id) && id > 0 && id <= total))] : [];
  function restore(saved = {}) {
    const p = { current: 1, unlocked: 1, best: {}, night: 0, streak: null, daily: null, ...saved };
    p.won = list(p.won);
    p.paper = list(p.paper);
    if (!p.best || typeof p.best !== 'object') p.best = {};
    const within = (value) => Math.max(1, Math.min(total, Math.floor(value) || 1));
    p.unlocked = within(p.unlocked);
    p.current = within(p.current);
    if (p.won.includes(18) && p.unlocked <= 18) {
      p.unlocked = 19;
      if (p.justFinished || p.current === 18) p.current = 19;
      p.justFinished = false;
    }
    // Finish the active 18-room shuffle before switching a saved night to the larger pool.
    if (p.streak && p.streak.expansionAt == null)
      p.streak.expansionAt = 18 * (1 + Math.floor(p.streak.round / 18));
    return migrate(p);
  }
  const rules = 4;
  // Keep old scores comparable on unchanged layouts. A full daily run
  // is versioned as a unit, since it can include a rebuilt chamber.
  const revised = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 25]);
  const difficulties = {
    soft: {
      name: 'Schmusekater',
      timeScale: 1.5,
      speedScale: 0.8,
      aimScale: 1.4,
      note: 'Mehr Zeit, stärkere Zielhilfe und häufige sichere Punkte.',
    },
    normal: {
      name: 'Laborkater',
      timeScale: 1,
      speedScale: 1,
      aimScale: 1,
      note: 'Normale Maschinen und ein sicherer Punkt nach jeder Etappe.',
    },
    pro: {
      name: 'Professor Ted',
      timeScale: 0.8,
      speedScale: 1,
      aimScale: 0.65,
      note: 'Schalte zusätzlich das Bodensiegel beim Bon frei. Kürzere Zeitfenster, Rückkehr zum Start bei Stürzen.',
    },
  };
  const rewards = [
    [12, 'collar', 'Namensschild'],
    [24, 'cuffs', 'Goldene Pfotenbänder'],
    [36, 'glasses', 'Wissenschaftlerbrille'],
    [54, 'cap', 'Laborantenmütze'],
    [72, 'colors', 'Mint & Orchidee'],
    [90, 'lounge', 'Dianas Pausenraum'],
    [108, 'gold', 'Goldene Maschinenprobe'],
    [108, 'festive', 'Festliches Labor-Outfit'],
  ];
  function starCount(p) {
    return Object.values(p.stars).reduce((n, v) => n + (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1), 0);
  }
  function unlock(p) {
    const count = starCount(p),
      fresh = [];
    for (const [min, id, label] of rewards) {
      if (count < min || p.unlocks.includes(id)) continue;
      p.unlocks.push(id);
      fresh.push(label);
    }
    return fresh;
  }
  const map = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? { ...x } : {});
  function migrate(p) {
    p.legacyBest = map(p.legacyBest ?? p.best);
    p.records = map(p.records);
    p.dailyRecords = map(p.dailyRecords);
    p.secrets = list(p.secrets).filter((n) => n <= 12);
    p.artifacts = list(p.artifacts).filter((n) => p.secrets.includes(n));
    const stars = map(p.stars);
    p.stars = {};
    for (const id of p.won) p.stars[id] = 1 | (stars[id] & 6);
    p.unlocks = [];
    unlock(p);
    p.gear = Object.fromEntries(p.unlocks.filter((k) => k !== 'lounge').map((k) => [k, !!p.gear?.[k]]));
    return p;
  }
  const pars = [
    1, 4, 2, 2, 2, 3, 2, 2, 4, 2, 4, 3, 3, 4, 3, 3, 4, 3, 2, 0, 2, 0, 2, 2, 3, 2, 2, 4, 3, 4, 2, 2, 5, 4, 4,
    4,
  ];
  function par(id, difficulty = 'normal') {
    // Two bonus placements for the compulsory visit to the parcel deck in 22.
    return pars[id - 1] + (difficulty === 'soft' ? 1 : difficulty === 'pro' ? { 22: 2, 26: 1 }[id] || 0 : 0);
  }
  // The independent mastery star is evaluated only at the open exit.
  // Each predicate has a matching input route, see purrtal-expansion.test.cjs.
  const mastery = [
    ['Mit einem einzigen Durchgang ankommen.', (r) => r.player.warps === 1],
    ['Beide Abteile in genau zwei Durchgängen besuchen.', (r) => r.player.warps === 2],
    ['Die Dose beim ersten Ablegen auf die Waage stellen.', (r, s) => s.firstDropOnPad],
    ['Die Dose anstupsen, ohne sie zu tragen.', (r, s) => s.pushes > 0 && !s.pickups],
    [
      'Nach nur einem Durchgang auf der fahrenden Ablage landen.',
      (r, s) => r.player.warps === 1 && s.deckLandings > 0 && !r.failures,
    ],
    ['Beide Lieferungen ohne Rückruf und Verlust zustellen.', (r, s) => !s.recalls && !r.failures],
    ['Die Waage beim ersten Abwurf treffen.', (r, s) => s.launches === 1 && !r.failures],
    ['Drei Durchgänge ohne Bodenkontakt schaffen.', (r, s) => s.airWarps >= 3],
    ['Über eine bewegliche Klappe auf die Galerie gelangen.', (r, s) => s.movingWarps > 0 && !r.failures],
    [
      'Das Mikrofon mit einem einzigen Ruf durch die Klappen erreichen.',
      (r, s) => s.meows === 1 && s.viaMeows === 1,
    ],
    ['Alle drei Ohren in nur drei Rufen erreichen.', (r, s) => s.meows === 3 && !s.wrongEars],
    ['Für den gesamten Waschgang genau einmal miauen.', (r, s) => s.meows === 1],
    ['Martins Dose ohne erneutes Greifen zur Waage bringen.', (r, s) => s.pickups === 1 && !s.recalls],
    [
      'Die Dose beim ersten Besuch auf dem Korb bergen.',
      (r, s) => s.deckLandings === 1 && s.pickups === 1 && r.player.warps === 3,
    ],
    ['Den ersten Öffnungszyklus nutzen.', (r, s) => s.timerStarts === 1],
    ['Die Dose durch die Klappen schicken, ohne sie zu tragen.', (r, s) => !s.pickups && r.canWarps > 0],
    ['Die Leitstelle mit einem einzigen Abwurf öffnen.', (r, s) => s.launches === 1 && !r.failures],
    ['Die Küchendose durch eine Klappe bringen.', (r) => r.canWarps > 0],
    [
      'Im ersten Flug das bewegliche Postdeck treffen.',
      (r, s) => s.landedJet && s.deckLandings > 0 && r.flights === 1 && !r.failures,
    ],
    ['Die vergessene Dose durch die Klappen nachholen.', (r) => r.canWarps > 0 && r.player.warps >= 2],
    ['Beide Flüge ohne zweiten Anlauf schaffen.', (r) => r.flights === 2 && !r.failures],
    [
      'Die Dose einmal per Luftdüse verschicken, ohne selbst zu fliegen.',
      (r) => r.flights === 0 && r.canFlights === 1,
    ],
    ['Die Wandklappe im ersten Flug treffen.', (r, s) => r.flights === 1 && s.jetWarps === 1],
    [
      'Einmal rufen und gleich den ersten Flug nehmen.',
      (r, s) => s.meows === 1 && r.flights === 1 && s.timerStarts <= 1,
    ],
    [
      'Beide Brückenteile mit insgesamt drei Schüssen ausfahren.',
      (r) => r.placing <= 3 && r.lit.every(Boolean),
    ],
    ['Den Lichtweg mit einer Drehung ausrichten.', (r, s) => s.rotations === 1 && r.lit[0]],
    [
      'Mit höchstens drei Drehungen und zwei Klappen auskommen.',
      (r, s) => s.rotations <= 3 && r.placing <= 2,
    ],
    ['Zuerst den zweiten Empfänger belichten.', (r, s) => s.firstLight === 1],
    [
      'Für Licht und Ruf dieselbe erste Klappe benutzen.',
      (r, s) => s.slotPlacements[0] === 1 && s.meows === 1 && s.viaMeows === 1,
    ],
    ['Beide Empfänger mit der ersten Viererfolge verbinden.', (r) => r.placing <= 4 && r.lit.every(Boolean)],
    ['Ohne Sturz auf dem ersten Flug den Zielsteg treffen.', (r) => !r.failures && r.flights === 1],
    ['Genau einen Echo-Ted rufen.', (r, s) => s.echoes === 1],
    ['Beide Rufe ohne Verwechslung abschliessen.', (r, s) => s.meows === 2 && !s.wrongEars],
    ['Die Dose mit dem ersten Abruf zustellen.', (r, s) => !s.recalls && s.launches === 1],
    [
      'Beide Düsen ohne erneuten Start nutzen.',
      (r, s) => r.flights === 2 && s.timerStarts <= 1 && !r.failures,
    ],
    [
      'Die Heimlieferung ohne Neustart, Rückruf oder Sturz schaffen.',
      (r, s) => !r.restarted && !s.recalls && !r.failures,
    ],
  ];
  // Optional commentary only. Route history must never lock an exit.
  function finishLine(run) {
    const id = run.level.id;
    if (id === 4 && run.stats.pickups && !run.stats.pushes) return '4.direct';
    if (id === 10 && run.stats.directCalls) return '10.direct';
    if (id === 20 && !run.flights) return '20.direct';
    if (id === 22 && !run.canFlights) return '22.direct';
    if (
      run.stats.directCalls ||
      (run.level.exitZone && !run.player.warps && !run.flights) ||
      (run.level.jets?.length && !run.flights && !run.canFlights)
    )
      return 'free.route';
    if ([7, 12, 14, 15, 16, 17, 34].includes(id) && !run.canWarps) return 'free.delivery';
    return '';
  }
  function recordKey(id, mode = 'story', difficulty = 'normal', variant = '') {
    const revision = mode !== 'secret' && revised.has(id) ? rules : 3;
    return [revision, mode, difficulty, id, variant].join('/');
  }
  function archivedRecord(progress, id, difficulty) {
    return revised.has(id) ? progress.records[[3, 'story', difficulty, id, ''].join('/')] : null;
  }
  function attempt(p, key) {
    const r = (p.records[key] ||= {});
    r.attempts = (r.attempts || 0) + 1;
  }
  function finish(p, key, run, elapsed, difficulty, story) {
    const entry = (p.records[key] ||= {}),
      id = run.level.id;
    const prev = { ...entry },
      betterTime = elapsed < (prev.time ?? Infinity),
      betterGates = run.placing < (prev.gates ?? Infinity);
    entry.time = Math.min(elapsed, prev.time ?? Infinity);
    entry.gates = Math.min(run.placing, prev.gates ?? Infinity);
    entry.completions = (entry.completions || 0) + 1;
    entry.warps = (entry.warps || 0) + run.player.warps;
    const result = { prev, betterTime, betterGates, earned: 0, fresh: [], unlocks: [] };
    if (story) {
      if (!p.won.includes(id)) p.won.push(id);
      const old = p.stars[id] || 0;
      result.earned =
        1 | (run.placing <= par(id, difficulty) ? 2 : 0) | (mastery[id - 1][1](run, run.stats) ? 4 : 0);
      p.stars[id] = old | result.earned;
      result.fresh = [1, 2, 4].filter((bit) => result.earned & bit && !(old & bit));
      result.unlocks = unlock(p);
    }
    return result;
  }
  const receipts = [
    'Zweiter Frühstücksteller',
    'Zwei linke Pfoten',
    'Dosenpfand',
    'Kosten für Tischkante',
    'Wäsche ohne Garantie',
    'Zuschlag für Nachschlag',
    'Luftpost',
    'Vier Flugsocken',
    'Doppelte Buchung',
    'Mikrofon mit Fell',
    'Anrufbeantworter',
    'Schonwaschgang',
    'Schallschutz für Martin',
    'Klarspüler',
    'Nachtzuschlag',
    'Miete für Arbeitsplatte',
    'Dosenöffner',
    'Verpackung gratis',
    'Porto für vier Pfoten',
    'Fensterplatz',
    'Zwei Zwischenstopps',
    'Zerbrechlich · mit Fisch',
    'Luftloch',
    'Expresszuschlag',
    'Ersatzbirne',
    'Knick in der Optik',
    'Sechs Meter Licht',
    'Doppelbelichtung',
    'Lesebrille für Ted',
    'Archivgebühr',
    'Ladestrom',
    'Ein zweiter Kater',
    'Reihenfolge korrigiert',
    'Pfand für ein Echo',
    'Überstunden',
    'Karton ohne Inhalt',
  ];
  // Players can try the new systems immediately, without changing campaign progress.
  const workshop = {
    id: 0,
    workshop: true,
    sandbox: true,
    name: 'Maschinenprobe',
    objective: 'Teste die Maschinen. Durch die Tür geht es zurück.',
    hint: 'Miaue vor dem Ohr, greif nach dem Spiegel oder starte am Zeitrelais das Band. Im Pausenmenü kannst du jedes Gerät zurücksetzen.',
    solution:
      'Beim Zeitrelais läuft das Band erst nach drei Sekunden an. Setze eine Klappe auf den Lift rechts hinten und halte ihn mit der Pfote an. Setze I dort, wo das Licht auf die weisse Stirnwand trifft. Setze II gegenüber dem runden Empfänger an der Seitenwand. Die Düse trägt dich zur Waage. Miaue dort und geh ein paar Schritte zur Seite.',
    spawn: [0, 0, 6.4, 0, -0.08],
    exit: [4.7, 0, 6.75],
    boxes: [],
    ears: [],
    pit: [],
    cans: [[2, 0, 4.1]],
    panels: [
      [-1.55, 1.75, -8, '+z', 5.4, 3.5],
      [-6, 1.3, -3.1, '+x', 2.2, 2.6],
      [6, 1.7, 2.16, '-x', 4.26, 3.4],
    ],
    jets: [[0, 0, 3.4, 0, 7.6, -5.14]],
    pads: [[0, 0, -3.06]],
    echo: true,
    echoPads: [0],
    beams: [{ from: [-1.55, 1.13, 7.88], dir: '-z', target: [5.88, 1.13, -3.1], normal: '-x' }],
  };
  root.PurrCampaign = {
    chapters,
    total,
    receipts,
    workshop,
    restore,
    rules,
    difficulties,
    rewards,
    starCount,
    par,
    mastery,
    recordKey,
    archivedRecord,
    finishLine,
    attempt,
    finish,
  };
})(window);
