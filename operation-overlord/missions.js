import {
  chapters,
  active,
  selectedGoal,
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
import { initLanding, landingTick, landmark } from './beach.js';
import { weapon, weapons, current, eye } from './weapons.js';
import { populate, enemy } from './squad.js';
import { deploy, drillTick, sortieTick, relayDuration, ending, remember } from './operations.js';
import { stage } from './staging.js';
import { deckOrders } from './crossing.js';
import { beginDefence, defenceController, defenceTask } from './defence.js';
const pi = Math.PI;
export const movies = {
  night: [
    6,
    [0.2, 'Cole|Nachtauftrag. Der Zug steht hinter den Linien.'],
    [3, 'Ted|Auf den Lichtkegel achten. Am Boden bleiben.'],
  ],
  storm: [5, [0.2, 'Martin|Die halbe Normandie steht unter Wasser.']],
  dawn: [5, [0.2, 'Ted|Das Landgut liegt vor uns. Zusammen bis zum Schluss.']],
  intro: [
    68,
    [1, 'Ted|Männer, hört mir zu.'],
    [6, 'Owen|Gurte sind trocken.'],
    [11, 'Ted|Wenn diese Rampe fällt, bleibt ihr in Bewegung.'],
    [20, 'Cole|Linde hört uns!'],
    [25, 'Ted|Martin, du bleibst bei mir.'],
    [33, 'Martin|Und wenn wir uns verlieren?'],
    [42, 'Ted|Dann findest du den einzigen General mit Schnurrhaaren.'],
    [55, 'Owen|Jetzt sind sie nass.'],
    [63, 'Bootsführer|Noch fünf Sekunden! Runter mit der Rampe!'],
  ],
  beach: [3.4, [0, 'Ted|Zu den Sperren! Ich gebe euch Deckung.']],
  tank: [4, [0, 'Davis|Ein Sherman! Haltet seinen Weg frei.']],
  bunker: [
    8.4,
    [0, 'Cole|Feindliche Verstärkung, nördlich der Baumlinie.'],
    [2.8, 'Owen|Der Schütze ist weg. Ich hab noch zwei volle Kisten.'],
    [6, 'Ted|Martin! An das MG!'],
  ],
  relief: [
    9,
    [0.4, 'Cole|Die Verstärkung ist da!'],
    [3, 'Ted|Martin.'],
    [5, 'Ted|Wenn wir hier fertig sind, schuldest du mir eine Dose.'],
  ],
  battery: [3.7, [0, 'Cole|Die Strasse ist offen. Unser Konvoi fährt los.']],
  village: [4, [0, 'Mason|Sainte-Luce. Endstation, meine Herren.']],
  pickup: [3.8, [0.1, 'Ted|Mason fährt. Ich lese die Karte. Das wird schon gut gehen.']],
  crossing: [
    8.2,
    [0.15, 'Ted|Der Wagen ist durch. Jetzt ist die andere Seite dran.'],
    [3.58, 'Cole|Im Norden steht ein Lazarettzug. Wir müssen vor dem Gewitter hin.'],
  ],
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
    beach: initLanding(ch),
    ch,
    step: 0,
    level,
    t: 0,
    elapsed: 0,
    enter: 0,
    phase: 0,
    front: null,
    journal: [ch],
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
    [-12, -55],
    [-8, -86],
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
  if (ch >= 3) s.broken.breach = true;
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
// v1 is the container used by all three slots. Old beach checkpoints referenced
// removed rescues. Rebuild just those encounters at the corresponding safe line.
export function migrateStory(s) {
  if (s.beach || s.activity) return s;
  const ch = s.ch;
  s.beach = initLanding(ch);
  s.journal ??= [ch];
  if (ch >= 3) {
    s.broken.breach = true;
    if (ch === 3) {
      for (const goal of chapters[ch].goals.slice(0, s.step))
        if (goal.combat) s.beach[goal.combat] = true;
      if (!s.step) Object.assign(s.p, pt(4,-115));
      if (s.step >= 4) s.broken.door = true;
      if (s.movie === 'bunker') s.movie = '';
    }
    return s;
  }
  const fresh = newStory(ch,s.level);
  const reached = ch === 1 && s.step >= 2;
  const saved = { stats:s.stats, rescued:s.rescued, journal:s.journal, guns:s.guns, t:s.t,
    choices:s.choices, spareDressing:s.spareDressing };
  Object.assign(fresh,saved);
  fresh.enter = fresh.movieStart = s.t;
  for (const key of ['gear','grenades','grenade','slot','hp']) fresh.p[key] = s.p[key] ?? fresh.p[key];
  if (ch === 1 && reached) {
    fresh.step = 2;
    fresh.beach.firstCoverReached = fresh.beach.landed = true;
    Object.assign(fresh.p, pt(-6,-18), {deck:false, stance:1, eye:1.06});
    for (const [i,a] of fresh.actors.filter(a=>a.deck).entries())
      Object.assign(a, pt(-6 + (i%3-1),-17 + Math.floor(i/3)), {deck:null, yaw:0});
  }
  for (const a of fresh.actors) if (fresh.rescued[a.id] && a.wounded) {
    a.wounded = false;
    a.core = a.id === 'baker';
    fresh.beach[a.id] = 'legacy';
  }
  if (ch === 2 && s.step >= 4) {
    fresh.step = 1;
    fresh.beach.approachSecured = true;
  }
  return fresh;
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
      g.audio.silence();
      s.movie = id;
      s.movieStart = s.t;
      s.filmTime = 0;
      s.dialog = null;
      g.input.reset();
    });
  }
  function save(effect = '') {
    const s = g.s;
    if (s.p.hp <= 0) return;
    g.checkpoint = JSON.stringify(s);
    if (s.activity) return;
    remember(s);
    if (!store(s)) g.notice('Lokaler Speicher nicht verfügbar');
    else if (s.movie !== 'outro')
      g.notice(effect ? effect + ' · Kontrollpunkt gespeichert' : 'Kontrollpunkt gespeichert', effect ? 3.2 : 1.65);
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
    if (s.mount && !s.transition && s.mount !== 'rear' && !['mg', 'bridge', 'flak'].includes(q.mode)) {
      mount(s.mount);
      transition(1);
    }
    if (q.line && !(s.ch === 8 && s.step === 2 && s.flags.evacSafe)) g.say(q.line);
    if (!s.step && s.ch === 10) film('night');
    if (!s.step && s.ch === 11) film('storm');
    if (!s.step && s.ch === 9 && s.flags.nightDone) film('dawn');
    if (q.mode === 'mg' || q.mode === 'bridge') beginDefence(s, q.mode === 'bridge');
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
        s.actors = s.actors.filter((a) => a.id !== 'baker');
        const baker = person('returningBaker', 'us', -9, -1253, 'Pionier', 'garand');
        baker.pose = 'wave';
        s.actors.push(baker);
      }
      film('outro');
    }
    if (s.ch === 3 && s.step === 5) s.beach.bunkerCaptured = true;
    if (s.ch === 2 && s.step === 0) s.beach.chores = {};
    if (s.ch === 4 && s.step === 1) film('relief');
    if (s.ch === 5 && s.step === 6) film('battery');
    if (s.ch === 6 && s.step === 2) film('village');
    if (s.ch === 8 && s.step === 2 && s.flags.evacSafe) {
      for (let i = 0; i < 4; i++) {
        const a = person('crossing' + i, 'us', i % 2 ? 1.8 : -1.8, -1061 + i, 'Pionier', 'garand');
        a.advance = pt(a.x, -1100 - i);
        s.actors.push(a);
      }
      film('crossing');
    }
    if (s.ch === 9 && s.step === 5) film('final');
  }
  function resolveChoice(s, q) {
    const id = q.choice.id,
      other = s.detour === id;
    delete s.detour;
    s.choices ??= {};
    if (s.choices[id]) return;
    s.choices[id] = other ? 'other' : 'main';
    if (id === 'radio') {
      if (other) {
        for (const a of s.actors)
          if (a.side === 'axis' && a.hp > 0 && !a.retreat && dist(a, q) < q.clear) a.alert = true;
        return 'Ersatzsender verbunden';
      }
      s.guns.nest.reserve += weapons[s.guns.nest.id].cap;
      return 'Funkposten gesichert · neuer MG-Gurt';
    } else if (id === 'light') {
      s.flags.dark = true;
      if (other) {
        s.flags.alarm = true;
        for (const a of s.actors)
          if (a.group === 'patrol' && dist(a, s.p) < 75) a.alert = true;
        g.audio.sample('crack');
        return 'Kurzschluss · Patrouillen alarmiert';
      }
      return 'Scheinwerfer abgeschaltet';
    }
  }
  function next(alternate = false) {
    const s = g.s,
      q = active(s);
    const effect = q.choice ? resolveChoice(s, q) : '';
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
        a.riseAt = s.t;
        a.pose = 'watch';
        a.advance = s.ch === 10 ? pt(9, -1794) : pt(-4, -94);
      }
    }
    if (s.step === chapters[s.ch].goals.length - 1) {
      for (const k of s.p.gear) k.reserve = Math.max(k.reserve, weapons[k.id].cap * 6);
      s.p.grenades = Math.max(s.p.grenades, 3);
      s.p.hp = Math.max(s.p.hp, 78);
    }
    if (s.ch === 5 && s.step === 0) s.broken.gate = true;
    if (s.ch === 5 && (s.step === 3 || s.step === 4)) {
      const b = veh(s.step === 3 ? 'battery-19' : 'battery24');
      b.disabled = true;
      g.fx.burst(b, 'dust', 12);
    }
    if (s.ch === 5 && s.step === 2) {
      s.flags.liftStopped = true;
      g.audio.sample('clunk',.7,.58);
    }
    if (s.ch === 7 && s.step === 1) {
      s.flags.fieldPhone = true;
      g.audio.signal();
    }
    if (s.ch === 7 && s.step === 2) g.audio.sample('bell');
    if (s.ch === 10 && s.step === 2) {
      s.flags.timetable = true;
      g.audio.sample('paper');
    }
    if (s.ch === 10 && s.step === 8) {
      s.flags.ambulance = true;
      g.audio.radio();
    }
    if (s.ch === 11 && [1,2,6].includes(s.step)) {
      s.flags['supply' + s.step] = true;
      g.audio.cue('in');
      g.notice(s.step === 6 ? 'Ersatzbatterie verstaut' : 'Kabelrolle gesichert');
    }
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
      s.journal.push(s.ch);
    }
    enter();
    save(effect);
  }
  function mount(id) {
    const s = g.s,
      p = s.p;
    if (s.transition) return;
    const k = s.guns[id],
      exit = s.mount === id;
    if (exit && id === 'rear') return;
    if (exit) {
      k.yaw = p.yaw;
      k.pitch = p.pitch;
    }
    if (!exit) current(s).reload = 0;
    s.transition = { id, exit, time: 0, eye: p.eye, x: p.x, z: p.z, y: p.y, yaw: p.yaw, pitch: p.pitch };
    if (!exit) s.returnPoint = { x: p.x, z: p.z, y: p.y, yaw: p.yaw, pitch: p.pitch };
    s.mount = exit ? '' : id;
    p.stance = 0;
    p.lift = 0;
    p.vy = 0;
    g.input.reset();
    p.throwing = p.thrust = p.kick = p.aim = p.moving = p.sprint = 0;
    p.vx = p.vz = 0;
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
    p.eye = mix(f.eye ?? 1.61, f.exit ? 1.61 : 1.53, t);
    p.swap = 0.44 * Math.sin(t * pi);
    if (q === 1) {
      s.transition = null;
      p.swap = 0;
      if (f.exit) {
        p.eye = 1.61;
        p.y = g.world.floor(p.x, p.z);
      }
    }
  }
  function target() {
    const s = g.s,
      q = selectedGoal(s);
    if (s.activity) return q;
    if (s.ch === 1) return landmark(s,q);
    if (s.front) return defenceTask(s) || q;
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
  function reachable(point, range, offset = 1.15) {
    const p = g.s.p;
    if (dist(p,point) >= range) return false;
    const aim = { x: point.x, z: point.z, y: g.world.floor(point.x,point.z) + offset };
    if (Math.abs(aim.y - eye(p).y) > 2.25) return false;
    return g.world.sight(eye(p), aim);
  }
  // Revalidate a held offer even when a checkpoint or choice changed mid-touch.
  function nearby() {
    const state = g.s, step = state.step, ch = state.ch, offer = findOffer();
    if (!offer) return;
    const key = offer.key || offer.text;
    return { ...offer, key, run() {
      if (g.s !== state || state.step !== step || state.ch !== ch || !g.playing) return;
      const fresh = findOffer();
      if (fresh && (fresh.key || fresh.text) === key) fresh.run();
    } };
  }
  function findOffer() {
    const s = g.s,
      p = s.p,
      q = target();
    if (s.transition || s.movie || s.finished) return;
    if (s.activity?.mode === 'range') return { text: 'Waffe wählen', run: () => g.ui.rack() };
    if (q.mode === 'relay') return;
    if (s.mount) return s.mount === 'rear' ? null : { text: 'Geschütz verlassen', run: () => mount(s.mount) };
    if (q.action && reachable(q, 2.85) && (!q.upper || p.y > 12)) {
      const objective = active(s);
      return {
        text:
          s.ch === 6 && !s.step && s.t - s.waitForJeep >= 10 && dist(actor('ted'), veh('ride')) > 4
            ? 'Auf den Trupp warten und aufsteigen'
            : q.action,
        run: () => {
          // Ein früher angezeigtes Angebot ist nach Umwahl, Wiederladen oder Abschluss ungültig.
          if (objective.choice && (g.s !== s || active(s) !== objective || target() !== q || dist(q, p) >= 2.85)) return;
          if (s.front && q.key) return assist(q.key);
          if (s.ch === 6 && !s.step && dist(actor('ted'), veh('ride')) > 4) {
            s.waitForJeep ??= s.t;
            if (s.t - s.waitForJeep < 10) {
              actor('ted').think = actor('ted').replan = 0;
              g.notice('Ted ist auf dem Weg zum Jeep.');
            } else film('pickup');
            return;
          } else next(false);
          g.audio.sample('relay');
        },
      };
    }
    for (const [key, m] of Object.entries(mounts))
      if (key !== 'rear' && reachable(m, 2.85, 1.47))
        return { key, text: weapons[m.id].name + ' bedienen', run: () => mount(key) };
    for (const b of s.actors)
      if (s.ch <= 2 && b.wounded && b.id === 'baker' && reachable(b, 2.2, .45))
        return {
          text: 'Baker verbinden · optional',
          run: () => {
            s.rescued[b.id] = true;
            b.wounded = false;
            b.riseAt = s.t;
            b.core = true;
            b.advance = null;
            g.say('Baker|Du hast mir den Stiefel aufgeschnitten. Jetzt schulde ich dir einen Marsch.');
            save();
          },
        };
    if (s.ch === 2 && s.step === 1 && !s.broken.breach && reachable({x:4,z:-102.5},1.8))
      return { text: 'Beim Öffnen helfen', run: () => {
        s.broken.breach = true;
        g.audio.sample('clink');
      } };
    if (!s.broken.door && reachable({ x: 4, z: p.z > -194 ? -193.8 : -194.2 }, 2.8))
      return {
        text: 'Bunkertür öffnen',
        run: () => {
          s.broken.door = true;
          g.audio.sample('door');
        },
      };
    const drop = s.loot.find((b) => reachable(b, 2.25, .45));
    if (drop)
      return {
        key: drop.key,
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
        v.z = 18 + (v.id === 'boat0' ? 101 : 52 + Math.abs(v.x) * 0.42) * Math.pow(1 - clamp(t / 24.5), 1.2);
        const sea = clamp((26 - t) / 3);
        v.y = sea * (0.115 * Math.sin(t * 1.6 + v.x) + 0.044 * Math.sin(t * 3.3));
        v.roll = sea * 0.043 * Math.sin(t * 1.4 + v.x);
        v.pitch = sea * 0.026 * Math.cos(t * 1.64 + v.x * 0.42);
        v.latch = clamp((t - 22.94) / .38);
        const fall = clamp((t - 23.35 + Math.sin(v.x) * 0.32) / 1.96);
        v.ramp = fall * fall * (2.55 - 1.55 * fall);
      }
    const v = veh('boat0');
    if (t >= 16.4) once('portHit', () => {
      const craft = veh('boat1');
      craft.destroyed = true;
      const hit = { x: craft.x + 1.3, y: 1.2, z: craft.z - 2 };
      g.fx.burst(hit, 'blast', 28);
      g.audio.boom(hit);
    });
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
      s.p.y = v.y + 0.38 - 2 * Math.sin(v.pitch);
    }
    for (const a of s.actors) if (a.deck) deckOrders(s, a, v, t);
    if (t >= 23.35) once('cable', () => g.audio.sample('creak', 0.6, 0.73));
    if (t >= 25.24)
      once('rampDrop', () => {
        g.audio.sample('clunk', 0.96, 0.67);
        g.fx.burst({ x: 0, y: 0.3, z: v.z - 7 }, 'water', 23);
        s.shake = 0.54;
      });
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
    s.beach.landingStarted = true;
    s.safeUntil = s.t + [5, 3.8, 3.4, 3][s.level];
    g.input.reset();
    for (const a of s.actors)
      if (a.landing) {
        a.jump = 1;
        a.release = s.t + (Number(a.id.slice(5)) % 4) * 0.34;
        a.think = a.release + 1.6;
        a.path = [[a.x, 10]];
        a.dest = pt(a.x, 10);
        a.replan = s.t + 2.1;
      }
    for (const a of s.actors)
      if (a.deck) {
        const x = a.deck.x * 0.65;
        a.deck = null;
        a.brace = 0;
        a.release = s.t + ({ mason: 0.46, cole: 0.8, evans: 1.2, owen: 1.42 }[a.id] || 0);
        a.think = a.release + (a.z - 10) / 4.5;
        a.jump = 1;
        a.yaw = 0;
        a.pose = 'move';
        a.path = [[x, 10]];
        a.dest = pt(x, 10);
        a.replan = s.t + (a.z - 10) / 3.75;
      }
    s.p.deck = false;
    if (s.p.pitch < -.065) s.p.pitch = -.025;
    s.p.swap = 0;
    s.p.raiseAt = s.t;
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
    if (id === 'intro') {
      boat(t < 63 ? t / 3 : t - 42);
      if (!skip && t >= 64.9 && t < script[0]) g.ai.update(dt);
    }
    if (id === 'bunker') {
      const a = actor('ted');
      a.pose = t < 5.6 ? 'scan' : 'wave';
      a.yaw = bearing(a, t < 2.6 ? mounts.nest : t < 5.6 ? actor('owen') : s.p);
      actor('owen').pose = 'load';
      actor('cole').pose = 'radio';
      if (t > 2.6)
        once('firstImpact', () => {
          g.fx.burst(pt(3.8, -218, 2), 'dust', 21);
          g.audio.boom(pt(4, -219));
          s.shake = 0.75;
        });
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
    if (id === 'crossing') {
      for (let i = 0; i < 4; i++) {
        const a = actor('crossing' + i);
        a.z = -1061 + i - 3.45 * t;
        a.phase = 10.5 * t + i;
        a.pose = 'move';
        a.speed = 3.45;
      }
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
      if (id === 'pickup') {
        // A time cut covers the regroup if a legacy companion is stranded behind the battery.
        for (const [key, x] of [
          ['ted', 1.4],
          ['mason', -1.4],
        ]) {
          Object.assign(actor(key), pt(x, -488), { path: [], leap: null, speed: 0, target: null });
        }
        next();
      }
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
  const { defence, assist } = defenceController(g, { vehicle, save, next, mount, transition, wreck });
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
        } else if (v.z > -430 && v.z < -428) once(v.id + 'bomb', () => {
          const pos = pt(v.x < 0 ? -13 : 13,-445);
          g.fx.line(v,pos,0xffcc87);
          g.combat.blast(pos,9,45,'axis');
          s.flags.airRaids = (s.flags.airRaids || 0) + 1;
        });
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
      const gun = { ...truck, y: truck.y + 2.43 };
      if (dist(truck,p)<35 && Math.floor(s.t/3)!==s.chase && g.world.sight(gun,eye(p),truck.id)) {
        s.chase = Math.floor(s.t / 3);
        g.fx.line(gun, eye(p), 0xff9933);
        g.audio.shot('mg34',gun,true);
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
      g.input.reset();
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
    if (s.spareDressing && p.hp > 0 && p.hp < 40) {
      s.spareDressing = false;
      p.hp += 35;
      g.notice('Notverband vom Kieswall · +35 Gesundheit');
    }
    stage(g, dt, once, vehicle);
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
      if (s.front?.started && s.phase === 0 && s.elapsed - s.front.since > 14)
        once('left', () => g.say('Ted|Bewegung links im Gehölz!'));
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
          g.combat.blast(b, 4, 82, 'us', 'support');
        }
      }
    if ((s.ch === 1 && s.beach.sectorSecured) || (s.ch >= 2 && s.ch <= 4)) {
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
      wreck(veh('estatePanzer'));
      s.strike = 0;
    }
    if (s.ch >= 1 && s.ch <= 3 && landingTick(g,dt,q,next)) return;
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
    } else if (!q.action && dist(q,p) < (q.range || 2.9)) {
      if (q.clear && target().enemy) return;
      if (s.ch >= 5 && !q.range && !reachable(q,2.9)) return;
      next();
    }
  }
  function alternate() {
    const s = g.s;
    if (s.activity || s.movie || s.mount || s.transition || s.finished) return;
    const q = active(s);
    if (q.choice) {
      if (s.detour === q.choice.id) delete s.detour;
      else s.detour = q.choice.id;
      g.route = [];
      g.notice(s.detour ? q.choice.detour : q.choice.main);
    } else if (s.ch === 11 && s.step === 4 && reachable(q,2.85)) next(true);
  }
  return { alternate, enter, save, film, movie, nearby, target, tick, mount, transition, wreck, land };
}
