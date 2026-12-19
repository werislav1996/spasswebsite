import { T, dispose } from './art.js';
import { Stage, Wheel, intro } from './stage.js';
import { World } from './world.js';
import { start, enter, tick, clamp } from './simulation.js';
import { Audio } from './audio.js';
import { lastChapter } from './expedition.js';
import { command } from './companion.js';
import { dialogue, films } from './story.js';
import { $, show, hud, action, menu } from './interface.js';

const key = 'lara.dose.v1.',
  canvas = $('view');
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
} catch (e) {
  $('boot').innerHTML =
    '<p>Für die Expedition brauchst du WebGL 2. <a href="../index.html">Zur Spielauswahl</a></p>';
  throw e;
}
renderer.autoClear = false;
renderer.shadowMap.type = T.PCFShadowMap;
const camera = new T.PerspectiveCamera(59, 1, 0.045, 135);
const stage = new Stage(),
  keys = new Set(),
  taps = new Set(),
  pad = new Set();
const stick = { x: 0, y: 0 };
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(key + k));
  } catch {
    return null;
  }
}
function put(k, v) {
  try {
    localStorage.setItem(key + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
const game = {
  profile: {
    best: null,
    collection: [],
    unlocked: 1,
    quality: matchMedia('(pointer:coarse)').matches ? 1 : 2,
    assist: true,
    muted: false,
    ...read('profile'),
  },
  index: 0,
  mode: 'menu',
  wheel: new Wheel(),
  audio: new Audio(),
  read,
  store() {
    document.body.classList.toggle('muted', this.profile.muted);
    put('profile', this.profile);
  },
  save(n = 0) {
    if (!this.s || (!this.s.id && !n)) return false;
    return put(n, this.s);
  },
  clear() {
    keys.clear();
    taps.clear();
    stick.x = stick.y = 0;
    $('stick').firstElementChild.style.transform = '';
  },
  tap(k) {
    taps.add(k);
  },
  resize() {
    const w = innerWidth,
      h = innerHeight,
      q = this.profile.quality;
    const ratio = Math.min(
      [0.65, 1, 1.65][q],
      devicePixelRatio,
      Math.sqrt([394000, 1350000, 2800000][q] / (w * h))
    );
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = q === 2 && this.mode !== 'menu';
    canvas.style.imageRendering = q ? 'auto' : 'pixelated';
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.82 ? 73 : 59;
    camera.updateProjectionMatrix();
  },
  begin(id, old = null, saved = null) {
    this.world?.dispose();
    this.film = null;
    this.area = null;
    this.collection = false;
    enter(this, saved || start(id, old));
    this.noted = dialogue[id]?.[this.s.seen.at(-1)];
    this.world = new World(this);
    show(this, 'play');
    this.resize();
    if (saved?.reported && id < lastChapter && id === this.profile.unlocked) {
      this.profile.unlocked = id + 1;
      this.store();
    }
    if (saved?.reported) {
      show(this, 'report');
      return;
    }
    if (!saved) {
      this.save();
      if (id > 1)
        this.shot = { x: 0, y: 2.4, z: id >= 9 ? 14 : 11, ...this.level.opening, t: 2.25, opening: true };
    }
    this.manual = 0;
    this.idleLook = 0;
    if (!id) this.say('Trainingsvilla · Tab öffnet den Grundriss.');
    else if (id === 1 && !saved) this.say('WASD bewegen · E benutzen · T ruft Ted · Tab Karte');
  },
  home() {
    this.world?.dispose();
    this.world = null;
    this.s = null;
    this.level = null;
    this.collection = false;
    this.index = 0;
    this.film = null;
    this.shot = null;
    this.pick = null;
    show(this, 'menu');
    this.resize();
  },
  pose(name, duration) {
    this.s.p.pose = name;
    this.s.p.action = duration;
  },
  say(text) {
    this.notice = { text, t: 4 };
  },
  line(n) {
    const s = this.s;
    if (!s.seen.includes(n) && dialogue[s.id]?.[n]) {
      this.noted = dialogue[s.id][n];
      this.say(this.noted);
      s.seen.push(n);
    }
  },
  sound(name) {
    this.audio.fx(name);
  },
  movie(name) {
    this.film = name;
    this.elapsed = 0;
    if (name === 'intro') this.intro = intro();
    if (name === 'final') this.sound('secret');
    show(this, 'film');
  },
  skip() {
    const id = this.film;
    if (this.intro) {
      dispose(this.intro.scene);
      this.intro = null;
    }
    this.film = null;
    if (id === 'home' || id?.startsWith('end')) {
      this.report();
      return;
    }
    if (id === 'final') {
      this.s.escape = true;
      this.s.check = [0, 72];
      this.say('Die Brücke bricht! Springe nach Norden.');
      this.save();
    }
    show(this, 'play');
  },
  finish() {
    this.movie(this.s.id === 8 ? 'home' : 'end' + this.s.id);
    this.sound('secret');
  },
  report() {
    this.s.reported = true;
    this.profile.unlocked = Math.max(this.profile.unlocked, Math.min(lastChapter, this.s.id + 1));
    this.store();
    this.sound('solve');
    this.save();
    show(this, 'report');
  },
};
const g = game;
const dim = new T.Scene(),
  flat = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 4);
flat.position.z = 1;
dim.add(
  new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.MeshBasicMaterial({ color: 0x020f11, transparent: true, opacity: 0.81, depthTest: false })
  )
);
function handle(code) {
  const m = g.mode;
  if (m === 'film') {
    if (['Escape', 'Space', 'Enter', 'KeyE'].includes(code)) g.skip();
    return;
  }
  if (m === 'play') {
    if (g.shot) {
      g.shot = null;
      if (['KeyE', 'Enter', 'Space'].includes(code)) return;
    }
    const order = { Digit1: 'follow', Digit2: 'wait', Digit3: 'inspect', Digit4: 'press' }[code];
    if (order) {
      command(g, order);
      return;
    }
    const a = { KeyT: 'ted', KeyI: 'inventory', Tab: 'book', KeyH: 'hint', Escape: 'pause' }[code];
    if (a) {
      action(g, a);
      return;
    }
    if (code === 'KeyF') {
      g.s.p.light = !g.s.p.light;
      g.sound('switch');
    }
    g.tap(code);
    return;
  }
  if (code === 'Escape' || (code === 'KeyI' && m === 'inventory') || (code === 'Tab' && m === 'book')) {
    if (m !== 'menu') action(g, 'back');
    return;
  }
  const cycle = ['menu', 'inventory', 'book'].includes(m);
  if (cycle && ['ArrowRight', 'ArrowLeft', 'KeyD', 'KeyA'].includes(code)) {
    action(g, code === 'ArrowRight' || code === 'KeyD' ? 'next' : 'prev');
    return;
  }
  if (m === 'inventory' && code === 'KeyR') {
    action(g, 'rotate');
    return;
  }
  if (m === 'book' && code === 'KeyH') {
    action(g, 'hint');
    return;
  }
  const buttons = [...$('overlay').querySelectorAll('button:not(:disabled)')];
  if (code === 'ArrowUp' || code === 'ArrowDown') {
    const i = buttons.indexOf(document.activeElement);
    buttons[(i + (code === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length]?.focus();
    return;
  }
  if (['Enter', 'Space', 'KeyE'].includes(code)) {
    if (m === 'menu') action(g, 'choose');
    else if (buttons.includes(document.activeElement)) document.activeElement.click();
    else if (m === 'inventory' && g.items.length) action(g, 'inspect');
    else buttons[0]?.click();
  }
}
window.addEventListener('keydown', (e) => {
  if (
    e.metaKey ||
    e.altKey ||
    (e.ctrlKey &&
      e.code !== 'ControlLeft' &&
      !['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyE'].includes(e.code))
  )
    return;
  if (['Tab', 'Space', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.code))
    e.preventDefault();
  if (!e.repeat) {
    g.audio.init();
    keys.add(e.code);
    handle(e.code);
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('resize', () => g.resize());
addEventListener('blur', () => {
  g.clear();
  if (g.mode === 'play') show(g, 'pause');
});
addEventListener('pagehide', () => {
  if (g.world && g.mode !== 'report') g.save();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) g.audio.ctx?.suspend();
  else g.audio.ctx?.resume();
});
let dragging = null;
const pointers = new Map();
function moveStick(e) {
  const b = $('stick').getBoundingClientRect(),
    x = ((e.clientX - b.left - b.width / 2) * 2) / b.width,
    y = ((e.clientY - b.top - b.height / 2) * 2) / b.height,
    n = Math.max(1, Math.hypot(x, y));
  stick.x = x / n;
  stick.y = -y / n;
  $('stick').firstElementChild.style.transform = 'translate(' + stick.x * 79 + '%,' + -stick.y * 79 + '%)';
}
document.addEventListener('pointerdown', (e) => {
  g.audio.init();
  const el = e.target.closest('button');
  if (el?.dataset.key) {
    const code = el.dataset.key;
    keys.add(code);
    handle(code);
    pointers.set(e.pointerId, code);
    el.setPointerCapture(e.pointerId);
    return;
  }
  if (el) return;
  if (e.target.closest('#stick')) {
    pointers.set(e.pointerId, 'stick');
    $('stick').setPointerCapture(e.pointerId);
    moveStick(e);
    return;
  }
  if (g.mode === 'play' || ['display', 'wheel'].includes(e.target.id)) {
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, start: e.clientX, mode: g.mode };
    e.target.setPointerCapture(e.pointerId);
  }
});
document.addEventListener('pointermove', (e) => {
  if (pointers.get(e.pointerId) === 'stick') {
    moveStick(e);
    return;
  }
  const d = dragging;
  if (d?.id !== e.pointerId) return;
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y;
  d.x = e.clientX;
  d.y = e.clientY;
  if (g.mode === 'play') {
    g.manual = 2.5;
    g.s.yaw += dx * 0.006;
    g.s.pitch = clamp(g.s.pitch + dy * 0.005, -0.78, 1.19);
  }
  if (g.mode === 'inventory') g.spin += dx * 0.015;
});
function release(e) {
  const k = pointers.get(e.pointerId);
  if (k === 'stick') {
    stick.x = stick.y = 0;
    $('stick').firstElementChild.style.transform = '';
  } else keys.delete(k);
  pointers.delete(e.pointerId);
  if (dragging?.id !== e.pointerId) return;
  const d = dragging;
  dragging = null;
  if (d.mode === 'menu' && g.mode === 'menu' && e.type === 'pointerup') {
    if (Math.abs(d.x - d.start) > 28) action(g, d.x < d.start ? 'next' : 'prev');
    else {
      const r = $('wheel').getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width;
      const picked = g.wheel.pick(e.clientX, e.clientY, innerWidth, innerHeight);
      if (picked >= 0 && picked !== g.index) action(g, 'select' + picked);
      else if (picked === g.index || Math.abs(x - 0.5) < 0.133) action(g, 'choose');
      else action(g, x < 0.5 ? 'prev' : 'next');
    }
  }
}
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]');
  if (a) {
    a.blur();
    action(g, a.dataset.act);
  }
});
addEventListener(
  'wheel',
  (e) => {
    if (['menu', 'inventory'].includes(g.mode)) action(g, e.deltaY > 0 ? 'next' : 'prev');
  },
  { passive: true }
);
let joystick = [0, 0],
  lastPad = new Set();
function gamepad(dt) {
  const gp = Array.from(navigator.getGamepads?.() || []).find(Boolean);
  if (!gp) {
    pad.clear();
    lastPad.clear();
    joystick = [0, 0];
    return;
  }
  const dead = (n) => (Math.abs(n) > 0.18 ? n : 0);
  joystick = [dead(gp.axes[0]), -dead(gp.axes[1])];
  if (g.mode === 'play') {
    if (dead(gp.axes[2]) || dead(gp.axes[3])) g.manual = 2.5;
    g.s.yaw += dead(gp.axes[2]) * dt * 2.77;
    g.s.pitch = clamp(g.s.pitch + dead(gp.axes[3]) * dt * 2.1, -0.73, 1.15);
  }
  const map = [
    g.mode === 'play' ? 'Space' : 'Enter',
    g.mode === 'play' ? 'KeyC' : 'Escape',
    'KeyE',
    'KeyI',
    'ControlLeft',
    'ShiftLeft',
    'KeyF',
    'KeyQ',
    'Tab',
    'Escape',
    'KeyR',
    'KeyT',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
  ];
  pad.clear();
  map.forEach((code, i) => {
    if (!code) return;
    if (gp.buttons[i]?.pressed) {
      pad.add(code);
      if (!lastPad.has(i)) {
        lastPad.add(i);
        handle(code);
      }
    } else lastPad.delete(i);
  });
}
function input() {
  const held = (k) => +(keys.has(k) || pad.has(k)),
    tap = (k) => +taps.has(k);
  return {
    x: held('KeyD') - held('KeyA') + stick.x + joystick[0],
    y: held('KeyW') - held('KeyS') + stick.y + joystick[1],
    rise: held('Space'),
    jump: tap('Space'),
    grip: held('KeyE'),
    hit: tap('KeyE'),
    turn: tap('KeyD') - tap('KeyA') + tap('ArrowRight') - tap('ArrowLeft'),
    defend: tap('KeyQ'),
    roll: tap('KeyR'),
    pan: held('ArrowRight') - held('ArrowLeft'),
    tilt: held('ArrowDown') - held('ArrowUp'),
    slow: held('ControlLeft') || held('ControlRight'),
    drop: tap('ControlLeft') || tap('ControlRight'),
    run: held('ShiftLeft') || held('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.87,
    crouch: held('KeyC'),
  };
}
const rect = (id) => $(id).getBoundingClientRect();
function step(dt) {
  if (g.mode !== 'play') return;
  if (g.shot && !g.shot.overview && !g.shot.opening) {
    const b = g.level.gates.find((b) => b.x === g.shot.x && b.z === g.shot.z);
    if (b) {
      b.lift = clamp(b.lift + dt * 1.18, 0, 1);
      b.base = (b.sill || 0) + 4 * b.lift;
      b.top = 4 + b.base;
    }
  }
  for (const field of ['shot', 'area', 'notice', 'pick'])
    if (g[field] && (g[field].t -= dt) <= 0) g[field] = null;
  if (!g.shot) {
    const i = input(),
      s = g.s,
      p = s.p;
    if ((i.pan || i.tilt) && g.near?.kind !== 'symbols') {
      s.yaw += i.pan * dt * 2.05;
      s.pitch = clamp(s.pitch + i.tilt * dt * 1.48, -0.77, 1.15);
      g.manual = 2.5;
    }
    g.idleLook = Math.hypot(i.x, i.y) < 0.12 ? g.idleLook + dt : 0;
    g.manual = Math.max(0, g.manual - dt);
    // Keep a stable control frame during side/back jumps and free look.
    if (!g.manual && !p.jumpDir && !p.swim && !p.roll) {
      const climbing = p.climb || p.hang || p.pull;
      const moving = i.y > 0.6 && Math.abs(i.x) < 0.12;
      const settle = p.ground && g.idleLook > 0.65 && !p.action && !g.near;
      if (climbing || moving || settle) {
        const delta = Math.atan2(Math.sin(p.yaw - s.yaw), Math.cos(p.yaw - s.yaw));
        if (climbing || (settle && Math.abs(delta) < 1.76) || (moving && Math.abs(delta) < 0.32))
          s.yaw += clamp(delta, -0.78, 0.78) * dt * (climbing ? 1.8 : 0.8);
        s.pitch += ((i.run || i.jump ? 0.24 : climbing ? 0.04 : 0.16) - s.pitch) * dt * 1.8;
      }
    }
    tick(g, i, dt);
  }
  taps.clear();
}
let last = performance.now(),
  t = 0,
  acc = 0;
function draw(dt) {
  const w = innerWidth,
    h = innerHeight,
    m = g.mode;
  renderer.clear();
  if (!g.world) stage.draw(renderer, t, dt, w, h);
  else if (g.intro) g.intro.draw(renderer, g.elapsed, dt, w, h);
  else {
    g.world.update(t, dt, camera);
    renderer.render(g.world.scene, camera);
  }
  if (m === 'menu') g.wheel.draw(renderer, t, dt, w, h, g.index, rect('wheel'));
  if (m === 'play') {
    hud(g);
    if (g.pick) {
      g.wheel.set([g.pick.kind]);
      g.wheel.draw(renderer, t, dt, w, h, 0, rect('object'), t * 2, false, true);
    }
  }
  if (m === 'inventory') {
    renderer.clearDepth();
    renderer.render(dim, flat);
    g.wheel.draw(renderer, t, dt, w, h, g.selected, rect('display'), g.spin, g.inspect);
  }
  if (m === 'film') {
    const lines = films[g.film],
      i = Math.floor(g.elapsed / 3.05);
    if (i >= lines.length) {
      g.skip();
      return;
    }
    $('film').firstElementChild.textContent = lines[i].join(' · ');
    g.elapsed += dt;
  }
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) * 0.001);
  last = now;
  t += dt;
  gamepad(dt);
  acc += dt;
  while (acc >= 1 / 90) {
    step(1 / 90);
    acc -= 1 / 90;
  }
  g.audio.tick(g);
  draw(dt);
  requestAnimationFrame(frame);
}
g.store();
g.home();
draw(0.016);
$('boot').hidden = true;
requestAnimationFrame(frame);
// The browser suite imports the same runtime and drives its fixed time step.
export { game, step, draw, action, camera, renderer };
