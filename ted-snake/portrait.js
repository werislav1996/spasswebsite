// Map Ted's real portrait onto a rounded skull, a projecting muzzle and separate ear joints.
// Drawing the textured triangles with Canvas also works offline on file:// and without WebGL.
(function () {
  'use strict';
  const { ease, pulse } = TedMotion;
  const { cos, sin, exp } = Math;
  const face = new Image();
  face.src = 'ted.webp';
  function surface(n) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = n;
    return canvas.getContext('2d');
  }
  const skin = surface(256),
    pose = surface(304);
  function expression(c, o) {
    const { oval } = TedArt;
    const { t, dead, lookX, lookY, alarm, open, joy, lick, yawn } = o;
    const startled = dead === 'self' && o.after < 0.57;
    const wink = (t + (o.ginger ? 1.64 : 0)) % 5.8;
    const blink = dead
      ? 0
      : Math.max(
          o.shut,
          yawn,
          joy * (1 - o.gold) * 0.83,
          pulse(wink, 1.22, 1.29, 1.41),
          pulse(wink, 4.62, 4.69, 4.8),
          pulse(wink, 4.88, 4.95, 5.06)
        );
    c.clearRect(0, 0, 256, 256);
    c.drawImage(face, 0, 0, 256, 256);
    for (const side of [-1, 1]) {
      const ex = 128 + side * 41,
        ey = 135;
      c.save();
      c.translate(ex, ey);
      c.rotate(-side * 0.26);
      const wide = startled ? 1.6 : 1 + alarm * 0.25 + open * 0.14 + o.focus * 0.22 + o.gold * 0.28;
      c.scale(1, wide);
      c.beginPath();
      c.moveTo(-18, -4);
      c.quadraticCurveTo(-6, -15, 17, -8);
      c.bezierCurveTo(18, 10, 0, 17, -13, 8);
      c.closePath();
      c.fillStyle = '#301b19';
      c.fill();
      c.clip();
      const gold = c.createLinearGradient(0, -12, 0, 11);
      gold.addColorStop(0, '#94500b');
      gold.addColorStop(0.5, '#ffb627');
      gold.addColorStop(1, '#ffed76');
      oval(c, 0, 0, 14.6, 11.3, gold);
      const px = lookX * 5,
        py = -1 + lookY * 4;
      oval(c, px, py, 5.4 + alarm * 2 + (startled ? 3 : 0) + o.focus * 3.4 + o.gold * 2.2, 10, '#211820');
      oval(c, px - 2, py - 4, 2.9, 2.7, '#fffbe9');
      oval(c, px + 3, py + 3, 1.15, 1.15, '#ffd88f');
      if (blink > 0.01) {
        // The two lids meet on an arc, leaving a smiling crease after a bite.
        const eyelid = c.createLinearGradient(0, -12, 0, 12);
        eyelid.addColorStop(0, '#5b463c1c');
        eyelid.addColorStop(0.57, '#2e1b1544');
        eyelid.addColorStop(1, '#f0dfce47');
        const top = -18 + 21 * blink,
          bottom = 17 - 14 * blink;
        c.fillStyle = eyelid;
        c.strokeStyle = '#382c2b';
        c.lineWidth = 2.4;
        for (const [y, edge] of [
          [top, -20],
          [bottom, 20],
        ]) {
          c.save();
          const arc = y + blink * (6 - 12 * joy);
          c.beginPath();
          c.moveTo(-23, y);
          c.quadraticCurveTo(0, arc, 23, y);
          c.lineTo(23, edge);
          c.lineTo(-23, edge);
          c.clip();
          c.drawImage(face, ex - 23, 84, 46, 36, -23, -18, 46, 36);
          c.fillRect(-23, -20, 46, 40);
          c.restore();
          c.beginPath();
          c.moveTo(-23, y);
          c.quadraticCurveTo(0, arc, 23, y);
          c.stroke();
        }
      }
      c.restore();
    }
    if (open > 0.04 || lick > 0.01) {
      c.save();
      c.translate(129, 199);
      const width = 13 + 6 * open + 8 * yawn;
      const jaw = 4 + 17 * open + 9 * yawn;
      c.beginPath();
      c.moveTo(-width, 0);
      c.quadraticCurveTo(0, 4 - 11 * open, width, 0);
      c.bezierCurveTo(width * 0.76, jaw, -width * 0.76, jaw, -width, 0);
      const mouth = c.createLinearGradient(0, 0, 0, jaw);
      mouth.addColorStop(0, '#25161a');
      mouth.addColorStop(0.72, '#672b37');
      mouth.addColorStop(1, '#aa5162');
      c.fillStyle = mouth;
      c.fill();
      c.save();
      c.clip();
      oval(c, 0, jaw * 0.68, width * 0.69, jaw * 0.31, '#ce6874');
      if (open > 0.4)
        for (const sign of [-1, 1]) {
          c.fillStyle = '#fff4dc';
          c.beginPath();
          c.moveTo(sign * width * 0.9, -3);
          c.quadraticCurveTo(sign * width * 0.79, 6 + 2 * yawn, sign * width * 0.56, 6 + 2 * yawn);
          c.lineTo(sign * width * 0.51, -2);
          c.fill();
        }
      c.restore();
      if (lick > 0.01) {
        c.rotate(lick * (0.42 + 0.31 * sin(t * 7)));
        c.scale(1, lick);
        const tongue = c.createLinearGradient(0, 0, 0, 26);
        tongue.addColorStop(0, '#ae4f64');
        tongue.addColorStop(1, '#ffabb3');
        c.fillStyle = tongue;
        c.beginPath();
        c.moveTo(-10, 0);
        c.bezierCurveTo(-14, 32, 10, 35, 10, 0);
        c.fill();
        c.strokeStyle = '#bc6570';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(0, 1);
        c.lineTo(0, 14);
        c.stroke();
      }
      c.restore();
    }
  }

  // Depth, cheek, jaw and ear weights are constant for every pose and both cats.
  function vertex(u, v) {
    const x = u - 128,
      y = v - 134;
    const nose = exp(-((x / 29) ** 2 + ((y - 49) / 21) ** 2));
    const muzzle = exp(-((x / 56) ** 2 + ((y - 49) / 45) ** 2));
    const depth = 74 * exp(-0.84 * ((x / 92) ** 2 + (y / 97) ** 2)) + 33 * muzzle + 17 * nose - 14;
    const cheek = exp(-(((Math.abs(x) - 58) / 39) ** 2 + ((y - 44) / 32) ** 2));
    return {
      u,
      v,
      x,
      y,
      depth,
      nose,
      cheek,
      ear: ease((94 - v) / 53) * ease((Math.abs(x) - 28) / 42),
      jaw: ease((v - 194) / 32) * exp(-((x / 59) ** 2)),
    };
  }
  const cols = [0, 27, 56, 84, 107, 128, 149, 172, 200, 229, 256];
  const rows = [0, 37, 66, 94, 121, 150, 171, 187, 200, 224, 256];
  const mesh = rows.map((y) => cols.map((x) => vertex(x, y)));
  function project(p, rot) {
    const side = Math.sign(p.x);
    const angle = side < 0 ? rot.left : rot.right;
    const ex = p.x - side * 71,
      ey = p.y + 58;
    const x = p.x + p.ear * (ex * (cos(angle) - 1) - ey * sin(angle)) + side * p.cheek * rot.puff;
    const y = p.y + p.ear * (ex * sin(angle) + ey * (cos(angle) - 1)) + p.jaw * rot.jaw + p.nose * rot.sniff;
    const z = p.depth + p.cheek * rot.puff - p.ear * rot.fold;
    p.px = 152 + x * rot.cy + z * rot.sy;
    p.py = 158 + y * rot.cx + (z * rot.cy - x * rot.sy) * rot.sx;
    return p;
  }
  function triangle(a, b, d) {
    // Each triangle has a horizontal and a vertical leg in portrait space.
    const sx = (b.px - a.px) / (b.u - a.u),
      sy = (b.py - a.py) / (b.u - a.u);
    const tx = (d.px - a.px) / (d.v - a.v),
      ty = (d.py - a.py) / (d.v - a.v);
    const mx = (a.px + b.px + d.px) / 3,
      my = (a.py + b.py + d.py) / 3;
    pose.save();
    pose.beginPath();
    // A slight overlap closes the subpixel cracks between neighbouring clips.
    for (const p of [a, b, d]) pose.lineTo(p.px + 0.1 * (p.px - mx), p.py + 0.1 * (p.py - my));
    pose.closePath();
    pose.clip();
    pose.setTransform(sx, sy, tx, ty, a.px - a.u * sx - a.v * tx, a.py - a.u * sy - a.v * ty);
    const x = Math.min(a.u, b.u) - 4,
      y = Math.min(a.v, d.v) - 4;
    const w = Math.abs(a.u - b.u) + 8,
      h = Math.abs(a.v - d.v) + 8;
    pose.drawImage(skin.canvas, x, y, w, h, x, y, w, h);
    pose.restore();
  }
  function head(c, x, y, size, options) {
    if (!face.naturalWidth) return;
    const o = { shut: 0, focus: 0, fold: 0, gold: 0, lick: 0, yawn: 0, puff: 0, sniff: 0, ...options };
    const { t, ear, dead, lookX, lookY, tilt, alarm, open, after, fold } = o;
    const stunned = !o.reduced && after >= 0 && after < 0.57 && (dead === 'wall' || dead === 'block');
    // Both faces yield in a head-to-head collision.
    const squash = (o.impact ?? 0) * (dead === 'head' ? 0.55 : 1);
    const yaw = (o.yaw ?? lookX * 0.32) * (1 - 0.7 * squash);
    const pitch = (o.pitch ?? lookY * 0.16) - o.yawn * 0.25 + o.shut * 0.06;
    function pivot(side) {
      const beat = (t + (side < 0 ? 0 : 2.42)) % 5.1;
      return (
        -side *
        (0.042 * sin(t * 2.2 + side) +
          ear * 0.24 -
          0.15 * alarm -
          fold * 0.48 +
          0.29 * pulse(beat, 0.48, 0.57, 0.79) -
          0.11 * pulse(beat, 0.76, 0.86, 1.07) -
          side * lookX * 0.1)
      );
    }
    const rot = {
      cy: cos(yaw),
      sy: sin(yaw),
      cx: cos(pitch),
      sx: sin(pitch),
      left: pivot(-1),
      right: pivot(1),
      puff: o.puff * 9,
      jaw: open * 10 + o.yawn * 17,
      sniff: o.sniff * 2.4 * sin(t * 28) + squash * 5,
      fold: fold * 16,
    };
    expression(skin, o);
    pose.clearRect(0, 0, 304, 304);
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < cols.length; i++) {
        const p = project(mesh[j][i], rot);
        if (!i || !j) continue;
        const a = mesh[j - 1][i - 1],
          b = mesh[j - 1][i],
          d = mesh[j][i - 1];
        triangle(a, b, d);
        triangle(p, d, b);
      }
    }
    pose.lineWidth = 1.05;
    pose.strokeStyle = '#fff3d9aa';
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const root = project(vertex(129 + side * (32 + i * 2), 184 + i * 4), rot);
        const sway =
          sin(t * 4 + i * 0.89 + side) * 3.2 + open * 9 + lookY * 4 + fold * 12 + o.sniff * 3 * sin(t * 27);
        pose.beginPath();
        pose.moveTo(root.px, root.py);
        pose.quadraticCurveTo(
          root.px + side * 42,
          root.py - 10 + i * 3,
          root.px + side * (87 - i * 5 - fold * 11),
          root.py - 7 + i * 9 + sway
        );
        pose.stroke();
      }
    c.save();
    c.translate(x, y);
    c.rotate(tilt + (stunned ? 0.16 * sin(after * 23) * (1 - ease(after / 0.57)) : dead === 'self' ? 0.14 : 0));
    const flatX = o.horizontal ? -0.31 : 0.19,
      flatY = o.horizontal ? 0.19 : -0.31;
    c.scale((size / 256) * (1 + squash * flatX), (size / 256) * (1 + squash * flatY));
    if (o.ginger) c.filter = 'sepia(1) saturate(2.6) hue-rotate(337deg)';
    c.drawImage(pose.canvas, -152, -152);
    c.filter = 'none';
    if (stunned)
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        TedArt.star(c, 92 * cos(a), -114 + 21 * sin(a), 18, '#ffda56');
      }
    c.restore();
  }
  window.TedPortrait = { head, face };
})();
