// Isolated from callofteddy.html. Keep the original lock and hover fallback.
export class TeddyMouseController {
  constructor(options) {
    this.canvas = options.canvas;
    this.doc = options.doc || this.canvas.ownerDocument || root.document;
    this.win = options.win || this.doc.defaultView || root;
    this.canLook = options.canLook || (() => true);
    this.onLook = options.onLook || (() => {});
    this.onFire = options.onFire || (() => {});
    this.onUnlock = options.onUnlock || (() => {});
    this.onMode = options.onMode || (() => {});
    this.mode = 'inactive';
    this.active = false;
    this.firing = false;
    this.hover = null;
    this.edge = 0;
    this.blocked = false;
    this.pending = false;
    this.pendingPromise = null;
    this.wasLocked = false;
    this.requestId = 0;
    this.disposed = false;
    this.listeners = [];

    this._listen(this.canvas, 'pointerenter', (event) => {
      if (this._mouse(event) && this._allowed() && !this.doc.pointerLockElement) this._remember(event);
    });
    this._listen(this.canvas, 'pointermove', (event) => this._move(event));
    this._listen(this.canvas, 'pointerleave', (event) => {
      if (this._mouse(event)) this._clearHover();
    });
    // Mouse events report each button independently, including fire while aiming.
    // Pointer down/up only report the first press and the final release.
    this._listen(this.canvas, 'mousedown', (event) => {
      if (event.sourceCapabilities?.firesTouchEvents || event.button !== 0 || !this._allowed()) return;
      event.preventDefault();
      if (!this.doc.pointerLockElement) this._remember(event);
      this._fire(true);
      // Start already requested a lock. Do not repeat a rejected request on every shot.
      if (!this.locked && !this.blocked && !this.pending) this.requestLock();
    });
    this._listen(this.win, 'mouseup', (event) => {
      if (event.button === 0) this._fire(false);
    });
    this._listen(this.win, 'pointercancel', (event) => {
      if (this._mouse(event)) this.reset();
    });
    this._listen(this.canvas, 'lostpointercapture', (event) => {
      if (this._mouse(event)) this.reset();
    });
    this._listen(this.win, 'blur', () => this.reset());
    this._listen(this.doc, 'mousemove', (event) => {
      // Locked movement also generates pointermove; consume it only here.
      if (this._allowed() && this.locked) this._look(event.movementX, event.movementY);
    });
    this._listen(this.doc, 'pointerlockchange', () => this._syncLock());
    this._listen(this.doc, 'pointerlockerror', () => this._lockFailed());
  }

  get locked() {
    return this.doc.pointerLockElement === this.canvas;
  }

  _listen(target, type, handler) {
    target.addEventListener(type, handler);
    this.listeners.push([target, type, handler]);
  }

  _allowed() {
    return !this.disposed && this.active && Boolean(this.canLook());
  }

  _mouse(event) {
    return !event.pointerType || event.pointerType === 'mouse';
  }

