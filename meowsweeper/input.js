(() => {
  'use strict';
  const ui = Meow.input;
  const pan = document.querySelector('#pan');
  const pointers = new Map();
  let press, timer, pinch;
  function release() {
    clearTimeout(timer);
    ui.hold(false);
    press = null;
  }
  function pair() {
    const [a,b] = pointers.values();
    const rect = pan.getBoundingClientRect();
    return { x:(a.x+b.x)/2-rect.left, y:(a.y+b.y)/2-rect.top,
      distance:Math.max(1, Math.hypot(a.x-b.x, a.y-b.y)) };
  }
  function cancel() {
    release();
    pointers.clear();
    pinch = null;
  }

  pan.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.button !== 2 && e.button !== 1) return;
    const tile = e.target.closest('.tile');
    if (e.pointerType === 'mouse') e.preventDefault();
    pan.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
    release();
    if (pointers.size >= 2) {
      pinch = { ...pair(), cell:ui.cell };
      return;
    }
    if (!tile) return;
    const i = +tile.dataset.i;
    const touch = e.pointerType !== 'mouse';
    press = { i, tile, x:e.clientX, y:e.clientY, touch, button:e.button, round:ui.game };
    ui.hold(true);
    if (touch) timer = setTimeout(() => {
      if (press && press.round === ui.game && ui.game.shown[i] < 0) {
        release();
        ui.act(i, true);
      }
    }, 465);
  });
  pan.addEventListener('pointermove', e => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    // A mouse reports the second button of a two-button chord as a move.
    if (press && e.pointerType === 'mouse' && (e.buttons & 3) === 3) press.button = 1;
    pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
    if (pointers.size >= 2 && pinch) {
      const next = pair();
      const value = Math.round(pinch.cell * next.distance / pinch.distance);
      if (Math.abs(ui.cell - value) >= 2) ui.fit(value, pinch);
      pan.scrollLeft += pinch.x - next.x;
      pan.scrollTop += pinch.y - next.y;
      pinch.x = next.x;
      pinch.y = next.y;
      return;
    }
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > (press.touch ? 9 : 6)) release();
    if (!press && !pinch) {
      const before = pan.scrollTop;
      pan.scrollLeft += old.x - e.clientX;
      pan.scrollTop += old.y - e.clientY;
      if (e.pointerType === 'touch' && pan.scrollTop === before) window.scrollBy(0, old.y-e.clientY);
    }
  });
  pan.addEventListener('pointerup', e => {
    if (!pointers.delete(e.pointerId)) return;
    const p = press;
    release();
    if (!pointers.size) pinch = null;
    if (!p || p.round !== ui.game || !p.tile.contains(document.elementFromPoint(e.clientX,e.clientY))) return;
    if (p.button === 1 && ui.game.shown[p.i] < 1) return;
    if (p.button === 2 && ui.game.shown[p.i] >= 0) return;
    ui.act(p.i, p.button === 2 || ui.marking || (e.ctrlKey && !p.touch));
  });
  pan.addEventListener('pointercancel', cancel);
  pan.addEventListener('lostpointercapture', e => { if (pointers.has(e.pointerId)) cancel(); });
  window.addEventListener('blur', cancel);
  pan.addEventListener('contextmenu', e => e.preventDefault());
  // Screen readers and keyboard-generated clicks need no pointer sequence.
  pan.addEventListener('click', e => {
    const tile = e.target.closest('.tile');
    if (tile && e.detail === 0 && !e.pointerType) ui.act(+tile.dataset.i, ui.marking);
  });
  pan.addEventListener('keydown', e => {
    const dirs = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0] };
    const dir = dirs[e.key];
    const { b } = ui.game;
    const i = ui.focused;
    if (dir) {
      let x = i % b.w, y = Math.floor(i / b.w);
      do {
        x += dir[0];
        y += dir[1];
        if (x < 0 || x >= b.w || y < 0 || y >= b.h) break;
        if (b.near[y*b.w+x]) { ui.focusTile(y*b.w+x,true); break; }
      } while (true);
    } else if (e.key === 'Home' || e.key === 'End') {
      ui.focusTile(e.key === 'Home' ? b.cells[0] : b.cells.at(-1), true);
    } else if (e.key.toLowerCase() === 'f' || e.key === 'ContextMenu') {
      if (!e.repeat && ui.game.shown[i] < 0) ui.act(i, true);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (!e.repeat) ui.act(i, ui.marking);
    } else if (['+','=','-'].includes(e.key)) ui.fit(ui.cell + (e.key === '-' ? -4 : 4));
    else return;
    e.preventDefault();
  });
})();
