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
            // Abgestufter, gebürsteter Blechfalz. Deck und Wand behalten
            // denselben Kachelmassstab und den Farbton der jeweiligen Arena.
            const polish = g.createLinearGradient(x, y, x + 94, y + 128);
            polish.addColorStop(0, '#26344c27');
            polish.addColorStop(0.26, '#deeeff21');
            polish.addColorStop(0.65, '#2937471b');
            polish.addColorStop(0.96, '#080e1b36');
            fill(polish, x + 4, y + 4, 119, 118);
            for (const k of S) {
              const sx = x + (k === 1 ? 97 : 18);
              line('#171f344d', sx, y + 8, sx + 11, y + 8, 3);
              line('#ffedcf6b', sx, y + 10, sx + 11, y + 10, 1);
            }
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
              const edge = (dx, dy, col, w) => {
                g.beginPath();
                for (const [a, b] of [
                  [21, 31],
                  [34, 17],
                  [94, 17],
                  [107, 30],
                  [107, 93],
                  [94, 106],
                  [33, 106],
                  [21, 94],
                ])
                  g.lineTo(x + a + dx, y + b + dy);
                g.closePath();
                g.strokeStyle = col;
                g.lineWidth = w;
                g.stroke();
              };
              edge(0, 2, '#e5f2ff', 3);
              edge(0, 0, '#333c4c', 2);
              edge(0, -2, '#0e1c352f', 3);
              for (let j = 0; j < 6; j++) {
                fill('#f0ede2', x + 33 + j * 6, y + 30, 4, 14);
                fill('#373e4b', x + 33 + j * 6, y + 29, 4, 13);
                fill('#777f87', x + 33 + j * 6, y + 33, 4, 3);
              }
              line('#191c2488', x + 28, y + 86, x + 99, y + 86, 1.2);
              line('#fff3d6', x + 28, y + 88, x + 99, y + 88, 1);
              fill('#656768', x + 69, y + 92, 24, 6);
              fill('#efb961', x + 70, y + 93, 11, 3);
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
       if(kind==4){
         float a=atan(d.x,d.z);
         float band=d.y-.36-.09*sin(a*4.+tm*.23)-.055*sin(8.*a-tm*.18);
         float veil=exp(-abs(band)*7.)*(.62+.38*sin(a*45.+d.y*4.+tm*.63));
         float high=smoothstep(.06,.39,d.y);
         c*=mix(vec3(1.),vec3(.26,.51,.76),high);
         c+=vec3(.035,.48,.39)*veil*high;
       }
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
  function batches(root, materials, lean) {
    const data = new Map(),
      cube = new T.BoxGeometry(1, 1, 1),
      pole = new T.CylinderGeometry(0.5, 0.5, 1, lean ? 8 : 12),
      ball = new T.SphereGeometry(0.5, lean ? 10 : 14, lean ? 7 : 10),
      needle = new T.CylinderGeometry(0.1, 0.5, 1, 7),
      rock = new T.DodecahedronGeometry(0.5),
      hoop = new T.TorusGeometry(0.5, 0.04, lean ? 4 : 6, lean ? 24 : 32);
    const obj = new T.Object3D(),
      v = new T.Vector3(),
      n = new T.Vector3(),
      norm = new T.Matrix3(),
      col = new T.Color();
    function add(geo, color, x, y, z, w, h, d, style = 'mat', rx = 0, ry = 0, rz = 0, lightTop) {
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
        if (lightTop && n.y > 0.95) lightTop(v, col, out.color);
        else out.color.push(col.r, col.g, col.b);
        const u = uv.getX(j),
          b = uv.getY(j);
        let tw = w,
          th = h;
        if (geo.type === 'BoxGeometry') {
          if (Math.abs(normal.getX(j)) > 0.8) tw = d;
          if (Math.abs(normal.getY(j)) > 0.8) th = d;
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
        const mesh = new T.Mesh(g, materials(key));
        mesh.userData.finish = key;
        root.add(mesh);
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
  // Ein Schattenatlas pro Arena. Die Orthoprojektion bleibt auch bei schnellen
  // Kameradrehungen fest in der Welt. Im Sparmodus entfällt der Tiefenpass.
  M.arenaSun = function (scene, light, id, frames, lean) {
    if (lean) return;
    const span = id === 8 ? 79 : id === 4 || id === 7 ? 58 : 50;
    light.position.setLength(114);
    light.castShadow = true;
    const shadow = light.shadow;
    Object.assign(shadow.camera, {
      left: -span,
      right: span,
      top: span * 0.8,
      bottom: -span * 0.8,
      near: 20,
      far: 194,
    });
    shadow.camera.updateProjectionMatrix();
    shadow.mapSize.set(id === 8 ? 1536 : 1280, 1024);
    shadow.bias = -0.00028;
    shadow.normalBias = 0.044;
    shadow.autoUpdate = false;
    let last = null;
    frames.push((t) => {
      const next = Math.floor(t * 24);
      if (next !== last) shadow.needsUpdate = true;
      last = next;
    });
    // Das globale Tiefenmaterial von Three.js kann beim nächsten Kartenwechsel
    // die zuletzt verwendete Textur erneut hochladen. View.reset() gibt daher
    // mit jeder Arena auch ihr gemeinsames Tiefenmaterial frei.
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    scene.traverse((o) => {
      const m = o.material;
      if (!o.isMesh || m?.transparent || !(m?.isMeshPhongMaterial || m?.isMeshLambertMaterial)) return;
      o.receiveShadow = true;
      // Bei den geschlossenen Hallen ist die Sonne die Beleuchtung der
      // Zwischendecke. Das massive Dach würde den gesamten Innenraum abdunkeln.
      o.castShadow = !o.userData.ceiling;
      if (o.castShadow) o.customDepthMaterial = depth;
    });
  };
  // Licht auf der tatsächlichen Oberfläche. Jede Arena kompiliert nur ihr
  // eigenes Muster. Alle Materialien einer Arena teilen sich die Zeit.
  const lightPatterns = [
    `float runway=abs(abs(w.z)-1.58);
      float wave=abs(fract((abs(w.x)-3.4*sec)*.069)-.5);
      float led=(1.-smoothstep(.02,.16,wave))*(1.-smoothstep(.0,1.43,runway));
      vec3 hue=mix(vec3(.87,.155,.045),vec3(.024,.45,1.),step(0.,w.x));
      outgoingLight+=hue*led*.38*flatness;
      float shade=abs(fract((w.x+.37*w.z-sec*1.55)*.028)-.5);
      outgoingLight*=.76+.24*smoothstep(.04,.13,shade);`,
    `float q=w.x+.21*w.z+.42*sin(.43*sec);
      vec2 pane=vec2(mod(q+5.,10.)-5.,.61*abs(w.z)-4.1);
      float ray=1.-smoothstep(2.32,4.65,length(pane*vec2(1.,.78)));
      vec2 cell=fract(vec2(pane.x+pane.y,pane.x-pane.y)*.52);
      float lead=smoothstep(.025,.16,min(abs(cell.x-.5),abs(cell.y-.5)));
      float red=step(.5,fract(.05*(q+5.)));
      vec3 hue=mix(vec3(.08,.31,1.),vec3(.99,.19,.055),red);
      hue=mix(hue,vec3(1.,.61,.12),.34+.30*cos(6.*length(pane)));
      outgoingLight+=hue*ray*(.17+.83*lead)*(.27+.056*sin(sec*.81+w.z))*(.09+.91*flatness);`,
    `vec2 basin=abs(w.xz)-vec2(11.,8.);
      float glow=1.-smoothstep(1.5,9.6,length(basin));
      float impact=1.-smoothstep(-1.,-.47,sin(sec*1.85+sign(w.x*w.z)*8.));
      float hot=.39+.16*sin(w.z*1.39+w.x+.83*sec)+.14*sin(w.x*3.8-sec*2.1);
      outgoingLight+=vec3(1.,.13,.012)*glow*(.36*hot+.18*impact)*(.35+.65*flatness)*(1.-smoothstep(1.,9.,w.y));`,
    `vec2 city=w.xz;
      vec2 local=fract(city*.58)-.5;
      float age=fract(sec*1.46+dot(floor(city*.58),vec2(.587,.227)));
      float ripple=(1.-smoothstep(.005,.047,abs(length(local)-age*.43)))*(1.-age);
      float x=city.x+.075*sin(city.y*12.+sec*3.)+ripple*.14;
      float lane=abs(mod(x+4.,9.)-4.5);
      float gleam=(1.-smoothstep(.012,1.72,lane))*(.52+.39*cos(w.z*.52-sec*1.4));
      vec3 hue=mix(vec3(1.,.027,.48),vec3(.05,.71,1.),step(0.,sin((x+.48)*.349)));
      outgoingLight+=(hue*gleam*.32+vec3(.09,.23,.34)*ripple*.55)*flatness;`,
    `float cloud=.5+.32*sin(.13*w.x+.07*w.z-sec*.61)+.23*sin(.26*w.z-.37*sec+.19*w.x);
      outgoingLight*=mix(vec3(.52,.69,.87),vec3(1.05,1.01,.98),smoothstep(.19,.83,cloud));`,
    `float line=sin(w.x*3.2+w.z*.8+sec)+.62*cos(3.1*w.z-sec*.89+w.y);
      float edge=abs(line+.6*sin(w.z*4.6+line*1.7+sec*1.42));
      float shine=(1.-smoothstep(.02,.22,edge))*(1.-smoothstep(-1.2,.66,w.y));
      outgoingLight+=shine*vec3(.032,.17,.12);`,
    `vec2 d=w.xz;
      float r=length(d);
      float fan=abs(dot(d,vec2(sin(.73*sec),cos(.73*sec))))/(r+.15);
      float spill=(1.-smoothstep(.01,.35,fan))*(1.-smoothstep(6.,26.,r));
      float pulse=1.-smoothstep(.01,.27,abs(fract(.104*r-.52*sec)-.5));
      outgoingLight+=vec3(.015,.32,.61)*(spill+.29*pulse)*(1.-smoothstep(7.,24.,r));`,
    `float dune=w.z*.42+w.x*.13-sec*.7;
      float sand=.5+.5*sin(dune+1.6*sin(w.x*.24-sec*.42));
      outgoingLight*=.86+.14*sand;
      outgoingLight+=vec3(.18,.06,.011)*pow(sand,3.)*flatness;`,
  ];
  function projectLight(mat, id, clock) {
    mat.customProgramCacheKey = () => 'arena-light-' + id;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.arenaTime = clock;
      shader.vertexShader =
        'varying vec3 arenaWorld;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\narenaWorld=(modelMatrix*vec4(transformed,1.)).xyz;',
        );
      shader.fragmentShader =
        'varying vec3 arenaWorld; uniform float arenaTime;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `{
          vec3 w=arenaWorld;
          float sec=arenaTime;
          float flatness=max(0.,inverseTransformDirection(normal,viewMatrix).y);
          ${lightPatterns[id]}
        }
        #include <opaque_fragment>`,
        );
    };
  }
  M.environment = function (scene, map, settings = {}) {
    const lean = M.compactDetail(settings);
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
    const light = new T.DirectionalLight(sun, id === 4 ? 1.65 : indoors ? 1.66 : 2.14);
    light.position.set(23, 31, -14);
    const fill = new T.HemisphereLight(
      new T.Color(ambient).lerp(new T.Color(0xa4ccff), stone ? 0.07 : 0.16),
      [0x766d9b, 0x825066, 0xcf5b35, 0x9c4f9e, 0x92abbd, 0x86765a, 0x406898, 0xcb8254][id],
      1.58,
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
        const metalPanel = key === 'plates' || key === 'deck' || key === 'grid';
        if (metalPanel) {
          // Nur die Metallflächen bekommen gerichtete Glanzkanten. Der
          // vorhandene Höhenverlauf der Textur liefert das Relief ohne Nachladen.
          const specular = key === 'grid' ? 0x2a3441 : key === 'deck' ? 0x27374a : 0x536275;
          Object.assign(info, { shininess: key === 'deck' ? 32 : 21, specular });
          if (!lean && !stone) {
            info.bumpMap = info.map;
            info.bumpScale = key === 'plates' ? 0.034 : 0.017;
          }
        }
        const Type = ['lit', 'haze', 'rose', 'windows'].includes(key)
          ? T.MeshBasicMaterial
          : metalPanel
            ? T.MeshPhongMaterial
            : T.MeshLambertMaterial;
        const mat = new Type(info);
        if (!lean && ['deck', 'plates', 'grid', 'stone', 'snow'].includes(key)) projectLight(mat, id, arenaTime);
        mats.set(key, mat);
      }
      return mats.get(key);
    };
    const arenaTime = { value: 0 };
    frames.push((t) => (arenaTime.value = t));
    const batch = batches(scene, material, lean),
      { box, tube, orb, ring, cone, crag, beam } = batch;
    function dynamic(x, y, z, draw, animate) {
      const o = new T.Group();
      o.position.set(x, y, z);
      scene.add(o);
      const a = batches(o, material, lean);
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
      return s;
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
    // Der Schatten der Aufbauten und der farbige Lichtschein werden einmalig
    // auf den Boden gerechnet. Keine Schattenkamera und kein zusätzlicher Renderpass.
    const floorMeshes = new Map();
    const indirect = [0x3aeaff, 0xee5836, 0xff4a0d, 0xf328fb, 0x83cfff, 0x61d6ad, 0x25d5ff, 0xffb85d];
    const rim = new T.Color(indirect[id]),
      cool = new T.Color(id === 1 ? 0x437dff : 0x24dafa);
    function floor(tint, key, x, y, z, w, h, d) {
      const top = y + h / 2;
      const obstacles = map.boxes.filter(
        (b) =>
          b.y + b.h / 2 > top + 0.25 &&
          b.y - b.h / 2 < top + 4 &&
          Math.abs(x - b.x) < (w + b.w) / 2 + 6 &&
          Math.abs(z - b.z) < (d + b.d) / 2 + 6,
      );
      const step = lean ? 2.15 : 1.05,
        u = Math.min(74, Math.ceil(w / step)),
        v = Math.min(48, Math.ceil(d / step));
      const keyGeo = u + '/' + v;
      if (!floorMeshes.has(keyGeo)) floorMeshes.set(keyGeo, new T.BoxGeometry(1, 1, 1, u, 1, v));
      batch.add(floorMeshes.get(keyGeo), tint, x, y, z, w, h, d, key, 0, 0, 0, (p, c, out) => {
        let ao = 1;
        for (const b of obstacles) {
          const cast = Math.min(3.4, (b.y + b.h / 2 - top) * 0.46);
          const dx = Math.max(0, Math.abs(p.x - b.x + cast * 0.66) - b.w / 2 - cast * 0.66);
          const dz = Math.max(0, Math.abs(p.z - b.z - cast * 0.36) - b.d / 2 - cast * 0.36);
          ao = Math.min(ao, 0.46 + 0.54 * Math.min(1, (dx * dx + dz * dz) * 0.45));
        }
        const edge = Math.min(w / 2 - Math.abs(p.x - x), d / 2 - Math.abs(p.z - z));
        let light = (id === 2 ? 0.61 : 0.09) / (1 + edge * edge * 1.6);
        let hue = rim;
        if (id === 1 || id === 3) {
          const q = p.x + (id === 1 ? 0 : Math.sin(p.z * 0.64) * 0.25);
          const band = Math.round(q / 10);
          hue = band % 2 ? rim : cool;
          const dist = q - 10 * band;
          light += (id === 1 ? 0.65 : 0.56) / (1 + dist * dist * (id === 1 ? 0.22 : 0.95));
        } else if (id === 6) light += 0.6 / (1 + 0.17 * (Math.hypot(p.x, p.z) - 4) ** 2);
        out.push((c.r + light * hue.r) * ao, (c.g + light * hue.g) * ao, (c.b + light * hue.b) * ao);
      });
    }
    // Lichtkegel mit weichen Rändern und einzelnen Lichtbändern.
    function shaft(tint, x, y, z, tx, ty, tz, width) {
      if (!mats.has('sunbeam')) {
        const tex = texture((g, n) => {
          for (let i = 0; i < n; i++) {
            const u = i / n;
            const alpha =
              Math.sin(PI * u) ** 2 * (0.35 + 0.45 * Math.pow(Math.sin(u * 21), 4) + 0.19 * Math.sin(u * 49));
            const grad = g.createLinearGradient(0, 0, 0, n);
            for (const [v, a] of [
              [0, 0.2],
              [0.08, 1],
              [0.34, 0.74],
              [1, 0],
            ])
              grad.addColorStop(v, 'rgba(255,255,255,' + alpha * a + ')');
            g.fillStyle = grad;
            g.fillRect(i, 0, 1, n);
          }
        }, 128);
        mats.set(
          'sunbeam',
          new T.MeshBasicMaterial({
            map: tex,
            vertexColors: true,
            side: T.DoubleSide,
            depthWrite: false,
            transparent: true,
            opacity: 0.31,
            blending: T.AdditiveBlending,
          }),
        );
      }
      const g = new T.PlaneGeometry(1, 1),
        pos = g.attributes.position;
      for (let i = 0; i < 4; i++) {
        const high = i < 2,
          side = i % 2 ? 1 : -1;
        pos.setXYZ(i, (high ? x : tx) + side * width * (high ? 0.46 : 0.87), high ? y : ty, high ? z : tz);
      }
      batch.add(g, tint, 0, 0, 0, 1, 1, 1, 'sunbeam');
    }
    // The two bases share the same cover and 2.3 m opening. Build the relief
    // outwards from each jamb, mirrored across both the lane and the arena.
    // Everything goes into the existing static batches, also on touch devices.
    function portal(x, z, w, h, d, team) {
      const side = Math.sign(z), edge = Math.abs(z) - d / 2, tc = teams[team];
      const at = (u) => (edge + u) * side;
      const brass = 0xd69d4c, ink = 0x17202b, frost = 0xccecff;
      const jamb = [white, brass, 0xdd7021, 0xff4fcd, frost, 0x629779, accent, 0xfbb952][id];
      // Covers remain rectangular. The inside reveals identify the exit even
      // when the camera starts beside the wall and cannot see its front.
      box(ink, x, h / 2, at(0), w + 0.05, h, 0.08);
      box(jamb, x, h / 2, at(-0.041), 0.56, h - 0.18, 0.034, id === 5 || id === 7 ? 'stone' : 'lit');
      for (const y of [0.28, h - 0.28]) box(tc, x, y, at(0.18), w + 0.16, 0.2, 0.52, 'lit');
      // Short, high returns only. Keep the central view along the range clear.
      if (id === 0 || id === 3 || id === 4) {
        const y = h - (id === 4 ? 0.54 : 0.84);
        beam(iron, [x, y, at(0.1)], [x, h - 0.08, at(-0.74)], 0.22);
        beam(jamb, [x, y - 0.1, at(0.07)], [x, h - 0.2, at(-0.77)], 0.069, 'lit');
      }
      for (const face of S) {
        const plane = x + face * w * 0.5;
        const panel = (c, u, y, span, height, depth, style = 'mat', tilt = 0) =>
          box(c, plane + face * (depth - 0.035), y, at(u), 0.07, height, span, style, side * tilt);
        const rail = (c, u, y, v, top, radius, depth, style = 'mat') =>
          panel(c, (u + v) / 2, (y + top) / 2, Math.hypot(v - u, top - y), radius,
            depth, style, -Math.atan2(top - y, v - u));
        // Both sight lines retain the team colour and the outside team sign.
        panel(tc, 4.24, 1.65, 4.67, 1.94, 0.04, stone ? 'stone' : 'plates');
        panel(tc, 4.24, 2.67, 4.67, 0.088, 0.058, 'lit');
        if (face === -Math.sign(x))
          sign(plane + face * 0.108, 1.65, at(4.24), team ? 'B  02' : 'R  01',
            3.7, PI / 2, team ? '#173275' : '#761922', '#fff1d9');
        switch (id) {
          case 0: // Orbital Divide – sealed white pressure frame and cyan guidance lights.
            panel(ink, 0.79, h / 2, 1.58, h, 0.034);
            panel(white, 0.58, 1.97, 0.84, 3.54, 0.072, 'plates');
            panel(accent, 0.18, 2.02, 0.1, 3.18, 0.097, 'lit');
            for (const y of [0.76, 1.06, 2.95, 3.25]) panel(ink, 0.74, y, 0.46, 0.106, 0.11);
            rail(white, 0.45, 3.52, 1.88, 4.64, 0.6, 0.081);
            rail(accent, 1.16, 3.38, 2.13, 4.14, 0.11, 0.1, 'lit');
            panel(white, 4.4, 4.58, 5.36, 0.41, 0.076);
            for (let i = 0; i < 3; i++) panel(tc, 2.72 + i * 0.7, 3.5, 0.46, 0.19, 0.071, 'lit');
            break;
          case 1: // Iron Cathedral – twin lancets with leaded glass.
            for (const u of [0.81, 6.66]) {
              panel(0x30283b, u, 3.31, 1.6, 6.62, 0.032, 'stone');
              panel(0xffffff, u, 2.54, 1.14, 3.14, 0.052, 'rose');
              panel(ink, u, 2.6, 0.08, 3.28, 0.084);
              for (const s of S) {
                panel(brass, u + s * 0.64, 2.19, 0.14, 4.38, 0.126);
                rail(brass, u + s * 0.64, 4.36, u, 5.66, 0.16, 0.124);
              }
              panel(accent, u, 4.55, 0.42, 0.42, 0.095, 'lit', PI / 4);
              panel(brass, u, 0.78, 1.59, 0.23, 0.151);
            }
            for (const s of S) rail(brass, 3.75, 6.81, 3.75 + s * 2.11, 4.48, 0.24, 0.07, 'stone');
            break;
          case 2: // Magma Foundry – molten channels recessed behind steel clamps.
            panel(ink, 0.83, 3, 1.64, 6, 0.039, 'plates');
            for (const u of [0.39, 1.18]) {
              panel(0xf7440b, u, 3, 0.49, 5.79, 0.069, 'lit');
              panel(0xffd061, u, 3, 0.18, 5.73, 0.09, 'lit');
            }
            for (let i = 0; i < 5; i++) {
              panel(iron, 0.83, 0.38 + i * 1.31, 1.67, 0.35, 0.13, 'plates');
              panel(0xdf9753, 0.83, 0.48 + i * 1.31, 1.68, 0.07, 0.147);
            }
            panel(white, 4.56, 0.32, 5.51, 0.46, 0.068, 'hazard');
            for (let i = 0; i < 6; i++) rail(accent, i * 0.6 + 2, 3.44, i * 0.6 + 2.43, 4.26, 0.23, 0.104, 'lit');
            break;
          case 3: // Skyline 2099 – luminous stepped skyscrapers on midnight glass.
            panel(0x0f132f, 0.87, h / 2, 1.74, h, 0.03);
            for (let j = 0; j < 4; j++) {
              const u = 0.26 + j * 0.4, y = 3.97 - j * 0.33;
              panel(j % 2 ? accent : jamb, u, y / 2, 0.14, y, 0.062, 'lit');
              panel(j % 2 ? accent : jamb, u + 0.14, y, 0.42, 0.092, 0.072, 'lit');
            }
            for (let j = 0; j < 10; j++) {
              const span = 0.24 + 0.55 * Math.sin(j * 1.3) ** 2;
              panel(j % 2 ? 0xf077ee : accent, 2.1 + j * 0.52, 3.1 + span / 2, 0.32, span, 0.051, 'lit');
            }
            panel(0xf568da, 3.75, 0.2, 7.5, 0.1, 0.08, 'lit');
            break;
          case 4: // Polar Front – frost-rimmed blast door, rescue stripes and icicles.
            panel(0xd4edff, 0.95, 2, 1.87, 4, 0.04, 'snow');
            panel(0x377aab, 0.66, 2, 0.69, 4, 0.073);
            for (let j = 0; j < 4; j++)
              rail(white, 0.3, 0.66 + j * 0.62, 1.03, 0.97 + j * 0.62, 0.23, 0.099, 'lit');
            panel(frost, 3.75, 3.78, 7.5, 0.44, 0.142, 'snow');
            for (let i = 0; i < 12; i++) {
              const length = 0.21 + 0.63 * Math.cos(i * 2.1) ** 2;
              cone(frost, plane + face * 0.086, 3.63 - length / 2, at(0.37 + i * 0.6),
                0.16, length, 0.33, 'mat', PI);
            }
            break;
          case 5: // Sunken Temple – mossy stepped jambs and jade inlays.
            for (let j = 0; j < 7; j++) {
              const span = j % 2 ? 1.42 : 1.67, y = 0.44 + j * 0.84;
              panel(j % 2 ? 0x65917b : 0x8e9e74, span / 2, y, span, 0.78, 0.11, 'stone');
              panel(dark, 0.69, y, 0.51, 0.51, 0.13, 'mat', PI / 4);
              panel(accent, 0.69, y, 0.29, 0.29, 0.155, 'lit', PI / 4);
            }
            for (let j = 0; j < 4; j++) {
              const span = 4.8 - 0.92 * j, y = 5.8 - 0.64 * j;
              panel(dark, 4, y, span, 0.61, 0.071, 'stone');
              panel(0x52cea1, 4, y - 0.21, span, 0.128, 0.097, 'lit');
            }
            break;
          case 6: // Reactor Nine – split conductor behind ceramic insulators.
            panel(ink, 0.93, h / 2, 1.85, h, 0.04);
            for (const u of [0.53, 1.18]) {
              panel(0x4562fa, u, h / 2, 0.45, h, 0.065, 'lit');
              panel(accent, u, h / 2, 0.15, h, 0.078, 'lit');
            }
            for (let j = 0; j < 11; j++) {
              const span = 1.24 + Math.cos(j * PI / 5) * 0.49;
              panel(0x536387, 0.87, 0.22 + j * 0.4, span, 0.17, 0.13, 'plates');
              panel(j % 5 ? accent : white, 0.87, 0.27 + j * 0.4, span, 0.031, 0.151, 'lit');
            }
            panel(accent, 4.42, 3.92, 5.96, 0.09, 0.067, 'lit');
            break;
          case 7: // Desert Citadel – stepped stonework and a gilded solar standard.
            panel(0xb65a35, 0.98, h / 2, 1.96, h, 0.041, 'stone');
            panel(tc, 0.96, 4.44, 1.43, 5.12, 0.057);
            panel(tc, 0.96, 1.87, 1.01, 1.01, 0.058, 'mat', PI / 4);
            for (const u of [0.31, 1.61]) panel(brass, u, 4.47, 0.081, 5.05, 0.091);
            panel(jamb, 0.96, 2.85, 0.51, 0.51, 0.1, 'lit', PI / 4);
            for (let i = 0; i < 8; i++) {
              const a = i * PI / 4;
              panel(brass, 0.96 + Math.sin(a) * 0.53, 2.85 + Math.cos(a) * 0.53, 0.092, 0.27, 0.12, 'mat', a);
            }
            for (let i = 0; i < 4; i++)
              panel(i % 2 ? metal : 0xbc7b49, 4.45, 4.61 + i * 0.67, 2.1 + i * 0.98, 0.59, 0.125, 'stone');
            break;
        }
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
      else if (w > 2 && d > 2 && !['towers', 'glass', 'pillar', 'column', 'rock'].includes(k))
        floor(tint, key, x, y, z, w, h, d);
      else box(tint, x, y, z, w, h, d, key);
      if (k === 'gate') return portal(x, z, w, h, d, team);
      if (k === 'towers') box(metal, x, top - 0.09, z, w + 0.01, 0.2, d + 0.01, 'deck');
      if (['wall', 'back', 'screen', 'vent', 'apse'].includes(k)) {
        for (const j of S) {
          // Sichtbare Füllungen zwischen den Eckprofilen.
          for (const sign of S) {
            box(
              dark,
              x + (j * (w - 0.27)) / 2,
              y,
              z + (sign * (d - 0.27)) / 2,
              0.37,
              h,
              0.37,
              rock ? 'stone' : 'plates',
            );
            if (h > 1.8 && k !== 'apse')
              box(tc, x + (j * (w - 0.25)) / 2, top - 0.92, z + (sign * (d - 0.25)) / 2, 0.38, 0.48, 0.38, 'lit');
          }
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
            box(iron, x, bottom + 0.28, z, w + 0.12, 0.074, d + 0.12);
            for (const s of S) {
              box(0xa5b8c8, x + s * w * 0.34, top - 0.61, z, 0.22, 0.27, d + 0.126);
              box(0xdeae62, x + s * w * 0.34, bottom + 0.7, z, 0.22, 0.11, d + 0.124);
            }
          }
          // Die Sichtflächen der beiden Basen bekommen abgestufte Portalprofile.
          // Alle Verkleidungen sitzen in oder unmittelbar auf der Kollisionswand.
          if (k === 'back') {
            const dir = -Math.sign(x),
              face = x + dir * (w / 2 + 0.041),
              offset = 6.51;
            const antique = stone || id === 1,
              tone = antique ? 0xc69052 : 0x849cb1,
              faceMat = antique ? 'stone' : 'plates';
            for (const j of S) {
              const a = z + offset * j;
              tube(tone, face, y, a, 0.31, h, 0.43, faceMat);
              for (const high of [bottom + 0.35, top - 0.67]) tube(dark, face, high, a, 0.4, 0.58, 0.63, faceMat);
              if (antique) {
                for (let i = 0; i < 3; i++) tube(tone, face, top - 0.82 - i * 0.23, a, 0.44, 0.11, 0.74 - i * 0.06);
                let prev = [face, top - 0.61, z];
                for (let i = 1; i <= 8; i++) {
                  const q = (PI * i) / 16;
                  const pt = [face, top - 0.61 - h * 0.33 * (1 - Math.cos(q)), z + j * offset * Math.sin(q)];
                  beam(i % 2 ? metal : tone, prev, pt, 0.27, faceMat);
                  prev = pt;
                }
              } else {
                box(tc, face + dir * 0.12, y, a, 0.096, h * 0.54, 0.16, 'lit');
                beam(tone, [face, top - h * 0.37, a], [face, top - 0.65, a - j * 1.19], 0.26, 'plates');
                for (let i = 0; i < 3; i++)
                  box(
                    i === 1 ? tc : metal,
                    face + dir * 0.049,
                    top - 0.98 - i * 0.2,
                    a - j * 1.71,
                    0.11,
                    0.087,
                    0.81,
                    i === 1 ? 'lit' : 'plates',
                  );
              }
              box(tone, face, y, z + j * 3.38, 0.11, h - 0.83, 0.21, faceMat);
              box(tc, face + dir * 0.058, y, z + j * 3.38, 0.08, h * 0.56, 0.067, 'lit');
              for (let n = 0; n < 6; n++)
                box(
                  antique ? tone : iron,
                  face,
                  bottom + 0.63 + n * 0.26,
                  z + j * 4.91,
                  0.18,
                  0.14,
                  1.88,
                  faceMat,
                  0.0,
                  0.0,
                  dir * 0.34,
                );
            }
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
        for (const s of S) box(tc, x, top + 0.022, z + s * 1.6, 10, 0.026, 0.12, 'lit');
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
      if (lean) count = Math.ceil(count * 0.4);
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
          const gust = id === 4 ? 1.8 * Math.sin(2 * t + a[3 * i + 2] * 4) + 0.6 * Math.sin(3 * t + height * 8) : 0;
          const offset = a[3 * i] + (t * wind + gust) / w;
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
        // Habitationsring im freien Orbit. Die Schleppschiffe fliegen ausserhalb
        // der Plattformen in einer geneigten Umlaufbahn.
        dynamic(
          43,
          11,
          -46,
          ({ tube, ring, beam, box }) => {
            for (const r of [34, 40]) ring(0x758299, 0, 0, 0, r, r, 31, 'plates');
            for (const j of S) {
              ring(0x89deff, 0, 0, j * 1.3, 39, 39, 2, 'lit');
              tube(iron, 0, 0, j * 3.6, 7, 3, 7, 'plates', PI / 2);
              tube(0xffac5b, 0, 0, j * 5.2, 4.3, 0.34, 4.3, 'lit', PI / 2);
            }
            for (let i = 0; i < 32; i++) {
              const a = (i * TAU) / 32,
                x = Math.cos(a),
                y = Math.sin(a);
              if (i % 4 === 0)
                for (const j of S) beam(iron, [x * 2, y * 2, j * 4], [x * 17, y * 17, 0], 0.67, 'plates');
              box(i % 4 ? metal : 0xca9253, x * 18.7, y * 18.7, 0, 3.9, 3.2, 3, 'plates', 0, 0, a);
              box(i % 4 ? 0xafffff : 0xffbd55, x * 18.7, y * 18.7, 1.54, 1.8, 2, 0.1, 'lit', 0, 0, a);
            }
          },
          (o, t) => o.rotation.set(0.12, 0.24, t * 0.027),
        );
        for (let i = 0; i < (lean ? 1 : 3); i++) {
          dynamic(
            0,
            0,
            0,
            ({ orb, box, cone, tube, beam }) => {
              orb(0xbac5ce, 0, 0, 0, 10, 2.9, 3.5, 'plates');
              orb(0x47accb, 2.1, 0.84, 0, 4.3, 1.72, 2.8, 'lit');
              box(0xb45c2e, -1, 1.27, 0, 4, 0.7, 1.3);
              for (const j of S) {
                beam(metal, [1, 0, j], [-3, -0.2, 5 * j], 1.1, 'plates');
                box(iron, -2.4, -0.3, j * 3.8, 4, 0.6, 3.3);
                tube(0x718599, -3, 0, j * 4.3, 1.56, 5.2, 1.56, 'plates', 0, 0, PI / 2);
                tube(0xa5faff, -5.65, 0, j * 4.3, 1.26, 0.44, 1.26, 'lit', 0, 0, PI / 2);
                cone(0x57c9ff, -9, 0, j * 4.3, 1.22, 6.4, 1.22, 'haze', 0, 0, PI / 2);
                cone(0xbcfaff, -7.1, 0, j * 4.3, 0.63, 2.8, 0.63, 'lit', 0, 0, PI / 2);
                box(j > 0 ? 0x4bffcf : 0xff6856, -4, 0.1, j * 5.4, 0.32, 0.24, 0.24, 'lit');
              }
            },
            (o, t) => {
              const a = t * 0.16 + (i * TAU) / 3 - 0.19;
              o.position.set(Math.sin(a) * 72, 8 + Math.sin(a * 2) * 6, -Math.cos(a) * 41);
              o.rotation.set(0.28, -Math.atan2(41 * Math.sin(a), 72 * Math.cos(a)), 0.14 * Math.cos(a * 2), 'YXZ');
            },
          );
        }
        // Magnetische Frachtbahn hinter dem oberen Laufsteg. Kran und
        // Container haben getrennte Gelenke und bleiben jenseits der Brüstung.
        const lane = -24.8;
        for (const j of S) {
          box(metal, 0, 12.63, lane + j * 1.17, 65, 0.43, 0.48, 'plates');
          beam(iron, [j * 31, 4.5, -21], [j * 34, 0.09, -18], 0.85, 'plates');
          beam(iron, [j * 21, 4.5, -21], [j * 18, 4.51, -19.75], 0.78, 'plates');
          tube(metal, 31 * j, 4.5, -21, 1.4, 4, 1.4, 'plates', 0, 0, PI / 2);
          box(accent, 0, 12.87, lane + j * 1.17, 65, 0.061, 0.17, 'lit');
          for (const x of [-31, -21, 21, 31]) {
            beam(iron, [x, 12.76, lane + j * 1.17], [x, 4.5, -21], 0.58, 'plates');
            beam(iron, [x, 12.56, lane + j * 1.17], [x + j * 3.7, 8.4, -22.65], 0.36, 'plates');
          }
        }
        const carrier = dynamic(
          0,
          13,
          lane,
          ({ box, tube }) => {
            box(iron, 0, 0.47, 0, 6.1, 0.91, 3.41, 'plates');
            for (const j of S) {
              box(0xffab4b, 0, 0.66, 1.72 * j, 5.45, 0.45, 0.1, 'lit');
              tube(metal, 1.85 * j, 0.21, 0, 1.48, 3.82, 1.48, 'plates', PI / 2);
            }
          },
          (o, t) => (o.position.x = 26 * Math.sin(0.24 * t)),
        );
        const load = dynamic(
          0,
          0,
          0,
          ({ box, beam }) => {
            box(0xbb652c, 0, 0, 0, 5.4, 2.93, 3.18, 'plates');
            for (const j of S) {
              box(0xffffff, 0, 1.13, j * 1.62, 5.5, 0.36, 0.095, 'hazard');
              box(0x74f7ff, 0, -1.22, j * 1.62, 4.21, 0.094, 0.07, 'lit');
              for (const k of S) {
                box(iron, k * 2.56, 0, j * 1.54, 0.31, 3.26, 0.37, 'plates');
                beam(iron, [k * 2.49, -1.41, j * 1.65], [k * 0.21, 1, j * 1.65], 0.14);
                box(iron, k * 1.79, 4, j * 0.94, 0.13, 5.02, 0.13);
              }
            }
          },
          (o, t) => {
            o.position.y = -5.06 + 0.79 * Math.sin(0.72 * t);
            o.rotation.z = 0.055 * Math.sin(0.24 * t);
          },
        );
        carrier.add(load);
        if (!lean) {
          const cargoLight = lamp(0x56c8ff, 0, -2.1, 1.47, 113, 11);
          load.add(cargoLight);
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
            shaft(j % 2 ? 0xffac69 : 0x89baff, x, 16, z - s * 0.52, x + j * 0.5, -2, -s * 4, 6.6);
            for (const side of S) {
              beam(gold, [x + side * 1.83, 17, z - s * 0.61], [x, 18.86, z - s * 0.61], 0.16);
              beam(gold, [x, 14.35, z - s * 0.61], [x + side * 1.83, 17, z - s * 0.61], 0.13);
            }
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
          const fire = lamp(s < 0 ? 0xff5735 : 0x686eff, s * 9, 5, s * 9, 155, 20);
          frames.push(
            (t) => (fire.intensity = 149 + 15 * Math.sin(3.1 * t + s) + 8 * Math.sin(6.2 * t + 0.41 * s)),
          );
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
        // Die Wachen stehen erhöht in den Nischen der äusseren Fensterwand.
        for (const s of S)
          for (const x of [-25, -15, -5, 5, 15, 25]) {
            const z = 18.71 * s,
              bronze = 0x98754e,
              patina = 0x49716d;
            box(dark, x, 3.55, z, 2.55, 7.1, 1.78, 'stone');
            for (const y of [6.4, 7.04]) box(gold, x, y, z, 2.98, 0.29, 2.1);
            cone(patina, x, 9.62, z, 2.5, 4.95, 1.7);
            crag(bronze, x, 11.38, z, 2.23, 2.96, 1.63);
            ring(gold, x, 12.93, z + s * 0.47, 2.88, 2.88, 1);
            crag(patina, x, 12.97, z, 1.68, 1.94, 1.74);
            crag(iron, x, 12.9, z - s * 0.31, 1.5, 1.45, 1.51);
            for (const j of S) {
              cone(bronze, x + j * 0.59, 13.74, z, 0.73, 1.01, 0.83, 'mat', 0, 0, -j * 0.32);
              box(0xffd175, x + j * 0.29, 12.98, z - s * 1.01, 0.36, 0.095, 0.09, 'lit', 0, 0, j * 0.19);
              crag(gold, x + j * 0.97, 11.98, z, 1.1, 0.89, 1.53);
              beam(patina, [x + j, 11.68, z], [x + j * 1.02, 10.45, z - s * 0.61], 0.62);
              beam(bronze, [x + j * 1.02, 10.45, z - s * 0.61], [x + j * 0.21, 10.94, z - s * 1.15], 0.47);
              if (!lean)
                for (let k = 0; k < 4; k++)
                  beam(
                    gold,
                    [x + j * 0.45, 10.42, z - s * 0.54],
                    [x + j * (0.52 + k * 0.2), 7.22, z - s * 0.77],
                    0.066,
                  );
            }
            box(gold, x, 10.52, z - s * 1.23, 1.78, 0.22, 0.24);
            box(bronze, x, 11.12, z - s * 1.23, 0.18, 1.13, 0.2);
            cone(0xd4d9cb, x, 9.04, z - s * 1.23, 0.49, 2.88, 0.22, 'mat', PI);
            box(0xffbb66, x, 9.56, z - s * 1.36, 0.056, 1.79, 0.07, 'lit');
          }
        // Geschmiedete Leuchter hängen frei an drei Ketten.
        for (const j of S)
          for (const s of S) {
            if (lean && j < 0) continue;
            dynamic(
              6.1 * s,
              18.91,
              10.6 * j,
              ({ ring, tube, beam, cone }) => {
                tube(iron, 0, -1.67, 0, 0.14, 3.44, 0.14);
                ring(gold, 0, -6.57, 0, 4.31, 4.31, 3.4, 'mat', PI / 2);
                ring(iron, 0, -6.93, 0, 3.74, 3.74, 2.5, 'mat', PI / 2);
                cone(gold, 0, -6.98, 0, 0.84, 2, 0.84, 'mat', PI);
                for (let k = 0; k < 9; k++) {
                  const a = (k * TAU) / 9,
                    u = 2.11 * Math.cos(a),
                    v = 2.11 * Math.sin(a);
                  if (k % 3 === 0) beam(iron, [0, -3.26, 0], [u, -6.58, v], 0.087);
                  beam(gold, [0, -6.82, 0], [u, -6.58, v], 0.078);
                  tube(0xffca8b, u, -6.14, v, 0.18, 0.76, 0.18);
                  cone(0xffcd65, u, -5.51, v, 0.28, 0.58, 0.26, 'lit', 0, 0, 0.14);
                }
              },
              (o, t) =>
                o.rotation.set(
                  0.062 * Math.cos(t * 0.71 + j),
                  0.18 * Math.sin(0.45 * t),
                  0.15 * Math.sin(0.82 * t + s + j),
                ),
            );
          }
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
          const fire = lamp(0xff5518, 9 * s, 2, -5 * s, 125, 17);
          frames.push((t) => {
            const impact = Math.max(0, -Math.sin(t * 1.85 - 8));
            fire.intensity = 91 + 131 * impact ** 6;
          });
          box(iron, 0, 16, 16 * s, 78, 1.3, 1.3, 'deck');
          for (let i = -3; i <= 3; i++) beam(iron, [i * 10, 16, s * 16], [i * 10 + 5, 21, s * 23], 1);
          dynamic(
            0,
            16,
            9 * s,
            ({ box, tube }) => {
              box(0xc38533, 0, 0, 0, 2, 2, 15.4, 'plates');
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
        // Zähne, Naben und Speichen drehen gemeinsam. Die Pressen schleudern
        // bei jedem unteren Totpunkt einen Kranz ballistischer Funken aus.
        for (const s of S) {
          const x = s * 10,
            z = -s * 21.1;
          dynamic(
            x,
            10.7,
            z,
            ({ ring, box, tube, beam }) => {
              ring(0xb67639, 0, 0, 0, 11.4, 11.4, 15, 'plates');
              ring(0xff8a27, 0, 0, 0, 10.3, 10.3, 2, 'lit');
              tube(iron, 0, 0, 0, 3.9, 2.2, 3.9, 'plates', PI / 2);
              tube(0xff9044, 0, 0, 0, 2.1, 2.4, 2.1, 'lit', PI / 2);
              for (let j = 0; j < 24; j++) {
                const a = (TAU * j) / 24,
                  u = Math.cos(a),
                  v = Math.sin(a);
                box(0xa57f57, 6.28 * u, 6.28 * v, 0, 1.07, 0.85, 1.39, 'plates', 0, 0, a);
                if (j % 3 === 0) beam(metal, [1.7 * u, 1.7 * v, 0], [5.65 * u, 5.65 * v, 0], 0.91, 'plates');
              }
            },
            (o, t) => (o.rotation.z = (s * t * 1.85) / 4),
          );
        }
        const hot = new T.BufferGeometry(),
          amount = lean ? 24 : 75;
        const sparks = Array.from({ length: amount * 4 }, (_, i) => {
          const a = rand() * TAU;
          return {
            s: i % 2 ? 1 : -1,
            z: i % 4 < 2 ? -8 : 8,
            u: Math.cos(a),
            v: Math.sin(a),
            flight: rand() * 4 + 4,
            power: rand() * 5 + 2,
            delay: rand() * 0.21,
          };
        });
        const pos = new T.BufferAttribute(new Float32Array(6 * sparks.length), 3);
        hot.setAttribute('position', pos);
        const shower = new T.LineSegments(
          hot,
          new T.LineBasicMaterial({
            color: 0xffce61,
            transparent: true,
            blending: T.AdditiveBlending,
            depthWrite: false,
          }),
        );
        shower.frustumCulled = false;
        scene.add(shower);
        frames.push((t) => {
          for (let i = 0; i < sparks.length; i++) {
            const { s, z, u, v, flight, power, delay } = sparks[i];
            const phase = ((1.85 * t + s * z + PI / 2 + 2 * TAU) % TAU) / 1.85 - delay;
            if (phase < 0 || phase > 1.16) {
              pos.setXYZ(i * 2, 0, -5, 0);
              pos.setXYZ(i * 2 + 1, 0, -5, 0);
              continue;
            }
            for (let j = 0; j < 2; j++) {
              const a = phase + j * 0.047,
                d = 2.38 + power * a;
              pos.setXYZ(i * 2 + j, 11 * s + u * d, -0.71 + flight * a - 9 * a * a, z + v * d);
            }
          }
          pos.needsUpdate = true;
        });
        // Kippbare Giesspfannen laufen entlang der äusseren Schienen. Der
        // Strahl beginnt genau an der gekippten Lippe und endet im Lavabecken.
        for (const j of S) {
          const z = j * 21.37;
          box(iron, 0, 14.46, z, 64, 0.84, 1.4, 'plates');
          box(0xffffff, 0, 14.45, z - j * 0.74, 64, 0.37, 0.13, 'hazard');
          const carriage = dynamic(
            0,
            10.86,
            z,
            ({ box, tube }) => {
              box(0xcb8139, 0, 3.02, 0, 5.74, 0.94, 2.28, 'plates');
              for (const s of S) {
                box(iron, 0, 1.45, s * 1.45, 0.41, 3.45, 0.46, 'plates');
                tube(0xda8336, 0, 0, s * 1.64, 1.27, 0.74, 1.27, 'plates', PI / 2);
                tube(0xffbe69, 0, 0, s * 2.03, 0.72, 0.1, 0.72, 'lit', PI / 2);
              }
            },
            (o, t) => (o.position.x = j * 14.21 * Math.sin(t * 0.32 - j * 0.8)),
          );
          const cup = dynamic(
            0,
            0,
            0,
            ({ tube }) => {
              tube(0x483c36, 0, 0, 0, 3.98, 3.81, 2.86, 'plates');
              for (const y of [-1.69, -0.88, 1.71]) tube(0xb66829, 0, y, 0, 4.31, 0.29, 3.16, 'plates');
              tube(0xffc854, 0, 1.93, 0, 3.92, 0.14, 2.86, 'lit');
            },
            (o, t) => (o.rotation.z = -j * (0.15 + 1.19 * Math.max(0, -Math.cos(0.64 * t - 1.6 * j)))),
          );
          carriage.add(cup);
          const spout = lean ? null : radiance(0xff8123, 0, 0, 0, 7.8, 6.8);
          if (spout) carriage.add(spout);
          const flow = dynamic(
            0,
            0,
            0,
            ({ tube }) => {
              tube(0xff741b, 0, -0.5, 0, 0.78, 1, 0.61, 'lit');
              tube(0xffe487, 0, -0.5, -0.26 * j, 0.39, 1, 0.21, 'lit');
              tube(0xff6a14, 0, -0.5, 0, 2.07, 1, 1.6, 'haze');
            },
            (o, t) => {
              const a = cup.rotation.z,
                k = Math.max(0, Math.abs(a) - 0.69);
              o.visible = k > 0.016;
              const x = j * 1.89 * Math.cos(a) - 1.9 * Math.sin(a);
              const y = j * 1.89 * Math.sin(a) + 1.9 * Math.cos(a);
              o.position.set(x, y, 0);
              if (spout) {
                spout.position.set(x, y, -j * 0.48);
                spout.material.opacity = k * 1.37;
                spout.visible = o.visible;
              }
              const r = k * (1.36 + 0.16 * Math.sin(10 * t));
              o.scale.set(r, 14.76 + y, r);
            },
          );
          carriage.add(flow);
        }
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
        for (let k = 0; k < (lean ? 5 : 9); k++) {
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
                box(0xff3286, -3.75, 0.015, j * 0.52, 3.7, 0.067, 0.105, 'lit');
                box(0x62d7ff, 0.06, -0.16, j * 0.94, 3.3, 0.094, 0.19, 'lit');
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
        const streaks = new Float32Array((lean ? 500 : 1750) * 6);
        for (let i = 0; i < streaks.length; i += 6) {
          streaks[i] = rand() * 84 - 42;
          streaks[i + 1] = rand() * 36 - 10;
          streaks[i + 2] = rand() * 50 - 25;
          streaks[i + 3] = streaks[i] + 0.09;
          streaks[i + 4] = streaks[i + 1] - 0.63;
          streaks[i + 5] = streaks[i + 2];
        }
        const lines = new T.BufferGeometry(),
          rainStart = streaks.slice();
        lines.setAttribute('position', new T.BufferAttribute(streaks, 3));
        const shower = new T.LineSegments(
          lines,
          new T.LineBasicMaterial({ color: 0xafccea, transparent: true, opacity: 0.24, depthWrite: false }),
        );
        scene.add(shower);
        frames.push((t) => {
          for (let i = 0; i < streaks.length; i += 6) {
            const drop = (t * (18 + rainStart[i + 2] * 0.12) + 26 - rainStart[i + 1]) % 36;
            streaks[i + 1] = 26 - drop;
            streaks[i + 4] = 25.31 - drop;
            streaks[i] = rainStart[i] + drop * 0.143;
            streaks[i + 3] = streaks[i] + 0.1;
          }
          lines.attributes.position.needsUpdate = true;
        });
        // Ein durchgehendes Laufband und je ein leuchtendes, geprägtes
        // Katzenemblem. Beide Fassaden teilen dieselbe animierte Textur.
        const ticker = texture(
          (g, n) => {
            g.fillStyle = '#0c1430';
            g.fillRect(0, 0, n, 64);
            g.fillStyle = '#d5ffff';
            g.font = 'italic 900 35px Arial';
            g.fillText('NOVA  ✦  NEKO  EXPRESS', 12, 45, n - 24);
            g.fillStyle = '#19214580';
            for (let i = 0; i < 64; i += 4) g.fillRect(0, i, n, 1);
          },
          512,
          64,
        );
        ticker.wrapS = T.RepeatWrapping;
        ticker.repeat.x = 1.45;
        mats.set('ticker', new T.MeshBasicMaterial({ map: ticker, vertexColors: true }));
        frames.push((t) => (ticker.offset.x = (t * 0.115) % 1));
        for (const s of S) {
          const z = 25 * s,
            x = -s * 16,
            c = s > 0 ? 0xff44ba : 0x29e5ff;
          box(dark, x, 10, z, 12.1, 17, 0.81, 'plates');
          box(c, x, 9.5, z - s * 0.48, 11.85, 11.85, 0.19, 'lit');
          box(0x160f37, x, 9.5, z - s * 0.61, 11.51, 11.51, 0.18);
          box(c, x, 17, z - s * 0.49, 22.5, 2.35, 0.46, 'ticker');
          if (!lean) radiance(c, x, 10, z - s * 1.3, 17, 17);
          const face = [
            [-4, 4],
            [-1.53, 2.65],
            [1.53, 2.65],
            [4, 4],
            [3.78, -1.5],
            [0, -4],
            [-3.78, -1.5],
            [-4, 4],
          ];
          const pt = ([u, v]) => [x + u, v + 9.6, z - s * 0.91];
          for (let i = 1; i < face.length; i++) beam(c, pt(face[i - 1]), pt(face[i]), 0.26, 'lit');
          for (const j of S) {
            beam(white, pt([j * 2.43, 0.78]), pt([j * 1.06, -0.03]), 0.36, 'lit');
            for (let i = 0; i < 2; i++)
              beam(c, pt([j * 2.62, -0.79 - i * 0.53]), pt([j * 4.88, -0.56 - i * 1.04]), 0.12, 'lit');
          }
          box(c, x, 8.6, z - s * 0.94, 0.81, 0.81, 0.21, 'lit', 0, 0, PI / 4);
        }
        // Eine zweigleisige Hochbahn fährt aussen zwischen den Dächern.
        // Der Zug fährt bis hinter die äussere Häuserreihe, ehe er neu einsetzt.
        for (const s of S) {
          if (lean && s > 0) continue;
          const z = s * 26.98,
            h = s < 0 ? 6.55 : 9.67,
            c = s < 0 ? 0x9afcff : 0xff79ca;
          box(iron, 0, h, z, 147, 0.81, 1.86, 'plates');
          box(c, 0, h - 0.02, z - s * 0.95, 147, 0.11, 0.09, 'lit');
          for (let k = -4; k <= 4; k++) {
            tube(dark, 16 * k, h - 13, z, 1.19, 25, 1.31);
            for (const j of S) beam(iron, [16 * k, h - 3.7, z], [16 * k + 3.3 * j, h - 0.4, z], 0.42);
          }
          dynamic(
            0,
            h + 2.31,
            z,
            ({ box, orb }) => {
              for (let i = -1; i <= 1; i++) {
                const x = i * 9.87;
                box(0xc3cdde, x, 0, 0, 9.54, 2.79, 2.79, 'plates');
                box(0x13253f, x, 0.22, 0, 9.65, 1.31, 2.86);
                box(c, x, -0.89, 0, 9.67, 0.24, 2.88, 'lit');
                box(iron, x, -1.44, 0, 10.07, 0.58, 2.49);
                for (let k = -3; k <= 3; k++)
                  box((i + k) % 3 ? c : 0xffdc99, x + 1.26 * k, 0.22, 0, 0.99, 0.89, 2.91, 'lit');
              }
              for (const j of S) {
                orb(0x496c92, j * 14.57, -0.16, 0, 4.14, 2.51, 2.8);
                box(white, 16.37 * j, -0.31, 0, 0.28, 0.48, 1.65, 'lit');
              }
            },
            (o, t) => (o.position.x = s * (((t * 14.5 + 67 + s * 19) % 218) - 109)),
          );
        }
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
          // Schwenkspiegel mit offenem Parabolprofil, Rand und Empfänger.
          tube(iron, u, 17.35, v, 1.12, 1.21, 1.12, 'plates');
          tube(0xff5928, u, 17.62, v, 1.3, 0.33, 1.3, 'lit');
          const dish = new T.LatheGeometry(
            Array.from({ length: 7 }, (_, i) => {
              const r = 0.09 + 0.413 * i;
              return new T.Vector2(r, 0.15 * r * r);
            }),
            lean ? 16 : 30,
          );
          if (!mats.has('reflector'))
            mats.set(
              'reflector',
              new T.MeshPhongMaterial({
                color: 0xe1effa,
                vertexColors: true,
                side: T.DoubleSide,
                specular: 0x9cb3ca,
                shininess: 26,
              }),
            );
          const mount = dynamic(
            u,
            18.8,
            v,
            ({ tube, ring, beam, orb, add }) => {
              tube(0x5c7082, 0, -0.49, 0, 0.71, 1.32, 0.71);
              add(dish, 0xf2fbff, 0, 0, 0, 1, 1, 1, 'reflector');
              ring(0xff6b2f, 0, 1, 0, 5.12, 5.12, 1.88, 'mat', PI / 2);
              for (let k = 0; k < 4; k++) {
                const a = (k * PI) / 2;
                beam(iron, [2.4 * Math.cos(a), 0.91, 2.4 * Math.sin(a)], [0, 2.42, 0], 0.074);
              }
              tube(iron, 0, 2.46, 0, 0.46, 0.75, 0.46);
              orb(0xff6c28, 0, 2.89, 0, 0.32, 0.32, 0.32, 'lit');
            },
            (o, t) => o.rotation.set(0.92 + 0.24 * Math.sin(0.72 * t), s * 0.58 * t, 0, 'YXZ'),
          );
          mount.scale.setScalar(0.93);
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
        // Eis unter dem Schnee. Die Schichten und Eiszapfen bleiben unter
        // der jeweiligen Laufkante der Plattform.
        const glacier = texture((g, n) => {
          const bg = g.createLinearGradient(0, 0, 0, n);
          for (const [a, c] of [
            [0, '#efffff'],
            [0.08, '#c8f3ff'],
            [0.34, '#6db9de'],
            [1, '#245984'],
          ])
            bg.addColorStop(a, c);
          g.fillStyle = bg;
          g.fillRect(0, 0, n, n);
          for (let i = 0; i < 38; i++) {
            const x = rand() * n;
            g.fillStyle = i % 3 ? '#e0ffff26' : '#162b5e23';
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x + rand() * 51 - 27, rand() * n);
            g.lineTo(x + rand() * 33, 0);
            g.fill();
          }
          for (let i = 0; i < 16; i++) {
            const y = rand() * n;
            g.strokeStyle = '#d5f6ff53';
            g.beginPath();
            for (let j = 0; j <= 96; j++)
              g.lineTo((j * n) / 96, y + 8 * Math.sin((j * TAU) / 96) + 4 * Math.sin((j * 5 * TAU) / 96 + i));
            g.stroke();
          }
        });
        mats.set('glacier', new T.MeshLambertMaterial({ map: glacier, vertexColors: true }));
        for (const b of map.boxes)
          if (b.style === 'snow' && b.h > 2) {
            const top = b.y + b.h / 2;
            box(0xcbeaff, b.x, b.y - 0.21, b.z, b.w + 0.033, b.h - 0.42, b.d + 0.033, 'glacier');
            for (const j of S) {
              const z = b.z + j * (b.d / 2 + 0.061);
              for (let i = 0; i < (lean ? 5 : 12); i++) {
                const x = b.x + (rand() - 0.5) * b.w,
                  h = 0.53 + rand() * 1.69;
                cone(
                  i % 2 ? 0xc8efff : 0x96ccea,
                  x,
                  top - 0.22 - h / 2,
                  z,
                  0.18 + rand() * 0.49,
                  h,
                  0.29,
                  'mat',
                  PI,
                );
              }
            }
          }
        // Seilbahn am Nordgrat mit durchhängendem Tragseil. Beide Kabinen
        // folgen derselben Parabel wie die Seile, gegengleich an den Stationen.
        const track = (x) => 13.9 + x * x * 0.0027;
        for (const j of S) {
          const x = 46 * j;
          for (const side of S) beam(iron, [x, 0, -29 + side * 4], [x, 20, -29 + side * 1.5], 0.61, 'plates');
          box(0xd75423, x, 20, -29, 5.2, 1, 9);
          box(0xfff3dc, x, 20.62, -29, 5.45, 0.32, 9.27, 'snow');
          const z = -29 + j * 2;
          for (let i = -46; i < 46; i += 4) beam(iron, [i, track(i), z], [i + 4, track(i + 4), z], 0.108);
          dynamic(
            0,
            0,
            z,
            ({ box, tube }) => {
              tube(iron, 0, -0.95, 0, 0.23, 1.9, 0.23);
              box(0x9e3a16, 0, -1.94, 0, 4.56, 0.48, 3.26);
              box(0x242f41, 0, -3.3, 0, 4.35, 2.31, 3.13);
              box(0xee6224, 0, -4.01, 0, 4.59, 1.19, 3.32);
              box(white, 0, -3.73, 0, 4.64, 0.22, 3.39, 'lit');
              for (const i of [-2.12, 0, 2.12]) box(0xcc5322, i, -2.86, 0, 0.19, 1.41, 3.26);
            },
            (o, t) => {
              const x = j * 41 * Math.sin(0.14 * t);
              o.position.set(x, track(x), z);
              o.rotation.z = 0.033 * Math.sin(t * 1.54);
            },
          );
        }
        const snowFog = scene.fog;
        frames.push((t) => {
          const storm = 0.5 + 0.5 * Math.sin(t * 0.39);
          snowFog.density = 0.0128 + 0.0087 * storm;
          light.intensity = 2.02 - 0.59 * storm;
        });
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
            shaft(0xffe8aa, j * 4, 19, s * 4, j * 4 - 8, -2, s * 4 + 7, 6.72);
          }
          const waterLight = lamp(0x31dfcb, s * 7, -2.4, 6, 45, 12);
          frames.push((t) => (waterLight.intensity = 48 + 14 * Math.sin(1.6 * t + s)));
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
        // Die Wasserfläche spiegelt den Himmel und die Silhouette der
        // Säulenhalle analytisch, ohne eine zweite Kamera zu rendern.
        const lagoon = new T.Mesh(
          new T.PlaneGeometry(80, 43),
          new T.ShaderMaterial({
            side: T.DoubleSide,
            transparent: true,
            depthWrite: false,
            uniforms: { clock: { value: 0 } },
            vertexShader: `varying vec3 world;
          void main(){world=(modelMatrix*vec4(position,1.)).xyz;
            gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
          }`,
            fragmentShader: `varying vec3 world;
          uniform float clock;
          void main(){
            vec2 q=world.xz;
            float a=sin(dot(q,vec2(1.1,3.7))+1.6*clock)+.46*sin(dot(q,vec2(6.1,-4.2))-.87*clock);
            float b=cos(dot(q,vec2(-2.6,5.4))-.83*clock)+.34*sin(dot(q,vec2(2.5,8.2))+1.89*clock+a);
            vec3 n=normalize(vec3(.082*a,1.,.09*b));
            vec3 eye=normalize(cameraPosition-world);
            vec3 ray=reflect(-eye,n);
            float fresnel=pow(1.-abs(dot(n,eye)),2.);
            vec2 travel=(vec2(36.,21.)-sign(ray.xz)*world.xz)/max(vec2(.02),abs(ray.xz));
            vec3 wall=world+ray*min(travel.x,travel.y);
            float pillar=1.-smoothstep(1.1,1.5,abs(mod(wall.x+4.,8.)-4.));
            float arch=smoothstep(10.,11.,wall.y)*(1.-smoothstep(15.,16.,wall.y));
            vec3 light=mix(vec3(.49,.79,.61),vec3(.09,.24,.16),max(pillar,arch));
            float sun=pow(max(0.,dot(ray,normalize(vec3(.46,.62,-.63)))),88.);
            vec3 tint=mix(vec3(.011,.195,.19),vec3(.055,.48,.4),smoothstep(-1.8,1.8,a+b));
            vec3 col=mix(tint,light,.035+.52*fresnel)+vec3(1.,.96,.62)*sun;
            gl_FragColor=vec4(col,gl_FrontFacing ? .56+.34*fresnel : .25);
            #include <colorspace_fragment>
          }`,
          }),
        );
        lagoon.rotation.x = -PI / 2;
        lagoon.position.y = -1.01;
        scene.add(lagoon);
        frames.push((t) => (lagoon.material.uniforms.clock.value = t));
        // Gefaltete, gebogene Blätter in Büscheln an den Mauern und im Flachwasser.
        const leaf = new T.PlaneGeometry(1, 1, 2, 5);
        const v = leaf.attributes.position;
        for (let i = 0; i < v.count; i++) {
          const f = Math.floor(i / 3) / 5,
            side = (i % 3) - 1;
          v.setXYZ(i, side * Math.sin(f * PI) * 0.23, Math.sin(f * 2.43) - 0.12 * Math.abs(side), f * 1.28);
        }
        leaf.computeVertexNormals();
        mats.set('leaves', new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
        for (const sign of S)
          for (let i = 0; i < (lean ? 12 : 26); i++) {
            const x = (rand() - 0.5) * 63,
              z = sign * (17.54 + rand() * 2.39),
              y = i % 2 ? -1.19 : 15.39;
            for (let j = 0; j < 7; j++) {
              const a = (j * TAU) / 7 + rand() * 0.59,
                size = 0.68 + rand() * 1.41;
              batch.add(
                leaf,
                [0x427739, 0x84ac4c, 0x36694a][j % 3],
                x,
                y,
                z,
                size,
                size,
                size,
                'leaves',
                (i % 2 ? 0 : PI) + rand() * 0.23,
                a,
              );
            }
            if (i % 6 === 1) cone(0xff963b, x, y + 1.07, z, 0.47, 1.34, 0.44, 'mat', 0.36);
          }
        drift(685, 0xf5d273, 0.061, 0, 0.8, 0, 39, 16, 28, 0.34, 0.89);
        // Die hoch liegenden Wasserräder lassen den ganzen Tauchweg frei.
        for (const s of S) {
          const x = s * 11,
            z = 20.74;
          for (const side of S) {
            box(0x947e59, x + side * 2.37, 7.06, z, 1.01, 4.5, 2.01, 'stone');
            tube(0xb08a51, x + side * 2.55, 7.65, z, 1.44, 0.66, 1.44, 'mat', 0, 0, PI / 2);
          }
          dynamic(
            x,
            7.65,
            z,
            ({ beam, tube, box, ring }) => {
              tube(0x5d4134, 0, 0, 0, 1.21, 5.78, 1.21, 'mat', 0, 0, PI / 2);
              for (const j of S) {
                ring(0x9a6b37, 1.53 * j, 0, 0, 7.81, 7.81, 5.28, 'mat', 0, PI / 2);
                ring(0xb8995e, 1.51 * j, 0, 0, 6.64, 6.64, 3.24, 'mat', 0, PI / 2);
              }
              for (let k = 0; k < 16; k++) {
                const a = (k * TAU) / 16,
                  u = Math.cos(a),
                  v = Math.sin(a);
                box(0x916940, 0, 3.83 * u, 3.83 * v, 3.58, 0.89, 0.28, 'mat', a + 0.15);
                if (k % 2 === 0)
                  for (const j of S) beam(0xa17743, [1.52 * j, 0, 0], [1.52 * j, 3.64 * u, 3.64 * v], 0.28);
              }
            },
            (o, t) => (o.rotation.x = t * 0.77 + s),
          );
          drift(lean ? 40 : 144, 0xcaf9f8, 0.135, x, -0.76, z - 2.09, 3.78, 1.31, 1.44, 1.45, 0.15);
        }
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
          const fieldLight = lamp(0x1ce9ff, 0, 4.2, j * 5, 175, 17);
          frames.push((t) => {
            fieldLight.position.x = j * 4.9 * Math.sin(0.73 * t);
            fieldLight.position.z = j * 4.9 * Math.cos(0.73 * t);
            fieldLight.intensity = 168 + 39 * Math.cos(3.27 * t);
          });
          box(0xffffff, 8.5 * j, 0.018, 0, 1, 0.03, 6, 'hazard');
          for (let k = -3; k <= 3; k++) box(0x69fbff, 8.5 * j, 0.5, k, 0.11, 0.91, 0.11, 'lit');
          sign(0, 11, j * 30, 'REACTOR   09', 14, 0, '#0b2131', '#67f8ff');
        }
        const plasma = new T.ShaderMaterial({
          uniforms: { phase: { value: 0 } },
          vertexShader: `varying vec3 p; varying float rim;
            void main(){
              p=normalize(position);
              vec4 v=modelViewMatrix*vec4(position,1.);
              rim=1.-abs(dot(normalize(normalMatrix*p),normalize(v.xyz)));
              gl_Position=projectionMatrix*v;
            }`,
          fragmentShader: `varying vec3 p; varying float rim; uniform float phase;
            void main(){
              vec3 n=normalize(p);
              float u=sin(11.*n.x+7.*n.z+phase)+.7*sin(17.*n.y-4.*n.z-phase*1.7);
              float v=sin(n.y*14.+u+phase*1.2)+.54*cos(n.z*12.+n.x*8.-phase);
              float flare=.08/(.08+abs(v))+.065/(.065+abs(u));
              vec3 energy=mix(vec3(.009,.09,.52),vec3(.02,.89,1.),.53+.36*sin(u+v));
              energy+=vec3(.62,.92,.96)*(flare+rim*rim);
              gl_FragColor=vec4(energy,1.);
              #include <colorspace_fragment>
            }`,
        });
        const core = new T.Mesh(new T.IcosahedronGeometry(3.38, 3), plasma);
        frames.push((t) => (plasma.uniforms.phase.value = t));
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
        // Der Verdichter über den Magneten läuft mit zwei gegenläufigen
        // Schaufelkränzen. Jede Stufe braucht nur zwei Zeichenaufrufe.
        for (const j of S) {
          const y = 18.52 + j * 0.92,
            r = 10.1 + j * 1.98;
          ring(iron, 0, y, 0, 2 * r, 2 * r, 9, 'plates', PI / 2);
          ring(0x5ee8ff, 0, y - 0.43, 0, 2 * r, 2 * r, 2, 'lit', PI / 2);
          dynamic(
            0,
            y,
            0,
            ({ box }) => {
              for (let i = 0; i < 24; i++) {
                const a = (TAU * i) / 24;
                box(
                  i % 2 ? 0x7492ac : 0x43618c,
                  Math.sin(a) * (r - 1.4),
                  0,
                  Math.cos(a) * (r - 1.4),
                  1.21,
                  0.28,
                  3.37,
                  'plates',
                  0,
                  a + 0.37,
                  j * 0.4,
                );
                if (i % 4 === 0)
                  box(
                    0xe7fdff,
                    Math.sin(a) * (r - 1.4),
                    -0.33,
                    Math.cos(a) * (r - 1.4),
                    0.16,
                    0.081,
                    2.7,
                    'lit',
                    0,
                    a + 0.37,
                  );
              }
            },
            (o, t) => (o.rotation.y = j * t * (0.48 + 0.085 * j)),
          );
          for (let i = -2; i <= 2; i++) {
            const x = i * 10,
              z = j * Math.sqrt(33 * 33 - x * x);
            tube(iron, x, 4, z, 3.82, 24, 3.82, 'plates');
            for (const yy of [-1, 6, 12]) {
              tube(0xb98555, x, yy, z, 4.61, 0.91, 4.61, 'plates');
              tube(0x53c1f0, x, yy - 0.52, z, 4.45, 0.12, 4.45, 'lit');
            }
          }
        }
        // Der Induktionskolben fährt entlang der Lichtachse. Die beiden
        // äusseren Spulen heben sich abwechselnd an den Kühlleitungen.
        dynamic(
          0,
          14,
          0,
          ({ tube, box, ring }) => {
            tube(iron, 0, 1.63, 0, 4.31, 4.67, 4.31, 'plates');
            for (const j of S) {
              ring(accent, 0, 0.3 * j, 0, 5.34, 5.34, 3.36, 'lit', PI / 2);
              tube(0x7188a2, 0, 0.62 * j, 0, 5.58, 0.41, 5.58, 'plates');
            }
            for (let k = 0; k < 12; k++) {
              const a = (k * TAU) / 12,
                x = Math.cos(a),
                z = Math.sin(a);
              box(iron, 3.04 * x, 0, 3.04 * z, 0.81, 2.3, 0.94, 'plates', 0, -a);
              box(0x6ef3ff, 3.48 * x, 0, 3.48 * z, 0.097, 1.54, 0.26, 'lit', 0, -a);
            }
          },
          (o, t) => {
            o.position.y = 14.8 + 1.92 * Math.sin(1.64 * t);
            o.rotation.y = 0.32 * t;
          },
        );
        for (const s of S) {
          for (const j of S) {
            const x = j * 13,
              z = s * 25.3;
            tube(dark, x, 4.31, z, 4.08, 35, 4.08, 'plates');
            for (let i = 0; i < 5; i++) tube(accent, x, 2 + i * 2.1, z, 4.23, 0.28, 4.23, 'lit');
            for (const u of S) tube(0xb68853, x + 3.44 * u, 6, z, 0.38, 27, 0.38, 'plates');
          }
          dynamic(
            0,
            0,
            s * 25.3,
            ({ tube, box }) => {
              for (const j of S) {
                const x = 13 * j;
                tube(0x304968, x, 0, 0, 5.89, 3.7, 5.89, 'plates');
                for (const u of S) {
                  tube(accent, x, u * 1.74, 0, 6.18, 0.14, 6.18, 'lit');
                  box(metal, x + u * 3.19, 0, 0, 1.01, 2.45, 1.22, 'plates');
                }
              }
            },
            (o, t) => (o.position.y = 6 + s * 5.29 * Math.sin(t * 0.92)),
          );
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
        // Windzeichen aus Stoff. Die erste Kante sitzt fest am Mast,
        // zum freien, gegabelten Ende nehmen Auslenkung und Durchhang zu.
        const weave = texture((g, n) => {
          g.fillStyle = '#fff';
          g.fillRect(0, 0, n, n);
          g.fillStyle = '#551717';
          g.fillRect(0, 18, n, 12);
          g.fillRect(0, n - 30, n, 12);
          g.translate(n * 0.34, n * 0.5);
          g.scale(0.48, 1);
          g.rotate(PI / 4);
          g.fillRect(-58, -58, 116, 116);
          g.fillStyle = '#fff';
          g.fillRect(-37, -37, 74, 74);
        });
        for (const s of S)
          for (const j of S) {
            const x = 50 * s,
              z = 10 * j;
            tube(iron, x, 15.45, z, 0.27, 9.08, 0.27);
            orb(0xf8c068, x, 20.17, z, 0.59, 0.59, 0.59);
            const cloth = new T.PlaneGeometry(1, 1, lean ? 8 : 18, 4);
            const mat = new T.MeshLambertMaterial({
              map: weave,
              color: s < 0 ? 0xff7543 : 0x4a92fe,
              side: T.DoubleSide,
            });
            const flag = new T.Mesh(cloth, mat);
            flag.position.set(x, 19.78, z);
            scene.add(flag);
            const { position, uv } = cloth.attributes;
            frames.push((t) => {
              for (let i = 0; i < position.count; i++) {
                const u = uv.getX(i),
                  v = uv.getY(i),
                  a = u * 6 - t * 3.8 + v * 0.8 + j + s;
                const edge = u * (7.81 - Math.max(0, 1 - 2 * Math.abs(v - 0.5)) * 1.86 * u * u);
                position.setXYZ(
                  i,
                  -0.75 * edge,
                  (v - 1) * 3.67 - u * 0.65 + 0.44 * u * Math.sin(a),
                  0.65 * edge + u * Math.sin(a + 0.74),
                );
              }
              position.needsUpdate = true;
              cloth.computeVertexNormals();
            });
          }
        // Gestufte Bogenreihe an der Schlucht hinter dem Wrack.
        for (const s of S) {
          const z = s * 36;
          for (let i = -4; i <= 4; i++) {
            const x = i * 10;
            box(0xb58153, x, 1, z, 2.28, 26, 3.29, 'stone');
            for (const y of [6.73, 12.7]) box(0xe6b67b, x, y, z, 3.06, 0.84, 4.03, 'stone');
            if (i === 4) continue;
            for (let k = 0; k < 12; k++) {
              const a = ((k + 0.5) * PI) / 12;
              box(
                k % 2 ? 0xdeab75 : 0xbc7e50,
                x + 5 + Math.cos(a) * 4.66,
                6.9 + Math.sin(a) * 5.13,
                z,
                1.53,
                1.43,
                3.24,
                'stone',
                0,
                0,
                a,
              );
            }
            box(0xd39e67, x + 5, 13.41, z, 10.01, 1.67, 3.48, 'stone');
            box(0x8c583b, x + 5, 14.3, z, 10.05, 0.26, 3.77);
            for (let j = -2; j <= 2; j++) box(0xe2af75, x + 5 + j * 2, 14.85, z, 1.25, 1.21, 3.17, 'stone');
          }
        }
        // Flugsand ausserhalb des Spielfelds.
        const dustCount = lean ? 135 : 440;
        const dust = new T.BufferGeometry(),
          motes = new T.BufferAttribute(new Float32Array(dustCount * 3), 3);
        dust.setAttribute('position', motes);
        const cyclone = new T.Points(
          dust,
          new T.PointsMaterial({
            color: 0xffdd9b,
            size: 0.32,
            transparent: true,
            opacity: 0.35,
            depthWrite: false,
          }),
        );
        cyclone.frustumCulled = false;
        scene.add(cyclone);
        frames.push((t) => {
          for (let i = 0; i < dustCount; i++) {
            const h = (i * 0.61803 + t * 0.21) % 1,
              a = 13.4 * i + t * 2.85 + h * 8,
              r = 0.9 + h * (3 + 0.96 * Math.sin(i));
            motes.setXYZ(
              i,
              21 + Math.sin(t * 0.19) * 6 + r * Math.cos(a) + h * 4,
              h * 19 - 3,
              -27 + r * Math.sin(a),
            );
          }
          motes.needsUpdate = true;
        });
        // Wind treibt die beschädigten Turbinen im Wrack an. Bewegliche
        // Teile liegen in den vorhandenen Triebwerksgehäusen.
        for (const s of S) {
          const x = 2.55 * s;
          dynamic(
            x,
            3,
            22.08,
            ({ tube, box }) => {
              tube(0x33353a, 0, 0, 0.06, 1.18, 0.53, 1.18, 'plates', PI / 2);
              tube(0xe8aa64, 0, 0, 0.36, 0.57, 0.19, 0.57, 'lit', PI / 2);
              for (let k = 0; k < 13; k++) {
                const a = (k * TAU) / 13;
                box(
                  k % 2 ? 0x929291 : 0x65686c,
                  1.08 * Math.cos(a),
                  1.08 * Math.sin(a),
                  0,
                  1.27,
                  0.31,
                  0.21,
                  'plates',
                  0.37,
                  0,
                  a - 0.18,
                );
              }
            },
            (o, t) => (o.rotation.z = s * (2.27 * t + 0.81 * Math.sin(0.77 * t))),
          );
        }
        const smoke = texture((g, n) => {
          const radial = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
          radial.addColorStop(0, '#fff');
          radial.addColorStop(0.44, '#ffffff86');
          radial.addColorStop(1, '#fff0');
          g.fillStyle = radial;
          g.fillRect(0, 0, n, n);
        }, 64);
        const n = lean ? 19 : 42;
        const haze = new T.BufferGeometry(),
          pos = new T.BufferAttribute(new Float32Array(n * 3), 3);
        haze.setAttribute('position', pos);
        const plume = new T.Points(
          haze,
          new T.PointsMaterial({
            map: smoke,
            color: 0x49372a,
            size: 5.7,
            opacity: lean ? 0.27 : 0.17,
            depthWrite: false,
            transparent: true,
          }),
        );
        plume.frustumCulled = false;
        scene.add(plume);
        frames.push((t) => {
          for (let i = 0; i < n; i++) {
            const u = (i * 0.618 + t * 0.117) % 1,
              s = i % 2 === 0 ? 1 : -1;
            pos.setXYZ(
              i,
              2.55 * s + u * (11 + 2 * Math.sin(3 * u + t * 0.83 + i)),
              4.5 + u * 16,
              22.46 + u * (4 + 3 * Math.cos(i + t * 0.31)),
            );
          }
          pos.needsUpdate = true;
        });
        break;
      }
      // Ende der Arenen
    }
    batch.flush();
    for (const obj of scene.children) {
      const key = obj.userData.finish;
      if (
        (id === 1 && key === 'stone') ||
        (id === 2 && key === 'plates') ||
        (id === 6 && key === 'grid') ||
        (id === 3 && key === 'mat')
      )
        obj.userData.ceiling = true;
    }
    M.arenaSun(scene, light, id, frames, lean);
    const normalFog = scene.fog;
    const wet = new T.FogExp2(0x126373, 0.075);
    return (time, camera) => {
      scene.fog = camera?.position.y < map.waterY ? wet : normalFog;
      for (const update of frames) update(time, camera);
    };
  };
})();
