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
 gl_FragColor=vec4(mix(moon+star, color, day*day),1.);
 #include <colorspace_fragment>
 }`,
    })
  );
  sky.frustumCulled = false;
  scene.add(sky);
  const sea = new T.Mesh(
    new T.PlaneGeometry(700, 390, 210, 158).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { clock, day },
      side: T.DoubleSide,
      vertexShader: `varying vec3 pos;uniform float clock,day;
 void main(){vec3 p=position;float k=smoothstep(-189.,-156.,p.z);
 p.y+=k*(sin(p.x*.37+p.z*.8+clock*1.9)*.13+sin(p.z*1.6+clock*2.31)*.071+sin(p.x*.84+p.z*.25+clock)*.07);
 p.y+=k*.105*sin(p.z*.43+clock*1.36+sin(p.x*.21));
 pos=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader: `varying vec3 pos;uniform float clock,day;
 void main(){vec2 p=pos.xz;float t=clock;
 float ripple=sin(p.y*4.+t*2.+sin(p.x*.85+t))+sin(p.y*6.-t+p.x*.74)+sin(p.x*1.5+p.y*12.+t*3.);
 vec3 n=normalize(vec3(.12*sin(p.x+ripple),1.,.18*cos(p.y*1.6+t*2.31)+ripple*.06));
 vec3 v=normalize(cameraPosition-pos);float f=pow(1.-abs(dot(n,v)),3.);
 vec3 col=mix(vec3(.026,.089,.107),vec3(.38,.51,.54),f*.85+.18+pos.y);
 col+=vec3(.98,.78,.45)*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.57,.28,-1.)))),32.);
 col+=.42*smoothstep(1.85,2.75,ripple)*(1.-smoothstep(-4.,8.,p.y)+.4);
 float surf=sin(p.y*1.37+t*1.77+sin(p.x*.45)*.6+ripple*.14);
 float foam=smoothstep(.6,1.,surf)*(1.-smoothstep(1.,24.,p.y)) + smoothstep(.21,.36,pos.y)*.52;
 col=mix(col,vec3(.79,.91,.87),clamp(foam*(.78+.22*sin(ripple*6.)),0.,1.));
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
export function surface(start, end) {
  const w = 180,
    d = Math.ceil((end - start) / 1.15),
    rand = seeded(667 - start);
  const geo = new T.PlaneGeometry(300, end - start, w, d).rotateX(-Math.PI / 2);
  const a = geo.attributes.position,
    colors = [];
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i) + (end + start) / 2;
    a.setXYZ(i, x, ground(x, z) - 0.025, z);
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
    c.multiplyScalar(0.81 + rand() * 0.25);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d');
  g.fillStyle = '#ebe9e1';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 12000; i++) {
    g.fillStyle = rand() < 0.5 ? '#675c4440' : '#ffffffc0';
    g.fillRect(rand() * 256, rand() * 256, rand() * 3, 0.5 + rand() * 1.7);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(42, (end - start) / 7);
  tex.anisotropy = 4;
  const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, map: tex }));
  mesh.receiveShadow = true;
  return mesh;
}
// Broad phase buckets hold the actual 3D solids. Ray tests and movement share these bounds.
export function physics() {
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
            x + r > b.minX &&
            x - r < b.maxX &&
            z + r > b.minZ &&
            z - r < b.maxZ
          )
            return true;
      }
    for (const b of state.vehicles)
      if (b.solid && Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r && y < b.y + 2)
        return true;
    return false;
  }
  function ray(a, dir, range, ignore = '') {
    let hit = null,
      near = range;
    const dx = 1 / (dir.x || 1e-10),
      dy = 1 / (dir.y || 1e-10),
      dz = 1 / (dir.z || 1e-10);
    function test(b) {
      const u = (b.minX - a.x) * dx,
        v = (b.maxX - a.x) * dx,
        l = (b.minY - a.y) * dy,
        m = (b.maxY - a.y) * dy,
        k = (b.minZ - a.z) * dz,
        n = (b.maxZ - a.z) * dz;
      const enter = Math.max(Math.min(u, v), Math.min(l, m), Math.min(k, n)),
        exit = Math.min(Math.max(u, v), Math.max(l, m), Math.max(k, n));
      if (exit >= Math.max(0, enter) && enter < near && enter >= 0) {
        near = enter;
        hit = b;
      }
    }
    for (const b of state.vehicles)
      if (b.solid && b.id !== ignore)
        test({
          minX: b.x - b.w / 2,
          maxX: b.x + b.w / 2,
          minY: b.y,
          maxY: b.y + (b.kind === 'jeep' ? 1.2 : 2.2),
          minZ: b.z - b.d / 2,
          maxZ: b.z + b.d / 2,
          vehicle: b,
          mat: 'metal',
        });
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
    for (let t = 0; t < near; t += 0.8) {
      const x = a.x + dir.x * t,
        z = a.z + dir.z * t;
      if (t < near && a.y + t * dir.y < ground(x, z) - 0.04) {
        near = t;
        hit = { mat: z > -5 ? 'water' : 'earth' };
        break;
      }
    }
    return { distance: near, hit, x: a.x + dir.x * near, y: a.y + dir.y * near, z: a.z + dir.z * near };
  }
  function sight(a, b, ignore) {
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1;
    return !ray(a, { x: (b.x - a.x) / d, y: (b.y - a.y) / d, z: (b.z - a.z) / d }, d - 0.12, ignore).hit;
  }
  return { bind, add, blocked, ray, sight, floor, steps, covers, solids };
}
