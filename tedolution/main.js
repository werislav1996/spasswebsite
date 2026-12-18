import { entranceSounds } from './entrance.js';
import { cinematic, directActors } from './direction.js';
import { arenas, record, run, track } from './records.js';
import { input } from './input.js';
import { view } from './render.js';
import { sound } from './audio.js';
import { radio } from './radio.js';
import { profile } from './storage.js';
import { createCombat, weapons, enemies } from './combat.js';
import { names, levels, startMission, chapters, upgrades } from './mission.js';
import { hud } from './hud.js';
const $ = (id) => document.getElementById(id),
  screen = $('screen'),
  params = new URLSearchParams(location.search),
  dev = params.has('dev');
const account = profile(dev ? { getItem: () => null, setItem() {} } : undefined),
  data = account.data,
  opts = data.options,
  gear = data.gear,
  engine = view($('field'), opts),
  audio = sound(opts),
  comms = radio($('radio'), audio);
const control = input(opts, { rotate: (a, b) => engine.rotate(a, b), unlock: audio.unlock, skip, back }),
  overlay = hud(engine, opts, control);
let trace = null,
  runStats = null,
  savedWalls = [],
  loadoutDraft = null;
let mode = 'home',
  sim,
  mission,
  seconds = 0,
  chapter = 0,
  difficulty = 1,
  wave = 0,
  slow = 0,
  freeze = 0,
  elapsed = 0,
  checkpoint,
  cut,
  preview = {},
  previous = 0,
  god = false,
  timeScale = 1,
  critical = false,
  runKills = 0,
  anim = 0,
  returnTo = '',
  arena = 1;
const live = () => mode === 'play' || mode === 'film';
const stamp = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
const button = (action, text, extra = '') =>
  '<button data-do="' + action + '" ' + extra + '>' + text + '</button>';