  _mode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.onMode(mode);
  }

  _fire(value) {
    value = Boolean(value);
    if (value && !this._allowed()) return;
    if (this.firing === value) return;
    this.firing = value;
    this.onFire(value);
  }

  _look(dx, dy) {
    dx = Number(dx);
    dy = Number(dy);
    if (Number.isFinite(dx) && Number.isFinite(dy) && (dx !== 0 || dy !== 0)) this.onLook(dx, dy);
  }

  _clearHover() {
    this.hover = null;
    this.edge = 0;
  }

  _remember(event) {
    const x = Number(event.clientX),
      y = Number(event.clientY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      this._clearHover();
      return false;
    }
    const rect = this.canvas.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      x < rect.left ||
      x > rect.left + rect.width ||
      y < rect.top ||
      y > rect.top + rect.height
    ) {
      this._clearHover();
      return false;
    }
    this.hover = { x, y };
    // A narrow edge zone permits complete turns when a browser denies pointer lock.
    // This is independent of buttons, just like the ordinary hover-look fallback.
    const edgeWidth = Math.min(20, rect.width / 8);
    const local = x - rect.left;
    this.edge =
      local < edgeWidth
        ? -(1 - local / edgeWidth)
        : local > rect.width - edgeWidth
          ? 1 - (rect.width - local) / edgeWidth
          : 0;
    return true;
  }

  _move(event) {
    if (!this._mouse(event) || !this._allowed() || this.doc.pointerLockElement) return;
    const previous = this.hover;
    if (!this._remember(event)) return;
    this._mode('free');
    // No buttons check: looking must work before, during and after firing.
    if (previous) this._look(this.hover.x - previous.x, this.hover.y - previous.y);
  }

  _lockFailed() {
    this.pending = false;
    this.pendingPromise = null;
    this.blocked = true;
    if (!this.locked) this._mode(this._allowed() ? 'free' : 'inactive');
    // A rejected lock request is not a lost lock and must not pause the mission.
  }

  _syncLock() {
    this.pending = false;
    this.pendingPromise = null;
    if (this.locked) {
      if (!this._allowed()) {
        this.wasLocked = false;
        this._mode('inactive');
        try {
          this.doc.exitPointerLock?.();
        } catch (_) {}
        return;
      }
      this.wasLocked = true;
      this.blocked = false;
      this._clearHover();
      this._mode('locked');
      return;
    }
    const lostRealLock = this.wasLocked;
    this.wasLocked = false;
    this._clearHover();
    if (lostRealLock) {
      this._fire(false);
      if (this._allowed()) this.onUnlock();
    }
    this._mode(this._allowed() ? 'free' : 'inactive');
  }

  activate() {
    if (this.disposed) return Promise.resolve(false);
    this.reset();
    this.active = true;
    if (!this._allowed()) {
      this._mode('inactive');
      return Promise.resolve(false);
    }
    this._mode(this.locked ? 'locked' : 'free');
    return this.requestLock();
  }

  requestLock() {
    if (!this._allowed()) return Promise.resolve(false);
    if (this.locked) {
      this._syncLock();
      return Promise.resolve(true);
    }
    if (this.pending) return this.pendingPromise || Promise.resolve(false);
    if (typeof this.canvas.requestPointerLock !== 'function') {
      this._lockFailed();
      return Promise.resolve(false);
    }
    this.blocked = false;
    this.pending = true;
    const request = ++this.requestId;
    let result;
    try {
      result = this.canvas.requestPointerLock();
    } catch (_) {
      this._lockFailed();
      return Promise.resolve(false);
    }
    if (result && typeof result.then === 'function') {
      const promise = Promise.resolve(result).then(
        () => {
          if (request === this.requestId) this._syncLock();
          else if (this.locked && !this._allowed()) {
            try {
              this.doc.exitPointerLock?.();
            } catch (_) {}
          }
          return this.locked && this._allowed();
        },
        () => {
          if (request === this.requestId) this._lockFailed();
          return false;
        }
      );
      this.pendingPromise = promise;
      return promise;
    }
    // Older browsers return void and signal completion with pointerlockchange/error.
    if (this.locked) this._syncLock();
    return Promise.resolve(this.locked);
  }

  reset() {
    this._fire(false);
    this._clearHover();
  }

  release() {
    this.active = false;
    this.wasLocked = false;
    this.pending = false;
    this.pendingPromise = null;
    this.requestId++;
    this.reset();
    this._mode('inactive');
    if (this.locked) {
      try {
        this.doc.exitPointerLock?.();
      } catch (_) {}
    }
  }

  step(dt) {
    if (!this._allowed() || this.doc.pointerLockElement || !this.hover || !this.edge) return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    this._look(this.edge * 240 * Math.min(dt, 0.05), 0);
  }

  dispose() {
    this.release();
    this.disposed = true;
    for (const [target, type, handler] of this.listeners) target.removeEventListener(type, handler);
    this.listeners.length = 0;
  }
}
