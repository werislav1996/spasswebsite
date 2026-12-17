import { chapters, active, dist, pt, person, read, store } from './campaign.js';
import { enemy, populate } from './squad.js';
import { weapons, weapon } from './weapons.js';

export const drills = { range: 'Schiessstand', survival: 'Letzter Posten' };
export const relayDuration = 135;
export const awardNames = {
  medic: 'Sanitätsdienst',
  night: 'Nachtwache',
  ace: 'Flugabwehr',
  rescue: 'Keiner bleibt zurück',
  steady: 'Ruhige Hand',
  veteran: 'Einsatz abgeschlossen',
  marksman: 'Zehn ins Schwarze',
  survivor: 'Fünf Wellen',
};
export function awards(s) {
  const a = [];
  if (s.rescued.miller && s.rescued.reed) a.push('medic');
  if (s.rescued.baker && s.rescued.family && s.rescued.waggon) a.push('rescue');
  if (s.flags.dark && !s.flags.alarm && s.rescued.waggon && s.flags.nightDone) a.push('night');
  if (s.stats.planes >= 3) a.push('ace');
  if (s.stats.shots >= 40 && s.stats.hits / s.stats.shots >= 0.55) a.push('steady');
  if (s.finished) a.push('veteran');
  if (s.activity?.score >= 10) a.push('marksman');
  if (s.activity?.cleared >= 5) a.push('survivor');
  return a;
}
export function remember(s) {
  const earned = awards(s),
    old = read('overlord.awards') || [];
  if (earned.some((a) => !old.includes(a))) store([...new Set([...old, ...earned])], 'overlord.awards');
}
export function ending(s) {
  if (s.rescued.baker && s.rescued.waggon && s.rescued.family)
    return [
      'Alle am Tisch',
      'Baker holt die Familie und die Verwundeten vom Bahnhof ab. Ted teilt seine letzte Dose.',
      'Ted|Alle da. Martin, hol mehr Löffel!',
    ];
  if (s.rescued.family && (!s.flags.alarm || s.flags.power === 'aid'))
    return [
      'Ein Licht im Dorf',
      'Im Pfarrhof warten die Familien auf den letzten Wagen. Cole meldet sich ein letztes Mal.',
      'Cole|Die Familie ist in Sicherheit. Danke, Martin.',
    ];
  return [
    'Die letzte Wache',
    'Martin und Ted halten Wache, bis das erste Licht die Mauer erreicht.',
    'Ted|Heute halten wir die letzte Wache zusammen.',
  ];
}
export function equip(s, id) {
  const p = s.p;
  if (weapons[id].kind === 'grenade') {
    p.grenade = id;
    p.grenades = 20;
  } else {
    p.slot = 0;
    p.gear[0] = weapon(id, 50);
  }
  p.swap = 0.36;
  p.aim = 0;
}
export function prepareDrill(s, type, id) {
  const a = (s.activity = {
    mode: type,
    text: drills[type],
    x: 0,
    z: -2400,
    wave: 0,
    score: 0,
    cleared: 0,
    next: 3,
  });
  s.actors = s.actors.filter((x) => x.id === 'ted');
  s.vehicles = [];
  s.loot = [];
  Object.assign(s.p, pt(0, -2360));
  Object.assign(s.actors[0], pt(-3, -2360), { yaw: 0 });
  if (type === 'range') {
    equip(s, id);
    a.targets = [
      [-5, 12],
      [4, 17],
      [0, 25],
      [-9, 35],
      [8, 48],
      [0, 70],
    ].map(([x, d], i) => ({ ...pt(x, -2360 - d, 1.44), base: x, plate: true, index: i, until: 0 }));
    a.text = 'Triff die Scheiben · Waffenwechsel im Pausenmenü';
  } else {
    s.p.gear[1] = weapon('thompson', 10);
    a.text = 'Verteidige den Hof zusammen mit Ted';
  }
}
export function plateHit(g, b) {
  const s = g.s,
    mode = s.activity;
  if (b.until > s.t) return;
  b.until = s.t + 2.3;
  mode.score++;
  s.hit = s.t + 0.18;
  g.audio.sample('clink', 0.55, 1.3, b);
  if (mode.score === 10) {
    remember(s);
    g.notice('Orden · Zehn ins Schwarze');
  }
}
export function drillTick(g) {
  const s = g.s,
    p = s.p,
    a = s.activity;
  if (a.mode === 'range') {
    for (const b of a.targets) if (b.index >= 3) b.x = b.base + Math.sin(s.t * 0.83 + b.index) * 3;
    p.grenades = 20;
    for (const k of p.gear) k.reserve = weapons[k.id].cap * 50;
    return;
  }
  const live = s.actors.filter((b) => b.side === 'axis' && b.hp > 0);
  if (live.length) return;
  if (!a.next) {
    a.cleared = a.wave;
    a.next = s.t + 8;
    const k = 'overlord.record';
    if ((read(k) || 0) < a.wave) store(a.wave, k);
    remember(s);
    p.hp = Math.min(100, p.hp + 42);
    p.grenades = Math.min(6, p.grenades + 2);
    for (const gun of p.gear) gun.reserve = Math.max(gun.reserve, weapons[gun.id].cap * 5);
    g.notice('Welle ' + a.wave + ' geschafft · Nachschub eingetroffen', 4);
  }
  if (s.t < a.next) return;
  a.wave++;
  a.next = 0;
  s.actors.splice(1);
  s.loot = [];
  const n = Math.min(22, 3 + a.wave * 2);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const b = enemy(s, side * (12 + ((i * 7) % 23)), -2455 - (i % 5) * 2, i + a.wave, 'survival');
    b.hp += Math.min(100, (a.wave - 1) * 6);
  }
  g.say(
    a.wave === 1
      ? 'Ted|Hier halten wir die Stellung. Ich nehme die linke Seite.'
      : 'Ted|Da kommt die nächste Welle!'
  );
}
export function deploy(g) {
  const s = g.s;
  const [x, z] = chapters[s.ch].spawn;
  Object.assign(s.p, pt(x, z), { pitch: 0, yaw: 0, vx: 0, vz: 0, stance: 0, lift: 0, vy: 0 });
  s.thrown = [];
  s.mount = '';
  s.transition = null;
  s.actors = [];
  populate(s);
  if (s.ch === 10 || s.ch === 11) {
    s.actors = s.actors.filter((b) => b.core);
    for (let i = 1; i <= 9; i++) {
      const q = chapters[s.ch].goals[i - 1];
      for (let j = 0; j < (s.ch === 10 ? 3 : 4); j++)
        enemy(s, q.x + (j - 1) * 6, q.z - 10 - j * 3, i + j, 'patrol');
    }
    if (s.ch === 10) {
      const b = person('waggon', 'us', -9, -1551, 'Funker', 'carbine');
      s.actors.push({ ...b, pose: 'prone', wounded: true });
    }
    if (s.ch === 11 && !s.vehicles.some((v) => v.id === 'transport'))
      s.vehicles.push({
        ...pt(4, -2292),
        id: 'transport',
        kind: 'truck',
        solid: true,
        w: 2.25,
        d: 5.9,
        yaw: Math.PI,
        hp: 160,
      });
  } else {
    if (!s.vehicles.some((v) => v.id === 'supplyLorry'))
      s.vehicles.push({
        ...pt(8, -1093),
        kind: 'truck',
        id: 'supplyLorry',
        yaw: 0,
        hp: 120,
        solid: true,
        w: 2.3,
        d: 5.9,
      });
    if (s.flags.power === 'aid') {
      s.p.hp = 100;
      for (let i = 0; i < 3; i++)
        s.actors.push({
          ...person('reinforcement' + i, 'us', i * 2 - 3, -1090, 'Schütze', 'bar'),
          advance: pt(-25 + i * 2, -1135),
        });
    }
    if (s.flags.power === 'guns') {
      s.p.gear[1] = weapon('bazooka', 9);
      s.p.grenades = 8;
    }
  }
  g.ai.place();
}
export function sortieTick(g) {
  const s = g.s,
    p = s.p;
  if (s.ch === 10) {
    if (!s.flags.dark && s.step < 2) {
      const beam = -28 + Math.sin(s.t * 0.55) * 19;
      if (Math.hypot(p.x - beam, (p.z + 1426) * 0.58) < 5.1 && p.stance !== 2 && !s.flags.alarm) {
        s.flags.alarm = true;
        g.say('Ted|Sie haben uns entdeckt! In die Deckung!');
        for (const a of s.actors) if (a.side === 'axis' && dist(p, a) < 75) a.alert = true;
      }
    }
    if (s.step === 3 && s.rescued.baker && !s.flags.bakerHelp) {
      s.flags.bakerHelp = true;
      g.say('Baker|Martin, du hast mich am Strand gerettet. Ich hole die Leute hier raus.');
      p.hp = 100;
      p.grenades += 2;
      const baker = s.actors.find((a) => a.id === 'baker');
      if (baker) {
        baker.think = baker.replan = 0;
        baker.target = null;
      }
    }
  }
  if (s.ch === 11) {
    if (active(s).mode === 'relay') {
      const wave = Math.floor(s.elapsed / 27);
      if (wave < 5 && wave !== (s.relayWave ?? -1)) {
        s.relayWave = wave;
        for (let j = 0; j < 5; j++)
          enemy(s, (wave % 2 ? 1 : -1) * (27 + j * 3), -2255 - j * 2, j + wave, 'relay');
      }
    }
  }
}
