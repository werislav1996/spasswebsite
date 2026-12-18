// The optional branches are their own simulations. Their seals face into the main rooms.
((root) => {
  'use strict';
  const { V, nightRoom, series, mirror, basis } = root.PurrGame;
  const { par, difficulties } = root.PurrCampaign;
  const seals = [
    [3, -5.94, 1.15, -6.72, '+x'],
    [6, 1.02, 1.18, -0.445, '-z'],
    [8, -5.94, 2.38, -3.16, '+x'],
    [12, 5.94, 1.58, 5.12, '-x'],
    [14, -4.78, 1.08, 7.94, '-z'],
    [18, 1.396, 3.62, -5.6, '+x'],
    [20, -5.94, 1.02, 6.87, '+x'],
    [23, -5.94, 1.17, 4.66, '+x'],
    [26, 5.94, 1.05, -6.14, '-x'],
    [30, 5.94, 1.28, -6.55, '-x'],
    [33, 5.94, 1.04, -4.17, '-x'],
    [36, 5.94, 2.95, -6.72, '-x'],
  ];
  const partition = [0, 3.5, 0, 12, 7, 0.14, 'grate'];
  const side = [-6, 1.55, 4, '+x', 3.7, 3.1],
    back = [0, 1.55, -8, '+z', 4.6, 3.1];
  const desk = [-4.45, 0.45, -5.68, 2.9, 0.9, 1.16, 'gum'];
  const printer = { at: [2.82, 3.2, -2.64], heights: [3.2], switch: [0, 0, 1.97] };
  function branch(number, name, artifact, objective, hint, solution, extra) {
    return {
      id: 0,
      secret: number,
      name,
      artifact,
      objective,
      hint,
      solution,
      spawn: [0, 0, 5.9, 0, -0.07],
      exit: [4.4, 0, -6.55],
      panels: [side, back],
      boxes: [partition, desk],
      cans: [],
      pads: [],
      ears: [],
      pit: [],
      ...extra,
    };
  }
  const secrets = [
    branch(
      1,
      'Martins Büro',
      'Protokoll mit Pfotenabdruck',
      'Finde die Unterschrift auf Martins Akte.',
      'Du kannst durch das Regal hindurch zielen.',
      'Verbinde die linke Wand mit der Wand hinter dem Gitter. Lauf durch die linke Klappe zum Schreibtisch.',
      {
        exitZone: [-6, 6, -8, -0.07],
        exit: [-4.43, 0, -4.02],
        boxes: [partition, desk, [4.64, 1.4, -5.31, 2.72, 2.8, 1.52, 'gum']],
      },
    ),
    branch(
      2,
      'Verbotene Speisekammer',
      'Zweite Ration',
      'Entsperre das Dosenlager von beiden Seiten.',
      'Eine Waage steht vor dem Gitter und eine dahinter.',
      'Stell die linke Dose auf die Waage im ersten Raum. Verbinde die Seitenwand und die Rückwand. Nimm die zweite Dose mit und setze sie auf der hinteren Waage ab.',
      {
        cargoPads: [0, 1],
        cans: [
          [-1, 0, 4],
          [1.36, 0, 4],
        ],
        pads: [
          [-2.8, 0, 2.32],
          [1.86, 0, -3.72],
        ],
      },
    ),
    branch(
      3,
      'Sockenarchiv',
      'Einzelne Wollsocke',
      'Erreiche das oberste Wäschefach.',
      'Die Schwerkraft erledigt die Zustellung.',
      'Setze II hoch über das Fach, I vor dir auf den Boden. Lauf hinein und halte dich oben links.',
      {
        exitZone: [-6, 6, -8, -3.64],
        spawn: [1.18, 0, 6.2, 0, -0.24],
        panels: [
          [1.18, 0, 3.05, '+y', 2.5, 2.8],
          [1.18, 4.05, -8, '+z', 4, 2.6],
        ],
        exit: [-3.9, 2.75, -6.07],
        boxes: [
          [0, 1.375, -5.82, 12, 2.75, 4.36, 'ledge'],
          [-3.7, 0.65, 0.6, 4.6, 1.3, 3, 'gum'],
        ],
      },
    ),
    branch(
      4,
      'Waschmaschine 404',
      'Vermisste Steuerplatine',
      'Finde den Ausgang in der hinteren Trommel.',
      'Im mittleren Fach geht es durch das Seitengitter weiter.',
      'Setze I links und II hinten. Geh durch I. Ziele jetzt durch das seitliche Gitter auf die rechte Aussenwand, versetze I dorthin und geh zurück durch II.',
      {
        exitZone: [1.42, 6, -8, -0.07],
        boxes: [partition, [1.35, 3.5, -4, 0.14, 7, 8, 'grate'], [3.7, 3.5, 0.2, 4.6, 7, 0.16, 'glass']],
        panels: [side, [-1.25, 1.55, -8, '+z', 3.6, 3.1], [6, 1.55, -2.35, '-x', 3.54, 3.1]],
      },
    ),
    branch(
      5,
      'Dianas Kaffeeküche',
      'Private Sprachnotiz',
      'Ruf den Pausendienst hinter Glas.',
      'Miaue vor dem Mikrofon neben der hinteren Platte oder ruf durch die Klappe.',
      'Verbinde die linke Seitenwand mit der Fläche neben dem Ohr. Miaue durch die linke Klappe und tritt ein.',
      {
        boxes: [
          [-4, 3.5, 0, 4, 7, 0.18, 'glass'],
          [1, 3.5, 0, 6, 7, 0.18, 'grate'],
          [5, 3.5, 0, 2, 7, 0.18, 'glass'],
          desk,
        ],
        panels: [side, [0, 1.58, -8, '+z', 2.35, 3.16]],
        ears: [[1.77, 1.25, -7.8]],
      },
    ),
    branch(
      6,
      'Der Kühlschrank',
      'Eisgekühlte Reserve',
      'Liefere eine Dose ins Kühlfach.',
      'Verbinde den Boden unter der Ausgabe mit der Wand bei der Waage.',
      'Klappe I kommt unter den Spender, II an die hintere Wand. Geh zum Pult und löse den Abwurf mit Stoss aus.',
      {
        cargoPads: [0],
        exit: [4.46, 0, 3.76],
        dropper: printer,
        pads: [[-2.57, 0, -4.15]],
        boxes: [partition, [0, 1.45, -4.78, 0.22, 2.9, 6.44, 'glass']],
        pit: [[-2.57, -5.87, 3.8, 1.72]],
        panels: [
          [2.82, 0, -2.64, '+y', 2.2, 2.8],
          [-2.57, 1.48, -8, '+z', 2, 2.5],
        ],
      },
    ),
    branch(
      7,
      'Paketstation Null',
      'Unzustellbares Paket',
      'Leite die falsche Sendung zurück.',
      'Das Paket ist bereits im Lager. Die Waage ist bei dir.',
      'Trage die Dose über die linke Wand und die Rückwand zur Waage. Oder verbinde den Boden unter dem Paket mit der Keramik am Gitter vor dem Förderband. Die Zustellung übernimmt das Band.',
      {
        cargoPads: [0],
        exit: [4.45, 0, 4.9],
        // Flush with the front of the grate. The parcel lands at the start
        // of the belt while Ted can stay on the receiving side.
        panels: [side, back, [1.06, 0, -4.82, '+y', 2.16, 2.6], [-2.54, 1.55, 0.07, '+z', 2.26, 3.1]],
        cans: [[1.06, 0, -4.82]],
        pads: [[2.3, 0, 1.98]],
        machines: [
          {
            kind: 'belt',
            at: [-0.87, 0, 1.98],
            w: 5.12,
            d: 1.46,
            dir: [1, 0, 0],
            speed: 1.55,
            mode: 'standard',
          },
        ],
      },
    ),
    branch(
      8,
      'Luftpost verloren',
      'Ungeöffneter Brief',
      'Erreiche den Briefkasten hinter der Glaswand.',
      'Der grüne Pfeil schickt dich über die Trennwand.',
      'Stell dich mittig vor die Düse. Lauf auf den Pfeil und lass dich zur Galerie tragen. Der Brief liegt rechts am Ausgang.',
      {
        exitZone: [-6, 6, -8, -1.9],
        spawn: [-0.6, 0, 6.86, 0, -0.18],
        exit: [4.17, 1.55, -6.63],
        panels: [side, [0, 3.1, -8, '+z', 3.55, 3.1]],
        boxes: [
          [0, 0.775, -4.95, 12, 1.55, 6.1, 'ledge'],
          [0, 0.7, 0.22, 12, 1.4, 0.14, 'glass'],
        ],
        jets: [[-0.6, 0, 3.8, 0, 7.8, -7.5]],
        pit: [[0, 0.12, 12, 3.99]],
      },
    ),
    branch(
      9,
      'Spiegelkabinett',
      'Spiegelscherbe',
      'Finde die freie Seite hinter den Scheiben.',
      'Zwei Felder sehen gleich aus. Nur eines hat einen Weg zum Ausgang.',
      'Setze I auf die linke Wand bei dir und II auf die rechte der beiden hinteren Platten. Prüfe den Durchblick und tritt ein.',
      {
        exitZone: [0.09, 6, -8, -0.07],
        panels: [side, [2.64, 1.66, -8, '+z', 3.72, 3.32], [-2.64, 1.66, -8, '+z', 3.72, 3.32]],
        boxes: [partition, [0, 3.5, -4, 0.18, 7, 8, 'glass']],
        machines: [{ kind: 'mirror', at: [-2.74, 1.15, -3.05], angle: Math.PI / 4 }],
      },
    ),
    branch(
      10,
      'Dunkelkammer',
      'Erstes Negativ',
      'Entwickle das Foto im grünen Licht.',
      'Der Lichtfleck an der Stirnwand ist der Eingang.',
      'Setze I auf die beleuchtete Keramik vor dir und II auf die linke Fläche gegenüber dem Ring. Folge dem grünen Licht.',
      {
        boxes: [desk, [4.9, 0.62, 4.2, 2.2, 1.24, 2.1, 'gum']],
        panels: [back, [-6, 1.3, -1.7, '+x', 2.2, 2.6]],
        beams: [{ from: [0, 1.13, 7.88], dir: '-z', target: [5.88, 1.13, -1.7], normal: '-x' }],
      },
    ),
    branch(
      11,
      'Kontrollzentrum',
      'Aufzeichnung von Versuch 01',
      'Beobachte dein Echo vom Leitstand aus.',
      'Eine violette Waage erinnert sich an dich.',
      'Geh auf die violette Waage und miaue. Verbinde die Seitenwand mit dem Leitstand, tritt durch und schau durch die Klappe zurück.',
      {
        pads: [[0, 0, 3.26]],
        echo: true,
        echoPads: [0],
        boxes: [partition, desk, [3.9, 0.41, -2.48, 4.2, 0.82, 1.31, 'gum']],
      },
    ),
    branch(
      12,
      'Versuchskammer 00',
      'Die allererste Bestellung',
      'Mach die ursprüngliche Bestellung rückgängig.',
      'Nur ein zweiter Ted kann die Bestellung bis zur Rückgabe bestätigen.',
      'Hinterlasse ein Echo auf der Waage. Verbinde die linke Wand mit der Rückwand. Trage die Dose durch die Verbindung auf die zweite Waage und lies die Bestellung am Ausgang.',
      {
        cargoPads: [1],
        pads: [
          [-1.42, 0, 3.48],
          [-2.52, 0, -3.67],
        ],
        echo: true,
        echoPads: [0],
        cans: [[1, 0, 4.52]],
        boxes: [partition, desk, [5.4, 1.25, -2.38, 1.2, 2.5, 3.75, 'gum']],
      },
    ),
  ];
  const shifts = [
    ['plain', 'Regelbetrieb', ''],
    ['dark', 'Stromausfall', 'Miauen schaltet das Licht kurz ein.'],
    ['moon', 'Mondschwerkraft', 'Leichter landen, weiter springen.'],
    ['express', 'Expressversand', 'Die Bänder laufen schneller.'],
    ['wind', 'Gegenwind', 'Achte auf wechselnde Windrichtungen.'],
    ['flip', 'Spiegelverkehrt', 'Alle Seiten sind vertauscht.'],
    ['budget', 'Sparprogramm', 'Nutze nur das angezeigte Klappenbudget.'],
    ['watch', 'Nachtwächter', 'Warte, bis die Blende den Strahl freigibt.'],
    ['chaos', 'Katzenchaos', 'Notlicht und begrenzte Klappen.'],
    ['change', 'Schichtwechsel', 'Achte auf die neue Reihenfolge der Ohren.'],
    ['rest', 'Feierabend', 'Finde das Bodensiegel beim Kassenbon und erreiche die Tür.'],
  ];
  // Only combinations that have input proofs are enabled. Selection never re-rolls
  // the underlying room shuffle, even when a save crosses the old 18-room boundary.
  const allow = {
    moon: [1, 2, 3, 6, 10, 11, 13, 14, 15, 18, 25, 26, 27, 28, 29, 30, 32, 33],
    express: [4, 6, 16, 18, 20, 22, 34],
    wind: [10, 11, 12, 13, 32, 33, 36],
    watch: [25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36],
    change: [11, 13, 33],
    rest: [1, 3, 4, 5, 10, 19, 20, 23, 24, 25],
  };
  function config(id, index = 0, flipped = false) {
    const [key, name, description] = shifts[index];
    const flags = { [key]: true };
    if (key === 'chaos') flags.dark = flags.budget = true;
    return { id, index, key, name, description, flipped, flags, limit: flags.budget ? par(id) : null };
  }
  function night(seed, round, expansionAt = 0) {
    const pick = (i) => nightRoom(seed, i < expansionAt ? i : i - expansionAt, i < expansionAt ? 18 : 36);
    let previous = -1,
      result;
    // Each tenth round is chosen independently. Reconstruct at most ten
    // choices on resume, including across the six-room coffee breaks.
    for (let i = Math.max(0, Math.floor((round + 1) / 10) * 10 - 1); i <= round; i++) {
      const { id, flipped } = pick(i),
        n = i + 1,
        master = n % 10 === 0;
      let index = flipped ? 5 : 0;
      if (n >= 6) {
        const pool = master
          ? n >= 21
            ? [8, 7, 9, 6]
            : n >= 11
              ? [7, 9, 6]
              : [6]
          : n >= 11
            ? [1, 2, 3, 4, 6, 7, 9, 10]
            : [1, 2, 6, 10];
        const candidates = pool.filter((k) => !allow[shifts[k][0]] || allow[shifts[k][0]].includes(id));
        const ranked = series('nacht3/' + seed + '/' + i, candidates.length).map((v) => candidates[v - 1]);
        // Reserve the demanding relay or budget for the mastery round.
        // A quiet mirrored/regular round is also a valid breath before it.
        index = ranked.find((k) => k !== previous && (n % 10 !== 9 || ![6, 7, 9].includes(k))) ?? index;
      }
      previous = index;
      result = { ...config(id, index, flipped), master };
    }
    return result;
  }
  function room(level, variant) {
    const base = variant?.flipped ? mirror(level) : level;
    if (!variant?.flags.change) return base;
    return {
      ...base,
      sequence: base.sequence.map((i) => 1 - i),
      objective: 'Folge den leuchtenden Ohren in neuer Reihenfolge.',
      hint: 'Das nächste Ohr leuchtet gold. Beginne auf der anderen Seite als im normalen Versuch.',
      solution:
        'Öffne die Verbindung zum goldenen Ohr und rufe hindurch. Versetze die entfernte Klappe zum nächsten Ohr. ' +
        (base.id === 11
          ? 'Kehre zum ersten Ohr zurück.'
          : base.id === 13
            ? 'Stell die entfernte Klappe wieder ans erste Ohr, geh hindurch und bring die Dose zur Waage.'
            : 'Aktiviere zusätzlich beide Lichtkreise.'),
    };
  }
  function setup(run, mode, difficulty, variant, progress) {
    const id = run.level.id;
    const slot = seals.findIndex((row) => row[0] === id);
    if (slot !== -1 && mode === 'story') {
      const { pos, n } = basis(seals[slot].slice(1));
      run.seal = { pos, n, number: slot + 1, found: progress.secrets.includes(slot + 1), active: false };
    }
    if ((difficulty === 'pro' || variant?.flags.rest) && run.level.paper) {
      run.stamp = {
        pos: V(...run.level.paper).add(V(0, 0.028, 0)),
        n: V(0, 1, 0),
        number: id,
        found: false,
        active: false,
      };
      run.open = false;
    }
    run.gear = { ...progress.gear, gold: !!progress.gear.gold && mode === 'workshop' };
    run.difficulty = difficulty;
    run.safeStep = 0;
    run.safeTime = 0;
  }
  function update(run) {
    const cat = run.player;
    const seal = run.seal;
    if (seal) {
      const d = seal.pos.clone().sub(run.eye);
      seal.active = d.length() < 2.22 && d.normalize().dot(run.dir) > 0.84 && run.sight(run.eye, seal.pos);
    }
    const stamp = run.stamp;
    if (stamp && !stamp.found) {
      const near = stamp.pos.clone().add(V(0, 0.32, 0));
      stamp.active = cat.p.distanceTo(near) < 1.05 && run.sight(run.eye, near);
      if (stamp.active) {
        stamp.found = true;
        run.event('chime', 'Bodensiegel bestätigt', stamp.pos);
      }
    }
    if (
      run.difficulty === 'pro' ||
      !run.level.pit?.length ||
      !cat.grounded ||
      cat.ride ||
      cat.launched ||
      run.time < run.safeTime
    )
      return;
    const stage = cat.warps + run.flights + run.heard + run.lit.filter(Boolean).length;
    if (run.difficulty !== 'soft' && stage === run.safeStep) return;
    const p = cat.p;
    if (
      run.level.pit.some(
        ([x, z, w, d]) => Math.abs(p.x - x) < w / 2 + 0.75 && Math.abs(p.z - z) < d / 2 + 0.75,
      ) ||
      run.level.jets?.some(([x, , z]) => Math.hypot(p.x - x, p.z - z) < 1.15) ||
      run.gates.some((g) => g && g.pos.distanceTo(p) < 1.5) ||
      run.machines?.some((m) => m.p.distanceTo(p) < 2.25)
    )
      return;
    // Never respawn inside a lift that has since reached its other stop.
    if (
      run.machines.some(
        (m) =>
          m.kind === 'platform' &&
          ['x', 'y', 'z'].every((axis) => {
            const travel = m.to[axis] - m.from[axis];
            const start = m.box.min[axis] - (m.p[axis] - m.from[axis]);
            const end = m.box.max[axis] - (m.p[axis] - m.from[axis]);
            return (
              p[axis] + cat.ext[axis] > start + Math.min(0, travel) &&
              p[axis] - cat.ext[axis] < end + Math.max(0, travel)
            );
          }),
      )
    )
      return;
    cat.spawn.copy(p);
    cat.spawnView = { yaw: run.yaw, pitch: Math.max(-0.38, Math.min(0.38, run.pitch)) };
    run.safeStep = stage;
    run.safeTime = run.time + 2.5;
  }
  function create(level, mode, difficulty, variant, progress, assist = true) {
    const layout = room(level, variant);
    const sim = new root.PurrGame.Run(layout, {
      ...difficulties[difficulty],
      ...variant?.flags,
      assist,
      paper: progress.paper.includes(level.id),
    });
    sim.flipped = !!variant?.flipped;
    setup(sim, mode, difficulty, variant, progress);
    return sim;
  }
  root.PurrTrials = { seals, secrets, shifts, allow, config, night, room, setup, update, create };
})(window);
