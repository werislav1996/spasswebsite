import {
  chapters,
  active,
  person,
  ground,
  road,
  pt,
  dist,
  angle,
  bearing,
  clamp,
  mix,
  mounts,
  store,
} from './campaign.js';
import { weapon, weapons, current } from './weapons.js';
import { populate, enemy } from './squad.js';
import { deploy, drillTick, sortieTick, relayDuration, ending, remember } from './operations.js';
const pi = Math.PI;
const radio = { x: 5, z: -212 },
  marker = { x: -4, z: -213 },
  plunger = { x: 6, z: -1051 };
export const phases = [
  'Erster Gegenangriff',
  'Verstärkung',
  'Einschlag im Bunker',
  'Gepanzerte Unterstützung',
  'Durchhalten',
];
export const movies = {
  night: [
    6,
    [0.2, 'Cole|Nachtauftrag. Der Zug steht hinter den Linien.'],
    [3, 'Ted|Auf den Lichtkegel achten. Am Boden bleiben.'],
  ],
  storm: [5, [0.2, 'Martin|Die halbe Normandie steht unter Wasser.']],
  dawn: [5, [0.2, 'Ted|Das Landgut liegt vor uns. Zusammen bis zum Schluss.']],
  intro: [
    26,
    [1, 'Ted|Männer, hört mir zu.'],
    [4, 'Ted|Wenn diese Rampe fällt, bleibt ihr in Bewegung.'],
    [8, 'Ted|Martin, du bleibst bei mir.'],
    [11, 'Martin|Und wenn wir uns verlieren?'],
    [14, 'Ted|Dann findest du den einzigen General mit Schnurrhaaren.'],
    [21, 'Bootsführer|Noch fünf Sekunden! Runter mit der Rampe!'],
  ],
  beach: [3.4, [0, 'Ted|Zu den Sperren! Ich gebe euch Deckung.']],
  tank: [4, [0, 'Davis|Ein Sherman! Haltet seinen Weg frei.']],
  bunker: [5.2, [0, 'Cole|Feindliche Verstärkung, nördlich der Baumlinie.'], [2.7, 'Ted|Martin! An das MG!']],
  relief: [
    9,
    [0.4, 'Cole|Die Verstärkung ist da!'],
    [3, 'Ted|Martin.'],
    [5, 'Ted|Wenn wir hier fertig sind, schuldest du mir eine Dose.'],
  ],
  battery: [3.7, [0, 'Cole|Die Strasse ist offen. Unser Konvoi fährt los.']],
  village: [4, [0, 'Mason|Sainte-Luce. Endstation, meine Herren.']],
  final: [4.2, [0, 'Ted|Der Garten gehört uns. Ruft die Sanitäter!']],
  outro: [
    19,
    [0.7, 'Martin|Und jetzt?'],
    [3.2, 'Ted|Jetzt frühstücken wir.'],
    [8.6, 'Ted|Ist das ernsthaft Gemüse?'],
  ],
};
function vehicle(s, id, kind, x, z, extra = {}) {
  const armour = ['sherman', 'panzer'].includes(kind);
  const v = {
    ...pt(x, z),
    id,
    kind,
    yaw: 0,
    speed: 0,
    hp: armour ? 300 : 145,
    armour,
    solid: armour || kind === 'truck',
    w: armour ? 2.85 : 2.25,
    d: 5.9,
    ...extra,
  };
  s.vehicles.push(v);
  return v;
}
export function newStory(ch = 0, level = 1) {
  const [x, z] = chapters[ch].spawn;
  const s = {
    version: 1,
    ch,
    step: 0,
    level,
    t: 0,
    elapsed: 0,
    enter: 0,
    phase: 0,
    serial: 0,
    actors: [],
    vehicles: [],
    broken: {},
    damage: {},
    flags: {},
    rescued: {},
    thrown: [],
    loot: [],
    guns: {},
    mount: '',
    transition: null,
    shake: 0,
    lastHit: -20,
    hit: 0,
    whizz: 0,
    hintAt: 0,
    p: {
      ...pt(x, z),
      id: 'martin',
      side: 'us',
      pitch: ch === 0 ? -0.09 : 0,
      yaw: 0,
      hp: 100,
      eye: 1.61,
      stance: 0,
      step: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      lift: 0,
      aim: 0,
      sprint: 0,
      moving: 0,
      stride: 0,
      slot: 0,
      gear: [weapon('garand', 12), weapon('colt')],
      grenades: 4,
      grenade: 'mk2',
      kick: 0,
      swap: 0,
      duck: 0,
    },
    stats: { kills: 0, shots: 0, hits: 0, pings: 0, planes: 0, retries: 0 },
    movie: '',
    filmTime: 0,
    dialog: null,
    info: null,
  };
  for (const [id, m] of Object.entries(mounts))
    s.guns[id] = { ...weapon(m.id, id === 'nest' ? 5 : 14), yaw: 0, pitch: id === 'aa' ? 0.29 : 0 };
  for (const [x, z, id] of [
    [8, -32, 'thompson'],
    [-5, -96, 'bar'],
    [-30, -76, 'carbine'],
    [32, -82, 'springfield'],
    [7, -164, 'mp40'],
    [-7, -201, 'p38'],
    [-11, -200, 'stick'],
    [6, -213, 'mg34'],
    [-7, -214, 'g43'],
    [-8, -211, 'bazooka'],
    [23, -414, 'schreck'],
    [14, -461, 'thompson'],
    [-20, -933, 'bar'],
    [-9, -1042, 'springfield'],
    [-20, -1134, 'bazooka'],
  ])
    s.loot.push({ ...pt(x, z, 0.44), id, key: 'item' + z + x });
  populate(s);
  for (const [i, x] of [0, -23, 22, -52, 54, 83, -91].entries())
    vehicle(s, 'boat' + i, 'boat', x, ch ? 18 : 119, { y: 0, ramp: ch ? 1 : 0 });
  for (let i = 0; i < 8; i++)
    vehicle(s, 'ship' + i, 'ship', i * 63 - 210, 166 + (i % 3) * 29, { y: -0.13, yaw: 1.33 });
  for (const [x, z] of [
    [-39, -45],
    [27, -54],
  ])
    vehicle(s, 'wreck' + x, 'truck', x, z, { destroyed: true, yaw: 0.3 });
  vehicle(s, 'support', 'sherman', -16, ch > 2 ? -99 : 6, { destroyed: ch > 2 });
  for (const [x, z] of [
    [-19, -429],
    [24, -434],
  ])
    vehicle(s, 'battery' + x, 'battery', x, z, { yaw: pi - 0.26 });
  vehicle(s, 'ride', 'jeep', 0, -488);
  vehicle(s, 'car', 'truck', 10, -1053, { destroyed: true });
  vehicle(s, 'estatePanzer', 'panzer', 3, -1195, { yaw: pi, enemy: true });
  if (ch >= 4) s.broken.door = true;
  if (ch >= 6) s.broken.gate = true;
  if (ch < 2) {
    s.p.y = 0.38;
    s.p.deck = true;
  }
  if (ch === 0) {
    s.movie = 'intro';
    s.flags.intro = true;
  }
  return s;
}
export function missions(g) {
  const actor = (id) => g.s.actors.find((a) => a.id === id),
    veh = (id) => g.s.vehicles.find((v) => v.id === id);
  function once(key, fn) {
    const s = g.s;
    if (!s.flags[key]) {
      s.flags[key] = true;
      fn();
    }
  }
  function film(id) {
    once('film' + id, () => {
      const s = g.s;
      s.movie = id;
      s.movieStart = s.t;
      s.filmTime = 0;
      s.dialog = null;
      g.input.fire = false;
      g.input.aim = false;
    });
  }
  function save() {
    const s = g.s;
    if (s.p.hp <= 0) return;
    g.checkpoint = JSON.stringify(s);
    if (s.activity) return;
    remember(s);
    if (!store(s)) g.notice('Lokaler Speicher nicht verfügbar');
    else if (s.movie !== 'outro') g.notice('Kontrollpunkt gespeichert', 1.65);
  }
  function wreck(v) {
    if (v.destroyed) return;
    v.destroyed = true;
    v.speed = 0;
    g.fx.burst({ ...v, y: v.y + 1 }, 'blast', 25);
    g.audio.boom(v);
  }
  function enter() {
    const s = g.s,
      q = active(s);
    if (s.activity) return;
    if (q.line) g.say(q.line);
    if (!s.step && s.ch === 10) film('night');
    if (!s.step && s.ch === 11) film('storm');
    if (!s.step && s.ch === 9 && s.flags.nightDone) film('dawn');
    if (s.ch === 2 && s.step === 0) film('tank');
    if (s.ch === 3 && s.step === 5) film('bunker');
    if (q.mode === 'mg') {
      s.phase = 0;
      s.nextWave = 2;
      s.radio = false;
      s.support = false;
      s.delivery = false;
    }
    if (q.mode === 'bridge') {
      s.nextWave = 0;
      s.bridgeCall = false;
    }
    if (q.mode === 'flak') {
      s.firstPlane = s.stats.planes;
      s.nextPlane = 0;
      s.aaStarted = false;
      s.p.hp = Math.max(72, s.p.hp);
      for (const a of s.actors)
        if (a.group === 'sector5') {
          a.retreat = pt(46, -372);
          a.target = null;
          a.replan = 0;
        }
    }
    if (q.mode === 'ride') {
      s.boarding = ['ted', 'mason'].map((id) => {
        const { x, y, z, yaw } = actor(id);
        return { x, y, z, yaw };
      });
      s.drive = 0;
      s.mount = 'rear';
      s.p.yaw = 0;
      s.p.pitch = 0.01;
      s.p.eye = 1.5;
      g.audio.sample('engine');
    }
    if (q.mode === 'escort') {
      for (const a of s.actors)
        if (a.side === 'civil') {
          a.static = false;
          a.advance = pt(-21 + (a.id === 'family1' ? 1 : -1), -999);
        }
    }
    if (q.mode === 'outro') {
      const ted = actor('ted');
      // The stone wall is a fixed mark shared by all three endings.
      Object.assign(ted, pt(-3.7, -1256.52), {
        yaw: pi + 0.025,
        pose: 'sit',
        speed: 0,
        jump: 0,
        leap: null,
        target: null,
        duck: 0,
      });
      if (s.rescued.baker && s.rescued.waggon && s.rescued.family) {
        const baker = person('returningBaker', 'us', -9, -1253, 'Pionier', 'garand');
        baker.pose = 'wave';
        s.actors.push(baker);
      }
      film('outro');
    }
    if (s.ch === 1 && s.step === 2) film('beach');
    if (s.ch === 4 && s.step === 1) film('relief');
    if (s.ch === 5 && s.step === 6) film('battery');
    if (s.ch === 6 && s.step === 2) film('village');
    if (s.ch === 9 && s.step === 5) film('final');
  }
  function next(alternate = false) {
    const s = g.s,
      q = active(s);
    if (s.ch === 10 && s.step === 1) s.flags.dark = true;
    if (s.ch === 11 && s.step === 4) {
      s.flags.power = alternate ? 'guns' : 'aid';
      g.say(
        alternate
          ? 'Cole|Munition ist unterwegs. Du bekommst die Bazooka.'
          : 'Cole|Die Sanitäter fahren los. Verstärkung wartet am Brückenkopf.'
      );
    }
    if (q.rescue) {
      s.rescued[q.rescue] = true;
      const a = actor(q.rescue);
      if (a) {
        a.wounded = false;
        a.pose = 'watch';
        a.advance = s.ch === 10 ? pt(9, -1794) : pt(-4, -94);
      }
    }
    if (q.supply || s.step === chapters[s.ch].goals.length - 1) {
      for (const k of s.p.gear) k.reserve = Math.max(k.reserve, weapons[k.id].cap * 6);
      s.p.grenades = Math.max(s.p.grenades, 3);
      s.p.hp = Math.max(s.p.hp, 78);
    }
    if (s.ch === 2 && s.step === 0) {
      const a = actor('lost');
      if (a) {
        a.wounded = false;
        a.advance = pt(-9, -95);
      }
    }
    if (s.ch === 5 && s.step === 0) s.broken.gate = true;
    if (s.ch === 5 && (s.step === 3 || s.step === 4)) {
      const b = veh(s.step === 3 ? 'battery-19' : 'battery24');
      b.disabled = true;
      g.fx.burst(b, 'dust', 12);
    }
    if (s.ch === 7 && s.step === 2) g.audio.sample('bell');
    if (s.ch === 9 && s.step === 0)
      for (const x of [-10, 11]) vehicle(s, 'ally' + x, 'sherman', x, -1090, { speed: 6 });
    if (s.ch === 9 && s.step === 2) {
      s.strike = s.t + 3;
      g.say('Cole|Koordinaten bestätigt. In Deckung!');
    }
    if (s.ch === 9 && s.step === 3) s.broken.estate = true;
    s.step++;
    s.elapsed = 0;
    if (s.step === chapters[s.ch].goals.length) {
      s.step = 0;
      if (s.ch === 10) s.flags.nightDone = true;
      s.ch = s.ch === 8 ? 10 : s.ch === 11 ? 9 : s.ch + 1;
      if ([10, 11, 9].includes(s.ch)) deploy(g);
      s.enter = s.t;
    }
    enter();
    save();
  }
  function mount(id) {
    const s = g.s,
      p = s.p;
    if (s.transition) return;
    const m = mounts[id],
      k = s.guns[id],
      exit = s.mount === id;
    if (exit && id === 'rear') return;
    if (exit) {
      k.yaw = p.yaw;
      k.pitch = p.pitch;
    }
    current(s).reload = 0;
    s.transition = { id, exit, time: 0, x: p.x, z: p.z, y: p.y, yaw: p.yaw, pitch: p.pitch };
    if (!exit) s.returnPoint = { x: p.x, z: p.z, y: p.y };
    s.mount = exit ? '' : id;
    p.stance = 0;
    p.lift = 0;
    p.vy = 0;
    g.input.fire = false;
    g.audio.cue('snap');
  }
  function transition(dt) {
    const s = g.s,
      p = s.p,
      f = s.transition;
    f.time += dt;
    const k = s.guns[f.id],
      m = mounts[f.id],
      at = f.exit ? s.returnPoint : { ...pt(m.x, m.z + 0.62), yaw: k.yaw, pitch: k.pitch };
    const q = clamp(f.time / 0.62),
      t = q * q * (3 - 2 * q);
    for (const key of ['x', 'y', 'z', 'pitch']) p[key] = mix(f[key], at[key] ?? 0, t);
    p.yaw = f.yaw + angle((at.yaw ?? f.yaw) - f.yaw) * t;
    p.eye = mix(p.eye, 1.53, t);
    p.swap = 0.44 * Math.sin(t * pi);
    if (q === 1) {
      s.transition = null;
      p.swap = 0;
    }
  }
  function target() {
    const s = g.s,
      q = active(s);
    if (s.activity) return q;
    if (q.mode === 'mg' && s.elapsed >= 88 && !s.radio)
      return { ...radio, text: 'Setze das Funkgerät instand', action: 'Kabel verbinden' };
    if (q.mode === 'mg' && s.elapsed >= 135 && !s.support)
      return { ...marker, text: 'Fordere Panzerabwehr an', action: 'Rote Leuchtkugel abfeuern' };
    if (q.mode === 'bridge' && s.elapsed >= 66 && !s.bridgeCall)
      return { ...plunger, text: 'Leite den Rückzug über das Feldtelefon', action: 'Wagen durchlassen' };
    if (q.mode === 'escort') {
      const left = s.actors.find((a) => a.side === 'civil' && a.static && dist(a, q) > 4);
      if (left) return { ...q, x: left.x, z: left.z, text: 'Kehre zur Familie zurück' };
    }
    if (q.clear) {
      const list = s.actors.filter(
        (a) => a.side === 'axis' && a.hp > 0 && !a.retreat && dist(a, q) < q.clear
      );
      if (list.length && dist(s.p, q) < q.clear + 8) {
        list.sort((a, b) => dist(a, s.p) - dist(b, s.p));
        return { ...list[0], text: 'Sichere den Bereich · ' + list.length + ' Gegner', enemy: true };
      }
    }
    return q;
  }
  function nearby() {
    const s = g.s,
      p = s.p,
      q = target();
    if (s.transition || s.movie || s.finished) return;
    if (s.activity?.mode === 'range') return { text: 'Waffe wählen', run: () => g.ui.rack() };
    if (q.mode === 'relay') return;
    if (s.mount) return s.mount === 'rear' ? null : { text: 'Geschütz verlassen', run: () => mount(s.mount) };
    if (q.action && dist(q, p) < 2.85 && (!q.upper || p.y > 12)) {
      return {
        text: q.action,
        run: () => {
          if (active(s).mode === 'mg') {
            if (!s.radio) {
              s.radio = true;
              g.say('Cole|Leitung steht! Ich erreiche die Schiffe wieder.');
            } else {
              s.support = true;
              s.strike = s.t + 4;
              g.say('Ted|Schiffsartillerie unterwegs. Weg von der Öffnung!');
            }
            save();
          } else if (active(s).mode === 'bridge') {
            s.bridgeCall = true;
            vehicle(s, 'evac', 'truck', 0, -1097, { yaw: pi, speed: 6 });
            save();
          } else if (s.ch === 6 && !s.step && dist(actor('ted'), veh('ride')) > 4) {
            g.notice('Ted ist auf dem Weg zum Jeep.');
            return;
          } else next(false);
          g.audio.sample('relay');
        },
      };
    }
    for (const [key, m] of Object.entries(mounts))
      if (key !== 'rear' && dist(p, m) < 2.85)
        return { text: weapons[m.id].name + ' bemannen', run: () => mount(key) };
    for (const b of s.actors)
      if (b.wounded && dist(b, p) < 2.2 && !['miller', 'lost', 'reed'].includes(b.id))
        return {
          text: 'Verwundeten retten · optional',
          run: () => {
            s.rescued[b.id] = true;
            b.wounded = false;
            b.advance = pt(-6, -95);
            if (b.id === 'baker') g.say('Ted|Gut gemacht, Martin. Baker vergisst dir das nie.');
            save();
          },
        };
    if (!s.broken.door && dist(p, { x: 4, z: -194 }) < 2.8)
      return {
        text: 'Bunkertür öffnen',
        run: () => {
          s.broken.door = true;
          g.audio.sample('door');
        },
      };
    const drop = s.loot.find((b) => dist(b, p) < 2.25);
    if (drop)
      return {
        text: weapons[drop.id].name + ' aufnehmen',
        run: () => {
          if (weapons[drop.id].kind === 'grenade') {
            p.grenade = drop.id;
            p.grenades += 2;
          } else {
            p.gear[p.slot] = weapon(drop.id);
            p.swap = 0.37;
          }
          s.loot.splice(s.loot.indexOf(drop), 1);
          g.audio.cue('in');
        },
      };
  }
  function boat(t) {
    const s = g.s;
    for (const v of s.vehicles)
      if (v.kind === 'boat') {
        v.z = 18 + (v.id === 'boat0' ? 101 : 94 + Math.abs(v.x) * 0.17) * Math.pow(1 - clamp(t / 24.5), 1.2);
        v.y = 0.083 * Math.sin(t * 1.6 + v.x);
        v.roll = 0.027 * Math.sin(t * 1.4 + v.x);
        v.ramp = clamp((t - 23.3) / 2.35);
      }
    const v = veh('boat0');
    for (const a of s.actors)
      if (a.landing) {
        const i = Number(a.id.slice(5)),
          craft = veh('boat' + (1 + (i % 4)));
        a.z = craft.z - 4 + (i % 3) * 1.15;
        a.y = craft.y + 0.38;
        a.boatX = craft.x;
      }
    if (s.p.deck) {
      s.p.z = v.z + 2;
      s.p.y = v.y + 0.38;
    }
    for (const a of s.actors)
      if (a.deck) {
        a.x = a.deck.x;
        a.z = v.z + a.deck.z;
        a.y = v.y + 0.38;
        a.pose =
          a.id === 'ted'
            ? t < 4
              ? 'map'
              : t < 10
                ? 'wave'
                : t > 16
                  ? 'scan'
                  : 'radio'
            : a.id === 'mason'
              ? 'photo'
              : a.id === 'cole'
                ? 'radio'
                : 'load';
        a.duck = t >= 18 && t < 21 ? 0.91 : 0.045 * Math.sin(t * 4 + a.x);
        if (a.id === 'ted') a.yaw = t < 16 ? pi : pi + clamp((t - 16) / 1.6) * pi;
      }
    if (t >= 18)
      once('nearBoat', () => {
        const pos = pt(4, v.z);
        pos.y = 0.1;
        g.audio.boom(pos);
        g.fx.burst(pos, 'water', 42);
        s.shake = 1;
      });
  }
  function land() {
    const s = g.s;
    boat(26);
    for (const a of s.actors)
      if (a.landing) {
        a.jump = 1;
        a.path = [[a.x, 10]];
        a.dest = pt(a.x, 10);
        a.replan = s.t + 2.1;
      }
    for (const a of s.actors)
      if (a.deck) {
        const x = a.deck.x * 0.65;
        a.deck = null;
        a.jump = 1;
        a.yaw = 0;
        a.pose = 'move';
        a.path = [[x, 10]];
        a.dest = pt(x, 10);
        a.replan = s.t + (a.z - 10) / 3.75;
      }
    s.p.deck = false;
  }
  function movie(dt, skip = false) {
    const s = g.s,
      id = s.movie,
      script = movies[id];
    s.filmTime = skip ? script[0] : Math.min(script[0], s.filmTime + dt);
    s.t = (s.movieStart || 0) + s.filmTime;
    const t = s.filmTime;
    for (const [at, line] of script.slice(1))
      if (t >= at)
        once(id + at, () => {
          if (!skip) g.say(line);
        });
    if (id === 'intro') boat(t);
    if (id === 'bunker') {
      const a = actor('ted');
      a.pose = t < 2.8 ? 'scan' : 'wave';
      a.yaw = clamp((t - 2.2) * 1.4) * Math.PI;
    }
    if (id === 'relief') {
      const a = actor('ted');
      a.pose = 'sit';
      a.yaw = 2.8;
    }
    if (id === 'beach') {
      const a = actor('ted');
      a.pose = 'wave';
      a.yaw = bearing(a, s.p);
    }
    if (id === 'tank') {
      const v = veh('support');
      v.z = 6 - t * 4;
      v.y = ground(v.x, v.z);
    }
    if (id === 'final') {
      actor('evans').pose = 'aid';
      actor('ted').pose = 'radio';
    }
    if (id === 'outro') {
      const ted = actor('ted');
      ted.pose = 'sit';
      ted.bare = t >= 2;
      ted.yaw = pi + 0.025;
      ted.z = -1256.52;
      ted.remove = clamp((t - 0.6) / 1.4);

      if (t > 11) {
        const baker = actor('returningBaker');
        if (baker) {
          baker.x = -9 + clamp((t - 11) / 4) * 3;
          baker.z = -1253 - clamp((t - 11) / 4) * 2.8;
          baker.phase = t * 10;
          baker.speed = t < 15 ? 2 : 0;
          baker.pose = t < 15 ? 'move' : 'wave';
          baker.yaw = 2.94;
        } else if (ending(s)[2].startsWith('Cole')) ted.pose = 'radio';
        else ted.pose = 'scan';
      }
      if (t > 12)
        once('lastLine', () => {
          if (!skip) g.say(ending(s)[2]);
        });
      if (t > 5) once('ration', () => g.audio.sample('paper'));
    }
    if (t >= script[0]) {
      s.movie = '';
      s.dialog = null;
      s.shake = 0;
      g.audio.silence();
      if (id === 'intro') {
        land();
        next();
      }
      if (id === 'outro') {
        s.finished = true;
        remember(s);
        g.finish();
      }
    }
  }
  function wave(s, river) {
    const i = s.serial;
    for (let j = 0; j < (river ? 5 : 4 + s.phase); j++) {
      const x = (j % 2 ? 1 : -1) * (river ? 4 + j * 2 : 9 + ((i + j * 8) % 34));
      // Approach from outside the defensive perimeter. Don't materialize beside a scout.
      const z = Math.min(river ? -1127 - j * 2 : -314 - j * 1.7, s.p.z - 58);
      enemy(s, x, z, j + i, river ? 'river' : 'counter');
    }
  }
  function defence(dt, river) {
    const s = g.s,
      t = s.elapsed;
    if (t >= s.nextWave && t < (river ? 132 : 195)) {
      wave(s, river);
      s.nextWave = t + (river ? 26 : Math.max(14, 26 - s.phase * 3));
    }
    if (river) {
      if (t >= 35)
        once('breach', () => {
          s.broken.wall = true;
          g.combat.blast(pt(10, -1059, 1), 4, 0);
          g.say('Ted|Die rechte Mauer fällt. Auf die Fenster ausweichen!');
        });
      if (t >= 66)
        once('phone', () => {
          g.say('Cole|Martin, gib dem Wagen das Signal am Telefon!');
          save();
        });
      if (t >= 95)
        once('roof', () => {
          s.broken.roof = true;
          g.combat.blast(pt(-12, -1045, 6), 6, 0);
        });
      const truck = veh('evac');
      if (truck) truck.z += dt * truck.speed;
      if (t >= 165 && s.bridgeCall && truck?.z > -1045) endDefence('river');
      return;
    }
    const phase = t < 42 ? 0 : t < 88 ? 1 : t < 135 ? 2 : t < 177 ? 3 : 4;
    if (phase !== s.phase) {
      s.phase = phase;
      if (phase === 1) {
        vehicle(s, 'truck', 'truck', -14, -327, { yaw: pi, speed: 7, enemy: true });
        g.say('Ted|Links! Ein Transporter am Waldrand. Owen, Gurte nach vorn!');
      }
      if (phase === 2) {
        for (let i = 0; i < 4; i++) s.broken['nest9' + i] = true;
        g.combat.blast(pt(3, -218, 2), 6, 0);
        g.say('Cole|Der Einschlag hat das Funkgerät erwischt!');
      }
      if (phase === 3) {
        vehicle(s, 'armour', 'panzer', 9, -330, { yaw: pi, speed: 4.2, enemy: true });
        g.say('Ted|Panzer! Das MG hilft da nicht. Hol das Signal von der Kiste!');
      }
      if (phase === 4) g.say('Ted|Noch einmal. Haltet sie von den Eingängen fern!');
      save();
    }
    const truck = veh('truck'),
      v = veh('armour');
    if (truck && !truck.destroyed) {
      truck.z = Math.min(-271, truck.z + dt * truck.speed);
      truck.y = ground(truck.x, truck.z);
      if (truck.z >= -271)
        once('dismount', () => {
          truck.speed = 0;
          for (let i = 0; i < 5; i++) enemy(s, truck.x + (i % 2 ? 2 : -2), truck.z - i, i, 'counter');
          g.fx.burst(truck, 'smoke', 15);
        });
    }
    if (t >= 51 && !s.delivery) {
      const owen = actor('owen');
      if (dist(owen, mounts.nest) < 4 || t > 70) {
        s.guns.nest.reserve += 300;
        s.delivery = true;
        g.say('Owen|Drei Gurte, direkt neben dir!');
        save();
      }
    }
    if (v && !v.destroyed) {
      v.z = Math.min(-260, v.z + v.speed * dt);
      v.y = ground(v.x, v.z);
      if (!v.disabled && t >= 151 && Math.floor(t / 8) !== s.shell) {
        s.shell = Math.floor(t / 8);
        g.combat.blast(pt(-4, -218, 1.6), 4.7, 23);
      }
    }
    if (t >= 210 && s.support && s.radio && v?.destroyed) {
      vehicle(s, 'relief', 'sherman', 23, -201, { speed: 5 });
      for (let i = 0; i < 6; i++) {
        const a = person('relief' + i, 'us', 16 + i, -208, 'Schütze', 'garand');
        a.advance = pt(16 + i, -266);
        s.actors.push(a);
      }
      endDefence('counter');
    }
  }
  function endDefence(group) {
    const s = g.s;
    for (const a of s.actors)
      if (a.group === group) {
        a.retreat = pt(a.x, group === 'river' ? -1208 : -381);
        a.target = null;
        a.replan = 0;
      }
    if (s.mount) {
      mount(s.mount);
      transition(1);
    }
    next();
  }
  function planes(dt) {
    const s = g.s;
    if (!s.aaStarted) {
      if (s.mount !== 'aa' || s.transition) {
        s.elapsed = 0;
        return;
      }
      s.aaStarted = true;
    }
    if (s.elapsed >= s.nextPlane && s.elapsed < 83) {
      const idx = Math.round(s.nextPlane / 12);
      vehicle(s, 'raider' + idx, 'foePlane', idx % 2 ? -91 : 91, -570 + (idx % 3) * 12, {
        air: true,
        y: 38 + (idx % 3) * 9,
        hp: 240,
        vx: idx % 2 ? 12 : -12,
        vz: 11,
        enemy: true,
        yaw: idx % 2 ? 2.31 : -2.31,
      });
      s.nextPlane += 12;
    }
    if (s.elapsed > 34)
      once('intercept', () => {
        for (let i = 0; i < 2; i++)
          vehicle(s, 'interceptor' + i, 'fighter', -139 - i * 12, -551 + i * 19, {
            air: true,
            y: 52 + i * 9,
            vx: 21,
            vz: 9,
            yaw: 1.976,
          });
        g.audio.sample('pass', 0.3, 0.58);
      });
    for (const v of s.vehicles)
      if (v.air) {
        v.x += v.vx * dt;
        v.z += v.vz * dt;
        if (v.destroyed) {
          v.y -= dt * 7.5;
          v.roll = (v.roll || 0) + dt * 1.7;
          if (v.y < 6)
            once(v.id + 'crash', () => {
              g.fx.burst(v, 'blast', 20);
              g.audio.boom(v);
            });
        } else if (v.kind === 'fighter') {
          const enemy = s.vehicles.find((a) => a.kind === 'foePlane' && !a.destroyed && dist(a, v) < 75);
          if (enemy && s.t > (v.shoot || 0)) {
            v.shoot = s.t + 0.39;
            g.fx.line(v, enemy, 0xffc75a);
            g.audio.shot('m2', v);
          }
        } else if (v.z > -430 && v.z < -428) once(v.id + 'bomb', () => g.combat.blast(pt(24, -445), 7, 0));
      }
    if ((s.stats.planes - s.firstPlane >= 3 && s.elapsed > 36) || s.elapsed >= 96) {
      if (s.mount) {
        mount(s.mount);
        transition(1);
      }
      for (const plane of s.vehicles) if (plane.air) plane.leaving = true;
      g.say('Cole|Unsere Jäger übernehmen.');
      next();
    }
  }
  function drive(dt) {
    const s = g.s,
      v = veh('ride'),
      p = s.p;
    v.speed =
      clamp((s.elapsed - 1.24) / 1.5) * (5.3 + 1.8 * Math.sin(s.elapsed * 0.21) + (s.drive > 260 ? 2 : 0));
    s.drive = Math.min(408, s.drive + dt * v.speed);
    v.z = -488 - s.drive;
    v.x = road(v.z);
    v.y = ground(v.x, v.z) + 0.045 * Math.sin(s.drive * 2.31);
    const old = v.yaw;
    v.yaw = Math.atan2(road(v.z - 0.4) - v.x, 0.4);
    v.roll = 0.037 * Math.sin(s.drive * 1.54);
    p.yaw += angle(v.yaw - old);
    p.x = v.x - Math.sin(v.yaw) * 0.98;
    p.z = v.z + Math.cos(v.yaw) * 0.98;
    p.y = v.y + 0.54;
    for (const [id, side] of [
      ['ted', 1],
      ['mason', -1],
    ]) {
      const a = actor(id);
      a.seated = true;
      a.pose = 'sit';
      a.speed = 0;
      a.yaw = v.yaw + (side > 0 ? Math.sin(s.t * 0.73) * 1.25 : 0);
      a.x = v.x + 0.39 * side * Math.cos(v.yaw);
      a.z = v.z + 0.39 * side * Math.sin(v.yaw);
      a.y = v.y + (id === 'ted' ? 0.79 : 0.39);
      const seat = s.boarding?.[id === 'ted' ? 0 : 1],
        u = clamp(s.elapsed / 1.22);
      if (seat && u < 1) {
        a.x = mix(seat.x, a.x, u);
        a.z = mix(seat.z, a.z, u);
        a.y = mix(seat.y, a.y, u) + Math.sin(u * pi) * 0.39;
        a.yaw = seat.yaw + angle(a.yaw - seat.yaw) * u;
      }
    }
    if (s.drive > 57)
      once('pursuit', () => {
        vehicle(s, 'pursuer', 'truck', 0, v.z + 63, { enemy: true, speed: 8 });
        g.say('Ted|Transporter hinter uns. Dreh die Browning!');
      });
    const truck = veh('pursuer');
    if (truck && !truck.destroyed) {
      truck.z = Math.max(v.z + 13, truck.z - dt * 9);
      truck.x = road(truck.z);
      truck.yaw = Math.atan2(road(truck.z - 0.25) - truck.x, 0.25);
      if (dist(truck, p) < 35 && Math.floor(s.t / 3) !== s.chase) {
        s.chase = Math.floor(s.t / 3);
        g.fx.line({ ...truck, y: 8 }, { ...p, y: p.y + 1 }, 0xff9933);
        g.combat.hurt(p, 6);
      }
    }
    if (s.drive > 191)
      once('barrier', () => {
        g.audio.sample('crack');
        g.fx.burst(v, 'dust', 15);
        g.say('Mason|Festhalten!');
      });
    if (s.drive > 303)
      once('map', () => g.say('Ted|Die Karte ist von vor dem Krieg. Die Kurve offenbar auch.'));
    if (s.drive >= 408) {
      s.mount = '';
      v.speed = 0;
      p.yaw = 0;
      p.pitch = 0;
      p.y = 6;
      p.eye = 1.61;
      for (const id of ['ted', 'mason']) {
        const a = actor(id);
        a.seated = false;
        a.replan = 0;
        a.path = [];
      }
      if (truck) truck.speed = 0;
      next();
    }
  }
  function tick(dt) {
    const s = g.s,
      q = active(s),
      p = s.p;
    s.elapsed += dt;
    if (s.activity) {
      drillTick(g);
      return;
    }
    if (s.ch >= 10) {
      sortieTick(g);
      if (q.mode === 'relay') {
        if (dist(p, q) > 23) s.elapsed = Math.max(0, s.elapsed - dt);
        if (s.elapsed >= relayDuration) next();
        return;
      }
    }
    if (s.ch === 9 && s.step >= 1 && s.step <= 2) {
      const tank = veh('estatePanzer');
      if (!tank.disabled && !tank.destroyed && s.t >= (tank.nextShot || 0)) {
        tank.nextShot = s.t + 7.5;
        const aim = pt(p.x + Math.sin(s.t) * 8, p.z + 5);
        tank.aim = angle(bearing(tank, aim) - tank.yaw);
        const from = { x: tank.x, y: tank.y + 2.21, z: tank.z + 3.2 };
        const dir = new THREE.Vector3(aim.x - from.x, aim.y - from.y, aim.z - from.z);
        const result = g.world.ray(from, dir.clone().normalize(), dir.length(), tank.id);
        g.fx.line(from, result, 0xffc560);
        g.combat.blast(result, 6.5, 37, 'axis');
      }
    }
    for (const v of s.vehicles)
      if (v.leaving && v.y > 0) {
        v.x += v.vx * dt;
        v.z += v.vz * dt;
        v.y += dt * (v.destroyed ? -8 : 4);
      }
    if (s.ch === 1 && s.elapsed > 5 && s.step === 1)
      once('sand', () => g.say('Ted|Von Sperre zu Sperre. Die freie Fläche ist zu gefährlich.'));
    if (s.ch === 4 && !s.step) {
      if (s.guns.nest.heat > 0.81)
        once('hot', () => g.say('Ted|Kurze Feuerstösse, Martin. Lass den Lauf abkühlen!'));
      if (s.elapsed > 17) once('left', () => g.say('Ted|Bewegung links im Gehölz!'));
      if (s.elapsed > 177 && s.elapsed < 188)
        once('reinforce', () => g.say('Ted|Hier Linde. Wir brauchen jetzt die Reserve!'));
    }
    if (s.ch === 9 && s.step >= 4) {
      once('reserves', () => {
        for (let i = 0; i < 6; i++) {
          const a = person(
            'reserve' + i,
            'us',
            -13 + i * 3,
            -1177,
            i === 3 ? 'Sanitäter' : 'Schütze',
            'garand'
          );
          a.advance = pt(-11 + i * 3.7, -1243);
          s.actors.push(a);
        }
      });
    }
    for (const v of s.vehicles)
      if (v.kind === 'sherman' && !v.destroyed && v.speed && dist(v, p) < 115 && s.t >= (v.nextShot || 0)) {
        const from = { x: v.x, y: v.y + 2.64, z: v.z - 3.25 };
        const b = s.actors.find(
          (a) =>
            a.side === 'axis' &&
            a.hp > 0 &&
            !a.retreat &&
            a.z < v.z - 10 &&
            dist(v, a) < 91 &&
            g.world.sight(from, { ...a, y: a.y + 1 }, v.id)
        );
        if (b) {
          v.nextShot = s.t + 7;
          v.aim = bearing(v, b);
          g.fx.line(from, b, 0xffb03a);
          g.combat.blast(b, 4, 110);
        }
      }
    if (s.ch >= 2 && s.ch <= 4) {
      const v = veh('support');
      if (!v.destroyed) {
        v.speed = 4.7;
        v.z = Math.max(-99, v.z - v.speed * dt);
        v.y = ground(v.x, v.z);
        if (v.z <= -99) {
          wreck(v);
          g.say('Ted|Kette ab! Nutzt den Sherman als Deckung.');
        }
      }
    }
    for (const v of s.vehicles)
      if (v.id === 'relief' || v.id.startsWith('ally')) {
        v.z = Math.max(v.id === 'relief' ? -273 : -1176, v.z - v.speed * dt);
        v.y = ground(v.x, v.z);
      }
    if (s.strike && s.t >= s.strike) {
      wreck(veh(s.ch === 4 ? 'armour' : 'estatePanzer'));
      s.strike = 0;
    }
    if (q.mode === 'mg' || q.mode === 'bridge') defence(dt, q.mode === 'bridge');
    else if (q.mode === 'flak') planes(dt);
    else if (q.mode === 'ride') drive(dt);
    else if (q.mode === 'escort') {
      const people = s.actors.filter((a) => a.side === 'civil');
      for (const a of people) {
        if (dist(a, p) > 19 && dist(a, q) > 4) {
          a.path = [];
          a.replan = 0;
          a.static = true;
        } else a.static = false;
      }
      if (people.every((a) => dist(a, q) < 4) && dist(p, q) < 5) {
        s.rescued.family = true;
        next();
      }
    } else if (!q.action && dist(q, p) < (q.range || 2.9)) next();
  }
  function alternate() {
    const s = g.s;
    if (s.ch === 11 && s.step === 4 && !s.activity && dist(s.p, active(s)) < 2.85) next(true);
  }
  return { alternate, enter, save, film, movie, nearby, target, tick, mount, transition, wreck, land };
}
