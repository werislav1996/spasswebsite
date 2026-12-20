(() => {
  'use strict';
  const M = globalThis.MIA,
    $ = (id) => document.getElementById(id);
  class Input {
    constructor(settings, game, active, pause, score) {
      // Auch auf einem Notebook mit Touchscreen ist die primäre Eingabe oft die Maus.
      this.touch = matchMedia('(pointer:coarse)').matches;
      document.addEventListener(
        'pointerdown',
        (e) => {
          if (!active() || (e.pointerType !== 'touch' && e.pointerType !== 'mouse')) return;
          const touch = e.pointerType === 'touch';
          if (this.touch === touch) return;
          this.clear();
          score?.(false);
          this.touch = touch;
          $('touch').hidden = !touch;
        },
        true,
      );
      this.game = game;
      this.active = active;
      this.settings = settings;
      this.clear();
      const down = (e) => {
        if (!active()) return;
        const code = e.code;
        if (['Tab', 'Space', 'AltLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code))
          e.preventDefault();
        if (e.repeat) return;
        if (code === 'Tab') {
          score(true);
          return;
        }
        if (code === 'Escape') {
          pause();
          return;
        }
        if (code === 'Space') return this.pressJump(code);
        if (code === 'KeyB') this.pending.add('boost');
        if (code === 'ShiftLeft') this.dodge = true;
        if (code === 'KeyQ') this.weapon = game().player.lastWeapon;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) {
          const t = performance.now();
          if (t - (this.taps[code] ?? -999) < 245) {
            this.dodge = true;
            this.taps[code] = -999;
          } else this.taps[code] = t;
        }
        if (code.startsWith('Digit')) {
          const k = +code.at(-1),
            a = game().player;
          this.weapon = k === 1 && a.weapon === 0 && a.owned[1] ? 1 : k === 2 ? 2 : k === 1 ? 0 : k === 0 ? 10 : k;
        }
        if (code === 'KeyE') this.weapon = 12;
        if (code === 'KeyR') this.weapon = 11;
        if (code === 'KeyF') this.weapon = 1;
        this.keys.add(code);
      };
      document.addEventListener('keydown', down);
      document.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
        if (e.code === 'Tab') score(false);
      });
      window.addEventListener('blur', () => {
        if (active()) pause();
        this.clear();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && active()) pause();
      });
      document.addEventListener('pointerlockchange', () => {
        if (!document.pointerLockElement && this.locked && active()) pause();
        this.locked = !!document.pointerLockElement;
      });
      document.addEventListener('mousemove', (e) => {
        if (active() && !this.touch && (document.pointerLockElement || e.buttons))
          this.look(e.movementX, e.movementY);
      });
      document.addEventListener('contextmenu', (e) => {
        if (active()) e.preventDefault();
      });
      document.addEventListener('mousedown', (e) => {
        if (e.target !== $('game') || !active() || this.touch) return;
        if (!document.pointerLockElement) this.lock();
        this.press(e.button === 2 ? 'alt' : 'fire');
      });
      document.addEventListener('mouseup', (e) => this.keys.delete(e.button === 2 ? 'alt' : 'fire'));
      document.addEventListener(
        'wheel',
        (e) => {
          if (e.target !== $('game') || !active()) return;
          e.preventDefault();
          const a = game().player;
          let w = this.weapon ?? a.weapon;
          for (let i = 0; i < 13; i++) {
            w = (w + (e.deltaY > 0 ? 1 : 12)) % 13;
            if (a.owned[w]) {
              this.weapon = w;
              break;
            }
          }
        },
        { passive: false },
      );
      const pointers = new Map();
      this.pointers = pointers;
      const update = (e, p) => {
        if (p.id === 'aim') this.look(e.clientX - p.x, e.clientY - p.y);
        else if (p.id === 'stick') {
          const r = p.el.getBoundingClientRect(),
            limit = r.width * 0.38;
          let x = e.clientX - r.left - r.width / 2,
            y = e.clientY - r.top - r.height / 2;
          const f = Math.max(limit, Math.hypot(x, y));
          x /= f;
          y /= f;
          this.ax = x;
          this.ay = y;
          p.el.firstElementChild.style.transform = 'translate(' + x * limit + 'px,' + y * limit + 'px)';
        } else if (p.id === 'wheel') {
          const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-weapon]');
          if (hit) {
            this.choice = +hit.dataset.weapon;
            for (const b of $('radial').children) b.classList.toggle('on', b === hit);
          }
        } else if (p.id === 'fire' || p.id === 'alt') this.look(e.clientX - p.x, e.clientY - p.y);
        p.x = e.clientX;
        p.y = e.clientY;
      };
      $('touch').addEventListener('pointerdown', (e) => {
        if (!active() || !this.touch) return;
        const el = e.target.closest('button,#stick,#aim');
        if (!el) return;
        const id = el.id;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const p = { el, id, x: e.clientX, y: e.clientY };
        pointers.set(e.pointerId, p);
        el.classList.add('held');
        if (id === 'hold') pause();
        if (id === 'boost') this.pending.add('boost');
        if (id === 'ranking') score(true);
        if (id === 'fire' || id === 'alt') this.press(id);
        if (id === 'jump') this.pressJump(id);
        if (id === 'dodge') this.dodge = true;
        if (id === 'last') this.weapon = game().player.lastWeapon;
        if (id === 'stick') update(e, p);
        if (id === 'wheel') {
          const a = game().player,
            indices = a.owned.flatMap((x, j) => (x ? [j] : []));
          this.choice = undefined;
          $('radial').innerHTML = indices
            .map((j, n) => {
              const r = (n * 2 * Math.PI) / indices.length;
              return (
                '<span data-weapon="' +
                j +
                '" style="left:' +
                (50 + 40 * Math.sin(r)) +
                '%;top:' +
                (50 - 40 * Math.cos(r)) +
                '%"><img src="' +
                M.asset('icons/' + j + '.webp') +
                '">' +
                M.weapons[j].name +
                '</span>'
              );
            })
            .join('');
          $('radial').hidden = false;
        }
      });
      $('touch').addEventListener('pointermove', (e) => {
        const p = pointers.get(e.pointerId);
        if (p && active()) update(e, p);
      });
      const release = (e) => {
        const p = pointers.get(e.pointerId);
        if (!p) return;
        pointers.delete(e.pointerId);
        if ([...pointers.values()].some((other) => other.id === p.id)) return;
        p.el.classList.remove('held');
        this.keys.delete(p.id);
        if (e.type !== 'pointerup') {
          this.pending.delete(p.id);
          if (p.id === 'dodge') this.dodge = false;
          if (p.id === 'last') this.weapon = undefined;
        }
        if (p.id === 'stick') {
          this.ax = this.ay = 0;
          p.el.firstElementChild.style.transform = '';
        }
        if (p.id === 'ranking') score(false);
        if (p.id === 'wheel') {
          $('radial').hidden = true;
          if (e.type === 'pointerup') this.weapon = this.choice;
        }
      };
      for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) $('touch').addEventListener(e, release);
    }
    // Der erste Druck löst den Sprung aus. Halten zählt bis zur letzten Freigabe.
    // Ein Abbruch verwirft nur den noch nicht gelesenen Druck dieser Quelle.
    get jump() {
      return this.pending.has('Space') || this.pending.has('jump');
    }
    get jumpHeld() {
      return this.keys.has('Space') || this.keys.has('jump');
    }
    pressJump(key) {
      if (!this.jumpHeld || this.jump) this.pending.add(key);
      this.keys.add(key);
    }
    press(key) {
      this.keys.add(key);
      this.pending.add(key);
    }
    lock() {
      if (!this.touch && $('game').requestPointerLock) {
        try {
          $('game')
            .requestPointerLock()
            ?.catch(() => {});
        } catch {}
      }
    }
    clear() {
      this.pointers?.clear();
      this.keys = new Set();
      this.pending = new Set();
      this.taps = {};
      this.ax = this.ay = 0;
      this.dodge = false;
      this.weapon = undefined;
      $('radial').hidden = true;
      $('stick').firstElementChild.style.transform = '';
      for (const e of document.querySelectorAll('.held')) e.classList.remove('held');
    }
    look(dx, dy) {
      const a = this.game().player,
        k =
          (this.touch ? 0.0042 * this.settings.touchSensitivity : 0.00215 * this.settings.sensitivity) /
          (a.zoom || 1);
      a.yaw += dx * k;
      a.pitch = Math.max(-1.56, Math.min(1.56, a.pitch - dy * k * (this.settings.invert ? -1 : 1)));
    }
    read(dt) {
      const a = this.game().player,
        key = (k) => +this.keys.has(k),
        held = (k) => !!(key(k) || this.pending.has(k));
      if (key('ArrowLeft') || key('ArrowRight') || key('ArrowUp') || key('ArrowDown'))
        this.look(
          (key('ArrowRight') - key('ArrowLeft')) * dt * 920,
          (key('ArrowDown') - key('ArrowUp')) * dt * 700,
        );
      const x = this.ax + key('KeyD') - key('KeyA'),
        z = this.ay + key('KeyS') - key('KeyW') || (!x && this.dodge ? -1 : 0);
      const sn = Math.sin(a.yaw),
        cs = Math.cos(a.yaw);
      const i = {
        x: x * cs - z * sn,
        z: x * sn + z * cs,
        jump: this.jump,
        jumpHeld: this.jumpHeld,
        dodge: this.dodge,
        boost: this.pending.has('boost'),
        fire: held('fire'),
        alt: held('alt'),
        weapon: this.weapon,
        assist: this.touch && this.settings.assist,
      };
      this.dodge = false;
      this.weapon = undefined;
      this.pending.clear();
      return i;
    }
  }
  M.Input = Input;
})();
