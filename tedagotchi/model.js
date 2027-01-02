/* The clock and random source are provided by the caller. No timers or DOM here. */
(function (root) {
  'use strict';
  const key = 'tedagotchi.save.v3';
  const v2Key = 'tedagotchi.save.v2';
  const legacyKey = 'tedagotchi.save.v1';
  const activeRates = [3, 2, 1, 2];
  const names = ['Sättigung', 'Laune', 'Sauberkeit', 'Energie'];
  const care = ['Füttern', 'Kraulen', 'Putzen', 'Schlafen'];
  const traits = ['Chaos-Ted', 'Gourmet-Ted', 'Schmuse-Ted'];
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
      help: 'Wähle das passende Etikett, solange der Balken läuft. Links Fisch, Mitte Burger, rechts Socke. Bei Fehlern oder Zeitablauf geht die Dose zurück.',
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
      help: 'Spring bei jedem Wechsel ins Licht. Bleib nach der Landung dort, bis der Balken voll ist. Über Günther springen ist erlaubt, am Topf landen kostet das Herz!',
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
  const zoomies = ['Martin', 'Ted flitzt im Mondlicht durchs Zimmer! Hilfst du mir, die Socken einzufangen?', 'Mitflitzen', 1];
  const gift = ['Diana', 'Ein Geschenk für Ted! Errät er, was im Päckli raschelt?', 'Geschenk öffnen', 1];
  function nightSeconds(now) {
    const d = new Date(now);
    const h = d.getHours();
    if (h >= 7 && h < 20) return 0;
    // Local 07:00 may be one hour nearer or further away on a clock-change night.
    if (h >= 20) d.setDate(d.getDate() + 1);
    d.setHours(7, 0, 0, 0);
    return (d.getTime() - now) / 1000;
  }
  function visit(s, now) {
    if (s.guest === 8 && !s.events.includes(10)) return gift;
    return visits[s.guest]?.[0] === 'Martin' && nightSeconds(now) && !s.events.includes(8)
      ? zoomies
      : visits[s.guest];
  }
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
    'Spiele drei verschiedene Minispiele',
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
      'Prüfe das Fütterungsbuch. Lenke Ted mit einem Karton ab oder ermahne ihn beim Bluff.',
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
    ['Nachtrennen', 'Flitze ab 20 Uhr mit Martin durch die WG.', 'Martin zählt sieben Runden. Ted zählt acht gerettete Socken.'],
    ['Umtopfen mit Ted', 'Hilf Lara, Günthers Missgeschick aufzuräumen.', 'Ein neuer Topf für Günther. Die Erde bleibt unter Teds Pfoten.'],
    ['Raschelpost', 'Öffne Dianas Geschenk.', 'Innen liegt eine Spielmaus. Die Schleife ist noch viel spannender!'],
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
    return memories.map((_, i) => i).filter((i) => flags[i] || s.events.includes(i));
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
  function newCare() {
    return {
      neglect: 0, treated: false, rested: false, litter: false,
      discipline: 50, scolded: false, habits: [0, 0, 0], nature: -1, form: -1,
      night: 0, events: [],
    };
  }
  function fresh(now) {
    return {
      version: 3,
      ...newCare(),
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
  function restore(raw, expectedVersion) {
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
      (expectedVersion !== undefined && s.version !== expectedVersion) ||
      (!v1 && s.version !== 2 && s.version !== 3) ||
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
      s.sleep > (s.version === 3 && s.night ? s.night : 20) ||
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
      !subset(s.seen, s.version === 2 ? 8 : memories.length) ||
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
    if (s.version === 2) Object.assign(s, newCare(), { version: 3 });
    if (
      !Number.isFinite(s.neglect) || s.neglect < 0 || s.neglect > 120 ||
      ![s.treated, s.rested, s.litter, s.scolded].every((v) => typeof v === 'boolean') ||
      (s.treated && s.neglect !== 120) || (s.rested && !s.treated) ||
      !positive(s.discipline) || s.discipline > 100 ||
      !validArray(s.habits, 3, positive) ||
      !Number.isInteger(s.nature) || s.nature < -1 || s.nature >= traits.length ||
      !Number.isFinite(s.night) || s.night < 0 || s.night > 24 * 3600 || (s.night && !s.sleep) ||
      !subset(s.events, memories.length) || s.events.some((i) => i < 8) ||
      s.seen.some((i) => i >= 8 && !s.events.includes(i))
    ) throw new Error('Ungültige Pflegeangaben');
    // Alte Spielstände behalten Bindung und Orden. Die Erwachsenenform bleibt dauerhaft.
    if (s.bind < 18) s.form = -1;
    else if (!Number.isInteger(s.form) || s.form < 0 || s.form > 3) s.form = growthForm(s);
    return s;
  }
  function note(s, text, now) {
    s.log.unshift({ time: now, text });
    s.log.length = Math.min(30, s.log.length);
  }
  const forms = ['Wirbelwind', 'Chefkoch', 'Kuschelkönig', 'Chefkater'];
  const gifts = ['Eine erfolgreiche Spielrunde kostet nur 5 Energie.', 'Nach dem Essen bleibt das Zimmer sauber.',
    'Kraulen bringt auch 4 Energie.', 'Putzen bringt zusätzlich 4 Laune.'];
  function growthForm(s) {
    const best = Math.max(...s.habits);
    return best && s.habits.indexOf(best) === s.habits.lastIndexOf(best) ? s.habits.indexOf(best) : 3;
  }
  function age(s) {
    const b = s.bind;
    const medals = Math.max(0, Math.floor((b - 18) / 12));
    return b < 6
      ? { name: 'Kätzchen', step: 0, goal: 6, medals }
      : b < 18
        ? { name: 'Halbstarker', step: 1, goal: 18, medals }
        : { name: forms[s.form] || forms[3], step: 2, goal: 30 + medals * 12, medals };
  }
  function bond(s, now) {
    s.bind++;
    if (s.bind === 18) s.form = growthForm(s);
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
  function learn(s, habit, now) {
    s.habits[habit]++;
    const best = Math.max(...s.habits);
    if (best < 3 || s.habits.indexOf(best) !== s.habits.lastIndexOf(best)) return;
    const leader = s.habits.indexOf(best);
    if (leader === s.nature) return;
    s.nature = leader;
    note(s, traits[leader] + ' zeigt sich! ' + ['Spielrunden', 'Mahlzeiten bei Hunger', 'Trost bei schlechter Laune'][leader] + ' · ' + best, now);
  }
  const health = (s) => s.treated ? 'Erholt sich' : s.neglect >= 120 ? 'Krank' : s.neglect ? 'Warnung' : 'Gesund';
  const manners = (s) => s.discipline < 40 ? 'Frech' : s.discipline >= 65 ? 'Artig' : 'Neugierig';
  function recovery(s, now) {
    if (!s.neglect) return '';
    if (s.neglect < 120) {
      if (s.stats.filter((v) => v < 20).length < 2) s.neglect = 0;
      return '';
    }
    if (!s.rested || s.stats.some((v) => v < 20)) return '';
    s.treated = s.rested = false;
    s.neglect = 0;
    note(s, 'Wieder gesund! Medizin, Ruhe und gute Pflege haben geholfen.', now);
    return 'Ted ist wieder gesund!';
  }
  function loseNeeds(s, seconds, now) {
    // Only count the part of a frame after the second need actually crossed 20.
    let under = 0;
    if (s.neglect < 120) {
      const crossing = s.stats.map((v, i) => Math.max(0, v - 20) * 60 / activeRates[i]);
      under = seconds - crossing.sort((a, b) => a - b)[1];
    }
    activeRates.forEach((r, i) => adjust(s, i, (-r * seconds) / 60));
    if (under <= 0) return;
    if (!s.neglect) note(s, 'Ted zittert. Mindestens zwei Werte unter 20. Bitte hilf ihm!', now);
    s.neglect = Math.min(120, s.neglect + under);
    if (s.neglect >= 120 - 1e-8) {
      s.neglect = 120;
      note(s, 'Ted ist krank. Über «Pflege» geht es kostenlos zum Tierarzt.', now);
      return { action: 'tired', text: 'Ted ist krank! Unter «Pflege» wartet der Tierarzt.' };
    }
  }
  function special(s, kind, now) {
    if (s.sleep) return;
    let text, action = 'clean', bonus = '', daily = false;
    if (kind === 'vet' && s.neglect === 120 && !s.treated) {
      s.treated = true;
      text = 'Medizin vom Tierarzt. Jetzt braucht Ted Ruhe und alle Werte auf 20.';
      action = 'pet';
    } else if (kind === 'litter' && s.litter) {
      s.litter = false;
      adjust(s, 2, 30);
      bonus = tend(s, 2, now);
      daily = credit(s, now, 3);
      text = 'Frische Streu! Sauberkeit +30.';
    } else if (kind === 'brush' && s.stats[2] <= 65) {
      adjust(s, 2, 20);
      adjust(s, 1, 8);
      bonus = tend(s, 2, now);
      text = 'Fell gebürstet. Sauberkeit +20, Laune +8.';
    } else if (kind === 'night' && nightSeconds(now) > 20) {
      s.sleep = s.night = nightSeconds(now);
      s.saved = Math.max(now, s.saved);
      action = 'sleep';
      text = 'Licht aus! Ted schläft bis 07 Uhr.';
    } else return;
    note(s, text, now);
    return { action, bonus, daily, text, recovered: recovery(s, now) };
  }
  function wake(s, now, early = false) {
    const night = !!s.night, total = s.night || 20;
    const slept = total - s.sleep;
    const earned = Math.floor((night ? 80 : 40) * (slept / total) + 1e-8);
    const gained = Math.min(earned, Math.max(0, 100 - Math.ceil(s.stats[3])));
    s.sleep = s.night = 0;
    adjust(s, 3, earned);
    if (night) s.bluff = null;
    if (s.treated && slept >= 10) s.rested = true;
    const text = (early ? 'Schon wach!' : night ? 'Guten Morgen, Ted!' : 'Ausgeschlafen!') + ' Energie +' + gained;
    note(s, text, now);
    return {
      action: 'wake', gained, text, daily: !early && credit(s, now, 5),
      bonus: tend(s, 3, now), recovered: recovery(s, now),
    };
  }
  // The saved timestamp is also the last accounted instant of a nap. Sleeping
  // suspends need losses. Consume only the time up to the exact wake instant.
  function rest(s, now) {
    const remaining = s.sleep * 1000;
    const elapsed = Math.max(0, now - s.saved);
    if (remaining > elapsed + 1e-6) {
      s.sleep = (remaining - elapsed) / 1000;
      s.saved = Math.max(now, s.saved);
      return;
    }
    s.saved += Math.round(remaining);
    s.sleep = 0;
    return wake(s, s.saved);
  }
  function interruptSleep(s, now) {
    if (!s.sleep) return;
    return rest(s, now) || wake(s, now, true);
  }
  function meal(s, now, who) {
    s.feed = now;
    s.meals.unshift({ time: now, who });
    if (s.meals.length > 10) s.meals.length = 10;
    s.litter = true;
    s.scolded = false;
    s.bluff = s.stats[0] >= 55
      ? { delay: s.discipline < 40 ? 6 : 12, left: s.discipline >= 65 ? 30 : 50, checked: false }
      : null;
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
    s.discipline = clamp(s.discipline + 5);
    s.fish++;
    adjust(s, 1, 12);
    const bonus = tend(s, 1, now);
    note(s, 'Futterbluff erkannt. Ted zieht in den Karton. +1 Fischmarke.', now);
    return { action: 'box', bonus, recovered: recovery(s, now) };
  }
  function respond(s, choice, now) {
    if (s.sleep) return;
    let text, action = 'refuse';
    if (choice === 'scold' && !s.scolded && s.stats[0] <= 35) {
      s.scolded = true;
      s.discipline = clamp(s.discipline - 10);
      adjust(s, 1, -8);
      text = 'Unfair! Ted hat wirklich Hunger. Laune −8, Erziehung −10.';
    } else if (!begs(s)) return;
    else if (choice === 'scold' && s.bluff.checked) {
      s.bluff = null;
      s.discipline = clamp(s.discipline + 10);
      s.bluffs++;
      text = '«Na gut, ich hatte schon etwas.» Erziehung +10.';
    } else if (choice === 'give') {
      adjust(s, 0, 10);
      meal(s, now, 'Du');
      s.bluff = null;
      s.discipline = clamp(s.discipline - 10);
      action = 'eat';
      text = 'Nachgegeben. Sättigung +10, Erziehung −10.';
    } else return;
    note(s, text, now);
    return { action, text };
  }
  function advance(s, seconds, now, random = Math.random) {
    if (s.sleep > 0) {
      const result = rest(s, now);
      if (result) away(s, now);
      else daily(s, now);
      return result;
    }
    s.saved = Math.max(now, s.saved);
    daily(s, now);
    if (!(seconds > 0) || !Number.isFinite(seconds)) return;
    const illness = loseNeeds(s, seconds, now);
    if (illness) return illness;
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
      s.untilVisit = (60 + Math.floor(random() * 40)) / (s.nature === 0 ? 2 : 1);
      s.duration = 35;
      return { action: 'visit' };
    }
  }
  function away(s, now, paused = false) {
    const elapsed = Math.max(0, now - s.saved);
    if (s.sleep) rest(s, now);
    const awake = paused ? 0 : Math.max(0, now - s.saved) / 1000;
    const hours = Math.min(8, awake / 3600);
    if (s.bluff) {
      const b = s.bluff;
      b.left -= Math.max(0, awake - b.delay);
      b.delay = Math.max(0, b.delay - awake);
      // A stale food request, like a WG invitation, clears after 35 s away.
      if (b.left <= 0 || awake >= 35) s.bluff = null;
    }
    s.saved = Math.max(s.saved, now);
    daily(s, now);
    activeRates.forEach((r, i) => adjust(s, i, -Math.min(2 * r * hours, Math.max(0, s.stats[i] - 20))));
    if (s.stats[0] <= 45) s.bluff = null;
    if (s.guest >= 0) {
      s.duration = Math.max(0, s.duration - awake);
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
      if (s.stats[3] <= 35) s.hungry[3] = true;
      s.saved = Math.max(s.saved, now);
      s.sleep = 20;
      return { action: 'sleep' };
    }
    const gourmet = i === 0 && s.nature === 1, cuddle = i === 1 && s.nature === 2;
    const text = gourmet ? '«Feine Stückchen, perfekter Duft!» Sättigung +45.'
      : cuddle ? '«Bleib noch ein bisschen!» Laune +18.' : '';
    const needed = s.hungry[i] && s.stats[i] < 45;
    adjust(s, i, [gourmet ? 45 : 40, cuddle ? 18 : 12, 45][i]);
    if (s.form === 2 && i === 1) adjust(s, 3, 4);
    if (s.form === 3 && i === 2) adjust(s, 1, 4);
    if (needed && s.stats[i] >= 45 && i < 2) learn(s, i + 1, now);
    if (i === 0) {
      if (s.form !== 1) adjust(s, 2, -5);
      meal(s, now, 'Du');
    }
    note(
      s,
      text || [
        'Du hast Ted gefüttert. Die Dose ist leer.',
        'Ted schnurrt wie ein kleiner Traktor.',
        'Zimmer sauber. Sogar unter dem Sofa!',
      ][i],
      now,
    );
    return {
      action: ['eat', 'pet', 'clean'][i],
      text, recovered: recovery(s, now),
      daily: credit(s, now, [0, 2, 3][i]),
      bonus: tend(s, i, now),
    };
  }
  function invite(s, now, offered = now) {
    if (s.guest === -1 || s.sleep || begs(s)) return;
    const entry = visit(s, offered);
    const [who, , line, i] = entry;
    const scene = entry === zoomies ? 8 : s.guest === 1 ? 9 : entry === gift ? 10 : -1;
    if (scene >= 0 && !s.events.includes(scene)) s.events.push(scene);
    s.guest = -1;
    s.duration = 0;
    adjust(s, i, 12);
    if (i === 0) meal(s, now, who);
    progress(s, now, 1);
    s.fish++;
    note(s, who + ' · ' + line + '. +1 Fischmarke.', now);
    return {
      action: ['eat', 'pet', 'clean', 'happy'][i], bonus: tend(s, i, now), value: i,
      text: scene >= 0 ? memories[scene][0] + '! ' + names[i] + ' +12 · 1 Fischmarke' : '',
      recovered: recovery(s, now),
    };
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
    // Each round has its own supply. Draw without replacement, including the first can.
    const labels = [];
    function nextLabel() {
      if (!labels.length) labels.push(0, 1, 2, 0, 1, 2);
      return labels.splice(Math.floor(random() * labels.length), 1)[0];
    }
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
      item: mode === 2 ? nextLabel() : Math.floor(random() * 3),
      speed: 2.5,
      change: 2.5,
      duration: 2.5,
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
    const waveLength = 25 / 16;
    const warning = 0.44;
    const hold = 0.43;
    const epsilon = 1e-10;
    function nextSpot(number) {
      const from = state.sun?.spot ?? 1;
      const spot = (from + 1 + Math.floor(random() * 2)) % 3;
      const plant = (spot + 1 + Math.floor(random() * 2)) % 3;
      state.sun = {
        number,
        from,
        spot,
        plant,
        warning,
        hold,
        warm: 0,
        contact: null,
        blocked: false,
        scored: false,
        phase: 0,
        moved: false,
      };
      state.feedback = 'rustle';
    }
    function jump(lane) {
      const r = state;
      r.sun.moved = true;
      if (lane === r.lane) return;
      r.lane = lane;
      if (!r.sun.scored) r.sun.warm = 0;
      if (!r.flight) r.takeoff = { time: r.time, lane: r.runner };
      // Redirect from the current height, even directly over a middle lane.
      const distance = Math.abs(lane - r.runner);
      const duration = Math.max(distance * 0.1, r.hop * 0.005);
      r.flight = duration ? { start: r.time, end: r.time + duration, from: r.runner, height: r.hop } : null;
      if (!duration) r.takeoff = null;
    }
    function moveTo(time) {
      const r = state, f = r.flight;
      if (!f) return;
      if (time >= f.end - epsilon) {
        r.runner = r.lane;
        r.hop = 0;
        r.landedAt = f.end;
        r.flight = null;
        return;
      }
      const p = (time - f.start) / (f.end - f.start);
      const arc = Math.max(0, 5 + 3 * Math.abs(r.lane - f.from) - f.height);
      r.runner = f.from + (r.lane - f.from) * p;
      r.hop = (1 - p) * (f.height + 4 * arc * p);
    }
    function sunshine(t, dt) {
      const r = state;
      // The interval belongs to the pose at its start. Resolve arrivals and
      // the falling pot at its end, including a landing on the very last tick.
      let now = t - dt;
      while (now < t) {
        const a = r.sun;
        const end = (a.number + 1) * waveLength;
        const drop = (a.number + warning) * waveLength;
        const until = Math.min(t, end, now < drop - epsilon ? drop : end, r.flight?.end ?? end);
        if (now >= drop - epsilon && !r.flight && a.moved && !a.blocked && !a.scored && r.runner === a.spot) {
          a.warm += until - now;
          if (a.warm >= hold - epsilon) {
            a.warm = hold;
            a.scored = true;
            hit(true);
            r.feedback = 'sun';
          }
        }
        now = until;
        moveTo(now);
        if (now >= end - epsilon && a.number < 15) {
          nextSpot(a.number + 1);
          continue;
        }
        a.phase = now / waveLength - a.number;
        if (now >= drop - epsilon) a.phase = Math.max(a.phase, warning);
        if (now >= drop - epsilon && !r.flight && !a.blocked && !a.scored && r.runner === a.plant) {
          a.blocked = true;
          a.contact = now;
          hit(false);
        }
      }
    }
    if (mode === 3) deal(0);
    if (mode === 4) {
      state.runner = 1;
      state.hop = 0;
      state.flight = null;
      state.landedAt = -1;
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
      state.feedback = ok ? 'stamp' : 'return';
      state.change = state.duration = ok ? 0.34 : 1.52;
    }
    function conveyor(dt) {
      const r = state;
      while (dt + epsilon >= r.change) {
        dt = Math.max(0, dt - r.change);
        if (!r.waiting) sort(false);
        else {
          r.waiting = false;
          r.item = nextLabel();
          r.selected = -1;
          r.speed = 2.5 - (r.time - dt) * 0.055;
          r.change = r.duration = r.speed;
        }
      }
      r.change -= dt;
    }
    function input(lane) {
      const r = state;
      if (r.time >= 25 || lane < 0 || lane > 2) return;
      if (!Number.isInteger(lane)) return;
      if (!mode) r.lane = lane;
      if (mode === 4) jump(lane);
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
      if (mode === 3 && seconds > 1 / 30) {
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
      else conveyor(dt);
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
        learn(s, 0, now);
        weekly = progress(s, now, 0) || (mode >= 3 && progress(s, now, 2));
        s.playedRounds++;
        adjust(s, 1, 20);
        adjust(s, 3, s.form === 0 ? -5 : -8);
        const goal = games[mode].target;
        fish = 1 + Number(r.score >= goal / 2) + Number(r.score >= goal);
        s.fish += fish;
        bonus = bond(s, now);
        if (s.stats[1] >= 45) s.hungry[1] = false;
        task = credit(s, now, 1, mode);
        recovery(s, now);
      }
      note(s, games[mode].name + ' · ' + r.score + ' Treffer' + (record ? ' · Rekord!' : '.'), now);
      return (r.result = { record, fish, bonus, daily: task, weekly });
    }
    return { state, tick, input, finish };
  }
  const api = {
    key,
    v2Key,
    traits, forms, gifts, growthForm,
    visit,
    health,
    manners,
    nightSeconds,
    special,
    respond,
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