const primary = (key, text) => button(key, text, 'class="primary"');
function setMode(next) {
  mode = next;
  const active = next === 'play';
  control.enable(active);
  $('hud').hidden = !active;
  $('cine').hidden = next !== 'film';
  screen.hidden = live();
  $('radio').hidden = !live();
  if (next === 'defeat' || next === 'complete') audio.stopVoice();
  if (!active && document.pointerLockElement) document.exitPointerLock();
  screen.className = '';
  screen.innerHTML = '';
  audio.pause(['pause', 'settings', 'layout', 'help'].includes(next));
}
function panel(id, title, body, label = 'Operation Letztes Licht', overlay = true) {
  setMode(id);
  screen.classList.toggle('overlay', overlay);
  screen.innerHTML =
    '<section class="panel"><small>' + label + '</small><h2>' + title + '</h2>' + body + '</section>';
}
function home() {
  setMode('home');
  if (sim && wave && runStats)
    saveHorde(Math.max(runStats.started ? data.arenas[chapter].last.wave : 0, wave - 1));
  runStats = null;
  sim = mission = cut = null;
  engine.load(-1);
  engine.show('ted');
  comms.clear();
  preview = { ...gear, weapon: gear.primary };
  const c = data.checkpoint;
  screen.innerHTML =
    '<section class="home"><div class="brand"><svg class="crest"><use href="#crest"/></svg><h1>TEDOLUTION</h1><p>THE LAST CRUSADE</p></div><nav>' +
    primary('new', 'Neue Kampagne') +
    button(
      'continue',
      'Fortsetzen <small>' +
        (c ? '0' + (c.chapter + 1) + ' · ' + stamp(c.seconds) : 'Kein Spielstand') +
        '</small>',
      c ? '' : 'disabled'
    ) +
    button('armory', 'Ausrüstung') +
    button('archive', 'Gegnerarchiv') +
    button('records', 'Missionsrekorde') +
    button(
      'horde',
      'Hordenmodus' + (data.wins ? '' : ' <small>Nach Kampagnenabschluss</small>'),
      data.wins ? '' : 'disabled'
    ) +
    button('settings', 'Einstellungen') +
    '<a href="../index.html">‹ &nbsp; Nassfutter Studios</a></nav></section><div class="location"><b>Aurelis IX &nbsp; / &nbsp; Flottenträger 07</b><span>Operation Letztes Licht</span></div>';
}
function play(lock = true) {
  setMode('play');
  audio.unlock();
  if (lock) control.lock();
}
function pause() {
  panel(
    'pause',
    names[chapter],
    '<p>' +
      levels[difficulty] +
      ' · ' +
      stamp(seconds) +
      ' · ' +
      mission.current.title +
      '</p><div class="buttons">' +
      primary('play', 'Weiterkämpfen') +
      button('help', 'Steuerung') +
      button('settings', 'Einstellungen') +
      button('retry', wave ? 'Horde neu starten' : 'Kontrollpunkt laden') +
      button('home', 'Hauptmenü') +
      '</div>',
    'Einsatz unterbrochen'
  );
}
function back() {
  if (mode === 'layout') {
    closeLayout(false);
    return;
  }
  if (mode === 'help' && returnTo === 'settings') {
    settings();
    return;
  }
  if (mode === 'help' && ['briefing', 'horde'].includes(returnTo)) {
    briefing(returnTo === 'horde');
    return;
  }
  if (mode === 'play') pause();
  else if (mode === 'pause') play();
  else if (mode === 'film') skip();
  else if (mode === 'supply') resumeArmory();
  else if (['settings', 'help'].includes(mode) && sim) pause();
  else if (!['home', 'upgrade'].includes(mode)) home();
}
function save() {
  if (wave) return;
  checkpoint = {
    chapter,
    index: mission.index,
    difficulty,
    seconds,
    state: sim.snapshot(),
    runKills,
    taken: mission.loot.save(),
    walls: engine.world.destroyed(),
  };
  if (dev) return;
  data.checkpoint = checkpoint;
  if (!account.save()) overlay.tip('Speicher blockiert · Kontrollpunkt nur in dieser Sitzung');
}
function emit(e) {
  const fractures = engine.event(e);
  if (fractures) {
    comms.say('brokenWall');
    audio.event({ type: 'explode', ...{ x: e.tx ?? e.x, z: e.tz ?? e.z }, unit: e.unit }, sim.player);
  }
  if (wave && runStats) track(runStats, e, sim.player);
  if (e.type === 'pickup') {
    overlay.tip(e.item.name + ' aufgenommen', 2);
    if (e.item.type === 'weapon') {
      for (const k of ['primary', 'side', 'blade']) gear[k] = sim.player[k];
      comms.say('found');
    }
  }
  audio.event(e, sim?.player);
  overlay.event(e, sim?.player);
  if (e.type === 'hit' && e.unit === sim.player) {
    const target = sim.player;
    target.impact = e.damage;
    target.knocked = e.damage >= 25 && target.armor === 0;
    target.reaction = 1;
    target.recovery = target.knocked ? 0.92 : e.damage >= 23 ? 0.45 : 0.22;
  }
  if (e.type === 'break' && e.unit === sim.player) e.unit.cracked = true;
  if (e.type === 'death' && e.target === sim.player) runKills++;
  if (e.type === 'parry') {
    freeze = 0.075;
    comms.say('parry');
  }
  if (e.type === 'evade') {
    slow = 0.39;
    comms.say('evade');
  }
  if (e.type === 'finisher') {
    slow = 0.49;
    comms.say('finisher');
  }
  if (e.type === 'phase') comms.say('phase' + e.unit.kind + '_' + e.unit.phase, true);
  if (e.type === 'break' && e.unit === sim.player) comms.say('broken');
  if (e.type === 'death' && e.unit.team === 'ted') comms.say(e.unit.kind + 'Down', true);
  if (e.type === 'special' && e.unit === sim.player) comms.say('pulse');
  if (e.type === 'mark') comms.say('mark');
  if (e.type === 'revive') {
    sim.player.revive = true;
    sim.player.interact = 1;
    comms.say('revive');
  }
}
function launch(id, restore = null, horde = 0) {
  chapter = id;
  wave = horde;
  comms.clear();
  overlay.clear();
  critical = false;
  cut = null;
  freeze = slow = elapsed = 0;
  const world = engine.load(id);
  world.restoreDamage(Array.isArray(restore?.walls) ? restore.walls : []);
  const { obstacles } = world;
  if (!wave) runStats = null;
  else if (wave === 1 || !runStats) runStats = run(difficulty);
  if (restore) {
    difficulty = restore.difficulty;
    seconds = restore.seconds;
    runKills = restore.runKills || 0;
  }
  sim = createCombat({ obstacles, difficulty, emit, loadout: gear });
  if (restore) {
    sim.restore(restore.state);
    for (const k of ['primary', 'blade', 'side', 'helmet']) gear[k] = sim.player[k];
  }
  if (wave) sim.squad.forEach((a) => sim.space.place(a, a.x, a.z - 42));
  control.yaw = sim.player.yaw;
  control.pitch = -0.08;
  mission = startMission({
    sim,
    chapter,
    index: restore?.index || 0,
    taken: restore?.taken,
    wave,
    difficulty,
    dispatch,
    obstacles,
    limit: [10, 14, 19, 24][engine.quality],
  });
  play(!dev && !!restore);
  if (!restore) save();
  else checkpoint = restore;
  if (!restore && !wave && chapter === 0) film('landing', 19.7);
  if (restore) comms.say('checkpoint');
  if (restore) overlay.tip('Kontrollpunkt · ' + names[chapter], 2.4);
  else if (chapter === 1)
    overlay.tip(
      control.device === 'touch'
        ? 'Klinge zum Angriff · Schild zum Parieren'
        : 'F · Nahkampf     Q · Parieren     Leertaste · Ausweichen',
      7
    );
}
function dispatch(type, v) {
  switch (type) {
    case 'radio':
      comms.say(v, true);
      break;
    case 'save':
      save();
      break;
    case 'arrival':
      film('boss', 4.45, v);
      break;
    case 'bridge':
      film('bridge', 4);
      break;
    case 'next':
      film('travel', 1.9, v);
      break;
    case 'interact':
      audio.event({ type: 'use' });
      sim.player.interact = 1;
      sim.player.gate = mission.current.action === 'exit';
      sim.player.revive = false;
      break;
    case 'victory':
      film('victory', 17);
      break;
    case 'supply':
      savedWalls = engine.world.destroyed();
      armory(true);
      break;
    case 'intermission':
      intermission();
      break;
  }
}
function film(kind, length, value) {
  cut = { kind, length, value, t: 0 };
  setMode('film');
  $('cine').firstChild.textContent =
    kind === 'boss'
      ? enemies[value].name
      : kind === 'travel' || kind === 'establish'
        ? names[value]
        : kind === 'landing'
          ? 'Aurelis IX · 04:17'
          : kind === 'victory'
            ? 'Der Himmel gehört uns.'
            : '';
  if (kind === 'victory') {
    for (const [i, u] of sim.squad.entries()) {
      const [x, z] = [
        [0, -93],
        [-2.8, -92.5],
        [2.8, -92.5],
        [-5.2, -91.7],
      ][i];
      u.x = x;
      u.z = z;
      u.lift = 0;
      u.dead = false;
      u.deathTimer = 0;
      u.yaw = x * 0.036;
      u.speed = 0;
      u.aim = false;
      u.cloaked = 0;
      u.pitch = 0.22;
      u.melee = u.fire = u.attack = 0;
    }
    comms.say('victory', true);
  }
  if (kind === 'landing') mission.progress.landing = 0;
}
function skip(auto = false) {
  if (!cut) return;
  const { kind, value } = cut;
  cut = null;
  $('cine').style.background = '';
  if (kind === 'travel') {
    launch(value);
    if (auto === true) film('establish', 3.5, value);
    return;
  }
  if (kind === 'death') {
    failed();
    return;
  }
  if (kind === 'victory') {
    audio.stopVoice();
    finish();
    return;
  }
  mission.progress.landing = 1;
  if (kind === 'bridge') mission.progress.collapse = 1;
  if (kind === 'landing') {
    comms.clear();
    overlay.tip(
      control.device === 'touch'
        ? 'Links laufen · Rechts umsehen · Fadenkreuz feuert'
        : 'WASD · Laufen     Maus · Blick     Linksklick · Feuer',
      7
    );
  }
  play(false);
}
function sceneCamera(cam, t) {
  cinematic(cam, cut, sim, mission, t, $('cine'));
}
function finish() {
  if (!dev) {
    data.wins++;
    data.best = data.best ? Math.min(seconds, data.best) : seconds;
    data.checkpoint = null;
    data.kills += runKills;
    account.save();
  }
  panel(
    'complete',
    'Aurelis hält.',
    '<p>Die Orbitalgeschütze haben den Korridor geöffnet. Die Evakuierung läuft.</p><p>' +
      stamp(seconds) +
      ' · ' +
      levels[difficulty] +
      ' · ' +
      runKills +
      ' Abschüsse</p><div class="buttons">' +
      (dev ? '' : primary('horde', 'Hordenmodus freigeschaltet')) +
      button('home', 'Hauptmenü') +
      '</div>',
    'Mission erfüllt'
  );
}
function saveHorde(completed = wave - 1) {
  const value = record(data, chapter, runStats, completed, seconds);
  if (!dev) account.save();
  return value;
}
function failed() {
  const result = wave ? saveHorde() : null;
  panel(
    'defeat',
    'Funkkontakt verloren',
    '<p>' +
      names[chapter] +
      ' · ' +
      stamp(seconds) +
      (wave ? ' · Welle ' + wave + ' · ' + result.score + ' Punkte · ' + result.kills + ' Abschüsse' : '') +
      '</p><div class="buttons">' +
      primary('retry', wave ? 'Neuer Versuch' : 'Ab Kontrollpunkt') +
      button('home', 'Hauptmenü') +
      '</div>',
    'Einsatz gescheitert'
  );
}
function theme() {
  if (mode === 'defeat') return 'defeat';
  if (mode === 'complete' || cut?.kind === 'victory') return 'victory';
  if (!sim || engine.model) return 'hangar';
  if (mission.boss) return ['gromm', 'vorax', 'malachor'][mission.boss.kind - 24];
  return ['landing', mission.index < 2 ? 'church' : 'vesper', 'iron', 'bridge', 'dome', 'ash', 'ash'][
    chapter
  ];
}
function tick(now) {
  const realDt = previous ? (now - previous) / 1000 : 0.016;
  previous = now;
  const dt = Math.min(0.085, realDt);
  control.poll(dt);
  if (document.hidden) {
    requestAnimationFrame(tick);
    return;
  }
  const paused = !live() && !engine.model;
  const delta = paused ? 0 : freeze > 0 ? 0 : dt * (slow > 0 ? 0.42 : 1) * timeScale;
  slow -= dt;
  freeze -= dt;
  if (mode === 'play') {
    const p = sim.player,
      i = control.read(dt, p);
    i.ray = engine.ray();
    i.god = god;
    if (p.reaction > 0) {
      p.reaction = Math.max(0, p.reaction - delta / p.recovery);
      if (!p.reaction) p.cracked = false;
    }
    p.pitch = control.pitch;
    p.reverse = i.reverse;
    p.strafe = i.strafe;
    p.interact = Math.max(0, (p.interact || 0) - dt * 2);
    seconds += realDt < 1 ? realDt : dt;
    elapsed += delta;
    const use = i.interact && !sim.previous.interact && !p.context;
    sim.step(delta, i);
    if (p.dead) film('death', 1.4);
    else {
      mission.step(delta, { interact: use && !p.melee });
      if (mode === 'play' && mission.current.action === 'exit') engine.prepare(chapter + 1);
      if (chapter === 1 && mission.index === 2 && mission.elapsed > 12) comms.say('roof');
      if (chapter === 3 && mission.index === 2 && mission.elapsed > 10) comms.say('flanked');
      if (chapter === 4 && mission.index === 5 && elapsed > 5) comms.say('recovered');
      if (chapter === 6 && mission.index === 2 && mission.elapsed > 14) comms.say('rally');
      if (p.hp < 30 && !critical) {
        critical = true;
        comms.say('critical');
      }
      if (p.ammo < 5 && p.reserve <= 15 && weapons[p.weapon].mag) comms.say('ammo');
    }
  } else if (mode === 'film') {
    sim.player.interact = Math.max(0, (sim.player.interact || 0) - delta * 1.7);
    const previous = cut.t;
    cut.t += delta;
    if (cut.kind === 'boss' && mission.boss) {
      for (const [fraction, cue] of entranceSounds[mission.boss.kind]) {
        if (previous < fraction * cut.length && cut.t >= fraction * cut.length)
          audio.event({ type: 'entrance', cue, unit: mission.boss });
      }
    }
    seconds += dt;
    if (cut.t >= cut.length) skip(true);
  }
  const voice = live() && comms.tick(dt, opts.subtitles);
  audio.update(
    theme(),
    mission?.boss ? 1 : mission?.remaining ? 0.65 : 0,
    voice,
    chapter === 4 || chapter === 1,
    mode === 'play' ? sim.player : null,
    cut?.kind === 'boss' &&
      mission.boss?.kind === 26 &&
      cut.t / cut.length > 0.35 &&
      cut.t / cut.length < 0.64
  );
  if (live()) directActors(sim, audio.articulation(), cut, dt);
  if (!paused) {
    if (engine.model) previewMotion(delta);
    engine.draw(delta, {
      realDt,
      sim: engine.model ? null : sim,
      mission,
      control,
      playing: mode === 'play',
      inspect: mode === 'inspect',
      bossIntro: cut?.kind === 'boss' ? cut.t / cut.length : null,
      preview,
      cinematic: cut ? sceneCamera : null,
    });
    if (mode === 'play') overlay.draw(sim, mission, delta);
  }
  if (dev) {
    trace?.();
    debugTick();
  }
  requestAnimationFrame(tick);
}
$('pause').onclick = pause;
$('skip').onclick = skip;
document.addEventListener('visibilitychange', () => audio.pause(document.hidden || mode === 'pause'));
document.addEventListener('pointerdown', audio.unlock, { capture: true });
document.addEventListener('keydown', audio.unlock, { capture: true });
window.addEventListener('error', (e) => {
  console.error(e.error);
});
function previewMotion(dt) {
  if (anim > 0) {
    anim = Math.max(
      0,
      anim - dt / (preview.weapon >= 12 ? 1 : Math.max(1.6, weapons[preview.weapon]?.reload || 1.7))
    );
    const blade = preview.weapon >= 12;
    preview.fire = blade ? 0 : Math.max(0, 1 - (1 - anim) * 8);
    preview.reload = !blade && anim < 0.8 ? 1 - anim / 0.8 : 0;
    if (!anim) preview.reload = 0;
    preview.melee = blade ? 1 - anim : 0;
    if (!anim) preview.melee = 0;
  }
}
function debugTick() {
  if (!dev) return;
  const info = engine.renderer.info;
  $('stats').hidden = !window.ted.stats;
  $('stats').textContent =
    engine.fps.toFixed(1) +
    ' FPS · ' +
    info.render.calls +
    ' Calls · ' +
    info.render.triangles +
    ' Δ · ' +
    info.memory.geometries +
    ' Geometrien · ' +
    info.memory.textures +
    ' Texturen' +
    (performance.memory ? ' · ' + Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB JS' : '');
}
if (dev)
  window.ted = {
    stats: true,
    get god() {
      return god;
    },
    get rate() {
      return timeScale;
    },
    set rate(v) {
      timeScale = v;
    },
    jump(c, n = 0) {
      const state = createCombat({ loadout: gear, difficulty }).snapshot(),
        o = chapters[c][n];
      for (const u of state.squad) u.z += Math.min(0, o.z + (o.boss ? 17 : o.action ? 2 : 11));
      launch(c, { chapter: c, index: n, difficulty, seconds: 0, state });
    },
    spawn(kind, n = 0) {
      if (!sim) this.jump(1);
      return sim.spawn(kind, ((n % 7) - 3) * 2.8, Math.max(-101, sim.player.z - 14 - Math.floor(n / 7) * 3));
    },
    inspect(k) {
      home();
      setMode('inspect');
      engine.show(k);
      preview = k === 'ted' ? { ...gear, weapon: gear.primary } : {};
      screen.hidden = true;
    },
    preview(s) {
      Object.assign(preview, s);
    },
    equip(i) {
      const slot = i < 10 ? 'primary' : i < 12 ? 'side' : 'blade';
      if (sim) {
        sim.equip({ [slot]: i });
        sim.player.weapon = i;
      } else {
        if ($('dweapon')) $('dweapon').value = String(i);
        Object.assign(preview, { [slot]: i, weapon: i });
      }
    },
    sfx(type, weapon) {
      audio.unlock();
      audio.event({ type, weapon, unit: { team: 'vesper', kind: 'ted', telegraph: true } });
    },
    get sim() {
      return sim;
    },
    get mission() {
      return mission;
    },
    get mode() {
      return mode;
    },
    engine,
    control,
    launch,
    skip,
    play,
    home,
    get data() {
      return data;
    },
    set god(v) {
      god = v;
    },
    get seconds() {
      return seconds;
    },
    get audio() {
      return audio.context;
    },
    get sections() {
      return audio.sectionCount;
    },
    get spoken() {
      return audio.spoken;
    },
  };
if (dev) import('./debug.js').then((m) => (trace = m.install(window.ted)));
if (dev && chapters[+params.get('chapter')] && params.has('chapter')) launch(+params.get('chapter'));
else home();
requestAnimationFrame(tick);

const close = () => button('back', '‹ Zurück');
function list(items, selected) {
  return items
    .map(
      ([i, name]) =>
        '<option value="' + i + '" ' + (i === selected ? 'selected' : '') + '>' + name + '</option>'
    )
    .join('');
}
function briefing(horde = false) {
  sim = null;
  mission = null;
  panel(
    horde ? 'horde' : 'briefing',
    horde ? 'Hordenmodus' : 'Neue Kampagne',
    (horde
      ? '<p>Drei Fronten, ein einziger Einsatz. Jede fünfte Welle bringt einen Kommandanten.</p><select id="arena">' +
        list(
          [1, 3, 6].map((i) => [i, names[i]]),
          arena
        ) +
        '</select>'
      : '<p>Aurelis IX fällt. Durchbrich mit Martin, Diana und Lara den Belagerungsring. Versorge die drei Verteiler im Maschinendom und richte die Orbitalgeschütze auf die Flotte.</p>' +
        (data.checkpoint ? '<p><b>Der erste Kontrollpunkt ersetzt den laufenden Einsatz.</b></p>' : '')) +
      '<h3>Schwierigkeit</h3><select id="difficulty">' +
      list(
        levels.map((n, i) => [i, n]),
        difficulty
      ) +
      '</select><p id="risk"></p><div class="buttons">' +
      primary('begin', horde ? 'Stellung beziehen' : 'Landung einleiten') +
      button('help', 'Steuerung') +
      close() +
      '</div>'
  );
  const refresh = () => {
    difficulty = +$('difficulty').value;
    $('risk').textContent = [
      'Mehr Munition, längere Konterfenster und mildere Treffer.',
      'Reguläre Stärke der Garnison. Drei Rüstungssegmente.',
      'Zusätzliche Gegnergruppen und knappe Reserven.',
      'Aggressivere Angriffe und kürzere Konterfenster.',
    ][$('difficulty').value];
  };
  if (horde) $('arena').onchange = () => (arena = +$('arena').value);
  $('difficulty').onchange = refresh;
  refresh();
}
function editLayout() {
  loadoutDraft = structuredClone(opts.positions);
  setMode('layout');
  screen.className = 'editor';
  screen.innerHTML =
    '<div class="editBar"><strong id="selectedAction">Aktionstasten verschieben</strong><div class="row">' +
    button(
      'moveBar',
      '↕',
      'aria-label="Menüleiste nach oben oder unten verschieben" title="Menüleiste verschieben"'
    ) +
    button('resetLayout', 'Standard') +
    button('cancelLayout', 'Abbrechen') +
    primary('saveLayout', 'Speichern') +
    '</div></div>';
  $('hud').hidden = false;
  $('hud').classList.add('arrange');
  control.configure(true);
}
function closeLayout(save) {
  if (!save) opts.positions = loadoutDraft;
  else account.save();
  loadoutDraft = null;
  $('hud').classList.remove('arrange');
  control.configure(false);
  settings();
}
function settings() {
  const controls = [
    ['quality', 'Grafik', ['Automatisch', 'Niedrig', 'Mittel', 'Hoch', 'Ultra']],
    ['music', 'Musik', 0, 1],
    ['volume', 'Effekte', 0, 1],
    ['voice', 'Funkstimmen', 0, 1],
    ['sensitivity', 'Kamera', 0.35, 2.4],
    ['shake', 'Kameraerschütterung', 0, 1],
    ['subtitles', 'Untertitel'],
    ['markers', 'Zielmarkierungen'],
    ['damage', 'Schadenszahlen'],
    ['gore', 'Organische Trefferfarbe'],
    ['effects', 'Partikel', 0.2, 1.5],
    ['assist', 'Zielhilfe'],
    ['autoReload', 'Auto-Nachladen'],
    ['autoSprint', 'Auto-Sprint'],
    ['left', 'Linkshändig'],
    ['offset', 'Tastenabstand zum Rand', -2, 7],
    ['size', 'Tastengrösse', 0.78, 1.18],
    ['opacity', 'Deckkraft', 0.3, 1],
  ];
  panel(
    'settings',
    'Einstellungen',
    button('layout', 'Touch-Tasten anordnen') +
      '<div class="options">' +
      controls
        .map(
          ([k, label, lo, hi]) =>
            '<label>' +
            label +
            (Array.isArray(lo)
              ? '<select id="' +
                k +
                '">' +
                list(
                  lo.map((v, i) => [i - 1, v]),
                  opts[k]
                ) +
                '</select>'
              : lo === undefined
                ? '<input id="' + k + '" type="checkbox" ' + (opts[k] ? 'checked' : '') + '>'
                : '<input id="' +
                  k +
                  '" type="range" min="' +
                  lo +
                  '" max="' +
                  hi +
                  '" value="' +
                  opts[k] +
                  '" step=".05">') +
            '</label>'
        )
        .join('') +
      '</div><hr><div class="row">' +
      close() +
      button('help', 'Steuerung') +
      '</div>',
    'Systeme · Grafik ab Gebietswechsel'
  );
  for (const [k] of controls)
    $(k).oninput = (e) => {
      opts[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value;
      control.layout();
      account.save();
    };
}
function help() {
  returnTo = mode;
  panel(
    'help',
    'Steuerung',
    '<p><b>Bewegen</b> · WASD, Umschalt zum Sprinten. Maus zum Blicken. V wechselt die Schulter, X zentriert den Blick. Esc pausiert.</p><p><b>Angriff</b> · Links feuern, rechts zielen. 1 / 2 / 3 für Gewehr, Pistole und Klinge. R lädt nach, F verkettet Schläge, G wirft eine Granate.</p><p><b>Verteidigung</b> · ◯ mit Q blocken oder kurz vor Kontakt parieren. ✷ mit der Leertaste ausweichen. E für Finisher, Wiederbelebung, Konsolen und Kisten. In den Seitengebäuden findest du Waffen. Du kannst Mauern und Türpfeiler mit Beschuss aufbrechen. H nutzt ein Medikit, C löst den Schutzimpuls aus.</p><p><b>Touch</b> · Links ziehen zum Laufen. Rechts wischen für die Kamera. Zielscheibe feuert, Visier zielt, Raute interagiert. Bei vollem Ausschlag sprintet Ted. Unter Einstellungen kannst du jede Taste verschieben. ↕ versetzt die Menüleiste.</p><p><b>Controller</b> · Sticks bewegen und blicken. LT / RT zielen und feuern, LB pariert, RB wirft. A weicht aus, B schlägt, X lädt, Y wechselt. Steuerkreuz ↑ interagiert, ↓ heilt. Linker Stick sprintet, rechter wechselt die Schulter, Ansicht löst den Impuls aus, Start pausiert.</p>' +
      '<details><summary>Musik und Sprachquellen</summary><p>Eigene Musik mit Aufnahmen von Sam Gossner und Simon Dalzell, Bearbeitung Elan Hickler · VSCO 2 Community Edition (CC0). Deutsche Piper-Synthese mit Thorsten Voice (CC0) und Multilingual LibriSpeech von Pratap, Xu, Sriram, Synnaeve und Collobert (2020). Die erzeugten Dialoge wurden geschnitten, gefiltert und in Tempo und Tonhöhe bearbeitet.</p><p><a href="https://www.openslr.org/94/" target="_blank" rel="noopener">MLS-Datensatz</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p></details>' +
      close()
  );
}
function armory(inGame = false) {
  if (inGame) {
    Object.assign(
      gear,
      Object.fromEntries(['primary', 'side', 'blade', 'helmet'].map((k) => [k, sim.player[k]]))
    );
  }
  engine.load(-1);
  engine.show('ted');
  const select = (k, label, a, b) =>
    '<label>' +
    label +
    '<select id="' +
    k +
    '">' +
    list(weapons.map((w, i) => [i, w.name]).slice(a, b), gear[k]) +
    '</select></label>';
  panel(
    inGame ? 'supply' : 'armory',
    'Ausrüstung',
    '<div class="options">' +
      select('primary', 'Hauptwaffe', 0, 10) +
      select('side', 'Seitenwaffe', 10, 12) +
      select('blade', 'Nahkampf', 12, 18) +
      '<label>Kampfhelm<input type="checkbox" id="helmet" ' +
      (gear.helmet ? 'checked' : '') +
      '></label></div><div id="weaponSpec"></div><div class="row">' +
      button('inspect', 'Vorführen') +
      button('zoom', 'Zoom') +
      '</div><p>Modell ziehen zum Drehen und Zoomen.</p><div class="buttons">' +
      primary('back', inGame ? 'An die Front' : 'Übernehmen') +
      '</div>',
    'Rüstkammer · VII',
    false
  );
  let comparing = false,
    chosen = gear.primary,
    other = chosen === 0 ? 1 : 0;
  function comparison() {
    const w = weapons[chosen],
      v = weapons[other];
    const rows = [
      ['Schaden', 'damage', ''],
      ['Reichweite', 'range', ' m'],
      ['Kadenz', 'rate', ' /s'],
      ['Magazin', 'mag', ''],
      ['Reserve', 'stock', ''],
      ['Ladezeit', 'reload', ' s', true],
      ['Wärme je Schuss', 'heat', ' %', true],
      ['Rückstoss', 'recoil', '°', true],
      ['Schläge', 'combo', ''],
    ];
    const read = (w, key) =>
      key === 'combo'
        ? w.combo?.length
        : key === 'heat'
          ? w.heat * 100
          : key === 'recoil'
            ? (w.recoil * 180) / Math.PI
            : w[key];
    const cell = (a, b, unit, lower) => {
      if (!Number.isFinite(a) || !a) return '<td>–</td>';
      const better = Number.isFinite(b) && b > 0 && (lower ? a < b : a > b);
      return (
        '<td class="' +
        (better ? 'wins' : '') +
        '">' +
        a.toLocaleString('de-CH', { maximumFractionDigits: 2 }) +
        unit +
        '</td>'
      );
    };
    $('weaponSpec').innerHTML =
      '<div class="options"><label>Vergleich<select id="compareSelect">' +
      list(
        weapons.map((gun, id) => [id, gun.name]).filter(([id]) => id !== chosen),
        other
      ) +
      '</select></label></div><table id="compareTable"><thead><tr><th>Grundwert</th><th>' +
      w.name +
      '</th><th>' +
      v.name +
      '</th></tr></thead><tbody>' +
      rows
        .map(([label, key, unit, lower]) => {
          const a = read(w, key),
            b = read(v, key);
          return !a && !b
            ? ''
            : '<tr><th>' + label + '</th>' + cell(a, b, unit, lower) + cell(b, a, unit, lower) + '</tr>';
        })
        .join('') +
      '</tbody></table><p><b>' +
      w.name +
      '</b> · ' +
      w.description +
      '</p><p><b>' +
      v.name +
      '</b> · ' +
      v.description +
      '</p><button id="takeCompared">Mit ' +
      v.name +
      ' ausrüsten</button>';
    $('compareSelect').onchange = () => {
      other = +$('compareSelect').value;
      comparison();
      $('compareSelect').focus();
    };
    $('takeCompared').onclick = () => {
      const selected = other;
      other = chosen;
      const slot = selected < 10 ? 'primary' : selected < 12 ? 'side' : 'blade';
      $(slot).value = selected;
      $(slot).dispatchEvent(new Event('change'));
    };
  }
  const compare = document.createElement('button');
  compare.dataset.do = 'compare';
  compare.textContent = 'Waffen vergleichen';
  $('weaponSpec').before(compare);
  compare.onclick = () => {
    comparing = !comparing;
    compare.textContent = comparing ? 'Vergleich schliessen' : 'Waffen vergleichen';
    display(chosen);
  };
  function display(i) {
    if (i === other) other = chosen === i ? (i ? 0 : 1) : chosen;
    chosen = i;
    const w = weapons[i];
    preview = { ...gear, weapon: i };
    anim = 0;
    if (comparing) {
      comparison();
      return;
    }
    $('weaponSpec').innerHTML =
      '<h3>' +
      w.name +
      '</h3><p>' +
      w.description +
      '</p><div class="spec"><span>Schaden <b>' +
      w.damage +
      '</b></span><span>Reichweite <b>' +
      w.range +
      ' m</b></span><span>Kadenz <b>' +
      w.rate.toFixed(1) +
      '/s</b></span><span>' +
      (i >= 12
        ? 'Kombo <b>3 Schläge</b>'
        : w.heat
          ? 'Wärme <b>' + Math.round(w.heat * 100) + ' %</b>'
          : 'Magazin <b>' + w.mag + ' · ' + w.reload + ' s</b>') +
      '</span></div><hr>';
  }
  for (const k of ['primary', 'side', 'blade', 'helmet'])
    $(k).onchange = (e) => {
      gear[k] = k === 'helmet' ? e.target.checked : +e.target.value;
      display(k === 'helmet' ? preview.weapon : gear[k]);
      account.save();
    };
  display(gear.primary);
}
function resumeArmory() {
  const world = engine.load(chapter);
  world.restoreDamage(savedWalls);
  sim.space.replace(world.obstacles);
  sim.equip(gear);
  sim.refill(true);
  save();
  play();
}
function archive() {
  engine.show(0);
  preview = {};
  panel(
    'archive',
    'Gegnerarchiv',
    '<select id="species">' +
      list(
        enemies.map((e, i) => [i, e.name]),
        0
      ) +
      '</select><div id="intel"></div><div class="row">' +
      button('prev', '‹') +
      button('zoom', 'Zoom') +
      button('next', '›') +
      '</div><hr>' +
      close(),
    'Aufklärung · Aurelis IX',
    false
  );
  $('species').onchange = () => {
    const i = +$('species').value,
      e = enemies[i];
    engine.show(i);
    $('intel').innerHTML =
      '<h3>' +
      { ash: 'Aschenlegion', vesper: 'Vesperbrut', iron: 'Eisenhorde' }[e.team] +
      '</h3><p>' +
      e.description +
      '</p><p>' +
      e.height +
      ' m · ' +
      e.hp +
      ' LP · Panzerung ' +
      e.armor +
      '</p>';
  };
  $('species').onchange();
}
function intermission() {
  const result = saveHorde(wave);
  sim.refill(true);
  const pool = Object.keys(upgrades),
    pick = [wave * 3, wave * 3 + 1, wave * 3 + 2].map((i) => pool[i % pool.length]);
  panel(
    'upgrade',
    'Welle ' + wave + ' überstanden',
    '<p>' +
      result.score +
      ' Punkte · ' +
      result.kills +
      ' Abschüsse · ' +
      result.finishers +
      ' Finisher</p><p>Trupp versorgt. Wähle eine Verstärkung für diesen Einsatz.</p><div class="options"><label>Hauptwaffe<select id="rearm">' +
      list(
        weapons.slice(0, 10).map((w, i) => [i, w.name]),
        sim.player.primary
      ) +
      '</select></label><label>Klinge<select id="newBlade">' +
      list(weapons.map((w, i) => [i, w.name]).slice(12), sim.player.blade) +
      '</select></label></div><hr><div class="buttons">' +
      pick.map((k) => button('buff-' + k, upgrades[k] + ' +1')).join('') +
      button('home', 'Einsatz beenden') +
      '</div>',
    'Hordenmodus'
  );
}
function nextWave(key) {
  const state = sim.snapshot();
  state.buffs[key]++;
  state.squad[0].primary = +$('rearm').value;
  state.squad[0].blade = +$('newBlade').value;
  for (const [j, u] of state.squad.entries()) {
    u.x = [0, -2, 2, -3][j];
    u.z = [-42, -41, -41, -39][j];
    u.yaw = 0;
  }
  launch(chapter, null, wave + 1);
  sim.restore(state);
  sim.equip(state.squad[0]);
  sim.refill(true);
  control.yaw = sim.player.yaw;
}
screen.onclick = (e) => {
  const a = e.target.closest('[data-do]')?.dataset.do;
  if (!a) return;
  audio.event({ type: 'select' });
  switch (a) {
    case 'new':
      briefing();
      break;
    case 'begin':
      difficulty = +$('difficulty').value;
      seconds = runKills = 0;
      launch($('arena') ? +$('arena').value : 0, null, $('arena') ? 1 : 0);
      break;
    case 'continue':
      if (data.checkpoint) launch(data.checkpoint.chapter, data.checkpoint);
      break;
    case 'retry':
      if (wave) {
        saveHorde();
        seconds = runKills = 0;
        launch(chapter, null, 1);
      } else launch(checkpoint.chapter, checkpoint);
      break;
    case 'play':
      play();
      break;
    case 'home':
      home();
      break;
    case 'back':
      back();
      break;
    case 'armory':
      armory();
      break;
    case 'inspect':
      anim = 1;
      audio.event({ type: preview.weapon < 12 ? 'shot' : 'melee', weapon: preview.weapon });
      break;
    case 'zoom':
      engine.zoom = engine.zoom > 1.1 ? 1 : 2.1;
      break;
    case 'archive':
      archive();
      break;
    case 'prev':
    case 'next':
      $('species').selectedIndex = ($('species').selectedIndex + (a === 'prev' ? 26 : 1)) % 27;
      $('species').onchange();
      break;
    case 'records': {
      panel(
        'records',
        'Missionsrekorde',
        '<p>Abschlüsse &nbsp; ' +
          data.wins +
          '</p><p>Bestzeit &nbsp; ' +
          (data.best ? stamp(data.best) : '—') +
          '</p><p>Abschüsse in Siegen &nbsp; ' +
          data.kills +
          '</p><p>Höchste bezwungene Welle &nbsp; ' +
          data.horde +
          '</p><hr><h3>Hordenmodus</h3><select aria-label="Arena" id="recordArena">' +
          list(
            arenas.map((i) => [i, names[i]]),
            arena
          ) +
          '</select><div id="arenaStats"></div>' +
          close()
      );
      $('recordArena').onchange = () => {
        const id = +$('recordArena').value;
        const { best, last, totals } = data.arenas[id];
        const rows = [
          ['Punkte', 'score'],
          ['Geschaffte Wellen', 'wave'],
          ['Abschüsse', 'kills'],
          ['Kommandanten', 'bosses'],
          ['Finisher', 'finishers'],
          ['Paraden', 'parries'],
          ['Wiederbelebungen', 'revives'],
          ['Bergungen', 'pickups'],
          ['Schüsse', 'shots'],
          ['Schaden', 'damage'],
          ['Spielzeit', 'seconds'],
        ];
        const format = (r, k) => (k === 'seconds' ? stamp(r[k]) : r[k].toLocaleString('de-CH'));
        $('arenaStats').innerHTML = totals.attempts
          ? '<p>' +
            totals.attempts +
            (totals.attempts === 1 ? ' Einsatz' : ' Einsätze') +
            ' · Bestleistung auf ' +
            levels[best.difficulty] +
            '</p><table><thead><tr><th></th><th>Rekord</th><th>Zuletzt</th><th>Gesamt</th></tr></thead><tbody>' +
            rows
              .map(
                ([label, k]) =>
                  '<tr><th>' +
                  label +
                  '</th>' +
                  [best, last, totals].map((r) => '<td>' + format(r, k) + '</td>').join('') +
                  '</tr>'
              )
              .join('') +
            '</tbody></table>'
          : '<p>In dieser Arena gibt es noch keinen Einsatz.</p>';
      };
      $('recordArena').onchange();
      break;
    }
    case 'layout':
      editLayout();
      break;
    case 'saveLayout':
      closeLayout(true);
      break;
    case 'cancelLayout':
      closeLayout(false);
      break;
    case 'moveBar':
      screen.classList.toggle('bottom');
      break;
    case 'resetLayout':
      opts.positions = {};
      control.layout();
      $('selectedAction').textContent = 'Standardpositionen';
      break;
    case 'settings':
      settings();
      break;
    case 'help':
      help();
      break;
    case 'horde':
      if (data.wins) briefing(true);
      break;
    default:
      if (a.startsWith('buff-')) nextWave(a.slice(5));
  }
};
