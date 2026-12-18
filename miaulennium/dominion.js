// Orbital Dominion. Kollisionsgeometrie aus maps.js, eigene Oberflächen und Kulissen.
// Alle unbeweglichen Bauteile liegen in gemeinsamen Puffern je Material und Sektor.
(() => {
  'use strict';
  const T = THREE,
    M = globalThis.MIA,
    PI = Math.PI,
    sides = [-1, 1];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const blue = 0x38cfff,
    amber = 0xffba4d,
    white = 0xc6f8ff,
    alloy = 0x95adc3,
    iron = 0x27394d,
    dark = 0x0c192a,
    bronze = 0xbf8344,
    rim = 0x526b83;
  // Das lokale Blender-Modell hat neun unkomprimierte Primitiven im selben Bezugssystem.
  // Zugriff nur auf die vollständig eingebettete Datei, auch bei geöffnetem file://.
  function shipGeometry() {
    const data = Uint8Array.from(atob(M.asset('dominion/kestrel.glb').split(',')[1]), (c) => c.charCodeAt(0));
    const header = new DataView(data.buffer);
    if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2) throw Error('Kestrel GLB');
    const offset = header.getUint32(12, true) + 20;
    const gltf = JSON.parse(new TextDecoder().decode(data.subarray(20, offset)));
    function array(i) {
      const a = gltf.accessors[i],
        v = gltf.bufferViews[a.bufferView];
      const Type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
      if (!Type || v.byteStride || a.sparse) throw Error('Kestrel Attribut');
      return new Type(
        data.buffer,
        offset + 8 + (v.byteOffset || 0) + (a.byteOffset || 0),
        a.count * (a.type === 'VEC3' ? 3 : 1),
      );
    }
    const g = new T.BufferGeometry(),
      pos = [],
      norm = [],
      index = [],
      colors = [];
    for (const obj of gltf.meshes)
      for (const p of obj.primitives) {
        const material = gltf.materials[p.material],
          color = material.pbrMetallicRoughness.baseColorFactor;
        const base = pos.length / 3,
          coords = array(p.attributes.POSITION);
        for (const a of array(p.indices)) index.push(base + a);
        for (const a of coords) pos.push(a);
        for (const a of array(p.attributes.NORMAL)) norm.push(a);
        const v = material.name === 'burner' || material.name === 'light' ? 3 : 1;
        for (let a = 0; a < coords.length; a += 3) colors.push(v * color[0], v * color[1], v * color[2]);
      }
    for (const [k, a] of Object.entries({ position: pos, normal: norm, color: colors }))
      g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    // Planare Abwicklung je Facette. Die Winkel bleiben auch an den Tragflächen stabil.
    const uv = [];
    for (let i = 0; i < pos.length; i += 3) {
      const side = Math.abs(norm[i]) > 0.67,
        top = Math.abs(norm[i + 1]) > 0.67;
      uv.push((side ? pos[i + 2] : pos[i]) / 3.1 + 0.53, (top ? pos[i + 2] : pos[i + 1]) / 3.1 + 0.15);
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    return g;
  }
  function canvas(w, h, paint) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    paint(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  // Licht und Abschattung an den Scheitelpunkten vorberechnen. Die Kosten fallen
  // nur beim Betreten an. Dynamische Geschosse beleuchten diese Flächen zusätzlich.
  function bake(map) {
    const lights = [],
      grid = new Map();
    function bin(x, z) {
      return Math.floor(x / 6) * 512 + Math.floor(z / 6);
    }
    for (const b of map.boxes) {
      if (b.style === 'glass' || b.h < 0.55) continue;
      const [w, h, d] = [b.w / 2, b.h / 2, b.d / 2];
      for (let x = Math.floor((b.x - w - 2.5) / 6); x <= Math.floor((b.x + w + 2.5) / 6); x++)
        for (let z = Math.floor((b.z - d - 2.5) / 6); z <= Math.floor((b.z + d + 2.5) / 6); z++) {
          const cell = 512 * x + z;
          if (!grid.has(cell)) grid.set(cell, []);
          grid.get(cell).push({ b, w, h, d });
        }
    }
    const add = (x, y, z, r, col, level) => lights.push([x, y, z, r * r, new T.Color(col).multiplyScalar(level)]);
    add(0, 6, 0, 19, 0x20b9ff, 4.25);
    add(0, 17, 0, 18, 0x45dbff, 2);
    for (const s of sides) {
      const c = s < 0 ? 0xff3024 : 0x1572ff;
      add(55 * s, 2, 1, 10, c, 2.8);
      add(42 * s, 5, 1, 10, c, 1.55);
      add(52 * s, 11, -11, 19, 0xb2dfff, 1.9);
      add(51 * s, 5, 15, 12, 0xff8f48, 1.55);
      add(61 * s, 4, 1, 7, 0xffca80, 1.4);
      add(61 * s, 11, -3, 11, 0x3eb9ff, 2.2);
      add(28 * s, 5, 14, 11, 0xff762e, 3.9);
      add(29 * s, 5, 0, 12, c, 1.1);
      add(15 * s, 10, 9, 10, 0xffb363, 1.98);
      add(8 * s, 8.7, 11.7, 7, 0x70cdff, 1.84);
      add(11.6 * s, 7.8, -4.8, 6, 0x5eb5ee, 1.48);
      add(10 * s, 9, -14, 11, 0xa2dbff, 1.65);
      add(11 * s, -3.2, -4, 7, 0x06fcff, 1.5);
      add(10 * s, -3, 12, 8, 0xf79446, 1.85);
      for (const x of [7, 23, 37, 60]) add(x * s, x > 40 ? 3 : -3, 26, 8, x === 23 ? 0x1caaff : 0xff943a, 2.1);
    }
    return function light(b, x, y, z, n, base) {
      let occlusion = 1;
      for (const entry of grid.get(bin(x, z)) || []) {
        const a = entry.b;
        if (a === b) continue;
        const dx = Math.max(0, Math.abs(x - a.x) - entry.w),
          dy = Math.max(0, Math.abs(y - a.y) - entry.h),
          dz = Math.max(0, Math.abs(z - a.z) - entry.d);
        if (n.y > 0.8 && a.y + entry.h <= y + 0.05) continue;
        const dist = dx * dx + dy * dy + dz * dz;
        if (dist < 5) occlusion = Math.min(occlusion, 0.24 + 0.76 * Math.min(1, Math.sqrt(dist) / 2.2));
      }
      const day = z < -20 || y > 13 ? 1.21 : y < -0.8 ? 0.51 : 0.82;
      let red = 0.59 * day,
        green = 0.72 * day,
        blue = 0.88 * day;
      for (const [lx, ly, lz, r, c] of lights) {
        const dx = lx - x,
          dy = ly - y,
          dz = lz - z,
          d = dx * dx + dy * dy + dz * dz;
        if (d >= r) continue;
        const f =
          (1 - d / r) ** 2 * (0.22 + 0.83 * Math.max(0, (dx * n.x + dy * n.y + dz * n.z) / Math.sqrt(d + 0.01)));
        red += c.r * f;
        green += c.g * f;
        blue += c.b * f;
      }
      base.r *= red * occlusion;
      base.g *= green * occlusion;
      base.b *= blue * occlusion;
    };
  }
  // Die Glanzlichter liegen auf den grossen Rumpfplatten, Nieten und Fugen bleiben matt.
  function skin(map) {
    map.wrapS = map.wrapT = T.RepeatWrapping;
    const m = new T.MeshPhongMaterial({
      map,
      vertexColors: true,
      shininess: 31,
      specular: 0x8b9aaa,
      bumpMap: map,
      bumpScale: 0.032,
    });
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        'vec3 wear = texture2D(map,vMapUv).rgb; diffuseColor.rgb *= clamp(0.56 + wear*3.28,0.45,1.56);',
      );
    };
    return m;
  }
  M.flight = (scene) => {
    const t = new T.TextureLoader().load(M.asset('dominion/armour.webp'));
    t.colorSpace = T.SRGBColorSpace;
    const hull = shipGeometry(),
      metal = skin(t);
    const sun = new T.DirectionalLight(0xffe7c5, 3.15),
      edge = new T.DirectionalLight(0x76eaff, 3.4);
    sun.position.set(1, 7, 1);
    edge.position.set(-3, 3, -7);
    scene.add(sun, edge, new T.HemisphereLight(0x9aceff, 0x43344c, 1.14));
    const plume = canvas(256, 128, (c, w, h) => {
      const g = c.createRadialGradient(113, 64, 0, 113, 64, 64);
      g.addColorStop(0, '#f1ffff');
      g.addColorStop(0.15, '#65f7ffcc');
      g.addColorStop(0.5, '#00a1ff44');
      g.addColorStop(1, '#005aff00');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    const pilots = [];
    for (const i of [0, 1, 2]) {
      const craft = new T.Mesh(hull, metal);
      scene.add(craft);
      pilots.push(craft);
      for (const s of sides) {
        const fire = new T.Sprite(
          new T.SpriteMaterial({ map: plume, depthWrite: false, blending: T.AdditiveBlending, transparent: true }),
        );
        fire.position.set(-8.45, 2.15, 2.25 * s);
        fire.scale.set(13.5, 3.4, 1);
        craft.add(fire);
      }
    }
    return (t, cam) => {
      cam.position.set(0, 1.88, 20);
      cam.fov = 43;
      cam.lookAt(0, 0, 0);
      const k = Math.min(1, cam.aspect / 1.62);
      for (const [i, o] of pilots.entries()) {
        const u = t * 0.29 + i;
        o.position.set(
          (-4.5 + (i ? 10 - i * 7 : 0) + Math.sin(u * 0.61) * 0.79) * k,
          (i ? (i === 1 ? 3.85 : -5.1) : -2.32) + 0.37 * Math.sin(u),
          i ? -14 - i * 4 : 0,
        );
        o.rotation.order = 'YXZ';
        o.rotation.set(
          -0.34 + 0.097 * Math.sin(u),
          i ? 2.69 : 2.49 + 0.1 * Math.sin(0.47 * t),
          -0.058 + 0.069 * Math.cos(u),
        );
        o.scale.setScalar(k * (i ? 0.35 : 0.98));
      }
    };
  };
  M.dominion = (scene, map, settings) => {
    const lean =
      settings.resolution <= 75 || (settings.detail ?? (matchMedia('(pointer:coarse)').matches ? 0 : 1)) === 0;
    const frames = [],
      staticBuffers = new Map(),
      loader = new T.TextureLoader(),
      bakeVertex = bake(map);
    const appearance = {},
      geometryCache = new Map();
    const texture = (name) => {
      const t = loader.load(M.asset('dominion/' + name + '.webp'));
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = lean ? 2 : 6;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      return t;
    };
    const floor = texture('plate'),
      armour = texture('armour'),
      horizon = texture('horizon');
    const warn = canvas(256, 64, (c, w, h) => {
      c.fillStyle = '#141c23';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#efaf49';
      for (let i = -64; i < 321; i += 64) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + 34, 0);
        c.lineTo(i, 64);
        c.lineTo(i - 34, 64);
        c.fill();
      }
      for (let i = 0; i < 1900; i++) {
        c.fillStyle = i % 2 ? '#0004' : '#fff2';
        c.fillRect((i * 313) % 256, (i * i * 37.49) % 64, 1, 1.6);
      }
    });
    warn.wrapS = warn.wrapT = T.RepeatWrapping;
    const glow = canvas(128, 128, (c, w, h) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [a, b] of [
        [0, 1],
        [0.075, 0.7],
        [0.26, 0.27],
        [0.5, 0.095],
        [1, 0],
      ])
        g.addColorStop(a, 'rgba(255,255,255,' + b + ')');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    const brushed = (map, level, shine) =>
      new T.MeshPhongMaterial({
        map,
        vertexColors: true,
        shininess: shine,
        specular: level,
        ...(map && !lean ? { bumpMap: map, bumpScale: 0.055 } : {}),
      });
    const stationTime = { value: 0 };
    frames.push((t) => (stationTime.value = t));
    appearance.deck = brushed(floor, 0x354b65, 37);
    appearance.plate = brushed(armour, 0x637f9a, 27);
    appearance.metal = brushed(null, 0x526982, 34);
    // Die Puffer liegen bereits in Weltkoordinaten. Horizont und warme
    // Lichtleisten spiegeln sich abhängig vom Blickwinkel im blanken Metall.
    // Auf dem Deck trifft der reflektierte Strahl die Achse des Reaktors.
    // Dafür ist weder eine zweite Kamera noch eine Kopie der Szene nötig.
    if (!lean) {
      for (const key of ['deck', 'plate', 'metal']) {
        const mat = appearance[key];
        if (key === 'deck') mat.defines = { ...mat.defines, REACTOR_DECK: 1 };
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.stationClock = stationTime;
          shader.vertexShader =
            'varying vec3 stationPos;\n' +
            shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nstationPos=position;');
          shader.fragmentShader =
            'varying vec3 stationPos;uniform float stationClock;\n' +
            shader.fragmentShader.replace(
              '#include <opaque_fragment>',
              `
              vec3 viewDir=normalize(vViewPosition);
              vec3 reflection=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
              float grazing=1.-clamp(dot(viewDir,normal),0.,1.);
              float strip=1.-smoothstep(.012,.22,abs(reflection.y+.12*reflection.x-.28));
              float window=1.-smoothstep(.04,.25,abs(reflection.z+.74));
              float reflectance=.044+.14*grazing*grazing;
              vec3 sheen=vec3(.18,.42,.78)*strip + vec3(.72,.37,.105)*window*.64;
              #ifdef REACTOR_DECK
                float along=max(0.,-dot(stationPos.xz,reflection.xz)/(dot(reflection.xz,reflection.xz)+.001));
                vec3 point=stationPos+along*reflection;
                float miss=dot(point.xz,point.xz);
                float height=smoothstep(1.5,4.5,point.y)*(1.-smoothstep(11.,15.,point.y));
                float core=height*(1.-smoothstep(1.,24.,miss))*(1.-smoothstep(12.,22.,along));
                sheen*=.38;
                sheen+=core*vec3(.047,.47,.82);
                vec2 p=stationPos.xz;
                float sweep=abs(dot(p,vec2(cos(stationClock*.47),sin(stationClock*.47))));
                float rail=1.-smoothstep(.23,1.78,sweep);
                outgoingLight+=vec3(.02,.18,.41)*rail*(1.-smoothstep(3.,18.,length(p)));
                vec2 crane=vec2(abs(p.x)-52.,p.y+10.56-4.5*sin(.58*stationClock+sign(p.x)));
                float amberGlow=1.-smoothstep(.45,6.,length(crane));
                outgoingLight+=vec3(.44,.147,.022)*amberGlow;
              #endif
              outgoingLight+=sheen*reflectance*clamp(.31+diffuseColor.g*3.,.31,1.);
              #include <opaque_fragment>`,
            );
        };
      }
    }
    appearance.paint = brushed(warn, 0x2c3235, 19);
    appearance.lit = new T.MeshBasicMaterial({ vertexColors: true });
    appearance.glass = new T.MeshPhongMaterial({
      color: 0x377bb1,
      specular: 0x8adfff,
      shininess: 45,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });
    appearance.pool = new T.MeshBasicMaterial({
      map: glow,
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    appearance.shade = new T.MeshBasicMaterial({
      map: glow,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    });
    const disk = new T.PlaneGeometry(1, 1),
      unit = new T.BoxGeometry(1, 1, 1),
      barrel = new T.CylinderGeometry(0.5, 0.5, 1, lean ? 10 : 16);
    const p = V(),
      normal = V(),
      base = new T.Color(),
      color = new T.Color();
    const matrix = new T.Matrix4(),
      norm = new T.Matrix3(),
      turn = new T.Quaternion(),
      rad = new T.Euler();
    function write(geo, kind, tint, x, y, z, w, h, d, rot = null, b = null) {
      const cell = (x < -36 ? 'W' : x > 36 ? 'E' : 'C') + (y < -1 ? 'u' : 's'),
        id = kind + cell;
      if (!staticBuffers.has(id))
        staticBuffers.set(id, { kind, pos: [], normal: [], uv: [], color: [], indices: [] });
      const a = staticBuffers.get(id),
        start = a.pos.length / 3;
      if (rot?.isQuaternion) turn.copy(rot);
      else turn.setFromEuler(rad.set(...(rot || [0, 0, 0])));
      matrix.compose(p.set(x, y, z), turn, normal.set(w, h, d));
      norm.getNormalMatrix(matrix);
      const v = geo.attributes;
      color.set(tint);
      for (let i = 0; i < v.position.count; i++) {
        p.fromBufferAttribute(v.position, i).applyMatrix4(matrix);
        normal.fromBufferAttribute(v.normal, i).applyMatrix3(norm).normalize();
        a.pos.push(p.x, p.y, p.z);
        a.normal.push(normal.x, normal.y, normal.z);
        base.copy(color);
        if (b) bakeVertex(b, p.x, p.y, p.z, normal, base);
        a.color.push(base.r, base.g, base.b);
        const hor = Math.abs(normal.y) > 0.7,
          side = Math.abs(normal.x) > 0.7;
        const unit = kind === 'deck' ? 5 : kind === 'paint' ? 1.45 : 6;
        let ru = 1,
          rv = 1;
        if (kind === 'plate' || kind === 'deck' || kind === 'paint') {
          ru = Math.max(1, Math.round((side ? d : w) / unit));
          rv = Math.max(1, Math.round((hor ? d : h) / unit));
        }
        a.uv.push(v.uv.getX(i) * ru, v.uv.getY(i) * rv);
      }
      for (const i of geo.index.array) a.indices.push(i + start);
    }
    function box(x, y, z, w, h, d, c = iron, k = 'metal', rot = null, b = null) {
      let geo = unit;
      if (b && k !== 'glass') {
        const div = [w, h, d].map((s) => Math.max(1, Math.ceil(s / (lean ? 2 : 1.18)))),
          key = div.join('/');
        if (!geometryCache.has(key)) geometryCache.set(key, new T.BoxGeometry(1, 1, 1, ...div));
        geo = geometryCache.get(key);
      }
      write(geo, k, c, x, y, z, w, h, d, rot, b);
    }
    const cyl = (x, y, z, w, h, d, c, k = 'metal', rot) => write(barrel, k, c, x, y, z, w, h, d, rot);
    const pool = (x, y, z, w, d, c, k = 'pool', rx = -PI / 2, ry = 0) =>
      write(disk, k, c, x, y, z, w, d, 1, [rx, ry, 0]);
    function beam(a, b, w, d, c = iron, k = 'metal', pipe = false) {
      const v = V(...b).sub(V(...a)),
        ct = V(...a).lerp(V(...b), 0.5),
        len = v.length();
      const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize());
      write(pipe ? barrel : unit, k, c, ct.x, ct.y, ct.z, w, len, d, q);
    }
    function mesh(g, m, x, y, z, parent = scene) {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      parent.add(o);
      return o;
    }
    function sprite(x, y, z, width, height, tint, opacity = 0.57, parent = scene) {
      const o = new T.Sprite(
        new T.SpriteMaterial({
          color: tint,
          map: glow,
          blending: T.AdditiveBlending,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      );
      o.position.set(x, y, z);
      o.scale.set(width, height, 1);
      parent.add(o);
      return o;
    }
    function ring(x, y, z, r, t, c, lit = true, parent = scene) {
      const o = mesh(
        new T.TorusGeometry(r, t, 6, lean ? 32 : 64),
        lit ? new T.MeshBasicMaterial({ color: c }) : new T.MeshPhongMaterial({ color: c }),
        x,
        y,
        z,
        parent,
      );
      o.rotation.x = PI / 2;
      return o;
    }
    scene.background = new T.Color(0x01030a);
    scene.fog = new T.FogExp2(0x253c57, 0.0103);
    const sun = new T.DirectionalLight(0xffdfaa, 2.34);
    sun.position.set(23, 34, -50);
    const bounce = new T.DirectionalLight(0x74baff, 1.31);
    bounce.position.set(-21, 9, 31);
    scene.add(new T.HemisphereLight(0xc6e6ff, 0x4e4864, 1.12), sun, bounce);
    const backdrop = mesh(
      new T.SphereGeometry(381, 80, 48, 0, 2 * PI),
      new T.MeshBasicMaterial({ map: horizon, side: T.BackSide, fog: false, depthWrite: false }),
      0,
      0,
      0,
    );
    // Nur ein Planet im Norden. Die Ränder des Panoramas laufen in den Sternenhimmel aus.
    backdrop.geometry.scale(-1, 1, 1);
    backdrop.material.side = T.FrontSide;
    backdrop.material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 edges = min(vMapUv, 1. - vMapUv);
        float blend = smoothstep(.0,.065,min(edges.x,edges.y));
        diffuseColor.rgb = mix(vec3(.00035,.0007,.0024),diffuseColor.rgb,blend);`,
      );
    };
    horizon.repeat.set(2.32, 2.05);
    horizon.offset.set(-0.66, -0.422);
    horizon.wrapS = T.ClampToEdgeWrapping;
    horizon.wrapT = T.ClampToEdgeWrapping;
    backdrop.rotation.y = -PI / 2;
    backdrop.renderOrder = -9;
    frames.push((time, cam) => backdrop.position.copy(cam.position));
    const lightColor = (s) => (s < 0 ? 0xff4427 : 0x27a4ff);
    for (const b of map.boxes) {
      const { x, y, z, w, h, d, style: k } = b,
        s = Math.sign(x),
        c = lightColor(s);
      if (k === 'core' || k === 'ship') continue;
      if (k === 'glass') {
        box(x, y, z, w, h, d, white, 'glass');
        if (h < 0.5) {
          for (let i = -18; i <= 18; i += 6) box(i, 19.96, 0, 0.46, 0.43, 36, iron);
          for (let j = -18; j <= 18; j += 9) box(0, 19.93, j, 36, 0.35, 0.52, rim);
        } else {
          const along = w > d,
            L = along ? w : d,
            n = Math.ceil(L / 6);
          for (let i = 0; i <= n; i++) {
            const f = L * (i / n - 0.5);
            box(
              x + (along ? f : 0),
              y,
              z + (along ? 0 : f),
              along ? 0.18 : w + 0.05,
              h,
              along ? d + 0.06 : 0.18,
              iron,
            );
          }
          box(x, y + h / 2 - 0.09, z, w + 0.13, 0.18, d + 0.13, rim);
        }
        continue;
      }
      const ground = h < 1.4 && Math.min(w, d) > 1.45;
      const shade =
        {
          brace: 0xa7b8ce,
          crate: 0xbd956f,
          rail: 0x92aabb,
          roof: 0x8799af,
          armor: 0xb3c3d3,
          bulkhead: 0xb5c1cc,
          engine: 0x998776,
          airlock: 0xb6a085,
          grate: 0xb0c1d6,
          tunnel: 0xc0b5ab,
        }[k] || 0xcad5df;
      box(x, y, z, w, h, d, shade, ground ? 'deck' : 'plate', null, b);
      if (k === 'crate') {
        for (const j of sides) {
          box(x, y + 0.43 * j * h, z, w + 0.065, 0.16, d + 0.065, iron);
          box(x + 0.39 * j * w, y, z, 0.15, h + 0.04, d + 0.075, rim);
          box(x, y + 0.21 * h, z + j * (d / 2 + 0.015), w * 0.42, 0.085, 0.04, amber, 'lit');
        }
        pool(x, y - h / 2 + 0.02, z, w * 2.2, d * 2.2, 0x000000, 'shade');
      }
      if (k === 'rail' || (ground && y > 2)) {
        for (const j of sides) {
          const along = w > d;
          const Y = y + (k === 'rail' ? h / 2 + 0.015 : -0.04),
            X = x + (along ? 0 : j * (w * 0.5 + 0.02)),
            Z = z + (along ? j * (d * 0.5 + 0.02) : 0);
          box(X, Y, Z, along ? w : 0.065, 0.07, along ? 0.065 : d, Math.abs(x) > 17 ? c : blue, 'lit');
          if (k !== 'rail') box(X, Y - 0.17, Z, along ? w : 0.08, 0.22, along ? 0.08 : d, iron);
        }
      }
      if (k === 'brace' && h > 4) {
        for (let i = y - h / 2 + 0.36; i < y + h / 2; i += 3.4) {
          box(x, i, z, w + 0.16, 0.29, d + 0.16, iron);
          box(x, i + 0.23, z, w + 0.075, 0.064, d + 0.075, i > 1 ? rim : c, i > 1 ? 'metal' : 'lit');
        }
      }
    }
    for (const b of map.ramps) {
      const { x, y, z, w, d, h, sign: s, axis } = b,
        ax = axis === 'x',
        len = ax ? w : d,
        span = ax ? d : w,
        N = Math.ceil(len / 0.52);
      const ramp = new T.BoxGeometry(1, 1, 1),
        v = ramp.attributes.position;
      for (let i = 0; i < v.count; i++) if (v.getY(i) > 0) v.setY(i, s * (ax ? v.getX(i) : v.getZ(i)));
      ramp.computeVertexNormals();
      write(ramp, 'deck', 0xbcc9d4, x, y, z, w, h, d);
      const point = (f, u, dy) => [x + (ax ? len * f : u), y + s * h * f + dy, z + (ax ? u : len * f)];
      for (let i = 1; i < N; i++) {
        const f = i / N - 0.5;
        beam(
          point(f, -span / 2, 0.018),
          point(f, span / 2, 0.018),
          0.09,
          0.09,
          i % 6 === 0 ? amber : rim,
          i % 6 === 0 ? 'lit' : 'metal',
        );
      }
      for (const j of sides) {
        const e = j * (span / 2 - 0.1);
        beam(point(-0.5, e, 0), point(0.5, e, 0), 0.22, 0.22, iron);
        beam(point(-0.5, e, 0.115), point(0.5, e, 0.115), 0.056, 0.056, blue, 'lit');
      }
    }
    // Beschriftete, selbstleuchtende Schotts und Fahrwegmarkierungen.
    const signs = new Map();
    function placard(text, sub, x, y, z, w, h, ry = 0, tint = '#ffbb57', floor = false) {
      const key = [text, sub, tint, floor].join('/');
      if (!signs.has(key)) {
        const map = canvas(768, 192, (c, W, H) => {
          if (!floor) {
            c.fillStyle = '#0a1420';
            c.fillRect(0, 0, W, H);
            c.fillStyle = tint;
            c.fillRect(0, 0, 10, H);
            c.fillRect(758, 0, 10, H);
            for (let j = 0; j < 3; j++) {
              c.fillRect(33 + j * 19, 21, 10, 25);
              c.fillRect(688 + j * 19, 147, 10, 25);
            }
            c.fillStyle = '#8195a6';
            c.fillRect(27, 166, 592, 2);
            c.fillRect(166, 22, 575, 2);
          }
          c.textAlign = 'center';
          c.fillStyle = tint;
          c.font = 'italic 900 103px Arial';
          c.fillText(text, W / 2, sub ? 116 : 135, 684);
          if (sub) {
            c.font = 'bold 30px monospace';
            c.fillStyle = '#d2ecff';
            c.fillText(sub, W / 2, 155, 570);
          }
        });
        signs.set(
          key,
          new T.MeshBasicMaterial({ map, transparent: floor, depthWrite: !floor, opacity: floor ? 0.8 : 1 }),
        );
      }
      const o = mesh(disk, signs.get(key), x, y, z);
      o.scale.set(w, h, 1);
      o.rotation.order = 'YXZ';
      o.rotation.set(floor ? -PI / 2 : 0, ry, 0);
    }
    function hoop(x, y, z, w, top, c, alongX = true) {
      const align = (dx, dy, dz) => [x + (alongX ? dz : dx), y + dy, z + (alongX ? dx : dz)];
      const line = (a, b, width, depth, col, k) => beam(align(...a), align(...b), width, depth, col, k);
      for (const j of sides) {
        const a = [(j * w) / 2, 0, 0],
          b = [(j * w) / 2, top - 1.55, 0],
          d = [j * (w / 2 - 1.65), top, 0];
        line(a, b, 0.49, 0.49, iron);
        line(b, d, 0.55, 0.55, alloy);
        line([j * (w / 2 - 0.23), 0.62, 0], [j * (w / 2 - 0.23), top - 1.65, 0], 0.09, 0.09, c, 'lit');
        line([j * (w / 2 - 0.21), top - 1.75, 0], [j * (w / 2 - 1.75), top - 0.21, 0], 0.086, 0.086, c, 'lit');
        if (!lean) {
          const u = (j * w) / 2;
          line([u, 0.035, 0], [u, 0.46, 0], 0.61, 0.61, rim);
          line([u, 0.42, 0], [u, 0.49, 0], 0.63, 0.63, bronze);
          line([u, top - 1.94, 0], [u, top - 1.79, 0], 0.62, 0.62, rim);
        }
      }
      line([1.62 - w / 2, top, 0], [w / 2 - 1.62, top, 0], 0.56, 0.56, rim);
      line([1.8 - w / 2, top - 0.29, 0], [w / 2 - 1.8, top - 0.29, 0], 0.075, 0.075, white, 'lit');
    }
    // Turbinen und Strahlkanal. Der massive Kern ist auch in der Simulation fest.
    const reactor = new T.Group();
    reactor.position.y = 8;
    scene.add(reactor);
    for (const [y, r, h, c] of [
      [0.4, 4.42, 0.82, iron],
      [1, 4.31, 0.38, rim],
      [1.5, 4.14, 0.55, iron],
      [1.91, 3.87, 0.21, white],
      [2.4, 3.74, 0.7, iron],
      [7.94, 2.1, 10.8, 0x1189bc],
      [13.25, 3.37, 0.5, blue],
      [13.92, 3.94, 0.98, iron],
      [14.58, 4.21, 0.33, amber],
      [15.31, 4.35, 1.21, rim],
      [17.6, 2.66, 4.1, iron],
      [19.62, 6.14, 0.72, iron],
    ]) {
      cyl(0, y, 0, 2 * r, h, 2 * r, c, [amber, white, blue, 0x1189bc].includes(c) ? 'lit' : 'plate');
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8,
        s = Math.sin(a),
        c = Math.cos(a),
        point = (r, y) => [r * s, y, r * c],
        rot = [0, a, 0];
      for (const y of [0.68, 14.98]) {
        box(...point(4.15, y), 1.17, 1.25, 0.68, i % 2 ? alloy : bronze, 'metal', rot);
        box(...point(4.52, y), 0.83, 0.135, 0.05, i % 2 ? amber : white, 'lit', rot);
      }
      box(...point(2.105, 8), 0.26, 10.62, 0.05, i % 2 ? white : blue, 'lit', rot);
      if (i % 2 === 0) continue;
      for (const [y1, y2, r1, r2] of [
        [1, 3.4, 4.2, 3.45],
        [3.4, 12.2, 3.45, 3.45],
        [12.2, 15.3, 3.45, 4.18],
      ]) {
        beam(point(r1, y1), point(r2, y2), 0.69, 0.69, iron, 'metal', true);
        beam(point(r1 + 0.34, y1), point(r2 + 0.34, y2), 0.096, 0.096, amber, 'lit');
      }
      for (const h of [3.6, 5, 10, 12.18]) {
        cyl(...point(3.45, h), 0.91, 0.27, 0.91, alloy);
        if (!lean) {
          cyl(...point(3.45, h + 0.179), 0.83, 0.088, 0.83, dark);
          cyl(...point(3.45, h - 0.161), 0.81, 0.046, 0.81, bronze);
          box(...point(3.892, h), 0.26, 0.137, 0.047, dark, 'metal', rot);
          box(...point(3.926, h), 0.145, 0.052, 0.025, blue, 'lit', rot);
        }
      }
      if (!lean) {
        for (const h of [2.24, 13.98]) {
          box(...point(3.89, h), 0.95, 0.74, 0.19, dark, 'metal', rot);
          for (const j of [-1, 0, 1])
            box(
              ...point(4.002, h + 0.166 * j),
              0.75,
              0.064,
              0.064,
              j === 0 ? amber : bronze,
              j === 0 ? 'lit' : 'metal',
              rot,
            );
        }
        for (const h of [0.68, 14.98]) {
          box(...point(4.49, h + 0.336), 0.64, 0.17, 0.08, iron, 'metal', rot);
          box(...point(4.55, h + 0.336), 0.47, 0.074, 0.043, bronze, 'metal', rot);
        }
      }
      const blade = mesh(new T.BoxGeometry(0.43, 3.1, 0.55), appearanceCore(), 3.02 * s, 0, 3.02 * c, reactor);
      blade.rotation.set(-0.21, a, 0.12);
      beam(point(5.1, 19.65), point(16, 20), 0.64, 0.63, iron);
      if (!lean) sprite(...point(2.26, 7.76), 5, 11, blue, 0.56);
    }
    function appearanceCore() {
      return (appearance.shield ??= new T.MeshPhongMaterial({
        color: 0x172332,
        shininess: 46,
        specular: 0x9adef6,
      }));
    }
    for (const y of [3.85, 6.5, 9.4, 12.01]) ring(0, y, 0, 3, 0.063, white);
    const orbit = ring(0, 7.9, 0, 4.15, 0.073, 0x56edff),
      brace = ring(0, 8, 0, 4.28, 0.16, iron, false);
    frames.push((t) => {
      reactor.rotation.y = 0.47 * t;
      orbit.rotation.z = brace.rotation.z = 0.43 * Math.sin(t * 0.82);
      orbit.rotation.y = brace.rotation.y = 0.55 * t;
    });
    pool(0, 0.026, 0, 24, 24, 0x119fce);
    // Leuchtsäule mit gegenläufigen Plasmafilamenten. Die Zeit steuert nur die Darstellung.
    const stream = new T.ShaderMaterial({
      uniforms: { phase: { value: 0 } },
      vertexShader:
        'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 st;uniform float phase;
        void main(){
          float h=st.y, a=st.x*6.283185;
          float wave=sin(3.*a+6.*h-phase*1.8)+.36*sin(19.*a+32.*h+phase*4.);
          float fringe=abs(sin(7.*a-13.*h+phase+wave*.34));
          float mist=.06/(.11+fringe)+.04/(.11+abs(wave));
          float pulse=pow(.5+.5*cos(17.*h-2.6*phase),8.);
          float bridge=abs(sin(4.*a+10.*h+phase*.71+wave*.26));
          float filament=.0026/(.012+bridge*bridge);
          float collar=smoothstep(.27,.50,abs(h-.5));
          vec3 c=vec3(.008,.095,.251)+vec3(.18,.69,.96)*(mist+pulse*.29)
                 +vec3(.64,.91,1.)*(filament+collar*.24);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    });
    mesh(new T.CylinderGeometry(2.16, 2.16, 10.46, 40, 1, true), stream, 0, 7.84, 0);
    frames.push((t) => (stream.uniforms.phase.value = t));
    // Eine einzige mit dem Plasma gekoppelte Lichtquelle reicht bis an die Streben.
    if (!lean) {
      const flux = new T.PointLight(0x31cfff, 180, 17);
      flux.position.set(0, 8, 0);
      scene.add(flux);
      frames.push((t) => (flux.intensity = 182 + 36 * Math.sin(t * 2.6) + 17 * Math.sin(t * 4.9)));
    }
    for (const y of [2.92, 12.8]) {
      for (const s of sides) {
        sprite(s * 2.23, y, 0, 6.4, 2.9, 0x51cfff, 0.62);
        sprite(0, y, s * 2.23, 6.4, 2.9, 0x51cfff, 0.62);
      }
    }
    const stars = [];
    for (let j = 0; j < 2900; j++) {
      const a = j * 2.399963,
        b = Math.asin(1 - (2 * j) / 2900),
        r = 340 * Math.cos(b);
      if (Math.cos(a) < -0.15) continue;
      stars.push(Math.sin(a) * r, 340 * Math.sin(b), Math.cos(a) * r);
    }
    const starMesh = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)),
      new T.PointsMaterial({
        color: 0x90b8ea,
        size: 1.35,
        opacity: 0.78,
        transparent: true,
        fog: false,
        sizeAttenuation: false,
      }),
    );
    scene.add(starMesh);
    frames.push((t, c) => starMesh.position.copy(c.position));
    for (const s of sides) {
      const col = lightColor(s),
        team = s < 0 ? '#ff6542' : '#46cbff',
        unit = s < 0 ? '01' : '02',
        dock = s < 0 ? 'ALPHA' : 'BRAVO';
      // Vier gewaltige Strebepfeiler und die obere Wartungsbühne.
      for (const j of sides) {
        beam([15.6 * s, 11, 8 * j], [9 * s, 19.3, 8 * j], 1.12, 1.25, iron);
        beam([14.97 * s, 11.2, 8 * j], [8.58 * s, 19.2, 8 * j], 0.13, 0.13, amber, 'lit');
        box(15.6 * s, 13.2, 8 * j, 2.12, 0.75, 2.15, rim);
        box(15.6 * s, 10, 8 * j, 1.77, 0.11, 1.79, blue, 'lit');
        box(11.03 * s, 6.7, 4.55 * j, 0.18, 0.4, 8.95, iron);
        box(10.917 * s, 6.67, 4.55 * j, 0.04, 0.11, 8.82, white, 'lit');
        for (const u of [-0.5, 0.5]) {
          beam([15 * s + u, 5.9, 8 * j], [11 * s + u, 3.2, 8 * j], 0.18, 0.18, bronze, 'metal', true);
          beam([11 * s + u, 3.2, 8 * j], [11 * s + u, 6.35, 8 * j], 0.19, 0.19, rim, 'metal', true);
        }
      }
      for (const z of [-8, 8]) box(0, 19.1, z, 20, 1, 1.12, rim, 'plate');
      placard('DOCK ' + unit, '◀   ' + dock + '   ▶', 17.36 * s, 5.16, 0, 6.72, 1.41, (-s * PI) / 2, team);
      placard(dock + '   //   ' + unit, '', s * 41, 0.025, 0, 6, 2.1, (-s * PI) / 2, team, true);
      placard('AIRLOCK', 'EXTERIOR     •     LOW G', s * 17.43, 13.7, -11, 5.25, 1.57, (-s * PI) / 2);
      hoop(17.7 * s, 0, 0, 8.45, 6.19, col);
      // Leuchtbänder markieren die Schussachsen durch den verglasten Steg.
      for (const x of [20.7, 27.5, 35.5]) hoop(s * x, 0, 0, 11.37, 6.1, col);
      for (const j of sides) {
        box(s * 28, 0.02, j * 2.65, 19.95, 0.02, 0.14, alloy);
        box(s * 28, 0.026, j * 2.84, 19.95, 0.012, 0.08, col, 'lit');
        for (const x of [21, 23, 25, 27, 29, 31, 33, 35]) box(x * s, 0.029, j * 3.14, 0.085, 0.02, 0.38, alloy);
      }
      placard('CORE    ››', '', 29 * s, 0.04, 1.4, 5.9, 1.3, (s * PI) / 2, '#eaf5ff', true);
      // Geschwungene Aussenrippen, angedeuteter Druckkörper unter den Laufstegen.
      for (let x = 3; x < 44; x += 6) {
        const y = x < 16 ? 11 : x < 28 ? 11 - (x - 16) / 3 : 7;
        beam([s * x, y - 1, -32.65], [s * x, y - 6, -29], 0.52, 0.62, rim);
        beam([s * x, y - 1, -25.35], [s * x, y - 6, -29], 0.52, 0.62, rim);
        box(s * x, y - 0.55, -33, 0.9, 0.5, 0.22, amber, 'lit');
        box(s * x, y + 0.023, -32.7, 2.3, 0.035, 0.14, white, 'lit');
      }
      beam([s * 2, 1, -29], [s * 44, 1, -29], 2.1, 2.1, iron, 'metal', true);
      for (const z of [-20, -11, -2, 7, 16]) {
        // Kragarme des Hangardachs, Lichtkästen und Zuleitungen.
        box(52 * s, 14.35, z, 27.9, 1.31, 0.78, iron, 'plate');
        box(52 * s, 13.64, z, 26.8, 0.145, 1.16, rim);
        for (const j of sides) {
          beam([(52 + j * 13.48) * s, 10.2, z], [(52 + j * 8.72) * s, 14.07, z], 0.64, 0.82, rim);
          beam([(52 + j * 13.46) * s, 9.74, z], [(52 + j * 8.68) * s, 13.71, z], 0.15, 0.13, col, 'lit');
          box((52 + j * 6) * s, 13.52, z, 6.35, 0.145, 0.55, white, 'lit');
          if (!lean) sprite((52 + j * 6) * s, 13.28, z, 9, 2.35, 0xa8d6fa, 0.37);
        }
        box(52 * s, 13.4, z, 2.74, 0.63, 1.38, bronze, 'plate');
      }
      for (const x of [41, 42, 52, 62, 63]) {
        cyl(
          x * s,
          13.02,
          -1,
          x === 52 ? 0.88 : 0.49,
          40,
          x === 52 ? 0.88 : 0.49,
          x === 52 ? bronze : alloy,
          'metal',
          [PI / 2, 0, 0],
        );
        for (let z = -17; z <= 14; z += 6)
          cyl(x * s, 13.02, z, x === 52 ? 1.01 : 0.57, 0.25, x === 52 ? 1.01 : 0.57, dark, 'metal', [PI / 2, 0, 0]);
      }
      // Begehbarer Kommandostand mit Telemetrie und Landebahn.
      for (let j = 0; j < 5; j++) {
        const z = -7 + j * 1.51;
        box(63.32 * s, 8.67, z, 0.17, 1.55, 1.44, dark);
        box(63.215 * s, 8.74, z, 0.04, 1.16, 1.32, 0x06455e, 'lit');
        for (let n = 0; n < 6; n++)
          box(
            63.182 * s,
            8.37 + n * 0.151,
            z - 0.1,
            0.021,
            0.026,
            0.35 + 0.32 * Math.sin(j + n) + 0.28,
            n === 3 ? amber : blue,
            'lit',
          );
      }
      // Wartungsbrücke über der Kestrel. Laufwagen und Teleskopgreifer
      // reichen nur in den unbespielten Luftraum über der Parkposition.
      for (const j of sides) {
        box(s * 52 + 2.53 * j, 12.94, -10.56, 0.46, 0.63, 17.6, bronze, 'plate');
        box(s * 52 + 2.53 * j, 12.57, -10.56, 0.15, 0.1, 17.6, white, 'lit');
      }
      const crane = new T.Group(),
        arm = new T.Group(),
        girder = new T.BoxGeometry(1, 1, 1);
      crane.add(arm);
      scene.add(crane);
      const shell = new T.MeshPhongMaterial({ color: 0xd7a05b, map: armour, shininess: 36 });
      const darkMat = new T.MeshPhongMaterial({ color: 0x314660, specular: 0x6c9bb3, shininess: 28 });
      const lightBar = new T.MeshBasicMaterial({ color: amber });
      const trolley = mesh(girder, shell, 0, 0, 0, crane);
      trolley.scale.set(6.37, 0.94, 2.08);
      const socket = mesh(barrel, darkMat, 0, -1.35, 0, crane);
      socket.scale.set(1.59, 2.33, 1.59);
      const rod = mesh(barrel, shell, 0, 1.13, 0, arm);
      rod.scale.set(1.19, 2.73, 1.19);
      const grabber = mesh(girder, darkMat, 0, 0, 0, arm);
      grabber.scale.set(3.52, 0.71, 1.91);
      const strip = mesh(girder, lightBar, 0, -0.41, 0, arm);
      strip.scale.set(2.72, 0.15, 1.18);
      for (const j of sides) {
        const claw = mesh(girder, shell, 1.62 * j, -0.63, 0, arm);
        claw.scale.set(0.43, 1.81, 1.48);
        claw.rotation.z = -j * 0.31;
      }
      if (!lean) {
        const glow = sprite(0, -0.57, 0, 5.5, 2.41, amber, 0.75, arm);
        frames.push((t) => (glow.material.opacity = 0.58 + 0.17 * Math.cos(3.7 * t + s)));
      }
      frames.push((t) => {
        const a = 0.58 * t + s;
        crane.position.set(s * 52, 11.98, -10.56 + 4.5 * Math.sin(a));
        arm.position.y = -2.22 - 1.48 * Math.cos(a) ** 4;
        arm.rotation.y = 0.41 * Math.sin(a * 2);
      });
      placard(
        'FLIGHT CONTROL',
        'BERTH  ' + unit + '  /  UPPER DECK',
        65.5 * s,
        11.23,
        1,
        10.8,
        2.75,
        (-s * PI) / 2,
        team,
      );
      placard(dock, 'DOCK ' + unit + '   /   HOME', 58.05 * s, 6.61, 1, 6.6, 1.36, (-s * PI) / 2, team);
      placard('REACTOR', 'TRANSIT     1  •  2', 38.55 * s, 8.77, 0, 9.45, 2.53, (s * PI) / 2);
      placard('BAY  ' + unit, 'M    /    KESTREL', 38.53 * s, 3.45, -11.5, 8, 2.86, (s * PI) / 2, team);
      placard('SERVICE', 'MAINTENANCE    ▼', 61 * s, 7.17, 19.49, 5.6, 1.67, PI);
      placard(unit, '', 47 * s, 9.27, 19.59, 10.4, 6.71, PI, team);
      placard('KESTREL  //  ' + unit, '', 52 * s, 0.026, -6.17, 9.6, 1.51, s < 0 ? 0 : PI, '#f1c686', true);
      hoop(38.38 * s, 0, 0, 8.43, 6.25, col);
      for (const j of sides) {
        box(52 * s, 0.014, -12 + j * 4.54, 17.5, 0.025, 0.255, 0xffbc78, 'paint');
        box((52 + j * 8.72) * s, 0.014, -12, 0.25, 0.025, 9, bronze);
        box(52 * s, 0.022, 1 + j * 2.23, 25, 0.021, 0.13, col, 'lit');
        for (let x = 40; x <= 63; x += 2) box(x * s, 0.024, 1 + j * 2.53, 0.27, 0.016, 0.42, alloy);
        box(55 * s, 0.027, 1 + j * 1.79, 3.74, 0.02, 0.15, white, 'lit');
      }
      pool(52 * s, 0.02, -12, 29, 17, 0x000000, 'shade');
      pool(55 * s, 0.027, 1, 10.1, 10.1, col);
      for (const r of [1.35, 1.62, 1.68]) ring(55 * s, 0.046, 1, r, 0.037, col);
      for (let j = 0; j < 3; j++) {
        const z = [-4.6, 8.2, 17.66][j];
        box(57.94 * s, 3.16, z, 0.12, 5.9, 1.55, iron);
        box(57.858 * s, 3.16, z, 0.065, 5.35, 0.24, col, 'lit');
        sprite(57.57 * s, 3.51, z, 2.1, 6, col, 0.54);
      }
      // Wartungstrakt und Kessel mit sichtbaren Druckleitungen.
      for (const z of [7.6, 8.53, 16.55, 17.6, 20.26]) {
        cyl(28 * s, 10.76, z, 0.72, 20, 0.72, z < 9 ? bronze : rim, 'metal', [0, 0, PI / 2]);
        for (let x = 19; x < 39; x += 3) cyl(x * s, 10.76, z, 0.9, 0.22, 0.9, iron, 'metal', [0, 0, PI / 2]);
      }
      for (const x of [26.2, 29.8]) {
        cyl(x * s, 7.42, 14.3, 2.96, 4.42, 2.96, iron, 'plate');
        for (const y of [5.44, 6.18, 8.83, 9.39]) {
          cyl(x * s, y, 14.3, 3.14, 0.28, 3.14, bronze);
          cyl(x * s, y + 0.19, 14.3, 3.02, 0.079, 3.02, amber, 'lit');
        }
        cyl(x * s, 10.8, 14.3, 1.35, 2.72, 1.35, rim);
        sprite(x * s, 6.58, 12.67, 6, 4, 0xff752b, 0.67);
      }
      // Axiallüfter im Wartungstrakt. Das Gehäuse bleibt bündig an der
      // hinteren Wand, die Schaufeln teilen sich einen Instanzpuffer.
      const fanX = 34 * s,
        fanY = 6.17,
        fanZ = 21.22;
      cyl(fanX, fanY, fanZ, 6.95, 0.28, 6.95, bronze, 'metal', [PI / 2, 0, 0]);
      cyl(fanX, fanY, fanZ - 0.15, 6.51, 0.08, 6.51, amber, 'lit', [PI / 2, 0, 0]);
      cyl(fanX, fanY, fanZ - 0.22, 6.23, 0.08, 6.23, dark, 'metal', [PI / 2, 0, 0]);
      cyl(fanX, fanY, fanZ - 0.48, 1.25, 0.57, 1.25, rim, 'metal', [PI / 2, 0, 0]);
      cyl(fanX, fanY, fanZ - 0.79, 0.74, 0.11, 0.74, amber, 'lit', [PI / 2, 0, 0]);
      const blades = new T.InstancedMesh(
        new T.BoxGeometry(0.65, 2.65, 0.13),
        new T.MeshPhongMaterial({ color: alloy, shininess: 32, specular: 0x8eb9dd }),
        12,
      );
      const fixture = new T.Object3D();
      for (let n = 0; n < 12; n++) {
        const a = (PI * n) / 6;
        fixture.position.set(-1.69 * Math.sin(a), 1.69 * Math.cos(a), 0);
        fixture.rotation.set(0, 0.32, a - 0.14, 'ZXY');
        fixture.updateMatrix();
        blades.setMatrixAt(n, fixture.matrix);
      }
      blades.position.set(fanX, fanY, fanZ - 0.47);
      scene.add(blades);
      frames.push((t) => (blades.rotation.z = t * s * 1.5));
      for (const j of sides) {
        box(fanX + j * 3.56, fanY, fanZ, 0.26, 7.37, 0.34, iron);
        box(fanX, fanY + j * 3.56, fanZ, 7.37, 0.26, 0.34, iron);
        beam(
          [fanX + j * 2.53, fanY + 2.53, fanZ - 0.87],
          [fanX - j * 2.53, fanY - 2.53, fanZ - 0.87],
          0.114,
          0.12,
          rim,
        );
      }
      pool(fanX, 0.027, 19.56, 8.7, 5.3, 0x9a5225);
      placard('TURBINE ' + unit, 'HEAT EXCHANGE', s * 28, 3.24, 12.145, 5.71, 1.44, PI);
      for (let z = -13; z < 21; z += 6) hoop(s * 10, -6, z, 7.14, 4.64, blue, false);
      for (const z of [23, 29.35]) cyl(19 * s, -3.13, z, 0.43, 38, 0.43, rim, 'metal', [0, 0, PI / 2]);
      for (const x of [6, 14, 22, 30, 37]) hoop(s * x, -6, 26, 7.5, 3.47, x == 22 ? blue : amber);
      placard(dock, 'MAINTENANCE', s * 13.5, -3.26, 12, 4.85, 1.15, (-s * PI) / 2, team);
    }
    placard('09', 'MAGNETIC   CONTAINMENT', 0, 13, 17.7, 13.2, 4.7, PI);
    for (const p of map.pads) {
      const x = p.x,
        y = p.y,
        z = p.z;
      cyl(x, y + 0.038, z, 2.44, 0.075, 2.44, iron);
      cyl(x, y + 0.085, z, 2.26, 0.026, 2.26, amber, 'lit');
      cyl(x, y + 0.109, z, 1.99, 0.044, 1.99, dark);
      const v = V(p.vx, 0, p.vz).normalize(),
        side = V(-v.z, 0, v.x);
      for (const s of sides)
        for (const a of [-0.38, 0.14]) {
          const pos = V(x, y + 0.17, z).addScaledVector(v, a);
          beam(
            pos.clone().addScaledVector(v, 0.35).toArray(),
            pos.addScaledVector(side, s * 0.51).toArray(),
            0.12,
            0.12,
            amber,
            'lit',
          );
        }
    }
    for (const b of map.portals) {
      const { x, y, z } = b;
      cyl(x, y + 0.055, z, 2.45, 0.11, 2.45, iron);
      for (let j = 0; j < 3; j++) {
        const o = ring(x, y + 0.23, z, 1.06, 0.035, 0x74fff6);
        frames.push((t) => (o.position.y = y + 0.15 + ((t * 1.25 + j * 0.88) % 2.64)));
      }
      sprite(x, y + 1.25, z, 2.66, 4.9, 0x3cfff3, 0.84);
    }
    for (const l of map.lifts) {
      const lift = new T.Group();
      scene.add(lift);
      const plate = mesh(
        new T.BoxGeometry(l.w, l.h, l.d),
        new T.MeshPhongMaterial({ color: 0x949da7, map: armour }),
        0,
        0,
        0,
        lift,
      );
      mesh(
        new T.BoxGeometry(l.w + 0.025, 0.09, l.d + 0.025),
        new T.MeshBasicMaterial({ color: amber }),
        0,
        0.05,
        0,
        lift,
      );
      ring(0, 0.27, 0, 1.04, 0.056, white, true, lift);
      frames.push(() => lift.position.set(l.x, l.y, l.z));
    }
    // Ringsegmente, Traversen und Bodenschablonen fassen die Laufwege ein.
    for (const s of sides) {
      for (const j of sides) {
        for (let n = 0; n < 4; n++) {
          const x = s * (7 + n * 2.08);
          box(x, 0.021, j * 6.55, 1.37, 0.03, 0.105, n % 2 === 0 ? amber : alloy);
          box(x, 0.022, j * 6.82, 0.18, 0.03, 0.24, alloy);
        }
        for (const a of [5.4, 11.4, 17.4]) {
          const x = s * a;
          beam([x, 15.56, 17.47 * j], [x, 19.45, 13.51 * j], 0.32, 0.45, rim);
        }
        beam([s * 6, 18.51, 16.9 * j], [s * 16, 18.51, 16.9 * j], 0.54, 0.54, bronze, 'metal', true);
        if (j === -1) for (const n of [11.2, 11.58]) box(s * n, 7.03, 0, 0.13, 0.025, 17.88, alloy);
        if (!lean) {
          // Im Steg versenkte Positionslichter an den vier offenen Ecken.
          for (let k = 0; k < 5; k++) {
            const z = j * (1.38 + k * 1.68);
            box(s * 11.39, 7.021, z, 0.27, 0.028, 1.54, dark);
            box(s * 11.39, 7.044, z, 0.104, 0.018, k === 4 ? 0.61 : 0.29, k === 4 ? amber : blue, 'lit');
          }
          box(s * 15.58, 7.048, j * 8, 2.03, 0.089, 2.03, iron);
          box(s * 15.58, 7.112, j * 8, 1.88, 0.049, 1.88, bronze);
          pool(s * 15.58, 7.021, j * 8, 4.6, 4.6, 0x000000, 'shade');
        }
      }
      for (let n = 0; n < 6; n++) {
        const z = 4.8 * n - 13.2;
        cyl(7.49 * s, -1.72, z, 0.34, 5.13, 0.34, bronze, 'metal', [PI / 2, 0, 0]);
        cyl(12.5 * s, -1.68, z, 0.45, 5.13, 0.45, alloy, 'metal', [PI / 2, 0, 0]);
        box(10 * s, -5.968, z, 0.085, 0.02, 2.37, 0xbb884a);
      }
    }
    // Aussenansicht der Anlage. Unterbau, Solarflügel und entfernte Frachter.
    const hull = shipGeometry(),
      metal = skin(armour);
    for (const s of sides) {
      const parked = mesh(hull, metal, s * 52, 0.03, -12);
      parked.rotation.y = s < 0 ? 0 : PI;
      for (const j of sides) {
        const jet = sprite(59.96 * s, 2.18, -12 + j * 2.25, 2.4, 2.1, blue, 0.83);
        frames.push((t) => (jet.material.opacity = 0.59 + 0.17 * Math.cos(t * 3.7 + j * 0.18)));
        const x = (52 + j * 7.9) * s;
        cyl(x, 0.16, -7.51, 0.46, 0.31, 0.46, rim);
        cyl(x, 0.37, -7.51, 0.32, 0.17, 0.32, amber, 'lit');
        if (!lean) {
          const beacon = sprite(x, 0.54, -7.51, 2.39, 2.39, amber);
          frames.push(
            (t) => (beacon.material.opacity = 0.13 + 0.68 * Math.pow(0.5 + 0.5 * Math.cos(3.6 * t + j * 0.83), 5)),
          );
        }
      }
      const craft = mesh(hull, metal, 0, 0, 0);
      // Umlaufbahn statt eines Sprungs am Ende der Flugroute. Die Nase
      // folgt der Tangente, der äussere Flügel hebt sich in der Kurve.
      craft.scale.setScalar(1.08);
      const exhaust = new T.MeshBasicMaterial({
        color: 0x5addff,
        transparent: true,
        opacity: 0.47,
        depthWrite: false,
        blending: T.AdditiveBlending,
      });
      const thrust = new T.ConeGeometry(0.62, 9, 8);
      for (const j of sides) {
        const jet = sprite(-8, 2.18, 2.25 * j, 5, 2.8, blue, 0.94, craft);
        const flame = mesh(thrust, exhaust, -12.5, 2.18, 2.25 * j, craft);
        flame.rotation.z = PI / 2;
        frames.push((t) => (jet.material.opacity = 0.8 + 0.17 * Math.sin(t * 11.4 + j)));
      }
      frames.push((t) => {
        const a = 0.136 * t + (s > 0 ? 0.24 : 3.27);
        const x = 106 * Math.sin(a),
          z = -59 * Math.cos(a);
        const dx = 106 * Math.cos(a),
          dz = 59 * Math.sin(a);
        craft.position.set(x, 21 + 5.1 * Math.sin(2 * a) + 3.82 * s, z);
        craft.rotation.set(
          0.29 + 0.08 * Math.cos(a),
          -Math.atan2(dz, dx),
          Math.atan2(10.2 * Math.cos(2 * a), Math.hypot(dx, dz)),
          'YXZ',
        );
      });
      box(52 * s, -3.09, -1, 27.63, 3.92, 40.2, iron, 'plate');
      box(52 * s, -6.07, -1, 22.5, 2.05, 37.4, rim, 'plate');
      for (let i = 0; i < 6; i++) {
        const x = s * (40 + i * 4.6);
        cyl(x, -5.2, -19, 1.52, 7.31, 1.52, iron);
        cyl(x, -8.34, -19, 1.56, 0.13, 1.56, blue, 'lit');
      }
      const sat = new T.Group();
      scene.add(sat);
      const mat = new T.MeshPhongMaterial({ color: 0xe0c594, map: armour });
      mesh(new T.CylinderGeometry(1.8, 2.25, 8, 12), mat, 0, 0, 0, sat);
      mesh(new T.BoxGeometry(36, 0.55, 0.55), mat, 0, 0, 0, sat);
      for (const side of sides) {
        mesh(
          new T.BoxGeometry(13, 6, 0.23),
          new T.MeshPhongMaterial({ map: floor, color: 0x4160bf }),
          11.1 * side,
          0,
          0,
          sat,
        );
        for (const x of [5, 8, 11, 14, 17]) mesh(new T.BoxGeometry(0.15, 6.3, 0.44), mat, x * side, 0, 0, sat);
      }
      frames.push((t) => {
        sat.position.set(s * (67 + 14 * Math.cos(0.06 * t)), 28 + 17 * s, -108 + s * 31);
        sat.rotation.set(0.24 + Math.sin(0.2 * t) * 0.2, 0.15 * t, s * 0.49);
      });
    }
    for (const a of staticBuffers.values()) {
      const g = new T.BufferGeometry();
      for (const [key, data, size] of [
        ['position', a.pos, 3],
        ['normal', a.normal, 3],
        ['uv', a.uv, 2],
        ['color', a.color, 3],
      ])
        g.setAttribute(key, new T.Float32BufferAttribute(data, size));
      g.setIndex(a.indices);
      g.computeBoundingSphere();
      mesh(g, appearance[a.kind], 0, 0, 0);
    }
    staticBuffers.clear();
    geometryCache.clear();
    M.arenaSun(scene, sun, map.id, frames, lean);
    return (time, camera) => {
      for (const f of frames) f(time, camera);
    };
  };
})();
