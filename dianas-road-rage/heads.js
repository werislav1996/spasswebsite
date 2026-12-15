'use strict';
// Orthographic ellipsoid renderer. Inverse-rotate each visible surface normal
// into head space and sample the original portrait on the front hemisphere.
// The back is stylised, since the source photos only show the face.
const riderHeads = (() => {
  const size = 144,
    center = size / 2,
    portraits = {},
    frames = new Map();
  const hair = { diana: [87, 58, 56], martin: [115, 73, 43], lara: [79, 43, 33], ted: [87, 87, 99] };
  function surface() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    return canvas;
  }
  for (const id of Object.keys(hair)) {
    const img = new Image();
    img.onload = () => {
      const ctx = surface().getContext('2d');
      ctx.drawImage(img, 0, 0, size, size);
      portraits[id] = ctx.getImageData(0, 0, size, size).data;
    };
    img.src = window.racerPortraits[id];
  }
  function frame(id, turn, helmet = 0, accent = '#fc197d') {
    if (!portraits[id]) return null;
    const step = Math.round(Math.max(-1, Math.min(1, turn)) * 16);
    const key = [id, step, helmet, helmet === 1 || id === 'diana' ? accent : ''].join('/');
    if (frames.has(key)) return frames.get(key);
    const canvas = surface(),
      ctx = canvas.getContext('2d');
    const cat = id === 'ted',
      angle = (step * 2.88) / 16,
      cs = Math.cos(angle),
      sn = Math.sin(angle);
    const rx = cat ? 61 : id === 'martin' ? 50 : 45,
      ry = cat ? 53 : 59,
      rz = cat ? 57 : 52;
    const width = Math.hypot(rx * cs, rz * sn);
    const pixels = ctx.createImageData(size, size),
      dst = pixels.data,
      src = portraits[id];
    const fur = hair[id];
    const paint = parseInt((helmet === 2 ? '#ffd84b' : accent).slice(1), 16);
    const shell = [paint >> 16, (paint >> 8) & 255, paint & 255];
    for (let row = 0; row < size; row++) {
      const y = (row + 0.5 - center) / ry;
      for (let col = 0; col < size; col++) {
        const x = (col + 0.5 - center) / width;
        const depth = 1 - x * x - y * y;
        if (depth < 0) continue;
        const z = Math.sqrt(depth),
          u = (x * rx * cs + z * rz * sn) / width,
          front = (x * rz * sn - z * rx * cs) / width;
        const idx = (row * size + col) * 4;
        let rgb = fur,
          light = 0.77 - 0.19 * x - 0.28 * y + 0.25 * z;
        const textureX = Math.floor((0.5 - u * 0.47) * size),
          textureY = Math.floor((0.5 + y * 0.46) * size);
        const tex = (textureY * size + textureX) * 4;
        const temple = (cat ? 0.38 : id === 'martin' ? 0.52 : 0.46) * Math.sqrt(1 - y * y);
        const opening = helmet ? front > 0.57 && y > -0.7 && y < 0.81 : front > temple;
        if (front > 0.04 && opening && src[tex + 3] > 95) {
          light = 0.85 + 0.19 * z - 0.09 * x;
          dst[idx] = src[tex] * light;
          dst[idx + 1] = src[tex + 1] * light;
          dst[idx + 2] = src[tex + 2] * light;
        } else {
          if (helmet) {
            rgb = Math.abs(u) < 0.09 || (front < 0 && y > 0.47 && y < 0.58) ? [255, 245, 208] : shell;
            if (y > 0.85 || (front > 0.46 && y > -0.78 && y < 0.86)) rgb = [34, 21, 55];
            if (y < -0.45 && y > -0.61 && x < 0.16) light += 0.46;
          } else {
            const strand = Math.atan2(u, front) + 0.38 * y * y;
            light += 0.1 * Math.cos(strand * 23) + 0.07 * Math.sin(strand * 49 + y * 4);
            if (cat) light += 0.19 * Math.cos(strand * 10 + y * 3);
            if (y < -0.15 && y > -0.31 - 0.2 * x * x) light += 0.18;
          }
          dst[idx] = rgb[0] * light;
          dst[idx + 1] = rgb[1] * light;
          dst[idx + 2] = rgb[2] * light;
        }
        if (depth < 0.06) {
          dst[idx] = 29;
          dst[idx + 1] = 16;
          dst[idx + 2] = 42;
        }
        dst[idx + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    if (cat && !helmet) {
      for (const side of [-1, 1]) {
        if (Math.abs(cs) < 0.38 && sn * side < 0) continue;
        const earX = center + side * 37 * cs + sn * 7;
        ctx.fillStyle = '#251d32';
        ctx.beginPath();
        ctx.moveTo(earX - 18, 39);
        ctx.lineTo(earX + side * cs * 10, 6);
        ctx.lineTo(earX + 18, 39);
        ctx.fill();
        ctx.fillStyle = cs < 0 ? '#ce8990' : '#605b68';
        ctx.beginPath();
        ctx.moveTo(earX - 11, 36);
        ctx.lineTo(earX + side * cs * 8, 15);
        ctx.lineTo(earX + 11, 36);
        ctx.fill();
      }
    }
    if (id === 'diana' && !helmet && cs > -0.35) {
      const x = center - sn * 48;
      ctx.fillStyle = '#29182b';
      ctx.beginPath();
      ctx.ellipse(x, 62, 20, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#66433b';
      ctx.beginPath();
      ctx.ellipse(x - 2, 59, 15, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a47157';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x - 2, 60, 10, 3.4, 5.6);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(x - 14, 75, 28, 5);
    }
    if (frames.size >= 160) frames.delete(frames.keys().next().value);
    frames.set(key, canvas);
    return canvas;
  }
  return { frame };
})();
