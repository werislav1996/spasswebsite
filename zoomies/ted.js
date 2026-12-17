/* Articulated blue-grey shorthair. All poses use the same shoulders, hips and muzzle. */
(() => {
  const Z = globalThis.Zoomies;
  const { sin, cos, abs, min, max, PI } = Math;
  const ink = '#121638';
  const coats = [
    ['#929eb9', '#dce2ed', '#535e80'],
    ['#ff9952', '#fff2c7', '#af4a40'],
    ['#46dec0', '#e6fff7', '#27769c'],
    ['#434079', '#bdc9ff', '#211f4c'],
    ['#e777e5', '#fff6ff', '#864ec2'],
  ];
  function brush(c) {
    function fill(color, stroke, width = 2) {
      if (color) {
        c.fillStyle = color;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function oval(x, y, w, h, color, stroke, lw, rot = 0) {
      c.beginPath();
      c.ellipse(x, y, max(0.01, w), max(0.01, h), rot, 0, PI * 2);
      fill(color, stroke, lw);
    }
    function box(x, y, w, h, r, color, stroke, lw) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      fill(color, stroke, lw);
    }
    function poly(points, color, stroke, lw) {
      c.beginPath();
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      if (color) c.closePath();
      fill(color, stroke, lw);
    }
    function line(points, color, lw) {
      poly(points, null, color, lw);
    }
    function text(str, x, y, size, color = '#fff', font = 'Display', align = 'center', outline = 0) {
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.font = size + 'px ' + font + ',sans-serif';
      if (outline) {
        c.strokeStyle = ink;
        c.lineWidth = outline;
        c.strokeText(str, x, y);
      }
      c.fillStyle = color;
      c.fillText(str, x, y);
    }
    return { c, fill, oval, box, poly, line, text };
  }
  function ted(b, p, t, scale = 1, skin = p.skin) {
    const { c, oval, poly, line, fill } = b;
    const [fur, light, shadow] = coats[skin] || coats[0];
    const speed = abs(p.v),
      rush = min(1, speed / 1250),
      idle = p.balance ? 0 : p.idle || 0;
    const balance = p.balance ? sin(t * 11) : 0;
    const stare = idle > 6.6 && idle < 9.5;
    const sleep = idle > 10,
      lie = Z.clamp((idle - 9) * 0.95, 0, 1),
      wash = p.finish || (idle > 3.7 && idle < 6.6);
    const phase = p.gait ?? p.steps / (9 + 6 * rush),
      air = !p.rail,
      roll = (p.curl || 0) > 0.55;
    const low = lie * 0.65 + (p.crouch || 0) * 0.36 + (p.brake ? 0.16 : 0);
    const squat = min(0.68, low + (!air && speed > 10 && speed < 530 ? 0.15 : 0));
    const sprint = min(1, rush * 1.25);
    const stretch = 1 + 0.38 * sprint + 0.12 * (air ? 1 : 0) - 0.32 * (p.curl || 0);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.angle + (p.hurt ? sin(p.hurt * 20) * 0.55 : 0) + balance * 0.14);
    c.scale(scale * p.face, scale);
    c.lineJoin = c.lineCap = 'round';
    if (roll) {
      c.translate(0, -20);
      c.rotate(p.steps / 19);
      c.scale(1, 0.7 + 0.3 * p.curl);
      oval(0, 0, 21, 20, shadow, ink, 2.6);
      oval(1, 0, 17, 16, fur);
      oval(2, 7, 12, 8, light);
      poly([-11, -10, -10, -20, 0, -14, 10, -20, 13, -8], fur, ink, 2);
      line([-7, -6, -4, -4, -1, -6], ink, 1.8);
      line([3, -6, 6, -4, 9, -6], ink, 1.8);
      c.beginPath();
      c.arc(1, 2, 15, -0.35, 3.45);
      fill(null, shadow, 7);
      c.restore();
      return;
    }
    const stride = speed > 12 && !air ? sin(phase * 2) * min(3, speed / 210) : 0;
    const cy = -20 + 15 * squat + stride + sin(t * 3) * 0.7 - (p.shock ? 5 : 0);
    const hip = -11 * stretch,
      shoulder = 9 * stretch;
    const tip = sin(t * (p.charge ? 29 : p.balance ? 15 : idle > 2 && !sleep ? 9 : 4) + phase * 0.15);
    c.beginPath();
    c.moveTo(hip, cy);
    c.bezierCurveTo(
      hip - 19,
      cy + 4,
      hip - 26,
      cy - 27 + 19 * sprint,
      hip - 27 - 17 * sprint + tip * 5,
      cy - 19 + tip * 9 + 16 * sprint - (p.balance ? 13 : 0) - Z.clamp((p.vy || 0) * 0.014, -12, 12),
    );
    fill(null, ink, 11);
    fill(null, shadow, 7.5);
    fill(null, fur, 4);
    function leg(front, far) {
      const a = phase + (far ? PI : 0) + (front ? (speed < 490 ? PI : 1.1) : 0);
      const x = front ? shoulder : hip,
        direction = front ? 1 : -1;
      const reach =
        p.balance && front
          ? 11 + balance * 6
          : air
            ? direction * 10
            : p.brake
              ? 12
              : sin(a) * min(16, speed / 48);
      const foot = air ? cy + 10 : -3 - max(0, cos(a)) * min(9, speed / 60);
      const pawX = x + reach,
        pawY =
          front && wash && !far
            ? cy - 5
            : p.balance && front
              ? -11 + 8 * balance * (far ? 1 : -1)
              : front && !far && idle > 2 && idle < 3.7
                ? foot - 5 * abs(sin(t * 14))
                : foot;
      const pts = [x, cy, x + reach * 0.4 - direction * 4, (cy + pawY) * 0.5, pawX, pawY];
      line(pts, ink, 9);
      line(pts, far ? shadow : fur, 6);
      if (speed > 1130 && !air && !p.brake) line([pawX - 12, pawY - 1, pawX, pawY], '#fff8dc99', 3);
      oval(pawX + 1, pawY, 5, 3.4, far ? shadow : light, ink, 1.2);
    }
    leg(false, true);
    leg(true, true);
    oval(0, cy, 20 * stretch, 12 - 3 * sprint, fur, ink, 2.6);
    oval(1, cy + 4, 16 * stretch, 7 - 2 * sprint, light);
    for (let i = -1; i <= 1; i++)
      line([i * 6 - 6, cy - 9 + 3 * sprint, i * 6 - 4, cy - 5 + 3 * sprint], shadow, 2.8);
    leg(false, false);
    leg(true, false);
    const look = p.look ?? (stare ? -1.28 : idle > 1.4 && idle < 3.5 ? sin(t * 4) : 0);
    c.translate(
      shoulder + 3 - 9 * lie - (stare ? 8 : 0) + (p.charge ? sin(t * 68) : 0),
      cy - 11 + 8 * sprint + 7 * lie + (wash ? 4 + sin(t * 10) * 2 : 0),
    );
    c.rotate((p.brake ? -0.24 : 0) + (p.ty || 0) * 0.15 + (wash ? 0.34 : 0) + look * 0.1);
    for (const d of [-1, 1]) {
      const x = d * 12;
      poly([x - d * 8, -10, x + d * 4 - 12 * sprint, -22 + 10 * sprint, x + d * 2, -1], fur, ink, 2.4);
      poly([x - d * 4, -9, x + d * 2 - 8 * sprint, -17 + 7 * sprint, x, -6], '#f198ab');
    }
    oval(1, 0, 17, 14, fur, ink, 2.3);
    oval(2, 5, 14.5, 8.5, light);
    for (const d of [-1, 0, 1]) line([d * 5, -12, d * 4, -9], shadow, 2.4);
    for (const d of [-1, 1]) {
      const x = 3 + 6.9 * d + look * 2,
        y = -2;
      const blink = sleep || wash || (!speed && t % 3.9 < 0.1);
      if (blink) line([x - 4, y, x, y + 2, x + 4, y], ink, 1.8);
      else {
        const r = 5 + 1.5 * rush + (p.zoom || p.shock || p.bigEyes || stare || p.balance ? 1 : 0);
        oval(x, y, r, r * 1.09, '#fcffdf', ink, 1.6);
        oval(x + 1 + look, y, r * 0.8, r * 0.94, p.zoom ? '#78fff1' : '#c4d684');
        oval(x + 1.4 + look, y, r * (p.bigEyes || p.zoom ? 0.78 : 0.6), r * 0.88, ink);
        oval(x + 0.3 + look, y - 2, 1.65, 1.75, 'white');
      }
      oval(4 + d * 3.6, 6, 4.9, 3.8, light);
      for (let j = 0; j < 3; j++)
        line(
          [5 + d * 6, 5 + j, 4 + d * 19 - 7 * sprint, 2 + j * 5 + sin(t * 30 + j) * rush * 3],
          '#f4fbff',
          0.95,
        );
    }
    poly([1.5, 4, 7.5, 4, 4.5, 7.1], ink);
    if (p.exhaust || wash || p.zoom || p.shock) oval(4.5, 10, 2.7, 2.8 + sin(t * 9), '#ff7283', ink, 1);
    else line([1, 8, 3, 9, 4.5, 7, 6, 9, 8, 8], ink, 1);
    c.restore();
    if (stare || p.balance)
      b.text(stare ? '…?' : '!', p.x, p.y - 70 * scale, 20 * scale, '#ffdc61', 'Display', 'center', 3);
    if (sleep)
      b.text(
        'z Z',
        p.x + 20 * scale,
        p.y - (42 + sin(t * 2) * 4) * scale,
        16 * scale,
        '#fff',
        'Display',
        'center',
        3,
      );
  }
  Object.assign(Z, { brush, ted });
})();
