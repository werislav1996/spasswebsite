/* One set of hand-drawn tokens for the corridor, HUD and upgrade menu. */
(() => {
  const palette = {
    magnet: ['#ff5974', '#a51149'],
    ghost: ['#74f8da', '#047e96'],
    boost: ['#ac88ff', '#5a30c2'],
    can: ['#ffd340', '#da5c18'],
  };
  function token(kind) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const g = canvas.getContext('2d');
    g.translate(96, 96);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    function flat(path, fill, stroke = '#132d41', thickness = 6) {
      if (fill) {
        g.fillStyle = fill;
        g.fill(path);
      }
      if (stroke) {
        g.lineWidth = thickness;
        g.strokeStyle = stroke;
        g.stroke(path);
      }
    }
    function oval(x, y, rx, ry, fill, stroke = null, w = 4, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
      flat(p, fill, stroke, w);
    }
    const grad = g.createLinearGradient(-18, -84, 30, 75);
    grad.addColorStop(0, palette[kind][0]);
    grad.addColorStop(1, palette[kind][1]);
    oval(0, 2, 91, 91, '#132d41');
    oval(0, -2, 85, 85, '#ffea95');
    oval(0, -1, 77, 77, grad, '#d68125', 4);
    oval(-14, -36, 56, 29, '#ffffff28', null, 0, -0.26);
    g.rotate(kind === 'can' ? 0.15 : kind === 'magnet' ? 0.33 : -0.14);
    const path = (d, fill, stroke, w) => flat(new Path2D(d), fill, stroke, w);
    if (kind === 'magnet') {
      path('M-47 -44H-17V8 A17 17 0 0 0 17 8V-44H47V8 A47 47 0 0 1 -47 8Z', '#fa314e');
      for (const x of [-47, 17]) {
        const p = new Path2D();
        p.rect(x, -44, 30, 22);
        flat(p, '#edffff', '#112d41', 5);
      }
      path('M-36 -11 V9 Q-36 24 -25 33', null, '#ffb8bb', 6);
      path('M-4 -54 L-14 -30 L-3 -30 L-6 -15 L11 -37 L2 -37 L8 -54 Z', '#ffed7d', null);
    } else if (kind === 'ghost') {
      path(
        'M-44 31 C-42 15 -29 10 -23 -1 Q0 -32 22 0 C32 12 47 20 44 34 C42 60 14 43 1 43 C-15 43 -47 62 -44 31Z',
        '#f4fffa',
      );
      for (const side of [-1, 1]) {
        oval(side * 46, -12, 12.6, 18, '#f3fffc', '#132d41', 5, side * 0.54);
        oval(side * 17, -37, 13.5, 19, '#f3fffc', '#132d41', 5, side * 0.19);
      }
      oval(-12, 22, 4, 6, '#146073');
      oval(12, 22, 4, 6, '#146073');
    } else if (kind === 'boost') {
      path('M4 -58 H46 L14 -10 H45 L-30 61 L-12 11 H-42Z', '#ffde4e');
      path('M9 -49 H27 L-3 0 H-24Z', '#fff4ba', null);
    } else {
      path('M-46 -32 V33 C-40 54 40 54 46 33 V-32Z', '#ffd859');
      path('M-46 -20 V25 C-29 40 31 40 46 25 V-20Z', '#ec452a', '#963717', 3);
      oval(0, -32, 46, 14, '#fff4a1', '#132d41', 6);
      oval(-5, -34, 15, 5, '#ecbb52', '#996022', 3);
      path('M-27 -4 L-13 3 Q7 -9 28 9 Q6 26 -13 15 L-27 23Z', '#ffefb0', null);
      oval(15, 8, 3, 3, '#132d41');
    }
    path('M-73 -39 Q-59 -69 -28 -78', null, '#fff7dd', 5);
    return { canvas, src: canvas.toDataURL(), color: palette[kind][0] };
  }
  window.TedPowerArt = Object.fromEntries(Object.keys(palette).map((k) => [k, token(k)]));
})();
