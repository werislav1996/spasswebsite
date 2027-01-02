import { dist, clamp } from './campaign.js';
const T = window.THREE;
export function effects(scene, g) {
  const cloud = document.createElement('canvas');
  cloud.width = cloud.height = 128;
  const ctx = cloud.getContext('2d');
  for (let i = 0; i < 80; i++) {
    const a = Math.random() * Math.PI * 2,
      r = Math.random() * 35,
      x = 64 + Math.cos(a) * r,
      y = 64 + Math.sin(a) * r;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, 27);
    grad.addColorStop(0, '#ffffff64');
    grad.addColorStop(1, '#ffffff00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new T.CanvasTexture(cloud);
  // Narrow luminous tongues with a transparent base avoid circular orange
  // smoke billboards at the foot of each burning truck.
  const flames = document.createElement('canvas');
  flames.width = 128;
  flames.height = 192;
  const fire = flames.getContext('2d');
  for (let j=0; j<42; j++) {
    const x = 64 + Math.sin(j*7.7) * (12+j*.92);
    const y = 175 - (j%5)*4;
    const tip = 16 + Math.abs(x-64)*1.7 + (j*43)%62;
    const curl = Math.cos(j*5.8)*22;
    const shade = fire.createLinearGradient(x,tip,x,188);
    shade.addColorStop(0,'#ff650000');
    shade.addColorStop(.3,'#ff72137a');
    shade.addColorStop(.69,'#ffc040b0');
    shade.addColorStop(.86,'#fff3ab8b');
    shade.addColorStop(1,'#ff610000');
    fire.fillStyle=shade;
    fire.beginPath();
    fire.moveTo(x-9,y+13);
    fire.bezierCurveTo(x-15,y-33,x+curl,tip+38,x+curl+5,tip);
    fire.quadraticCurveTo(x+14,y-32,x+8,y+12);
    fire.fill();
  }
  const flameTex = new T.CanvasTexture(flames);
  flameTex.colorSpace = T.SRGBColorSpace;
  const columns = [];
  for (let i = 0; i < 90; i++) {
    const m = new T.Sprite(
      new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: 0x333435 })
    );
    m.visible = false;
    scene.add(m);
    columns.push(m);
  }
  function smoke(fires, p, t, quality) {
    const sources = fires
      .filter((b) => dist(b, p) < 320)
      .sort((a, b) => dist(a, p) - dist(b, p))
      .slice(0, quality ? 10 : 6);
    let n = 0;
    for (const b of sources)
      for (let j = 0; j < (quality ? 9 : 6); j++) {
        const m = columns[n++],
          u = (t * 0.061 + j / (quality ? 9 : 6) + Math.abs(b.x * 0.31)) % 1;
        const size = (3 + 17 * u) * (1 + 0.22 * Math.sin(b.x * 15 + j)),
          light = j === 0 && !b.disabled;
        m.visible = true;
        m.position.set(
          b.x + u * u * 13 + Math.sin(j * 0.72 + t * 0.33) * u * 4,
          b.y + (light ? 1 : 1.7 + u * 24),
          b.z + u * 4
        );
        m.material.map = light ? flameTex : tex;
        if (light) m.scale.set(2.6 + .23*Math.sin(t*18+b.x), 3 + .62*Math.sin(t*13+b.z), 1);
        else m.scale.setScalar(size);
        m.material.opacity = light ? 0.71 : clamp((1 - u) * 1.63) * 0.8;
        m.material.rotation = light ? -.12 + .075 * Math.sin(b.x+t*4) : t * 0.24 + j * 1.67;
        m.material.color.setHex(light ? 0xffffff : j % 3 ? 0x242a2d : 0x515350);
      }
    while (n < columns.length) columns[n++].visible = false;
  }
  const sprites = [],
    traces = [],
    marks = [],
    handShots = [],
    sun = new T.PointLight(0xffad4e, 0, 17);
  scene.add(sun);
  const profile = [[0,-.03],[.007,-.03],[.007,-.028],[.0058,-.027],[.0067,-.025],
    [.0063,.013],[.0044,.018],[.0044,.029],[.0038,.029],[.0038,.019],[0,.019]];
  const cylinder = new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),10),
    brass = new T.MeshPhongMaterial({color:0xc39350, specular:0xffdfa0, shininess:49});
  const cube = new T.BoxGeometry(),
    mark = new T.SphereGeometry(0.043, 5, 4),
    hole = new T.MeshBasicMaterial({ color: 0x363127 });
  let next = 0,
    index = 0,
    impactId = 0,
    limit = 136;
  for (let j = 0; j < 180; j++) {
    const m = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })),
      b = new T.Mesh(cylinder, brass);
    m.visible = b.visible = false;
    scene.add(m, b);
    sprites.push({ m, b, life: 0 });
  }
  for (let j = 0; j < 56; j++) {
    const m = new T.Mesh(cube, new T.MeshBasicMaterial({ color: 0xffbe61 })),
      b = new T.Mesh(mark, hole);
    scene.add(m, b);
    m.visible = b.visible = false;
    traces.push({ m, life: 0 });
    marks.push(b);
  }
  const scars = [];
  let scar = 0;
  function crater(b) {
    if (scars.length < 20) {
      const disc = new T.Mesh(
        new T.CircleGeometry(1, 18).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({
          map: tex,
          color: 0x33261b,
          depthWrite: false,
          transparent: true,
          opacity: 0.78,
        })
      );
      scene.add(disc);
      scars.push(disc);
    }
    const disc = scars[scar++ % 20];
    disc.position.set(b.x, b.y + 0.043, b.z);
    disc.visible = true;
    disc.scale.set(2.6 + Math.random(), 1, 3.5);
    disc.rotation.y = Math.random() * Math.PI;
  }
  function burst(p, type, n = 1) {
    if (type === 'blast') {
      burst(p, 'spark', Math.min(n, 10));
      sun.position.set(p.x, p.y + 1.9, p.z);
      sun.intensity = 82;
    }
    for (let j = 0; j < n; j++) {
      const b = sprites[next++ % limit],
        fire = type === 'blast' && j < n * 0.46,
        heavy = type === 'case',
        spray = type === 'water' || type === 'foam',
        plume = type === 'plume';
      b.m.visible = b.b.visible = false;
      b.obj = heavy ? b.b : b.m;
      const m = b.obj;
      m.name = type;
      m.visible = true;
      m.position.set(p.x, p.y, p.z);
      const drift = plume ? 1.2 : heavy ? 2 : 4;
      b.dx = heavy ? 2.1 * Math.cos(p.yaw || 0) : plume ? 1 + Math.random() : drift * (Math.random() - 0.5);
      b.dy = heavy
        ? 1.5
        : spray
          ? Math.random() * 13
          : plume
            ? 2.59 + Math.random()
            : 0.45 + Math.random() * 3.7;
      b.dz = heavy ? 2.1 * Math.sin(p.yaw || 0) + (Math.random() - 0.5) : (Math.random() - 0.5) * drift;
      b.gravity = spray || heavy || type === 'spark' ? 10 : 0;
      b.bounces = 0;
      b.heavy = heavy;
      b.flame = type === 'flame';
      b.powder = type === 'powder';
      b.born = g?.s.t || 0;
      if (heavy) m.scale.setScalar(p.scale ?? 1);
      if (type === 'foam') {
        b.dy *= 0.15;
        b.dz += 2;
      }
      b.life = b.full = heavy
        ? 2.6
        : fire
          ? 0.53
          : spray
            ? 1.76
            : plume
              ? 10
              : type === 'smoke'
                ? 1.8
                : type === 'flame'
                  ? 0.76
                  : 2.5;
      b.size = plume
        ? 7
        : fire
          ? 3.85
          : spray
            ? 0.56
            : type === 'dust'
              ? 1.17
              : type === 'flame'
                ? 2.5
                : type === 'smoke'
                  ? 0.52
                  : 3;
      if (type === 'spark') {
        b.size = 0.105;
        b.dy *= 2.4;
        b.full = b.life = 0.64;
      }
      if (type === 'foam') {
        b.size = 0.41;
        b.full = b.life = 0.51;
      }
      if (b.powder) {
        // A small wisp at the bore, separate from smoke at the point of impact.
        // Set the initial size here since the hand pass runs after tick().
        b.size = p.width;
        b.full = b.life = .32;
        b.dx *= .09;
        b.dy = .24 + b.dy * .06;
        b.dz *= .09;
        m.scale.setScalar(b.size * .45);
      }
      if (!heavy) {
        m.material.map = b.flame ? flameTex : tex;
        m.material.color.setHex(
          b.powder ? 0xc6bbb0 : b.flame ? 0xffefe0 : fire || type === 'spark'
            ? 0xff8d26
            : spray
              ? 0xe5eff1
              : type === 'dust'
                ? 0xb89e7d
                : type === 'smoke'
                  ? 0x858780
                  : 0x343533
        );
        m.material.rotation = Math.random() * (b.flame ? .3 : 6.28);
        m.material.opacity = b.powder ? .26 : .8;
      }
    }
  }
  function line(a, b, c, local = false) {
    const q = traces[index++ % traces.length],
      m = q.m;
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    if (d < .001) return;
    let end = 0;
    const p = g?.s.p;
    if (p && d > 2) {
      // A round aimed past the camera may still cross the near plane.
      // Clip only the visual streak, leaving the ballistic ray untouched.
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      const x = p.x - a.x, y = p.y + p.eye - a.y, z = p.z - a.z;
      const u = clamp((x * dx + y * dy + z * dz) / (d * d));
      if (u * d > 2 && Math.hypot(dx * u - x, dy * u - y, dz * u - z) < 1.8)
        end = d * (1 - u) + 1.8;
    }
    const length = Math.min(d-end, 22);
    // Extend back along the real ray. Never draw tracers through the impact surface.
    const f = local ? 1 - length / (2 * d) : (length / 2 + end) / d;
    m.position.set(b.x + (a.x-b.x)*f, b.y + (a.y-b.y)*f, b.z + (a.z-b.z)*f);
    m.lookAt(b.x, b.y, b.z);
    m.material.color.setHex(c);
    const width = local ? .0035 : .025;
    m.scale.set(width, width, length);
    m.visible = true;
    q.life = local ? .046 : .115;
    q.until = (g?.s.t || 0) + q.life;
  }
  // A frame may contain multiple discharges. Keep each case, and detach
  // it only when the slide (or the slower manual bolt) opens.
  function discharge(gun, hit, delay) {
    if (handShots.length >= 8) handShots.shift();
    handShots.push({ gun, hit, delay, at: g.s.t });
  }
  function release(gun, muzzle, port, width, scale) {
    let keep = 0;
    for (const shot of handShots) {
      const age = g.s.t - shot.at;
      if (shot.gun !== gun || age > (shot.delay || 0) + .16) continue;
      if (shot.hit) {
        if (age < .16) {
          line(muzzle, shot.hit, 0xffda93, true);
          burst({ ...muzzle, width }, 'powder');
        }
        shot.hit = null;
      }
      if (shot.delay == null) continue;
      if (age >= shot.delay) burst({ ...port, yaw: g.s.p.yaw, scale }, 'case');
      else handShots[keep++] = shot;
    }
    handShots.length = keep;
  }
  function impact(p, mat) {
    const b = marks[impactId++ % marks.length];
    b.position.set(p.x, p.y, p.z);
    b.visible = true;
    burst(p, mat === 'water' ? 'water' : mat === 'metal' ? 'spark' : 'dust', mat === 'metal' ? 7 : 3);
  }
  function tick(dt, q, world) {
    limit = [70, 106, 136, 180][q];
    sun.intensity *= Math.exp(-dt * 9);
    for (const b of sprites)
      if (b.life > 0) {
        if (g && g.s.t - b.born > b.full) {
          b.obj.visible = false;
          b.life = 0;
          continue;
        }
        b.life -= dt;
        const m = b.obj,
          f = 1 - b.life / b.full;
        m.position.x += dt * b.dx;
        m.position.y += dt * b.dy;
        m.position.z += dt * b.dz;
        b.dy -= dt * b.gravity;
        if (m === b.m) {
          if (b.flame) m.scale.set(b.size*(1-f*.72),b.size*(.95+f*.42),1);
          else m.scale.setScalar(b.size * (0.45 + f * 1.99));
          m.material.opacity = clamp((1 - f) * (b.powder ? .26 : .9));
          m.material.rotation += dt * 0.3;
        } else {
          const floor = world.floor(m.position.x, m.position.z) + 0.014;
          if (m.position.y < floor) {
            m.position.y = floor;
            if (!b.bounces && g && dist(m.position,g.s.p)<7) g.audio.sample('clink',.08,1.42,m.position);
            if (b.bounces++ < 2) {
              b.dy = Math.abs(b.dy) * 0.41;
              b.dx *= 0.51;
              b.dz *= 0.51;
            } else {
              b.gravity = b.dy = b.dx = b.dz = 0;
              m.rotation.x = Math.PI / 2;
            }
          }
          if (b.gravity) m.rotation.x += dt * 16;
        }
        m.visible = b.life > 0;
      }
    for (const b of traces)
      if (b.life > 0) {
        b.life = g ? Math.max(0,b.until-g.s.t) : b.life-dt;
        b.m.visible = b.life > 0;
      }
  }
  function reset() {
    handShots.length = 0;
    scar = 0;
    for (const m of scars) m.visible = false;
    for (const q of [...sprites, ...traces]) {
      q.life = 0;
      q.m.visible = false;
      if (q.b) q.b.visible = false;
    }
    for (const m of marks) m.visible = false;
    sun.intensity = 0;
  }
  return { line, crater, burst, impact, tick, reset, smoke, discharge, handShots, release };
}
