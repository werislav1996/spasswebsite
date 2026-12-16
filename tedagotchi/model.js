/* The clock and random source are provided by the caller. No timers or DOM here. */
(function (root) {
  'use strict';
  const key = 'tedagotchi.save.v1';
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
  function fresh(now) {
    return {
      version: 1,
      saved: now,
      born: now,
      stats: [35, 65, 70, 75],
      bind: 0,
      fish: 0,
      hungry: [true, false, false, false],
      high: [0, 0, 0],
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
    const validArray = (a, size, fn) => Array.isArray(a) && a.length === size && a.every(fn);
    const subset = (a, max) =>
      Array.isArray(a) &&
      a.length <= max &&
      new Set(a).size === a.length &&
      a.every((i) => positive(i) && i < max);
    if (
      !s ||
      s.version !== 1 ||
      ![s.saved, s.born, s.feed].every((n) => positive(n) && n <= 8640000000000000) ||
      ![s.bind, s.fish, s.playedRounds].every(positive) ||
      !validArray(s.stats, 4, (n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
      !validArray(s.hungry, 4, (n) => typeof n === 'boolean') ||
      !validArray(s.high, 3, positive) ||
      !subset(s.owned, 12) ||
      !subset(s.played, 3) ||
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
  function advance(s, seconds, now, random = Math.random) {
    daily(s, now);
    if (!(seconds > 0) || !Number.isFinite(seconds)) return;
    activeRates.forEach((r, i) => adjust(s, i, (-r * seconds) / 60));
    if (s.sleep > 0) {
      s.sleep = Math.max(0, s.sleep - seconds);
      if (!s.sleep) return wake(s, now);
      return;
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
    if (i === 0 && s.stats[i] >= 80) return { action: 'refuse' };
    if (i === 3) {
      s.sleep = 20;
      return { action: 'sleep' };
    }
    adjust(s, i, [40, 12, 45][i]);
    if (i === 0) {
      adjust(s, 2, -5);
      s.feed = now;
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
    if (i === 0) s.feed = now;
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
      if (!mode) r.lane = lane;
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
      const dt = Math.min(25 - r.time, seconds);
      r.time += dt;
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
      } else {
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
      if (r.score > 0) {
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
      return (r.result = { record, fish, bonus, daily: task });
    }
    return { state, tick, input, finish };
  }
  const api = {
    key,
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
