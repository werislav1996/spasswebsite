const $ = (id) => document.getElementById(id),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const keys = {
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyQ: 'block',
  KeyF: 'melee',
  KeyR: 'reload',
  KeyG: 'grenade',
  KeyE: 'interact',
  KeyC: 'special',
  KeyH: 'heal',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  Space: 'dodge',
  Digit1: '0',
  Digit2: '1',
  Digit3: '2',
  KeyV: 'shoulder',
  KeyX: 'center',
};
const controls = [
  ['fire', 91, 69, 1.42, 'Feuer', 'M12 2v6m0 8v6M2 12h6m8 0h6M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0'],
  ['melee', 81, 78, 1.13, 'Nahkampf', 'M4 20L19 5m-9 12-3-3L16 3h5v5zM4 12l8 8'],
  ['dodge', 92, 89, 1, 'Ausweichen', 'M4 5l7 7-7 7M12 5l7 7-7 7'],
  ['block', 73, 88, 1, 'Parieren', 'M12 2L3 6v6q2 7 9 10 7-3 9-10V6zM12 6v11'],
  ['aim', 92, 46, 1, 'Zielen', 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5'],
  [
    'grenade',
    83,
    55,
    0.94,
    'Granate',
    'M8 8l3-5 6 3-2 4M18 16a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M17 6l4 6',
  ],
  ['special', 9, 48, 1, 'Schockwelle', 'M14 2L5 14h6l-1 8 9-13h-6z'],
  ['cycle', 93, 27, 0.9, 'Waffe wechseln', 'M4 8h16l-4-4M20 16H4l4 4'],
  ['reload', 84, 35, 0.85, 'Nachladen', 'M19 9a8 8 0 1 0 0 7M20 3v7h-7'],
  ['heal', 19, 42, 0.85, 'Medikit', 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
  ['interact', 73, 62, 1.15, 'Interagieren', 'M12 2l10 10-10 10L2 12zM8 12l3 3 5-6'],
];
export function input(options, actions) {
  const held = new Map(),
    tap = new Set(),
    touch = $('touch'),
    stick = $('stick'),
    field = $('field');
  let joy,
    look,
    prev = [],
    active = false,
    last = 0,
    padDown = [],
    drag,
    editing = false,
    selected;
  const obj = {
    yaw: 0,
    pitch: -0.09,
    shoulder: 1,
    device: matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse',
    reset,
    read,
    layout,
    configure(value) {
      editing = value;
      selected = null;
      reset();
      layout();
    },
    poll,
    enable(value) {
      reset();
      active = value;
      layout();
    },
    lock() {
      if (active && obj.device === 'mouse' && !document.pointerLockElement)
        field.requestPointerLock?.()?.catch(() => {});
    },
  };
  function setDevice(d) {
    if (obj.device !== d) {
      obj.device = d;
      layout();
    }
  }
  function reset() {
    padDown = [];
    obj.padX = obj.padY = 0;
    held.clear();
    tap.clear();
    joy = look = drag = null;
    stick.hidden = true;
    for (const b of touch.querySelectorAll('button')) b.classList.remove('pressed');
  }
  function press(id, key) {
    held.set(id, key);
    tap.add(key);
  }
  function release(e) {
    if (e.pointerType === 'mouse' && (e.type === 'pointercancel' || (e.type === 'pointerup' && !e.buttons))) {
      held.delete('m0');
      held.delete('m2');
    }
    const id = e.pointerId;
    if (joy?.id === id) {
      joy = null;
      stick.hidden = true;
    }
    if (look?.id === id) look = null;
    if (drag?.id === id) drag = null;
    touch.querySelector('[data-action="' + held.get(id) + '"]')?.classList.remove('pressed');
    held.delete(id);
  }
  for (const [key, x, y, s, name, path] of controls) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', name);
    b.dataset.action = key;
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
    b.onpointerdown = (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (editing) {
        const rect = b.getBoundingClientRect();
        selected = {
          pointer: e.pointerId,
          key,
          dx: e.clientX - rect.x - rect.width / 2,
          dy: e.clientY - rect.y - rect.height / 2,
          was: options.positions[key],
        };
        b.setPointerCapture(e.pointerId);
        b.classList.add('pressed');
        $('selectedAction').textContent = name;
        return;
      }
      setDevice('touch');
      b.setPointerCapture(e.pointerId);
      press(e.pointerId, key);
      b.classList.add('pressed');
    };
    b.onpointermove = (e) => {
      if (!editing || selected?.pointer !== e.pointerId) return;
      e.stopPropagation();
      const x = clamp((100 * (e.clientX - selected.dx)) / innerWidth, 0, 100);
      options.positions[key] = [
        options.left ? 100 - x : x,
        clamp((100 * (e.clientY - selected.dy)) / innerHeight, 0, 100),
      ];
      layout();
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        (e) => {
          if (selected?.pointer === e.pointerId) {
            if (e.type === 'pointercancel') {
              if (selected.was) options.positions[key] = selected.was;
              else delete options.positions[key];
            }
            selected = null;
            b.classList.remove('pressed');
            layout();
          }
          release(e);
        };
    touch.append(b);
  }
  function layout() {
    touch.hidden = !editing && obj.device !== 'touch';
    $('hud').classList.toggle('touch', !touch.hidden);
    controls.forEach(([key, x, y, s], i) => {
      x = x > 50 ? x - options.offset : x + options.offset;
      if (options.positions?.[key]) [x, y] = options.positions[key];
      const b = touch.querySelectorAll('button')[i],
        size = clamp(innerHeight * 0.128, 39, 68) * options.size * s;
      if (editing) b.hidden = false;
      b.style.cssText =
        'left:clamp(calc(' +
        (size / 2 + 9) +
        'px + env(safe-area-inset-left)),' +
        (options.left ? 100 - x : x) +
        '%,calc(100% - ' +
        (size / 2 + 9) +
        'px - env(safe-area-inset-right)));top:clamp(calc(' +
        (size / 2 + 6) +
        'px + env(safe-area-inset-top)), ' +
        y +
        '%,calc(100% - ' +
        (size / 2 + 6) +
        'px - env(safe-area-inset-bottom)));--size:' +
        size +
        'px;opacity:' +
        (editing ? 1 : options.opacity);
    });
  }
  function turn(dx, dy, factor) {
    obj.yaw -= dx * factor * options.sensitivity;
    obj.pitch = clamp(obj.pitch - dy * factor * options.sensitivity, -0.85, 0.78);
    last = performance.now();
  }
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !e.repeat) {
      actions.back();
      return;
    }
    if (e.target.matches('input,select')) return;
    if (!active) {
      if (e.code === 'Space' && !e.repeat) {
        actions.skip();
        e.preventDefault();
      }
      return;
    }
    if (!keys[e.code]) return;
    e.preventDefault();
    setDevice('mouse');
    if (!e.repeat) press(e.code, keys[e.code]);
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  field.oncontextmenu = (e) => e.preventDefault();
  field.onpointerdown = (e) => {
    if (!active) {
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      field.setPointerCapture(e.pointerId);
      return;
    }
    if (e.pointerType === 'mouse') {
      setDevice('mouse');
      obj.lock();
      if (e.button === 0 || e.button === 2) press('m' + e.button, e.button === 2 ? 'aim' : 'fire');
      return;
    }
    e.preventDefault();
    setDevice('touch');
    field.setPointerCapture(e.pointerId);
    const p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    if (p.x < innerWidth * 0.5 !== options.left && !joy) {
      joy = p;
      stick.hidden = false;
      stick.style.left = p.x + 'px';
      stick.style.top = p.y + 'px';
      stick.firstChild.style.transform = 'none';
    } else if (!look) look = p;
  };
  field.onwheel = (e) => {
    if (!active) actions.rotate(0, -e.deltaY * 0.002);
    else tap.add('cycle');
  };
  addEventListener('mousedown', (e) => {
    if (active && e.target === field && (e.button === 0 || e.button === 2))
      press('m' + e.button, e.button === 2 ? 'aim' : 'fire');
  });
  addEventListener('mouseup', (e) => held.delete('m' + e.button));
  addEventListener('pointermove', (e) => {
    if (!active) {
      if (drag?.id === e.pointerId) {
        actions.rotate((e.clientX - drag.x) * 0.012, (drag.y - e.clientY) * 0.005);
        drag.x = e.clientX;
        drag.y = e.clientY;
      }
      return;
    }
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement === field || e.target === field) {
        if (e.movementX || e.movementY) {
          setDevice('mouse');
          turn(e.movementX, e.movementY, 0.0025);
        }
      }
      return;
    }
    if (joy?.id === e.pointerId) {
      const x = e.clientX - joy.x,
        y = e.clientY - joy.y,
        d = Math.max(39, Math.hypot(x, y));
      joy.dx = x / d;
      joy.dy = y / d;
      stick.firstChild.style.transform = 'translate(' + joy.dx * 31 + 'px,' + joy.dy * 31 + 'px)';
    } else if (look?.id === e.pointerId) {
      turn(e.clientX - look.x, e.clientY - look.y, 3 / innerWidth);
      look.x = e.clientX;
      look.y = e.clientY;
    }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(type, release);
  addEventListener('blur', () => {
    reset();
    if (active) actions.back();
  });
  addEventListener('resize', () => {
    reset();
    layout();
    if (active && obj.device === 'touch' && innerWidth < innerHeight) actions.back();
  });
  document.addEventListener('visibilitychange', () => {
    reset();
    if (document.hidden && active) actions.back();
  });
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && active && obj.device === 'mouse') actions.back();
  });
  function poll(dt) {
    const pad = Array.from(navigator.getGamepads?.() || []).find(Boolean);
    if (!pad) {
      if (prev.length) setDevice(matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse');
      prev = [];
      padDown = [];
      return;
    }
    const axis = pad.axes.map((v) => (Math.abs(v) < 0.16 ? 0 : v)),
      buttons = pad.buttons.map((b) => b.pressed);
    const edge = (i) => buttons[i] && !prev[i];
    if (axis.some(Boolean) || buttons.some(Boolean)) {
      setDevice('pad');
      actions.unlock();
    }
    if (edge(9) || (!active && edge(1))) actions.back();
    else if (!active) {
      const choices = Array.from(
        document.querySelectorAll('#screen button:enabled,#screen a,#screen select,#screen input')
      );
      if (choices.length && (edge(12) || edge(13))) {
        let i = choices.indexOf(document.activeElement);
        choices[(i + (edge(12) ? -1 : 1) + choices.length) % choices.length].focus();
      }
      const el = document.activeElement;
      if (el.tagName === 'SELECT' && (edge(14) || edge(15))) {
        el.selectedIndex = clamp(el.selectedIndex + (edge(15) ? 1 : -1), 0, el.length - 1);
        el.dispatchEvent(new Event('change'));
        el.dispatchEvent(new Event('input'));
      }
      if (el.tagName === 'INPUT' && el.type === 'range' && (edge(14) || edge(15))) {
        edge(15) ? el.stepUp() : el.stepDown();
        el.dispatchEvent(new Event('input'));
      }
      if (edge(0)) choices.length ? (choices.includes(el) ? el : choices[0]).click() : actions.skip();
    } else {
      padDown = [
        'dodge',
        'melee',
        'reload',
        'cycle',
        'block',
        'grenade',
        'aim',
        'fire',
        'special',
        null,
        'sprint',
        'shoulder',
        'interact',
        'heal',
        '0',
        '1',
      ].filter(
        (key, i) => key && buttons[i] && (!['cycle', 'shoulder', 'interact', 'heal'].includes(key) || edge(i))
      );
      if (axis[2] || axis[3]) turn(axis[2], axis[3], dt * 2.4);
      obj.padX = axis[0];
      obj.padY = axis[1];
    }
    prev = buttons;
  }
  function read(dt, player) {
    const a = new Set([...held.values(), ...tap, ...(obj.device === 'pad' ? padDown : [])]);
    tap.clear();
    let x =
        +a.has('right') -
        a.has('left') +
        (joy?.dx || 0) +
        (obj.device === 'pad' && prev.length ? obj.padX || 0 : 0),
      z =
        +a.has('down') -
        a.has('up') +
        (joy?.dy || 0) +
        (obj.device === 'pad' && prev.length ? obj.padY || 0 : 0);
    const d = Math.hypot(x, z);
    x /= Math.max(1, d);
    z /= Math.max(1, d);
    if (a.has('shoulder') && !obj.flip) obj.shoulder *= -1;
    obj.flip = a.has('shoulder');
    if (a.has('center') || (d > 0.25 && performance.now() - last > 2600 && !a.has('aim') && !a.has('fire')))
      obj.pitch += (-0.09 - obj.pitch) * Math.min(1, dt * 2.3);
    const c = Math.cos(obj.yaw),
      s = Math.sin(obj.yaw);
    return {
      ...Object.fromEntries([...a].map((k) => [k, true])),
      mx: x * c + z * s,
      mz: z * c - x * s,
      yaw: obj.yaw,
      pitch: obj.pitch,
      strafe: x,
      reverse: z > 0,
      device: obj.device,
      assist: options.assist,
      autoReload: options.autoReload,
      sprint: a.has('sprint') || (options.autoSprint && d > 0.91 && obj.device !== 'mouse'),
      slot: a.has('cycle')
        ? player.weapon === player.primary
          ? 1
          : 0
        : ['0', '1', '2'].findIndex((k) => a.has(k)),
    };
  }
  layout();
  return obj;
}
