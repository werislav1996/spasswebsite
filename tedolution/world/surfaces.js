// Shared, deterministic surface sources. All textures are generated locally.
const T = THREE;
const cache = new Map();
function paint(key, w, h, draw, colour = true) {
  if (!cache.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    let seed = 871;
    draw(c, () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    cache.set(key, canvas);
  }
  const map = new T.CanvasTexture(cache.get(key));
  map.name = key;
  if (colour) map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

function grain(c, r, size, strength) {
  const im = c.getImageData(0, 0, size, size);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = (r() - 0.5) * strength;
    for (let j = 0; j < 3; j++) im.data[i + j] += v;
  }
  c.putImageData(im, 0, 0);
}

export function stone(steel = false) {
  return paint('stone' + steel, 512, 512, (c, r) => {
    c.fillStyle = '#252631';
    c.fillRect(0, 0, 512, 512);
    const h = steel ? 256 : 128;
    for (let j = 0; j < 512; j += h) {
      for (let i = j % 256 ? -128 : 0; i < 512; i += 256) {
        let l = Math.round(62 + r() * 16);
        c.fillStyle = '#b8b6a9';
        c.fillRect(i + 1, j + 1, 254, h - 2);
        c.fillStyle = 'hsl(' + (steel ? '210,7%,' : '36,6%,') + l + '%)';
        c.fillRect(i + 2, j + 2, 253, h - 3);
        c.lineWidth = 2;
        c.strokeStyle = '#20282c55';
        c.strokeRect(i + 3, j + 3, 251, h - 5);
        if (steel) {
          c.strokeStyle = '#1e2830a0';
          c.beginPath();
          c.moveTo(i + 26, j + 9);
          c.lineTo(i + 230, j + 9);
          c.lineTo(i + 247, j + 26);
          c.lineTo(i + 247, j + 230);
          c.lineTo(i + 230, j + 247);
          c.lineTo(i + 26, j + 247);
          c.lineTo(i + 9, j + 230);
          c.lineTo(i + 9, j + 26);
          c.closePath();
          c.stroke();
          for (let a of [20, 236])
            for (let b of [20, 236]) {
              c.fillStyle = '#242830';
              c.beginPath();
              c.arc(i + a, j + b, 4, 0, 7);
              c.fill();
              c.fillStyle = '#cdcbc6';
              c.fillRect(i + a - 2, j + b - 1, 5, 2);
            }
          c.fillStyle = '#1c242b';
          for (let v = 0; v < 8; v++) c.fillRect(i + 22 + v * 10, j + 80, 4, 25);
        } else if (r() > 0.5) {
          c.strokeStyle = '#2623238a';
          c.lineWidth = 1.1;
          c.beginPath();
          let x = i + r() * 220;
          c.moveTo(x, j);
          for (let k = 0; k < 9; k++) c.lineTo((x += r() * 21 - 13), j + 9 * k);
          c.stroke();
        }
      }
    }
    // Mineral veining, scratches, oil and pitting across tile seams.
    for (let i = 0; i < 1000; i++) {
      const x = r() * 512,
        y = r() * 512,
        rad = 2 + 42 * r() ** 3;
      const grad = c.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, r() < 0.7 ? '#1718203b' : '#ffdca031');
      grad.addColorStop(1, '#33261c00');
      c.fillStyle = grad;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      c.fillStyle = '#131a2145';
      c.fillRect(x, y, rad * 0.3, 1 + r() * 1.1);
    }
    grain(c, r, 512, 43);
  });
}

export function noise() {
  return paint(
    'noise',
    256,
    256,
    (c, r) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, 256, 256);
      grain(c, r, 256, 255);
    },
    false
  );
}

export function finishMap(map) {
  // Linear G/B channels hold micro-roughness and exposed metal, respectively.
  return paint(
    'wear' + map.name,
    512,
    512,
    (c) => {
      const im = map.image.getContext('2d').getImageData(0, 0, 512, 512);
      for (let i = 0; i < im.data.length; i += 4) {
        const luminance = im.data[i];
        im.data[i] = 255;
        im.data[i + 1] = Math.max(112, Math.min(255, 312 - luminance * 0.61));
        im.data[i + 2] = Math.max(56, Math.min(255, luminance * 1.1));
      }
      c.putImageData(im, 0, 0);
    },
    false
  );
}

export function normal(map) {
  return paint(
    'normal' + map.name,
    512,
    512,
    (c) => {
      const im = map.image.getContext('2d').getImageData(0, 0, 512, 512);
      const out = c.createImageData(512, 512);
      function at(x, y) {
        return im.data[((x & 511) + ((y & 511) << 9)) * 4];
      }
      for (let i = 0; i < 512 * 512; i++) {
        const x = i % 512,
          y = i >> 9;
        out.data[i * 4] = 128 + (at(x - 1, y) - at(x + 1, y)) * 0.64;
        out.data[i * 4 + 1] = 128 + (at(x, y + 1) - at(x, y - 1)) * 0.64;
        out.data[i * 4 + 2] = 224;
        out.data[i * 4 + 3] = 255;
      }
      c.putImageData(out, 0, 0);
    },
    false
  );
}

