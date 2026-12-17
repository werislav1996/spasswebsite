import { TeddyMouseController } from './mouse.js';
import { mounts, clamp, angle, active, dist, ground } from './campaign.js';
import { current, weapons } from './weapons.js';
export function controls(g) {
  const el = (id) => document.getElementById(id),
    canvas = el('world'),
    keys = new Set(),
    stick = el('stick');
  const input = { fire: false, aim: false, dx: 0, dz: 0 },
    touch = g.touch;
  const held = (code) => keys.has(code);
  function look(dx, dy) {
    if (!g.playing || (g.s.movie && g.s.movie !== 'intro') || g.s.transition) return;
    const s = g.s,
      p = s.p,
      m = mounts[s.mount],
      speed = (((touch ? 0.0049 : 0.00245) * g.opts.sensitivity) / 100) * (1 - p.aim * 0.54);
    p.yaw += dx * speed;
    p.pitch -= dy * speed;
    if (m) {
      p.yaw = clamp(angle(p.yaw), -m.arc, m.arc);
      p.pitch = clamp(p.pitch, m.lo, m.hi);
      Object.assign(current(s), { yaw: p.yaw, pitch: p.pitch });
    } else p.pitch = clamp(p.pitch, -1.32, 1.4);
  }
  const mouse = new TeddyMouseController({
    canvas,
    canLook: () => g.playing && !touch,
    onLook: look,
    onFire: (v) => {
      input.fire = v;
      if (v && g.playing) g.combat.fire();
    },
    onUnlock: () => g.pause(),
  });
  function reset() {
    keys.clear();
    input.aim = input.fire = false;
    input.dx = input.dz = 0;
    stick.firstElementChild.style.transform = '';
    document.querySelectorAll('#touch button').forEach((b) => b.classList.remove('active'));
  }
  function action(code) {
    const s = g.s;
    if (!g.playing) return;
    if (code === 'Escape') {
      g.pause();
      return;
    }
    if (code === 'Tab') {
      g.pause(true);
      return;
    }
    if (s.movie) {
      if (code === 'Enter') g.mission.movie(0, true);
      return;
    }
    if (s.transition) return;
    const p = s.p;
    if (code === 'KeyQ') g.mission.alternate();
    if (code === 'KeyE') g.mission.nearby()?.run();
    if (code === 'KeyR') g.combat.reload();
    if (code === 'KeyG') g.combat.grenade();
    if (code === 'KeyF') g.combat.fire(true);
    if (code === 'Digit1' || code === 'Digit2' || code === 'Digit0')
      g.combat.swap(code === 'Digit0' ? 1 - p.slot : code === 'Digit1' ? 0 : 1);
    if (code === 'KeyC' && !s.mount) p.stance = touch ? (p.stance + 1) % 3 : p.stance === 1 ? 0 : 1;
    if (code === 'KeyX' && !s.mount) p.stance = p.stance === 2 ? 0 : 2;
    if (code === 'Space' && !s.mount && !p.lift) {
      if (p.stance) p.stance = 0;
      else {
        p.vy = 5.65;
        p.lift = 0.001;
      }
    }
    if (code === 'Aim') input.aim = !input.aim;
    if (code === 'Fire') {
      input.fire = true;
      g.combat.fire();
    }
  }
  window.addEventListener('keydown', (e) => {
    if (!g.playing) return;
    e.preventDefault();
    const code = g.opts.bindings[e.code] || e.code;
    keys.add(code);
    if (!e.repeat) action(code);
  });
  window.addEventListener('keyup', (e) => keys.delete(g.opts.bindings[e.code] || e.code));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 2 && g.playing) input.aim = true;
  });
  window.addEventListener('pointerup', (e) => {
    if (e.button === 2) input.aim = false;
  });
  window.addEventListener('blur', () => {
    if (g.playing) g.pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && g.playing) g.pause();
  });
  el('skip').onclick = () => action('Enter');
  for (const b of document.querySelectorAll('#touch button')) {
    const c = b.dataset.code;
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      if (c === 'ShiftLeft') {
        if (keys.has(c)) keys.delete(c);
        else keys.add(c);
        b.classList.toggle('active', keys.has(c));
      } else action(c);
      if (c === 'Aim') b.classList.toggle('active', input.aim);
    };
    b.onlostpointercapture = () => {
      if (c === 'Fire') input.fire = false;
    };
  }
  function pad(e) {
    const rect = stick.getBoundingClientRect(),
      r = rect.width * 0.37;
    let x = (e.clientX - rect.left - rect.width / 2) / r,
      z = (e.clientY - rect.top - rect.height / 2) / r;
    const f = Math.max(1, Math.hypot(x, z));
    input.dx = x / f;
    input.dz = z / f;
    stick.firstElementChild.style.transform = 'translate(' + input.dx * r + 'px,' + input.dz * r + 'px)';
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    pad(e);
  };
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) pad(e);
  };
  stick.onlostpointercapture = () => {
    input.dx = input.dz = 0;
    stick.firstElementChild.style.transform = '';
  };
  let drag;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      canvas.setPointerCapture(e.pointerId);
      drag = e;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.pointerId === e.pointerId) {
      look(e.clientX - drag.clientX, e.clientY - drag.clientY);
      drag = e;
    }
  });
  canvas.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === drag?.pointerId) drag = null;
  });
  function lookTick(dt) {
    mouse.step(dt);
    if (held('ArrowLeft') || held('ArrowRight'))
      look((Number(held('ArrowRight')) - Number(held('ArrowLeft'))) * dt * 830, 0);
    if (held('ArrowUp') || held('ArrowDown'))
      look(0, (Number(held('ArrowDown')) - Number(held('ArrowUp'))) * dt * 640);
  }
  function tick(dt) {
    const s = g.s,
      p = s.p,
      w = g.world;
    lookTick(dt);
    if (s.drag) {
      p.eye += (0.49 - p.eye) * clamp(dt * 10);
      p.vx = p.vz = 0;
      return;
    }
    p.aim += (Number(input.aim && !current(s).reload) - p.aim) * clamp(14 * dt);
    if (s.transition) {
      g.mission.transition(dt);
      return;
    }
    if (s.mount) {
      p.sprint = p.moving = 0;
      return;
    }
    const forward = Number(held('KeyW')) - Number(held('KeyS')) - input.dz,
      side = Number(held('KeyD')) - Number(held('KeyA')) + input.dx;
    const run = (held('ShiftLeft') || held('ShiftRight')) && !p.stance && !input.aim && !input.fire;
    const speed =
      ((run ? 6.25 : [3.85, 2.43, 1.22][p.stance]) * (1 - p.aim * 0.44) * (p.z > 0 && p.z < 11 ? 0.69 : 1)) /
      Math.max(1, Math.hypot(side, forward));
    const cs = Math.cos(p.yaw),
      sn = Math.sin(p.yaw),
      before = { x: p.x, z: p.z };
    g.gait.steer(p, dt, (side * cs + forward * sn) * speed, (side * sn - forward * cs) * speed, run);
    p.vy -= dt * 13;
    p.lift = Math.max(0, p.lift + dt * p.vy);
    if (!p.lift) p.vy = 0;
    function floor(x, z) {
      if (z > 10.5 && Math.abs(x) < 1.53 && z < 22) return 0.38;
      return w.floor(x, z);
    }
    function open(x, z) {
      if (z > 10.5 && (Math.abs(x) > 1.21 || (z > 21 && z > p.z))) return false;
      if (s.activity && (Math.abs(x) > 42 || z > -2348 || z < (s.activity.mode === 'range' ? -2365 : -2415)))
        return false;
      if (active(s).mode === 'ride') return false;
      const f = floor(x, z),
        here = floor(p.x, p.z);
      if (f - here > 0.47 + p.lift) return false;
      return !w.blocked(x, z, f + p.lift, Math.max(0.53, p.eye));
    }
    if (open(p.x + p.vx * dt, p.z)) p.x += p.vx * dt;
    if (open(p.x, p.z + p.vz * dt)) p.z += p.vz * dt;
    const d = dist(before, p);
    g.gait.track(p, dt, d, run);
    const floorY = floor(p.x, p.z);
    p.y = floorY + p.lift;
    p.eye += ([1.61, 1.06, 0.47][p.stance] - p.eye) * clamp(dt * 10);
    p.duck = p.stance * 0.5;
    p.stride += d * 2.17;
    p.step += d;
    s.inside =
      w.sheltered(p, s) ||
      (p.z < -174 && p.z > -218 && Math.abs(p.x) < 13) ||
      (p.z < -365 && p.z > -415 && Math.abs(p.x) < 33);
    if (p.step > (p.stance === 2 ? 0.79 : 1.63) && !p.lift) {
      p.step = 0;
      const mat =
        p.z > 10.5
          ? 'metal'
          : p.z > -4
            ? 'water'
            : p.z > -106
              ? 'sand'
              : floorY > ground(p.x, p.z) + 0.16
                ? 'wood'
                : s.inside || (p.z < -916 && p.z > -1084)
                  ? 'concrete'
                  : 'grass';
      g.audio.step(mat);
    }
  }
  return Object.assign(input, {
    mouse,
    action,
    look,
    lookTick,
    reset,
    tick,
    activate() {
      reset();
      if (!touch) mouse.activate();
    },
    release() {
      reset();
      mouse.release();
    },
  });
}
