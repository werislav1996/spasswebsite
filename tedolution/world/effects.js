// Soft particles remain in one dynamic instance buffer per blend mode.
const T = THREE;
function falloff(smoke = false) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const ctx = c.getContext('2d');
  function spot(x, y, r) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, smoke ? '#ffffff92' : 'white');
    g.addColorStop(0.34, smoke ? '#ffffff76' : '#ffffff75');
    g.addColorStop(1, '#fff0');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (smoke) {
    for (let i = 0; i < 15; i++)
      spot(48 + Math.sin(i * 18) * 20, 48 + Math.cos(i * 28) * 18, 15 + 10 * Math.cos(i));
  } else spot(48, 48, 48);
  return new T.CanvasTexture(c);
}
export function effects(root, level, rand) {
  const plumes = [],
    fixes = [],
    lights = [];
  const warm = new T.Color(),
    o = new T.Object3D();
  const fireMap = falloff(),
    smokeMap = falloff(true);
  const make = (smoke, max) => {
    const mat = new T.MeshBasicMaterial({
      map: smoke ? smokeMap : fireMap,
      transparent: true,
      depthWrite: false,
      fog: smoke,
      side: T.DoubleSide,
      blending: smoke ? T.NormalBlending : T.AdditiveBlending,
      opacity: smoke ? 0.54 : 1,
    });
    const obj = new T.InstancedMesh(new T.PlaneGeometry(), mat, max);
    obj.frustumCulled = false;
    obj.renderOrder = smoke ? 1003 : 1005;
    obj.count = 0;
    root.add(obj);
    return obj;
  };
  const haze = make(true, 384),
    flame = make(false, 1024);
  function fire(x, y, z, s = 1, steam = false) {
    plumes.push({ x, y, z, s, steam, seed: rand() * 8 });
    if (!steam && Math.abs(x) < 16 && level > 0 && lights.length < (level === 3 ? 2 : 1)) {
      const point = new T.PointLight(0xff6529, 0, 7 * s);
      point.position.set(x, y + 1, z + 0.9 * s);
      lights.push({ point, s });
      root.add(point);
    }
  }
  function glow(x, y, z, w, h, color, intensity = 1, pitch = 0) {
    fixes.push([x, y, z, w, h, color, intensity, pitch]);
  }
  function item(set, x, y, z, w, h, color, k = 1, pitch = 0, roll = 0, yaw = 0) {
    if (set.count >= set.instanceMatrix.count) return;
    o.position.set(x, y, z);
    o.rotation.set(pitch, yaw, roll);
    o.scale.set(w, h, 1);
    o.updateMatrix();
    set.setMatrixAt(set.count, o.matrix);
    set.setColorAt(set.count++, warm.set(color).multiplyScalar(k));
  }
  function update(t) {
    haze.count = flame.count = 0;
    for (const { point, s } of lights)
      point.intensity = s * 25 * (1 + 0.13 * Math.sin(t * 14) + 0.11 * Math.cos(t * 23));
    for (const args of fixes) item(flame, ...args);
    for (const { x, y, z, s, seed, steam } of plumes) {
      const clock = t + seed;
      const count = 4 + 2 * level;
      for (let i = 0; i < count; i++) {
        const u = (i / count + clock * (steam ? 0.33 : 0.125)) % 1;
        const phase = i * 26.18 + seed;
        const offset = Math.sin(phase + u) * 0.55 * s;
        const size = s * (2.1 + 3.8 * u);
        item(
          haze,
          x + offset + u * u * s * 3.5,
          y + (0.78 + u * 8.2) * s,
          z + Math.sin(phase) * s * 0.57,
          size,
          size * 1.3,
          steam ? 0x9aabbf : 0x221d22,
          0.75 + u,
          0,
          phase + u,
          Math.cos(i) * 0.65
        );
      }
      if (steam) continue;
      const f = 1 + Math.sin(17 * clock) * 0.095 + 0.055 * Math.sin(7.39 * clock);
      item(flame, x, y + 0.63 * s, z + 0.51 * s, 6.4 * s, 5.7 * s, 0xff4404, 0.96 * f);
      item(flame, x, 0.042, z, 11 * s, 8 * s, 0xff6600, 0.78 * f, -Math.PI / 2);
      for (let i = 0; i < 5 + level * 2; i++) {
        const a = i * 21.45 + seed;
        const u = (i * 0.172 + clock * 0.98) % 1;
        const rise = (0.14 + u * 1.36) * s;
        const l = s * (1.32 - u);
        item(
          flame,
          x + s * (0.63 * Math.sin(a) + u * 0.28),
          y + rise,
          z + 0.76 * s * Math.cos(a),
          l,
          l * (2.1 + Math.sin(a) * 0.64),
          u < 0.36 ? 0xffd349 : 0xff5008,
          2.4 * (1 - u),
          0,
          -u * 0.76,
          a * 0.42
        );
        const e = (clock * 0.46 + i * 0.37) % 1;
        item(
          flame,
          x + s * (Math.sin(a + e * 5) + e),
          y + (0.35 + e * 3.5) * s,
          z + 0.77 * s * Math.cos(a),
          0.056 * s,
          0.16 * s,
          0xff8522,
          4,
          0,
          e * 0.43
        );
      }
    }
    for (const set of [haze, flame]) {
      set.instanceMatrix.needsUpdate = true;
      if (set.instanceColor) set.instanceColor.needsUpdate = true;
    }
  }
  return {
    fire,
    glow,
    update,
    dispose() {
      fireMap.dispose();
      smokeMap.dispose();
    },
  };
}

