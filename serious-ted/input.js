'use strict';
(() => {
  function controls(app) {
    const { $, clamp } = ST,
      canvas = $('world'),
      stick = $('stick'),
      keys = new Set(),
      touch = new Map();
    const flags = {};
    let x = 0,
      y = 0,
      locked = false,
      edge = 0;
    const play = () => app.screen === 'play' && !app.g.demo;
    function cancelCharge() {
      app.g.p.charge = 0;
      app.audio.stopCharge();
    }
    function reset() {
      if (app.g) {
        app.g.p.sawUntil = app.g.p.sawLoad = 0;
        app.g.p.sawGas = false;
        cancelCharge();
        app.g.p.altDown = false;
      }
      keys.clear();
      touch.clear();
      x = y = edge = 0;
      stick.firstChild.style.transform = '';
      for (const k in flags) flags[k] = false;
    }
    function lock() {
      if (!play() || app.mobile || document.pointerLockElement || !canvas.requestPointerLock) return;
      try {
        canvas.requestPointerLock()?.catch(() => {});
      } catch {}
    }
    function look(dx, dy, mobile) {
      const p = app.g.p,
        f = (mobile ? 0.0046 : 0.00245) * app.settings.sensitivity * (p.zoom ? 0.28 : 1);
      p.yaw += dx * f;
      p.pitch = clamp(p.pitch - dy * f, -1.43, 1.43);
    }
    function activity(e) {
      app.active();
      if (app.g?.demo) {
        e.preventDefault();
        e.stopImmediatePropagation();
        app.home();
      }
    }
    for (const k of ['pointerdown', 'keydown', 'wheel'])
      window.addEventListener(k, activity, { capture: true, passive: false });
    window.addEventListener('pointermove', (e) => {
      if (!app.g?.demo) app.active();
      const item = touch.get(e.pointerId);
      if (!play() || !item) return;
      if (item.key === 'look') {
        look(e.clientX - item.x, e.clientY - item.y, true);
        item.x = e.clientX;
        item.y = e.clientY;
      }
      if (item.key === 'stick') {
        const box = stick.getBoundingClientRect(),
          r = box.width * 0.38;
        const dx = e.clientX - box.x - box.width / 2,
          dy = e.clientY - box.y - box.height / 2,
          l = Math.max(r, Math.hypot(dx, dy));
        x = dx / l;
        y = dy / l;
        stick.firstChild.style.transform = 'translate(' + x * r + 'px,' + y * r + 'px)';
      }
    });
    document.addEventListener('mousemove', (e) => {
      if (!play() || app.mobile) return;
      look(e.movementX, e.movementY, false);
      edge = document.pointerLockElement ? 0 : e.clientX < 12 ? -1 : e.clientX > innerWidth - 12 ? 1 : 0;
    });
    document.addEventListener('pointerlockchange', () => {
      const was = locked;
      locked = document.pointerLockElement === canvas;
      if (locked && !play()) document.exitPointerLock();
      else if (was && !locked && play()) app.pause();
    });
    window.addEventListener('pointerdown', (e) => {
      if (!play()) return;
      app.audio.unlock();
      if (e.pointerType === 'mouse') {
        if (e.target !== canvas) return;
        lock();
        if (e.button === 0) {
          flags.fire = true;
          flags.tap = true;
        }
        if (e.button === 2) {
          flags.alt = true;
          flags.right = true;
        }
      } else {
        const key = e.target.dataset.key || (e.target.closest('#stick') ? 'stick' : 'look');
        if (key === 'pause') return app.pause();
        if (key === 'net') return app.net();
        if (key === 'wheel') return app.wheel();
        if (key === 'fire') flags.tap = true;
        if (key === 'alt') flags.right = true;
        flags[key] = true;
        touch.set(e.pointerId, { key, x: e.clientX, y: e.clientY });
        e.target.setPointerCapture?.(e.pointerId);
      }
      e.preventDefault();
    });
    function release(e) {
      const rec = touch.get(e.pointerId);
      const mouse = e.pointerType === 'mouse';
      // A cancelled pointer is not a trigger release. Discard even a tap
      // queued between two simulation steps, without cancelling a second finger's aim.
      if (e.type === 'pointercancel') {
        if (mouse || rec?.key === 'fire') {
          flags.fire = flags.tap = false;
          if (app.g) cancelCharge();
        }
        if (mouse || rec?.key === 'alt') flags.alt = flags.right = false;
      } else if (mouse) {
        if (e.button === 0) flags.fire = false;
        if (e.button === 2) flags.alt = false;
      }
      if (!rec) return;
      touch.delete(e.pointerId);
      if (rec.key === 'stick') {
        x = y = 0;
        stick.firstChild.style.transform = '';
      } else if (!['jump', 'special', 'use'].includes(rec.key)) flags[rec.key] = false;
    }
    for (const k of ['pointercancel', 'pointerup']) window.addEventListener(k, release);
    window.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener(
      'wheel',
      (e) => {
        if (play()) {
          e.preventDefault();
          ST.cycle(app.g, e.deltaY > 0 ? 1 : -1);
        }
      },
      { passive: false },
    );
    window.addEventListener('keydown', (e) => {
      if (
        (e.code === 'Tab' && (play() || app.screen === 'net')) ||
        e.code === 'Escape' ||
        (e.code === 'Space' && play())
      )
        e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Escape') return app.back();
      if (e.code === 'Tab') {
        if (play()) app.net();
        else if (app.screen === 'net') app.back();
        return;
      }
      if (!play()) return app.nav(e);
      keys.add(e.code);
      if (/^Digit/.test(e.code)) {
        e.preventDefault();
        const n = (Number(e.code.slice(-1)) + 9) % 10;
        ST.equip(app.g, n + (e.altKey ? 20 : e.shiftKey ? 10 : 0));
      }
      if (e.code === 'KeyQ') app.wheel();
      if (e.code === 'Space') flags.jump = true;
      if (e.code === 'KeyE') flags.use = true;
      if (e.code === 'KeyH') app.g.guideUntil = app.g.time + 6;
      if (e.code === 'KeyF') flags.special = true;
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));
    window.addEventListener('blur', () => {
      reset();
      if (play()) app.pause();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && play()) app.pause();
    });
    function read(dt) {
      const k = (key) => +keys.has(key);
      app.g.p.yaw += (k('ArrowRight') - k('ArrowLeft') + edge) * dt * 2.4;
      const result = {
        f: k('KeyW') - k('KeyS') + k('ArrowUp') - k('ArrowDown') - y,
        s: k('KeyD') - k('KeyA') + x,
        fire: flags.fire || flags.tap,
        alt: flags.alt || flags.right,
        jump: flags.jump,
        use: flags.use,
        special: flags.special,
        assist: app.mobile && app.settings.assist,
        auto: app.mobile && app.settings.auto,
      };
      flags.jump = flags.special = flags.use = flags.tap = flags.right = false;
      return result;
    }
    return { read, reset, lock };
  }
  ST.controls = controls;
})();
