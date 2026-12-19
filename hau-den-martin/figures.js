'use strict';

const Ink = (() => {
  const TAU = Math.PI * 2,
    edge = '#160f26';
  function fill(c, color, stroke, width = 2) {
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
  function ellipse(c, x, y, w, h, color, stroke, width) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, TAU);
    fill(c, color, stroke, width);
  }
  function rect(c, x, y, w, h, r, color, stroke, width) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(c, color, stroke, width);
  }
  function path(c, d, color, stroke, width) {
    const p = new Path2D(d);
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function gradient(c, x, y, x2, y2, ...colors) {
    const g = c.createLinearGradient(x, y, x2, y2);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function star(c, x, y, r, color, angle = 0, outline = edge) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = angle + (Math.PI * i) / 5,
        d = (i % 2 ? 0.48 : 1) * r;
      c.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    c.closePath();
    fill(c, color, outline, Math.max(1, r * 0.12));
  }
  function burger(c, x, y, gold = false) {
    c.save();
    c.translate(x, y);
    rect(c, -24, -2, 48, 18, 8, gold ? '#ffdf14' : '#ee8228', edge, 3);
    rect(c, -26, -1, 52, 11, 5, gold ? '#a76100' : '#6c301d', edge);
    path(c, 'M-26 0 L-12 -3 L6 10 L22 -4 L27 1 Z', '#ffdf2a', edge, 1.5);
    rect(c, -27, -6, 54, 8, 4, gold ? '#ffb600' : '#63c538', edge);
    path(
      c,
      'M-25 -5 Q-24 -24 0 -23 Q24 -22 25 -5 Z',
      gradient(c, 0, -21, 0, -5, '#fff080', gold ? '#ffbe00' : '#ec7014'),
      edge,
      2.5
    );
    for (let i = -1; i <= 1; i++) ellipse(c, i * 11, -16 + i * i * 4, 2.2, 1, '#fffee5');
    c.restore();
  }
  function paw(c, x, y, cat, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const g = gradient(c, 0, -12, 0, 12, ...(cat ? ['#b4b0af', '#544f55'] : ['#fff7e3', '#f4a16f']));
    ellipse(c, 0, 0, 15, 12, g, edge, 2.6);
    for (const dx of [-5, 4]) path(c, 'M' + dx + ' 3l1 8', null, '#35203599', 1.7);
    c.restore();
  }
  function hat(c, k) {
    if (k === 'general') {
      path(c, 'M-35 2L-46 -17Q-35 -45 0 -40Q37 -44 46 -17L35 2Z', '#395745', edge, 3);
      rect(c, -39, -8, 78, 12, 4, '#121c26', '#f8bd2d', 3);
      star(c, 0, -22, 12, '#ffd831');
    } else if (k === 'crown') {
      path(
        c,
        'M-32 0L-39 -36L-14 -18L0 -42L15 -18L40 -36L31 0Z',
        gradient(c, -38, 0, 38, 0, '#e88500', '#ffef57', '#eba103', '#ffdc29'),
        edge,
        3
      );
      rect(c, -33, -6, 66, 9, 4, '#ffce14', edge);
      ellipse(c, 0, -15, 5, 7, '#ec1423', '#fff4a4');
    } else {
      path(c, 'M-34 0Q-37 -40 1 -36Q35 -35 34 0Z', '#eb2437', edge, 3);
      rect(c, -42, -5, 79, 11, 5, '#ff4245', edge);
      star(c, 1, -19, 11, '#ffea36');
    }
  }
  function umbrella(c, bend, side) {
    path(c, 'M54 -99V-14q0 19 -13 8', null, edge, 7);
    path(c, 'M54 -99V-14q0 19 -13 8', null, '#f7db66', 4);
    c.save();
    // Der Griff bleibt in der Hand. Nur die Rippen geben am Schlagpunkt nach.
    c.translate(6, -79 + 7 * bend);
    c.rotate(0.18 + 0.16 * side * bend);
    c.scale(1 + 0.06 * bend, 1 - 0.28 * bend);
    path(
      c,
      'M-81 -5Q-72 -62 0 -65Q72 -62 81 -5Q59 -20 39 0Q0 -18 -37 0Q-59 -20 -81 -5Z',
      gradient(c, 0, -65, 0, 0, '#ff9aef', '#de0879'),
      edge,
      3
    );
    path(c, 'M-39 0Q-38 -48 0 -64Q37 -46 39 0Q0 -17 -39 0', '#ffe9ae', edge, 2);
    ellipse(c, 0, -65, 6, 6, '#ffdb17', edge);
    c.restore();
  }
  // Die beiden Ohrspitzen des Fotos klappen um ihre schrägen Ansätze.
  // Dieselben Ausschnitte bewegen sich auch in der lokalen Alphamaske.
  function tedHead(c, face, box, fold) {
    c.save();
    c.clip(new Path2D('M-62 -17L-19 -39L11 -46L62 -21V64H-62Z'));
    c.drawImage(face, ...box);
    c.restore();
    for (const side of [-1, 1]) {
      c.save();
      const x = side < 0 ? -19 : 11,
        y = side < 0 ? -39 : -46;
      const angle = side * 0.47;
      c.translate(x, y);
      c.rotate(angle);
      c.transform(1, 0, -side * 0.28 * fold, 1 - 0.72 * fold, 0, 0);
      c.rotate(-angle);
      c.translate(-x, -y);
      c.clip(new Path2D(side < 0 ? 'M-62 -16L-19 -38V-64H-62Z' : 'M11 -45L62 -20V-64H11Z'));
      c.drawImage(face, ...box);
      c.restore();
    }
  }
  function expression(c, k, cat, s) {
    if (k === 'surprise' || k === 'sleep' || k === 'annoyed') {
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(sign * 20 + (cat ? -4 : 0), cat ? (k === 'annoyed' ? -10 : -4) : 1);
        c.scale(sign, 1);
        if (k === 'surprise') {
          ellipse(c, 0, 0, 10, 12, '#fff9e9', edge, 2);
          ellipse(c, -2, 1, 4, 6, '#23192a');
        } else {
          path(c, k === 'sleep' ? 'M-10 0Q0 9 10 -1' : 'M-11 1L10 -6', null, '#291523', 4);
        }
        c.restore();
      }
      if (k === 'surprise') ellipse(c, 0, cat ? 19 : 26, 7, 9, '#4a1127', edge);
      if (k === 'annoyed')
        path(c, cat ? 'M-15 25Q-4 18 7 25' : 'M-11 29Q0 21 11 29', null, cat ? edge : '#5f1828', 3.5);
    } else if (k === 'grin') {
      path(c, 'M-20 22Q0 28 20 22Q-1 44 -20 22', '#fffbed', '#642432', 2);
    } else if (k === 'glasses') {
      c.save();
      c.translate(0, 4 + 5 * s);
      c.rotate(0.18 * s);
      for (const x of [-20, 20]) {
        rect(c, x - 16, -10, 32, 21, 7, gradient(c, 0, -7, 0, 10, '#14427b', '#091224'), '#10091a', 3);
        path(c, 'M' + (x - 9) + ' 5l11 -12m-3 10l7 -8', null, '#a6f6ff', 2);
      }
      rect(c, -5, -4, 10, 4, 2, edge);
      c.restore();
    }
  }

  // Alle Figuren nutzen dieselbe Gelenkfolge. Requisiten, Hände und Mimik sind rollenspezifisch.
  function puppet(c, a, p, env) {
    const { images, arena, look, special } = env;
    const kind = a.kind,
      cat = kind === 'ted',
      gold = kind === 'gold',
      martin = kind === 'martin' || gold;
    const t = p.age,
      hit = p.hit,
      struck = hit >= 0,
      s = Math.sin(t * 8),
      bob = Math.sin(t * 4);
    const act = a.act,
      wave = act === 11,
      sleep = cat && act === 14,
      yawn = cat && act === 13;
    const reach = cat && env.menu;
    const dipping = act === 3 ? Math.sin(t * 7) * 0.19 : 0;
    const motion = env.quiet ? 0.35 : 1;
    const side = a.side || 0;
    const force = motion * Math.min(1, p.height);
    const impact = struck ? force * Math.sin(Math.min(1, hit / (martin ? 0.21 : 0.15)) * Math.PI) : 0;
    const recoil = impact + (act === 4 ? Math.max(0, s) * 0.28 : 0);
    const dodge = kind === 'diana' && a.trick
      ? (a.i % 2 ? 1 : -1) * Math.exp(-(((t - 0.39) / 0.105) ** 2))
      : 0;
    const release = Math.max(0, p.block - 0.04);
    const bend = p.block >= 0 ? motion * Math.exp(-14 * release) * Math.cos(42 * release) : 0;
    const face = images[gold ? 'martin' : kind];
    const color = gold
      ? '#ffc203'
      : cat
        ? '#756f76'
        : martin
          ? '#ed2733'
          : kind === 'diana'
            ? '#fb297b'
            : '#7135c3';
    c.save();
    c.translate(15 * dodge - side * impact * 6, (1 - p.height) * 173 + recoil * (martin ? 13 : 6));
    c.rotate(dipping + 0.10 * dodge - side * impact * 0.12);
    c.scale(1 + recoil * 0.09, 1 - recoil * (martin ? 0.13 : 0.07));
    // Torso, Ärmel und Nähte
    rect(
      c,
      -41,
      -49,
      82,
      87,
      29,
      gradient(c, -40, 0, 41, 0, '#231331', color, gold ? '#fff486' : color, '#221531'),
      edge,
      3
    );
    path(c, 'M-26 -37L0 12L26 -37L0 -9Z', cat ? '#eee5d5' : '#fff0c6', edge);
    if (cat) {
      rect(c, -32, -20, 64, 8, 3, '#ce1834', edge);
      ellipse(c, 0, -9, 9, 9, '#ffc21e', edge);
    } else path(c, 'M0 -5V24', null, '#fff9c6', 3);
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(sign * 33, -15);
      c.scale(sign, 1);
      c.rotate(-impact * (0.24 + sign * side * 0.12));
      const lift = sign === 1 && (wave || (!cat && act === 15));
      if (lift) c.rotate(reach ? -0.43 + bob * 0.3 : -1.2 + s * 0.42);
      path(c, 'M-7 4Q16 -22 24 8', null, edge, 26);
      path(c, 'M-7 4Q16 -22 24 8', null, color, 20);
      if (lift) {
        path(c, 'M20 6Q33 1 37 -11', null, edge, 19);
        path(c, 'M20 6Q33 1 37 -11', null, color, 14);
        paw(c, 37, -12, cat, bob * 0.2);
      }
      c.restore();
    }
    // Eigener Drehpunkt für den Kopf und die originalen Fotoausschnitte.
    c.save();
    const annoyed = p.block >= 0 && p.block < 0.36;
    const shake = act === 10 || annoyed;
    c.translate(
      (cat ? look * 5 : 0) + (shake ? s * 6 : 0) - side * impact * 6,
      -65 + bob * 2 + (act === 0 ? Math.max(0, s) * 8 : 0) + (sleep ? 22 : 0) + impact * 5
    );
    c.rotate(
      (shake ? s * 0.175 : bob * 0.046) +
        (cat ? look * 0.12 : 0) +
        (sleep ? 0.35 : 0) +
        (act === 9 ? -0.22 : 0) - side * impact * 0.17
    );
    const faceBox = cat
      ? [-61, -64, 122, 127]
      : martin
        ? [-55, -55, 110, 110]
        : kind === 'diana'
          ? [-44, -60, 88, 116]
          : [-61, -65, 122, 130];
    if (cat && struck) tedHead(c, face, faceBox, Math.min(1, hit / 0.048));
    else c.drawImage(face, ...faceBox);
    if (arena === 6 || special === 'Zombie-Premiere') {
      path(c, 'M-29 -32l23 14m-19 -16l-5 8m13 -4l-6 10m13 -5l-6 9', null, '#311c31', 3);
      ellipse(c, -19, 2, 12, 9, '#b8f457', edge);
      ellipse(c, -19, 2, 4, 6, edge);
    }
    const surprise = (struck && (cat || act % 3 === 1)) || (act === 4 && s > 0.3);
    if (cat && hit >= 0.055) expression(c, 'annoyed', true, s);
    else if (surprise) expression(c, 'surprise', cat, s);
    else if (sleep) expression(c, 'sleep', cat, s);
    else if (act === 6) expression(c, 'glasses', cat, s);
    else if (act === 9 || annoyed) expression(c, 'annoyed', cat, s);
    else if (act === 2 && s > -0.55) expression(c, 'grin', cat, s);
    if (yawn && !struck) ellipse(c, 0, 22, 12, 4 + 14 * Math.abs(bob), '#5f122a', edge, 3);
    if (special === 'Schnurrbartalarm' || special === 'Wäschetag') {
      path(c, 'M0 19C-15 3 -19 26 -35 17Q-25 39 0 26Q25 39 35 17C19 26 15 3 0 19', '#21101a', edge);
    }
    if (gold || act === 7 || (cat && arena === 7)) {
      c.save();
      c.translate(0, -36 - (struck ? hit * 230 * motion : 0));
      c.rotate(struck ? hit * 7 * motion : -0.12);
      hat(c, gold ? 'crown' : cat && arena === 7 ? 'general' : 'cap');
      c.restore();
    }
    c.restore();
    const withBurger = gold || (martin && (act === 8 || act === 12 || act === 13)) || act === 8;
    if (withBurger) burger(c, -21 + 6 * s, -24 + 10 * bob + (struck ? hit * 380 : 0), gold);
    if (cat && act === 12) {
      ellipse(c, -9, env.menu ? -44 : -39, 6, 6 + 5 * Math.abs(s), '#ff8d96', edge);
      paw(c, -22, -31 + 5 * s, true, 0.7);
    }
    if (cat && act === 15) {
      rect(c, 16 + s * 7, -27, 31, 30, 5, '#ffc91e', edge);
      ellipse(c, 31 + s * 7, -27, 16, 5, '#d7d4cf', edge);
      star(c, 31 + s * 7, -11, 8, '#a92314');
    }
    if (kind === 'diana' && act !== 11) {
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(sign * (49 + 5 * impact), -15 + s * 3 - 6 * impact);
        c.rotate(sign * (0.22 + 0.13 * bob + 0.32 * impact));
        c.drawImage(images[sign === 1 ? 'handR' : 'handL'], -19, -40, 38, 55);
        c.restore();
      }
    } else {
      const lift = (cat ? 14 : 8) * impact;
      paw(c, -45, (withBurger ? -11 : cat && act === 12 ? -35 + 9 * s : 4) - lift, cat, impact * 0.3);
      if (!wave && act !== 15) paw(c, 45, 5 - lift, cat, -impact * 0.3);
    }
    if (cat && act === 15) paw(c, 46 + s * 7, -3, true, -0.5);
    if (p.shield) umbrella(c, bend, side);
    c.restore();
  }
  return { ellipse, rect, gradient, path, star, puppet, burger };
})();
