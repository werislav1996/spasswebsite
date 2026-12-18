window.TrialEditor = (() => {
  'use strict';
  const { clamp } = TrialPhysics,
    clone = (v) => JSON.parse(JSON.stringify(v));
  const kinds = {
    c: 'Plattform',
    w: 'Rampe',
    s: 'Stahl',
    t: 'Reifen',
    k: 'Kiste',
    p: 'Wippe',
    o: 'Rotor',
    h: 'Ponton',
    v: 'Hebebühne',
    i: 'Eis',
    b: 'Förderband',
  };
  const extra = {
    n: 'Autodach',
    m: 'Magnetlast',
    q: 'Hängebrücke',
    u: 'Lastwippe',
    z: 'Gegenband',
    j: 'Matte',
    a: 'Tram',
    d: 'Schiff',
    r: 'Fels',
  };
  const snap = (n) => Math.round(n * 4) / 4;
  function create(data) {
    const doc = data
      ? clone(data)
      : {
          version: 2,
          name: 'Meine Strecke',
          world: 0,
          parts: [
            { x: -5, y: 0, X: 9, Y: 0, type: 'c' },
            { x: 9, y: 0, X: 15, Y: 1.5, type: 'w' },
            { x: 17, y: 0.5, X: 42, Y: 0.5, type: 'c' },
          ],
          start: 0,
          end: 37,
          cps: [23],
        };
    return { doc, undo: [], redo: [], selected: 0, tool: 'move', zoom: 1, offset: 0, height: 0 };
  }
  function validate(d) {
    const number = (v) => Number.isFinite(v) && Math.abs(v) <= 2000;
    if (
      !d ||
      ![1, 2].includes(d.version) ||
      typeof d.name !== 'string' ||
      !d.name.trim() ||
      d.name.length > 48 ||
      !Number.isInteger(d.world) ||
      d.world < 0 ||
      d.world > 7 ||
      !Array.isArray(d.parts) ||
      !d.parts.length ||
      d.parts.length > 160 ||
      !Array.isArray(d.cps) ||
      d.cps.length > 40 ||
      ![d.start, d.end, ...d.cps].every(number) ||
      d.end - d.start < 3 ||
      d.cps.some((x) => x <= d.start || x >= d.end)
    )
      throw Error('Start, Ziel, Name oder Checkpoints prüfen.');
    let total = 0;
    for (const o of d.parts) {
      if (
        !o ||
        typeof o.type !== 'string' ||
        !(Object.hasOwn(kinds, o.type) || (d.version === 2 && Object.hasOwn(extra, o.type))) ||
        ![o.x, o.X, o.y, o.Y, o.rate ?? 1, o.amp ?? 1].every(number) ||
        o.X - o.x < 0.49 ||
        o.X - o.x > 100 ||
        Math.abs(o.Y - o.y) > 45 ||
        Math.abs(o.rate ?? 1) > 6 ||
        Math.abs(o.amp ?? 1) > 4
      )
        throw Error('Ungültiges Bauteil.');
      total += o.X - o.x;
    }
    if (total > 2600) throw Error('Die Strecke ist zu gross.');
  }
  function compile(d) {
    validate(d);
    function marker(x, goal = false) {
      const part = d.parts.find(
        (p) =>
          x >= p.x + (goal ? 0 : 0.76) &&
          x <= p.X - (goal ? 0 : 0.76) &&
          !TrialPhysics.mobile.includes(p.type) &&
          Math.abs(p.Y - p.y) < 0.01
      );
      if (!part) throw Error('Bei ' + x + ' m fehlt eine feste, waagrechte Fläche für die Markierung.');
      return { x, y: part.y };
    }
    return {
      name: d.name,
      id: 'custom',
      version: d.version,
      classic: d.version === 1,
      world: d.world,
      level: 0,
      cps: [d.start, ...new Set(d.cps)].sort((a, b) => a - b).map((x) => marker(x)),
      end: marker(d.end, true),
      parts: clone(d.parts).map((part, idx) => ({ ...part, idx })),
      loops: [],
    };
  }
  function open(el, state, { custom, save, toast, esc, btn, test }) {
    let drag = null,
      canvas,
      ctx,
      scale,
      origin,
      base;
    const get = () => state.doc,
      selected = () => get().parts[state.selected];
    function snapshot() {
      return { doc: clone(get()), selected: state.selected };
    }
    function record() {
      state.undo.push(snapshot());
      if (state.undo.length > 80) state.undo.shift();
      state.redo = [];
    }
    function change(fn) {
      record();
      fn(get());
      layout();
    }
    function history(from, to) {
      if (!from.length) return;
      to.push(snapshot());
      Object.assign(state, from.pop());
      layout();
    }
    function coord(e) {
      const r = canvas.getBoundingClientRect();
      return { x: snap((e.clientX - r.left - origin) / scale), y: snap((base - e.clientY + r.top) / scale) };
    }
    function draw() {
      if (!canvas.isConnected) return;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      canvas.width = w * 2;
      canvas.height = h * 2;
      ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      scale = (w / 54) * state.zoom;
      origin = w * 0.13 - state.offset * scale;
      base = h * 0.64 + state.height * scale;
      const X = (x) => origin + x * scale,
        Y = (y) => base - y * scale;
      ctx.font = '12px monospace';
      for (let x = Math.floor(-origin / scale); x <= (w - origin) / scale; x++) {
        ctx.fillStyle = x % 5 ? '#1b252d' : '#34424d';
        ctx.fillRect(X(x), 0, 1, h);
        if (!(x % 5)) {
          ctx.fillStyle = '#b4c4ce';
          ctx.fillText(x + 'm', X(x) + 2, h - 7);
        }
      }
      for (let y = Math.floor((base - h) / scale); y <= base / scale; y++) {
        ctx.fillStyle = '#1e2a34';
        ctx.fillRect(0, Y(y), w, 1);
      }
      get().parts.forEach((p, i) => {
        const len = Math.hypot(p.X - p.x, p.Y - p.y) * scale;
        ctx.save();
        ctx.translate(X(p.x), Y(p.y));
        ctx.rotate(-Math.atan2(p.Y - p.y, p.X - p.x));
        ctx.fillStyle =
          {
            t: '#38404e',
            k: '#ad6d2a',
            w: '#b77c4f',
            p: '#bf4c2b',
            v: '#8454ad',
            h: '#168491',
            i: '#88ddff',
          }[p.type] || '#576779';
        ctx.fillRect(0, 0, len, Math.max(17, scale * 0.64));
        ctx.fillStyle = state.selected === i ? '#ff6a15' : '#e2e7e9';
        ctx.fillRect(0, -2, len, 4);
        if (len > 32) ctx.fillText(kinds[p.type] || extra[p.type], 4, 15, len - 7);
        if (i === state.selected) {
          ctx.fillRect(-5, -5, 10, 10);
          ctx.fillRect(len - 5, -5, 10, 10);
        }
        ctx.restore();
      });
      [get().start, get().end, ...get().cps].forEach((x, i) => {
        const p = get().parts.find((o) => o.x <= x && o.X >= x),
          y = p ? p.y + ((p.Y - p.y) * (x - p.x)) / (p.X - p.x) : 0;
        ctx.fillStyle = i === 1 ? '#ffb64d' : '#69e8af';
        ctx.fillRect(X(x), Y(y), 2, -55);
        ctx.fillText(i === 1 ? 'Ziel' : i === 0 ? 'Start' : 'CP', X(x) + 4, Y(y) - 40);
      });
    }
    const ed = (id, title, on = false) =>
      '<button class="tab ' + (on ? 'on' : '') + '" data-ed="' + id + '">' + title + '</button>';
    const field = (key, name, value, min, max, step = 0.25) =>
      '<label>' +
      name +
      ' <input type="number" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" data-field="' +
      key +
      '" value="' +
      Number(value.toFixed(2)) +
      '"></label>';
    function layout() {
      const d = get(),
        o = selected(),
        k = state.tool;
      el.innerHTML =
        '<div class="editorbar"><input class="name" maxlength="48" value="' +
        esc(d.name) +
        '" aria-label="Streckenname"><select aria-label="Welt">' +
        TrialData.worlds
          .map(
            (w, i) => '<option value="' + i + '" ' + (d.world === i ? 'selected' : '') + '>' + w + '</option>'
          )
          .join('') +
        '</select>' +
        ed('undo', '↶ Zurück') +
        ed('redo', '↷ Vor') +
        ed('save', 'Speichern') +
        ed('export', 'JSON ↓') +
        ed('import', 'JSON ↑') +
        '<input type="file" accept=".json,application/json" hidden>' +
        ed('test', '▶ Testen', true) +
        '</div>' +
        '<div class="editorbar">' +
        Object.entries({
          move: 'Bewegen',
          ...kinds,
          ...(d.version === 2 ? extra : {}),
          start: 'Start',
          end: 'Ziel',
          cp: 'Checkpoint',
        })
          .map(([id, label]) => ed('tool-' + id, label, k === id))
          .join('') +
        '</div>' +
        '<canvas id="editor"></canvas><div class="editorbar">' +
        ed('left', '←') +
        ed('right', '→') +
        ed('in', '+') +
        ed('out', '−') +
        ed('fit', 'Übersicht') +
        (o
          ? '<b>' +
            (kinds[o.type] || extra[o.type]) +
            '</b>' +
            field('x', 'X', o.x, -1900, 1900) +
            field('y', 'Y', o.y, -100, 100) +
            field('width', 'Breite', o.X - o.x, 0.5, 100) +
            field('angle', 'Winkel °', (Math.atan2(o.Y - o.y, o.X - o.x) * 180) / Math.PI, -70, 70, 1) +
            ('hpvo'.includes(o.type)
              ? (o.type === 'o'
                  ? ''
                  : field(
                      'amp',
                      'Hub',
                      o.amp ?? (o.type === 'p' ? 0.48 : o.type === 'h' ? 0.19 : 0.29),
                      0,
                      4,
                      0.01
                    )) +
                field(
                  'rate',
                  'Tempo',
                  o.rate ?? (o.type === 'o' ? 1.3 : o.type === 'v' ? 1.55 : 1.15),
                  0.1,
                  6,
                  0.05
                )
              : '') +
            ed('remove', 'Entfernen')
          : '') +
        '</div><p>Bauteil wählen und ins Raster tippen. Ziehe Flächen zum Verschieben, ihre Enden zum Neigen und den Hintergrund zum Scrollen. Ein zweiter Klick auf denselben Checkpoint entfernt ihn.</p>';
      canvas = el.querySelector('canvas');
      draw();
      canvas.onpointerdown = (e) => {
        const p = coord(e),
          d = get();
        if (k !== 'move') {
          change((d) => {
            if (k === 'start' || k === 'end') d[k] = p.x;
            else if (k === 'cp') {
              const j = d.cps.indexOf(p.x);
              if (j < 0) d.cps.push(p.x);
              else d.cps.splice(j, 1);
            } else {
              const span = { t: 1.25, k: 2, w: 5 }[k] || 7;
              d.parts.push({ ...p, X: p.x + span, Y: p.y + (k === 'w' ? 1.5 : 0), type: k });
              state.selected = d.parts.length - 1;
            }
            state.tool = 'move';
          });
          return;
        }
        let i = d.parts.findLastIndex(
          (o) =>
            p.x >= o.x - 0.32 &&
            p.x <= o.X + 0.32 &&
            Math.abs(p.y - o.y - ((o.Y - o.y) * (p.x - o.x)) / (o.X - o.x)) < Math.max(0.7, 16 / scale)
        );
        canvas.setPointerCapture(e.pointerId);
        if (i < 0) {
          drag = { pan: true, x: e.clientX, y: e.clientY, start: state.offset, height: state.height };
          return;
        }
        state.selected = i;
        const o = selected();
        record();
        const radius = Math.min((o.X - o.x) * 0.3, Math.max(0.4, 9 / scale));
        drag = {
          p,
          o: { ...o },
          end: Math.abs(p.x - o.X) < radius ? 'right' : Math.abs(p.x - o.x) < radius ? 'left' : 'both',
        };
        draw();
      };
      canvas.onpointermove = (e) => {
        if (!drag) return;
        if (drag.pan) {
          state.offset = drag.start - (e.clientX - drag.x) / scale;
          state.height = drag.height + (e.clientY - drag.y) / scale;
          draw();
          return;
        }
        const o = selected(),
          p = coord(e),
          dx = p.x - drag.p.x,
          dy = p.y - drag.p.y;
        if (drag.end !== 'right') {
          o.x = drag.o.x + dx;
          o.y = drag.o.y + dy;
        }
        if (drag.end !== 'left') {
          o.X = drag.o.X + dx;
          o.Y = drag.o.Y + dy;
        }
        if (o.X - o.x < 0.5) {
          if (drag.end === 'left') o.x = o.X - 0.5;
          else o.X = o.x + 0.5;
        }
        draw();
      };
      canvas.onpointerup = canvas.onpointercancel = () => {
        if (drag) {
          drag = null;
          layout();
        }
      };
    }
    el.onchange = async (e) => {
      const t = e.target,
        key = t.dataset.field;
      if (t.type === 'file') {
        try {
          if (!t.files.length) return;
          if (t.files[0].size > 120000) throw Error('Datei zu gross.');
          const d = JSON.parse(await t.files[0].text());
          validate(d);
          change(() => {
            state.doc = d;
            state.selected = 0;
            state.offset = 0;
            state.zoom = 1;
          });
        } catch (err) {
          toast('Import fehlgeschlagen · ' + err.message);
        }
        return;
      }
      if (t.matches('.name')) {
        record();
        get().name = t.value.trim() || 'Meine Strecke';
        return;
      }
      if (t.matches('select')) {
        record();
        get().world = +t.value;
        return;
      }
      if (key) {
        const n = clamp(+t.value, +t.min, +t.max);
        change(() => {
          const o = selected();
          if (key === 'width') o.X = o.x + n;
          else if (key === 'angle') o.Y = o.y + Math.tan((n * Math.PI) / 180) * (o.X - o.x);
          else {
            if (key === 'x') o.X += n - o.x;
            if (key === 'y') o.Y += n - o.y;
            o[key] = n;
          }
        });
      }
    };
    el.onclick = (e) => {
      const a = e.target.closest('[data-ed]')?.dataset.ed;
      if (!a) return;
      if (a.startsWith('tool-')) {
        state.tool = a.slice(5);
        layout();
        return;
      }
      try {
        const d = get();
        switch (a) {
          case 'left':
            state.offset -= 8 / state.zoom;
            break;
          case 'right':
            state.offset += 8 / state.zoom;
            break;
          case 'in':
            state.zoom = Math.min(6, state.zoom * 1.4);
            break;
          case 'out':
            state.zoom = Math.max(0.1, state.zoom / 1.4);
            break;
          case 'fit':
            state.zoom = clamp(42 / Math.max(1, d.end - d.start), 0.03, 2);
            state.offset = d.start;
            state.height = 0;
            break;
          case 'undo':
            history(state.undo, state.redo);
            return;
          case 'redo':
            history(state.redo, state.undo);
            return;
          case 'remove':
            change(() => {
              d.parts.splice(state.selected, 1);
              state.selected = 0;
            });
            return;
          case 'test':
            test(compile(d));
            return;
          case 'save': {
            validate(d);
            const n = custom.findIndex((c) => c.name === d.name);
            if (n < 0) custom.push(clone(d));
            else custom[n] = clone(d);
            if (save()) toast('Gespeichert · ' + d.name);
            return;
          }
          case 'export': {
            validate(d);
            const url = URL.createObjectURL(
              new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })
            );
            const link = document.createElement('a');
            link.href = url;
            link.download = d.name + '.json';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
            return;
          }
          case 'import':
            el.querySelector('[type=file]').click();
            return;
        }
        draw();
      } catch (err) {
        toast(err.message);
      }
    };
    const obs = new ResizeObserver(() => {
      if (canvas.isConnected) draw();
      else obs.disconnect();
    });
    layout();
    obs.observe(el);
  }
  return { create, open, compile };
})();
