'use strict';
(() => {
  const T = THREE,
    pi = Math.PI,
    tau = 2 * pi;
  const stone = 0xdba367,
    sand = 0xf2c780,
    shade = 0x9c5634,
    blue = 0x136383,
    gold = 0xffb030,
    metal = 0x384254,
    light = 0x74eeff;
  const paint = () => new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  function skyDome(scene, m, rand) {
    const data = new Uint8Array(256 * 256);
    for (let j = 0; j < data.length; j++) data[j] = rand() * 255;
    const noise = new T.DataTexture(data, 256, 256, T.RedFormat);
    noise.wrapS = noise.wrapT = T.RepeatWrapping;
    noise.magFilter = noise.minFilter = T.LinearFilter;
    noise.needsUpdate = true;
    const sky = new T.Mesh(
      new T.SphereGeometry(450, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: {
          clock: { value: 0 },
          field: { value: noise },
          zenith: { value: new T.Color(m.sky) },
          space: { value: m.id === 7 ? 1 : 0 },
        },
        vertexShader:
          'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 ray; uniform sampler2D field; uniform vec3 zenith; uniform float clock,space;
      float n(vec2 uv){return texture2D(field,uv/256.).r;}
      void main(){
        vec3 d=normalize(ray);float y=max(0.,d.y);
        vec2 p=d.xz/(.1+y)*3.+vec2(clock*.16,0.);
        float f=.51*n(p)+.27*n(p*2.3)+.14*n(p*5.4)+.08*n(p*13.);
        float sun=max(0.,dot(d,normalize(vec3(-.54,.49,-.68))));
        vec3 c=mix(vec3(1.,.85,.61),zenith,smoothstep(-.1,.43,y));
        c=mix(c,zenith*.37,smoothstep(.32,1.,y));
        c=mix(c,vec3(1.,.99,.93),smoothstep(.49,.71,f)*smoothstep(.01,.17,y));
        c+=vec3(1.,.85,.51)*(pow(sun,16.)*.38+pow(sun,320.)*2.);
        if(space>.5){
          vec2 st=vec2(atan(d.x,d.z)*95.,d.y*115.);
          c=zenith+vec3(.07,.03,.16)*smoothstep(.42,.84,f)+step(.986,n(floor(st)+.5))*(1.-smoothstep(0.,.18,length(fract(st)-.5)));
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
      }),
    );
    sky.renderOrder = -10;
    scene.add(sky);
    return sky;
  }
  function statue(b, x, z, s) {
    const dark = 0x4f3740;
    b.box(shade, x, s * 0.08, z, s * 0.86, s * 0.16, s * 0.86);
    b.box(gold, x, s * 0.17, z, s * 0.79, s * 0.045, s * 0.76);
    b.orb(stone, x, s * 0.5, z, s * 0.62, s * 0.81, s * 0.55);
    b.orb(sand, x, s * 0.92, z, s * 0.76, s * 0.66, s * 0.61);
    b.tube(blue, x, s * 0.66, z, s * 0.65, s * 0.16, s * 0.59);
    for (const k of [-1, 1]) {
      b.roof(stone, x + k * s * 0.25, s * 1.2, z, s * 0.23, s * 0.31, s * 0.21, 0, 0, -k * 0.22);
      b.box(dark, x + k * s * 0.159, s * 0.96, z + s * 0.26, s * 0.298, s * 0.117, s * 0.079, 0, 0, k * 0.19);
      b.orb(sand, x + k * s * 0.089, s * 0.835, z + s * 0.265, s * 0.203, s * 0.15, s * 0.131);
      b.tube(stone, x + k * s * 0.197, s * 0.4, z + s * 0.136, s * 0.148, s * 0.44, s * 0.144);
      b.orb(sand, x + k * s * 0.205, s * 0.244, z + s * 0.21, s * 0.202, s * 0.13, s * 0.268);
    }
    b.gem(dark, x, s * 0.879, z + s * 0.338, s * 0.115, s * 0.072, s * 0.045);
    b.gem(gold, x, s * 0.611, z + s * 0.307, s * 0.17, s * 0.21, s * 0.07);
  }
  function column(b, x, z, h, green = false) {
    const main = green ? 0x9e9b68 : stone,
      trim = green ? 0x426543 : blue,
      w = h * 0.23;
    b.tube(main, x, h * 0.5, z, w * 0.82, h, w * 0.82);
    for (const h1 of [0.08, 0.18, 0.72, 0.86, 0.95])
      b.tube(h1 === 0.18 || h1 === 0.86 ? trim : main, x, h * h1, z, w, h * 0.058, w);
    b.box(main, x, h * 0.985, z, w * 1.24, h * 0.095, w * 1.24);
    if (!green) for (const h1 of [0.22, 0.81, 0.91]) b.tube(gold, x, h * h1, z, w * 0.93, h * 0.022, w * 0.93);
  }
  function temple(b, x, z, s, jungle = false) {
    const main = jungle ? 0x7b8157 : stone;
    for (let j = 0; j < 6; j++) b.box(main, x, s * j * 0.45, z, (32 - j) * s, 0.5 * s, (19 - j) * s);
    for (let j = -3; j <= 3; j++) if (j) column(b, x + j * s * 3.7, z + s * 5, 13 * s, jungle);
    b.box(main, x, 7 * s, z - s, 24 * s, 13 * s, 9 * s);
    b.box(shade, x, 7 * s, z + s * 3.56, s * 6, 10 * s, 0.13);
    for (let j = 0; j < 4; j++)
      b.box(
        j === 1 ? (jungle ? 0x456329 : blue) : main,
        x,
        (13.5 + j * 0.84) * s,
        z,
        (28 + j * 0.64) * s,
        0.87 * s,
        (15 + j * 0.42) * s,
      );
    b.orb(gold, x, 15 * s, z + 8.3 * s, 3.51 * s, 3.51 * s, 0.65 * s);
    for (const k of [-1, 1]) statue(b, x + 16 * k * s, z + s * 8, s * 12);
  }
  function chalet(b, x, z, w, h, d, snow = false) {
    b.box(0xf2e1bb, x, h * 0.42, z, w, h * 0.84, d);
    b.box(0x704129, x, h * 0.75, z, w * 1.02, h * 0.32, d * 1.02);
    b.roof(snow ? 0xf7fcff : 0xb14023, x, h * 1.12, z, w * 1.19, h * 0.49, d * 1.19);
    b.box(0x6c3c30, x + w * 0.264, h * 1.15, z - d * 0.12, 1, h * 0.41, 1.1);
    for (const k of [-1, 1]) {
      b.box(0x453133, x, h * 0.19, z + k * d * 0.505, w * 0.23, h * 0.39, 0.17);
      for (const j of [-1, 1]) {
        b.box(0x366079, x + j * w * 0.31, h * 0.44, z + k * d * 0.514, w * 0.17, h * 0.22, 0.29);
        b.box(0xfaf2c3, x + j * w * 0.31, h * 0.44, z + k * d * 0.536, 0.12, h * 0.24, 0.1);
        b.box(0x35667a, x + j * w * 0.507, h * 0.42, z + k * d * 0.24, 0.24, h * 0.22, d * 0.18);
      }
    }
  }
  function tree(b, x, z, h, id) {
    b.drum(0x66371d, x, h * 0.34, z, h * 0.096, h * 0.68, h * 0.096);
    if ([1, 2, 5].includes(id)) {
      for (let j = 0; j < 8; j++) {
        const a = j * 2.4;
        b.rock(
          j % 2 ? 0x419440 : 0x236342,
          x + Math.sin(a) * h * 0.19,
          h * (0.74 + (j % 3) * 0.04),
          z + Math.cos(a) * h * 0.19,
          h * 0.15,
          h * 0.1,
          h * 0.57,
          0.25 - (j % 3) * 0.25,
          a,
        );
      }
    } else
      for (let j = 0; j < 3; j++)
        b.cone(
          id === 4 && j !== 0 ? 0xe1f3ff : j === 1 ? 0x358251 : 0x215f40,
          x,
          h * (0.48 + j * 0.185),
          z,
          h * (0.54 - 0.102 * j),
          h * 0.52,
          h * (0.54 - 0.102 * j),
        );
  }
  function tower(b, x, z, w, h, d, id) {
    const neon = id === 7 ? 0xbc65ff : id === 6 ? 0xff801b : light;
    b.box(metal, x, h * 0.5, z, w, h, d);
    for (let i = 0; i < h - 2; i += 3.6) {
      b.box(id === 3 ? 0xafb6b1 : 0x646884, x, i + 1, z, w * 1.032, 1.72, d * 1.032);
      for (let j = -2; j <= 2; j++)
        b.box(j % 2 ? neon : blue, x + j * w * 0.18, i + 2.66, z + d * 0.502, w * 0.117, 0.76, 0.12);
    }
    b.box(neon, x, h * 0.98, z, w * 1.05, 0.31, d * 1.05);
    if (id !== 3) {
      b.tube(0x202539, x, h + 1, z, w * 0.78, 2, w * 0.78);
      b.tube(neon, x, h + 2, z, w * 0.61, 0.58, w * 0.61);
    }
  }
  function saucer() {
    const b = ST.batch();
    b.orb(0x302446, 0, 0, 0, 22, 3.74, 22);
    b.orb(0x8e93ae, 0, 0.6, 0, 17, 3.7, 17);
    b.orb(0x493284, 0, 1.78, 0, 8, 3.8, 8);
    b.tube(0xde62ff, 0, -0.07, 0, 21.9, 0.38, 21.9);
    b.orb(light, 0, -1.72, 0, 7.3, 1.6, 7.3);
    for (let i = 0; i < 18; i++)
      b.orb(
        i % 3 ? 0xff96e6 : light,
        Math.cos((i * tau) / 18) * 8,
        -1.24,
        Math.sin((i * tau) / 18) * 8,
        1.1,
        0.51,
        1.1,
      );
    return b.build();
  }
  function terrainTexture(m, rand) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#' + m.ground.toString(16).padStart(6, '0');
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 15000; i++) {
      x.fillStyle = rand() < 0.45 ? 'rgba(35,18,15,.06)' : 'rgba(255,243,210,.09)';
      const r = i < 700 ? rand() * 16 : rand() * 2;
      x.fillRect(rand() * 512, rand() * 512, r * 2, r);
    }
    if ([2, 3, 5, 6, 7].includes(m.id)) {
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++) {
          x.strokeStyle = 'rgba(40,28,22,.32)';
          x.lineWidth = 2;
          x.strokeRect(j * 128, k * 128, 128, 128);
          x.strokeStyle = 'rgba(255,255,255,.23)';
          x.strokeRect(j * 128 + 3, k * 128 + 3, 122, 122);
          if (m.id > 5)
            for (const a of [7, 121])
              for (const b of [7, 121]) {
                x.fillStyle = '#272639';
                x.fillRect(j * 128 + a, k * 128 + b, 4, 4);
              }
        }
    }
    const texture = new T.CanvasTexture(c);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }
  function scenery(scene, map, menu) {
    const { m, centres, rooms } = map,
      id = m.id,
      b = ST.batch(true),
      rand = ST.seed(499 + id),
      mat = paint(),
      sky = skyDome(scene, m, rand);
    const movers = [],
      gates = [],
      doors = [],
      textures = [];
    function mesh(geo, material = mat) {
      const o = new T.Mesh(geo, material);
      scene.add(o);
      return o;
    }
    function animate(o, tick) {
      movers.push((t) => tick(o, t));
      return o;
    }
    function flush() {
      mesh(b.build());
    }
    const texture = terrainTexture(m, rand);
    textures.push(texture);
    const water = new T.MeshPhongMaterial({ color: id === 4 ? 0x75cbed : 0x138dbb, specular: 0xc0fdff, shininess: 28 });
    if (id !== 7) {
      const sea = mesh(new T.PlaneGeometry(840, 950), water);
      sea.rotation.x = -pi / 2;
      sea.position.set(0, -3, -110);
      if (id === 0 || id === 2 || id === 3 || id === 4 || id === 6) b.box(m.ground, 0, map.runways.length ? -4.3 : -2, -145, 630, 3, 720);
      for (let j = 0; j < 113; j++) {
        const a = j * 2.39996,
          r = 144 + rand() * 167,
          h = 25 + rand() * (id === 2 ? 48 : 111),
          w = 46 + rand() * 95;
        const x = Math.sin(a) * r,
          z = Math.cos(a) * (r + 104) - 129;
        if ([0, 4].includes(id)) {
          // Flanking crags break up the snow line.
          b.rock(0x536a76, x + w * 0.22, h * 0.18, z, w * 0.68, h * 0.88, w * 0.83);
          b.rock(0xd8eefb, x + w * 0.23, h * 0.48, z, w * 0.48, h * 0.34, w * 0.62);
        }
        b.cone(
          [0, 4].includes(id) ? 0x657b81 : id === 5 ? 0x437048 : 0xb6734e,
          x,
          h * 0.4 - 6,
          z,
          w,
          h * 1.21,
          w,
          0,
          a,
        );
        if ([0, 4].includes(id)) b.cone(0xf8faff, x, h * 0.84 - 6, z, w * 0.28, h * 0.34, w * 0.28, 0, a);
      }
    } else {
      b.orb(0x407dbd, -105, 55, -338, 127);
      b.ring(0x88cce6, -105, 55, -338, 193, 193, 34, 1.39, 0, 0.27);
    }
    // The deck and collision share the same clipped corners and ramp breakpoints.
    for (const a of map.ridges) {
      const geo = new T.PlaneGeometry(a.w, a.d, a.w, a.d);
      const pos = geo.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const edge = Math.min(a.w / 2 - Math.abs(pos.getX(j)), a.d / 2 - Math.abs(pos.getY(j)));
        pos.setZ(j, a.h * Math.min(1, Math.max(0, edge / a.slope)) + 0.055);
      }
      geo.computeVertexNormals();
      const tex = texture.clone();
      tex.repeat.set(2, 2);
      tex.needsUpdate = true;
      textures.push(tex);
      const ramp = mesh(geo, new T.MeshLambertMaterial({ map: tex, color: id >= 6 ? 0xd4ecff : 0xf6dfb6 }));
      ramp.rotation.x = -pi / 2;
      ramp.position.set(a.x, 0, a.z);
    }
    const liftMeshes = map.platforms.map((a) => {
      const platform = ST.batch();
      platform.box(metal, 0, -0.54, 0, a.w, 1.08, a.d);
      for (const s of [-1, 1]) {
        platform.box(light, s * 4.2, -0.04, 0, 0.31, 0.13, 9);
        platform.box(gold, 0, -0.04, s * 4.2, 8.36, 0.13, 0.31);
      }
      platform.ring(light, 0, 0.035, 0, 5, 5, 0.15, pi / 2);
      return mesh(platform.build());
    });
    const pillars = [];
    for (const side of [-1, 1]) {
      const column = ST.batch();
      column.tube(id >= 6 ? metal : stone, 0, 7, 0, 3, 14, 3);
      for (const y of [0.45, 1.5, 10, 13.5]) column.tube(y === 10 ? light : gold, 0, y, 0, 3.66, 0.68, 3.66);
      column.gem(0xff5644, 0, 14.6, 0, 2.9, 3.8, 2.9);
      const o = mesh(column.build());
      o.visible = false;
      pillars.push({ o, side });
    }
    for (const a of [...map.floors, ...rooms]) {
      const tex = texture.clone();
      tex.repeat.set(a.w / 16, a.d / 16);
      tex.needsUpdate = true;
      textures.push(tex);
      let geo;
      if (a.cut) {
        const x = a.w / 2,
          z = a.d / 2,
          k = a.cut;
        const shape = new T.Shape(
          [
            [-x + k, -z],
            [x - k, -z],
            [x, -z + k],
            [x, z - k],
            [x - k, z],
            [-x + k, z],
            [-x, z - k],
            [-x, -z + k],
          ].map(([u, v]) => new T.Vector2(u, v)),
        );
        geo = new T.ShapeGeometry(shape);
        const uv = geo.attributes.uv;
        for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) / a.w + 0.5, uv.getY(j) / a.d + 0.5);
        for (const side of [-1, 1])
          for (const end of [-1, 1]) {
            b.box(
              id >= 6 ? light : shade,
              a.x + side * (x - k * 0.5),
              0.15,
              a.z + end * (z - k * 0.5),
              k * 1.415,
              0.34,
              0.61,
              0,
              (end * side * pi) / 4,
            );
          }
      } else geo = new T.PlaneGeometry(a.w, a.d);
      const plane = mesh(geo, new T.MeshLambertMaterial({ map: tex }));
      plane.rotation.x = -pi / 2;
      plane.position.set(a.x, a.link ? 0.035 : a.raised ? 0.018 : 0, a.z);
      if (!a.cut) b.box(id >= 6 ? metal : shade, a.x, -1.31, a.z, a.w, 2.58, a.d);
      else {
        const slab = mesh(
          new T.ExtrudeGeometry(geo.parameters.shapes, { depth: 2.65, bevelEnabled: false }),
          new T.MeshLambertMaterial({ color: id >= 6 ? metal : shade }),
        );
        slab.rotation.x = -pi / 2;
        slab.position.set(a.x, -2.69, a.z);
      }
      if (a.link) {
        if ([1, 4, 5].includes(id)) {
          for (let j = 0; j < 24; j++) {
            const z = a.z + ((j - 11.5) * a.d) / 24;
            b.box(j % 2 ? 0x814629 : 0x976243, a.x, 0.036, z, a.w, 0.08, a.d / 25);
            for (const s of [-1, 1]) {
              const x = a.x + s * a.w * 0.5,
                y = 2 + 6 * ((j - 11.5) / 11.5) ** 2;
              b.box(0x47301f, x, y, z, 0.19, 0.22, a.d / 21, Math.atan((-24 * (j - 11.5)) / (11.5 * a.d)));
              if (j % 2 === 0) b.tube(0x60452c, x, y * 0.5, z, 0.14, y, 0.14);
            }
          }
        }
        for (const k of [-1, 1])
          for (let j = -3; j <= 3; j++) {
            const x = a.x + k * a.w * 0.5,
              z = a.z + j * (a.d / 7);
            b.box(id >= 6 ? metal : stone, x, 0.38, z, 0.68, 0.78, 5.49);
            b.box(id >= 6 ? light : sand, x, 0.95, z, 1, 1.92, 1);
          }
        const gate = mesh(
          new T.PlaneGeometry(a.w, 5),
          new T.MeshBasicMaterial({ color: 0x54faff, transparent: true, opacity: 0.32, side: T.DoubleSide }),
        );
        gate.position.set(a.x, 2.5, a.z + a.d / 2 - 2);
        gates.push({ gate, link: a.link });
      }
    }
    for (const c of centres) {
      const { x, z, w, i } = c;
      for (const k of [-1, 1]) {
        const bx = x + (k * w) / 2;
        for (let j = -5; j <= 5; j++) {
          const zz = z + j * 9;
          if (rooms.some((a) => a.i === i && k === a.side && Math.abs(a.z - zz) < 12)) continue;
          if (id === 1 || id === 5)
            b.rock(id === 1 ? 0xb86638 : 0x52663b, bx + k * 10, 4, zz, 20, 17 + rand() * 21, 16);
          if ([0, 1, 2, 4, 5].includes(id)) tree(b, bx + k * 2.7, zz, 5 + rand() * 10, id);
          else if (id === 3) tower(b, bx + k * 11, zz, 13, 9 + rand() * 26, 8, id);
        }
        if (id === 0 || id === 4) {
          for (let j = -2; j <= 2; j++) chalet(b, bx + k * 25, z + 18 * j, 11, 8 + rand() * 7, 12, id === 4);
          if (id === 0) {
            const cx = bx + k * 10;
            b.box(0xffedcc, cx, 12, z - 22, 7, 24, 7);
            b.roof(0x55434a, cx, 30, z - 22, 8, 13, 8);
            b.tube(0xffefb5, cx, 20, z - 18.42, 4, 0.26, 4, pi / 2);
            b.box(0x382a24, cx, 20.6, z - 18.22, 0.24, 1.68, 0.1);
            b.box(0x382a24, cx + 0.59, 20, z - 18.22, 1.29, 0.19, 0.1);
            b.box(gold, cx, 37, z - 22, 0.33, 3, 0.35);
            b.box(gold, cx, 37.42, z - 22, 1.62, 0.33, 0.35);
          } else {
            b.box(0x21242b, x, 14, z - 18, 137, 0.11, 0.11);
            const cabin = ST.batch();
            cabin.box(0xb82d28, 0, 0, 0, 5, 3.5, 3);
            cabin.box(0x355378, 0, 0.61, 0, 5.12, 1.48, 3.1);
            cabin.box(metal, 0, 2.4, 0, 0.35, 2, 0.35);
            animate(mesh(cabin.build()), (o, t) => o.position.set(x + Math.sin(t * 0.21 + k) * 60, 10.9, z - 18));
          }
        }
        if ([1, 2, 5].includes(id)) {
          statue(b, bx + k * 8, z - 26, 19 + i * 6);
          if (id === 2) {
            b.roof(stone, bx + k * 49, 27, z - 42, 95, 59, 95);
            b.roof(gold, bx + k * 49, 54, z - 42, 9, 6, 9);
          } else {
            const fall = mesh(
              new T.PlaneGeometry(11, 37),
              new T.MeshBasicMaterial({ color: 0x87e4ff, side: T.DoubleSide, transparent: true, opacity: 0.78 }),
            );
            fall.position.set(bx + k * 8, 14, z + 17);
            fall.rotation.y = pi / 2;
            for (let j = 0; j < 7; j++) {
              const strip = mesh(new T.BoxGeometry(0.21, 5, 1), new T.MeshBasicMaterial({ color: 0xecffff }));
              animate(strip, (o, t) => o.position.set(bx + k * 7.7, 31 - ((t * 16 + j * 5.5) % 36), z + 12 + j * 1.49));
            }
          }
        }
      }
      if (id === 0 || id === 4) {
        for (let j = 0; j < 530; j++) {
          const xx = x + (rand() - 0.5) * w,
            zz = z + (rand() - 0.5) * 92;
          if (Math.abs(xx - x) > 7 && id === 0) b.cone(j % 12 ? 0x709f25 : 0xffdf98, xx, 0.14, zz, 0.18, 0.46, 0.18);
        }
      }
      if (id === 3) {
        const sign = ST.monster(2, true)[0];
        const burger = mesh(sign);
        burger.position.set(x + 29, 18, z - 40);
        burger.scale.setScalar(6);
        animate(burger, (o, t) => (o.rotation.y = t * 0.65));
        for (let j = 0; j < 38; j++)
          b.box(
            j % 3 ? 0xa08576 : 0x535564,
            x - 43 + rand() * 6,
            0.37,
            z - 38 + rand() * 76,
            1.42,
            0.8,
            1.7,
            rand(),
            rand(),
            rand(),
          );
      }
      if (id === 5 || id === 7) {
        const gear = ST.batch();
        for (let j = 0; j < 12; j++)
          gear.box(j % 2 ? gold : light, Math.sin((j * pi) / 6) * 5, Math.cos((j * pi) / 6) * 5, 0, 1.31, 1.31, 1);
        gear.ring(id === 5 ? stone : metal, 0, 0, 0, 12, 12, 8);
        const wheel = mesh(gear.build());
        wheel.position.set(x - 32, 10, z - 41);
        animate(wheel, (o, t) => (o.rotation.z = t * 0.47));
      }
      if (id === 6) {
        b.box(metal, x, 0.016, z, 8, 0.02, 95);
        const belt = ST.batch();
        for (let j = 0; j < 30; j++) belt.box(0x9fa1ac, 0, 0.04, j * 3 - 44, 7.74, 0.064, 1.9);
        animate(mesh(belt.build()), (o, t) => o.position.set(x, 0, z + 2 - ((t * 4) % 3)));
      }
      if (id === 7)
        for (let j = 0; j < 9; j++) {
          const slab = ST.batch();
          slab.box(metal, 0, 0, 0, 14, 2, 14);
          slab.box(light, 0, 0.51, 0, 14.2, 0.26, 14.2);
          animate(mesh(slab.build()), (o, t) =>
            o.position.set(x + 72 * Math.sin(j * 2.4), 8 + Math.sin(t + j) * 4, z + 67 * Math.cos(j * 2.4)),
          );
        }
    }

    for (const a of map.blocks) {
      const { x, z, w, h, d } = a;
      if (id === 6 || id === 7 || a.diner || a.owner || a.tomb) continue;
      if (id === 0 || id === 4) chalet(b, x, z, w, h, d, id === 4);
      else if ([1, 2, 5].includes(id)) {
        if (w > 8) statue(b, x, z, w);
        else {
          column(b, x, z, h * 1.36, id === 5);
          b.roof(gold, x, h * 1.46, z, w * 0.71, h * 0.21, w * 0.71);
        }
      } else tower(b, x, z, w, h, d, id);
    }
    if (id === 2 || id === 5 || id === 1) {
      temple(b, centres[2].x, centres[2].z - 98, 2.41, id === 5);
      for (const k of [-1, 1]) temple(b, map.links[0].x + 53 * k, map.links[0].z, 1.18, id === 5);
    }
    for (const r of rooms) {
      const x = r.door.x,
        z = r.z,
        s = r.side,
        col = id >= 6 ? metal : stone;
      for (const k of [-1, 1]) {
        b.box(col, x, 3, z + k * 5.49, 1, 6, 5);
        b.box(col, r.x, 3, z + k * 8, 18, 6, 0.68);
      }
      b.box(col, r.x, 6, z, 18, 0.6, 16);
      b.box(col, x + s * 17, 3, z, 0.7, 6, 16);
      const panel = ST.batch();
      panel.box(id >= 6 ? 0x555669 : shade, 0, 2.92, 0, 0.98, 5.88, 6);
      panel.orb(gold, -0.52 * s, 1.57, 0, 0.14, 0.52, 0.75);
      for (let j = -1; j <= 1; j++) panel.orb(gold, -0.52 * s, 2.1 - 0.12 * Math.abs(j), j * 0.36, 0.14, 0.32, 0.24);
      const door = mesh(panel.build());
      door.position.set(x, 0, z);
      doors.push(door);
      if (r.id === 0) {
        for (let j = 0; j < 5; j++)
          b.box(j === 2 ? gold : metal, r.x + s * 2, 0.34 + j * 0.22, z, 3 - j * 0.27, 0.2, 3 - j * 0.27);
        const relic = ST.weaponModel(r.reward, false);
        relic.scale.setScalar(2.6);
        scene.add(relic);
        animate(relic, (o, t) => {
          o.visible = !r.found;
          o.position.set(r.x + s * 2, 1.98 + 0.17 * Math.sin(3 * t), z);
          o.rotation.y = t;
        });
      }
      if (r.id === 1) {
        b.box(gold, r.x, 0.78, z, 1, 1.56, 1);
        b.orb(gold, r.x, 2.21, z, 1.18, 1.46, 1.22);
        b.orb(shade, r.x, 2.73, z, 1.28, 0.63, 1.26);
        if (location.protocol !== 'file:') {
          const portrait = new T.TextureLoader().load('../assets/cast/' + r.who + '.webp');
          portrait.colorSpace = T.SRGBColorSpace;
          const face = mesh(
            new T.PlaneGeometry({ martin: 1, lara: 1200 / 1350, diana: 475 / 711 }[r.who], 1),
            new T.MeshBasicMaterial({ map: portrait, alphaTest: 0.3, side: T.DoubleSide }),
          );
          face.position.set(r.x - s * 0.68, 2.21, z);
          face.scale.setScalar(1.52);
          face.rotation.y = (-s * pi) / 2;
        }
      }
      if (r.id === 2) {
        for (let j = -2; j <= 2; j++)
          for (let k = 0; k < 2; k++) {
            const xx = r.x + s * (3.5 + k * 3.3),
              zz = z + j * 2.5;
            if (id === 0 || id === 4) chalet(b, xx, zz, 1.8, 1 + k, 1.6, id === 4);
            else if (id === 2 || id === 5 || id === 1) statue(b, xx, zz, 1.5 + k * 0.5);
            else tower(b, xx, zz, 1.4, 1.9 + rand() * 1.6, 1.3, id);
          }
      }
      if (r.id === 2)
        for (let j = -1; j <= 1; j++) {
          const burger = mesh(ST.monster(2, true)[0]);
          animate(burger, (o, t) => {
            o.position.set(r.x + s * 3, 1.4 + 0.6 * Math.sin(t * 8 + j), z + j * 3);
            o.rotation.set(0, t * 4, 0.34 * Math.sin(t * 5));
          });
        }
      if (r.id === 3) {
        for (let j = 0; j < 5; j++) b.ring(j % 2 ? gold : metal, r.x, 0.19 + j * 0.16, z, 3.1, 3.1, 0.66, pi / 2);
        b.box(light, r.x, 0.91, z, 3, 0.13, 2.5);
      }
      if (r.id === 3)
        for (let j = -2; j <= 2; j++) {
          b.tube(0xb43769, r.x + 3, 0.32, z + j * 2.59, 3, 0.63, 2.4);
          b.orb(0xfac69c, r.x + 3, 0.65, z + j * 2.59, 2.47, 0.46, 2.1);
        }
      if (r.id === 4) {
        b.tube(
          [0xdf6936, 0x588b3b, 0xeab025, 0xf73d29, 0xe1f3ff, 0x328e91, 0x767984, 0x8146de][id],
          r.x + s * 4,
          2.25,
          z,
          4,
          4.5,
          4,
        );
        b.tube(0x999999, r.x + s * 4, 4.5, z, 4.16, 0.29, 4.16);
      }
    }

    const ship = saucer();
    for (let j = 0; j < 10; j++) {
      const o = mesh(ship);
      o.scale.setScalar(j === 0 ? (menu ? 1.6 : id === 7 ? 3 : 1.98) : 0.44 + rand() * 0.65);
      animate(o, (a, t) => {
        a.position.set(
          Math.sin(t * 0.15 + j * 81 + id * 0.84) * (j ? 112 : menu ? 44 : 65),
          j ? 24 + 17 * Math.sin(j + 4) + Math.sin(t + j) * 4 : 36 + Math.sin(t * 0.33) * 6,
          -49 - j * 32 + Math.cos(t * 0.19 + j) * 14,
        );
        a.rotation.set(0.14, t * 0.46, 0.093 * Math.sin(t));
      });
    }
    if (menu) {
      temple(b, 11, -48, 1.39);
      statue(b, -23, -13, 19);
      statue(b, 34, -6, 24);
    }
    ST.landmarks(scene, map, b, mat, animate, rand);
    const pickups = map.items
      .filter((a) => a.g >= 0)
      .map((a) => {
        const gun = ST.weaponModel(a.g, false);
        gun.scale.setScalar(2.14);
        scene.add(gun);
        return [gun, a];
      });
    flush();
    const points = new Float32Array(630 * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = rand() * 180 - 90;
      points[i + 1] = rand() * 45;
      points[i + 2] = rand() * 149 - 74;
    }
    const dust = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(points, 3)),
      new T.PointsMaterial({
        size: id === 4 ? 0.18 : 0.093,
        color: id === 4 ? 0xffffff : 0xffdd88,
        transparent: true,
        opacity: 0.75,
      }),
    );
    scene.add(dust);
    return {
      tick(t, cam, cleared, game) {
        map.activeTask = game?.task;
        map.clock = game?.time;
        map.split = game?.mountainOpen;
        for (const { o, side } of pillars) {
          const a = map.blocks.find((b) => b.owner && b.side === side);
          o.visible = !!a;
          if (a) o.position.set(a.x, 0, a.z);
        }
        liftMeshes.forEach((o, j) => {
          const a = map.platforms[j];
          o.position.set(a.x, a.h, a.z);
        });
        sky.position.copy(cam.position);
        sky.material.uniforms.clock.value = t;
        dust.position.set(Math.sin(t * 0.3) * 16, id === 4 ? -((t * 2) % 12) : Math.sin(t) * 2, cam.position.z - 25);
        for (const f of movers) f(t);
        for (const [gun, a] of pickups) {
          gun.visible = !a.taken && !menu;
          gun.position.set(a.x, map.height(a.x, a.z) + 1.05 + 0.14 * Math.sin(t * 3), a.z);
          gun.rotation.y = t * 1.38;
        }
        gates.forEach(({ gate: o, link }) => {
          o.visible = cleared < link;
          o.material.opacity = 0.28 + 0.09 * Math.cos(t * 4);
        });
        doors.forEach((o, i) => (o.visible = !rooms[i].open));
      },
      dispose() {
        for (const t of textures) t.dispose();
        sky.material.uniforms.field.value.dispose();
      },
    };
  }
  ST.scenery = scenery;
})();
