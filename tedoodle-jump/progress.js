/* A daily run keeps its start date even if it crosses midnight. */
((host) => {
  'use strict';
  const key = 'tedoodle-jump.save.v1';
  const moonKey = 'tedoodle-jump.moon.v1';
  const dateKey = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join(
      '-',
    );
  function monday(date) {
    let d = new Date(date);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return dateKey(d);
  }
  const goods = [
    ['Teds Gold', 'Koralle', 'Pistazie', 'Brombeere'],
    ['Herz', 'Tupfen', 'Karos', 'Sternchen'],
    ['Himbeere', 'Honig', 'Türkis', 'Flieder'],
  ];
  const palette = [
    ['#ffbd3a', '#ed6958', '#83dd9a', '#c08aca'],
    null,
    ['#da546b', '#fcaf39', '#0c988c', '#9164c9'],
  ];
  const prices = [0, 25, 60, 120];
  const badges = [
    ['Sofastart', 'Lande auf fünf neuen Ablagen.', (r) => r.landings >= 5],
    ['Mitten ins Herz', 'Triff fünf neue Kissenmitten in Folge.', (r) => r.bestCombo >= 5],
    ['Geheimgang', 'Spring in einem Lauf über beide Seitenränder.', (r) => r.wraps === 3],
    ['Glück auf Pfoten', 'Lass dich vom Wollnetz retten.', (r) => r.rescues > 0],
    ['Fischbuffet', 'Sammle 25 Fischlis in einem Lauf.', (r) => r.fish >= 25],
    ['Aufgefedert', 'Benutze die Sofafeder.', (r) => (r.used & 1) !== 0],
    ['Überflieger', 'Erreiche die Fensterbank bei 40 m.', (r) => r.height >= 40],
    ['Wäschetag', 'Spring bis 100 m.', (r) => r.height >= 100],
    ['Lufthoheit', 'Halte einen Gegner mit einem Miau auf.', (r) => r.stuns > 0],
    ['Ausprobiert', 'Benutze alle sechs Power-ups über mehrere Läufe.', (_, s) => s.found === 63],
    ['Milchschaum', 'Erreiche die Wolkenküche bei 300 m.', (r) => r.height >= 300],
    ['Mondpicknick', 'Erreiche den Napf bei 450 m.', (r) => r.height >= 450],
  ];
  const weekly = [
    ['Sammle 50 Fischlis', 'fish', 50],
    ['Schaffe zusammen 150 m', 'height', 150],
    ['Lande auf 75 neuen Plätzen', 'landings', 75],
    ['Nutze 8 Power-ups', 'picked', 8],
    ['Lass dich zweimal vom Wollnetz fangen', 'rescues', 2],
    ['Spiele 3 Runden mit mindestens 5 m', 'runs', 3],
  ];
  function week(date) {
    const id = monday(date),
      offset = Math.floor(Date.parse(id) / 604800) % 6;
    return { id, goals: [0, 2, 4].map((x) => weekly[(offset + x) % 6]) };
  }
  const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
  const cleanDate = (s) => (typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) ? s : '');
  function read(storage, reduced = false) {
    let writable = true;
    const s = {
      version: 1,
      bank: 0,
      best: 0,
      single: 0,
      daily: 0,
      day: '',
      runs: 0,
      owned: [0, 4, 8],
      wear: [0, 0, 0],
      found: 0,
      badges: [],
      week: '',
      progress: [0, 0, 0],
      music: true,
      sfx: true,
      motion: !reduced,
      hints: true,
      tilt: false,
    };
    try {
      const str = storage.getItem(key);
      if (str !== null) {
        let a;
        try {
          a = JSON.parse(str);
          if (a?.version !== 1) throw Error('version');
        } catch {
          storage.setItem(key + '.backup.' + Date.now(), str);
          a = null;
        }
        if (a) {
          for (const k of ['bank', 'best', 'single', 'daily', 'runs']) s[k] = count(a[k]);
          s.found = count(a.found) & 63;
          for (const k of ['music', 'sfx', 'motion', 'tilt', 'hints'])
            if (typeof a[k] === 'boolean') s[k] = a[k];
          s.day = cleanDate(a.day);
          s.week = cleanDate(a.week);
          for (let i = 0; i < 12; i++) {
            if (i % 4 && Array.isArray(a.owned) && a.owned.includes(i)) s.owned.push(i);
            if (Array.isArray(a.badges) && a.badges.includes(i)) s.badges.push(i);
          }
          for (let i = 0; i < 3; i++) {
            const w = count(a.wear?.[i]);
            if (w < 4 && s.owned.includes(i * 4 + w)) s.wear[i] = w;
            s.progress[i] = count(a.progress?.[i]);
          }
        }
      }
    } catch {
      writable = false;
    }
    // The postcard is a separate collection. A damaged card never replaces the wardrobe.
    const moon = { version: 1, stamps: 0, complete: false };
    let moonWritable = writable;
    if (moonWritable) {
      try {
        const str = storage.getItem(moonKey);
        if (str !== null) {
          try {
            const card = JSON.parse(str);
            if (card?.version !== 1) throw Error('version');
            moon.stamps = count(card.stamps) & 63;
            moon.complete = card.complete === true;
          } catch {
            storage.setItem(moonKey + '.backup.' + Date.now(), str);
          }
        }
      } catch {
        moonWritable = false;
      }
    }
    function post(run) {
      const stamps = moon.stamps | (count(run.stamps) & 63);
      const complete = moon.complete || run.complete === true;
      if (stamps === moon.stamps && complete === moon.complete) return;
      moon.stamps = stamps;
      moon.complete = complete;
      if (moonWritable) {
        try {
          storage.setItem(moonKey, JSON.stringify(moon));
        } catch {
          moonWritable = false;
        }
      }
    }
    const settled = new WeakSet();
    function persist() {
      if (writable)
        try {
          storage.setItem(key, JSON.stringify(s));
        } catch {
          writable = false;
        }
      return writable;
    }
    function buy(i) {
      if (!Number.isInteger(i) || i < 0 || i >= 12) return false;
      if (!s.owned.includes(i)) {
        if (s.bank < prices[i % 4]) return false;
        s.bank -= prices[i % 4];
        s.owned.push(i);
      }
      s.wear[Math.floor(i / 4)] = i % 4;
      persist();
      return true;
    }
    function finish(run, mode, date) {
      if (settled.has(run)) return null;
      settled.add(run);
      if (mode === 'moon' || run.moon) {
        post(run);
        return { reward: 0, earned: [] };
      }
      let reward = 0;
      const earned = [];
      if (mode === 'daily') {
        const d = dateKey(date);
        if (d !== s.day) {
          s.day = d;
          s.daily = 0;
        }
        s.daily = Math.max(s.daily, run.height);
      } else if (mode === 'single') s.single = Math.max(s.single, run.height);
      else s.best = Math.max(s.best, run.height);
      s.found |= run.used;
      s.runs++;
      badges.forEach((a, i) => {
        if (!s.badges.includes(i) && a[2](run, s)) {
          earned.push(i);
          s.badges.push(i);
          reward += 5;
        }
      });
      const w = week(date);
      if (s.week !== w.id) {
        s.week = w.id;
        s.progress = [0, 0, 0];
      }
      w.goals.forEach(([, field, goal], i) => {
        const amount = field === 'runs' ? Number(run.height >= 5) : run[field],
          prev = s.progress[i];
        s.progress[i] = Math.min(goal, prev + amount);
        if (prev < goal && s.progress[i] === goal) reward += 15;
      });
      s.bank += run.fish + reward;
      persist();
      return { reward, earned };
    }
    return {
      s,
      moon,
      post,
      buy,
      persist,
      finish,
      get writable() {
        return writable && moonWritable;
      },
    };
  }
  const api = { read, key, moonKey, prices, goods, palette, badges, week, dateKey };
  if (host) host.JumpProgress = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? null : window);
