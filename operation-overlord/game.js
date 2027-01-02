import { beginDefence } from './defence.js';
import { read, clamp, active } from './campaign.js';
import { controls } from './controls.js';
import { renderer } from './renderer.js';
import { sound } from './audio.js';
import { newStory, missions, migrateStory } from './missions.js';
import { squad } from './squad.js';
import { combat, weapons, current } from './weapons.js';
import { hud } from './hud.js';
import { prepareDrill, deploy } from './operations.js';
const touch = matchMedia('(pointer:coarse)').matches;
const g = {
  touch,
  opts: {
    quality: touch ? 0 : 1,
    volume: 65,
    assist: touch,
    music: true,
    voices: true,
    calm: false,
    sensitivity: 100,
    fov: 71,
    resolution: 100,
    fps: false,
    guide: true,
    bindings: {},
    ...read('overlord.opts'),
  },
  playing: false,
  gait: boardingStride(),
  spread: boardingSpread(),
};
g.audio = sound(g);
g.notice = (text, duration = 2.4, delay = 0) => {
  const from = g.s.t + delay;
  g.s.info = { text, from, until: from + duration };
};
g.say = (line) => {
  g.audio.speak(line);
  const [who, text] = line.split('|');
  g.s.dialog = {
    who,
    text,
    until: g.s.t + Math.max(g.audio.duration(line) + 0.1, clamp(text.length * 0.073, 2.65, 5)),
  };
  if (who === 'Cole' || who === 'Funker') g.audio.radio();
};
g.play = () => {
  g.unlocked = true;
  g.audio.start();
  g.ui.play();
  g.playing = true;
  g.input.activate();
  last = performance.now();
};
g.stop = () => {
  g.playing = false;
  g.input.release();
  g.audio.stop();
};
g.pause = (map) => {
  if (g.playing) g.ui.pause(map);
};
g.finish = () => g.ui.finish();
function boot(s, newGame) {
  if (!g.renderer) {
    try {
      g.renderer = renderer(g, document.getElementById('world'));
    } catch (err) {
      console.error(err);
      g.ui.panel(
        'Grafik nicht verfügbar',
        '<p>Zum Spielen wird WebGL 2 benötigt. Prüfe die Hardwarebeschleunigung im Browser.</p>'
      );
      return;
    }
    g.ai = squad(g);
    g.mission = missions(g);
    g.wreck = g.mission.wreck;
    g.combat = combat(g);
  }
  g.audio.stop();
  const legacy = !newGame && !s.activity && !s.beach;
  if (legacy) s = migrateStory(s);
  g.s = s;
  if (!newGame && !s.activity) {
    // The pre-inland save format already persisted step and disabled weapons.
    // Keep its crew, remaining enemies and vehicle positions. Derive only the
    // state of newly animated props from objectives that have already ended.
    if (s.ch === 5) {
      if (s.step > 1) s.broken.generator = true;
      if (s.step > 2) s.broken.lift = true;
    }
    if (s.ch === 7 && s.step > 0 && !s.flags.lindeFreed) {
      const linde = s.actors.find(a=>a.id==='linde');
      if (linde) Object.assign(linde, { static:false, advance:{x:7,z:-946}, think:0 });
      s.flags.lindeFreed = true;
    }
    const mode = active(s).mode;
    if (legacy && s.front && mode === 'mg') s.front.legacy = true;
    if (!s.front && (mode === 'mg' || mode === 'bridge')) beginDefence(s, mode === 'bridge', true);
  }
  g.finished = false;
  g.renderer.clear();
  g.world.bind(s);
  g.gait.reset();
  g.spread.reset();
  if (newGame) {
    if (s.ch >= 10 && !s.activity) deploy(g);
    else g.ai.place();
    if (s.ch === 1) g.mission.land();
    g.mission.enter();
    g.mission.save();
  } else {
    if (legacy) {
      g.ai.place();
      if (s.ch === 1 && !s.beach.landed) g.mission.land();
      if (s.ch < 4 && s.ch > 0) {
        s.safeUntil = s.t + 4;
        if (g.world.blocked(s.p.x,s.p.z)) {
          const [x,z] = s.ch === 3 ? [4,-115] : s.ch === 2 ? [-3,-89] : [-6,-18];
          Object.assign(s.p,{x,z,y:g.world.floor(x,z)});
        }
      }
    }
    g.checkpoint = JSON.stringify(s);
  }
  g.play();
  if (s.dialog?.until > s.t) g.audio.speak(s.dialog.who + '|' + s.dialog.text);
}
g.start = (chapter, level) => boot(newStory(chapter, level), true);
g.drill = (type, id = 'garand', level = 1) => {
  const s = newStory(9, level);
  prepareDrill(s, type, id);
  boot(s, true);
};
g.restore = (s) => {
  if (s?.version === 1) boot(s, false);
};
g.retry = () => {
  const save = JSON.parse(g.checkpoint);
  save.stats.retries++;
  g.restore(save);
};
g.input = controls(g);
g.ui = hud(g);
document.getElementById('menu').inert = false;
function step(dt) {
  const s = g.s;
  if (!g.playing) return;
  s.t += dt;
  s.shake = Math.max(0, s.shake - 1.23 * dt);
  if (s.movie) {
    if (s.movie === 'intro') g.input.lookTick(dt);
    g.mission.movie(dt);
    return;
  }
  g.input.tick(dt);
  g.combat.update(dt);
  g.ai.update(dt);
  if (s.p.hp > 0) g.mission.tick(dt);
  g.spread.tick(dt, weapons[current(s).id], s.p, { airborne: s.p.lift > 0, crouching: s.p.stance });
  if (s.p.hp <= 0) g.ui.death();
}
function draw(dt = 0) {
  if (g.s) {
    g.renderer.draw(g.s, dt);
    g.ui.draw();
  }
}
let last = performance.now();
function loop(now) {
  const dt = clamp((now - last) / 1000, 0, 0.15);
  last = now;
  if (g.playing && !g.frozen) {
    let rest = dt;
    while (rest > 0.000001 && g.playing) {
      const part = Math.min(rest, 1 / 45);
      step(part);
      rest -= part;
    }
    if (g.playing) draw(dt);
  } else if (!g.s) g.ui.animate(now);
  g.audio.update(g.s, !!g.s && !g.playing);
  requestAnimationFrame(loop);
}
window.addEventListener('resize', () => {
  g.renderer?.resize();
  if (!g.playing && g.s) draw();
});
// Local browser tests use the real fixed substeps, input handlers and checkpoint code.
if (['localhost', '127.0.0.1'].includes(location.hostname) && location.search.includes('test')) {
  window.overlord = Object.assign(g, {
    draw,
    step,
    advance(seconds) {
      g.fast = true;
      try {
        while (seconds > 1e-8 && g.playing) {
          const dt = Math.min(1 / 30, seconds);
          step(dt);
          seconds -= dt;
        }
      } finally {
        g.fast = false;
      }
    },
  });
}
requestAnimationFrame(loop);
