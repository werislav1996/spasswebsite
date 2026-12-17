'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  class Controls {
    constructor(app) {
      this.app = app;
      this.keys = new Set();
      this.pointers = new Map();
      this.padButtons = [];
      this.mobile = matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0;
      this.reset();
      this.layout();
      const fireButton = (e) => {
        if (!e.repeat && this.play) this.flags[e.code] = true;
      };
      window.addEventListener('keydown', (e) => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        if (this.play && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
          e.preventDefault();
        if (e.code === 'Escape' && !e.repeat) {
          e.preventDefault();
          app.back();
          return;
        }
        if (app.screen === 'perk' && /^[1-5]$/.test(e.key) && !e.repeat) {
          app.choose(+e.key - 1);
          return;
        }
        if (!this.play) return;
        this.keys.add(e.code);
        fireButton(e);
      });
      window.addEventListener('keyup', (e) => this.keys.delete(e.code));
      window.addEventListener('blur', () => {
        this.reset();
        app.pause();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.reset();
          app.pause();
        }
        app.audio.mix(document.hidden || app.screen === 'pause');
      });
      window.addEventListener('contextmenu', (e) => e.preventDefault());
      window.addEventListener('pointerdown', (e) => {
        app.audio.start();
        if (e.pointerType === 'mouse' && this.mobile) {
          this.mobile = false;
          app.updateTouch();
        }
        if (e.pointerType === 'touch') {
          this.mobile = true;
          this.mouse = null;
          app.updateTouch();
        }
        if (!this.play) return;
        const el = e.target.closest('.stick,[data-key]') || e.target;
        if (el.dataset.key) {
          this.flags[el.dataset.key] = true;
          e.preventDefault();
          return;
        }
        if (el.classList.contains('stick')) {
          e.preventDefault();
          el.setPointerCapture(e.pointerId);
          this.pointers.set(e.pointerId, el);
          this.motion(e);
        } else if (el === $('world') && e.pointerType === 'mouse') {
          this.motion(e);
          if (e.button === 0) {
            this.held = true;
            this.flags.fire = true;
          }
          if (e.button === 2) this.flags.special = true;
        }
      });
      window.addEventListener('pointermove', (e) => this.motion(e));
      const release = (e) => {
        if (e.pointerType === 'mouse' && !(e.buttons & 1)) this.held = false;
        const el = this.pointers.get(e.pointerId);
        if (!el) return;
        this[el.id] = { x: 0, y: 0 };
        el.firstChild.style.transform = '';
        this.pointers.delete(e.pointerId);
      };
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(ev, release);
    }
    get play() {
      return this.app.screen === 'play';
    }
    reset() {
      this.keys.clear();
      this.held = false;
      this.flags = {};
      this.left = { x: 0, y: 0 };
      this.right = { x: 0, y: 0 };
      for (const el of this.pointers.values()) el.firstChild.style.transform = '';
      this.pointers.clear();
    }
    layout() {
      const s = this.app.s,
        css = $('touch').style;
      css.setProperty('--size', s.size / 100);
      css.setProperty('--inset', s.inset + 'vw');
      css.setProperty('--height', s.height + 'vh');
    }
    motion(e) {
      if (!this.play) return;
      const el = this.pointers.get(e.pointerId);
      if (el) {
        const b = el.getBoundingClientRect(),
          r = b.width * 0.42,
          dx = e.clientX - b.x - b.width / 2,
          dy = e.clientY - b.y - b.height / 2,
          d = Math.max(r, Math.hypot(dx, dy)),
          x = dx / d,
          y = dy / d;
        this[el.id] = { x, y };
        el.firstChild.style.transform = 'translate(' + x * r + 'px,' + y * r + 'px)';
      } else if (e.pointerType === 'mouse') {
        this.mouse = { x: e.clientX, y: e.clientY };
        if (this.mobile) {
          this.mobile = false;
          this.app.updateTouch();
        }
      }
    }
    poll() {
      const pad = navigator.getGamepads?.()?.find?.((x) => x?.connected);
      if (!pad) {
        this.pad = null;
        this.padButtons = [];
        return;
      }
      const held = pad.buttons.map((o) => o.pressed),
        tap = (n) => held[n] && !this.padButtons[n];
      const axis = (j) => (Math.abs(pad.axes[j]) > 0.19 ? pad.axes[j] : 0);
      if (tap(0) || tap(9)) this.app.audio.start();
      if (tap(9) || (tap(1) && !this.play)) this.app.back();
      else if (!this.play) {
        const items = [
          ...document.querySelectorAll(
            (this.app.screen === 'home' ? '#title' : '#overlay') + ' :is(button:not(:disabled),a,select)',
          ),
        ];
        const focus = items.indexOf(document.activeElement),
          d = tap(12) || tap(14) ? -1 : tap(13) || tap(15) ? 1 : 0;
        if (d) items[focus < 0 ? 0 : (focus + items.length + d) % items.length]?.focus();
        if (tap(0)) {
          const el = items[focus] || items[0];
          if (el?.tagName === 'SELECT') {
            el.selectedIndex = (el.selectedIndex + 1) % el.length;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          } else el?.click();
        }
      } else {
        if (tap(4) || tap(0)) this.flags.dash = true;
        if (tap(6)) this.flags.special = true;
        if (tap(2)) this.flags.reload = true;
        if (tap(3)) this.flags.take = true;
      }
      this.padButtons = held;
      this.pad = { x: axis(0), y: axis(1), rx: axis(2), ry: axis(3), fire: held[5] || held[7] };
      if (this.pad.rx || this.pad.ry) this.mouse = null;
    }
    read() {
      const f = this.flags,
        down = (...keys) => keys.some((k) => this.keys.has(k)),
        p = this.pad || {},
        r = this.right;
      const touch = Math.hypot(r.x, r.y) > 0.22;
      const aim = touch
        ? Math.atan2(r.y, r.x)
        : p.rx || p.ry
          ? Math.atan2(p.ry, p.rx)
          : this.mouse
            ? Math.atan2(this.mouse.y - innerHeight / 2, this.mouse.x - innerWidth / 2)
            : undefined;
      this.flags = {};
      return {
        aim,
        x: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + this.left.x + (p.x || 0),
        y: down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + this.left.y + (p.y || 0),
        fire: this.held || f.fire || touch || p.fire,
        assist: this.app.s.assist && touch,
        dash: f.Space || f.dash,
        special: f.special,
        reload: f.KeyR || f.reload,
        take: f.KeyE || f.take,
      };
    }
    get tab() {
      return this.keys.has('Tab');
    }
  }
  Object.assign(CT, { $, Controls });
})();
