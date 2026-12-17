'use strict';
// Die Geometrie der Spielflächen stammt direkt aus maps.js. Materialkarten und
// Hintergründe entstehen lokal, mit demselben Startwert bei jedem Aufbau.
(() => {
  const M = (globalThis.MIA = globalThis.MIA || {}),
    T = THREE,
    PI = Math.PI,
    TAU = PI * 2,
    S = [-1, 1];
  function generator(seed) {
    return () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function texture(draw, size = 256, h = size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = h;
    draw(canvas.getContext('2d'), size, h);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }
  function surface(type, rng) {
    return texture((g, n) => {
      const fill = (c, x = 0, y = 0, w = n, h = n) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      };
      fill('#c8c9ca');
      for (let i = 0; i < 2400; i++) fill(rng() > 0.5 ? '#fff1' : '#0001', rng() * n, rng() * n, rng() * 20, 0.75);
      const rivet = (x, y) => {
        for (let i = 0; i < 3; i++) {
          g.fillStyle = ['#fffb', '#191d27', '#9498a1'][i];
          g.beginPath();
          g.arc(x, y - (i ? 1 : 0), i === 2 ? 2 : 3.3, 0, TAU);
          g.fill();
        }
      };
      const line = (c, x, y, X, Y, w = 1) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.stroke();
      };
      if (type === 'deck' || type === 'plates') {
        for (let y = 0; y < n; y += 128)
          for (let x = 0; x < n; x += 128) {
            fill('#fff8', x, y, 128, 3);
            fill('#fff7', x, y, 3, 128);
            fill('#252830', x + 126, y, 2, 128);
            fill('#23252b', x, y + 125, 128, 3);
            fill('#131a2615', x + 120, y + 1, 6, 126);
            fill('#131a2618', x, y + 118, 126, 8);
            fill('#0000000b', x + 7, y + 7, 112, 110);
            for (const a of S) for (const b of S) rivet(x + 64 + a * 53, y + 64 + b * 53);
            if (type === 'deck') {
              for (const k of S)
                for (let j = 0; j < 3; j++)
                  line('#24283675', x + 24, y + 64 + k * (38 + j * 3), x + 104, y + 64 + k * (38 + j * 3));
              for (let j = 0; j < 6; j++)
                for (let i = 0; i < 9; i++) {
                  line('#161e312a', x + 22 + i * 10, y + 39 + j * 10, x + 27 + i * 10, y + 44 + j * 10, 2);
                  line('#ffffff59', x + 22 + i * 10, y + 41 + j * 10, x + 27 + i * 10, y + 46 + j * 10, 2);
                }
            } else {
              fill('#161b2544', x + 21, y + 17, 86, 86);
              fill('#e0e0df', x + 23, y + 20, 84, 83);
              for (let j = 0; j < 6; j++) fill('#31333b', x + 30 + j * 6, y + 27, 3, 13);
              line('#191c2488', x + 30, y + 86, x + 100, y + 86, 1.2);
            }
          }
      } else if (type === 'stone') {
        fill('#5b5753');
        for (let j = 0; j < 4; j++)
          for (let i = -1; i < 2; i++) {
            const x = i * 128 + (j % 2) * 64,
              y = j * 64;
            fill('#aaa6a4', x, y, 126, 62);
            fill('#eeebdc', x + 1, y + 1, 124, 58);
            fill('rgba(58,48,36,' + (0.08 + rng() * 0.22) + ')', x + 2, y + 3, 123, 57);
            for (let k = 0; k < 12; k++)
              fill('#21181812', x + 4 + rng() * 99, y + 4 + rng() * 48, rng() * 19, 1 + rng() * 5);
          }
      } else if (type === 'grid') {
        for (let i = 0; i < 256; i += 16)
          for (let j = 0; j < 256; j += 16) {
            fill('#eff3fa', i + 1, j + 1, 14, 14);
            fill('#152032', i + 1, j + 1, 12, 12);
            fill('#354150', i + 3, j + 3, 10, 10);
          }
        for (let y = 0; y < 256; y += 64) {
          fill('#434750', 0, y, 256, 3);
          fill('#eceef1', 0, y + 3, 256, 2);
        }
      } else if (type === 'snow') {
        fill('#edf1fe');
        for (let j = 0; j < 450; j++) {
          const x = rng() * 256,
            y = rng() * 256;
          line('#58709212', x, y, x + rng() * 31, y + 2, 1 + rng() * 4);
        }
      } else if (type === 'hazard') {
        fill('#171a21');
        for (let x = -256; x < 512; x += 64) line('#ffb93e', x, 256, x + 256, 0, 21);
      } else if (type === 'windows') {
        fill('#131d31');
        for (let y = 0; y < 256; y += 16)
          for (let x = 0; x < 256; x += 16) {
            const c = rng();
            fill(
              c > 0.78 ? '#6b94ab' : c > 0.65 ? '#d9c7a6' : c > 0.45 ? '#2f4664' : '#16253a',
              x + 2,
              y + 2,
              13,
              10,
            );
            fill('#131d3166', x + 2, y + 2, 12, 3);
          }
      } else if (type === 'rose') {
        fill('#151733');
        for (let j = 0; j < 16; j++)
          for (let i = 0; i < 8; i++) {
            g.fillStyle = ['#cc315f', '#ffaa52', '#fbce8c', '#6db6f3', '#4238af', '#7326a0'][
              (((j + 1) % 6) + Math.min(i, 7 - i)) % 6
            ];
            let x = i * 32 + 16,
              y = j * 16 + 8;
            g.beginPath();
            g.moveTo(x, y - 15);
            g.lineTo(x + 14, y);
            g.lineTo(x, y + 15);
            g.lineTo(x - 14, y);
            g.fill();
          }
      }
      const pixels = g.getImageData(0, 0, n, n),
        d = pixels.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (rng() - 0.5) * (type === 'stone' ? 41 : 17);
        d[i] += v;
        d[i + 1] += v;
        d[i + 2] += v;
      }
      g.putImageData(pixels, 0, 0);
    });
  }

  // Horizont, Zenit, Nebel, Himmelslicht, Sonne, Metall/Stein, Kontrast, Leuchtfarbe.
  const palettes = [
    [0x253868, 0x050823, 0x303361, 0x9ccaff, 0xffe0b2, 0x8593a9, 0x354264, 0x58e8ff],
    [0x993e50, 0x151331, 0x602d43, 0xb392de, 0xffb879, 0x967f79, 0x4b4555, 0xffbb50],
    [0xd66632, 0x311425, 0x922f20, 0xffc992, 0xff9a63, 0x91695b, 0x463b42, 0xffb033],
    [0x592e65, 0x091e49, 0x42375e, 0x79b9ff, 0xffa5ee, 0x727ba2, 0x202b49, 0x00f5e2],
    [0xf1eff0, 0x44789c, 0xb0cce1, 0xc2e5ff, 0xfff1d8, 0x7892a6, 0x284862, 0xff9e32],
    [0xf6e6b4, 0x4eb5ba, 0xb4bb84, 0xacd8c0, 0xffe09f, 0xb3966a, 0x47564b, 0x5affe4],
    [0x12749b, 0x071331, 0x154f67, 0x87dfff, 0xa9bbfc, 0x477393, 0x203253, 0x56f9ff],
    [0xffc472, 0xad3c32, 0xdd895a, 0xffddac, 0xffd384, 0xc3855e, 0x694854, 0x8af3fc],
  ];
  function sky(scene, id, p, rand) {
    const noise = new Uint8Array(256 * 256);
    for (let i = 0; i < noise.length; i++) noise[i] = rand() * 255;
    const field = new T.DataTexture(noise, 256, 256, T.RedFormat);
    field.magFilter = field.minFilter = T.LinearFilter;
    field.wrapS = field.wrapT = T.RepeatWrapping;
    field.needsUpdate = true;
    const mat = new T.ShaderMaterial({
      depthWrite: false,
      side: T.BackSide,
      uniforms: {
        film: { value: field },
        cap: { value: new T.Color(p[1]) },
        rim: { value: new T.Color(p[0]) },
        kind: { value: id },
        tm: { value: 0 },
      },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`,
      fragmentShader: `varying vec3 v;
   uniform sampler2D film;uniform vec3 cap,rim;uniform int kind;uniform float tm;
   float n(vec2 p){return texture2D(film,p/256.).r;}
   float fb(vec2 p){return .46*n(p)+.26*n(p*2.1)+.17*n(p*4.7)+.075*n(p*10.)+.035*n(p*23.);}
   vec3 planet(vec3 c,vec3 d,vec3 pole,float size,vec3 albedo){
     vec3 q=(d-normalize(pole))/size;
     float r=length(q);
     if(r<1.){
       float h=sqrt(1.-r*r);
       vec3 norm=normalize(q-normalize(pole)*h);
       float light=dot(norm,normalize(vec3(-.7,.42,-.15)));
       vec2 uv=vec2(norm.x+norm.z,norm.y)*18.;
       float f=fb(uv*vec2(.52,1.48)+fb(uv*.7)*5.);
       vec3 sea=mix(.27*albedo,albedo,smoothstep(.28,.64,f));
       sea=mix(sea,vec3(.91,.97,1.),smoothstep(.53,.71,f));
       c=sea*(.085+.98*smoothstep(-.15,.6,light))+albedo*pow(1.-h,3.)*1.7;
     }else c+=albedo*(.35*exp((1.-r)*28.)+.09*exp((1.-r)*8.));
     return c;
   }
   void main(){
     vec3 d=normalize(v);
     vec3 c=mix(rim,cap,smoothstep(-.12,.67,d.y));
     float sun=max(0.,dot(d,normalize(vec3(.48,.35,-.75))));
     if(kind==0){
       vec2 st=vec2(atan(d.x,d.z)*175.,d.y*198.);
       float stars=smoothstep(.967,1.,n(floor(st)+.5))*(1.-smoothstep(.01,.32,length(fract(st)-.5)));
       float cloud=fb(vec2(d.z*.72+d.x,d.y+d.x*.5)*11.);
       c=mix(cap,rim,.8*cloud)+vec3(.18,.05,.22)*smoothstep(.49,.85,cloud)+vec3(stars);
       c=planet(c,d,vec3(.16,.1,-.99),.69,vec3(.09,.46,.92));
       c=planet(c,d,vec3(-.75,.37,.91),.125,vec3(.77,.41,.25));
     }else{
       vec2 plane=d.xz*3.5/(.15+abs(d.y))+.03*tm;
       float f=fb(plane);
       c=mix(c,kind==3?vec3(.19,.08,.19):rim*1.15,smoothstep(.39,.76,f)*.77);
       c+=vec3(.97,.76,.51)*(pow(sun,12.)*.55+pow(sun,290.)*1.2+smoothstep(.997,.998,sun));
       if(kind==3)c*=vec3(.33,.46,.64);
       if(kind==7){
          c=planet(c,d,vec3(-.77,.48,.8),.25,vec3(.88,.61,.52));
          c=planet(c,d,vec3(.4,.38,.78),.085,vec3(1.,.8,.53));
          c=planet(c,d,vec3(-.7,.31,-.83),.18,vec3(.94,.65,.41));
       }
     }
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`,
    });
    const dome = new T.Mesh(new T.SphereGeometry(1, 24, 16), mat);
    dome.frustumCulled = false;
    dome.renderOrder = -100;
    scene.add(dome);
    mat.map = field;
    return (t) => (mat.uniforms.tm.value = t);
  }
  // Weltgeometrie ausschliesslich beim Arenenwechsel erzeugen. Die Dreiecke mit
  // gleichem Material werden in einem gemeinsamen indizierten Puffer gezeichnet.
  function batches(root, materials) {
    const data = new Map(),
      cube = new T.BoxGeometry(1, 1, 1),
      pole = new T.CylinderGeometry(0.5, 0.5, 1, 12),
      ball = new T.SphereGeometry(0.5, 14, 10),
      needle = new T.CylinderGeometry(0.1, 0.5, 1, 7),
      rock = new T.DodecahedronGeometry(0.5),
      hoop = new T.TorusGeometry(0.5, 0.04, 6, 32);
    const obj = new T.Object3D(),
      v = new T.Vector3(),
      n = new T.Vector3(),
      norm = new T.Matrix3(),
      col = new T.Color();
    function add(geo, color, x, y, z, w, h, d, style = 'mat', rx = 0, ry = 0, rz = 0) {
      if (!data.has(style)) data.set(style, { position: [], normal: [], color: [], uv: [], index: [] });
      const out = data.get(style),
        offset = out.position.length / 3;
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      obj.rotation.set(rx, ry, rz, 'YXZ');
      obj.updateMatrix();
      norm.getNormalMatrix(obj.matrix);
      col.set(color);
      const { position, normal, uv } = geo.attributes;
      const tile =
        style === 'grid' ? 1.65 : style === 'hazard' ? 2 : style === 'stone' ? 3 : style === 'windows' ? 10 : 4;
      const repeat = ['garden', 'windows', 'deck', 'grid', 'hazard', 'plates', 'stone', 'snow'].includes(style);
      for (let j = 0; j < position.count; j++) {
        v.fromBufferAttribute(position, j).applyMatrix4(obj.matrix);
        n.fromBufferAttribute(normal, j).applyNormalMatrix(norm);
        out.position.push(v.x, v.y, v.z);
        out.normal.push(n.x, n.y, n.z);
        out.color.push(col.r, col.g, col.b);
        const u = uv.getX(j),
          b = uv.getY(j);
        let tw = w,
          th = h;
        if (geo === cube) {
          if (j < 8) tw = d;
          if (j >= 8 && j < 16) th = d;
        }
        out.uv.push(repeat ? (u * tw) / tile : u, repeat ? (b * th) / tile : b);
      }
      if (geo.index) for (const i of geo.index.array) out.index.push(offset + i);
      else for (let i = 0; i < position.count; i++) out.index.push(offset + i);
    }
    function flush() {
      for (const [key, out] of data) {
        const g = new T.BufferGeometry();
        for (const k of ['position', 'normal', 'color', 'uv'])
          g.setAttribute(k, new T.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3));
        g.setIndex(out.index);
        root.add(new T.Mesh(g, materials(key)));
      }
      data.clear();
    }
    const box = (...a) => add(cube, ...a),
      tube = (...a) => add(pole, ...a),
      orb = (...a) => add(ball, ...a),
      cone = (...a) => add(needle, ...a),
      crag = (...a) => add(rock, ...a),
      ring = (...a) => add(hoop, ...a);
    function beam(c, a, b, r, style = 'mat') {
      const X = b[0] - a[0],
        Y = b[1] - a[1],
        Z = b[2] - a[2],
        len = Math.hypot(X, Y, Z);
      box(c, a[0] + X / 2, a[1] + Y / 2, a[2] + Z / 2, r, len, r, style, Math.acos(Y / len), Math.atan2(X, Z));
    }
    return { box, tube, orb, cone, crag, ring, beam, add, flush };
  }
  M.environment = function (scene, map) {
    const { id } = map,
      p = palettes[id],
      rand = generator(311 + id),
      frames = [sky(scene, id, p, rand)],
      mats = new Map();
    const [, , fog, ambient, sun, metal, dark, accent] = p,
      teams = [0xff493b, 0x417aff],
      white = 0xfff4de,
      iron = 0x2f343e,
      stone = id === 5 || id === 7,
      indoors = id === 1 || id === 2 || id === 6;
    const light = new T.DirectionalLight(sun, id === 4 ? 1.65 : indoors ? 1.4 : 2);
    light.position.set(23, 31, -14);
    const fill = new T.HemisphereLight(
      ambient,
      [0xa582aa, 0x995345, 0xff6932, 0xb44aac, 0x9ab6c3, 0x939069, 0x4d6da5, 0xe0905e][id],
      1.65,
    );
    scene.add(light, fill);
    scene.background = new T.Color(p[0]);
    scene.fog = new T.FogExp2(fog, [0.006, 0.017, 0.021, 0.012, 0.017, 0.014, 0.018, 0.011][id]);
    const label = (name, bg, fg) => {
      const k = 'writing' + name + bg;
      if (!mats.has(k)) {
        const tex = texture(
          (g) => {
            g.fillStyle = bg;
            g.fillRect(0, 0, 512, 128);
            g.fillStyle = fg;
            g.font = 'italic 900 95px Arial';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText(name, 256, 69, 482);
            g.fillRect(12, 7, 488, 3);
            g.fillRect(12, 118, 488, 3);
          },
          512,
          128,
        );
        mats.set(k, new T.MeshBasicMaterial({ map: tex, vertexColors: true }));
      }
      return k;
    };
    const material = (key) => {
      if (!mats.has(key)) {
        const info = { vertexColors: true };
        if (['grid', 'plates', 'deck', 'stone', 'snow', 'windows', 'hazard', 'rose'].includes(key))
          info.map = surface(key, rand);
        if (key === 'glass')
          Object.assign(info, { transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide });
        if (key === 'haze')
          Object.assign(info, {
            transparent: true,
            opacity: 0.085,
            depthWrite: false,
            side: T.DoubleSide,
            blending: T.AdditiveBlending,
          });
        if (key === 'water')
          Object.assign(info, { transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide });
        const Type = ['lit', 'haze', 'rose', 'windows'].includes(key) ? T.MeshBasicMaterial : T.MeshLambertMaterial;
        mats.set(key, new Type(info));
      }
      return mats.get(key);
    };
    const batch = batches(scene, material),
      { box, tube, orb, ring, cone, crag, beam } = batch;
    function dynamic(x, y, z, draw, animate) {
      const o = new T.Group();
      o.position.set(x, y, z);
      scene.add(o);
      const a = batches(o, material);
      draw(a);
      a.flush();
      frames.push((t) => animate(o, t));
      return o;
    }
    function lamp(c, x, y, z, intensity = 45, r = 11) {
      const point = new T.PointLight(c, intensity, r);
      point.position.set(x, y, z);
      scene.add(point);
      return point;
    }
    function radiance(c, x, y, z, w, h = w) {
      if (!mats.has('glare'))
        mats.set(
          'glare',
          texture((g, n) => {
            const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
            grad.addColorStop(0, '#ffffffbf');
            grad.addColorStop(0.19, '#ffffff4f');
            grad.addColorStop(0.6, '#ffffff12');
            grad.addColorStop(1, '#ffffff00');
            g.fillStyle = grad;
            g.fillRect(0, 0, n, n);
          }, 64),
        );
      const s = new T.Sprite(
        new T.SpriteMaterial({
          color: c,
          map: mats.get('glare'),
          depthWrite: false,
          transparent: true,
          blending: T.AdditiveBlending,
        }),
      );
      s.position.set(x, y, z);
      s.scale.set(w, h, 1);
      scene.add(s);
    }
    function tree(x, y, z, size) {
      tube(0x513d36, x, y + size * 0.35, z, size * 0.09, size * 0.7, size * 0.09);
      for (let j = 0; j < 5; j++)
        crag(
          [0x236253, 0x4a8661, 0x5c9d59, 0x3c795a, 0x89a760][j],
          x + Math.sin(j * 2) * size * 0.21,
          y + size * (0.68 + j * 0.06),
          z + Math.cos(j * 2) * size * 0.21,
          size * 0.54,
          size * 0.51,
          size * 0.48,
          'mat',
          0,
          j * 0.7,
        );
    }
    function sign(x, y, z, text, w, turn = 0, bg = '#131f30', fg = '#83edff') {
      box(0xffffff, x, y, z, w, w / 4, 0.09, label(text, bg, fg), 0, turn);
    }
    function piping(x, y, z, length, r, axis, shade = metal) {
      const rx = axis === 'z' ? PI / 2 : 0,
        rz = axis === 'x' ? PI / 2 : 0;
      tube(shade, x, y, z, r, length, r, 'mat', rx, 0, rz);
      for (let v = -length / 2 + 0.4; v < length / 2; v += 3) {
        tube(
          iron,
          x + (rz ? v : 0),
          y + (rx || rz ? 0 : v),
          z + (rx ? v : 0),
          r * 1.2,
          0.22,
          r * 1.2,
          'mat',
          rx,
          0,
          rz,
        );
      }
    }
    function deck({ x, y, z, w, h, d, style: k, team }) {
      if (k === 'support') return;
      const top = y + h / 2,
        bottom = y - h / 2,
        tc = team < 0 ? accent : teams[team];
      const rock =
        k === 'stone' ||
        k === 'dune' ||
        k === 'rock' ||
        k === 'pillar' ||
        (stone && ['base', 'wall', 'back', 'gate', 'roof'].includes(k));
      const tint =
        k === 'snow'
          ? 0xe7efff
          : k === 'dune'
            ? 0xe6b882
            : k === 'ice'
              ? 0x95ddfb
              : k === 'hull'
                ? 0xb3a996
                : k === 'garden'
                  ? 0x589a51
                  : k === 'roof' || k === 'back'
                    ? dark
                    : k === 'glass'
                      ? 0x71e9ff
                      : k === 'grid'
                        ? 0xb6bcc1
                        : metal;
      const key =
        k === 'ice'
          ? 'mat'
          : k === 'dune'
            ? 'snow'
            : rock
              ? 'stone'
              : k === 'snow'
                ? 'snow'
                : k === 'grid'
                  ? 'grid'
                  : k === 'towers'
                    ? 'windows'
                    : k === 'glass'
                      ? 'glass'
                      : ['wall', 'back', 'gate', 'screen', 'vent', 'apse', 'ice'].includes(k)
                        ? 'plates'
                        : 'deck';
      if (k === 'ice') crag(0x9bd1ee, x, y, z, w * 1.31, h * 1.34, d * 1.22, 'mat', 0, 0.52);
      else box(tint, x, y, z, w, h, d, key);
      if (k === 'towers') box(metal, x, top - 0.09, z, w + 0.01, 0.2, d + 0.01, 'deck');
      if (['wall', 'back', 'gate', 'screen', 'vent', 'apse'].includes(k)) {
        for (const j of S) {
          box(dark, x + (j * (w - 0.15)) / 2, y, z, 0.2, h, d + 0.05);
          box(dark, x, y, z + (j * (d - 0.15)) / 2, w + 0.05, h, 0.2);
        }
        for (const yy of [bottom + 0.15, top - 0.28]) box(dark, x, yy, z, w + 0.13, 0.25, d + 0.13);
        if (k !== 'apse') {
          box(tc, x, top - 0.48, z, w + 0.15, 0.09, d + 0.15, 'lit');
          if (k === 'screen') {
            for (const s of S) {
              box(iron, x + s * w * 0.34, y, z, 0.16, h * 0.87, d + 0.09, 'plates');
              box(iron, x, y, z + s * d * 0.34, w + 0.09, h * 0.87, 0.16, 'plates');
            }
            box(0xffffff, x, bottom + 0.48, z, w + 0.1, 0.32, d + 0.1, 'hazard');
          }
          if (k === 'gate') {
            for (const j of S) box(tc, x + j * (w / 2 + 0.04), bottom + 1.7, z, 0.09, 2.2, d * 0.66, 'plates');
            sign(
              x - Math.sign(x) * (w * 0.5 + 0.1),
              bottom + 1.65,
              z,
              team ? 'B  02' : 'R  01',
              3.7,
              PI / 2,
              team ? '#173275' : '#761922',
              '#fff1d9',
            );
          }
          if (k === 'back') {
            sign(
              x - Math.sign(x) * 0.29,
              2.45,
              z,
              team ? 'BLUE' : 'RED',
              5,
              PI / 2,
              team ? '#193069' : '#7d181e',
              '#fff',
            );
          }
        }
        return;
      }
      if (k === 'garden') for (const j of S) tree(x + 1.8 * j, top, z, 2.5);
      if (k === 'pillar' || k === 'column') {
        for (let i = 0; i < 4; i++)
          tube(
            i % 2 === 0 ? dark : metal,
            x,
            i < 2 ? bottom + 0.35 + i * 0.6 : top - 0.4 - (i - 2) * 0.62,
            z,
            w * 1.37,
            0.6,
            d * 1.37,
            'stone',
          );
        for (const j of S) for (const s of S) tube(dark, x + j * w * 0.44, y, z + s * d * 0.44, 0.36, h, 0.36);
        return;
      }
      if (k === 'ice') {
        for (const j of S) {
          crag(0xc5e5ef, x + j * w * 0.22, y, z, w * 0.85, h * 1.27, d * 1.26, 'mat', 0.25, j * 1.6);
          cone(0xd7f3ff, x + j * w * 0.2, top + 0.34, z, w * 0.55, 2 + rand() * 2, d * 0.7, 'mat', 0, 0.2, j * 0.2);
        }
        return;
      }
      if (k === 'rock' || k === 'dune' || k === 'snow' || k === 'tower' || k === 'antenna') return;
      for (const j of S) {
        box(dark, x, top - 0.14, z + j * d * 0.5, w, 0.23, 0.12);
        box(dark, x + j * w * 0.5, top - 0.14, z, 0.12, 0.23, d);
        if (rock) continue;
        const tone = k === 'grid' && id === 2 ? 0xffc043 : tc;
        box(tone, x, top - 0.065, z + j * d * 0.5, w - 0.2, 0.05, 0.16, 'lit');
        box(tone, x + j * w * 0.5, top - 0.065, z, 0.16, 0.05, d - 0.2, 'lit');
        if (k !== 'roof') {
          box(dark, x, top + 0.008, z + j * (d / 2 - 0.24), w, 0.012, 0.21);
          box(dark, x + j * (w / 2 - 0.24), top + 0.008, z, 0.21, 0.012, d);
          if (w > 4)
            for (let step = -w / 2 + 0.8; step < w / 2; step += 3)
              box(tc, x + step, top + 0.022, z + j * (d / 2 - 0.24), 0.58, 0.015, 0.095, 'lit');
          if (d > 4)
            for (let step = -d / 2 + 0.8; step < d / 2; step += 3)
              box(tc, x + j * (w / 2 - 0.24), top + 0.022, z + step, 0.095, 0.015, 0.58, 'lit');
        }
      }
      if (k === 'base') {
        const dist = map.distance,
          dir = Math.sign(x);
        for (const s of S) {
          box(tc, x, top + 0.022, z + s * 1.6, 10, 0.026, 0.12, 'lit');
          box(tc, x - dir * 4.8, top + 3.6, z + s * 2, 0.24, 0.18, 4.1, 'lit');
        }
        tube(iron, x, top + 0.04, z, 2.55, 0.08, 2.55);
        ring(tc, x, top + 0.09, z, 2.3, 2.3, 0.15, 'lit', PI / 2);
      }
    }
    for (const b of map.boxes) deck(b);
    for (const { x, y, z, w, d, h, axis, sign: dir, style } of map.ramps) {
      const geo = new T.BoxGeometry(1, 1, 1),
        v = geo.attributes.position;
      for (let i = 0; i < v.count; i++)
        if (v.getY(i) > 0.49) v.setY(i, dir * (axis === 'x' ? v.getX(i) : v.getZ(i)));
      geo.computeVertexNormals();
      const snowy = style === 'snow',
        natural = snowy || style === 'stone' || (stone && style === 'steps');
      batch.add(geo, snowy ? 0xecf5ff : metal, x, y, z, w, h, d, snowy ? 'snow' : natural ? 'stone' : 'grid');
      if (natural && style !== 'steps') continue;
      const sideways = axis === 'x',
        len = sideways ? w : d,
        angle = Math.atan2(dir * h, len);
      for (const j of S)
        beam(
          accent,
          [x - (sideways ? w / 2 : w * 0.47 * j), y - (h / 2) * dir, z - (sideways ? d * 0.47 * j : d / 2)],
          [x + (sideways ? w / 2 : -w * 0.47 * j), y + (h / 2) * dir, z + (sideways ? -d * 0.47 * j : d / 2)],
          0.07,
          'lit',
        );
      const count = Math.round(len / 0.52);
      if (style === 'steps')
        for (let j = 0; j < count; j++) {
          const f = (j + 0.5) / count - 0.5;
          box(
            metal,
            x + (sideways ? w * f : 0),
            y + dir * h * f - 0.015,
            z + (sideways ? 0 : d * f),
            sideways ? len / count : w,
            h / count,
            d * (sideways ? 1 : 1 / count),
            stone ? 'stone' : 'plates',
          );
        }
    }
    for (const l of map.lifts) {
      dynamic(
        l.x,
        l.y,
        l.z,
        ({ box, tube }) => {
          box(iron, 0, 0, 0, l.w, l.h, l.d, 'deck');
          box(accent, 0, -0.03, 0, l.w + 0.04, 0.1, l.d + 0.04, 'lit');
          for (const j of S) box(0xffffff, j * (l.w / 2 - 0.33), 0.255, 0, 0.56, 0.02, l.d, 'hazard');
          tube(dark, 0, -3.1, 0, 1.6, 6, 1.6);
        },
        (o) => (o.position.y = l.y),
      );
    }
    for (const p of map.pads) {
      tube(dark, p.x, p.y + 0.035, p.z, 2.62, 0.07, 2.62);
      for (const r of [1.9, 2.44]) ring(0xffbd57, p.x, p.y + 0.095, p.z, r, r, 0.21, 'lit', PI / 2);
      for (const j of S)
        beam(0xffedab, [p.x + j * 0.51, p.y + 0.1, p.z + 0.29], [p.x, p.y + 0.1, p.z - 0.36], 0.16, 'lit');
      dynamic(
        p.x,
        p.y,
        p.z,
        ({ ring }) => {
          ring(0xffab38, 0, 0, 0, 2.06, 2.06, 0.18, 'lit', PI / 2);
        },
        (o, t) => {
          o.position.y = p.y + 0.1 + ((t * 1.35) % 1) * 0.55;
          o.scale.setScalar(1 - 0.3 * ((t * 1.35) % 1));
        },
      );
    }
    for (const p of map.portals) {
      tube(dark, p.x, p.y + 0.025, p.z, 2.35, 0.05, 2.35);
      tube(0x4affe9, p.x, p.y + 0.06, p.z, 2.08, 0.04, 2.08, 'lit');
      tube(0x28ffed, p.x, p.y + 1.5, p.z, 1.95, 3, 1.95, 'haze');
      dynamic(
        p.x,
        p.y,
        p.z,
        ({ ring, box }) => {
          for (let j = 0; j < 3; j++) ring(0x7fffee, 0, j * 0.86, 0, 2, 2, 0.19, 'lit', PI * 0.5 + 0.18, j * 2);
          for (let j = 0; j < 12; j++)
            box(0xd7fbff, Math.sin(j * 2) * 0.85, rand() * 2.45, Math.cos(j * 2) * 0.85, 0.04, 0.18, 0.045, 'lit');
        },
        (o, t) => {
          o.rotation.y = t * 2;
          o.position.y = p.y + 0.44 + 0.27 * Math.sin(t * 3);
        },
      );
    }

    // Partikel bleiben im Spielfeld. Eine Position pro Flocke/Funken,
    // ein gemeinsamer Zeichenaufruf für den ganzen Schwarm.
    function drift(count, color, size, x, y, z, w, h, d, speed, wind = 0) {
      const a = new Float32Array(count * 3);
      for (let i = 0; i < a.length; i++) a[i] = rand();
      const g = new T.BufferGeometry(),
        v = new T.BufferAttribute(new Float32Array(a.length), 3);
      g.setAttribute('position', v);
      const cloud = new T.Points(
        g,
        new T.PointsMaterial({ color, size, transparent: true, opacity: 0.74, depthWrite: false }),
      );
      cloud.frustumCulled = false;
      scene.add(cloud);
      frames.push((t) => {
        for (let i = 0; i < count; i++) {
          const height = a[3 * i + 1] + (t * speed) / h;
          const offset = a[3 * i] + (t * wind) / w;
          v.setXYZ(
            i,
            x + (offset - Math.floor(offset) - 0.5) * w,
            y + (height - Math.floor(height)) * h,
            z + (a[3 * i + 2] - 0.5) * d,
          );
        }
        v.needsUpdate = true;
      });
    }
    function mountains(height, base, spread, snow) {
      for (let i = 0; i < 55; i++) {
        const t = (i * TAU) / 55,
          R = spread + rand() * 21,
          x = R * Math.cos(t),
          z = R * Math.sin(t) * 0.71,
          h = height * (0.42 + rand() * 0.7),
          w = 11 + rand() * 24;

        if (snow) {
          // Faltige, asymmetrische Bergrücken. Die Kappen treffen dieselbe
          // gezackte Schneelinie wie der Fels darunter.
          const angles = 11,
            turn = rand() * 0.6 - 0.3,
            peak = [turn * w, h, 0];
          const baseRing = [],
            line = [];
          for (let j = 0; j < angles; j++) {
            const a = (j * TAU) / angles,
              r = (0.52 + rand() * 0.36) * w,
              rho = 0.18 + rand() * 0.42;
            const bottom = [r * Math.cos(a), -3, r * Math.sin(a)];
            baseRing.push(bottom);
            line.push(bottom.map((v, k) => v * rho + peak[k] * (1 - rho) + (rand() - 0.5) * 2.5));
          }
          for (const cap of [false, true]) {
            const points = [];
            for (let j = 0; j < angles; j++) {
              const n = (j + 1) % angles;
              if (cap) points.push(...line[n], ...line[j], ...peak);
              else points.push(...baseRing[n], ...baseRing[j], ...line[j], ...line[j], ...line[n], ...baseRing[n]);
            }
            const geo = new T.BufferGeometry();
            geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
            geo.computeVertexNormals();
            geo.setAttribute('uv', new T.BufferAttribute(new Float32Array((points.length * 2) / 3), 2));
            batch.add(geo, cap ? 0xf3fbff : 0x677d97, x, base, z, 1, 1, 1);
          }
        } else
          for (let j = 0; j < 4; j++)
            crag(
              j === 3 ? 0xeaab79 : 0xb46d4c,
              x,
              base + h * (j * 0.22 + 0.18),
              z,
              w * (1.24 - j * 0.18),
              h * 0.47,
              w * 0.83,
              'mat',
              0.08,
              t,
              rand() * 0.22,
            );
      }
    }
    switch (id) {
      case 0: {
        for (const s of S) {
          const team = teams[(s + 1) / 2],
            x = 38 * s;
          // Geschlossene Andockringe und zwei seitliche Flügel einer Raumstation.
          tube(dark, x, -2.8, 0, 22, 4, 40, 'plates');
          tube(iron, x, -5, 0, 16, 1.2, 32, 'deck');
          for (const j of S) {
            const z = j * 14;
            cone(metal, x + 4 * s, 4.5, z, 4.2, 11, 4.2, 'plates');
            tube(team, x + 4 * s, 9.5, z, 2, 0.36, 2, 'lit');
            radiance(team, x + 4 * s, 9.5, z, 5);
            piping(x + 4 * s, 11, z, 6, 0.32, 'y');
            orb(team, x + 4 * s, 14, z, 0.44, 0.44, 0.44, 'lit');
            for (let n = 0; n < 4; n++) {
              const dz = j * (3 + n * 4);
              box(iron, x, -2.5, dz, 20, 0.5, 0.64);
              beam(team, [x - 10 * s, -2.5, dz], [x - 6 * s, -0.6, dz], 0.17, 'lit');
            }
            for (let i = 0; i < 5; i++) {
              const u = x + s * (9 + i * 3.6);
              box(0x183365, u, 0, z, 3.42, 0.17, 8, 'grid');
              for (const n of S) box(0x9db1cf, u, 0.1, z + n * 4, 3.62, 0.16, 0.13);
            }
            box(dark, x + s * 14, -0.45, z, 25, 0.7, 0.8);
            box(0x5f99b3, x + 5.58 * s, 2.4, 5.4 * j, 0.09, 2.14, 5.4, 'windows');
            tube(iron, x - 6 * s, 3.6, j * 2, 1.2, 5, 1.2, 'mat', 0, 0, PI / 2);
          }
          for (const r of [14, 15.5]) {
            ring(r === 14 ? team : metal, x + 2 * s, 3, 0, r, r, 7.5, r === 14 ? 'lit' : 'plates', 0, PI / 2);
          }
          sign(
            x - 6.2 * s,
            4.52,
            0,
            s === 1 ? 'BRAVO' : 'ALPHA',
            7,
            PI / 2,
            s === 1 ? '#19367c' : '#771b1f',
            '#fff',
          );
          lamp(team, x - 4 * s, 2.6, 0, 32, 10);
          for (const k of S) {
            piping(21 * s, -1, 3.1 * k, 22, 0.55, 'x');
            for (let j = 0; j < 5; j++) {
              let u = (10 + 4.4 * j) * s;
              beam(metal, [u, -0.42, k * 3], [u + 2.2 * s, -2, k * 3], 0.28);
              beam(metal, [u + 2.2 * s, -2, k * 3], [u + 4.4 * s, -0.42, k * 3], 0.28);
            }
            box(team, 21 * s, -2, k * 3, 22, 0.07, 0.07, 'lit');
            for (let j = 0; j < 4; j++) {
              const u = (6 + j * 4) * s;
              box(dark, u, -1.95, 17 + k * 3.35, 0.34, 3.87, 0.34);
              box(team, u, -0.78, 17 + k * 3.14, 2.6, 0.12, 0.22, 'lit');
            }
          }
          dynamic(
            0,
            0,
            0,
            ({ box, tube, orb }) => {
              tube(0xb9bec9, 0, 0, 0, 3, 6, 3, 'plates', 0, 0, PI / 2);
              orb(accent, 0, 1.75, 0, 1.4, 1.4, 1.4, 'lit');
              for (const j of S) {
                box(metal, 0, 0, j * 6, 0.54, 0.54, 10);
                for (let i = 0; i < 4; i++) box(0x274282, 0, 0.1, j * (3 + i * 2.6), 6, 0.2, 2.45, 'grid');
              }
            },
            (o, t) => {
              let a = t * 0.041 + s * 1.65;
              o.position.set(Math.cos(a) * 50, 10 + s * 7 + Math.cos(t * 0.11) * 2, Math.sin(a) * 42);
              o.rotation.set(t * 0.12, s * 0.55, 0.41);
            },
          );
        }
        for (const j of S) {
          const x = j * 10.5;
          for (let k = 0; k < 3; k++) {
            let a = [x - 9, 5.1, -20.36 + k * 0.3];
            for (let n = 1; n <= 12; n++) {
              const b = [x - 9 + n * 1.5, 5.1 - 3.6 * Math.sin((PI * n) / 12), a[2]];
              beam(k === 1 ? accent : iron, a, b, k === 1 ? 0.046 : 0.088, k === 1 ? 'lit' : 'mat');
              a = b;
            }
          }
          for (const k of S) {
            const z = 7 * k;
            tube(iron, j * 7, -3, z, 2.4, 4, 2.4, 'plates');
            tube(accent, j * 7, -4.96, z, 2, 0.36, 2, 'lit');
            beam(iron, [j * 7, -3, z], [j * 14, -1, 2 * k], 0.7, 'plates');
          }
          for (let n = 0; n < 4; n++) {
            const u = (n * 3.5 + 5.8) * j;
            box(dark, u, 4.38, -17, 0.36, 0.43, 8.2);
            for (const k of S) beam(metal, [u, 4.2, -17 + k * 3.5], [u + j * 1.8, 3.3, -17 + k * 3.5], 0.17);
          }
        }
        for (const x of [-15, -5, 5, 15]) {
          box(dark, x, 2.25, -20.2, 0.58, 5, 0.58);
          box(accent, x, 2.45, -20.2, 0.63, 2.2, 0.63, 'lit');
        }
        break;
      }
      case 1: {
        const gold = 0xc98b4c;
        function arch(x, z, w, base, high, side) {
          for (const s of S) {
            let a = [x, high, z];
            for (let j = 1; j <= 9; j++) {
              const t = j / 9,
                q = s * w * 0.5 * Math.sin((t * PI) / 2);
              const b = [
                x + (side ? q : 0),
                high - ((high - base) * (1 - Math.cos((t * PI) / 2) + t * 0.42)) / 1.42,
                z + (side ? 0 : q),
              ];
              beam(dark, a, b, 0.71);
              beam(gold, [a[0], a[1] - 0.35, a[2]], [b[0], b[1] - 0.35, b[2]], 0.13);
              a = b;
            }
          }
        }
        for (const s of S) {
          for (let j = -3; j <= 3; j++) {
            const x = 10 * j;
            arch(x, s * 6.4, 10, 13.4, 19, true);
            const z = s * 19.8;
            box(iron, x, 12, z, 7.6, 15, 0.5);
            box(0xffffff, x, 12, z - s * 0.3, 6.92, 13.8, 0.12, 'rose');
            for (let k = -1; k <= 1; k++) box(dark, x + k * 1.84, 12, z - s * 0.46, 0.22, 14, 0.24);
            for (const yy of [7, 12, 17]) box(gold, x, yy, z - s * 0.48, 7, 0.19, 0.29);
            ring(gold, x, 16.5, z - s * 0.63, 4.5, 4.5, 1);
            box(j % 2 ? 0xdb5061 : 0x5ba8ff, x, 12, z - s * 0.55, 6.4, 13, 0.78, 'haze');
            beam(j % 2 ? 0xff6c4e : 0x5b7aff, [x, 16, z], [x + j * 0.5, 1, 0], 2.8, 'haze');
          }
          for (const y of [0, 1, 2]) piping(0, -3 + y * 0.87, s * 19.72, 67, 0.36, 'x', y === 1 ? gold : dark);
          for (let n = -4; n <= 4; n++) {
            const h = 9 - Math.abs(n) * 1.15;
            piping(33.6 * s, 9 + h / 2, n * 1.4, h, 1.2, 'y', n % 2 ? gold : metal);
          }
          for (let i = -2; i <= 2; i++) {
            const x = 10 * i;
            box(dark, x, 20, s * 9, 0.6, 0.75, 18);
            if (x === 0) continue;
            for (const z of [-6.4, 6.4]) {
              box(gold, x, 12, z, 3.28, 0.42, 3.28);
              box(dark, x, 5, z, 3.13, 0.3, 3.13);
              box(gold, x, 1, z, 3.1, 0.13, 3.1);
            }
          }
          lamp(s < 0 ? 0xff5735 : 0x686eff, s * 9, 5, s * 9, 155, 20);
        }
        for (let i = -3; i <= 3; i++) arch(i * 10, 0, 38, 12, 23, false);
        for (const s of S) box(dark, 0, 20.5, s * 11, 75, 0.7, 24, 'stone', s * 0.28);
        dynamic(
          0,
          15,
          0,
          ({ cone, tube, orb }) => {
            cone(gold, 0, -2, 0, 5, 5, 5, 'plates');
            tube(gold, 0, -4.5, 0, 5.4, 0.33, 5.4);
            orb(dark, 0, -5, 0, 1.2, 1.6, 1.2);
            tube(iron, 0, 3, 0, 0.58, 6, 0.58);
          },
          (o, t) => (o.rotation.z = 0.17 * Math.sin(t * 0.61)),
        );
        ring(0xffc572, 0, 9.6, 0, 7, 7, 2, 'lit', PI / 2);
        radiance(0xffae55, 0, 9, 0, 8);
        drift(540, 0xffe5a7, 0.045, 0, 0.1, 0, 48, 17, 29, -0.47, 0.34);
        break;
      }
      case 2: {
        // Verästelte heisse Adern bewegen sich auf einer eigenen Ebene.
        const basin = new T.Mesh(
          new T.PlaneGeometry(85, 55),
          new T.ShaderMaterial({
            uniforms: { clock: { value: 0 } },
            vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
            fragmentShader: `varying vec2 v;uniform float clock;
      float hash(vec2 q){return fract(sin(dot(q,vec2(7.13,66.7)))*13742.54);}
      float f(vec2 q){vec2 u=fract(q);u=u*u*(3.-2.*u);vec2 p=floor(q);return mix(mix(hash(p),hash(p+vec2(1.,0.)),u.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),u.x),u.y);}
      void main(){vec2 p=v*vec2(35.,19.)+vec2(clock*.12,-clock*.04);float h=f(p+2.*f(p*1.24+clock*.13))+.28*f(p*4.)+.12*f(p*13.);
      float vein=1.-smoothstep(.02,.28,abs(h-.75));
      gl_FragColor=vec4(mix(vec3(.21,.016,.007),vec3(1.,.21,.011),smoothstep(.1,.8,h))+pow(vein,3.)*vec3(1.,.56,.11),1.);
      #include <colorspace_fragment>
      }`,
          }),
        );
        basin.rotation.x = -PI / 2;
        basin.position.y = -3.9;
        scene.add(basin);
        frames.push((t) => (basin.material.uniforms.clock.value = t));
        for (const s of S) {
          const x = 11 * s;
          for (const z of [-8, 8]) {
            tube(dark, x, -2.7, z, 6.6, 2.7, 6.6, 'plates');
            tube(0xff8529, x, -1.2, z, 5.4, 0.48, 5.4, 'lit');
            for (const j of S) piping(x + j * 3, 7, z, 23, 0.64, 'y', metal);
            dynamic(
              x,
              4,
              z,
              ({ tube, box }) => {
                tube(iron, 0, 7, 0, 2.5, 13, 2.5, 'plates');
                tube(dark, 0, 0.2, 0, 5, 2, 5, 'plates');
                box(0xffffff, 0, -0.43, 0, 4.68, 0.54, 4.68, 'hazard');
                tube(0xff6a23, 0, -0.94, 0, 4.4, 0.34, 4.4, 'lit');
              },
              (o, t) => (o.position.y = 3.5 + 3 * Math.sin(t * 1.85 + s * z)),
            );
            radiance(0xff741f, x, -0.5, z, 9);
            drift(145, 0xffcc57, 0.076, x, -2, z, 4, 8, 4, 3.2, 0.5);
          }
          for (let j = -3; j <= 3; j++) {
            const u = j * 10;
            box(dark, u, 8, s * 23.2, 1.6, 28, 1.6, 'plates');
            box(0xff7120, u, 7, s * 22.23, 0.28, 16, 0.4, 'lit');
            for (let q = 0; q < 3; q++)
              piping(u + 2 + q * 1.4, 7, s * 23.26, 21, 0.84, 'y', q === 1 ? 0x947654 : iron);
          }
          lamp(0xff5518, 9 * s, 2, -5 * s, 125, 17);
          box(iron, 0, 16, 16 * s, 78, 1.3, 1.3, 'deck');
          for (let i = -3; i <= 3; i++) beam(iron, [i * 10, 16, s * 16], [i * 10 + 5, 21, s * 23], 1);
          dynamic(
            0,
            16,
            9 * s,
            ({ box, tube }) => {
              box(0xc38533, 0, 0, -9 * s, 2, 2, 33, 'plates');
              box(0xffffff, 0, -1, 0, 4, 0.5, 5, 'hazard');
              tube(iron, 0, -3, 0, 0.17, 5, 0.17);
              tube(0xdf8434, 0, -5.5, 0, 2, 0.66, 2);
            },
            (o, t) => (o.position.x = s * 21 * Math.sin(t * 0.24)),
          );
          for (const j of S) {
            tube(0xff9a41, j * 30, 1, s * 21, 2.2, 10, 1.6, 'lit');
            box(iron, j * 30, 7, s * 21, 4, 2, 5, 'plates');
            radiance(0xff5c1d, j * 30, 3, s * 20, 7, 13);
          }
          sign(s * 37.5, 10, 0, s < 0 ? 'F-01' : 'F-02', 9, PI / 2, '#301b1a', '#ffbc4b');
        }
        box(iron, 0, 22, 0, 82, 1, 51, 'plates');
        break;
      }
      case 3: {
        // Doppelte Häuserzeile mit gestaffelten Dachkronen und frei stehenden Reklamen.
        const neons = [0xff3e9c, 0x22edff, 0xffbd46, 0xac7bff];
        for (let i = 0; i < 68; i++) {
          const a = (i * TAU) / 68,
            R = 47 + (i % 2) * 22 + rand() * 8;
          const x = 1.18 * R * Math.cos(a),
            z = 0.77 * R * Math.sin(a),
            top = -9 + rand() * 43,
            w = 5 + rand() * 10,
            d = 8 + rand() * 6;
          const color = neons[i % 4];
          box(i % 3 ? 0xcce9ff : 0xf5c3ef, x, (top - 48) / 2, z, w, 48 + top, d, 'windows');
          for (let j = 0; j < 1 + (i % 4); j++) {
            const f = 1 - 0.16 * j;
            box(iron, x, top + 0.7 + j * 2, z, w * f, 2, d * f, 'plates');
            box(color, x, top + 1.7 + j * 2, z, w * f + 0.1, 0.18, d * f + 0.1, 'lit');
          }
          if (i % 3 === 1) {
            tube(dark, x, top + 7, z, 0.4, 13, 0.4);
            orb(0xff355c, x, top + 13.55, z, 0.55, 0.55, 0.55, 'lit');
          }
          if (i % 4 === 1)
            box(color, x + w * 0.4, top / 2 - 8, z - Math.sign(z) * d * 0.5, 0.3, top + 15, 0.3, 'lit');
        }
        for (const s of S) {
          const x = 35 * s,
            col = s < 0 ? neons[0] : neons[1];
          box(0xc0deff, x, -12, 0, 11.7, 23, 17.6, 'windows');
          box(iron, x, 5.8, 0, 8, 0.8, 10, 'plates');
          for (let i = 0; i < 4; i++) {
            box(dark, x + 3 * s, 6.8, -3 + i * 2, 2, 1.6, 1.6, 'plates');
            tube(iron, x + 3 * s, 7.7, -3 + i * 2, 1.3, 0.4, 1.3, 'grid');
          }
          for (const j of S) {
            box(0x53799c, x + 5.5 * s, 2.2, j * 5.2, 0.12, 3, 5, 'windows');
            box(dark, x + 5 * s, 0.68, j * 5, 0.8, 1.36, 5, 'plates');
            for (let k = 0; k < 3; k++) box(accent, x + 4.7 * s, 1.77, j * (3.5 + k * 1.5), 0.15, 0.66, 1.1, 'lit');
            for (let k = -2; k <= 2; k++) {
              box(iron, x + k * 2, 4.3, j * 5, 0.9, 0.28, 7);
              box(0xbde9ff, x + k * 2, 4.13, j * 5, 0.18, 0.1, 6, 'lit');
            }
            box(col, 19 * s, 0.02, j * 2.36, 20, 0.09, 0.15, 'lit');
          }
          for (let i = 0; i < 8; i++) box(dark, s * (10 + i * 2.6), -0.2, 0, 0.16, 0.4, 5.15);
          sign(35 * s, 7, 4 * s, s < 0 ? 'NOVA' : 'NEKO', 9, PI / 2, '#141337', s < 0 ? '#ff54aa' : '#67fafb');
          sign(
            4 * s,
            13,
            s * 32,
            s < 0 ? 'KAI  //  V' : 'ORBIT 99',
            19,
            0,
            '#250f39',
            s < 0 ? '#35fedf' : '#ff4aaf',
          );
          for (const j of S) box(dark, 4 * s + j * 5, 4.5, s * 32, 0.8, 17, 0.8);
          lamp(col, 3 * s, 3, 5 * s, 78, 17);
          radiance(col, x, 7, 4 * s, 10, 5);
        }
        for (let k = 0; k < 9; k++) {
          const s = k % 2 ? 1 : -1;
          dynamic(
            0,
            10,
            -30,
            ({ box, orb }) => {
              orb(dark, 0, 0, 0, 4.5, 0.9, 1.5);
              orb(0x48a9df, 0, 0.42, 0, 2, 0.8, 1.16, 'glass');
              for (const j of S) {
                box(0xff3873, -1.8, 0, 0.52 * j, 0.5, 0.17, 0.32, 'lit');
                box(0xa7f7ff, 1.8, 0.05, 0.52 * j, 0.5, 0.15, 0.32, 'lit');
                box(iron, -0.5, -0.17, j * 0.78, 1.6, 0.33, 0.66);
              }
            },
            (o, t) => {
              o.position.set(
                s * (((k * 19 + t * (5 + k)) % 104) - 52),
                9 + (k % 4) * 3 + Math.sin(t * 0.63 + k),
                s * (25 + 2 * k),
              );
              o.rotation.y = s < 0 ? PI : 0;
            },
          );
        }
        drift(2800, 0x91b9ff, 0.055, 0, -8, 0, 79, 29, 47, -22, 2.8);
        const streaks = new Float32Array(1400 * 6);
        for (let i = 0; i < streaks.length; i += 6) {
          streaks[i] = rand() * 84 - 42;
          streaks[i + 1] = rand() * 36 - 10;
          streaks[i + 2] = rand() * 50 - 25;
          streaks[i + 3] = streaks[i] + 0.09;
          streaks[i + 4] = streaks[i + 1] - 0.63;
          streaks[i + 5] = streaks[i + 2];
        }
        const lines = new T.BufferGeometry();
        lines.setAttribute('position', new T.BufferAttribute(streaks, 3));
        const shower = new T.LineSegments(
          lines,
          new T.LineBasicMaterial({ color: 0xafccea, transparent: true, opacity: 0.24, depthWrite: false }),
        );
        scene.add(shower);
        frames.push((t) => {
          shower.position.y = -((t * 18) % 12);
          shower.position.x = (t * 2.58) % 1.72;
        });
        break;
      }
      case 4: {
        mountains(47, -10, 83, true);
        box(0xcbdbe5, 0, -11.7, 0, 172, 2, 122, 'snow');
        drift(3100, 0xffffff, 0.093, 0, -5, 0, 104, 28, 51, -4.3, 6);
        for (const s of S) {
          const x = 43 * s;
          for (let i = 0; i < 15; i++) {
            const px = (rand() * 48 + 1) * (i % 2 ? 1 : -1),
              z = s * (24 + rand() * 7);
            cone(
              i % 2 ? 0xa4d6e9 : 0xe5feff,
              px,
              -1,
              z,
              2 + rand() * 4,
              6 + rand() * 13,
              5,
              'mat',
              0,
              rand() * PI,
              rand() * 0.46 - 0.23,
            );
          }
          for (let i = 0; i < 3; i++) {
            const xx = s * (9 + i * 15),
              z = 31 * s + 5,
              high = 13 + rand() * 7;
            cone(0xe8f5ff, xx, high * 0.5 - 6, z, 2.4, high + 11, 2.4);
            tube(0xcf5637, xx, high * 0.2, z, 1.2, 1, 1.2);
            dynamic(
              xx,
              high,
              z,
              ({ box, orb, beam }) => {
                orb(0xc0dbed, 0, 0, 0, 1.6, 1.6, 2);
                for (let j = 0; j < 3; j++) {
                  const a = (j * TAU) / 3;
                  box(0xf1f3f4, Math.cos(a) * 4, Math.sin(a) * 4, 0, 7.3, 0.61, 0.23, 'mat', 0, 0, a);
                  beam(
                    0xc1442e,
                    [Math.cos(a) * 7.5, Math.sin(a) * 7.5, 0],
                    [Math.cos(a) * 8.4, Math.sin(a) * 8.4, 0],
                    0.57,
                  );
                }
              },
              (o, t) => (o.rotation.z = t * 0.78 + i),
            );
          }
          const u = 7 * s,
            v = 6.5;
          for (const j of S)
            for (const k of S) {
              beam(iron, [u + j * 1.3, 6, v + k * 1.3], [u + j * 0.28, 17, v + k * 0.28], 0.2);
              for (let i = 0; i < 5; i++)
                beam(
                  i % 2 ? iron : 0xff5326,
                  [u + j * (1 - i * 0.14), 7 + i * 2, v + k * (1 - i * 0.14)],
                  [u - j * (0.9 - i * 0.14), 9 + i * 2, v + k * (0.9 - i * 0.14)],
                  0.14,
                );
            }
          orb(0xf2fdff, u, 15.6, v, 3.2, 3.2, 0.77, 'mat', 0.56, -s * 0.45);
          tube(iron, u, 17.3, v, 0.32, 4, 0.32);
          orb(0xff713c, u, 19.3, v, 0.4, 0.4, 0.4, 'lit');
          box(0xeffaff, x, 4.58, 0, 12.5, 0.17, 18.7, 'snow');
          box(metal, x - 1 * s, 5.72, 4, 6, 2.22, 5, 'plates');
          box(0xf1f7ff, x - 1 * s, 6.96, 4, 6.4, 0.28, 5.4, 'snow');
          box(0x85dfff, x - 4.01 * s, 5.94, 4, 0.1, 0.63, 4, 'lit');
          sign(x - s * 6.14, 3.73, 0, s < 0 ? 'R-71' : 'B-72', 5.5, PI / 2, '#193d4f', '#fff6d1');
          const tx = 43 * s,
            tz = 25.5;

          box(0xe56b23, tx, 0.96, tz, 5, 1.2, 3);
          box(0x23415a, tx - s, 1.9, tz, 2.6, 1.4, 2.94);
          box(iron, tx + 1.6 * s, 1.68, tz, 1.6, 0.41, 2.6, 'grid');
          for (const j of S) {
            box(0xe87932, tx - s * 1.12, 1.98, tz + j * 1.5, 0.14, 1.46, 0.11);
            box(0xe87932, tx - s * 2.2, 1.98, tz + j * 1.5, 0.17, 1.44, 0.11);
            box(0xeee6be, tx - s * 2.57, 1.23, tz + j * 0.81, 0.22, 0.38, 0.52, 'lit');
            box(iron, tx - 2.85 * s, 0.53, tz, 0.25, 1.01, 4.1, 'plates', 0, 0, 0.25 * s);
            box(0xffffff, tx - 2.92 * s, 0.62, tz, 0.22, 0.31, 4.1, 'hazard', 0, 0, 0.25 * s);
            tube(dark, tx + 0.41 * s, 2.5, tz + j * 1.14, 0.22, 2, 0.22);
          }
          tube(0xff6a27, tx, 2.94, tz, 0.45, 0.48, 0.45, 'lit');
          box(0xffad40, tx - s, 2.65, tz, 2.8, 0.24, 3.1);
          for (const j of S) {
            box(iron, tx, 0.46, tz + j * 1.5, 5.5, 0.9, 0.72, 'grid');
            for (let k = -2; k <= 2; k++) {
              tube(metal, tx + k, 0.45, tz + j * 1.84, 0.74, 0.19, 0.74, 'mat', PI / 2);
              tube(iron, tx + k, 0.45, tz + j * 1.93, 0.43, 0.19, 0.43, 'mat', PI / 2);
              tube(0xed823a, tx + k, 0.45, tz + j * 2, 0.2, 0.17, 0.2, 'mat', PI / 2);
            }
          }
          for (const j of S) box(0xffb04b, 8 * s, -1, -17 + 3.4 * j, 5, 0.14, 0.3, 'lit');
          lamp(0x9fceff, s * 6, -2.35, -17, 31, 8);
        }
        for (let i = 0; i < 7; i++) box(dark, i * 3 - 9, -0.77, -17, 0.36, 0.61, 7.2);
        break;
      }
      case 5: {
        mountains(29, -12, 68, false);
        for (const s of S) {
          for (let i = -4; i <= 4; i++) {
            const x = i * 8,
              z = s * 23,
              h = 13 + rand() * 8;
            box(0x9a825b, x, h / 2 - 4, z, 7.96, h, 4, 'stone');
            crag(0x546838, x, h - 4, z, 8, 4, 6);
            for (let j = 0; j < 6; j++) {
              const v = x + rand() * 7 - 3.5,
                L = rand() * 7 + 1;
              cone(
                j % 2 ? 0x688039 : 0x3c6848,
                v,
                h - 4 - L / 2,
                z - 2.1 * s,
                0.56,
                L,
                0.32,
                'mat',
                PI,
                0,
                rand() * 0.2,
              );
            }
            if (i % 2) tree(x, h - 3, z, 3 + rand() * 6);
          }
          for (const k of S) {
            const x = 18 * s,
              z = k * 7;
            tube(dark, x, -0.3, z, 6.2, 3.4, 6.2, 'stone');
            tube(0xc19f6c, x, 1.7, z, 5.4, 0.78, 5.4, 'stone');
            // Zwei Wächterpaare mit Panzerkragen und leuchtenden Augen.
            crag(0xad9167, x, 5.16, z, 5.6, 8.7, 4.6, 'stone');
            tube(0x497362, x, 8, z, 4.6, 1.1, 4.6, 'stone');
            crag(0xc1a276, x, 10, z, 5.4, 5.2, 5, 'stone');
            for (const j of S) {
              cone(metal, x + j * 1.4, 12, z, 1.75, 2.91, 1.5, 'stone', 0, 0, -j * 0.19);
              box(accent, x + j * 0.95, 10.4, z - 2.16 * k, 1, 0.26, 0.41, 'lit', 0, 0, j * 0.23);
              crag(0x73724d, x + j * 2, 5.1, z - k, 0.96, 6, 2.2, 'stone', 0, 0, j * 0.28);
            }
            crag(0x866a47, x, 9.68, z - 2.26 * k, 1.1, 1, 0.74, 'stone');
          }
          for (const x of [11 * s, 26 * s]) {
            box(0x72dcd7, x, 4.5, 20, 4.2, 13, 0.66, 'water');
            for (let j = 0; j < 17; j++)
              box(
                j % 3 ? 0xaffff4 : 0x89d7d6,
                x + rand() * 4 - 2,
                4.6,
                19.75 + rand() * 0.53,
                0.12,
                11.4,
                0.13,
                'haze',
              );
            drift(420, 0xd8fff3, 0.13, x, -1.2, 20, 4.4, 11.5, 1.63, -10);
            radiance(0xa5ffff, x, -0.6, 19.8, 6, 3);
          }
          box(0x87724d, 0, 16, s * 16, 77, 1.5, 10, 'stone');
          for (const j of S) {
            box(0x78674d, 20 * s, 16, j * 6, 24, 1.5, 10, 'stone');
            beam(0xffec99, [j * 4, 20, s * 4], [j * 4 - 8, 0, s * 4 + 5], 2.55, 'haze');
          }
          lamp(0x31dfcb, s * 7, -2.4, 6, 45, 12);
        }
        for (const s of S) {
          for (const j of S) {
            const x = 20 * s,
              z = 10 * j;
            beam(0x8f7959, [18 * s, 9, 7 * j], [x, 15, z], 1.1, 'stone');
            for (let q = 0; q < 11; q++) {
              const u = (10 + rand() * 17) * s;
              crag(0x4d7533, u, 15.5, z, 1.4, 2.3, 2, 'mat');
              cone(0x608347, u, 14, z, 0.3, 1 + rand() * 5, 0.3, 'mat', PI, 0.15, 0);
            }
          }
          for (let n = 0; n < 10; n++) {
            const x = rand() * 30 * s;
            crag(0x7c8863, x, -2.3, -18.1, 3.6, 4, 3.1, 'stone');
          }
        }
        box(0x309f9a, 0, -1.08, 0, 80, 0.14, 43, 'water');
        for (let i = 0; i < 140; i++) {
          const x = (rand() - 0.5) * 50,
            z = (rand() - 0.5) * 38;
          box(0x85e7dc, x, -0.99, z, 0.33 + rand(), 0.025, 0.033, 'haze');
        }
        drift(685, 0xf5d273, 0.061, 0, 0.8, 0, 39, 16, 28, 0.34, 0.89);
        break;
      }
      case 6: {
        // Der Kern, seine gegenläufigen Magnete und die Stromableiter.
        tube(dark, 0, -5.9, 0, 14, 3.6, 14, 'plates');
        tube(0x32ccff, 0, -3.9, 0, 11, 0.25, 11, 'lit');
        for (let j = 0; j < 34; j++) {
          const a = (TAU * j) / 34,
            x = 36 * Math.cos(a),
            z = 36 * Math.sin(a);
          box(j % 2 ? dark : metal, x, 8, z, 7, 36, 2, 'plates', 0, PI / 2 - a);
          box(0x4fc6ee, x * 0.961, 11, z * 0.961, 0.34, 21, 0.34, 'lit');
          tube(iron, x * 0.985, 4, z * 0.985, 1.3, 34, 1.3, 'mat');
          beam(iron, [x, 18, z], [x * 0.25, 23, z * 0.25], 0.57);
        }
        for (const y of [1, 9, 17]) ring(0x55aaca, 0, y, 0, 67, 67, 12, 'mat', PI / 2);
        tube(iron, 0, 25, 0, 80, 3, 80, 'grid');
        tube(dark, 0, 21, 0, 11, 6, 11, 'plates');
        ring(accent, 0, 18, 0, 10, 10, 2, 'lit', PI / 2);
        tube(0x59ecff, 0, 7, 0, 1.6, 22, 1.6, 'haze');
        tube(0xadfcff, 0, 7, 0, 0.23, 22, 0.23, 'lit');
        for (const j of S) {
          ring(iron, 0, 5 + j * 5.6, 0, 10, 10, 14, 'plates', PI / 2);
          ring(accent, 0, 5 + j * 5.6, 0, 9.4, 9.4, 4, 'lit', PI / 2);
          for (const k of S) {
            beam(dark, [j * 5, -3.5, k * 4.4], [j * 9, -0.7, 7 * k], 0.88, 'plates');
            beam(metal, [j * 5, 12, k * 4], [j * 13, 20, k * 8], 0.68, 'plates');
          }
          dynamic(
            0,
            5,
            0,
            ({ ring, box, orb }) => {
              ring(metal, 0, 0, 0, 10, 10, 12, 'plates');
              ring(0x86f3ff, 0, 0, 0, 9.4, 9.4, 3, 'lit');
              for (let n = 0; n < 10; n++) {
                const a = (n * TAU) / 10;
                box(dark, Math.sin(a) * 5, Math.cos(a) * 5, 0, 1.65, 1, 1.61, 'grid', 0, 0, -a);
                box(
                  j === 1 ? 0x64e9ff : 0x728aff,
                  Math.sin(a) * 5.56,
                  Math.cos(a) * 5.56,
                  0,
                  1.32,
                  0.12,
                  1.44,
                  'lit',
                  0,
                  0,
                  -a,
                );
              }
            },
            (o, t) => o.rotation.set(t * 0.28 * j, j + 0.73 * t * j, 0.26 * t),
          );
          lamp(0x1ce9ff, 0, 4.2, j * 5, 175, 17);
          box(0xffffff, 8.5 * j, 0.018, 0, 1, 0.03, 6, 'hazard');
          for (let k = -3; k <= 3; k++) box(0x69fbff, 8.5 * j, 0.5, k, 0.11, 0.91, 0.11, 'lit');
          sign(0, 11, j * 30, 'REACTOR   09', 14, 0, '#0b2131', '#67f8ff');
        }
        const core = new T.Mesh(new T.IcosahedronGeometry(3.38, 2), new T.MeshBasicMaterial({ color: 0x80fbff }));
        core.position.y = 5;
        scene.add(core);
        const cage = new T.Mesh(
          new T.IcosahedronGeometry(3.56, 1),
          new T.MeshBasicMaterial({ wireframe: true, color: 0x1b699a }),
        );
        cage.position.y = 5;
        scene.add(cage);
        frames.push((t) => {
          core.scale.setScalar(0.94 + Math.sin(t * 4) * 0.075);
          cage.rotation.set(t * 0.34, 0.8 * t, 0);
        });
        radiance(0x25eaff, 0, 5, 0, 18);
        drift(520, 0x82feff, 0.088, 0, -4, 0, 8, 19, 8, 4.2);
        for (let j = 0; j < 5; j++) {
          const g = new T.BufferGeometry(),
            v = new T.BufferAttribute(new Float32Array(15 * 3), 3);
          const ray = new T.Line(g, new T.LineBasicMaterial({ color: 0xc8ffff }));
          g.setAttribute('position', v);
          ray.frustumCulled = false;
          scene.add(ray);
          let prev = -1;
          frames.push((t) => {
            const tick = Math.floor(t * 14);
            if (tick === prev) return;
            prev = tick;
            const r = generator(j * 341 + tick * 883),
              a = (TAU * (j + t * 0.04)) / 5;
            for (let i = 0; i < 15; i++) {
              const f = i / 14,
                d = 3 + f * 3.2;
              v.setXYZ(
                i,
                Math.cos(a) * d + r() * 0.7,
                5 + f * (j % 2 ? -7 : 7) + r() * 0.8,
                Math.sin(a) * d + r() * 0.7,
              );
            }
            v.needsUpdate = true;
          });
        }
        break;
      }
      case 7: {
        mountains(33, -10, 78, false);
        box(0xe8a86f, 0, -14, 0, 188, 2, 140, 'stone');
        drift(1100, 0xf1c492, 0.065, 0, -1, 0, 102, 14, 51, -0.2, 6.2);
        for (const s of S) {
          for (const j of S) {
            const x = s * 50,
              z = j * 10;
            tube(dark, x, 4, z, 7.5, 13, 7.5, 'stone');
            for (const y of [1, 7, 10]) tube(0xcda16e, x, y, z, 8.3, 0.75, 8.3, 'stone');
            for (let k = 0; k < 10; k++) {
              const a = (k * TAU) / 10;
              box(metal, x + Math.sin(a) * 3.7, 11.3, z + Math.cos(a) * 3.7, 1.2, 2, 1.1, 'stone', 0, a);
            }
            tube(iron, x, 11, z, 4.6, 1.5, 4.6, 'plates');
            crag(metal, x, 12, z, 5.7, 3.3, 5.4);
            for (const k of S) piping(x - s * 4, 12.3, z + k * 0.7, 7, 0.62, 'x', iron);
            const u = 31 * s,
              v = j * 28;
            for (let k = 0; k < 6; k++) {
              const dx = u + k * 3 * s;
              crag(
                k % 3 === 0 ? 0xb2764b : 0xd08c57,
                dx,
                -3,
                v,
                9 + rand() * 8,
                14 + rand() * 11,
                9,
                'stone',
                0,
                k,
              );
            }
          }
          for (let j = -3; j <= 3; j++) box(metal, 46 * s, 8, j * 2.6, 12, 1.7, 1.3, 'stone');
          const x = 21 * s,
            z = -6.3;
          tube(iron, x, 6.4, z, 4.9, 1, 4.8, 'plates');
          crag(dark, x, 7.4, z, 4.6, 2.4, 4.2);
          for (const k of S) piping(x - 2.6 * s, 7.7, z + k * 0.6, 5, 0.48, 'x', metal);
          for (let j = 0; j < 8; j++) {
            const u = (5 + 2.3 * j) * s;
            crag(j % 2 ? 0xcc8a57 : 0xb1664a, u, 3.5, 22, 5, 4 + rand() * 3, 10, 'stone', 0, j * 0.2);
            for (const k of S) crag(0xc98d65, u, 1.3, 22 + 5.2 * k, 4 + rand(), 9, 3.8, 'stone', 0, rand());
          }
          for (let j = 0; j < 5; j++) box(0x679ec1, 4 * s, 6.025, -13 + j * 5, 1.5, 0.06, 3.5, 'plates');
          for (const j of S) {
            const z = j * 14;
            const x = s * 7.6;
            box(0x99918a, x, 4, z, 3.8, 2, 9, 'plates', 0, 0, -0.34 * s);
            beam(iron, [x, 3.9, z], [s * 18, 1, z + 4], 1.8, 'plates');
            beam(0xadaca0, [x, 4.2, z - 3], [s * 17, 1, z + 2], 2.1, 'plates');
            tube(dark, s * 4, 4.3, z, 3.8, 8, 3.8, 'plates', PI / 2);
            for (const r of [2.5, 3.6]) ring(accent, s * 4, 4.3, z + 4.04, r, r, 2, 'lit');
          }
          for (let j = 0; j < 3; j++)
            beam(
              j === 1 ? 0xb26548 : iron,
              [s * (3.5 + j * 0.5), 5.9, -12],
              [s * (7 + j * 0.5), 11.8, -18],
              0.58,
              'plates',
            );
          lamp(0xffb052, 14 * s, 0.3, 22, 28, 9);
          sign(s * 39.9, 6, 0, s < 0 ? 'SOL' : 'LUNA', 6.5, PI / 2, '#653023', '#f9d18e');
        }
        for (const j of S) {
          const x = j * 5.7;
          beam(0x252c31, [x, 5.5, -18], [x, 5.5, 18], 0.83, 'plates');
          for (let k = 0; k < 10; k++) {
            const z = -16 + k * 3.6;
            box(0xb98444, x, 5.94, z, 0.54, 0.31, 1.7, 'hazard');
            box(iron, j * 4, 4.16, z, 0.15, 0.16, 3.4);
          }
          beam(0x6d6060, [x, 5.5, -20], [j * 3.5, 3.25, -25], 1.05, 'plates');
          box(0xa4a2a7, j * 4, 3.5, -19, 3, 2.6, 6, 'plates', 0.12, 0, 0.22 * j);
        }
        crag(0xc4bfb6, 0, 3.1, -17, 10, 6.2, 13, 'plates');
        crag(0x223d51, 0, 6.6, -21, 8, 2.6, 5, 'windows');
        sign(0, 4, 19.5, 'S-740', 5, 0, '#3b383b', '#d8c7b5');
        for (const s of S) {
          tube(dark, s * 2.55, 3, 18, 4.5, 8, 4.5, 'plates', PI / 2);
          ring(0xf98849, s * 2.55, 3, 22, 3.7, 3.7, 3, 'lit');
          drift(98, 0xffac6f, 0.084, s * 2.55, 2, 21, 2, 6, 2, 2.6, 1.5);
        }
        break;
      }
      // Ende der Arenen
    }
    batch.flush();
    const normalFog = scene.fog;
    const wet = new T.FogExp2(0x126373, 0.075);
    return (time, camera) => {
      scene.fog = camera?.position.y < map.waterY ? wet : normalFog;
      for (const update of frames) update(time, camera);
    };
  };
})();
