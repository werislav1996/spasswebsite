/* The clock and random source are provided by the caller. No timers or DOM here. */
(function (root) {
  'use strict';
  const key = 'tedagotchi.save.v2';
  const legacyKey = 'tedagotchi.save.v1';
  const activeRates = [3, 2, 1, 2];
  const names = ['Sättigung', 'Laune', 'Sauberkeit', 'Energie'];
  const care = ['Füttern', 'Kraulen', 'Putzen', 'Schlafen'];
  const games = [
    {
      name: 'Burger-Balance',
      who: 'Martin',
      goal: 'Fange die Zutaten',
      help: 'Stelle das Tablett unter die fallenden Zutaten. Die drei Tasten wählen links, Mitte oder rechts. Lass die Socken durchfallen!',
      target: 12,
    },
    {
      name: 'Rettet Günther',
      who: 'Lara',
      goal: 'Schütze die Pflanze',
      help: 'Drück eine Taste, wenn der Pfeil im hellen Feld ist. So lenkst du Teds Pfote von Günther ab. Das Zielfeld wandert nach jedem Treffer.',
      target: 8,
    },
    {
      name: 'Dosen-TÜV',
      who: 'Diana',
      goal: 'Prüfe die Etiketten',
      help: 'Was ist in der Dose? Wähle das passende Symbol. Links ist der Fisch, in der Mitte der Burger, rechts die Socke. Beeil dich, die Dosen rollen weiter!',
      target: 14,
    },
    {
      name: 'Kartonkönig',
      who: 'Martin',
      goal: 'Wo steckt Ted?',
      help: 'Merk dir Teds Karton und verfolge ihn beim Tauschen. Sobald die Fragezeichen erscheinen, wähle links, Mitte oder rechts. Manchmal verrät ihn ein Ohr!',
      target: 4,
    },
    {
      name: 'Sonnenplatz',
      who: 'Lara',
      goal: 'Halte Ted im Licht',
      help: 'Wechsle mit den drei Tasten auf den sonnigen Platz. Bleib dort, bis das Herz voll ist. Weiche dem Topf aus, bevor Günther landet!',
      target: 11,
    },
  ];
  // Four slots. An unlocked piece can be equipped or put away at any time.
  const slots = ['Teppich', 'Fenster', 'Pflanze', 'Halsband'];
  const items = [
    ['Fischmatte', 2],
    ['Schachbrett', 4],
    ['Sternenteppich', 6],
    ['Schneegestöber', 3],
    ['Bergbahn', 5],
    ['Sternschnuppen', 8],
    ['Blühender Günther', 2],
    ['Kaktus Bruno', 4],
    ['Teds Katzenminze', 6],
    ['Goldkragen', 3],
    ['Fliege', 5],
    ['Königskrone', 10],
  ];
  const visits = [
    ['Martin', 'Ich öffne den Kühlschrank. Wo kommt dieser Kater auf einmal her?', 'Ted ablenken', 1],
    ['Lara', 'Günther liegt wieder auf dem Boden. Ted hat «nichts gesehen».', 'Aufräumen', 2],
    ['Diana', 'Antrag auf einen zweiten Mittagsschlaf. Schon unterschrieben!', 'Decke holen', 3],
    ['Martin', 'Wer hat den Fisch auf meinen Burger gelegt?', 'Fisch retten', 0],
    ['Lara', 'Ted bewacht jetzt die leere Schachtel. Die war für mich.', 'Mitspielen', 1],
    ['Diana', 'Kontrolle! Zwischen den Sofakissen wohnen drei Wollmäuse.', 'Sauber machen', 2],
    ['Martin', 'Mein Pullover ist jetzt ein Katzenbett. Darf ich mich bewegen?', 'Stillhalten', 3],
    ['Lara', 'Eine Dose Thunfisch für den Herrn im Pelzmantel.', 'Servieren', 0],
    ['Diana', 'Wo ist der rote Punkt? Ted beantragt eine Fahndung.', 'Punkt suchen', 1],
    ['Martin', 'Tatort Küche. Pfotenabdrücke führen direkt zum Sofa.', 'Spuren tilgen', 2],
    ['Lara', 'Die Sonne trifft genau das Kissen. Los, bevor sie weg ist!', 'Platz machen', 3],
    ['Diana', 'Das Buffet ist eröffnet. Eine Portion, Herr Ted. Eine!', 'Napf holen', 0],
  ];
  const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));
  const positive = (n) => Number.isSafeInteger(n) && n >= 0;
  const day = (now) => {
    const d = new Date(now);
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  };
  const newTask = (now) => {
    const date = day(now);
    return { date, type: (date * 7 + Math.floor(date / 100)) % 6, count: 0 };
  };
  const goals = [
    'Füttere Ted einmal',
    'Spiele zwei Runden',
    'Kraule Ted zweimal',
    'Putz das Zimmer',
    'Spiele mit der ganzen WG',
    'Lass Ted ein Nickerchen machen',
  ];
  const targets = [1, 2, 2, 1, 3, 1];
  const weeks = [
    ['Spiele sieben Runden mit mindestens einem Treffer.', 7],
    ['Hilf viermal bei einem Besuch der WG.', 4],
    ['Gewinne fünf Runden mit Kartons oder Sonne.', 5],
    ['Erfülle sechs rote Bedürfnisse.', 6],
  ];
  const memories = [
    [
      'Der erste Bissen',
      'Füttere Ted zum ersten Mal.',
      'Er hat sich alle Dosen gemerkt. Und wer sie öffnen kann.',
    ],
    [
      'Erwischt!',
      'Prüfe das Fütterungsbuch und lenke Ted beim Betteln mit einem Karton ab.',
      '«Noch nichts gefressen?» Er schaut kurz weg und entdeckt seine neue Wohnung.',
    ],
    [
      'Eine WG für Ted',
      'Erziele einen Treffer in Burger-Balance, Rettet Günther und Dosen-TÜV.',
      'Martin liefert das Essen, Lara rettet die Pflanzen und Diana prüft den Papierkram.',
    ],
    [
      'Seine Pappheit',
      'Finde Ted dreimal in einer Runde Kartonkönig.',
      'Endlich hat jemand einen Palast in seiner Grösse gebaut.',
    ],
    [
      'Fensterferien',
      'Sammle sechs Sonnenherzen in einer Runde Sonnenplatz.',
      'Günther rückt ein kleines Stück zur Seite. Heute teilen sie sich die Sonne.',
    ],
    [
      'Ganz wie zu Hause',
      'Kaufe drei Stücke fürs Zimmer.',
      'Der Teppich ist weich, der Sessel ist frei. Ted nimmt trotzdem die Schachtel.',
    ],
    ['Jetzt bin ich Chef', 'Erreiche 18 Bindung.', 'Die erste Amtshandlung ist ein zweites Frühstück.'],
    [
      'Der Napforden',
      'Verdiene mit 30 Bindung den ersten Napforden.',
      'Alle applaudieren. Ted erkundigt sich, ob die Medaille essbar ist.',
    ],
  ];
  function unlocked(s) {
    const flags = [
      s.feed > 0,
      s.bluffs > 0,
      s.high.slice(0, 3).every((v) => v > 0),
      s.high[3] >= 3,
      s.high[4] >= 6,
      s.owned.length >= 3,
      s.bind >= 18,
      s.bind >= 30,
    ];
    return memories.map((_, i) => i).filter((i) => flags[i]);
  }
  // Use the local calendar date, so daylight-saving changes cannot move Monday.
  function weekOf(now) {
    const d = new Date(now);
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000 + 3) / 7);
  }
  function newWeek(now) {
    const index = weekOf(now);
    return { index, type: ((index % weeks.length) + weeks.length) % weeks.length, count: 0 };
  }
  function progress(s, now, type) {
    daily(s, now);
    const w = s.week;
    if (w.type !== type || w.count >= weeks[type][1]) return false;
    if (++w.count !== weeks[type][1]) return false;
    s.fish += 5;
    note(s, 'Wochenauftrag geschafft! +5 Fischmarken.', now);
    return true;
  }
  function fresh(now) {
    return {
      version: 2,
      saved: now,
      born: now,
      stats: [35, 65, 70, 75],
      bind: 0,
      fish: 0,
      hungry: [true, false, false, false],
      high: games.map(() => 0),
      week: newWeek(now),
      collar: true,
      seen: [],
      meals: [],
      bluffs: 0,
      bluff: null,
      owned: [],
      wear: [-1, -1, -1, -1],
      task: newTask(now),
      played: [],
      log: [{ time: now, text: 'Ted zieht ein. Den grössten Sessel hat er schon besetzt.' }],
      feed: 0,
      sleep: 0,
      playedRounds: 0,
      music: true,
      effects: true,
      reduced: false,
      untilVisit: 75,
      deck: [],
      guest: -1,
      duration: 0,
    };
  }
  function restore(raw) {
    const s = JSON.parse(raw);
    const v1 = s?.version === 1;
    const capacity = v1 ? 3 : games.length;
    const validArray = (a, size, fn) => Array.isArray(a) && a.length === size && a.every(fn);
    const subset = (a, max) =>
      Array.isArray(a) &&
      a.length <= max &&
      new Set(a).size === a.length &&
      a.every((i) => positive(i) && i < max);
    if (
      !s ||
      (!v1 && s.version !== 2) ||
      ![s.saved, s.born, s.feed].every((n) => positive(n) && n <= 8640000000000000) ||
      ![s.bind, s.fish, s.playedRounds].every(positive) ||
      !validArray(s.stats, 4, (n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
      !validArray(s.hungry, 4, (n) => typeof n === 'boolean') ||
      !validArray(s.high, capacity, positive) ||
      !subset(s.owned, 12) ||
      !subset(s.played, capacity) ||
      !subset(s.deck, 12) ||
      !validArray(s.wear, 4, (v, i) => v === -1 || (s.owned.includes(v) && Math.floor(v / 3) === i)) ||
      !s.task ||
      !positive(s.task.date) ||
      !positive(s.task.type) ||
      s.task.type > 5 ||
      !positive(s.task.count) ||
      s.task.count > targets[s.task.type] ||
      ![s.music, s.effects, s.reduced].every((x) => typeof x === 'boolean') ||
      !Array.isArray(s.log) ||
      s.log.length > 30 ||
      !s.log.every((x) => x && positive(x.time) && typeof x.text === 'string' && x.text.length < 200) ||
      ![s.sleep, s.untilVisit, s.duration].every((n) => Number.isFinite(n) && n >= 0) ||
      s.sleep > 20 ||
      s.duration > 35 ||
      s.untilVisit > 100 ||
      !Number.isInteger(s.guest) ||
      s.guest < -1 ||
      s.guest >= visits.length
    )
      throw new Error('Ungültiger Spielstand');
    if (v1) {
      // Migrate a parsed copy only. The original v1 key is retained for rollback.
      s.version = 2;
      s.high.push(0, 0);
      s.collar = true;
      s.bluffs = 0;
      s.bluff = null;
      s.seen = [];
      s.week = newWeek(s.saved);
      s.meals = [];
      if (s.feed) {
        const entry = s.log.find(
          (v) =>
            v.time === s.feed &&
            /^(Du hast Ted gefüttert|Martin · Fisch retten|Lara · Servieren|Diana · Napf holen)/.test(
              v.text,
            ),
        );
        s.meals.push({ time: s.feed, who: entry ? entry.text.split(' ')[0] : 'Unbekannt (v1)' });
      }
    }
    if (
      !s.week ||
      !Number.isSafeInteger(s.week.index) ||
      !positive(s.week.type) ||
      s.week.type >= weeks.length ||
      !positive(s.week.count) ||
      s.week.count > weeks[s.week.type][1] ||
      typeof s.collar !== 'boolean' ||
      !positive(s.bluffs) ||
      !subset(s.seen, memories.length) ||
      !Array.isArray(s.meals) ||
      s.meals.length > 10 ||
      !s.meals.every(
        (m) =>
          m &&
          positive(m.time) &&
          m.time <= 8640000000000000 &&
          ['Du', 'Lara', 'Martin', 'Diana', 'Unbekannt (v1)'].includes(m.who),
      ) ||
      (s.meals[0]?.time ?? 0) !== s.feed ||
      (s.bluff !== null &&
        (!s.bluff ||
          !s.meals.length ||
          !Number.isFinite(s.bluff.delay) ||
          s.bluff.delay < 0 ||
          s.bluff.delay > 12 ||
          !Number.isFinite(s.bluff.left) ||
          s.bluff.left < 0 ||
          s.bluff.left > 50 ||
          typeof s.bluff.checked !== 'boolean'))
    ) {
      throw new Error('Ungültige Erinnerungen oder Aufträge');
    }
    return s;
  }
  function note(s, text, now) {
    s.log.unshift({ time: now, text });
    s.log.length = Math.min(30, s.log.length);
  }
  function age(s) {
    const b = s.bind;
    const medals = Math.max(0, Math.floor((b - 18) / 12));
    return b < 6
      ? { name: 'Kätzchen', step: 0, goal: 6, medals }
      : b < 18
        ? { name: 'Halbstarker', step: 1, goal: 18, medals }
        : { name: 'Chefkater', step: 2, goal: 30 + medals * 12, medals };
  }
  function bond(s, now) {
    s.bind++;
    if (s.bind === 6 || s.bind === 18 || (s.bind > 18 && (s.bind - 18) % 12 === 0)) {
      const a = age(s);
      const reward = a.medals ? 'Napforden Nr. ' + a.medals + '!' : 'Ted ist jetzt ' + a.name + '!';
      note(s, reward, now);
      return reward;
    }
    return '';
  }
  function daily(s, now) {
    if (s.week.index < weekOf(now)) s.week = newWeek(now);
    if (s.task.date < day(now)) {
      s.task = newTask(now);
      s.played = [];
    }
  }
  function credit(s, now, type, game) {
    daily(s, now);
    const t = s.task;
    if (t.type === 4 && type === 1) {
      if (s.played.includes(game)) return false;
      s.played.push(game);
    } else if (type !== t.type) return false;
    if (t.count >= targets[t.type]) return false;
    if (++t.count !== targets[t.type]) return false;
    s.fish += 3;
    note(s, 'Tagesauftrag geschafft! +3 Fischmarken.', now);
    return true;
  }
  function adjust(s, i, delta) {
    s.stats[i] = clamp(s.stats[i] + delta);
    if (s.stats[i] <= 35) s.hungry[i] = true;
  }
  function tend(s, i, now) {
    if (s.hungry[i] && s.stats[i] >= 45) {
      s.hungry[i] = false;
      progress(s, now, 3);
      return bond(s, now) || '+1 Bindung';
    }
    return '';
  }
  function wake(s, now) {
    s.sleep = 0;
    adjust(s, 3, 40);
    note(s, 'Ted ist ausgeschlafen. Die WG weniger.', now);
    return { action: 'wake', daily: credit(s, now, 5), bonus: tend(s, 3, now) };
  }
  function interruptSleep(s, now) {
    if (!s.sleep) return;
    const gained = Math.floor((20 - s.sleep) * 2);
    s.sleep = 0;
    adjust(s, 3, gained);
    return { action: 'wake', gained, bonus: tend(s, 3, now) };
  }
  function meal(s, now, who) {
    s.feed = now;
    s.meals.unshift({ time: now, who });
    if (s.meals.length > 10) s.meals.length = 10;
    s.bluff = s.stats[0] >= 55 ? { delay: 12, left: 50, checked: false } : null;
  }
  function begs(s) {
    return !!s.bluff && !s.sleep && !s.bluff.delay && s.bluff.left > 0 && s.stats[0] > 45;
  }
  function askAgain(s) {
    if (!s.bluff || s.sleep || s.stats[0] <= 45) return false;
    s.bluff.delay = 0;
    return true;
  }
  function checkBook(s) {
    if (begs(s)) s.bluff.checked = true;
  }
  function distract(s, now) {
    if (!begs(s) || !s.bluff.checked) return;
    s.bluff = null;
    s.bluffs++;
    s.fish++;
    adjust(s, 1, 12);
    const bonus = tend(s, 1, now);
    note(s, 'Futterbluff erkannt. Ted zieht in den Karton. +1 Fischmarke.', now);
    return { action: 'box', bonus };
  }
  function advance(s, seconds, now, random = Math.random) {
    daily(s, now);
    if (!(seconds > 0) || !Number.isFinite(seconds)) return;
    activeRates.forEach((r, i) => adjust(s, i, (-r * seconds) / 60));
    if (s.sleep > 0) {
      s.sleep = Math.max(0, s.sleep - seconds);
      if (!s.sleep) return wake(s, now);
      return;
    }
    if (s.bluff) {
      const b = s.bluff;
      const before = b.delay;
      b.delay = Math.max(0, b.delay - seconds);
      b.left = Math.max(0, b.left - Math.max(0, seconds - before));
      if (s.stats[0] <= 45 || !b.left) s.bluff = null;
      else if (before > 0 && !b.delay) return { action: 'beg' };
      if (begs(s)) return; // Do not let a WG invitation expire behind the food prompt.
    }
    if (s.guest >= 0) {
      s.duration = Math.max(0, s.duration - seconds);
      if (!s.duration) s.guest = -1;
    } else if ((s.untilVisit = Math.max(0, s.untilVisit - seconds)) === 0) {
      if (!s.deck.length) s.deck = visits.map((_, i) => i);
      s.guest = s.deck.splice(Math.floor(random() * s.deck.length), 1)[0];
      s.untilVisit = 60 + Math.floor(random() * 40);
      s.duration = 35;
      return { action: 'visit' };
    }
  }
  function away(s, now) {
    const elapsed = Math.max(0, now - s.saved);
    const hours = Math.min(8, elapsed / 3600000);
    if (s.bluff && elapsed >= 60000) s.bluff = null;
    s.saved = Math.max(s.saved, now);
    daily(s, now);
    if (s.sleep) {
      s.sleep = Math.max(0, s.sleep - elapsed / 1000);
      if (!s.sleep) wake(s, now);
    }
    activeRates.forEach((r, i) => adjust(s, i, -Math.min(2 * r * hours, Math.max(0, s.stats[i] - 20))));
    if (s.guest >= 0) {
      s.duration = Math.max(0, s.duration - elapsed / 1000);
      if (!s.duration) s.guest = -1;
    }
    return elapsed;
  }
  function act(s, i, now) {
    if (s.sleep) return { action: 'busy' };
    if (i === 0 && begs(s)) {
      s.bluff = null;
      note(s, 'Teds zweite Portion wurde abgelehnt. Der Karton bleibt leer.', now);
      return { action: 'refuse' };
    }
    if (i === 0 && s.stats[i] >= 80) return { action: 'refuse' };
    if (i === 3) {
      s.sleep = 20;
      return { action: 'sleep' };
    }
    adjust(s, i, [40, 12, 45][i]);
    if (i === 0) {
      adjust(s, 2, -5);
      meal(s, now, 'Du');
    }
    note(
      s,
      [
        'Du hast Ted gefüttert. Die Dose ist leer.',
        'Ted schnurrt wie ein kleiner Traktor.',
        'Zimmer sauber. Sogar unter dem Sofa!',
      ][i],
      now,
    );
    return {
      action: ['eat', 'pet', 'clean'][i],
      daily: credit(s, now, [0, 2, 3][i]),
      bonus: tend(s, i, now),
    };
  }
  function invite(s, now) {
    if (s.guest === -1 || s.sleep) return;
    const [who, , line, i] = visits[s.guest];
    s.guest = -1;
    s.duration = 0;
    adjust(s, i, 12);
    if (i === 0) meal(s, now, who);
    progress(s, now, 1);
    s.fish++;
    note(s, who + ' · ' + line + '. +1 Fischmarke.', now);
    return { action: ['eat', 'pet', 'clean', 'happy'][i], bonus: tend(s, i, now), value: i };
  }
  function equip(s, i, now) {
    if (!positive(i) || i >= items.length) return false;
    if (!s.owned.includes(i)) {
      if (s.fish < items[i][1]) return false;
      s.fish -= items[i][1];
      s.owned.push(i);
      note(s, items[i][0] + ' freigeschaltet.', now);
    }
    const slot = Math.floor(i / 3);
    s.wear[slot] = s.wear[slot] === i ? -1 : i;
    return true;
  }
  // Real-time rounds are session-only. A result can be claimed exactly once.
  function createRound(mode, random = Math.random) {
    if (!positive(mode) || mode >= games.length) throw new RangeError('Unbekanntes Minispiel');
    const state = {
      mode,
      time: 0,
      score: 0,
      streak: 0,
      result: null,
      fx: 0,
      good: false,
      feedback: null,
      lane: 1,
      falling: [],
      spawn: 0,
      cursor: 17,
      target: 94,
      size: 18,
      item: Math.floor(random() * 3),
      speed: 2.5,
      change: 2.5,
      waiting: false,
      selected: -1,
    };
    // Five five-second shuffles. The trajectory and answer are computed from
    // the same swaps; the renderer draws the two moving cartons on separate arcs.
    function deal(number) {
      const initial = Math.floor(random() * 3);
      const swaps = [];
      let answer = initial;
      const count = 2 + Math.floor(number / 2);
      for (let i = 0; i < count; i++) {
        const a = i === 0 ? answer : Math.floor(random() * 3);
        const b = (a + 1 + Math.floor(random() * 2)) % 3;
        if (answer === a) answer = b;
        else if (answer === b) answer = a;
        swaps.push([a, b]);
      }
      state.box = {
        number,
        initial,
        answer,
        swaps,
        phase: 'peek',
        step: -1,
        progress: 0,
        choice: -1,
        ear: number % 2 === 0,
      };
      state.feedback = 'cardboard';
    }
    function shuffle(t) {
      const number = Math.min(4, Math.floor(t / 5));
      if (state.box.number !== number) deal(number);
      const b = state.box,
        local = t - number * 5;
      if (local < 0.9) {
        b.progress = local / 0.9;
      } else if (local < 3) {
        const f = ((local - 0.9) / 2.1) * b.swaps.length;
        if (b.step !== Math.floor(f)) state.feedback = 'rustle';
        b.phase = 'swap';
        b.step = Math.min(b.swaps.length - 1, Math.floor(f));
        b.progress = f - b.step;
      } else if (local < 4.45 && b.choice < 0) {
        if (b.phase !== 'guess') state.feedback = b.ear ? 'miaow' : 'click';
        b.phase = 'guess';
        b.progress = (local - 3) / 1.45;
      } else {
        if (b.phase !== 'show' && b.choice < 0) hit(false);
        b.phase = 'show';
      }
    }
    // Sixteen sunny spots. Günther descends only after a clear warning.
    function nextSpot(number) {
      const from = state.sun?.spot ?? 1;
      const spot = (from + 1 + Math.floor(random() * 2)) % 3;
      const plant = (spot + 1 + Math.floor(random() * 2)) % 3;
      state.sun = {
        number,
        from,
        spot,
        plant,
        warm: 0,
        blocked: false,
        scored: false,
        phase: 0,
        moved: false,
      };
      state.feedback = 'rustle';
    }
    function sunshine(t, dt) {
      const wave = Math.min(15, Math.floor((t * 16) / 25));
      if (wave !== state.sun.number) nextSpot(wave);
      const a = state.sun;
      a.phase = (t * 16) / 25 - wave;
      state.runner += clamp(state.lane - state.runner, -dt * 9, dt * 9);
      if (a.phase < 0.44 || a.blocked || a.scored) return;
      if (state.lane === a.plant) {
        a.blocked = true;
        hit(false);
        state.feedback = 'rustle';
      } else if (a.moved && state.lane === a.spot) {
        a.warm += dt;
        if (a.warm >= 0.43) {
          a.scored = true;
          hit(true);
          state.feedback = 'sun';
        }
      } else a.warm = 0;
    }
    if (mode === 3) deal(0);
    if (mode === 4) {
      state.runner = 1;
      nextSpot(0);
    }
    function hit(ok) {
      state.good = ok;
      state.fx = 0.34;
      state.feedback = ok ? 'catch' : 'miss';
      if (ok) {
        state.score++;
        state.streak++;
      } else state.streak = 0;
    }
    function sort(ok) {
      hit(ok);
      state.waiting = true;
      state.change = 0.34;
    }
    function input(lane) {
      const r = state;
      if (r.time >= 25 || lane < 0 || lane > 2) return;
      if (!Number.isInteger(lane)) return;
      if (!mode || mode === 4) r.lane = lane;
      if (mode === 4) r.sun.moved = true;
      if (mode === 3 && r.box.phase === 'guess' && r.box.choice === -1) {
        r.box.choice = lane;
        r.box.phase = 'show';
        hit(lane === r.box.answer);
        if (r.good) r.feedback = 'miaow';
      }
      if (mode === 1 && !r.fx) {
        hit(Math.abs(r.cursor - r.target) <= r.size);
        if (r.good) r.target = r.target < 82 ? 94 + random() * 32 : 38 + random() * 32;
      }
      if (mode === 2 && !r.waiting) {
        r.selected = lane;
        sort(lane === r.item);
      }
    }
    function tick(seconds) {
      const r = state;
      if (r.time >= 25 || !Number.isFinite(seconds) || seconds <= 0) return;
      if (mode >= 3 && seconds > 1 / 30) {
        const length = Math.min(seconds, 25 - r.time);
        for (let left = length; left > 0; left -= 1 / 60) tick(Math.min(left, 1 / 60));
        return;
      }
      const dt = Math.min(25 - r.time, seconds);
      r.time += dt;
      if (25 - r.time < 1e-9) r.time = 25;
      r.fx = Math.max(0, r.fx - dt);
      if (!mode) {
        r.spawn -= dt;
        if (r.spawn <= 0) {
          const lane = Math.floor(random() * 3);
          r.falling.push({ lane, y: 12, type: random() < 0.18 ? 3 : Math.floor(random() * 3) });
          r.spawn += 1.26 - 0.023 * r.time;
        }
        for (const f of r.falling) {
          f.y += dt * (39 + r.time * 1.2);
          if (f.y >= 87 && !f.done) {
            f.done = true;
            if (r.lane === f.lane) {
              if (f.type === 3) r.score = Math.max(0, r.score - 1);
              hit(f.type !== 3);
            } else if (f.type !== 3) hit(false);
          }
        }
        r.falling = r.falling.filter((f) => !f.done);
      } else if (mode === 1) {
        r.size = 18 - r.time * 0.38;
        r.cursor = 82 + 63 * Math.sin(r.time * (2.4 + 0.041 * r.time));
      } else if (mode === 3) shuffle(r.time);
      else if (mode === 4) sunshine(r.time, dt);
      else {
        r.change -= dt;
        if (r.change <= 0) {
          if (!r.waiting) sort(false);
          else {
            r.waiting = false;
            r.item = Math.floor(random() * 3);
            r.selected = -1;
            r.speed = 2.5 - r.time * 0.055;
            r.change = r.speed;
          }
        }
      }
    }
    function finish(s, now) {
      const r = state;
      if (r.time < 25 || r.result) return null;
      const record = r.score > s.high[mode];
      if (record) s.high[mode] = r.score;
      let fish = 0,
        bonus = '',
        task = false;
      let weekly = false;
      if (r.score > 0) {
        weekly = progress(s, now, 0) || (mode >= 3 && progress(s, now, 2));
        s.playedRounds++;
        adjust(s, 1, 20);
        adjust(s, 3, -8);
        const goal = games[mode].target;
        fish = 1 + Number(r.score >= goal / 2) + Number(r.score >= goal);
        s.fish += fish;
        bonus = bond(s, now);
        if (s.stats[1] >= 45) s.hungry[1] = false;
        task = credit(s, now, 1, mode);
      }
      note(s, games[mode].name + ' · ' + r.score + ' Treffer' + (record ? ' · Rekord!' : '.'), now);
      return (r.result = { record, fish, bonus, daily: task, weekly });
    }
    return { state, tick, input, finish };
  }
  const api = {
    key,
    legacyKey,
    weeks,
    memories,
    unlocked,
    begs,
    askAgain,
    checkBook,
    distract,
    names,
    care,
    games,
    slots,
    items,
    visits,
    age,
    fresh,
    restore,
    goals,
    targets,
    note,
    advance,
    away,
    act,
    interruptSleep,
    invite,
    equip,
    createRound,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PetModel = api;
})(globalThis);
