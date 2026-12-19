/* Articulated blue-grey shorthair. All poses use the same shoulders, hips and muzzle. */
(() => {
  const Z = globalThis.Zoomies;
  const { sin, cos, abs, min, max, PI } = Math;
  const ink = '#121638';
  const coats = [
    ['#777889', '#d4d3db', '#393853'],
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
  const { clamp } = Z;
  const mix = (a, b, k) => a + (b - a) * k;
  function ease(x) {
    const f = clamp(x, 0, 1);
    return f * f * (3 - 2 * f);
  }
  const pulse = (t, start, end, fade) => ease((t - start) / fade) * ease((end - t) / fade);
  // Surface-normal speed drives the same response in the limbs, dust and sound.
  const impactWeight = (speed = 0) => ease((speed - 40) / 820);
  const flex = (t, peak, end) => ease(t / peak) * ease((end - t) / (end - peak));
  const parts = [];
  const heads = [];
  const ears = [];
  const rim = '#b2edff';
  const tau = 2 * PI;

  // Small reusable pieces, never a new whole cat per frame. No pixel readback,
  // so local file launches and HTTP use exactly the same portrait.
  function tile(w, h, draw) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    // Each source is drawn once and sampled many times by the stage. Keep
    // these small sources CPU-backed instead of allocating a GPU surface per joint.
    const c = el.getContext('2d', { willReadFrequently: true });
    c.lineJoin = c.lineCap = 'round';
    c.imageSmoothingQuality = 'high';
    draw(c);
    return el;
  }
  function edge(c, path, width, color) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  function wash(c, x, y, u, v, colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function prepareTed() {
    const { gesichter: sheet, fell } = Z.pictures;
    if (!sheet.naturalWidth || heads.length) return;
    // TEDOOM's six 512px cells already contain Ted's actual asymmetry.
    // The cut follows the brow below both ear roots. Ears pivot behind it.
    const skull = new Path2D(
      'M68 171 Q81 98 166 85 Q260 66 357 84 Q440 97 444 175 ' +
        'C494 245 478 345 428 403 Q364 484 255 488 Q146 485 82 405 C28 341 17 247 68 171Z',
    );
    const left = new Path2D('M76 198 C66 150 26 47 77 30 C104 20 172 76 196 106 L175 198Z');
    const right = new Path2D('M310 108 C364 68 426 -14 452 40 Q469 82 431 195 L345 194Z');
    function piece(frame, path, isEar) {
      return tile(192, 192, (c) => {
        c.scale(0.375, 0.375);
        // Only the exposed silhouette gets a keyline. Leave the joins at the
        // ears and nape open, so the fur runs through into the next piece.
        const outline = isEar
          ? path
          : new Path2D(
              'M162 85 Q260 66 358 84 ' +
                'M444 175 C494 245 478 345 428 403 Q364 484 255 488 Q183 487 136 451 M46 230 Q49 199 68 171',
            );
        edge(c, outline, 34, ink);
        edge(c, outline, 13, '#c3d9ff');
        c.clip(path);
        c.fillStyle = '#605e6b';
        c.fillRect(0, 0, 512, 512);
        c.drawImage(sheet, (frame % 3) * 512, Math.floor(frame / 3) * 512, 512, 512, 0, 0, 512, 512);
        c.fillStyle = wash(c, 0, 30, 0, 490, ['#abceff38', '#8894c00c', '#48599525']);
        c.fillRect(0, 0, 512, 512);
        if (!isEar) {
          edge(c, new Path2D('M461 218 Q499 359 367 455'), 12, '#ffefd88c');
          c.fillStyle = wash(c, 26, 0, 155, 0, ['#454968a3', '#59536600']);
          c.fillRect(0, 0, 160, 512);
        }
      });
    }
    for (let frame = 0; frame < 6; frame++) heads.push(piece(frame, skull, false));
    ears.push(piece(0, left, true), piece(0, right, true));
    for (const [i, [fur, light, shadow]] of coats.entries()) {
      function plush(shape, crop, inner = false) {
        return tile(192, 120, (c) => {
          c.scale(1.5, 1.5);
          const path = new Path2D(shape);
          if (!inner) {
            edge(c, path, 9, ink);
            edge(c, path, 3, rim);
          }
          c.clip(path);
          c.fillStyle = wash(c, 0, 0, 0, 80, [light, fur, shadow, light]);
          c.fillRect(0, 0, 128, 80);
          if (fell.naturalWidth) {
            c.globalAlpha = i ? 0.36 : 0.78;
            c.drawImage(fell, ...crop, 0, 0, 128, 80);
            c.globalAlpha = 1;
          }
          c.fillStyle = wash(c, 10, 0, 21, 77, ['#e0f6ff8c', '#859fe322', '#3b427c0a', '#d9d8e49c']);
          c.fillRect(0, 0, 128, 80);
        });
      }
      const body = plush(
        'M6 40 C6 14 33 3 58 8 Q73 12 96 8 C129 7 133 53 103 66 ' + 'Q80 76 49 69 C24 72 4 62 6 40Z',
        [56, 33, 455, 205],
      );
      const haunch = plush(
        'M9 41 C2 6 54 -8 95 12 C124 23 131 50 110 66 ' + 'C87 82 18 75 9 41Z',
        [391, 80, 193, 129],
        true,
      );
      const foot = plush(
        'M7 41 C8 8 39 3 65 8 C112 6 125 39 119 59 ' + 'Q113 73 56 73 Q2 76 7 41Z',
        [607, 322, 82, 66],
        true,
      );
      // The narrow strip below the sleeping-cat photo is Ted's tail fur.
      const swatch = tile(186, 54, (c) => {
        c.fillStyle = fur;
        c.fillRect(0, 0, 186, 54);
        if (fell.naturalWidth) {
          c.globalAlpha = i ? 0.38 : 0.75;
          c.drawImage(fell, 4, 414, 306, 42, 0, 0, 186, 54);
        }
      });
      const texture = swatch.getContext('2d').createPattern(swatch, 'repeat');
      texture.setTransform(new DOMMatrix().scale(0.28));
      parts.push({ body, haunch, foot, texture });
    }
  }

  function eyes(b, wide, gaze, focus, lift) {
    const { c, oval } = b;
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side < 0 ? -6.55 : 7, side < 0 ? 0 : -0.1);
      c.rotate(-side * (0.24 + 0.11 * focus - 0.16 * wide));
      // Low, sloping inner corners. The lower lid opens first in a fright.
      const w = 3.2 + wide * 0.98,
        h = 2.04 + wide * 2.17 - focus * 0.48;
      c.beginPath();
      c.moveTo(-w, -0.27);
      c.bezierCurveTo(-w, -h * 1.26, w, -h * 1.23, w, -0.25);
      c.bezierCurveTo(w, h * 1.39, -w, h * 1.35, -w, -0.27);
      c.closePath();
      b.fill('#171625', '#171321', 0.95);
      c.clip();
      const x = gaze * 0.75,
        y = lift * 0.52;
      oval(x, y, w - 0.14, h * 1.17, '#847046');
      oval(x, y + 0.52, w - 0.48, h * 0.79, '#beae75');
      oval(x, y, 1.2 + wide * 1.31, h * 0.97, '#0b0b18');
      oval(x - 0.73, y - 0.97 - wide * 0.65, 0.69 + wide * 0.2, 0.67 + wide * 0.2, '#fff');
      if (wide > 0.4) oval(x + 0.95, y + 1, 0.33, 0.34, '#c5f4ff');
      c.restore();
    }
  }
  function accessory(b, id, wind) {
    const { box, line, oval, poly } = b;
    switch (id) {
      case 1:
        oval(-1, -15.6, 12.6, 5.1, '#547568', ink, 1.2, -0.16);
        box(-8.5, -14.1, 20, 2.7, 1.3, '#253a40', ink, 0.84);
        poly([-2, -18, 0, -16, 2, -18, 2, -16, 0, -14, -2, -16], '#ffda79');
        break;
      case 2:
        // Perched on the brow to leave the eyes and their expression visible.
        line([-15, -9, 0, -8, 15, -9], '#f6c260', 1.6);
        for (const d of [-1, 1]) {
          box(d * 6 - 5, -11.8, 10, 6.5, [1, 1, 3, 3], '#16224a', '#fed28a', 0.9);
          line([d * 6 - 2.4, -7, d * 6 + 0.8, -10.4], '#7ae8fc', 1.1);
        }
        break;
      case 3:
        poly([-11, 16, 1, 19, 10, 16, 5, 23, 0, 20, -6, 23], '#f9f7ef', ink, 0.8);
        poly([-2, 19, 2, 19, 1, 22, -4 - wind * 7, 25, -8 - wind * 7, 23, -1, 21], '#f04c65', ink, 0.74);
        break;
      case 4:
        poly([-11, -14, -6, -23, -12, -25, 0, -27, 11, -14], '#fc4458', ink, 1.2);
        oval(-12, -25, 3.5, 3.5, '#fff7eb', ink, 0.85);
        box(-12, -16.3, 24, 4.2, 2.1, '#fff7eb', ink, 0.9);
        break;
      case 5:
        box(-13, -15, 26, 5.5, 2.5, '#f9f8ed', ink, 1);
        for (let i = 0; i < 8; i++) box(-11.5 + i * 2.9, -14.8 + (i % 2) * 2.5, 2.9, 2.7, 0, '#191a31');
        line([-12, -10, 11, -10], '#ff5538', 1.35);
        break;
      case 6:
        Z.burger(b, 0, -12, 0.19);
        break;
    }
  }

  function head(b, x, y, tilt, size, f) {
    const { c, oval, line } = b;
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(size, size);
    if (!heads.length) {
      // The independently loaded cast portrait covers slow atlas downloads.
      Z.face(b, 'ted', 0, 0, 43);
      c.restore();
      return;
    }
    const { t, mood, wide, gaze, flat, blink, mouth, skin, lick, yawn, wind } = f;
    const image = (sprite) => c.drawImage(sprite, -21.5, -20.5, 43, 43);
    for (const d of [-1, 1]) {
      const flick = sin(t * 27 + d) * pulse((t + d * 0.41 + 5) % 4.6, 0.12, 0.52, 0.13);
      c.save();
      c.translate(d * 11.5, -7);
      c.rotate((d < 0 ? -0.89 : 0.57) * flat + 0.19 * flick + f.ear);
      c.translate(-d * 11.5, 7);
      image(ears[d < 0 ? 0 : 1]);
      c.restore();
    }
    image(heads[mood]);
    if (blink > 0 && mood !== 1 && mood !== 5) {
      c.save();
      c.globalAlpha *= blink;
      image(heads[1]);
      c.restore();
    }
    if (mood === 0 || mood === 2 || mood === 4) {
      c.save();
      c.globalAlpha *= (1 - blink) * (wide ? 1 : mood === 0 ? 0.54 : 0.51);
      eyes(b, wide, gaze, mood === 2 || mood === 4 ? 1 : 0, f.lift);
      c.restore();
    }
    if (mouth > 0) {
      const h = mouth * (2.6 + yawn * 1.9);
      oval(0.3, 11.1 + h * 0.32, 1.2 + mouth * 1.8, h, '#401931', '#231526', 0.54);
      oval(0.35, 11.2 + h * 0.87 + lick, 0.85 + mouth, h * 0.43 + lick, '#ef8494');
    }
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const dx = d * (21.3 + i * 1.46) - wind * (d < 0 ? 7 : 4);
        c.beginPath();
        c.moveTo(d * 7, 9 + i * 0.76);
        c.quadraticCurveTo(d * 15, 5 + i * 2, dx, 6 + 4 * i + wind * sin(t * 22 + i));
        b.fill(null, '#fbf2e5e6', 0.53);
      }
    }
    if (skin === 4) {
      for (const d of [-1, 1]) {
        line([d * 12, -10, d * 12, -5], '#fff4ae', 0.94);
        line([d * 10, -7.5, d * 14, -7.5], '#fff4ae', 0.94);
      }
    }
    if (f.outfit) accessory(b, f.outfit, wind);
    c.restore();
  }

  function expression(p, t, skin, scene) {
    const finished = p.finish ? t - (p.finishedAt ?? 0) : -1;
    const idle = p.balance || p.braced || p.finish || scene.scared ? 0 : p.idle || 0;
    const speed = p.finish ? 0 : abs(p.v);
    const wind = ease(speed / 1370);
    const air = !p.rail && !p.finish;
    const panic = t - (p.alarmAt ?? -1);
    const startle = !p.finish && (p.shock || p.balance || p.brake || panic < 0.32 || scene.scared);
    const turbo = !p.finish && (p.zoom || p.bigEyes || speed > 1210);
    const proud = p.finish || (!air && p.flight > 0.68 && t - p.landedAt < 0.61);
    const treat = t - (p.treatAt ?? -1);
    const happy = !startle && !p.hurt && !air && !scene.boss && !turbo && treat < 0.27;
    const wash = p.finish ? pulse(finished, 0.29, 1.03, 0.13) : pulse(idle, 3.55, 5.97, 0.25);
    const lick = (0.5 + 0.5 * sin(t * 14)) * wash;
    const stretch = pulse(idle, 6.02, 7.68, 0.52);
    const curious = pulse(idle, 7.68, 9.06, 0.36);
    const sit = p.finish ? ease((finished - 0.57) / 0.6) : ease((idle - 8.91) / 0.65);
    const yawn = pulse(idle, 9.57, 10.95, 0.44);
    const sleep = ease((idle - 11.06) / 0.78);
    const blink = max(pulse((t + 0.42) % 4.1, 1.34, 1.54, 0.065), pulse(panic, 0.32, 0.54, 0.06));
    const focus = !p.finish && (p.charge || (speed > 190 && speed < 1210 && !air));
    const mood =
      p.hurt && !p.finish
        ? 3
        : startle
          ? 0
          : sleep > 0.29 || yawn
            ? 1
            : wash > 0.34 || (happy && treat > 0.075 && treat < 0.19)
              ? 5
              : scene.boss && !p.finish
                ? 4
                : turbo || happy || proud
                  ? 0
                  : focus
                    ? 2
                    : 0;
    const wide = startle ? 1 : mood === 4 ? 0 : turbo ? 0.88 : air ? 0.49 : 0.52 * curious;
    const gaze =
      p.look ??
      scene.look ??
      (idle > 1.1 && idle < 3.55 ? sin((idle - 1.1) * 3.3) : air ? 0.92 : wind * 0.72);
    return {
      t,
      skin,
      wind,
      idle,
      air,
      speed,
      mood,
      wide,
      gaze,
      sleep,
      sit,
      wash,
      lick,
      yawn,
      stretch,
      proud,
      curious,
      outfit: scene.outfit,
      blink: startle || turbo || p.hurt ? 0 : blink,
      flat: max(scene.boss || p.hurt || scene.scared ? 1 : 0, wind, p.charge ? 0.63 : 0),
      lift: air ? clamp((p.vy || 0) / 500, -1, 1) : happy ? -0.5 : 0,
      ear: air ? clamp((p.vy || 0) / 3300, -0.25, 0.25) : 0,
      mouth: max(yawn, lick, p.exhaust ? 0.55 : 0, turbo || startle ? 0.68 + 0.12 * sin(t * 12) : 0),
    };
  }

  function paw(b, art, x, y, far, pads = false) {
    const { c, oval, line } = b;
    oval(x, y, 5.35, 3.53, '#8694a8', ink, 1.45);
    if (art) c.drawImage(art.foot, x - 5.5, y - 3.7, 11.2, 7.4);
    if (pads) {
      oval(x, y + 0.75, 2.1, 1.42, '#dc95a3');
      for (const j of [-1, 0, 1]) oval(x + j * 2.25, y - 1.3 + abs(j) * 0.39, 0.8, 0.79, '#ffbbc4');
    } else {
      for (const j of [0, 2]) line([x + j, y + 2.9, x + j + 0.37, y + 1.43], '#303047', 0.7);
      line([x - 1.5, y - 2.62, x + 1.9, y - 2.48], '#d2e0ef', 0.85);
    }
    if (far) oval(x, y, 5.2, 3.45, '#11163d6b');
  }

  function tail(b, colors, x, y, tx, ty, curl, wind, texture) {
    const { c, fill } = b;
    const [fur, light, shadow] = colors;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - 15, y - 1 + wind * 4, tx + 8, ty + curl - 5, tx, ty);
    fill(null, ink, 11.6);
    fill(null, rim, 8.6);
    fill(null, shadow, 7.6);
    fill(null, texture || fur, 6.8);
    fill(null, light + '34', 4.9);
  }

  // Distance is measured in world pixels. During stance the foot travels
  // backwards by exactly the same distance that the rider travels forwards.
  function stepPose(phase, speed, scale, front, far) {
    const gallop = ease((speed - 410) / 450);
    const stride = Z.stride(speed);
    const duty = min(0.58, (34 + 15 * gallop) / stride);
    const offset = (front ? Z.frontOffset(speed) : 0) + (far ? mix(0.5, 0.095, gallop) : 0);
    const u = (phase + offset) % 1;
    const swing = clamp((u - duty) / (1 - duty), 0, 1);
    const reach = (stride * duty) / (2 * scale);
    const move = ease(speed / 80);
    const back = front ? 1 : -1;
    return {
      dx:
        (swing
          ? (ease(swing) * 2 - 1) * reach - 4 * gallop * sin(tau * swing)
          : reach - (u * stride) / scale) * move,
      lift: sin(PI * swing) * (6 + 4 * gallop + back * cos(PI * swing)) * move,
    };
  }

  function ted(b, p, t, scale = 1, skin = p.skin, scene = {}) {
    const { c, oval, fill, line } = b;
    const colors = coats[skin] || coats[0],
      art = parts[skin] || parts[0];
    const [fur, light, shadow] = colors;
    const f = expression(p, t, skin, scene);
    const { speed, wind, air, sit, sleep, wash, stretch, proud } = f;
    const s = sit * (1 - sleep),
      running = ease(speed / 180);
    const phase = p.gait ?? (p.steps || 0) / Z.stride(speed);
    const cycle = phase * tau;
    const angle = p.finish ? 0 : p.rail?.edges ? Math.atan2(p.ty, p.tx) : p.angle || 0;
    const braking = !p.finish && p.brake,
      balance = p.balance && !p.finish ? sin(t * 10) : 0;
    const launch = air ? 1 - ease((t - (p.takeoffAt ?? -1)) / 0.126) : 0;
    // A new takeoff releases all four paws immediately. Only the joints move.
    const landed = air || p.finish || p.takeoffAt > p.landedAt ? 1 : t - (p.landedAt ?? -1);
    const impact = landed < 0.205 ? impactWeight(p.impact) : 0;
    const compress = impact * flex(landed, 0.056, 0.175);
    const haunch = impact * flex(landed - 0.022, 0.061, 0.17);
    const settle = impact * flex(landed - 0.045, 0.066, 0.16);
    const pride = proud ? ease(landed / 0.19) : 0;
    const braced = p.braced && !air && !p.finish;
    const blocked = braced ? t - (p.bracedAt ?? -1) : 1;
    const lean = braced ? 0.36 + 0.64 * flex(blocked, 0.064, 0.23) : 0;
    f.ear -= 0.31 * impact * flex(landed - 0.031, 0.058, 0.16) + 0.14 * lean;
    const low = p.finish ? 0 : p.crouch || 0;
    const push = air ? clamp((p.vy || 0) / 640, -1, 1) : 0;
    const pace = air || braking ? 0 : running;
    const extend = pace * (0.5 + 0.5 * cos(cycle * 2 + 0.95));
    const stride = pace * (1.4 + 2.4 * wind) * sin(cycle * 2 - 0.3);
    const breadth = (11.4 + 3.1 * wind + extend * 3 + 3.4 * stretch + (air ? 3 : 0)) * (1 - 0.46 * s);
    const base =
      -22.1 +
      7.9 * low +
      3.6 * launch +
      0.9 * wind +
      (braking ? 2.7 : 0) +
      sin(t * 3.3) * (0.53 + sleep * 0.59) +
      stride * 0.55;
    const hip = -breadth + 3 * s + 2.3 * lean,
      shoulder = breadth + (braking ? 3.8 : 0) + 3.4 * lean;
    const hy = mix(base + sin(cycle) * pace - stretch * 3.8 + s * 10 + 4.8 * haunch, -11.1, sleep);
    const sy = mix(
      base +
        6.3 * compress +
        3.1 * lean -
        sin(cycle) * pace +
        stretch * 9.2 -
        s * 2 -
        balance * 2.3 -
        1.7 * pride -
        (f.idle > 0 ? 0 : 1.4 * launch),
      -10,
      sleep,
    );
    const hx =
      shoulder +
      3.5 +
      wind +
      1.7 * f.gaze -
      sleep * 5 -
      5 * f.curious -
      2.3 * wash +
      (p.charge ? sin(t * 57) : 0);
    const headY = mix(
      sy - 10.6 + 2.1 * wind + 1.6 * low + 2.9 * wash + 2.2 * f.lick - 2.9 * pride - (p.shock ? 4 : 0),
      -16.5 + sin(t * 3.3) * 0.52,
      sleep,
    );
    const tilt =
      (braking ? -0.21 : 0) +
      (p.hurt ? sin(p.hurt * 20) * 0.31 : 0) +
      balance * 0.19 +
      f.curious * -0.32 +
      wash * 0.25 +
      f.gaze * 0.065 +
      push * 0.07 -
      sleep * 0.34;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(angle);
    c.scale(scale * p.face, scale);
    c.lineJoin = c.lineCap = 'round';
    const tuck = p.finish ? 0 : p.curl || 0;
    const wag = braced
      ? scene.reduced
        ? 0
        : 2 * sin(blocked * 25) * (1 - ease(blocked / 0.45))
      : sin(t * (p.charge ? 24 : p.balance ? 13 : 4) + cycle * 0.25);
    const raised = scene.boss || scene.scared || p.balance;
    const tipX = hip - 31 - wind * 12 + 3 * wag + 6 * s + (raised ? 10 : 0);
    const tipY = hy - 14 + wag * 6 + 13 * wind - push * 9 - (raised ? 21 : 0) + 5 * s + 11 * settle;
    if (sit < 1 && !tuck)
      tail(
        b,
        colors,
        hip,
        hy,
        mix(tipX, hip - 12, sit),
        mix(min(-6, tipY), -9, sit),
        5 * sin(t * 5.4) + 6 * s,
        wind,
        art?.texture,
      );

    function leg(front, far) {
      const dir = front ? 1 : -1;
      const x = front ? shoulder : hip,
        y = front ? sy : hy;
      const swing = stepPose(phase, speed, scale, front, far);
      const stance = dir * 12 + (far ? -2.6 : 2.6);
      let px = stance + swing.dx,
        lift = swing.lift * (front ? 0.63 : 1);
      if (air) {
        px = x + dir * ((front ? 24 : 14) - launch * 9 - push * 3) + (far ? -4.2 : 2);
        lift = 1 + (front ? 1.7 - 1.5 * push : 6 + 4 * push) + (far ? 3 : 0);
        if (p.hurt) {
          px += dir * 5;
          lift += far ? 7 : 3;
        }
      } else if (braced) {
        px = front ? (far ? 24 : 30) : stance;
        lift = 0;
      } else if (braking || p.slide) {
        px = x + (front ? 23 : 6) - (far ? 5 : 0);
        lift = 0;
      } else if (p.balance && front) {
        px = x + 9 + balance * 4;
        lift = 8 + (far ? balance : -balance) * 5;
      } else if (front && !far && scene.reach && f.idle < 3.5) {
        px = x + 25 + 3 * sin(9 * t);
        lift = 12 + 4 * sin(9 * t);
      } else {
        px += dir * (stretch * 9 - s * 6);
        px = mix(px, 1 + dir * 10 + (far ? -2 : 2), sleep);
        if (impact) {
          const trailing = front ? 0 : 7 * (1 - ease((landed - 0.012) / 0.052));
          lift = mix(lift, trailing, impact * (1 - ease((landed - 0.064) / 0.07)));
        }
      }
      let py = -3.9 - lift;
      if (front && !air && !braking && !wash && !p.balance && !scene.reach && !sleep)
        py = max(py, min(-3.9, headY + 22));
      // Curved tracks rise under a planted paw on either side of the tangent.
      if (p.rail?.edges && p.rail.edges.length > 1) {
        const q = Z.point(p.rail, p.s + px * scale * p.face);
        py += ((q.y - p.y) * p.tx - (q.x - p.x) * p.ty) / scale;
      }
      if (front && !far && wash) {
        const wipe = ease((sin(t * 7) + 0.32) * 1.4);
        px = mix(px, hx - 1 - 6 * wipe, wash);
        py = mix(py, headY + 15 - 16 * wipe, wash);
      }
      const kneeX = mix(x, px, 0.45) - dir * (4 + 2 * wind),
        kneeY = mix(y, py, 0.56) - (front ? 0 : 1.5);
      if (wind > 0.63 && !air && !far && !scene.reduced && lift > 1)
        line([px - 14, py + 1, px, py], '#e2fbff88', 1.8);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(kneeX, kneeY - 1, kneeX, kneeY);
      c.quadraticCurveTo(mix(kneeX, px, 0.45) + dir * 1.6, py - 3, px, py);
      fill(null, ink, 9.4);
      fill(null, far ? shadow : art?.texture || fur, 6.9);
      if (!far) fill(null, light + '44', 4.4);
      if (!front && !far && art) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(kneeY - y, kneeX - x));
        c.drawImage(art.haunch, -10, -9.3, 24.7, 18.6);
        c.restore();
      }
      paw(b, art, px, py, far, !!(p.hurt || (front && wash > 0.5)));
    }

    // The camera, the global scale and the eyes keep the same size.
    // The hips draw in and the tail wraps around the body before it spins.
    if (tuck) {
      const k = tuck,
        a = scene.reduced ? 0 : Math.atan2(sin(p.spin || 0), cos(p.spin || 0)),
        h = 23.1;
      const height = 33 - 3.5 * wind - 3 * extend;
      const len = Math.hypot(shoulder - hip, sy - hy) + 25;
      const radius = mix(height / 2, 24.7, k);
      const half = mix(len / 2, 25.9, k);
      const cy = mix((hy + sy) * 0.5, -h, k);
      const on = (x, y) => [x * cos(a) - y * sin(a), cy + x * sin(a) + y * cos(a)];
      const arm = (front, far) => {
        const dir = front ? 1 : -1;
        const m = stepPose(phase, speed, scale, front, far);
        const [px, py] = on(dir * (far ? 17 : 10), far ? -8 : 14.4);
        const x = mix(dir * 12 + (far ? -2.6 : 2.6) + m.dx, px, k);
        const y = mix(-3.9 - m.lift * (front ? 0.63 : 1), py, k);
        const base = mix(front ? shoulder : hip, 0, k);
        const start = mix(front ? sy : hy, cy, k);
        c.beginPath();
        c.moveTo(base, start);
        c.quadraticCurveTo(mix(base, x, 0.5) - dir * 5 * (1 - k), mix(start, y, 0.55), x, y);
        fill(null, ink, 9);
        fill(null, far ? shadow : art?.texture || fur, 6.9);
        paw(b, art, x, y, far, k > 0.47);
      };
      arm(false, true);
      arm(true, true);
      c.save();
      c.translate(0, cy);
      c.rotate(a * k + (1 - k) * Math.atan2(sy - hy, shoulder - hip));
      if (art) c.drawImage(art.body, -half, -radius, half * 2, radius * 2);
      else oval(0, 0, half, radius, fur, ink, 1.8);
      c.restore();
      const base = on(-14, -11),
        turn = on(-34, 7),
        end = on(3, 31),
        tip = on(17, 8);
      c.beginPath();
      c.moveTo(mix(hip, base[0], k), mix(hy, base[1], k));
      c.bezierCurveTo(
        mix(hip - 15, turn[0], k),
        mix(hy - 1 + wind * 4, turn[1], k),
        mix(tipX + 8, end[0], k),
        mix(tipY + 5 * sin(t * 5.4) - 5, end[1], k),
        mix(tipX, tip[0], k),
        mix(tipY, tip[1], k),
      );
      fill(null, ink, 11);
      fill(null, rim, 8.6);
      fill(null, shadow, 7.6);
      fill(null, art?.texture || fur, 6.8);
      fill(null, light + '34', 4.9);
      arm(false, false);
      arm(true, false);
      head(
        b,
        mix(hx, 4 + 2.2 * sin(a), k),
        mix(headY, p.passage && f.outfit === 4 ? -20 : -24.2 - 1.3 * cos(a), k),
        mix(tilt, 0.29 * sin(a), k),
        mix(1 - 0.051 * running, 0.949, k),
        f,
      );
      c.restore();
      return;
    }

    leg(false, true);
    leg(true, true);
    c.save();
    c.translate((hip + shoulder) / 2, (hy + sy) / 2);
    c.rotate(Math.atan2(sy - hy, shoulder - hip));
    const length = Math.hypot(shoulder - hip, sy - hy) + 25;
    const height = 33 - 3.5 * wind - 3 * extend - 4.4 * low + 4.2 * s - sleep * 4;
    if (art) c.drawImage(art.body, -length / 2, -height / 2, length, height);
    else oval(0, 0, length * 0.47, height * 0.43, fur, ink, 1.8);
    if (wind > 0.55)
      for (let j = 0; j < 3; j++)
        line([-12 + j * 4, -9.4, -17 + j * 4, -10.3 - 0.7 * sin(19 * t + j)], '#bdd6fcaa', 0.92);
    c.restore();
    leg(false, false);
    if (wash < 0.32) leg(true, false);
    if (sit > 0.54) {
      c.beginPath();
      c.moveTo(hip - 7, hy);
      c.bezierCurveTo(hip - 28, -1, hip + 1, -4, -1 + 12 * sleep, -5.1);
      fill(null, ink, 10.2);
      fill(null, shadow, 8);
      fill(null, art?.texture || fur, 5.8);
      fill(null, light + '42', 3.5);
    }
    if (skin > 0) {
      line([shoulder - 6, sy - 5, shoulder - 6, sy + 5, shoulder + 6, sy + 5], colors[0], 4.5);
      oval(shoulder + 4, sy + 7, 2.7, 2.7, '#ffcf55', ink, 0.9);
    }
    head(b, hx, headY, tilt, 1 - 0.23 * sleep - 0.11 * low - 0.051 * running, f);
    if (wash >= 0.32) leg(true, false);
    c.restore();
    if (f.curious || p.balance || scene.scared)
      b.text(f.curious ? '…?' : '!', p.x, p.y - 62 * scale, 17 * scale, '#ffdc61', 'Display', 'center', 3);
    if (sleep)
      b.text(
        'z Z',
        p.x + p.face * 21 * scale,
        p.y - (42 + sin(t * 3.3) * 4) * scale,
        13 * scale,
        '#fff',
        'Display',
        'center',
        3,
      );
  }
  Object.assign(Z, { brush, ted, prepareTed, stepPose, impactWeight });
})();
