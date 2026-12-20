'use strict';
(() => {
  const { weapons, perks, modes } = CT;
  const key = 'nassfutter.crimsonTed.v1';
  const defaults = {
    music: 42,
    fx: 65,
    voice: 55,
    shake: true,
    flash: true,
    numbers: false,
    reduced: false,
    quality: 'auto',
    assist: true,
    size: 100,
    inset: 9,
    height: 23,
    difficulty: 1,
  };
  function empty() {
    return {
      kills: 0,
      seconds: 0,
      best: 0,
      level: 0,
      score: 0,
      cans: 0,
      damage: 0,
      bosses: 0,
      combo: 0,
      revives: 0,
      accuracy: 0,
      plays: 0,
      guns: {},
      found: {},
      recentGuns: {},
      perks: {},
      defeated: {},
      missions: {},
      records: {},
      daily: {},
      unlocks: {},
      settings: { ...defaults },
    };
  }
  const count = (o) => Object.keys(o).length;
  const awards = [
    ['Erster Arbeitstag', '100 Gegner besiegen', (s) => s.kills >= 100],
    ['Die Geschäftsleitung eskaliert', '1’000 Abschüsse in einer Runde', (s) => s.mass >= 1000],
    ['Neun Leben', 'Zweimal in einer Runde wiederkehren', (s) => s.revives >= 2],
    ['Feierabend', 'Alle 48 Einsätze gewinnen', (s) => count(s.missions) === 48],
    ['Schweizer Präzision', '80 % Treffer bei 50 Projektilen', (s) => s.accuracy >= 0.8],
    ['Sonderschaden', 'CHF 1’000’000 Schaden', (s) => s.damage >= 1e6],
    ['Hunger bleibt Hunger', '100 Dosen sammeln', (s) => s.cans >= 100],
    ['Lehrling', 'Stufe 5 erreichen', (s) => s.level >= 5],
    ['Chef vom Dienst', 'Stufe 15 erreichen', (s) => s.level >= 15],
    ['Inventur', '10 verschiedene Waffen finden', (s) => count(s.found) >= 10],
    ['Waffenkammer', 'Alle 38 Waffen finden', (s) => weapons.slice(0, 38).every((w) => s.found[w.id])],
    ['Alleskönner', 'Mit 20 Waffen feuern', (s) => count(s.guns) >= 20],
    ['Freigänger', 'Drei Minuten überleben', (s) => s.best >= 180],
    ['Nachtschicht', 'Zehn Minuten überleben', (s) => s.best >= 600],
    ['Stammgast', 'Eine Stunde spielen', (s) => s.seconds >= 3600],
    ['Überstunden', '25 Einsätze starten', (s) => s.plays >= 25],
    ['Warmgelaufen', '20er-Serie erreichen', (s) => s.combo >= 20],
    ['Fliessband', '100er-Serie erreichen', (s) => s.combo >= 100],
    ['Sechsstellig', '100’000 Punkte schaffen', (s) => s.score >= 1e5],
    ['Testesser', '15 verschiedene Perks wählen', (s) => count(s.perks) >= 15],
    [
      'Alles inklusive',
      'Alle 52 ursprünglichen Perks ausprobieren',
      (s) => perks.slice(0, 52).every((o) => s.perks[o.key]),
    ],
    ['Weltreise', 'Alle acht Modi spielen', (s) => count(s.records) >= modes.length],
    ['Keine Zeit', 'Rush bis zum Schluss spielen', (s) => s.rush],
    ['Hausverbot', 'Boss Rush gewinnen', (s) => s.gauntlet],
    ['Kalenderkatze', 'An drei Tagen antreten', (s) => count(s.daily) >= 3],
    ['Trockenübung', '60 Sekunden in Hardcore', (s) => s.hard >= 60],
    ['Tausendsassa', '5’000 Gegner besiegen', (s) => s.kills >= 5000],
    ...CT.bosses.map((b, i) => [
      [
        'Gartenkönig',
        'Küchenschluss',
        'Netzfrei',
        'Staubfrei',
        'Abgemeldet',
        'Ohne Gurke',
        'Dosenmonopol',
        'Satt?',
      ][i],
      b.name + ' besiegen',
      (s) => s.defeated[b.id],
    ]),
  ];
  class Profile {
    constructor() {
      this.s = empty();
      try {
        const saved = JSON.parse(localStorage.getItem(key) || '{}');
        for (const [k, v] of Object.entries(this.s)) {
          if (typeof v === 'number') {
            if (Number.isFinite(saved[k])) this.s[k] = Math.max(0, saved[k]);
          } else if (saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) {
            for (const [id, val] of Object.entries(saved[k]))
              if (/^[a-zA-Z0-9-]+$/.test(id) && ['number', 'boolean'].includes(typeof val)) this.s[k][id] = val;
          }
        }
        for (const id of ['mass', 'hard', 'rush', 'gauntlet']) this.s[id] = Number(saved[id]) || 0;
        for (const [k, v] of Object.entries(defaults))
          if (typeof this.s.settings[k] !== typeof v) this.s.settings[k] = v;
        if (saved.settings?.quality === 'ultra') this.s.settings.quality = 'ultra';
        this.s.settings.difficulty = CT.clamp(Math.round(this.s.settings.difficulty), 0, 2);
      } catch {
        this.failed = true;
      }
    }
    save() {
      try {
        localStorage.setItem(key, JSON.stringify(this.s));
        this.failed = false;
      } catch {
        this.failed = true;
      }
    }
    get next() {
      return CT.missions.findIndex((m) => !this.s.missions[m.id]);
    }
    record(g) {
      if (g.saved || g.practice) return [];
      g.saved = true;
      const s = this.s,
        win = g.state === 'won';
      s.plays++;
      for (const k of ['kills', 'cans', 'damage']) s[k] += g[k];
      for (const [k, v] of Object.entries({
        best: g.time,
        score: g.score,
        level: g.level,
        combo: g.peak,
        mass: g.kills,
        revives: g.revives,
        accuracy: g.shots >= 50 ? g.hits / g.shots : 0,
      }))
        s[k] = Math.max(s[k] || 0, v);
      s.seconds += g.time;
      s.bosses += g.bossKills;
      for (const [k, v] of Object.entries(g.gunUse)) s.guns[k] = (s.guns[k] || 0) + v;
      for (const [k, v] of Object.entries(g.k)) if (v) s.perks[k] = (s.perks[k] || 0) + v;
      for (const id of g.trophies) s.defeated[id] = true;
      Object.assign(s.found, g.found);
      Object.assign(s.defeated, g.defeated);
      if (!g.daily) s.recentGuns = Object.fromEntries(g.history.map((id, index) => [index, id]));
      if (win && g.m) s.missions[g.m.id] = true;
      if (win && g.mode === 4) s.gauntlet = 1;
      if (win && g.mode === 2) s.rush = 1;
      if (g.mode === 5) s.hard = Math.max(s.hard || 0, g.time);
      if (g.daily) s.daily[g.daily.day] = Math.max(s.daily[g.daily.day] || 0, g.score);
      s.records[g.mode] = Math.max(s.records[g.mode] || 0, g.score);
      const fresh = awards.filter((a, i) => !s.unlocks[i] && a[2](s) && (s.unlocks[i] = true));
      this.save();
      return fresh;
    }
  }
  Object.assign(CT, { Profile, awards, key });
})();
