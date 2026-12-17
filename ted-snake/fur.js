// A single continuous strip per visible run. The second UV follows the body
// across its width, the first is arc length, including turns and warp seams.
(function () {
  'use strict';
  const { xy, directions } = Snake;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, f) => a + (b - a) * f;
  function point(a, b, f) {
    return { x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), s: mix(a.s, b.s, f) };
  }
  function runs(state, cat, alpha) {
    const { cells, links, trim } = cat.motion || { cells: cat.body, links: cat.links, trim: 0 };
    const start = cat.motion ? 1 - alpha : 0,
      end = cells.length - 1 - trim * alpha;
    const list = [[]];
    function push(p) {
      list.at(-1).push(p);
    }
    for (let i = 0; i < cells.length; i++) {
      const [x, y] = xy(state, cells[i]);
      const p = { x: x + 0.5, y: y + 0.5, s: i };
      const link = links[i - 1];
      if (link) {
        const [dx, dy] = directions[link.dir],
          last = list.at(-1).at(-1);
        // A discontinuity consumes one tick, split into two half-steps.
        push({ x: last.x - dx * 0.5, y: last.y - dy * 0.5, s: i - 0.5 });
        list.push([]);
        push({ x: p.x + dx * 0.5, y: p.y + dy * 0.5, s: i - 0.5 });
      }
      push(p);
    }
    const paths = [];
    for (const raw of list) {
      const path = [];
      for (let i = 1; i < raw.length; i++) {
        const a = raw[i - 1],
          b = raw[i];
        if (a.s >= end || b.s <= start) continue;
        if (!path.length) path.push(point(a, b, clamp((start - a.s) / (b.s - a.s))));
        path.push(point(a, b, clamp((end - a.s) / (b.s - a.s))));
      }
      if (path.length > 1) paths.push(path);
    }
    return paths;
  }
  // Round corners with a quadratic fillet. Collinear cells remain straight.
  function smooth(raw) {
    const out = [raw[0]];
    for (let i = 1; i < raw.length - 1; i++) {
      const a = raw[i - 1],
        b = raw[i],
        c = raw[i + 1];
      const lx = b.x - a.x,
        ly = b.y - a.y,
        rx = c.x - b.x,
        ry = c.y - b.y;
      if (Math.abs(lx * ry - ly * rx) < 0.0001) {
        out.push(b);
        continue;
      }
      const l = point(b, a, Math.min(0.5, 0.48 / Math.hypot(lx, ly)));
      const r = point(b, c, Math.min(0.5, 0.48 / Math.hypot(rx, ry)));
      out.push(l);
      for (let j = 1; j <= 8; j++) {
        const f = j / 8;
        out.push(point(point(l, b, f), point(b, r, f), f));
      }
    }
    out.push(raw.at(-1));
    return out;
  }
  function measure(paths) {
    let d = 0;
    for (const path of paths) {
      for (let i = 0; i < path.length; i++) {
        const p = path[i],
          a = path[i - 1] || p,
          b = path[i + 1] || p;
        const h = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        d += Math.hypot(p.x - a.x, p.y - a.y);
        p.d = d;
        p.tx = (b.x - a.x) / h;
        p.ty = (b.y - a.y) / h;
      }
    }
    return d;
  }
  function sample(paths, d) {
    for (const path of paths) {
      if (d > path.at(-1).d) continue;
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j];
        if (b.d >= d) {
          const f = clamp((d - a.d) / (b.d - a.d || 1));
          const x = mix(a.tx, b.tx, f),
            y = mix(a.ty, b.ty, f);
          const scale = Math.hypot(x, y) || 1;
          return { ...point(a, b, f), tx: x / scale, ty: y / scale };
        }
      }
    }
    return paths.at(-1).at(-1);
  }
  function contour(paths, length, width, swallows) {
    return paths.map((path, k) => {
      const strip = [];
      function add(p) {
        const hip = length - p.d;
        let r =
          width *
          (0.93 +
            0.102 * Math.exp(-((p.d - 0.78) ** 2) * 2.7) +
            0.138 * Math.exp(-((hip - 0.29) ** 2) * 3) +
            0.029 * Math.sin(p.d * 3.1) +
            0.021 * Math.sin(p.d * 1.21));
        let bulge = 0;
        for (const d of swallows) bulge += Math.exp(-((p.d - d) ** 2) / 0.145);
        r *= 1 + 0.43 * Math.min(1.3, bulge);
        strip.push({ ...p, r, bulge });
      }
      for (let i = 0; i < path.length; i++) {
        const p = path[i],
          a = path[i - 1];
        // Extra vertebrae near the shoulders and haunches keep steps visible even on straight runs.
        if (
          a &&
          (a.d < 2.35 || p.d > length - 1.74 || swallows.some((d) => d > a.d - 1.1 && d < p.d + 1.1))
        ) {
          const n = Math.ceil((p.d - a.d) * 9);
          for (let j = 1; j < n; j++) {
            const f = j / n;
            add({ ...point(a, p, f), d: mix(a.d, p.d, f), tx: mix(a.tx, p.tx, f), ty: mix(a.ty, p.ty, f) });
          }
        }
        add(p);
      }
      if (k === paths.length - 1) {
        const p = strip.at(-1);
        for (let i = 1; i <= 9; i++) {
          const angle = (i * Math.PI) / 18,
            ext = Math.sin(angle) * p.r;
          strip.push({
            ...p,
            x: p.x + p.tx * ext,
            y: p.y + p.ty * ext,
            d: p.d + ext,
            r: Math.cos(angle) * p.r,
          });
        }
      }
      return strip;
    });
  }
  const vertex = `#version 300 es
  in vec2 position;
  in vec4 fur;
  in vec2 detail;
  uniform vec2 screen;
  out vec4 uv;
  out vec2 accent;
  void main(){
    gl_Position=vec4(position/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    uv=fur;
    accent=detail;
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec4 uv;
  in vec2 accent;
  uniform sampler2D grain;
  uniform float ginger;
  out vec4 color;
  void main(){
    float v=uv.y;
    vec2 p=vec2(uv.x*.136+v*v*.022,v*.43+.5);
    vec2 flow=texture(grain,p*vec2(.32,.39)).rg-.5;
    p+=flow*.035;
    float hair=texture(grain,p).r-.5;
    float pile=texture(grain,p*vec2(.673,1.54)+.15).r-.5;
    float tuft=textureLod(grain,p*vec2(.69,1.28),.45).r-.5;
    float tip=abs(v)+hair*.12+pile*.09+tuft*.155;
    float side=clamp(tip,0.,1.);
    float light=dot(uv.zw,vec2(-.48,-.88))*v;
    float h=sqrt(max(0.,1.-side*side));
    float shade=.41+.55*h+.24*light+hair*.47+pile*.31+flow.r*.27+tuft*.23;
    vec3 base=mix(vec3(.55,.532,.54),vec3(.94,.57,.27),ginger);
    vec3 rgb=base*shade + vec3(.047,.036,.063);
    rgb+=smoothstep(.73,1.,side)*max(.0,light+.14)*vec3(.54,.34,.18);
    rgb+=vec3(.39,.24,.054)*accent.x*(.62+.38*h);
    rgb*=.84+.16*smoothstep(.0,.56,accent.y);
    float alpha=1.-smoothstep(.94,1.055,tip);
    color=vec4(rgb*alpha,alpha);
  }`;
  function texture() {
    // Several scales of short, swept hairs. Periodic edges allow mipmapping.
    const canvas = document.createElement('canvas');
    canvas.width = 1536;
    canvas.height = 256;
    const c = canvas.getContext('2d');
    c.fillStyle = '#808080';
    c.fillRect(0, 0, 1536, 256);
    let seed = 332;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 52000; i++) {
      const x = rand() * 1536,
        y = rand() * 256,
        dx = 4 + rand() * 19,
        dy = (rand() - 0.5) * 9 + 3 * Math.sin(x * 0.023 + y * 0.08);
      const l = Math.floor(rand() * 255);
      c.lineWidth = 0.45 + rand() * 1.8;
      c.strokeStyle = 'rgba(' + l + ',' + l + ',' + l + ',.68)';
      c.beginPath();
      const x2 = x > 1510 ? -1536 : 0,
        y2 = y < 12 ? 256 : y > 244 ? -256 : 0;
      c.moveTo(x, y);
      c.lineTo(x + dx, y + dy);
      if (x2 || y2) {
        c.moveTo(x + x2, y + y2);
        c.lineTo(x + x2 + dx, y + y2 + dy);
      }
      c.stroke();
    }
    return canvas;
  }
  function renderer(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return fallback(canvas);
    const program = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [attr, size, offset] of [
      ['position', 2, 0],
      ['fur', 4, 8],
      ['detail', 2, 24],
    ]) {
      const id = gl.getAttribLocation(program, attr);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id, size, gl.FLOAT, false, 32, offset);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const screen = gl.getUniformLocation(program, 'screen'),
      tint = gl.getUniformLocation(program, 'ginger');
    let buf = new Float32Array(16384);
    return {
      clear(w, h) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(screen, w, h);
      },
      draw(strips, unit, ginger, phase = 0) {
        gl.uniform1f(tint, ginger ? 1 : 0);
        for (const strip of strips) {
          if (buf.length < strip.length * 16) buf = new Float32Array(strip.length * 24);
          let j = 0;
          for (const p of strip) {
            for (const v of [-1.08, 1.08]) {
              const side = v * p.r * (1 - v * (p.curve || 0));
              buf[j++] = (p.x - side * p.ty) * unit;
              buf[j++] = (p.y + side * p.tx) * unit;
              buf[j++] = p.d + phase + v * (p.curve || 0) * 0.56;
              buf[j++] = v;
              buf[j++] = -p.ty;
              buf[j++] = p.tx;
              buf[j++] = p.bulge || 0;
              buf[j++] = p.r / 0.65;
            }
          }
          gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, j), gl.STREAM_DRAW);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, j / 8);
        }
      },
    };
  }
  function fallback(canvas) {
    const c = canvas.getContext('2d'),
      tile = texture();
    const pattern = c.createPattern(tile, 'repeat');
    return {
      clear() {
        c.clearRect(0, 0, canvas.width, canvas.height);
      },
      draw(strips, u, ginger) {
        c.save();
        c.scale((canvas.width / canvas.clientWidth) * u, (canvas.height / canvas.clientHeight) * u);
        for (const strip of strips) {
          for (let i = 0; i <= 10; i++) {
            const a = 1 - i * 0.087;
            c.beginPath();
            for (const sign of [1, -1])
              for (let j = 0; j < strip.length; j++) {
                const p = strip[sign === 1 ? j : strip.length - 1 - j];
                const side = sign * p.r * a * (1 - sign * (p.curve || 0));
                c.lineTo(p.x - side * p.ty, p.y + side * p.tx - i * 0.009);
              }
            c.fillStyle = 'hsl(' + (ginger ? '27 70% ' : '268 6% ') + (30 + Math.sqrt(i) * 11) + '%)';
            c.fill();
            if (i === 0) {
              c.save();
              c.clip();
            }
          }
          c.scale(1 / u, 1 / u);
          c.globalAlpha = 0.23;
          c.fillStyle = pattern;
          c.fillRect(0, 0, canvas.width, canvas.height);
          c.restore();
        }
        c.restore();
      },
    };
  }
  window.Fur = { clamp, runs, smooth, measure, sample, contour, renderer };
})();