export function cloth() {
  return paint('vexillum', 256, 768, (c, r) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(256, 0);
    c.lineTo(256, 726);
    for (let i = 256; i >= 0; i -= 3) c.lineTo(i, 753 - Math.abs(i - 128) * 0.7 - r() ** 5 * 82);
    c.closePath();
    c.clip();
    c.fillStyle = '#921f1a';
    c.fillRect(0, 0, 256, 768);
    c.strokeStyle = '#dfb15c';
    c.fillStyle = '#ffd681';
    for (const x of [12, 21, 232, 241]) c.fillRect(x, 0, 3, 768);
    c.textAlign = 'center';
    c.font = 'bold 86px Georgia';
    c.fillText('IX', 128, 488);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(128, 72);
    for (const [x, y] of [
      [202, 126],
      [192, 285],
      [128, 347],
      [64, 285],
      [54, 126],
      [128, 72],
    ])
      c.lineTo(x, y);
    c.stroke();
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.ellipse(83 + 30 * i, 142 + Math.abs(1.5 - i) * 23, 12, 22, (i - 1.5) * 0.22, 0, 7);
      c.fill();
    }
    c.beginPath();
    c.moveTo(82, 250);
    c.quadraticCurveTo(128, 134, 174, 250);
    c.bezierCurveTo(184, 294, 147, 255, 128, 271);
    c.bezierCurveTo(113, 255, 72, 294, 82, 250);
    c.fill();
    for (let i = 0; i < 256; i++) {
      c.fillStyle = 'rgba(15,9,12,' + (0.21 + 0.18 * Math.cos(i * 0.104) + r() * 0.1) + ')';
      c.fillRect(i, 0, 1, 768);
    }
  });
}

export function glass() {
  return paint('rosette', 512, 512, (c, r) => {
    c.translate(256, 256);
    c.fillStyle = '#1f171f';
    c.beginPath();
    c.arc(0, 0, 256, 0, 7);
    c.fill();
    c.strokeStyle = '#e2a358';
    c.lineWidth = 7;
    for (let rad of [29, 81, 202, 229, 249]) {
      c.beginPath();
      c.arc(0, 0, rad, 0, 7);
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      c.rotate(Math.PI / 8);
      c.lineWidth = 3;
      for (const [y, ry, rx, col] of [
        [55, 22, 8, '#ffbc65'],
        [144, 58, 22, i % 2 ? '#e56434' : '#6fd8ff'],
        [216, 11, 10, '#ffc85e'],
      ]) {
        c.beginPath();
        c.ellipse(0, y, rx, ry, 0, 0, 7);
        c.fillStyle = col;
        c.fill();
        c.stroke();
      }
      c.fillStyle = '#382128';
      c.fillRect(-1, 86, 2, 112);
      c.fillRect(-18, 142, 36, 3);
      c.fillRect(-14, 116, 28, 2);
      c.fillRect(-14, 168, 28, 2);
    }
    c.fillStyle = '#ffe1a0';
    c.beginPath();
    c.arc(0, 0, 19, 0, 7);
    c.fill();
    grain(c, r, 512, 49);
  });
}

// Atmospheric scattering and burnt, wind-sheared clouds. Projected from
// the view direction so that the painted horizon never translates.
export function skyDome(index) {
  const shader = new T.ShaderMaterial({
    uniforms: {
      noiseTex: { value: noise() },
      time: { value: 0 },
      burst: { value: 0 },
      cold: { value: [1, 0.24, 0.12, 0, 0.98, 1, 0.42, 0.9][index + 1] },
      offset: { value: [4.4, 1.3, 0, 2.1, 2.5, 5.7, 3.8, 7.8][index + 1] },
    },
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir=position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: `
      uniform sampler2D noiseTex;
      uniform float time, cold, burst, offset;
      varying vec3 vDir;
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return texture2D(noiseTex,(i+f+.5)/256.).r;
      }
      void main(){
        vec3 d=normalize(vDir);
        vec2 p=d.xz*2.6/(max(.0,d.y)+.38)+vec2(.015*time+offset,offset*1.56);
        float n = .51*noise(p) + .26*noise(2.14*p-.02*time) +
                  .14*noise(4.36*p) + .07*noise(9.1*p) + .04*noise(18.7*p);
        float clouds=smoothstep(.23,.79,n);
        float sun=max(0.,dot(d,normalize(vec3(-.47,.32,-1.))));
        float height=smoothstep(-.05,.88,d.y);
        vec3 horizon=mix(vec3(1.47,.68,.31),vec3(.69,.58,.51),cold);
        vec3 air=mix(horizon,mix(vec3(.134,.085,.071),vec3(.068,.105,.191),cold),sqrt(height));
        vec3 shadow=mix(vec3(.037,.044,.054),vec3(.015,.028,.054),cold);
        vec3 col=mix(air,shadow,clouds);
        col+=(1.-clouds*.96)*vec3(1.,.49,.14)*(2.3*pow(sun,12.)+6.*pow(sun,95.));
        col+=vec3(4.,2.8,1.6)*smoothstep(.9984,.9986,sun)*(1.-clouds);
        col=mix(vec3(.29,.18,.13),col,smoothstep(-.36,.02,d.y));
        col = mix(col,col*vec3(.67,.91,1.1),cold*.66);
        col+=burst*vec3(.4,.8,1.)*pow(sun,3.);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  shader.uniforms.noiseTex.value.minFilter = T.LinearFilter;
  const dome = new T.Mesh(new T.SphereGeometry(1, 32, 20), shader);
  dome.frustumCulled = false;
  dome.renderOrder = 1000;
  return dome;
}
