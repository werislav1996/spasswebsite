import { earthMaterial } from './field-materials.js';
import { ground, clamp, mix, seeded, road } from './campaign.js';
const T = window.THREE;
export function skyAndWater(scene) {
  const clock = { value: 0 },
    day = { value: 1 };
  const sky = new T.Mesh(
    new T.SphereGeometry(580, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { clock, day },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;uniform float clock,day;
 float hash(vec2 a){return fract(sin(dot(a,vec2(43.133,71.37)))*43817.32);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(v);vec2 p=d.xz/(max(d.y,0.)+.09)*2.+vec2(clock*.009,0.);
 float n=noise(p)*.56+noise(p*2.7)*.27+noise(p*7.)*.12+noise(p*19.)*.05;
 float light=max(0.,dot(d,normalize(vec3(.57,.28,-1.))));
 vec3 tint=mix(vec3(.14,.24,.31),vec3(.65,.70,.69),smoothstep(.29,.8,n));
 tint+=vec3(1.,.68,.31)*pow(light,12.)*(.91-n)+vec3(1.,.85,.67)*pow(light,450.)*.85;
 vec3 color=mix(vec3(.59,.65,.65),tint,smoothstep(-.03,.24,d.y));
 vec3 moon=vec3(.009,.022,.05)+vec3(.105,.15,.22)*pow(light,16.)+vec3(.8,.88,1.)*smoothstep(.9993,.99985,light);
 float star=step(.998,hash(floor(p*160.)))*smoothstep(.12,.44,d.y)*(1.-n);
 gl_FragColor=vec4(mix(moon+star*(1.-smoothstep(.1,.65,day)), color, day*day),1.);
 #include <colorspace_fragment>
 }`,
    })
  );
  sky.frustumCulled = false;
  scene.add(sky);
  // Filtered, periodic wave slopes. Counter-moving octaves break up the specular
  // highlight at the tide line without a separate reflection or refraction pass.
  const rand = seeded(857), noise = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < noise.length; i++) noise[i] = rand() * 256;
  const ripples = new T.DataTexture(noise, 128, 128);
  ripples.wrapS = ripples.wrapT = T.RepeatWrapping;
  ripples.magFilter = T.LinearFilter;
  ripples.minFilter = T.LinearMipmapLinearFilter;
  ripples.generateMipmaps = ripples.needsUpdate = true;
  const sea = new T.Mesh(
    new T.PlaneGeometry(700, 390, 210, 158).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { clock, day, ripples: { value: ripples } },
      side: T.DoubleSide,
      vertexShader: `varying vec3 pos;uniform float clock,day;
 void main(){
 vec3 p=position;
 // Shorter triangles in the breaking waves and around the player boat.
 float u=abs(p.x)/350.,v=(p.z+195.)/390.;
 p.x=sign(p.x)*350.*(.23*u+.77*u*u*u);
 p.z=390.*(.22*v+.78*v*v)-195.;
 float k=smoothstep(-195.,-168.,p.z);
 float swell=sin(p.x*.43+p.z*1.09+clock*1.97)+.7*sin(p.z*1.56-p.x*.76+clock*2.57);
 p.y+=(.021+k*.058)*swell+k*.095*sin(p.z*.49+clock*1.19+sin(p.x*.39));
 pos=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader: `varying vec3 pos;uniform float clock,day;uniform sampler2D ripples;
 void main(){
 vec2 p=pos.xz; float t=clock;
 vec3 chop=texture2D(ripples,(p*vec2(1.46,2.05)+t*vec2(.42,1.78))/128.).rgb;
 vec2 crossSea=mat2(.8,.6,-.6,.8)*p;
 vec3 shortWave=texture2D(ripples,(crossSea*vec2(6.3,8.1)+t*vec2(-1.3,3.7)+chop.xy*2.)/128.).rgb;
 vec3 spume=texture2D(ripples,(p*vec2(22.,24.)+t*vec2(1.7,8.2)+shortWave.xy*1.8)/128.).rgb;
 vec2 gradient=.49*(chop.xy-.5)+.37*(shortWave.xy-.5)+.12*(spume.xy-.5);
 vec3 n=normalize(vec3(gradient.x,1.,gradient.y));
 vec3 v=normalize(cameraPosition-pos);
 float fresnel=pow(1.-clamp(dot(n,v),.04,1.),3.2);
 float shoal=1.-smoothstep(-4.,14.,p.y);
 vec3 deep=mix(vec3(.024,.067,.081),vec3(.091,.117,.102),shoal);
 vec3 col=mix(deep,vec3(.31,.43,.45),.1+.67*fresnel+.12*chop.z+pos.y*.37);
 float sparkle=max(0.,dot(reflect(-v,n),normalize(vec3(.57,.28,-1.))));
 col+=vec3(.9,.76,.49)*pow(sparkle,86.)*.76;
 float crest=sin(p.y*1.52+t*1.83+sin(p.x*1.38+t*.4)+chop.x*3.5+shortWave.y);
 float foam=smoothstep(.59,.91,shortWave.z*.4+chop.z*.28+spume.r*.32+.18*crest);
 float runUp=1.-smoothstep(-4.7,-1.6,p.y+chop.z*1.53);
 foam=clamp(foam*(.27+.73*shoal)+runUp*spume.g*.72+smoothstep(.16,.29,pos.y)*.48,0.,1.);
 col=mix(col,vec3(.67,.75,.72),foam);
 gl_FragColor=vec4(mix(col,vec3(.59,.65,.65),smoothstep(36.,310.,distance(cameraPosition,pos))),1.);
 #include <colorspace_fragment>
 }`,
    })
  );
  sea.position.z = 186;
  scene.add(sea);
  return (cam, t, brightness) => {
    day.value = brightness;
    sky.position.copy(cam.position);
    clock.value = t;
    sea.visible = cam.position.z > -264;
  };
}
export function surface(start, end, solids = []) {
  const shore = start === -122, bluff = start === -335;
  const w = shore || bluff ? 236 : 180,
    d = shore ? 220 : Math.ceil((end - start) / 1.15),
    rand = seeded(667 - start);
  const geo = new T.PlaneGeometry(300, end - start, w, d).rotateX(-Math.PI / 2);
  const a = geo.attributes.position,
    colors = [], kinds = [];
  for (let i = 0; i < a.count; i++) {
    const u = (i % (w + 1)) - w / 2, v = Math.floor(i / (w + 1));
    // Both banks use exactly the same edge vertices to avoid cracks on the ridge.
    // Concentrate vertices at 75 cm intervals in the playable lanes.
    const x = shore || bluff
      ? Math.sign(u) * (Math.min(88, Math.abs(u)) * 0.75 + Math.max(0, Math.abs(u) - 88) * 2.8)
      : a.getX(i);
    const z = shore ? start + Math.min(180, v) * 0.75 + Math.max(0, v - 180) * (177 / 40)
      : a.getZ(i) + (end + start) / 2;
    const y = ground(x, z);
    a.setXYZ(i, x, y - 0.025, z);
    const coast = clamp((z + 119) / 14),
      wet = clamp((z + 24) / 23),
      pasture = new T.Color(0x738044).lerp(
        new T.Color(0x535e36),
        0.42 + 0.22 * Math.sin(z * 0.14 + x * 0.11) + 0.23 * Math.cos(z * 0.24 - x * 0.18)
      );
    let c = pasture.lerp(new T.Color(0xc4ad84).lerp(new T.Color(0x756753), wet), coast);
    if (z < -331 && Math.abs(x - road(z)) < (z > -1020 && z < -908 ? 11 : 4))
      c.setHex(z < -910 && z > -1020 ? 0x928779 : 0xae986e);
    if (z < -219 && z >= -331) {
      const path = 13 * Math.sin((z + 331) * 0.045) * clamp((-z - 219) / 14);
      const rut = Math.abs(x - path);
      if (rut < 3.6) c.lerp(new T.Color(rut < 0.8 ? 0x897c56 : 0x986f4b), clamp(3.6 - rut));
      for (const [u, v] of [
        [-8, -236],
        [17, -249],
        [8, -271],
        [-22, -274],
        [-1, -288],
        [31, -262],
      ]) {
        const radius = Math.hypot(x - u, z - v);
        if (radius < 5) c.lerp(new T.Color(0x423930), clamp((5 - radius) / 3));
      }
    }
    if (z < -1059 && z > -1083 && Math.abs(x) > 4) c.setHex(0x415c5b);
    const shingle = clamp((6 - Math.abs(z + 91)) / 3),
      trench = clamp((2.8 - Math.abs(x - 4)) / 1.2) * clamp((-z - 119) / 5) * clamp((z + 176) / 3),
      paved = z < -331 && Math.abs(x - road(z)) < 4.2;
    let gravel = Math.max(shingle, trench, paved ? 0.8 : 0), damp = wet;
    if (shore) {
      const base = 0.1 + (-z - 7) * 1.25 / 85;
      const depth = z < -6 && z > -94 ? clamp((base - y) * 1.74) : 0;
      damp = Math.max(depth * 0.7, clamp(wet + Math.sin(x * 0.71 + z * 0.18) * 0.1));
      gravel = Math.max(gravel, depth * 0.88, clamp((y - 2.1) * 0.42));
      c.lerp(new T.Color(0x797367), shingle).lerp(new T.Color(0x503e2c), depth);
      if (z < -93) {
        const stain = 0.24 * Math.sin(x * 0.61 + z * 0.17) + 0.21 * Math.cos(x * 0.18 - z * 0.52);
        c.lerp(new T.Color(0x5c603f), clamp((-z - 93) / 13 + stain));
        c.lerp(new T.Color(0x4f453b), clamp((y - 2) / 8 + stain * 0.65));
      }
      if (z > -94 && z < -3) {
        const char = Math.min((x + 12) ** 2 + (z + 55) ** 2, (x + 8) ** 2 + (z + 86) ** 2,
          (x + 39) ** 2 + (z + 45) ** 2, (x - 27) ** 2 + (z + 54) ** 2);
        if (char < 33) c.lerp(new T.Color(0x372f27), clamp((33 - char) * 0.032));
        // A pair of pressed tracks leads from the water towards the wreck field.
        const rut = Math.abs(Math.abs(x + 14.6 + Math.sin(z * 0.061) * 2.6) - 1.25);
        if (rut < 0.69) c.lerp(new T.Color(0x6e5945), 0.66 * clamp((0.69 - rut) * 3));
      }
    }
    if (trench) c.lerp(new T.Color(0x654c36), trench);
    c.multiplyScalar(0.87 + rand() * 0.16 + 0.055 * Math.sin(x * 0.45 - z * 0.22) + 0.044 * Math.cos(z * 0.87 + x * 0.08));
    kinds.push(gravel, (1 - coast) * (1 - gravel), Math.max(damp, trench * 0.46));
    colors.push(c.r, c.g, c.b);
  }
  if (shore) {
    // Bake a short, soft shadow under intact cover into the vertex colours. This
    // stays readable with mobile shadow maps disabled and costs no extra draws.
    const shade = new Float32Array(a.count);
    for (const b of solids) {
      if (b.id || b.walkOnly || b.z < start || b.z > 0 || Math.abs(b.x) > 62 ||
        b.minY > ground(b.x,b.z) + 0.3) continue;
      const halfW = b.beams ? 0.56 : b.w / 2, halfD = b.beams ? 0.29 : b.d / 2;
      const lx = Math.floor(w/2 + (b.x - halfW - 1.3) / 0.75), rx = Math.ceil(w/2 + (b.x + halfW + 1.3) / 0.75);
      const lz = Math.max(0, Math.floor((b.z - halfD - 1.3 - start) / 0.75));
      const rz = Math.min(d, Math.ceil((b.z + halfD + 1.3 - start) / 0.75));
      for (let j = lz; j <= rz; j++) for (let i = lx; i <= rx; i++) {
        const k = i + j * (w + 1);
        const dx = Math.max(0, Math.abs(a.getX(k) - b.x + 0.15) - halfW);
        const dz = Math.max(0, Math.abs(a.getZ(k) - b.z + 0.09) - halfD);
        shade[k] = Math.max(shade[k], 0.48 * clamp(1 - Math.hypot(dx, dz) * 1.13));
      }
    }
    for (let i = 0; i < colors.length; i++) colors[i] *= 1 - shade[Math.floor(i / 3)];
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.setAttribute('groundKind', new T.Float32BufferAttribute(kinds, 3));
  const mesh = new T.Mesh(geo, earthMaterial());
  mesh.userData.sharedTerrain = true;
  mesh.receiveShadow = true;
  return mesh;
}
// Temporary hull geometry and permanent cover use the same local slab test. The
// enclosing grid cell only selects candidates, e.g. bullets fit between steel webs.
function localSlab(x, y, z, vx, vy, vz, w, h, d) {
  const tx = 1 / (vx || 1e-10), ty = 1 / (vy || 1e-10), tz = 1 / (vz || 1e-10);
  const x0 = (-w - x) * tx, x1 = (w - x) * tx;
  const y0 = (-h - y) * ty, y1 = (h - y) * ty;
  const z0 = (-d - z) * tz, z1 = (d - z) * tz;
  const enter = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1));
  const exit = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
  return exit >= Math.max(0, enter) ? Math.max(0, enter) : Infinity;
}
function beamHit(a, dir, b) {
  const x = a.x - b.x;
  let best = Infinity;
  for (const part of b.beams) {
    const y = a.y - part.y, z = a.z - part.z, c = part.cos, s = part.sin;
    const t = part.longitudinal
      ? localSlab(x, z, -y, dir.x, dir.z, -dir.y, part.w / 2, 1.36, part.d / 2)
      : localSlab(x*c + y*s, y*c - x*s, z, dir.x*c + dir.y*s, dir.y*c - dir.x*s, dir.z, part.w / 2, 1.36, part.d / 2);
    best = Math.min(best, t);
  }
  return best;
}
// Ground evaluation dominates long sight rays. Interpolate a half-metre grid
// of the physical Omaha relief, then refine the first impact on the analytic surface.
function coastGrid() {
  const width = 257, rows = 449;
  const samples = new Float32Array(width * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < width; i++) samples[j * width + i] = ground(i / 2 - 64, j / 2 - 200);
  return (x, z) => {
    if (z >= 24 || z < -200 || x < -64 || x >= 64) return ground(x, z);
    const u = x * 2 + 128, v = z * 2 + 400;
    const ix = u | 0, iz = v | 0, k = iz * width + ix;
    return mix(mix(samples[k], samples[k + 1], u - ix), mix(samples[k + width], samples[k + width + 1], u - ix), v - iz);
  };
}
let sampledGround;
export function physics() {
  sampledGround ??= coastGrid();
  const bins = new Map(),
    solids = [],
    steps = [],
    covers = [];

  function add(x, y, z, w, h, d, id = '', hp = 0, mat = 'stone') {
    const b = {
      x,
      y,
      z,
      w,
      h,
      d,
      id,
      hp,
      mat,
      minX: x - w / 2,
      maxX: x + w / 2,
      minY: y - h / 2,
      maxY: y + h / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
    };
    solids.push(b);
    if (h > 0.66 && h < 1.8 && w + d > 1) covers.push(b);
    for (let u = Math.floor(b.minX / 8); u <= Math.floor(b.maxX / 8); u++)
      for (let v = Math.floor(b.minZ / 8); v <= Math.floor(b.maxZ / 8); v++) {
        const idx = u + 512 * v;
        if (!bins.has(idx)) bins.set(idx, []);
        bins.get(idx).push(b);
      }
    return b;
  }
  let state;
  function bind(s) {
    state = s;
  }
  const gone = (b) => b.id && state.broken[b.id];
  function floor(x, z) {
    for (const st of steps)
      if (Math.abs(x - st.x) < st.w / 2 && Math.abs(z - st.z) <= st.d / 2)
        return ground(x, z) + st.y + st.rise * clamp(0.5 - (z - st.z) / st.d);
    return ground(x, z);
  }
  function blocked(x, z, y = floor(x, z), height = 1.68, r = 0.29) {
    if (Math.abs(x) > 61 || z < -2480 || z > 150) return true;
    for (let u = Math.floor((x - r) / 8); u <= Math.floor((x + r) / 8); u++)
      for (let v = Math.floor((z - r) / 8); v <= Math.floor((z + r) / 8); v++) {
        const group = bins.get(u + 512 * v);
        if (!group) continue;
        for (const b of group)
          if (
            !gone(b) &&
            b.maxY > y + 0.32 &&
            b.minY < y + height &&
            Math.abs(x - b.x) < (b.walk ? b.walk[0] : b.w * 0.5) + r &&
            Math.abs(z - b.z) < (b.walk ? b.walk[1] : b.d * 0.5) + r
          )
            return true;
      }
    for (const b of state.vehicles) {
      if (!b.solid || Math.abs(z - b.z) > b.d + r || Math.abs(x - b.x) > b.d + r || y >= b.y + 2) continue;
      const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), dx = x - b.x, dz = z - b.z;
      if (Math.abs(dx*c + dz*s) < b.w / 2 + r && Math.abs(dz*c - dx*s) < b.d / 2 + r) return true;
    }
    return false;
  }
  function ray(a, dir, range, ignore = '') {
    // A corrupt save must never leave DDA traversal without a finite exit cell.
    if (!Number.isFinite(a.x + a.y + a.z + dir.x + dir.y + dir.z + range)) {
      throw new TypeError('Ungültiger Strahl: Start ' + [a.x, a.y, a.z] +
        ', Richtung ' + [dir.x, dir.y, dir.z] + ', Reichweite ' + range);
    }
    let hit = null,
      near = range;
    const dx = 1 / (dir.x || 1e-10),
      dy = 1 / (dir.y || 1e-10),
      dz = 1 / (dir.z || 1e-10);
    function test(b) {
      if (b.walkOnly) return;
      const u = (b.minX - a.x) * dx,
        v = (b.maxX - a.x) * dx,
        l = (b.minY - a.y) * dy,
        m = (b.maxY - a.y) * dy,
        k = (b.minZ - a.z) * dz,
        n = (b.maxZ - a.z) * dz;
      const enter = Math.max(Math.min(u, v), Math.min(l, m), Math.min(k, n)),
        exit = Math.min(Math.max(u, v), Math.max(l, m), Math.max(k, n));
      if (exit < Math.max(0, enter) || enter >= near) return;
      const collision = b.beams ? beamHit(a, dir, b) : Math.max(0, enter);
      if (collision < near) {
        near = collision;
        hit = b;
      }
    }
    for (const b of state.vehicles) {
      if (!b.solid || b.id === ignore || Math.abs(b.z - a.z) > near + b.d ||
          Math.abs(b.x - a.x) > near + b.d) continue;
      const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), x = a.x - b.x, z = a.z - b.z;
      const half = b.kind === 'jeep' ? 0.6 : 1.1;
      const t = localSlab(x*c + z*s, a.y - b.y - half, z*c - x*s, dir.x*c + dir.z*s,
        dir.y, dir.z*c - dir.x*s, b.w / 2, half, b.d / 2);
      if (t < near) {
        near = t;
        hit = { vehicle: b, mat: 'metal' };
      }
    }
    // Visit every grid cell touched by the ray, even when it clips a corner.
    let ix = Math.floor(a.x / 8),
      iz = Math.floor(a.z / 8);
    const sx = Math.sign(dir.x),
      sz = Math.sign(dir.z);
    const stepX = sx ? 8 / Math.abs(dir.x) : Infinity;
    const stepZ = sz ? 8 / Math.abs(dir.z) : Infinity;
    let edgeX = sx ? ((ix + Number(sx > 0)) * 8 - a.x) / dir.x : Infinity;
    let edgeZ = sz ? ((iz + Number(sz > 0)) * 8 - a.z) / dir.z : Infinity;
    while (true) {
      const group = bins.get(ix + 512 * iz);
      if (group) for (const b of group) if (!gone(b)) test(b);
      if (Math.min(edgeX, edgeZ) >= near) break;
      if (edgeX < edgeZ) {
        edgeX += stepX;
        ix += sx;
      } else {
        edgeZ += stepZ;
        iz += sz;
      }
    }
    const stride = a.z > -204 && a.z < 144 ? 0.48 : 0.8;
    for (let t = 0; t <= near; t = Math.min(near, t + stride)) {
      const x = a.x + dir.x * t, z = a.z + dir.z * t, y = a.y + t * dir.y;
      // The open tidal flat has no elevations above 1.9 m. Skip unnecessary
      // interpolation there, especially for high-angle fire from the casemates.
      if (!(z > -94 && Math.abs(x) < 62 && y > 1.9) && y < sampledGround(x, z) + 0.04 && y < ground(x, z)) {
        let lo = Math.max(0, t - stride), hi = t;
        for (let i = 0; i < 6; i++) {
          const m = (lo + hi) * 0.5;
          if (a.y + m * dir.y < ground(a.x + dir.x * m, a.z + dir.z * m)) hi = m;
          else lo = m;
        }
        near = hi;
        hit = { mat: z > -5 ? 'water' : 'earth' };
        break;
      }
      if (t === near) break;
    }
    return { distance: near, hit, x: a.x + dir.x * near, y: a.y + dir.y * near, z: a.z + dir.z * near };
  }
  function sight(a, b, ignore) {
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1;
    return !ray(a, { x: (b.x - a.x) / d, y: (b.y - a.y) / d, z: (b.z - a.z) / d }, d - 0.12, ignore).hit;
  }
  return { bind, add, blocked, ray, sight, floor, steps, covers, solids };
}