// Orthographic ground occlusion and baked soft pools under static objects.
export function bakeGround(deck, obstacles, width, depth, z, chapter) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 1024;
  const ctx = c.getContext('2d'),
    xScale = c.width / width,
    zScale = c.height / depth;
  ctx.scale(xScale, zScale);
  ctx.translate(width / 2, depth / 2 - z);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-width / 2, z - depth / 2, width, depth);
  for (const o of obstacles) {
    ctx.fillStyle = '#1b1b1b';
    ctx.shadowBlur = 16;
    ctx.shadowColor = '#080808';
    ctx.fillRect(o.x - o.w / 2, o.z - o.d / 2, o.w, o.d);
    ctx.fillStyle = '#545454';
    ctx.beginPath();
    const x = o.x - o.w / 2,
      z0 = o.z - o.d / 2;
    const dx = 0.65 * o.h,
      dz = 0.54 * o.h;
    ctx.moveTo(x, z0);
    ctx.lineTo(x + o.w, z0);
    ctx.lineTo(x + o.w + dx, z0 + dz);
    ctx.lineTo(x + o.w + dx, z0 + o.d + dz);
    ctx.lineTo(x + dx, z0 + o.d + dz);
    ctx.lineTo(x, z0 + o.d);
    ctx.closePath();
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  if (chapter !== -1) {
    for (let i = 0; i < 20; i++) {
      ctx.save();
      ctx.translate(0, -i * 6);
      ctx.rotate(0.35);
      ctx.fillStyle = 'rgba(30,30,30,' + (i % 5 === 0 ? 0.24 : 0.07) + ')';
      ctx.fillRect(-width, -1, width * 2, i % 5 === 0 ? 4 : 1);
      ctx.restore();
    }
  }
  const grad = ctx.createLinearGradient(-width / 2, 0, width / 2, 0);
  grad.addColorStop(0, '#0009');
  grad.addColorStop(0.39, '#0000');
  grad.addColorStop(0.65, '#0000');
  grad.addColorStop(1, '#0009');
  ctx.fillStyle = grad;
  ctx.fillRect(-width / 2, z - depth / 2, width, depth);
  deck.material.aoMap = new T.CanvasTexture(c);
  deck.material.aoMapIntensity = 0.93;
  // The red channel packs baked sunlight visibility as well as contact occlusion.
  deck.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <aomap_fragment>',
      `
      #include <aomap_fragment>
      reflectedLight.directDiffuse *= ambientOcclusion;
      reflectedLight.directSpecular *= ambientOcclusion;
    `
    );
  };
  return deck.material.aoMap;
}
