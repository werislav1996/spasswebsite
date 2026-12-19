// The road uses the simulation's metres and lane centres. The local origin travels
// with the rider, so depth precision and segment seams stay stable on endless runs.
(() => {
  const T = window.THREE;
  if (!T) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = 2 * Math.PI,
    laneSize = 3.68;
  const scene = new T.Scene(),
    view = new T.PerspectiveCamera(50, 1, 0.12, 260),
    mirror = new T.PerspectiveCamera(32, 3, 0.18, 96);
  const ambient = new T.HemisphereLight(0xfff3fb, 0xad95db, 1.75);
  const sun = new T.DirectionalLight(0xffe2b7, 2.2);
  sun.position.set(65, 88, 40);
  const rim = new T.DirectionalLight(0x67f6ff, 1.55);
  rim.position.set(-22, 28, -38);
  scene.add(ambient, sun, rim);
  scene.fog = new T.Fog(0xff99ac, 45, 155);
  const off = document.createElement('canvas');
  let renderer,
    failed = false,
    split = false,
    hero,
    peer,
    night,
    region,
    density,
    boost,
    worldTime;
  const m = new T.Matrix4(),
    origin = new T.Matrix4(),
    pose = new T.Object3D();
  const colors = new Map(),
    pools = [],
    decals = new Map(),
    textures = new Map(),
    usedLabels = [];
  const freshColor = (v) => {
    if (!colors.has(v)) colors.set(v, new T.Color(v));
    return colors.get(v);
  };
  const white = '#fff8df',
    ink3 = '#141129',
    tire = '#100c20',
    silver = '#afbada',
    pink = '#ff227e',
    ice = '#62f5ff',
    yellow = '#ffdc54';
  const flat = new T.MeshBasicMaterial(),
    lit = new T.MeshLambertMaterial({ flatShading: true });
  function pool(geometry, material, cap) {
    const batch = new T.InstancedMesh(geometry, material, cap);
    batch.count = 0;
    batch.frustumCulled = false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.setColorAt(0, freshColor(white));
    batch.instanceColor.setUsage(T.DynamicDrawUsage);
    scene.add(batch);
    pools.push(batch);
    return batch;
  }
  const cube = new T.BoxGeometry(),
    base = pool(cube, lit, 2900),
    neon = pool(cube, flat, 1900);
  const cylinder = pool(new T.CylinderGeometry(0.5, 0.5, 1, 12), lit, 480);
  const cone = pool(new T.ConeGeometry(0.5, 1, 6), lit, 290);
  const sphere = pool(new T.SphereGeometry(0.5, 12, 8), lit, 130);
  const bevel = pool(new T.CylinderGeometry(0.36, 0.5, 1, 4, 1, false, Math.PI / 4), lit, 260);
  const flatPlane = pool(new T.PlaneGeometry(), new T.MeshBasicMaterial({ side: T.DoubleSide }), 2600);
  const shadow = pool(
    new T.CircleGeometry(0.5, 14),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.56, depthWrite: false }),
    75,
  );
  const up = new T.Vector3(0, 1, 0),
    u = new T.Vector3(),
    v = new T.Vector3(),
    axis = new T.Vector3();
  function setOrigin(x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0) {
    pose.position.set(x, y, z);
    pose.rotation.set(pitch, yaw, roll, 'YXZ');
    pose.scale.set(1, 1, 1);
    pose.updateMatrix();
    origin.copy(pose.matrix);
  }
  function put(batch, color) {
    if (batch.count >= batch.instanceMatrix.count) return;
    pose.updateMatrix();
    m.multiplyMatrices(origin, pose.matrix);
    batch.setMatrixAt(batch.count, m);
    batch.setColorAt(batch.count++, freshColor(color));
  }
  function part(type, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0) {
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    pose.rotation.set(rx, ry, rz, 'YXZ');
    put(type, col);
  }
  function box(x, y, z, w, h, d, color, rx, ry, rz) {
    part(base, x, y, z, w, h, d, color, rx, ry, rz);
  }
  function light(x, y, z, w, h, d, color, rx, ry, rz) {
    part(neon, x, y, z, w, h, d, color, rx, ry, rz);
  }
  function rod(x, y, z, xx, yy, zz, width, col, material = cylinder) {
    u.set(x, y, z);
    v.set(xx, yy, zz);
    axis.subVectors(v, u);
    pose.position.lerpVectors(u, v, 0.5);
    pose.scale.set(width, axis.length(), width);
    pose.quaternion.setFromUnitVectors(up, axis.normalize());
    put(material, col);
  }
  function disc(x, y, z, w, d, col) {
    part(shadow, x, y, z, w, d, 1, col, -Math.PI / 2);
  }
  function plate(key, x, y, z, w, h, rx = 0, ry = 0, rz = 0) {
    let entry = decals.get(key);
    if (!entry) return;
    part(entry, x, y, z, w, h, 1, '#ffffff', rx, ry, rz);
  }
  function decal(key, map, limit = 10) {
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 2;
    const mat = new T.MeshBasicMaterial({ map, alphaTest: 0.35, side: T.DoubleSide });
    decals.set(key, pool(new T.PlaneGeometry(), mat, limit));
    textures.set(key, map);
  }
  for (const [key, url] of Object.entries(window.racerPortraits || {})) {
    const im = new Image();
    im.onload = () => {
      const tex = new T.Texture(im);
      tex.needsUpdate = true;
      decal(key, tex);
    };
    im.src = url;
  }
  // Each actor reuses one texture. Only upload when the quantised pose changes.
  function headKey(id, turn, helmet, tint, slot) {
    const image = riderHeads.frame(id, turn, helmet, tint);
    if (!image) return id;
    const key = 'head-' + slot + '-' + id;
    const tex = textures.get(key);
    if (!tex) decal(key, new T.CanvasTexture(image));
    else if (tex.image !== image) {
      tex.image = image;
      tex.needsUpdate = true;
    }
    return key;
  }
  function signTexture(key, text, bg, fg, aspect = 3) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = Math.floor(384 / aspect);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(7, 7, 370, canvas.height - 14);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 ' + Math.floor(canvas.height * 0.58) + 'px Arial';
    ctx.fillText(text, 192, canvas.height * 0.53, 340);
    if (textures.has(key)) {
      const tex = textures.get(key);
      tex.image = canvas;
      tex.needsUpdate = true;
    } else decal(key, new T.CanvasTexture(canvas), 24);
  }
  const graphicSigns = ['ZÜRICH', 'BERN', 'GOTTHARD', 'LUZERN', 'EMMENTAL', 'LUGANO', 'BASEL', 'FINALE'];
  graphicSigns.forEach((n, i) => signTexture('city' + i, '↑ ' + n, '#086849', '#ffffff', 3.55));
  for (const [id, label, bg, fg] of [
    ['ch', 'CH', white, '#152435'],
    ['bus', 'POSTAUTO', ink3, yellow],
    ['cow', 'KÄSE', yellow, ink3],
    ['burger', 'BURGER', '#ed1652', white],
    ['food', 'TED’S', ice, ink3],
    ['service', 'PANNENHILFE', '#f15a1d', white],
    ['danger', '!  !  !', '#f15a1d', white],
    ['end', 'ZIEL', '#db0a66', white],
    ['start', 'START', '#1469a8', white],
    ['pass', '↖ PASS', '#126448', white],
    ['bore', 'TUNNEL ↗', '#164b9c', white],
    ['jump', '▲ ▲ ▲', '#ffd839', ink3],
    ['shortcut', 'TURBO', '#38ecff', ink3],
    ['repair', '+  SERVICE', '#05764d', white],
    ['zurich', '4  BELLEVUE', ink3, yellow],
    ['basel', '8  BASEL', ink3, yellow],
  ])
    signTexture(id, label, bg, fg);
  let lastPlate;
  const vec = new T.Vector3();
  function tag(text, x, y, z, fg = white, bg = '#130e27ef', size = 1) {
    if (!text) return;
    vec.set(x, y, z).applyMatrix4(origin);
    if (vec.z > 4 || vec.z < -140) return;
    usedLabels.push([text, vec.x, vec.y, vec.z, fg, bg, size]);
  }
  function drawLabels() {
    for (const [txt, x, y, z, col, bg, scale] of usedLabels) {
      vec.set(x, y, z).project(view);
      if (vec.z > 1 || vec.z < 0 || Math.abs(vec.x) > 1.1) continue;
      const px = W * (0.5 + vec.x * 0.5),
        py = H * (0.5 - vec.y * 0.5);
      const sz = Math.max(13, Math.min(28, H * 0.036, 165 / Math.sqrt(Math.max(1, -z + 8)))) * scale;
      c.font = sz + 'px Club,Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const width = c.measureText(txt).width + sz * 0.72;
      rect(px - width / 2, py - sz * 0.65, width, sz * 1.25, bg);
      poly(bg, px - 4, py + sz * 0.6, px + 4, py + sz * 0.6, px, py + sz * 0.9);
      c.fillStyle = col;
      c.fillText(txt, px, py + 1);
    }
  }
  // Geometry is measured relative to the rider’s tangent, including slopes.
  let roadFrame;
  function along(d,x=0,y=0) {
    const at=roadFrame(d,x/laneSize);
    setOrigin(at.x+x,at.y+y,-d,at.yaw,at.pitch);
  }
  const inTunnel = z => raceRoad.tube(hero,z);
  function passSection(z,d,j,verge) {
    for (const side of [-1,1]) {
      if (raceRoad.forkAt(hero,hero.z) && raceRoad.tube(hero,z,1) && raceRoad.side(hero.x)!==side) continue;
      const a=roadFrame(d,side), b=roadFrame(d+5,side);
      const len=Math.hypot(b.x-a.x,5,b.y-a.y)+.16;
      const inside=raceRoad.tube(hero,z,side), stripe=side<0?yellow:ice;
      setOrigin((a.x+b.x)/2+laneSize*side,(a.y+b.y)/2,-d-2.5,
        Math.atan((a.x-b.x)/5),Math.atan((b.y-a.y)/5));
      const slab=(x,y,w,l,col)=>part(flatPlane,x,y,0,w,l,1,col,-Math.PI/2);
      slab(0,-.05,7.6,len+.27,inside?'#211d35':'#443b56');
      if(j%2===0)slab(0,-.012,.15,len*.91,white);
      for(const edge of [-1,1]) {
        slab(edge*3.53,0,.22,len+.15,j%2?white:stripe);
        box(edge*3.73,.35,0,.14,.35,len+.3,silver);
        light(edge*3.73,.57,0,.16,.09,len+.3,stripe);
        if(inside) {
          box(edge*3.97,3,0,.45,6.2,len+.5,j%2?'#433d61':'#37314b');
          light(edge*3.71,1.75,0,.1,.12,len+.15,ice);
        }
      }
      if(inside) {
        box(0,6.04,0,8.5,.29,len+.8,'#352e4a');
        light(0,5.87,0,1.15,.06,3.1,white);
      } else {
        slab(side*14,-.17,20.6,len+2.2,side<0?'#d9e8fa':verge);
        if(j%3===0)pine(6.6*side,0,4.5+hash(j)*3,true);
        if(j%6===0)part(cone,13*side,3,0,11,18+hash(j)*10,18,'#7883a2');
      }
    }
  }
  function flag(s, high = 5) {
    box(0, high / 2, 0, 0.09, high, 0.09, silver);
    const x = s * 0.87,
      y = high - 0.9;
    light(x, y, 0, 1.65, 1.65, 0.055, '#ee1748');
    light(x, y, 0.04, 1.04, 0.31, 0.045, white);
    light(x, y, 0.04, 0.31, 1.04, 0.045, white);
  }
  function pine(x, z, h, snow) {
    box(x, h * 0.17, z, 0.32, h * 0.34, 0.32, '#653a41');
    for (let i = 0; i < 3; i++)
      part(
        cone,
        x,
        h * (0.39 + i * 0.21),
        z,
        h * (0.56 - 0.105 * i),
        h * 0.57,
        h * (0.56 - 0.105 * i),
        snow && i === 2 ? '#f5f7ff' : ['#135262', '#127674', '#21a188'][i],
      );
  }
  function palm(x, z, h) {
    rod(x, 0, z, x + 0.5, h, z, 0.35, '#96544b');
    for (let k = 0; k < 6; k++) {
      let a = (k * TAU) / 6;
      part(
        cone,
        x + 0.5 + Math.sin(a) * 1.3,
        h + 0.38,
        z + Math.cos(a) * 1.3,
        1.25,
        3.8,
        1.3,
        k % 2 ? '#31bf8f' : '#0d7864',
        1.34,
        a,
      );
    }
  }
  function highrise(s, j, h) {
    const x = s * (15 + hash(j) * 4);
    const width = 7 + hash(j * 11) * 6;
    const wall = ['#492c65', '#292852', '#5d3768', '#38416b'][Math.abs(j) % 4];
    box(x, h / 2, 0, width, h, 12, wall);
    box(x, h + 0.5, 0, width * 0.7, 1, 10, '#392f5e');
    light(x, h - 0.27, 6.04, width, 0.21, 0.09, j % 2 ? pink : ice);
    const glass = [ice, '#ffbb81', '#9b77f3', '#fd5b91'][Math.abs(j + 1) % 4];
    for (let k = 1; k < h / 2; k++) {
      light(x - s * width * 0.5, 2 * k, 0, 0.06, 0.6, 10, k % 3 === 1 ? glass : '#584c8b');
      if (k % 3) light(x, 2 * k, 6.04, width * 0.8, 0.56, 0.06, k % 4 === 1 ? glass : '#615286');
    }
    if (j % 3 === 0) {
      box(x, 1.55, 6.3, 6.8, 3, 0.45, ink3);
      plate(j % 2 ? 'food' : 'burger', x, 1.65, 6.55, 6.4, 2.22);
    }
  }
  function chalet(s, j) {
    const x = s * (14 + hash(j) * 7),
      h = 3.8 + hash(j * 8) * 2;
    box(x, h / 2, 0, 7, h, 8, j % 2 ? '#e9956b' : '#efce93');
    box(x, h * 0.58, 0, 7.15, 0.35, 8.1, '#8d5254');
    for (let a of [-1, 1]) {
      box(x + 2 * a, h + 0.8, 0, 4.9, 0.36, 9, region === 2 ? '#e8efff' : '#ab3451', 0, 0, -a * 0.45);
      for (const y of [1.2, h - 0.93]) light(x + 1.75 * a, y, 4.04, 1.48, 1.25, 0.1, '#ffdb8a');
    }
    box(x, h * 0.5, 4.44, 6.8, 0.55, 0.83, '#75404f');
  }
  function tram(s, j) {
    const color = region === 0 ? '#185ab2' : '#19885d';
    box(0, 1.65, 0, 2.62, 3.1, 13, color);
    box(0, 2.35, 0, 2.69, 1.46, 13.1, '#25315c');
    for (let k = -5; k < 7; k += 2) box(0, 2.28, k, 2.71, 1.64, 0.16, '#f0e4dd');
    light(0, 1.57, 0, 2.73, 0.25, 13.21, white);
    plate(region === 0 ? 'zurich' : 'basel', 0, 2.61, 6.59, 2.37, 0.65);
    for (let b of [-1, 1]) {
      light(0.93 * b, 0.73, 6.55, 0.34, 0.26, 0.14, '#ffed85');
      rod(0, 3.24, 0, 0, 4.19, b * 1.4, 0.095, silver);
      rod(0, 4.19, b * 1.4, 0, 5.12, 0, 0.095, silver);
    }
  }
  const calmCrowd = matchMedia('(prefers-reduced-motion: reduce)');
  function supporters(side, j) {
    const shirt = [ice, yellow, '#ff5342', '#adb9ff', pink, '#67e692', '#cc91ff'][region] || ice;
    for (let n = 0; n < 3; n++) {
      const x = 8.93 * side, z = n * .85 - .85;
      const cheer = calmCrowd.matches ? 0 : Math.sin(hero.t * 7 + j + n);
      const top = 1.32 + .08 * cheer, color = n === 1 ? white : shirt;
      box(x, .45, z, .36, .88, .39, '#302649');
      box(x, top - .27, z, .44, .7, .52, color);
      box(x, top + .33, z, .39, .44, .41, n === 1 ? '#b87453' : '#ffc492');
      box(x, top + .55, z, .43, .14, .46, '#32192d');
      for (const arm of [-1,1])
        rod(x, top, z + arm*.22, x - side*.19, top + .34 + arm * cheer * .18, z + arm*.4, .135, color);
    }
    box(8.52 * side, .57, 0, .085, .54, 3.08, '#1d1937');
    for (let i = -2; i <= 2; i++)
      light(8.45 * side, .57, i * .58, .045, .38, .51, i % 2 ? white : shirt);
  }
  function landscape() {
    // Road strips overlap by a few centimetres at the shoulder. Consecutive
    // sections share an exact endpoint so a lane marker never jumps sideways.
    const start = Math.floor((hero.z - (hero.mode === 'chase' ? 100 : 42)) / 5);
    const rainy = ['rain', 'storm'].includes(hero.weather);
    const snow = hero.weather === 'snow';
    const lake = region === 3 || region === 5 || region === 6;
    const urban = [0, 1, 6].includes(region);
    const verge = lake
      ? '#297eaa'
      : snow
        ? '#d1e9fe'
        : region === 4
          ? '#57ab6a'
          : urban
            ? '#392e5a'
            : '#587b93';
    const asphalt = rainy ? '#252445' : night ? '#24213a' : '#41384f';
    const curb = region === 4 ? '#ffca46' : region === 2 ? '#1cdbea' : pink;
    for (let j = start; j < start + (hero.mode === 'chase' ? 57 : density ? 45 : 36); j++) {
      const z = j*5,d=z-hero.z;
      if (raceRoad.forkAt(hero,z)) {
        passSection(z,d,j,verge);
        continue;
      }
      const p=roadFrame(d), q=roadFrame(d+5);
      const a=Math.atan((p.x-q.x)/5), pitch=Math.atan((q.y-p.y)/5);
      const len=Math.hypot(q.x-p.x,q.y-p.y,5)+.11;
      const inside = inTunnel(z);
      setOrigin((p.x+q.x)/2,(p.y+q.y)/2,-d-2.5,a,pitch);
      const plane = (x, y, w, l, color) => part(flatPlane, x, y, 0, w, l, 1, color, -Math.PI / 2);
      plane(0, -0.04, 16.7, len + 0.4, inside ? '#28213c' : asphalt);
      if (j % 2 === 0)
        for (const x of [-laneSize, 0, laneSize])
          plane(x, -0.012, 0.145, len * 0.94, inside ? '#dacdd2' : '#fffde0');
      if (j % 4 === 1) for (const x of [-5.52, -1.84, 1.84, 5.52]) plane(x, -0.009, 0.115, 0.21, white);
      if (j % 3 !== 0)
        plane(
          2.2 * hash(j) * 4 - 4,
          -0.024,
          0.09 + hash(j) * 0.11,
          len * 0.97,
          night ? '#302845' : '#4e445c',
        );
      if (inside) {
        box(0, 6.5, 0, 18, 0.39, len + 0.8, '#382e54');
        for (let s of [-1, 1]) {
          box(8.5 * s, 3.18, 0, 0.6, 6.5, len + 0.35, j % 2 ? '#414064' : '#343954');
          light(8.15 * s, 2, 0, 0.11, 0.16, len + 0.33, ice);
          light(s * 3.4, 6.25, 0, 0.38, 0.11, 3.2, white);
        }
      }
      for (let s of [-1, 1]) {
        plane(s * 7.32, 0, 0.16, len + 0.14, white);
        plane(s * 7.67, 0.012, 0.46, len + 0.18, j % 2 ? white : curb);
        if (!inside) {
          plane(s * 23.04, -0.14, 30, len + 2.3, lake && s === -1 ? '#376b66' : verge);
          if (lake && s === 1 && j % 4 === 0) plane(16 + 6 * hash(j), -0.11, 2.3, 0.18, '#7ec8da');
          if (Math.abs(j) % 3 === 1) {
            const flare = clamp(hero.speed / 78, 0, 1);
            if (flare > 0.15) light(s * 8.02, 0.42, 0, 0.1, 0.076, 1.1 + 3.6 * flare, boost ? ice : curb);
          }
          if (urban || region === 3)
            box(s * 10.4, -0.1, 0, 4.5, 0.27, len + 0.36, region === 6 ? '#322341' : '#6a5873');
          box(s * 8.26, 0.39, 0, 0.17, 0.25, len + 0.14, '#a2adc3');
          light(s * 8.24, 0.56, 0, 0.2, 0.05, len + 0.14, j % 4 < 2 ? ice : pink);
          box(s * 8.24, 0.21, 0, 0.24, 0.66, 0.2, '#2e2345');
          light(8.23 * s, 0.75, 0, 0.22, 0.28, 0.19, j % 3 === 0 ? yellow : white);
        }
        if (rainy && j % 2 === 0) {
          plane(s * 6.75, 0.012, 0.13, len * 0.83, '#804578');
          plane(s * 6.29, 0.012, 0.062, len * 0.75, '#6f658d');
        }
      }
      if (inside) continue;
      if (hero.i===2 && raceRoad.modern(hero) && [raceRoad.fork-90,raceRoad.fork-20].includes(raceRoad.local(hero,z))) {
        for(const s of [-1,1]) {
          box(7.6*s,3.5,0,.18,7,.2,silver);
          plate(s<0?'pass':'bore',3.8*s,6.1,.18,7.3,1.85);
        }
        box(0,6.1,0,15.4,2,.2,ink3);
      }
      for (let s of [-1, 1]) {
        const k = j * 8 + s;
        if (d < 84 && (j + s*5) % 18 === 3 && !(lake && s === 1)) supporters(s, j);
        if (j % 4 === 0 && (urban || region === 3 || region === 5)) {
          box(8.87 * s, 2.82, 0, 0.12, 5.72, 0.12, '#342646');
          rod(8.87 * s, 5.6, 0, 7.5 * s, 6.15, 0, 0.13, silver);
          light(7.16 * s, 6.15, 0, 1.2, 0.133, 0.35, night ? ice : '#ffefb1');
        }
        if ((j + (s === 1 ? 2 : 0)) % 5 === 0) {
          if (urban && !(lake && s === 1)) highrise(s, k, 6 + hash(k) * 17);
          else if (region === 5 && s === -1) palm(s * 10, 0, 3.8 + hash(k) * 3);
          else if (j % 2 === 0 && !(lake && s === 1)) chalet(s, k);
          else if (!lake || s !== 1) pine(10.9 * s, 0, 4 + hash(k) * 5, snow || region === 2);
        } else if ((j + s) % 3 === 0 && !urban && !(lake && s === 1)) {
          if (region === 5) palm(10.6 * s, 0, 4.3);
          else pine(s * (12 + hash(k) * 8), 0, 4 + hash(k) * 8, snow || region === 2);
        }
        if (region === 2 && (j + s) % 4 === 0) part(cone, 24 * s, 3, 0, 20, 16 + hash(k) * 22, 25, '#778cab');
        if ((j + 6 * s) % 23 === 0) {
          along(d, s * 8.96);
          flag(-s, 4.8);
          setOrigin((p.x+q.x)/2,(p.y+q.y)/2,-d-2.5,a,pitch);
        }
      }
      if (j % 19 === 8) {
        box(9.1, 1.55, 0, 0.15, 3.1, 0.15, silver);
        box(9.1, 3.6, 0, 4.45, 1.4, 0.15, ink3);
        plate('city' + region, 9.1, 3.6, 0.09, 4.37, 1.33);
      }
    }
    if (region === 0 || region === 6) {
      let d = 190 - ((hero.z + worldTime * 8.5 + 70) % 253);
      if (d < 155 && d > -25) {
        along(d, -10.65);
        tram(-1, 0);
      }
    }
    if ([1, 3, 4, 5].includes(region)) {
      const d = 115 - (hero.z % 200);
      if (d > -18) {
        along(d, 11.7);
        flag(1, 7.5);
        if (region === 3 || region === 5) {
          box(6.1, 0.1, 0, 6, 0.32, 1.2, '#b36649');
          box(5, 1.5, 0, 0.12, 3, 0.12, white);
          part(cone, 5, 2.5, 0, 2.4, 4, 1.5, white);
        }
      }
    }
    for (const d of [hero.len - hero.z, 5 - hero.z])
      if (d > -13 && d < 160) {
        along(d);
        box(0, 6, 0, 17.5, 1.5, 0.52, ink3);
        for (let s of [-1, 1]) {
          box(s * 8.12, 3, 0, 0.55, 6, 0.63, ink3);
          light(s * 8.12, 3, 0.33, 0.22, 5.8, 0.06, pink);
          for (let j = 0; j < 15; j++)
            for (let k = 0; k < 3; k++)
              if ((k + j) % 2 === 0)
                light((0.25 + j * 0.5) * s, 5.5 + k * 0.5, 0.29, 0.49, 0.49, 0.03, white);
        }
        plate(d === 5 - hero.z ? 'start' : 'end', 0, 6, 0.37, 5.2, 1.65);
        if (d !== 5 - hero.z)
          for (let k = -12; k < 12; k++)
            for (let j = 0; j < 2; j++)
              light(k * 0.64, 0.018, j * 0.64, 0.65, 0.02, 0.641, (j + k) % 2 ? white : tire);
      }
  }
  function powerups() {
    for (const a of hero.markers || []) {
      const d = a.z - hero.z;
      if (d > 138 || d < -7 || a.used || !raceRoad.shared(hero,a)) continue;
      const color = { jump: yellow, shortcut: ice, repair: '#25e799' }[a.kind] || pink;
      const ramp = a.kind === 'jump';
      // The leading stripe is exactly at a.z. Keep the tyre on the sampled road.
      along(d - (ramp ? 2.5 : 0), a.x * laneSize);
      box(0, 0.04, 0, 3.15, 0.08, 5, color);
      if (ramp) light(0, .091, -2.43, 3.15, .018, .14, white);
      for (let s of [-1, 1]) {
        light(1.47 * s, 0.18, 0, 0.13, 0.36, 5.2, color);
        for (let j = 0; j < 3; j++)
          light(0.43 * s, ramp ? .091 : .61 - j * .14, -1.25 + j * 1.25, 1.2, 0.035, 0.32, ramp ? ink3 : white, 0, -s * 0.66);
      }
      if (!ramp || d > 11) plate(a.kind, 0, 1.6 + 0.14 * Math.sin(worldTime * 5), 0, 2.9, 0.92);
    }
  }
  function wheel(x, y, z, r, w, hub, spin, steer = 0) {
    part(cylinder, x, y, z, r * 2, w, r * 2, tire, 0, steer, Math.PI / 2);
    part(cylinder, x, y, z, r * 1.47, w + 0.031, r * 1.47, hub, 0, steer, Math.PI / 2);
    part(cylinder, x, y, z, r * 0.95, w + 0.042, r * 0.95, '#282742', 0, steer, Math.PI / 2);
    if (spin !== undefined) box(x, y, z, w + 0.047, 0.058, r * 1.19, silver, -spin, steer);
  }
  function burger(x, y, z, r) {
    for (const [shift, col, w] of [
      [0, '#f59b40', 0.23],
      [0.16, '#7ac546', 0.1],
      [0.25, '#6b2f3a', 0.135],
      [0.31, '#ffdc41', 0.078],
      [0.42, '#ffac39', 0.19],
    ]) {
      part(cylinder, x, y + shift * r, z, r, w * r, r, col);
    }
  }
  function animal() {
    box(0, 1.15, 0, 1.53, 0.86, 0.94, '#fffdeb');
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) box(0.53 * s, 0.48, 0.32 * q, 0.23, 0.94, 0.23, '#4f3047');
      box(0.34 * s, 1.21, 0.484, 0.32, 0.37, 0.08, '#331d43');
      box(0.95 + 0.17 * s, 1.96, 0, 0.11, 0.35, 0.12, white);
    }
    box(0.93, 1.54, 0, 0.64, 0.69, 0.64, white);
    box(1, 1.36, 0.32, 0.59, 0.32, 0.26, '#f8859c');
    for (const a of [0.82, 1.12]) box(a, 1.67, 0.339, 0.08, 0.08, 0.08, tire);
  }
  function traffic(a) {
    const d = a.z - hero.z;
    if (d < (a.id ? -97 : -35) || d > 150 || (!a.id && d > 112 && split)) return;
    if (!raceRoad.shared(hero,a)) return;
    const k = a.kind;
    const at=roadFrame(d,a.x),x=at.x+a.x*laneSize;
    setOrigin(x,at.y,-d,at.yaw+clamp((a.x-(a.target??a.x))*.18,-.22,.22),at.pitch);
    if (a.prop) {
      const lit = a.prop === 'cones' && Math.floor(hero.t * 3) % 2 === 0;
      const key = 'prop-' + a.prop + lit;
      if (!textures.has(key)) decal(key, new T.CanvasTexture(propArt(a.prop, lit)));
      const flat = ['ice', 'water'].includes(a.prop);
      plate(
        key,
        0,
        flat ? 0.045 : 1,
        0,
        2.4,
        flat ? 3.8 : 2.1,
        flat ? -Math.PI / 2 : 0,
        0,
        a.speed ? hero.t * 3 : 0,
      );
      return;
    }
    if (k === 6 || k === 7 || k === 14) {
      disc(0, 0.04, 0, 1.35, 1, ink3);
      if (k === 6) burger(0, 0.24, 0, 1.31);
      else if (k === 7) {
        part(cylinder, 0, 0.55, 0, 0.98, 1.05, 0.98, silver);
        part(cylinder, 0, 0.54, 0, 1, 0.79, 1, '#05c69f');
        plate('food', 0, 0.6, 0.51, 0.91, 0.43);
      } else {
        part(sphere, 0, 0.64, 0, 1.25, 1.25, 1.25, pink);
        for (let j = -2; j < 3; j++) box(0, 0.65 + j * 0.138, 0.62, 0.93, 0.052, 0.05, white, 0, 0, 0.31);
      }
      light(0, 1.61, 0, 0.16, 0.52, 0.16, yellow);
      light(0, 1.23, 0, 0.16, 0.14, 0.16, yellow);
      return;
    }
    if (k === 9) {
      animal();
      return;
    }
    if (k === 8) {
      wheel(0, 0.46, 0.64, 0.45, 0.33, silver);
      wheel(0, 0.46, -0.68, 0.45, 0.33, silver);
      box(0, 0.84, 0, 0.67, 0.62, 1.47, '#d1295e');
      part(sphere, 0, 1.51, 0, 0.74, 0.94, 0.67, '#352c53');
      part(sphere, 0, 2.13, 0, 0.63, 0.67, 0.64, yellow);
      if (a.damage) {
        const s = a.damageSide || 1;
        rod(0.13 * s, 1.26, 0.74, 0.31 * s, 0.88, 0.77, 0.064, silver);
        rod(0, 1.44, -0.45, 0.58 * s, 1.26, -0.24, 0.09, ink3);
      }
      if (!a.damage || a.damage < 2) light(0, 0.96, 0.79, 0.5, a.brake ? 0.24 : 0.14, 0.08, a.brake ? yellow : pink);
      if (a.blink) tag(a.blink > 0 ? '▶' : '◀', 0, 2.95, 0, indicatorLit(hero.t) ? yellow : '#ed8a25');
      return;
    }
    const cargo = [2, 3, 10, 11, 12, 13].includes(k),
      tractor = k === 4;
    const hue =
      { ted: '#20cdb9', martin: '#ff8c26', lara: '#9a75ff' }[a.id] ||
      [
        '#32a5db',
        '#f34773',
        '#ffbd15',
        '#ede8db',
        '#85c335',
        '#b6da25',
        0,
        0,
        0,
        0,
        '#ffcb42',
        '#f8731e',
        '#d43757',
        '#3ec4a6',
      ][k] ||
      pink;
    const w = cargo ? 2.67 : 2.29,
      length = cargo ? 5.4 : k === 5 ? 3.9 : 4.16,
      h = cargo ? 3.14 : tractor ? 2.7 : k === 5 ? 1.12 : 1.43;
    disc(0, 0.045, 0, w * 1.4, length * 1.29, '#100c29');
    for (let s of [-1, 1])
      for (let q of [-1, 1])
        wheel(
          s * (w * 0.46),
          tractor && q > 0 ? 0.74 : 0.417,
          q * length * 0.31,
          tractor && q > 0 ? 0.74 : 0.41,
          0.34,
          silver,
        );
    if (tractor) {
      box(0, 0.88, 0, 1.42, 0.71, 3.3, hue);
      box(0, 1.86, 0.25, 1.39, 1.41, 1.67, '#274567');
      box(0, 2.67, 0.25, 1.72, 0.28, 1.87, hue);
      plate('danger', 0, 1.37, 1.15, 1.31, 0.49);
    } else if (cargo) {
      box(0, 0.81, 0, w, 0.96, length, hue);
      box(0, 2, -0.16, w * 0.97, 2.23, length - 0.32, hue);
      box(0, 2, -length * 0.5, w * 0.87, 1.22, 0.11, '#343251');
      if (k === 2 || k === 3) {
        box(0, 2.19, 0, w * 0.985, 1.13, length - 0.26, '#262448');
        for (let j = -2; j <= 2; j++) box(0, 2.19, j * 1.1, w, 1.19, 0.112, hue);
        light(0, 1.41, 0, w + 0.02, 0.19, length + 0.02, k === 2 ? '#eb273d' : ice);
        if (k === 3) box(0, 3.26, 0, 1.88, 0.32, 3.1, silver);
      } else {
        for (const s of [-1, 1]) box(s * 1.15, 2, length / 2 - 0.19, 0.09, 2.09, 0.19, silver);
      }
      if (k === 11)
        for (let s of [-1, 1])
          light(0.84 * s, 3.22, 0, 0.3, 0.31, 0.31, Math.sin(worldTime * 12) > 0 ? yellow : '#fc5928');
      plate(
        { 2: 'bus', 3: 'ch', 10: 'cow', 11: 'service', 12: 'burger', 13: 'food' }[k],
        0,
        2.21,
        length * 0.5 - 0.09,
        2.02,
        0.73,
      );
    } else {
      box(0, 0.64, 0, w, 0.56, length, hue);
      part(bevel, 0, 1.015, -0.06, w * 1.414, 0.48, (length - 0.28) * 1.414, hue);
      part(bevel, 0, 1.36, 0, w * 1.14, k === 5 ? 0.48 : 0.77, 3.54, '#243052');
      box(0, k === 5 ? 1.61 : 1.75, -0.005, w * 0.6, 0.125, 1.69, hue);
      if (k === 5 || a.id) {
        box(0, 1.18, 1.82, w + 0.21, 0.13, 0.37, ink3);
        for (const s of [-1, 1]) box(s * 0.76, 1.03, 1.85, 0.11, 0.32, 0.16, hue);
      }
      if (a.id) {
        const y = 2.32 + 0.08 * Math.sin(worldTime * 4 + a.z);
        part(sphere, 0, y, 0, 1.46, 1.36, 1.4, hue);
        plate(headKey(a.id, a.glance || 0, 0, hue, 'npc'), 0.14 * (a.glance || 0), y, 0.76, 2.08, 2.08);
        if (a.id === 'ted' && (a.paw || a.concern)) {
          const px = 1 + 0.21 * Math.sin(worldTime * 23);
          part(sphere, px, y + 0.4, 0.68, 0.59, 0.6, 0.48, '#9ca3bf');
          part(sphere, px, y + 0.4, 0.91, 0.25, 0.24, 0.07, '#ff8fa7');
          for (let q = -1; q < 2; q++)
            part(
              sphere,
              px + q * 0.16,
              y + 0.56 + 0.043 * (1 - Math.abs(q)),
              0.91,
              0.11,
              0.11,
              0.05,
              '#ff8fa7',
            );
        }
        if (a.id === 'martin') burger(0.91, 1.46, 0.84, 0.76);
        if (a.id === 'lara')
          for (let q = -1; q <= 1; q++) part(cone, q * 0.3, 3.14, 0.21, 0.55, 0.63, 0.48, yellow);
      }
    }
    for (const s of [-1, 1]) {
      const blink = a.blink === s && indicatorLit(hero.t);
      if (a.damage && (!a.damageSide || a.damageSide === s)) {
        box(s * w * 0.38, 0.72, length / 2 + 0.09, 0.06, 0.48, 0.038, ink3, 0, 0, s * 0.54);
        if (a.damage >= 2) {
          box(s * w * 0.348, 0.76, length / 2 + 0.025, w * 0.23, 0.215, 0.09, ink3);
          continue;
        }
      }
      light(
        w * 0.348 * s,
        0.76,
        length * 0.5 + 0.028,
        w * 0.227,
        0.215,
        0.09,
        blink ? yellow : a.brake ? '#fff4a8' : '#ff174d',
      );
      light(w * 0.337 * s, 0.76, -length * 0.5 - 0.02, w * 0.21, 0.18, 0.12, white);
      if (a.skill || a.sprint) light(0.67 * s, 0.35, length * 0.5 + 0.33, 0.24, 0.24, 0.83, ice);
    }
    if (a.brake) light(0, 1.09, length * 0.5 + 0.08, w * 0.53, 0.17, 0.08, '#ff0036');
    if (a.blink && !a.concern) tag(a.blink > 0 ? '▶' : '◀', 0, h + 0.77, 0, indicatorLit(hero.t) ? yellow : '#ed8a25');
    if (!tractor) plate('ch', 0, 0.62, length * 0.5 + 0.072, 0.55, 0.24);
    if (d > -3) {
      const speech = a.concern ? 'ALLES GUT?' : a.paw ? 'MIAU ♥' : a.signal > 0 ? a.reaction : '';
      if ((!a.blink || a.concern) && (a.id || speech))
        tag(
          speech || names[a.id],
          0,
          a.id ? 3.97 : h + 0.68,
          0,
          speech ? ink3 : white,
          speech ? '#ffe779' : '#180d38df',
          0.92,
        );
    }
  }
  // Arm segments are posed separately from the bike, so wheelies and falls
  // rotate about the axle and the rider can reach up without stretching.
  function hand(side, x, y, z, happy) {
    if (happy) {
      const skin = '#ffa971';
      part(sphere, x, y, z, 0.46, 0.43, 0.29, skin);
      for (let j = 0; j < 4; j++)
        part(sphere, x + side * 0.05, y - 0.11 + j * 0.083, z + 0.118, 0.33, 0.095, 0.122, '#ffc281');
      rod(x - side * 0.13, y + 0.006, z, x - side * 0.23, y + 0.32, z, 0.155, skin);
      part(sphere, x - side * 0.23, y + 0.32, z, 0.154, 0.16, 0.16, skin);
      tag('♥', x, y + 0.62, z, '#ff499d', '#00000000', 1.03);
    } else plate(side === 1 ? 'handR' : 'handL', x, y + 0.14, z, 0.48, 0.71);
  }
  function rider(a, main = false, isGhost = false) {
    const d = a.z - hero.z;
    if (d > 146 || d < -48 || !raceRoad.shared(hero,a)) return;
    const at=roadFrame(d,a.x),bx=at.x+a.x*laneSize;
    const tint = isGhost ? '#9cdcf3' : a.color || paints[save.paint],
      model = a.bike ?? save.bike;
    const driver = a.driver || 'diana',
      future = model === 4,
      fast = model > 2;
    const ride = ridePose(a);
    const { impact, stunt, spin, steerAngle, jump, pitch, lead, tuck, brake } = ride;
    const lift = stunt?.lift || 0, swing = -lift * (stunt?.side || 1);
    const lean = -ride.lean * .29 - (impact?.roll || 0);
    const h = model === 0 ? 0.36 : 0.423,
      z1 = model === 0 ? 0.79 : 0.94;
    const tailWidth = [0.82, 0.95, 1.03, 1.14, 1.11][model];
    const glow = a.friendTime
      ? '#ff5dac'
      : a.boost || a.shortcut
        ? ice
        : ['#2a2853', '#ff1c97', '#2af0ff', '#ffe646'][save.neon];
    const hub = [silver, tint, yellow][save.rims];
    const speed = a.speed || 0,
      burn = Boolean(a.boost || a.friendTime || a.shortcut);
    // Occlusion relief when two players occupy exactly the same road space.
    if (!main && Math.abs(d) < 2.2 && Math.abs(a.x - hero.x) < 0.42) {
      along(d, a.x * laneSize);
      tag(isGhost ? 'GEIST' : names[driver] || 'Diana', 0, 3.35, 0, ice);
      return;
    }
    const yaw = impact?.yaw || 0;
    const yawA = at.yaw - ride.lean * .105;
    setOrigin(bx, at.y, -d, yawA, at.pitch);
    disc(-swing * .49 + z1 * Math.sin(yaw), .048, lift * .47, 1.83 + lift - jump * .12, 3.89 - 1.38 * lift - jump * .24, '#0a0a21');
    if (save.neon || burn) {
      for (const s of [-1, 1]) light(s * 0.5, 0.06, 0.16, 0.055, 0.035, 2.22, glow);
    }
    if (impact && !reduced.matches) {
      const side = a.contactSide || 1;
      if (!impact.scrape && !ride.air) {
        const length = Math.min(4, a.z - a.crashZ);
        box(0, 0.037, length / 2, 0.15, 0.018, length, tire, 0, -a.vx * laneSize / Math.max(5, a.speed));
      }
      for (let i = 0; i < (impact.scrape ? 9 : 5); i++) {
        const v = impact.scrape ? (impact.f * 1.8 + hash(i)) % 1 : impact.f * 2;
        if (v >= 1) continue;
        const x = side * (0.49 + v * (0.27 + hash(i)));
        const z = 0.37 + v * 2.95;
        if (impact.scrape)
          light(x, 0.08 + 0.32 * hash(i + 1), z, 0.035, 0.035, 0.42 * (1 - impact.f), i % 2 ? yellow : white, 0.13, side * 0.3);
        else box(x, 0.08 + Math.sin(v * Math.PI) * (0.4 + hash(i)), z, 0.14, 0.08, 0.13, i % 2 ? tint : silver, v * 7, i);
      }
    }
    // Yaw about the front contact so the tail breaks away first. Pitch follows
    // the flight, roll pivots on the tyre line. Neither moves the road shadow.
    setOrigin(bx, at.y + jump, -d, yawA, at.pitch);
    if (yaw) {
      origin.multiply(m.makeTranslation(0, 0, -z1));
      origin.multiply(m.makeRotationY(yaw));
      origin.multiply(m.makeTranslation(0, 0, z1));
    }
    origin.multiply(m.makeRotationX(pitch));
    origin.multiply(m.makeRotationZ(lean));
    if (lift) {
      // Turn the silhouette out from behind the rider, keeping the rear axle
      // fixed in the sloping road frame and the race camera on the traffic.
      origin.multiply(m.makeTranslation(0, h, z1));
      origin.multiply(m.makeRotationY(swing * 1.02));
      origin.multiply(m.makeRotationX(lift * .82));
      origin.multiply(m.makeTranslation(0, -h, -z1));
    }
    wheel(0, h, -z1, h, .29, hub, spin, -steerAngle);
    wheel(0, h, z1, h, fast ? .439 : .343, hub, spin);
    for (let j = 0; j < 9; j++) {
      const alpha = (j * TAU) / 9 + spin;
      box(
        0,
        h + (h + 0.001) * Math.sin(alpha),
        z1 + (h + 0.001) * Math.cos(alpha),
        fast ? 0.414 : 0.325,
        0.042,
        0.017,
        '#302d40',
        -alpha,
        0.2,
      );
    }
    // Suspend the chassis between the two axles. Transform both axles back
    // into chassis space for the telescopic fork and the swingarm.
    const front = .19 * ride.front, rear = .16 * ride.rear;
    const sag = (front + rear) * .5, tilt = Math.asin((rear - front) / (2 * z1));
    const sn = Math.sin(tilt), cs = Math.cos(tilt);
    origin.multiply(m.makeTranslation(0, -sag, 0));
    origin.multiply(m.makeRotationX(tilt));
    const barCos = Math.cos(steerAngle), barSin = Math.sin(steerAngle);
    const grips = [];
    for (let s of [-1, 1]) {
      const forkZ = -z1 + .19 * s * barSin;
      rod(.19 * s * barCos, (h + sag) * cs + forkZ * sn, forkZ * cs - (h + sag) * sn,
        .235 * s * barCos, 1.39, -.59 + .235 * s * barSin, .091, fast ? yellow : silver);
      rod(.221 * s, (h + sag) * cs + z1 * sn, z1 * cs - (h + sag) * sn, .231 * s, .69, -.09, .136, silver);
      rod(0.26 * s, 0.59, 0, 0.28 * s, 1.11, 0.74, 0.096, tint);
      box(0.315 * s, 0.754, 0.24, 0.108, 0.39, 0.78, tint, 0.27, 0, 0.083 * s);
      light(0.381 * s, 0.77, 0.24, 0.057, 0.088, 0.65, glow, 0.26);
      const level = s < 0 ? a.leftDamage : a.rightDamage;
      const gx = .624 * s * barCos - .25 * barSin, gy = level >= 2 ? 1.23 : 1.37;
      const gz = -.54 + .25 * barCos + .624 * s * barSin;
      grips[s === 1 ? 1 : 0] = [gx, gy, gz];
      rod(.19 * s * barCos, 1.31, -.54 + .19 * s * barSin, gx, gy, gz, .098, ink3);
      if (!level || level < 3) {
        const broken = level >= 1;
        const mx = .77 * s * barCos - .06 * barSin, mz = -.54 + .06 * barCos + .77 * s * barSin;
        rod(gx, gy, gz, mx, broken ? 1.29 : 1.61, mz, .051, silver);
        box(mx, broken ? 1.26 : 1.64, mz, .28, .155, .095, ink3, 0, -steerAngle, broken ? -.82 * s : .2 * s);
        light(
          mx,
          broken ? 1.26 : 1.64,
          mz + .061,
          0.207,
          0.105,
          0.044,
          '#8fbbdb',
          0,
          -steerAngle,
          broken ? -0.82 * s : 0.2 * s,
        );
      }
      if (s === 1 || save.exhaust === 1) {
        const extra = save.exhaust === 2 ? 0.13 : 0;
        rod(
          s * 0.305,
          0.42,
          0.05,
          s * 0.412,
          0.59 + extra,
          1.15,
          0.203,
          save.exhaust === 2 ? yellow : silver,
        );
        rod(s * 0.413, 0.59 + extra, 1.15, s * 0.414, 0.607 + extra, 1.179, 0.149, burn ? white : ink3);
        if (burn)
          part(
            cone,
            s * 0.41,
            0.7 + extra,
            1.65 + Math.sin(worldTime * 18) * 0.19,
            0.235,
            1.15,
            0.235,
            ice,
            1.42,
          );
      }
    }
    box(0, 0.75, -0.11, 0.54, 0.69, 0.83, ink3);
    box(0, 1, -0.58, 0.62, 0.66, 0.61, tint, 0.26);
    part(sphere, 0, 1.14, -0.31, 0.77, 0.64, 0.91, tint);
    box(0, 1.14, 0.33, 0.73, 0.16, 1.12, tire, 0.095);
    box(0, 1.065, 0.86, tailWidth, 0.33, 0.69, tint, 0.19, 0, 0);
    for (const side of [-1, 1]) {
      const x = side * tailWidth;
      box(x * 0.38, 1.177, 0.928, 0.132, 0.074, 0.54, ink3, 0.146, 0.15 * side);
      light(x * 0.38, 1.207, 0.919, 0.063, 0.06, 0.465, white, 0.146, 0.15 * side);
      if (model === 1) box(x * 0.46, 1.004, 0.935, 0.167, 0.23, 0.46, ink3, 0.22, 0.18 * side, 0.3 * side);
      if (model === 2) rod(x * 0.51, 0.663, 0.7, x * 0.418, 1.3, 1.04, 0.084, yellow);
      if (future) light(x * 0.51, 0.839, 0.948, 0.076, 0.193, 0.476, ice, 0.15, 0.12 * side, 0.4 * side);
    }
    if (!fast) {
      box(0, 1.185, 0.931, tailWidth * 0.65, 0.096, 0.45, ink3, 0.19);
      for (let j = -1; j <= 1; j++)
        box(0, 1.239 - j * 0.019, 0.93 + j * 0.106, tailWidth * 0.55, 0.019, 0.028, silver, 0.19);
    }
    for (const s of [-1, 1]) {
      const level = s < 0 ? a.leftDamage : a.rightDamage;
      const x = s * tailWidth;
      if (level)
        for (let q = 0; q < 3; q++)
          box(x * (0.27 + q * 0.059), 1.075, 1.274, 0.029, 0.19, 0.023, q === 1 ? silver : ink3, 0, 0, s * 0.48);
      if (level >= 2) box(x * 0.2, 1.096, 1.22, tailWidth * 0.39, 0.12, 0.062, ink3);
      else {
        light(x * 0.2, 1.096, 1.22, tailWidth * 0.39, 0.12, 0.062, a.braking ? '#fff159' : '#ff0f43');
        light(x * 0.16, 1.12, 1.257, tailWidth * 0.31, 0.036, 0.025, '#ffd1c2');
      }
    }
    if (fast)
      for (let side of [-1, 1]) {
        box(side * 0.453, 1.18, 1.04, 0.48, 0.095, 0.35, tint, 0, -0.21 * side, 0.23 * side);
        light(
          side * 0.513,
          1.21,
          1.226,
          0.34,
          0.048,
          0.05,
          future ? ice : pink,
          0,
          -0.21 * side,
          0.22 * side,
        );
      }
    box(0, 0.879, 1.31, 0.663, 0.23, 0.051, ink3, 0.08);
    plate(main ? 'plate' : 'ch', 0, 0.884, 1.344, 0.61, 0.184, 0.08);
    if (isGhost) {
      tag('GEIST', 0, 2.18, 0, ice);
      return;
    }
    const bob = reduced.matches || ride.air ? 0 : Math.sin(a.z * .74) * speed * .00022;
    const brace = impact?.pitch || 0;
    const crouch = .15 * tuck + .06 * brace, shift = .105 * lead;
    const fold = -.56 * lift - .27 * tuck - .16 * brake - .22 * brace;
    const torso = 1.55 + bob, move = reduced.matches ? 0 : .07 * Math.sin(worldTime * 7);
    const shoulderY = 1.24 - crouch + (torso - 1.03) * Math.cos(fold) + .21 * Math.sin(fold);
    const shoulderZ = .28 + (torso - 1.03) * Math.sin(fold) - .21 * Math.cos(fold);
    for (let s of [-1, 1]) {
      const raised = Boolean(a.hand > 0 && (a.side === s || a.side === 2));
      const wave = raised ? handLift(a) : 0;
      const recoil = impact?.scrape && a.contactSide === s ? Math.sin(Math.PI * impact.f) : 0;
      const [gx, gy, gz] = grips[s === 1 ? 1 : 0];
      const hx = mix(gx, s, wave), hy = mix(gy, 2.11 + move, wave), handZ = mix(gz, .16, wave);
      const elbowX = s * (.645 + .135 * wave + .085 * brake + .09 * brace - .085 * recoil) + shift * .55;
      const elbowY = 1.38 + (.29 + move) * wave - crouch - .08 * brake + .12 * recoil;
      const elbowZ = .182 + (gz + .29) * .48 + .23 * recoil - .13 * tuck;
      const sx = s * (.272 - .09 * recoil) + shift, sy = shoulderY + .10 * recoil, sz = shoulderZ + .24 * recoil;
      rod(sx, sy, sz, elbowX, elbowY, elbowZ, .221, tint);
      rod(elbowX, elbowY, elbowZ, hx, hy, handZ, .19, tint);
      rod(sx, sy + .03, sz + .108, elbowX, elbowY + .025, elbowZ + .091, .047, white);
      part(sphere, elbowX, elbowY, elbowZ, .228, .23, .227, ink3);
      if (wave > .32)
        hand(
          s,
          hx,
          hy + 0.1,
          handZ + .05,
          !!(
            hero.friendly ||
            a.friendly ||
            driver === 'ted' ||
            peer?.driver === 'ted' ||
            hero.npc?.some((n) => n.id === 'ted')
          ),
        );
      else part(sphere, hx, hy, handZ, .247, .229, .241, tire);
      const knee = s * (.585 + .075 * tuck), kneeY = .91 + .08 * tuck;
      rod(.18 * s, 1.28 - crouch * .5, .29, knee, kneeY, -.16, .276, '#332649');
      rod(knee, kneeY, -.16, .563 * s, .59, .42, .221, '#251d3a');
      box(0.568 * s, 0.526, 0.36, 0.27, 0.204, 0.437, ink3);
      light(0.565 * s, 0.497, 0.592, 0.25, 0.068, 0.054, tint);
    }
    // Fold about the hips while the hands stay on the steering assembly.
    box(0, 1.255, .39, .639, .14, .181, ink3);
    origin.multiply(m.makeTranslation(shift, 1.24 - crouch, .28));
    origin.multiply(m.makeRotationX(fold));
    origin.multiply(m.makeTranslation(0, -1.24, -.28));
    part(bevel, 0, torso, 0.062, 1.13, 0.81, 0.94, tint, Math.PI - 0.21);
    box(0, torso, 0.336, 0.526, 0.57, 0.19, tint, -0.14);
    for (let s of [-1, 1]) light(s * 0.151, torso + 0.064, 0.438, 0.347, 0.068, 0.039, white, 0, 0, s * 0.41);
    const head = 2.191 + bob + (reduced.matches ? 0 : .026 * Math.sin(worldTime * 4));
    const turn = clamp((a.glance || 0) + lead * .13 - yaw * .67, -1, 1);
    const faceYaw = (hero.replay ? view.rotation.y : 0) - yaw - swing * 1.02;
    plate(
      headKey(driver, turn, save.helmet, tint, isGhost ? 'ghost' : 'rider'),
      0.17 * turn,
      head + 0.045 + .09 * lift,
      0.22,
      1.45,
      1.45,
      -.16 - .82 * lift - fold - tilt - pitch,
      faceYaw,
      -.36 * lean - .1 * turn,
    );
    if (impact && !impact.scrape) tag('★  ★', 0, head + 0.824, 0.6, yellow);
    if (!main) tag(names[driver] || 'Diana', 0, head + 0.83, 0.31, ice);
    if (a.damage >= 3) {
      for (let j = 0; j < 5; j++) {
        const r = reduced.matches ? j / 5 : (worldTime * 1.3 + j * 0.2) % 1;
        part(
          sphere,
          (a.damageSide || 1) * (0.53 + r * 0.45),
          0.66 + r * 0.86,
          0.61 + r * 0.78,
          0.11 + r * 0.129,
          0.115 + r * 0.12,
          0.12 + r * 0.124,
          '#7d7695',
        );
      }
    }
  }
  function ghosts() {
    if (peer) rider(peer);
    if (hero.ghost && hero.t >= 0) {
      const pos = hero.t * 5,
        i = Math.floor(pos),
        a = hero.ghost[i],
        b = hero.ghost[i + 1];
      if (a && b) rider({ x: mix(a[1], b[1], pos - i), z: mix(a[0], b[0], pos - i), lean: 0 }, false, true);
    }
  }
  function weather() {
    if (inTunnel(hero.z)) return;
    const kind = hero.weather;
    const snow = kind === 'snow',
      rain = kind === 'rain' || kind === 'storm';
    if (snow || rain) {
      const n = (density ? 135 : 55) * (kind === 'storm' ? 1.55 : 1);
      for (let j = 0; j < n; j++) {
        const v = hash(j + 19),
          k = 0.65 + v * 0.74;
        const y = ((hash(j + 41) + worldTime * (snow ? 0.19 : 1.44) * k + hero.z * 0.0014) % 1) * H;
        const x =
          ((hash(j * 7) + worldTime * 0.066 * k + (snow ? Math.sin(j + worldTime) * 0.026 : 0)) % 1) * W;
        if (snow) oval(x, y, k * 1.65, k * 1.65, '#fcfcffda');
        else line('#d6f1ff80', k, x, y, x + k * (5 - hero.lean * 5), y - k * 21);
      }
      if (kind === 'storm' && !reduced.matches && Math.sin(worldTime * 1.19) > 0.997)
        rect(0, 0, W, H, '#c6d6ff3d');
    }
    if (kind === 'fog') rect(0, 0, W, H, grad(0, H, '#e2dcf54a', '#dfdaff44', '#f3e9ff12'));
  }
  function cameraPose() {
    const accel = clamp((0.53 * hero.speed) / 93 + (0.47 * hero.speed) / (maxSpeed() / 3.6), 0, 1.19);
    const throttle = clamp((hero.acceleration || 0) / 22, -1, 1);
    const compact = split && H < 525;
    const ride = ridePose(hero);
    const impact = reduced.matches ? 0 : (ride.impact?.shake || 0) * .043;
    const narrow = W / H < 0.91;
    const extra = reduced.matches ? 0.43 : 1;
    view.aspect = W / H;
    view.fov =
      (narrow ? 56 : 48) + extra * (13 * accel + (boost ? 4 : 0) + (hero.surge || 0) * 6 + throttle * 1.35);
    const lift = ride.jump;
    const range = (compact ? 9.58 : narrow ? 9.08 : 8.05) - 0.29 * accel + 0.21 * throttle * extra;
    const cameraX =
      hero.x * laneSize * (split ? 0.975 : narrow ? 0.948 : 0.828) -
      hero.lean * (split ? 0.158 : 0.315) * extra;
    const height =
      3.775 + lift * (reduced.matches ? .30 : .44) - .235 * accel - .087 * throttle * extra + impact * Math.cos(worldTime * 84);
    view.position.set(cameraX + impact * Math.sin(worldTime * 70), height, range);
    view.rotation.order = 'YXZ';
    view.rotation.x = -(compact ? .153 : narrow ? .121 : .143) - lift * .007 + throttle * .012 * extra;
    view.rotation.y = -0.007 * hero.lean;
    view.rotation.z = ((hero.lean || 0) * 0.042 + roadBend * 0.018) * extra;
    if (hero.replay && !replaySource?.accident && isFinite(hero.len) && !reduced.matches) {
      // Orbit toward the inside of the lane for the photo finish.
      const swing = (hero.x > 0 ? -1 : 1) * (0.44 + 0.26 * Math.cos((hero.len - hero.z) * 0.022));
      view.position.set(
        hero.x * laneSize + range * Math.sin(swing),
        3.13 + lift * 0.34,
        range * Math.cos(swing),
      );
      view.lookAt(hero.x * laneSize, 1.21 + lift * 0.75, 0);
      view.fov = narrow ? 53 : 43;
    }
    view.updateProjectionMatrix();
    view.updateMatrixWorld();
    horizon = Math.round(
      H * (0.5 + (Math.tan(view.rotation.x) * 0.5) / Math.tan((view.fov * Math.PI) / 360)) + 0.018 * H,
    );
  }
  function rearView() {
    if (split || hero.replay || (W < 475 && hero.mode !== 'chase') || H < 410) return;
    const w = Math.min(W * (W < 475 ? 0.285 : 0.203), H * 0.306),
      h = w * 0.238;
    const left = (W - w) / 2,
      top = Math.max(H * 0.08, 48);
    mirror.aspect = w / h;
    mirror.position.set(hero.x * laneSize, 1.71, 1.85);
    mirror.rotation.order = 'YXZ';
    mirror.rotation.set(-0.092, Math.PI, 0, 'YXZ');
    mirror.updateProjectionMatrix();
    mirror.updateMatrixWorld();
    const pw = Math.min(off.width, Math.round(w * 1.1)),
      ph = Math.min(off.height, Math.round(h * 1.1));
    renderer.setViewport(0, 0, pw, ph);
    renderer.setScissor(0, 0, pw, ph);
    renderer.setScissorTest(true);
    renderer.render(scene, mirror);
    renderer.setScissorTest(false);
    c.save();
    c.translate(left, top);
    rect(-4, -4, w + 8, h + 8, '#160e2a');
    rect(-2, -2, w + 4, h + 4, '#9481b7');
    rect(0, 0, w, h, grad(0, h, '#694e95', '#ed97a4', '#293158'));
    c.translate(w, 0);
    c.scale(-1, 1);
    c.drawImage(off, 0, off.height - ph, pw, ph, 0, 0, w, h);
    c.restore();
  }
  function build() {
    const gl = off.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      failed = true;
      return false;
    }
    renderer = new T.WebGLRenderer({ canvas: off, context: gl, alpha: true, antialias: true });
    off.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      failed = true;
    });
    off.addEventListener('webglcontextrestored', () => {
      failed = false;
    });
    return true;
  }
  window.drawRace3D = (player, partner) => {
    if (!player || failed || !save.high) return false;
    try {
      if (!renderer && !build()) return false;
      hero = player;
      peer = partner;
      split = !!partner;
      boost = !!(hero.boost || hero.friendTime || hero.shortcut);
      region = landscapeAt(hero.i, hero.z);
      night = hero.daylight < 0.34 || isNight(hero.i);
      density = !split && W > 590;
      worldTime = Math.max(0, hero.t);
      const ratio = Math.min(1.45, devicePixelRatio, (split ? 870 : 1512) / W, (split ? 720 : 1100) / H);
      const width = Math.round(W * ratio),
        height = Math.round(H * ratio);
      if (off.width !== width || off.height !== height) renderer.setSize(width, height, false);
      if (lastPlate !== save.plate) {
        lastPlate = save.plate;
        signTexture('plate', lastPlate, white, ink3, 3.3);
      }
      for (const batch of pools) batch.count = 0;
      usedLabels.length = 0;
      roadFrame = raceRoad.frame(hero);
      const daylight = hero.daylight ?? 0.75;
      const cloudy = hero.weather === 'fog' || hero.weather === 'snow';
      ambient.intensity = 1.52 + daylight * 0.47;
      sun.intensity = inTunnel(hero.z) ? 0.47 : 0.72 + daylight * 1.65;
      rim.intensity = night ? 1.91 : 1.23;
      scene.fog.color.set(cloudy ? '#b5b7d6' : night ? '#554284' : tracks[hero.i][7]);
      scene.fog.near = cloudy ? 21 : 59;
      scene.fog.far = cloudy ? 92 : 178;
      roadBend = raceRoad.sample(hero,hero.z).bend;
      cameraPose();
      landscape();
      powerups();
      for (const a of hero.traffic) traffic(a);
      for (const a of hero.features) traffic(a);
      for (const a of hero.npc) traffic(a);
      ghosts();
      rider(hero, true);
      for (const batch of pools) {
        batch.visible = batch.count > 0;
        if (batch.visible) {
          batch.instanceMatrix.needsUpdate = true;
          batch.instanceColor.needsUpdate = true;
        }
      }
      // The distant painted panorama is behind the transparent 3D pass.
      // The HUD and weather are composited last, in CSS-pixel coordinates.
      environment(hero.i, hero.z, roadBend);
      rect(0, 0, W, H, 'rgba(16,12,55,' + (1 - daylight) * 0.29 + ')');
      renderer.setViewport(0, 0, width, height);
      renderer.render(scene, view);
      c.drawImage(off, 0, 0, W, H);
      c.save();
      drawLabels();
      weather();
      scatterFX(hero);
      rearView();
      c.restore();
      return true;
    } catch (error) {
      console.error('3D konnte nicht geladen werden. Wechsle zur Arcade-Ansicht.', error);
      failed = true;
      return false;
    }
  };
})();
