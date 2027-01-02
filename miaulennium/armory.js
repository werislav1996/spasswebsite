// Präzisionswerkstatt. Alle Masse in mm, u läuft vom Griff zur Mündung.
// Ein Puffer je beweglicher Baugruppe, gemeinsam für alle Exemplare eines Typs.
(() => {
  'use strict';
  const T = THREE,
    M = (globalThis.MIA ||= {});
  const PI = Math.PI,
    TAU = 2 * PI;
  const pt = (x, y, u) => new T.Vector3(x, y, -u);
  const pair = (fn) => {
    fn(-1);
    fn(1);
  };
  const radial = (n, fn, a = 0) => {
    for (let i = 0; i < n; i++) {
      const p = (i * TAU) / n + a;
      fn(Math.cos(p), Math.sin(p), p, i);
    }
  };
  const all = new Map();
  // Die Kanäle der Oberflächenkarte enthalten Schleifspuren, Materialabrieb,
  // Oxidation und Fräsrillen. Das Muster ist für alle Renderpfade reproduzierbar.
  function surfaces() {
    const c = document.createElement('canvas'),
      size = (c.width = c.height = 512);
    const ctx = c.getContext('2d'),
      pixels = ctx.createImageData(size, size);
    let seed = 734387;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dust = new Float32Array(65536);
    for (let j = 0; j < dust.length; j++) dust[j] = rnd();
    function noise(x, y, k) {
      x /= k;
      y /= k;
      const i = Math.floor(x),
        j = Math.floor(y),
        mask = 512 / k - 1;
      const n = (a, b) => dust[(a & mask) + ((b & mask) << 8)];
      const u = x - i,
        v = y - j;
      return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v;
    }
    for (let y = 0; y < size; y++) {
      const brush = rnd();
      for (let x = 0; x < size; x++) {
        const j = 4 * (y * size + x),
          speck = rnd(),
          pit = rnd() ** 105;
        const p =
          noise(x, y, 64) * 0.31 +
          noise(x, y, 32) * 0.17 +
          noise(x, y, 16) * 0.18 +
          noise(x, y, 4) * 0.19 +
          speck * 0.15;
        pixels.data[j] = 64 + brush * 39 + speck * 56 + 39 * noise(x, y, 2) - pit * 90;
        pixels.data[j + 1] = 14 + 34 * rnd() + pit * 154;
        pixels.data[j + 2] = p * 255;
        pixels.data[j + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    for (let i = 0; i < 2900; i++) {
      const x = rnd() * size,
        y = rnd() * size,
        a = rnd() ** 3 * PI - 0.29;
      const length = 2 + rnd() ** 5 * 57;
      ctx.strokeStyle = 'rgba(52,250,202,' + (0.12 + rnd() * 0.86) + ')';
      ctx.lineWidth = 0.25 + rnd() ** 4 * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length * Math.cos(a), y + length * Math.sin(a));
      ctx.stroke();
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Gedruckte Herstellerfelder, Lasergravur, Piktogramme und Prüfmarken.
  // Eine Textur für die ganze Werkstatt. Die Felder werden in die Hülle gebacken.
  function stencils() {
    const can = document.createElement('canvas');
    can.width = 512;
    can.height = 1024;
    const c = can.getContext('2d');
    for (const [i, title] of ['S / 04', 'F / 05', 'R / 09', 'VOLT', 'FUSION', 'SALVO', 'FLAK', 'LOCK'].entries()) {
      c.save();
      c.translate(0, i * 128);
      c.fillStyle = '#10151a';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = i === 1 ? '#85f8b8' : i === 2 ? '#ffad5c' : '#f3edda';
      c.font = 'italic 900 97px Arial';
      c.fillText(title, 12, 93, 353);
      c.fillRect(11, 104, 486, 5);
      for (let j = 0; j < 17; j++) c.fillRect(388 + j * 6, 17, 2 + ((j * 7) % 4), 46);
      c.font = 'bold 24px monospace';
      c.fillText('NFS ' + (308 + i * 133), 383, 92, 112);
      c.restore();
    }
    const map = new T.CanvasTexture(can);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }
  let worn, decals;
  // Unabhängig von der Helligkeit der Arena bleibt die Waffe im Vordergrund
  // lesbar. Drei längliche Lichtquellen spiegeln sich richtungsabhängig in
  // blankem Stahl. Die matte Lackschicht bricht an den exponierten Kanten.
  const vertex = `
    #ifdef EQUIPMENT
      attribute vec3 color;
      attribute float surface;
    #else
      attribute vec3 pigment;
      attribute vec4 coat;
    #endif
    uniform vec4 phase;
    varying vec3 ink, P, N, V;
    varying vec4 layer;
    varying vec2 tex;
    #include <fog_pars_vertex>
    void main(){
      vec3 p=position;
      #ifdef EQUIPMENT
        float substrate=step(-.5,surface);
        float edgeWear=1.-smoothstep(.75,1.,max(abs(normal.x),max(abs(normal.y),abs(normal.z))));
        vec4 coat=vec4(.09+substrate*.55,.68-substrate*.29,edgeWear*.54,step(.5,surface));
        vec3 pigment=color;
      #endif
      // Rückläufer gleiten im selben Puffer wie das Gehäuse nach hinten.
      if(coat.w == -2.)p.z+=phase.y*57.;
      if(coat.w == -3.)p.z+=phase.y*92.;
      if(coat.w<=-10.)p.z+=36.*step(-coat.w-9.,phase.w+.02);
      if(coat.w>=10.&&coat.w<16.&&position.z< -40.)p.z+=36.*step(coat.w-9.,phase.w+.02);
      if(coat.w>44.5){
        float amp=sin(p.z*.019+phase.x*22.)*sin(.147*p.z+phase.x*14.);
        p.x+=amp*(7.+phase.y*13.);
        p.y+=cos(phase.x*16.+p.z*.12)*7.;
      }
      vec4 mvPosition=modelViewMatrix*vec4(p,1.);
      #ifdef EQUIPMENT
        P=position*1000.;
      #else
        P=position;
      #endif
      V=-mvPosition.xyz;
      N=normalMatrix*normal;
      ink=pigment;
      layer=coat;
      #ifdef EQUIPMENT
        vec3 side=abs(normal);
        tex=(side.z>max(side.x,side.y)?P.xy:side.x>side.y?P.zy:P.zx)*.00472;
      #else
        tex=uv;
      #endif
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`;
  const fragment = `
    uniform sampler2D weather, marks;
    uniform vec4 phase;
    uniform vec4 meter;
    uniform vec3 hot;
    uniform float variant;
    varying vec3 ink, P, N, V;
    varying vec4 layer;
    varying vec2 tex;
    #include <fog_pars_fragment>
    float band(float t,float center,float width){
      return 1.-smoothstep(.3,1.,abs(t-center)/width);
    }
    void main(){
      vec3 n=normalize(N), eye=normalize(V);
      vec3 patina=texture2D(weather,tex).rgb;
      float t=phase.x, kick=phase.y, strength=phase.z, count=phase.w;
      float k=floor(layer.w+.5);
      float wear=(layer.z*.62 + patina.g*.81 + patina.b*.54);
      float chips=smoothstep(.965,1.24,wear);
      float rough=clamp(layer.y+(.5-patina.b)*.33+.22*(.6-patina.r),.1,1.);
      float metal=mix(layer.x,.94,chips);
      vec3 tint=mix(ink,vec3(.53,.57,.61),chips);
      if(k<-.5&&k>-1.5){
        tint=texture2D(marks,tex).rgb;
        rough=.59;metal=.2;
      }
      #ifdef CLOSE
        vec3 oxide=texture2D(weather,tex*.293+vec2(.413,.67)).rgb;
        float height=patina.r*.28-patina.g*.69;
        vec3 bump=vec3(dFdx(height),dFdy(height),0.);
        n=normalize(n-bump*(.27+.41*chips));
        tint*=.46+patina.r*.29+patina.b*.28+oxide.b*.27;
        tint*=1.-.3*smoothstep(.63,.98,patina.b);
        tint=mix(tint,tint*vec3(.57,.39,.28),smoothstep(.59,.86,oxide.b)*rough);
        // Zwei schmale Fräskanten und eine versenkte Naht auf längeren Hüllen.
        float panel=mod(-P.z+P.y*.23+P.x*.07,161.);

        float aa=max(fwidth(panel),.55);
        float cut=1.-smoothstep(.45,.95+aa,abs(panel-48.));
        float rimEdge=1.-smoothstep(.14,.42+aa,abs(panel-50.2));
        float scale=(1.-smoothstep(1.2,4.,aa))*step(.19,layer.x)*step(-.1,k);
        tint=tint*(1.-cut*.71*scale)+vec3(.13)*rimEdge*scale;
      #endif
      vec3 R=reflect(-eye,n);
      float ndv=clamp(dot(n,eye),0.,1.);
      float fres=pow(1.-ndv,4.);
      vec3 key=normalize(vec3(-.42,.79,.58));
      vec3 fill=normalize(vec3(.81,.37,-.57));
      float sun=max(0.,dot(key,n)), rim=max(0.,dot(n,fill));
      vec3 irradiance=mix(vec3(.109,.072,.055),vec3(.44,.60,.83),n.y*.5+.5);
      irradiance+=sun*vec3(1.04,.865,.648)+rim*vec3(.26,.47,.82);
      vec3 diffuse=tint*irradiance*(1.-.60*metal);
      float z=R.y+.21*R.x+.05*R.z, w=.013+rough*.139;
      vec3 env=mix(vec3(.044,.037,.023),vec3(.21,.28,.42),clamp(.53+R.y*.59,0.,1.));
      env+=vec3(.39,.61,.92)*band(R.y-.17*R.x,-.06,.08);
      env+=vec3(.99,.56,.16)*band(R.z+.15*R.x,.54,.063)*.61;
      env+=vec3(.98,.85,.68)*band(z,.845,.13+w)*1.73;
      env+=vec3(.88,.91,1.)*(band(z,.415,w)+.5*band(z,.28,.32*w));
      env+=vec3(.52,.73,1.)*band(R.x-.3*R.y,-.68,w*1.6);
      env+=vec3(.99,.56,.16)*band(R.y-.2*R.x,-.63,w)*.69;
      env*=1.-.72*rough;
      vec3 spec=mix(vec3(.048),tint,metal);
      vec3 outRGB=diffuse+env*mix(spec,vec3(.91),fres);
      outRGB+=vec3(1.,.94,.89)*pow(max(0.,dot(key,R)),mix(96.,13.,rough))*(1.-rough)*.79;
      outRGB+=(.08+.19*metal)*fres*mix(vec3(.47,.78,1.),vec3(1.,.62,.25),smoothstep(.37,.94,-n.x));
      float ao=clamp(.69+P.y*.002,.49,1.);
      outRGB*=ao;
      // Lichthof der zentralen Kammer auf den nahen Innenflächen.
      #ifndef EQUIPMENT
      float dist=length((P-vec3(0.,93.,-578.))*vec3(1.,1.,.36));
      float chamber=(1.-smoothstep(72.,220.,dist))*(.26+.74*abs(n.x));
      outRGB+=hot*(.16+.04*sin(t*3.)+kick*.52+strength*.23)*chamber;
      if(variant<8.) {
        vec3 center=variant<4.5?vec3(0.,149.,-571.):vec3(-49.,267.,-412.);
        vec3 d=(P-center)*vec3(1.,1.,.42);
        float spill=2400./(2200.+dot(d,d));
        outRGB+=hot*spill*max(.2,-dot(n,normalize(d)))*(.66+.34*sin(t*3.)+kick+strength);
      }
      #endif
      #ifdef EQUIPMENT
        // Wärme baut sich an Lauf und Kühlrippen auf, Gummi bleibt matt.
        float shaft=smoothstep(128.,595.,-P.z)*metal;
        float shimmer=.78+.22*sin(t*7.+P.z*.029);
        outRGB+=hot*shaft*(.32*kick+.124*strength)*(.36+fres)*shimmer;
      #endif
      if(k>.5){
        float pulse=.86+.13*sin(t*4.-P.z*.036+P.x*.046);
        vec3 lit=ink*(1.37+.56*pulse+.66*kick+strength*.53);
        if(k==1.) {
          float wave=pow(max(0.,cos(P.z*.036+t*7.+P.x*.021)),5.);
          lit+=ink*wave*(.25+strength*.7+kick*.68);
        }
        if(k>1.5 && k<2.5){
          float f=sin(P.z*.047+t*7.+sin(t*2.+P.y*.07)*2.);
          float v=sin(.12*(P.x+P.y)+t*3.3+f*2.8);
          lit*=1.03+.25*f+.18*v;
          lit+=vec3(.92,.87,1.)*pow(max(0.,v),7.)*(.44+strength*.16);
          lit+=vec3(.72,.87,1.)*pow(ndv,5.)*.64;
        }
        if(k>2.5&&k<3.5){
          float a=atan(P.y-92.,P.x)+t*.9;
          float ripples=sin(a*3.+P.z*.067+t*5.);
          lit=ink*(1.42+ripples*.37)+vec3(.96,.96,1.)*(.31+pow(ndv,4.)*.84);
        }
        if(k>3.5&&k<4.5) lit*=mix(.027,1.,meter.z);
        if(k>4.5&&k<5.5) lit*=mix(.06,1.,meter.w);
        if(k>=10.&&k<20.) lit*=mix(.024,1.,step(k-9.,count+.02));
        if(k>=20.&&k<30.) lit*=mix(.035,1.,step(k-19.,meter.x*8.+.65));
        if(k>=30.&&k<40.) lit*=mix(.03,1.,step(k-29.,meter.y+.01));
        if(k>39.){
          float flow=sin(P.z*.042+t*17.);
          lit*=.56+.3*flow+.31*meter.w;
          if(k==42.)lit=mix(lit,vec3(1.8,1.21,.23)*(.79+.49*flow),meter.z);
        }
        outRGB=lit;
      }
      gl_FragColor=vec4(outRGB,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`;
  const fieldMaterials = new Map();
  function coating(id, fine, equipment = false, lamp) {
    const key = id + (fine ? 100 : 0) + (equipment ? 200 : 0);
    if (fieldMaterials.has(key)) return fieldMaterials.get(key);
    const color = new T.Color(lamp ?? (id === 4 ? 0xb654ff : id === 5 ? 0x2cf7ab : id === 8 ? 0xffae31 : 0xff5627));
    const result = new T.ShaderMaterial({
      defines: { ...(fine ? { CLOSE: 1 } : {}), ...(equipment ? { EQUIPMENT: 1 } : {}) },
      vertexShader: vertex,
      fragmentShader: fragment,
      fog: true,
      uniforms: {
        ...T.UniformsUtils.clone(T.UniformsLib.fog),
        phase: { value: new T.Vector4(0, 0, 0, 0) },
        meter: { value: new T.Vector4(1, 0, 0, 0) },
        hot: { value: color },
        variant: { value: id },
        weather: { value: (worn ??= surfaces()) },
        marks: { value: (decals ??= stencils()) },
      },
    });
    fieldMaterials.set(key, result);
    return result;
  }
  // Die kleineren Geräte kommen aus dem metrischen Baukasten in models.js.
  // Für deren vorhandene Attribute genügt eine zweite Variante desselben Lackes.
  M.weaponFinish = (id, fine, lamp) => coating(id, fine, true, lamp);
  const mat = (c, m, r, k = 0) => [new T.Color(c), m, r, k];
  const light = (c, k = 1) => mat(c, 0, 0, k);
  const black = mat(0x11141a, 0.51, 0.42),
    rubber = mat(0x222127, 0.07, 0.84),
    wrap = mat(0x413e3d, 0.06, 0.81);
  const iron = mat(0x38434d, 0.68, 0.38),
    steel = mat(0x7e8a95, 0.85, 0.36),
    edge = mat(0xb7c1c5, 0.87, 0.22);
  const bronze = mat(0x9f5128, 0.66, 0.31),
    brass = mat(0xd28c40, 0.73, 0.29),
    ivory = mat(0xdad2b9, 0.29, 0.54);
  const dark = mat(0x202939, 0.79, 0.27),
    orange = mat(0xde5517, 0.31, 0.43);
  const gold = mat(0xfdac27, 0.32, 0.46),
    red = mat(0xaf3020, 0.48, 0.41);
  const purple = mat(0x714a99, 0.33, 0.36),
    violet = light(0xb85cff),
    white = light(0xffefcf);
  const sage = mat(0x527561, 0.4, 0.48),
    sea = mat(0x20645e, 0.62, 0.41),
    mint = light(0x39ffa0);
  const cherry = light(0xff4122),
    yellow = light(0xffa62c);
  const stamp = mat(0xffffff, 0, 0.5, -1);

  // Profile entlang u ergeben durchgehende Gussteile. Auch Schrauben, Litzen
  // und Schriftfelder werden vor dem ersten Bild in den Gelenkpuffer gesetzt.
  class Parts {
    constructor(fine) {
      this.fine = fine;
      this.pos = [];
      this.norm = [];
      this.color = [];
      this.coat = [];
      this.uv = [];
      this.indices = [];
    }
    vertex(p, n, m, w = 0, uv = null) {
      const [t, metal, rough, k] = m;
      this.pos.push(p.x, p.y, p.z);
      this.norm.push(n.x, n.y, n.z);
      this.color.push(t.r, t.g, t.b);
      this.coat.push(metal, rough, w, k);
      if (uv) this.uv.push(...uv);
      else {
        const x = Math.abs(n.x),
          y = Math.abs(n.y),
          z = Math.abs(n.z);
        if (z > x && z > y) this.uv.push(p.x * 0.00476, p.y * 0.00476);
        else this.uv.push(p.z * 0.00476, (x > y ? p.y : p.x) * 0.00476);
      }
    }
    polygon(m, points, wear = 0, normals = null, uv = null) {
      const [a, b, c] = points;
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      const index = this.pos.length / 3;
      for (let i = 0; i < points.length; ++i) {
        this.vertex(points[i], normals ? normals[i] : n, m, Array.isArray(wear) ? wear[i] : wear, uv?.[i]);
        if (i >= 2) this.indices.push(index, index + i - 1, index + i);
      }
    }
    shape(m, rings) {
      const loop = [
        [-0.33, -0.5],
        [0.33, -0.5],
        [0.5, -0.32],
        [0.5, 0.32],
        [0.33, 0.5],
        [-0.33, 0.5],
        [-0.5, 0.32],
        [-0.5, -0.32],
      ];
      const section = rings.map(([u, x, y, w, h, roll = 0]) => {
        const co = Math.cos(roll),
          sn = Math.sin(roll);
        return loop.map(([a, b]) => pt(x + a * w * co - b * h * sn, y + a * w * sn + b * h * co, u));
      });
      this.polygon(m, section[0], 0.2);
      for (let i = 1; i < section.length; i++) {
        const a = section[i - 1],
          b = section[i];
        const end = (i === 1 || i === section.length - 1) && rings.length > 3;
        for (let j = 0; j < 8; j++) {
          const q = (j + 1) % 8;
          this.polygon(m, [a[j], b[j], b[q], a[q]], end ? 0.69 : j % 2 ? 0.46 : 0.055);
        }
      }
      this.polygon(m, section.at(-1).slice().reverse(), 0.18);
    }
    plate(m, x, y, u, w, h, d, roll = 0) {
      const a = u - d / 2,
        b = u + d / 2,
        lip = Math.min(d * 0.16, Math.min(w, h) * 0.16);
      if (!this.fine || Math.min(w, h, d) < 6) {
        this.shape(m, [
          [a, x, y, w, h, roll],
          [b, x, y, w, h, roll],
        ]);
      } else
        this.shape(m, [
          [a, x, y, w * 0.88, h * 0.88, roll],
          [a + lip, x, y, w, h, roll],
          [b - lip, x, y, w, h, roll],
          [b, x, y, w * 0.88, h * 0.88, roll],
        ]);
    }
    // Drehteil mit frei definiertem axialem Schnitt, einschliesslich Hohlraum.
    lathe(m, x, y, seq, n = this.fine ? 28 : 12) {
      if (!this.fine) n = Math.min(8, n);
      for (let j = 1; j < seq.length; ++j) {
        const [u0, r0] = seq[j - 1],
          [u1, r1] = seq[j];
        const normal = (a) => new T.Vector3(Math.cos(a) * (u1 - u0), Math.sin(a) * (u1 - u0), r1 - r0).normalize();
        const point = (a, u, r) => pt(x + r * Math.cos(a), y + r * Math.sin(a), u);
        const same = Math.abs(u1 - u0) < 0.01;
        const wear = !same && r0 !== r1 ? 0.66 : same ? 0.21 : 0.079;
        for (let i = 0; i < n; i++) {
          const a = (TAU * i) / n,
            b = (TAU * (i + 1)) / n;
          const pts = [point(a, u0, r0), point(a, u1, r1), point(b, u1, r1), point(b, u0, r0)];
          const na = normal(a),
            nb = normal(b);
          if (!r0) this.polygon(m, [pts[0], pts[1], pts[2]], wear, [na, na, nb]);
          else if (!r1) this.polygon(m, [pts[0], pts[1], pts[3]], wear, [na, na, nb]);
          else this.polygon(m, pts, wear, [na, na, nb, nb]);
        }
      }
    }
    tube(m, x, y, u0, u1, r, hole = 0, n = this.fine ? 24 : 10) {
      let f = Math.min(4, r * 0.16, (u1 - u0) * 0.23, (r - hole) * 0.5);
      if (!this.fine || u1 - u0 < 7) f = 0;
      if (this.fine && r < 40) n = Math.min(n, 14);
      const seq = f
        ? [
            [u0, hole],
            [u0, r - f],
            [u0 + f, r],
            [u1 - f, r],
            [u1, r - f],
            [u1, hole],
          ]
        : [
            [u0, hole],
            [u0, r],
            [u1, r],
            [u1, hole],
          ];
      if (hole && this.fine) seq.push([u0, hole]);
      this.lathe(m, x, y, seq, n);
    }
    // Eine gebogene Aussenplatte mit offenem Querschnitt. Die Laibung ist
    // abgedunkelt, an den Schnittflächen kommt das Grundmetall zum Vorschein.
    arch(m, x, y, u0, u1, r0, r1, start, end, thickness) {
      const n = Math.max(2, Math.ceil((end - start) * (this.fine ? 5 : 2.6)));
      const p = (a, u, r) => pt(x + Math.cos(a) * r, y + Math.sin(a) * r, u);
      const line = (a) => [p(a, u0, r0), p(a, u1, r1), p(a, u1, r1 - thickness), p(a, u0, r0 - thickness)];
      const first = line(start);
      this.polygon(steel, first.slice().reverse(), 0.66);
      for (let i = 0; i < n; i++) {
        const a = line(start + (i * (end - start)) / n),
          b = line(start + ((i + 1) * (end - start)) / n);
        for (let j = 0; j < 4; ++j) {
          const k = (j + 1) % 4;
          this.polygon([m, steel, iron, steel][j], [a[j], a[k], b[k], b[j]], j % 2 ? 0.6 : 0.13);
        }
      }
      this.polygon(steel, line(end), 0.66);
    }
    pipe(m, points, r, n = 0, sides = this.fine ? 8 : 5) {
      const pts = points.map((args) => pt(...args));
      if (!this.fine) {
        sides = 4;
        n = Math.max(2, points.length - 1);
      }
      const curve = new T.CatmullRomCurve3(pts);
      const source = new T.TubeGeometry(curve, n || Math.max(2, (pts.length - 1) * (this.fine ? 4 : 2)), r, sides);
      const a = source.attributes,
        start = this.pos.length / 3,
        p = new T.Vector3(),
        nor = new T.Vector3();
      for (let j = 0; j < a.position.count; j++) {
        p.fromBufferAttribute(a.position, j);
        nor.fromBufferAttribute(a.normal, j);
        this.vertex(p, nor, m, 0.095, [a.uv.getX(j) * 2, a.uv.getY(j)]);
      }
      for (const i of source.index.array) this.indices.push(i + start);
    }
    spiral(m, u0, u1, x, y, r, turns, line, offset = 0, rise = 0) {
      const pts = [],
        n = Math.ceil(turns * (this.fine ? 17 : 6));
      for (let i = 0; i <= n; ++i) {
        const t = i / n,
          a = offset + TAU * turns * t,
          d = r + rise * Math.sin(t * PI);
        pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d, u0 + (u1 - u0) * t]);
      }
      this.pipe(m, pts, line, n, this.fine ? 7 : 4);
    }
    // Bolzen mit abgesetztem Bund und eingelassener sechseckiger Aufnahme.
    bolt(x, y, u, r, axis = 'x') {
      if (!this.fine) return;
      const s = axis === 'x' ? Math.sign(x) : 1;
      const centers = (z, d, a) =>
        axis === 'x'
          ? pt(x + s * z, y + Math.cos(a) * d, u + Math.sin(a) * d)
          : axis === 'up'
            ? pt(x + Math.cos(a) * d, y + z, u + Math.sin(a) * d)
            : pt(x + Math.cos(a) * d, y + Math.sin(a) * d, u - z);
      const ring = (h, rad, n = 8) => Array.from({ length: n }, (_, i) => centers(h, rad, (TAU * i) / n));
      const f = ring(0, r),
        b = ring(r * 0.29, r * 0.79),
        h = ring(r * 0.34, r * 0.36, 6);
      const reverse = axis === 'x' && s > 0;
      for (let i = 0; i < 8; ++i) {
        const j = (i + 1) % 8,
          face = [f[i], f[j], b[j], b[i]];
        this.polygon(iron, reverse ? face.reverse() : face, 0.66);
      }
      this.polygon(steel, reverse ? b.reverse() : b, 0.26);
      this.polygon(black, reverse ? h.reverse() : h);
    }
    label(index, x, y, u, w, h, axis = 'side') {
      if (!this.fine) return;
      const s = axis === 'side' ? Math.sign(x) : 1;
      const quad = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([a, b]) =>
        axis === 'side'
          ? pt(x, y + (b * h) / 2, u + (s * a * w) / 2)
          : axis === 'top'
            ? pt(x + (a * w) / 2, y, u + (b * h) / 2)
            : pt(x + (a * w) / 2, y + (b * h) / 2, u),
      );
      const v = 1 - index / 8;
      const uv = [
        [0, v],
        [1, v],
        [1, v - 0.125],
        [0, v - 0.125],
      ];
      this.polygon(stamp, quad.reverse(), 0, null, uv.reverse());
    }
    build() {
      if (!this.indices.length) return null;
      const g = new T.BufferGeometry();
      for (const [key, values, n] of [
        ['position', this.pos, 3],
        ['normal', this.norm, 3],
        ['pigment', this.color, 3],
        ['coat', this.coat, 4],
        ['uv', this.uv, 2],
      ])
        g.setAttribute(key, new T.Float32BufferAttribute(values, n));
      g.setIndex(this.indices);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      return g;
    }
  }

  // Der Griff hat eine Sohle, einen gerippten Gummieinsatz und einen eigenen
  // Zeigefingerbügel. Die zweite Hand schliesst sich um den vorderen Stützgriff.
  function handle(b, id, u, trim) {
    const wide = id === 9 ? 1.15 : 1;
    b.shape(rubber, [
      [-98, 0, -154, 68, 52],
      [-82, 0, -104, 86, 161],
      [-34, 0, -89, 92, 239],
      [28, 0, -76, 83, 224],
      [76, 0, -34, 68, 103],
    ]);
    b.plate(iron, 0, -198, -22, 97, 32, 153);
    b.plate(steel, 0, -212, -25, 86, 11, 131);
    b.pipe(
      iron,
      [
        [0, -93, 6],
        [0, -89, 93],
        [0, -74, 139],
        [0, -22, 162],
        [0, 2, 153],
      ],
      12,
      12,
    );
    b.pipe(
      trim,
      [
        [0, 9, 74],
        [0, -45, 78],
        [0, -67, 92],
      ],
      8,
      6,
    );
    b.plate(rubber, 0, -74, u, 87 * wide, 151, 110);
    b.plate(iron, 0, -146, u, 99 * wide, 27, 129);
    if (!b.fine) return;
    pair((s) => {
      for (let i = 0; i < 7; ++i) {
        b.plate(black, s * 43, -41 - i * 18, -3 - i * 3, 7, 8, 87 - i * 2);
        b.plate(black, s * 43 * wide, -53 - i * 12, u, 9, 7, 98);
      }
      b.bolt(s * 44, -168, -14, 8);
      b.bolt(s * 44, -24, -6, 7);
    });
  }
  function gloves(b, support) {
    // Die rechte Hand greift den Pistolengriff. Links stützt der Daumen den
    // Lauf, die gekrümmten Finger greifen bis auf die abgewandte Seite.
    const joint = mat(0x151b22, 0.1, 0.67),
      hide = mat(0x3e3632, 0.065, 0.79),
      guard = mat(0x454d55, 0.49, 0.49);
    const u = support,
      d = support === 360 ? 0 : support === 348 ? 36 : 61;
    // Der Daumen liegt auf der Haltelippe, die übrigen Finger sind im
    // Gegenlicht als einzelne, gepanzerte Glieder um den Griff lesbar.
    const x = -121 - d;
    b.shape(joint, [
      [u - 135, x - 56, -92, 75, 84],
      [u - 98, x - 35, -68, 111, 139],
      [u - 38, x - 10, -55, 108, 158],
      [u + 33, x, -41, 97, 137],
      [u + 81, x + 14, -43, 68, 94],
    ]);
    b.pipe(
      hide,
      [
        [x - 41, -37, u - 107],
        [x - 37, 1, u - 61],
        [x - 19, 26, u - 24],
        [x - 10, 37, u + 9],
        [x + 9, 41, u + 45],
      ],
      28,
      21,
      12,
    );
    b.shape(guard, [
      [u - 94, x - 49, -21, 62, 48],
      [u - 73, x - 53, 2, 61, 61],
      [u - 19, x - 34, 36, 52, 48],
      [u + 7, x - 26, 42, 32, 29],
    ]);
    b.plate(steel, x - 40, 47, u - 13, 34, 11, 31, 0.24);
    for (let j = 0; j < 4; j++) {
      b.plate(black, x - 57, -53 + j * 16, u - 29 + j * 11, 35, 13, 69, -0.24);
      b.plate(iron, x - 63, -49 + j * 16, u - 24 + j * 11, 29, 11, 36, -0.24);
    }
    b.shape(guard, [
      [u - 213, x - 145, -155, 105, 83],
      [u - 154, x - 108, -103, 138, 135],
      [u - 99, x - 77, -53, 114, 129],
      [u - 79, x - 59, -43, 88, 101],
    ]);
    b.pipe(
      black,
      [
        [x - 129, -38, u - 155],
        [x - 111, -25, u - 140],
        [x - 78, -19, u - 126],
        [x - 51, -19, u - 117],
      ],
      12,
    );
    for (const h of [-168, -139]) b.bolt(x - 109, -43, u + h, 9, 'up');
    pair((s) => {
      const u = s < 0 ? support : 0,
        y = s < 0 ? -75 : -96;
      b.shape(joint, [
        [u - 102, s * 82, y - 24, 99, 129, -s * 0.24],
        [u - 45, s * 63, y - 1, 114, 145],
        [u + 50, s * 51, y, 91, 127],
        [u + 81, s * 27, y, 53, 89],
      ]);
      b.shape(guard, [
        [u - 77, s * 107, y - 17, 42, 79],
        [u - 48, s * 114, y, 41, 126],
        [u + 32, s * 97, y + 7, 24, 106],
        [u + 55, s * 89, y + 12, 22, 68],
      ]);
      for (let i = 0; i < 4; i++) {
        const o = y + 49 - i * 31;
        b.pipe(
          hide,
          [
            [s * 81, o, u + 18],
            [s * 59, o + 2, u + 56],
            [s * 26, o, u + 73],
            [-s * 31, o - 5, u + 68],
            [-s * 49, o - 12, u + 41],
          ],
          16 - i * 0.62,
          12,
        );
        b.plate(iron, s * 71, o, u + 39, 34, 25, 39, -s * 0.17);
        b.bolt(s * 88, o, u + 39, 5);
      }
      b.pipe(
        hide,
        [
          [s * 89, y + 20, u - 69],
          [s * 72, y + 53, u - 58],
          [s * 52, y + 73, u - 13],
          [s * 53, y + 89, u + 36],
        ],
        22,
        14,
      );
      b.plate(guard, s * 61, y + 76, u + 3, 55, 32, 61, s * 0.34);
      b.shape(wrap, [
        [u - 290, s * 300, -244, 176, 188],
        [u - 198, s * 225, -191, 168, 182],
        [u - 128, s * 151, y - 57, 151, 166],
        [u - 74, s * 92, y - 27, 125, 144],
      ]);
      for (let j = 0; j < 4; j++)
        b.plate(
          j === 1 ? steel : joint,
          s * (136 + 15 * j),
          y - 65 - j * 7,
          u - 103 - 13 * j,
          142,
          163,
          19,
          s * 0.54,
        );
      b.shape(iron, [
        [u - 277, s * 313, -180, 155, 116],
        [u - 210, s * 224, -112, 168, 82],
        [u - 167, s * 199, -104, 163, 58],
        [u - 148, s * 181, -99, 124, 38],
      ]);
      b.plate(brass, s * 187, y + 40, u - 162, 59, 12, 16, s * 0.28);
    });
  }

  // Die Trommel liegt frei. Je ein Verschlussbolzen hebt sich beim Laden
  // aus einer eigenen Aufnahme, der Spannbügel fährt beim Bündeln ein.
  function salvo(b, drum, clamp) {
    const enamel = mat(0xb63121, 0.38, 0.44),
      coal = mat(0x471f20, 0.58, 0.46);
    handle(b, 9, 390, orange);
    b.shape(black, [
      [-215, 0, 12, 155, 84],
      [-105, 0, 34, 236, 137],
      [89, 0, 38, 291, 149],
      [269, 0, 14, 322, 96],
      [452, 0, -36, 244, 85],
      [912, 0, -61, 118, 56],
    ]);
    b.shape(enamel, [
      [-158, 0, 28, 166, 107],
      [-91, 0, 41, 236, 131],
      [164, 0, 15, 313, 87],
      [435, 0, -25, 255, 67],
    ]);
    b.tube(steel, 0, 144, 17, 917, 44);
    b.tube(black, 0, 144, 91, 907, 54);
    // Die bronzene Nabe ist fest. Die sechs Kammern drehen um das Pfotensiegel.
    b.tube(iron, 0, 144, 904, 1031, 53);
    b.tube(enamel, 0, 144, 1013, 1059, 59);
    b.tube(brass, 0, 144, 1057, 1067, 57, 44);
    b.tube(black, 0, 144, 1062, 1068, 44);
    b.tube(gold, 0, 134, 1068, 1074, 18);
    pair((s) => {
      b.tube(gold, s * 21, 150, 1068, 1074, 6);
      b.tube(gold, s * 9, 164, 1068, 1074, 7);
    });
    for (const u of [148, 897]) {
      drum.tube(iron, 0, 144, u, u + 27, 194, 171);
      drum.tube(red, 0, 144, u + 7, u + 20, 200, 189);
    }
    radial(
      6,
      (dx, dy, a, i) => {
        const x = dx * 132,
          y = 144 + dy * 132,
          r = a - PI / 2,
          length = 1030 + (i % 2) * 137;
        drum.tube(black, x, y, 118, length, 56, 42, 18);
        drum.tube(steel, x, y, 139, 535, 59, 52, 18);
        drum.tube(iron, x, y, 453, length - 122, 62, 51, 18);
        drum.tube(enamel, x, y, 308, 423, 65, 57, 18);
        drum.tube(enamel, x, y, length - 126, length - 28, 63, 54, 18);
        drum.tube(steel, x, y, length - 30, length, 59, 40, 18);
        drum.tube(black, x, y, length - 22, length + 8, 51, 40, 18);
        drum.tube(iron, x, y, 86, 131, 64, 44, 18);
        drum.tube(coal, x, y, length - 131, length - 96, 67, 51, 14);
        drum.tube(brass, x, y, length - 102, length - 91, 67, 54, 14);
        drum.tube(light(0xff6c1c, 10 + i), x, y, length - 82, length - 65, 66, 54, 14);
        if (b.fine) {
          const piston = mat(0xe4ad63, 0.82, 0.22, -3);
          drum.plate(piston, dx * 196, 144 + dy * 196, 391, 35, 22, 154, r);
          drum.plate(steel, dx * 189, 144 + dy * 189, 309, 43, 24, 41, r);
          for (let n = 0; n < 3; n++) drum.plate(black, dx * 194, 144 + dy * 194, 745 + n * 28, 56, 17, 14, r);
        }
        drum.tube(bronze, x, y, 72, 89, 52, 36, 18);
        drum.tube(black, x, y, 62, 87, 42, 30, 16);
        drum.tube(light(0xff4216, 10 + i), x, y, 52, 73, 29, 17, 16);
        drum.tube(mat(0xd39951, 0.71, 0.34, -10 - i), x, y, 48, 82, 16);
        drum.plate(coal, dx * 189, 144 + dy * 189, 603, 62, 21, 288, r);
        drum.plate(enamel, dx * 198, 144 + dy * 198, 573, 47, 17, 169, r);
        if (b.fine) {
          drum.tube(edge, x, y, 91, 99, 65, 51, 16);
          drum.tube(brass, x, y, 216, 236, 62, 46, 16);
          drum.tube(black, x, y, 451, 498, 65, 54, 16);
          drum.tube(light(0xff6c21, 10 + i), x, y, 233, 247, 61, 53, 16);
          drum.plate(brass, dx * 180, 144 + dy * 180, 285, 18, 24, 174, r);
          for (let j = 0; j < 5; j++) drum.plate(black, dx * 204, 144 + dy * 204, 512 + 29 * j, 34, 8, 13, r);
          drum.bolt(dx * 210, 144 + dy * 210, 693, 7, 'up');
        }
      },
      PI / 6,
    );
    // Sichtfenster und massive Wangen bleiben unter dem Rohrkranz.
    pair((s) => {
      b.shape(red, [
        [-127, 83 * s, 47, 54, 101],
        [-48, 124 * s, 67, 79, 134],
        [129, 153 * s, 34, 64, 94],
        [235, 172 * s, -9, 50, 63],
        [535, 151 * s, -37, 39, 48],
      ]);
      b.pipe(
        iron,
        [
          [s * 87, 65, -81],
          [s * 156, 65, 47],
          [s * 192, 13, 174],
          [s * 174, -33, 538],
          [s * 118, -47, 820],
        ],
        19,
      );
      clamp.shape(steel, [
        [31, s * 67, 161, 29, 48],
        [49, s * 71, 170, 41, 79],
        [108, s * 82, 145, 44, 76],
        [136, s * 82, 90, 26, 56],
      ]);
      clamp.plate(black, s * 65, 164, 29, 36, 53, 22);
      clamp.plate(light(0xffcb51, 5), s * 65, 164, 16, 18, 37, 6);
      b.plate(iron, s * 138, 61, -29, 38, 64, 83);
      b.bolt(s * 155, 72, -45, 14);
      if (!b.fine) return;
      b.pipe(
        bronze,
        [
          [s * 125, 60, -85],
          [s * 163, 49, 11],
          [s * 179, 11, 143],
          [s * 169, -14, 323],
        ],
        8,
      );
      b.plate(black, s * 137, 50, 49, 14, 55, 117);
      b.label(2, s * 145, 54, 51, 104, 35);
      for (let i = 0; i < 5; i++) b.plate(i % 2 ? gold : rubber, s * 117, 112, -86 + 17 * i, 39, 9, 15, 0.28 * s);
    });
    if (b.fine) {
      pair((s) => {
        b.plate(iron, s * 108, 106, -47, 48, 34, 139, -s * 0.21);
        b.plate(black, s * 108, 124, -41, 37, 19, 104, -s * 0.21);
        for (let j = 0; j < 4; j++) b.plate(steel, s * 108, 133, -74 + 22 * j, 32, 8, 9, -s * 0.21);
        b.plate(iron, s * 141, 67, -34, 18, 76, 141);
        b.plate(black, s * 152, 67, -34, 12, 56, 132);
        b.label(2, s * 159, 67, -34, 119, 33);
        b.bolt(s * 114, 133, -106, 8, 'up');
      });
      b.plate(black, 0, 104, -144, 168, 41, 68);
      b.plate(iron, 0, 119, -149, 151, 19, 56);
      b.label(5, 0, 130, -149, 114, 35, 'top');
      b.pipe(
        brass,
        [
          [-89, 81, -154],
          [-134, 97, -93],
          [-150, 92, 19],
          [-174, 76, 103],
        ],
        6,
      );
    }
    b.plate(iron, 0, 112, -61, 189, 38, 157);
    b.plate(black, 0, 133, -55, 170, 14, 122);
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 25;
      b.plate(steel, x, 141, -79, 21, 10, 53);
      b.plate(light(0xff5d1b, 10 + i), x, 148, -80, 17, 5, 42);
    }
    b.plate(light(0xff2922, 4), 0, 143, -16, 91, 9, 16);
    b.tube(black, 0, 144, -13, 81, 40);
    b.tube(steel, 0, 144, -24, -8, 36, 24);
    b.tube(light(0xff4921, 4), 0, 144, -29, -20, 20);
  }

  // Der Schlitten trägt eine vollständige Granate. Beide oberen Backen
  // haben einen eigenen Drehpunkt an der Zuführung und eine stumpfe Zahnreihe.
  function flak(b, left, right, feed) {
    const oxide = mat(0x83501d, 0.62, 0.46),
      ochre = mat(0xe39416, 0.36, 0.47);
    handle(b, 8, 333, bronze);
    b.shape(black, [
      [-197, 0, 23, 132, 88],
      [-110, 0, 44, 219, 134],
      [110, 0, 42, 284, 162],
      [401, 0, 14, 352, 117],
      [738, 0, -2, 391, 111],
    ]);
    b.tube(iron, 0, 63, 108, 795, 89, 67);
    b.tube(steel, 0, 63, 716, 806, 97, 79);
    b.tube(black, 0, 63, 747, 819, 87, 68);
    b.tube(light(0xff7413, 2), 0, 63, 745, 750, 64);
    b.shape(steel, [
      [-189, 0, 26, 147, 96],
      [-122, 0, 67, 204, 143],
      [28, 0, 85, 225, 148],
      [119, 0, 84, 214, 118],
    ]);
    b.plate(black, 0, 152, -16, 147, 33, 166);
    b.plate(ochre, 0, 169, -1, 121, 17, 105);
    b.plate(iron, 0, 179, 14, 90, 10, 61);
    b.plate(black, 0, 185, 18, 73, 6, 49);
    for (let i = 0; i < 5; i++) b.plate(yellow, (i - 2) * 13, 189, 17, 7, 4, 29);
    pair((s) => {
      const jaw = s < 0 ? left : right;
      b.shape(oxide, [
        [36, s * 126, 45, 66, 126],
        [256, s * 154, 29, 83, 135],
        [608, s * 202, 14, 106, 123],
        [816, s * 239, -2, 81, 114],
      ]);
      b.shape(ochre, [
        [145, s * 136, -9, 63, 67],
        [314, s * 155, -23, 74, 67],
        [711, s * 204, -28, 104, 97],
        [881, s * 241, -34, 67, 74],
      ]);
      b.pipe(
        steel,
        [
          [s * 78, 28, -145],
          [s * 145, 58, 14],
          [s * 156, 26, 260],
          [s * 213, 27, 551],
        ],
        21,
      );
      jaw.shape(iron, [
        [67, s * 105, 106, 43, 67],
        [145, s * 136, 129, 87, 117],
        [445, s * 148, 127, 151, 117],
        [772, s * 192, 114, 184, 126],
        [879, s * 224, 103, 141, 82],
      ]);
      jaw.shape(ochre, [
        [101, s * 117, 146, 65, 64],
        [230, s * 126, 159, 114, 105],
        [626, s * 173, 163, 145, 122],
        [847, s * 225, 165, 111, 109],
        [916, s * 234, 134, 69, 57],
      ]);
      jaw.shape(oxide, [
        [114, s * 125, 107, 77, 32],
        [478, s * 196, 108, 162, 42],
        [867, s * 239, 98, 141, 38],
      ]);
      jaw.plate(black, s * 138, 145, 103, 78, 54, 32);
      jaw.plate(bronze, s * 138, 145, 86, 49, 36, 14);
      jaw.bolt(s * 138, 145, 78, 14, 'back');
      // Fünf auswechselbare Zähne mit abgeschliffener Schneide.
      for (let j = 0; j < 5; ++j) {
        const u = 228 + j * 143,
          x = s * (130 + 22 * j),
          y = 206 + j * 5,
          h = 63 + j * 8;
        jaw.shape(black, [
          [u - 49, x, y - 12, 100, 27],
          [u + 3, x, y + 8, 105, 63],
          [u + 60, x, y - 5, 107, 47],
        ]);
        jaw.shape(j % 2 ? gold : ochre, [
          [u - 34, x, y + 1, 99, 23],
          [u + 19, x, y + h * 0.44, 94, h],
          [u + 58, x, y + 7, 93, 34],
        ]);
        jaw.shape(steel, [
          [u + 1, x, y + h * 0.71, 98, 18],
          [u + 19, x, y + h, 96, 19],
          [u + 34, x, y + h * 0.67, 96, 15],
        ]);
        if (b.fine) {
          jaw.plate(black, x + s * 55, y - 23, u, 22, 49, 71);
          jaw.plate(iron, x + s * 66, y - 23, u, 7, 39, 59);
          jaw.bolt(x + s * 70, y - 22, u, 11);
        }
      }
      b.plate(iron, s * 127, 74, -1, 26, 91, 160);
      b.plate(black, s * 146, 83, 16, 19, 70, 130);
      for (let n = 0; n < 4; n++) b.plate(ochre, s * 156, 80, -33 + 26 * n, 15, 55, 13);
      jaw.pipe(
        yellow,
        [
          [s * 78, 164, 242],
          [s * 78, 173, 415],
          [s * 92, 162, 606],
          [s * 132, 180, 811],
        ],
        8,
      );
    });
    pair((s) => {
      const jaw = s < 0 ? left : right;
      // Paarige, geschlitzte Rückholer sind an den Backen verschraubt.
      const slide = mat(0xccd6df, 0.87, 0.23, -3);
      jaw.tube(black, s * 134, 178, 135, 321, 24);
      jaw.tube(steel, s * 134, 178, 119, 155, 26);
      jaw.tube(slide, s * 134, 178, 96, 141, 17);
      jaw.tube(bronze, s * 134, 178, 79, 104, 15);
      jaw.tube(yellow, s * 134, 178, 76, 80, 10);
      if (b.fine)
        for (let n = 0; n < 6; n++)
          jaw.tube(n === 1 ? gold : iron, s * 134, 178, 162 + n * 24, 174 + n * 24, 26, 17);
    });
    // Die linke Führung greift unter den Rollboden und zieht die Hülse ein.
    b.pipe(
      iron,
      [
        [-109, 43, -59],
        [-205, 62, -75],
        [-260, 80, -24],
        [-261, 65, 184],
        [-181, 56, 245],
      ],
      21,
    );
    feed.plate(black, -228, 83, 62, 152, 44, 243);
    feed.tube(oxide, -225, 143, -65, 222, 63);
    feed.tube(brass, -225, 143, -54, 173, 57);
    feed.tube(iron, -225, 143, -76, -58, 68);
    feed.tube(steel, -225, 143, -82, -71, 52);
    feed.tube(bronze, -225, 143, -88, -80, 24);
    feed.tube(yellow, -225, 143, -91, -84, 13);
    feed.tube(red, -225, 143, 134, 196, 61);
    feed.tube(black, -225, 143, 39, 76, 67, 58);
    radial(6, (x, y, a, i) => feed.plate(i % 2 ? ochre : ivory, -225 + 67 * x, 143 + 67 * y, 57, 7, 27, 34, a));
    feed.lathe(steel, -225, 143, [
      [193, 58],
      [207, 57],
      [255, 40],
      [267, 20],
      [268, 0],
    ]);
    if (b.fine) {
      for (const base of [-54, 33, 163]) feed.tube(bronze, -225, 143, base, base + 10, 62, 53);
      for (let j = 0; j < 10; j++) {
        const a = (TAU * j) / 10;
        feed.bolt(-225 + Math.cos(a) * 39, 143 + Math.sin(a) * 39, -83, 5, 'back');
      }
      b.plate(iron, 0, 146, -86, 156, 23, 91);
      b.plate(black, 0, 159, -84, 134, 11, 72);
      b.label(6, 0, 165, -84, 117, 38, 'top');
      pair((s) => {
        for (let j = 0; j < 5; j++) b.plate(j % 2 ? gold : black, s * 81, 144, -125 + j * 27, 29, 16, 19, s * 0.1);
        b.bolt(s * 68, 147, -118, 9, 'up');
        b.pipe(
          black,
          [
            [s * 51, 103, -154],
            [s * 114, 114, -86],
            [s * 124, 121, 39],
            [s * 149, 115, 89],
          ],
          13,
        );
      });
    }
    for (const z of [-23, 94]) feed.arch(iron, -225, 143, z, z + 19, 73, 73, 2.25, 6.86, 12);
  }

  // Versetzte Porzellanschienen. Zwischen den beiden offenen Feldleitern
  // schwebt eine linsenförmige Zelle ohne durchgehenden Lauf oder obere Brücke.
  function shock(b, left, right, rotor) {
    const pearl = mat(0xb7c6d5, 0.56, 0.28),
      ink = mat(0x282039, 0.6, 0.32);
    handle(b, 4, 360, purple);
    b.shape(ink, [
      [-173, 0, 31, 109, 76],
      [-95, 0, 53, 159, 113],
      [156, 0, 42, 178, 117],
      [356, 0, 22, 125, 96],
      [441, 0, 23, 113, 64],
    ]);
    b.shape(steel, [
      [-141, 0, 54, 131, 79],
      [-59, 0, 86, 149, 87],
      [144, 0, 89, 136, 73],
      [248, 0, 69, 75, 62],
    ]);
    b.tube(iron, 0, 99, -82, 295, 48);
    b.tube(black, 0, 99, 185, 341, 55);
    b.tube(steel, 0, 99, 322, 362, 57, 42);
    b.tube(violet, 0, 99, 344, 368, 39);
    b.tube(ink, 0, 99, -151, -74, 48);
    b.tube(pearl, 0, 99, -141, -82, 50, 38);
    b.tube(black, 0, 99, -161, -145, 37);
    b.tube(violet, 0, 99, -165, -159, 27, 18);
    b.tube(iron, 0, 99, -169, -165, 13);
    for (let j = 0; j < 6; j++) {
      const u = -66 + 34 * j;
      b.arch(iron, 0, 97, u, u + 22, 58, 61, 0.13, 3.05, 12);
      b.arch(violet, 0, 97, u + 22, u + 29, 60, 60, 0.42, 2.77, 6);
    }
    pair((s) => {
      const rail = s < 0 ? left : right,
        end = s < 0 ? 1344 : 1134;
      b.shape(purple, [
        [-148, s * 68, 58, 26, 65],
        [-99, s * 79, 64, 47, 111],
        [146, s * 96, 69, 54, 108],
        [288, s * 88, 49, 52, 54],
      ]);
      b.plate(iron, s * 83, 87, 116, 47, 47, 179);
      rail.shape(ink, [
        [29, s * 78, 58, 58, 102],
        [183, s * 103, 78, 79, 132],
        [362, s * 123, 99, 70, 91],
        [736, s * 117, 121, 52, 85],
        [end - 69, s * 103, 198, 49, 66],
        [end, s * 99, 221, 37, 38],
      ]);
      rail.shape(pearl, [
        [87, s * 90, 103, 49, 49],
        [232, s * 111, 136, 75, 81],
        [423, s * 126, 153, 68, 74],
        [606, s * 130, 137, 41, 36],
        [end - 147, s * 103, 206, 38, 38],
        [end, s * 97, 239, 42, 49],
      ]);
      rail.shape(purple, [
        [136, s * 127, 67, 31, 82],
        [241, s * 149, 111, 38, 85],
        [437, s * 158, 137, 31, 63],
        [571, s * 147, 116, 24, 32],
      ]);
      rail.shape(steel, [
        [end - 246, s * 110, 178, 44, 55],
        [end - 153, s * 106, 195, 60, 61],
        [end - 44, s * 95, 221, 67, 69],
        [end + 29, s * 91, 261, 29, 41],
      ]);
      rail.shape(pearl, [
        [end - 167, s * 105, 221, 51, 37],
        [end - 111, s * 105, 240, 62, 55],
        [end - 4, s * 94, 284, 57, 73],
        [end + 46, s * 90, 301, 22, 19],
      ]);
      rail.pipe(
        black,
        [
          [s * 65, 111, 144],
          [s * 83, 147, 311],
          [s * 83, 148, 605],
          [s * 80, 177, end - 189],
          [s * 62, 218, end],
        ],
        17,
      );
      rail.pipe(
        violet,
        [
          [s * 57, 127, 158],
          [s * 72, 159, 347],
          [s * 74, 162, 583],
          [s * 74, 194, end - 166],
          [s * 54, 229, end],
        ],
        9,
        28,
      );
      rail.pipe(
        white,
        [
          [s * 72, 161, 419],
          [s * 74, 166, 650],
          [s * 70, 198, end - 143],
          [s * 52, 232, end - 5],
        ],
        3,
        19,
      );
      b.pipe(
        steel,
        [
          [s * 58, 34, -104],
          [s * 82, 17, -34],
          [s * 92, 29, 208],
          [s * 106, 22, 347],
        ],
        12,
      );
      if (!b.fine) return;
      rail.plate(black, s * 124, 175, 282, 58, 13, 110);
      for (let i = 0; i < 5; i++) rail.plate(steel, s * 125, 182, 246 + 19 * i, 51, 8, 8);
      for (const u of [224, 363, 456]) rail.bolt(s * 169, 118, u, 9);
      rail.plate(ink, s * 110, 121, 146, 57, 57, 23);
      rail.plate(violet, s * 110, 123, 133, 31, 15, 7);
      rail.plate(black, s * 156, 107, 315, 9, 38, 158);
      rail.plate(ink, s * 175, 116, 315, 15, 57, 175);
      rail.label(0, s * 183, 117, 315, 139, 36);
      b.shape(iron, [
        [-124, s * 85, 85, 53, 49],
        [-60, s * 99, 97, 56, 64],
        [38, s * 105, 97, 56, 61],
        [133, s * 114, 88, 43, 38],
      ]);
      b.plate(ink, s * 114, 105, -11, 39, 57, 145);
      for (let j = 0; j < 5; j++)
        b.plate(j === 3 ? violet : steel, s * 119, 119, -55 + 23 * j, 42, 42, 9, -s * 0.21);
      b.tube(bronze, s * 78, 69, -144, -53, 29);
      b.tube(black, s * 78, 69, -148, -128, 25);
      b.tube(violet, s * 78, 69, -151, -143, 16);
      rail.plate(ink, s * 118, 169, 219, 61, 24, 77);
      rail.plate(violet, s * 118, 182, 218, 13, 7, 63);
      b.bolt(s * 113, 136, -82, 10, 'up');
      for (let i = 0; i < 4; i++) {
        const u = end - 118 + i * 26,
          y = 238 + i * 11;
        rail.plate(ink, s * 108, y, u, 65, 21, 12);
      }
    });
    b.lathe(light(0xc070ff, 2), 0, 149, [
      [480, 0],
      [497, 32],
      [541, 55],
      [584, 60],
      [620, 56],
      [669, 28],
      [716, 0],
    ]);
    // Offener Induktionskäfig um das frei schwebende Plasma.
    radial(3, (x, y, a, i) => {
      rotor.arch(pearl, 0, 149, 532, 564, 79, 84, a - 0.52, a + 0.52, 9);
      rotor.arch(purple, 0, 149, 576, 615, 85, 74, a - 0.44, a + 0.44, 12);
      rotor.arch(violet, 0, 149, 566, 574, 87, 86, a - 0.36, a + 0.36, 9);
      rotor.plate(ink, 79 * x, 149 + 79 * y, 558, 23, 25, 92, a);
      rotor.plate(white, 91 * x, 149 + 91 * y, 559, 5, 9, 64, a);
      if (b.fine)
        rotor.pipe(
          brass,
          [
            [64 * x, 149 + 64 * y, 495],
            [88 * x, 149 + 88 * y, 539],
            [90 * x, 149 + 90 * y, 558],
          ],
          5,
        );
    });
    b.tube(white, 0, 149, 559, 565, 61, 55);
    b.arch(steel, 0, 149, 563, 589, 73, 73, 0.75, 2.37, 9);
    b.arch(steel, 0, 149, 563, 589, 73, 73, 3.9, 5.52, 9);
    b.pipe(
      light(0xf5b5ff, 45),
      [
        [0, 99, 348],
        [0, 113, 405],
        [0, 131, 466],
        [0, 149, 521],
      ],
      4,
      15,
    );
  }

  // Der hohe Induktionsring sitzt links neben dem kurzen Auslass. Seine
  // zwei getrennt gelagerten Stromabnehmer zeigen eingehende Verbindungen.
  function link(b, left, right, pulse) {
    const oxide = mat(0x246058, 0.49, 0.33),
      copper = mat(0xb66a35, 0.79, 0.28);
    handle(b, 5, 348, sea);
    b.shape(black, [
      [-177, 0, 15, 133, 68],
      [-126, 0, 39, 207, 111],
      [116, 0, 36, 224, 127],
      [506, 0, 24, 233, 121],
      [795, 0, 49, 141, 88],
    ]);
    b.tube(iron, 0, 65, -41, 793, 89);
    b.tube(oxide, 0, 65, -73, 335, 95);
    b.tube(black, 0, 65, 214, 753, 93);
    b.tube(brass, 0, 65, 689, 772, 99, 79);
    b.tube(iron, 0, 65, 757, 901, 84, 59);
    b.tube(mint, 0, 65, 844, 869, 87, 65);
    b.tube(black, 0, 65, 890, 933, 91, 67);
    b.tube(steel, 0, 65, 896, 915, 93, 86);
    b.tube(white, 0, 65, 877, 885, 62, 54);
    b.tube(bronze, 0, 65, -127, -45, 103);
    b.tube(iron, 0, 65, -156, -109, 86);
    b.tube(black, 0, 65, -171, -131, 68);
    b.tube(mint, 0, 65, -177, -164, 42, 31);
    b.tube(steel, 0, 65, -180, -164, 28);
    const x = -49,
      y = 267,
      u = 412;
    pulse.lathe(light(0x65ffe0, 2), x, y, [
      [364, 0],
      [380, 24],
      [407, 33],
      [451, 28],
      [510, 0],
    ]);
    pulse.tube(white, x, y, 393, 399, 35, 30, 16);
    if (b.fine) {
      for (const z of [-51, 13, 160, 218]) {
        b.arch(iron, 0, 65, z, z + 22, 103, 103, 1.7, 3, 13);
        b.arch(steel, 0, 65, z + 14, z + 20, 104, 104, 1.7, 3, 8);
      }
      b.plate(black, -44, 151, 83, 71, 32, 171, 0.33);
      b.plate(oxide, -45, 169, 83, 59, 18, 154, 0.33);
      for (let j = 0; j < 5; j++) b.plate(j === 0 ? mint : iron, -47, 177, 27 + j * 27, 49, 12, 15, 0.33);
      b.tube(iron, 63, 150, -76, -58, 65);
      b.tube(iron, 63, 150, 204, 226, 65);
      b.plate(iron, 63, 204, 99, 102, 37, 217);
      b.pipe(
        brass,
        [
          [-101, 79, -93],
          [-135, 96, 2],
          [-148, 114, 165],
          [-178, 155, 307],
          [-181, 194, 343],
        ],
        7,
      );
    }
    // Jede Hälfte besitzt einen eigenen Stecker und ein flexibles Kabel.
    pair((s) => {
      const jaw = s < 0 ? left : right,
        px = x + 132 * s;
      jaw.pipe(
        iron,
        [
          [px, y + 26, u - 88],
          [px + s * 32, y + 48, u - 116],
          [px + s * 24, y + 92, u - 87],
          [px, y + 71, u - 71],
        ],
        9,
      );
      jaw.tube(edge, px, y + 69, u - 94, u - 60, 19, 12);
      jaw.tube(light(0x7affdc, s < 0 ? 30 : 31), px, y + 69, u - 103, u - 85, 12);
    });
    b.tube(black, x, y, u - 23, u + 48, 170, 119, 44);
    b.tube(copper, x, y, u - 35, u - 15, 166, 121, 44);
    b.tube(iron, x, y, u - 42, u - 31, 174, 148, 44);
    b.tube(mint, x, y, u - 45, u - 35, 146, 131, 44);
    b.tube(steel, x, y, u - 49, u - 27, 131, 117, 44);
    b.tube(mint, x, y, u - 22, u + 32, 122, 113, 44);
    b.tube(bronze, x, y, u + 44, u + 65, 167, 124, 40);
    radial(6, (c, s, a, i) => {
      b.arch(i % 2 ? steel : copper, x, y, u - 36, u + 31, 116, 108, a - 0.31, a + 0.31, 12);
      b.arch(light(0x44ffbd, 42), x, y, u - 45, u - 35, 115, 112, a - 0.246, a + 0.246, 7);
    });
    radial(
      12,
      (c, s, a, i) => {
        const start = a - 0.199,
          end = a + 0.199;
        b.arch(i % 3 ? oxide : brass, x, y, u - 29, u + 57, i % 3 ? 183 : 191, 181, start, end, 21);
        if (!b.fine) return;
        b.plate(iron, x + 164 * c, y + 164 * s, u - 42, 38, 35, 22, a);
        b.bolt(x + 165 * c, y + 165 * s, u - 57, 10, 'back');
        b.arch(i % 3 ? mint : brass, x, y, u - 26, u - 11, 185, 188, start + 0.043, end - 0.043, 8);
      },
      PI / 12,
    );
    pair((s) => {
      const jaw = s < 0 ? left : right,
        px = x + 132 * s;
      jaw.shape(brass, [
        [u - 95, px, y, 23, 27],
        [u - 76, px, y, 35, 49],
        [u - 49, px, y, 52, 62],
        [u - 28, px, y, 38, 49],
      ]);
      jaw.plate(copper, px + s * 3, y + 34, u - 76, 24, 83, 24, -s * 0.135);
      jaw.plate(iron, px + s * 6, y + 72, u - 77, 37, 38, 41);
      jaw.plate(light(0xffd950, s < 0 ? 30 : 31), px + s * 7, y + 74, u - 101, 24, 24, 13);
      jaw.tube(black, px, y, u - 113, u - 83, 21);
      jaw.tube(steel, px, y, u - 122, u - 106, 15);
      b.shape(oxide, [
        [44, s * 78, 46, 92, 101],
        [167, s * 115, 69, 111, 97],
        [413, s * 131, 74, 77, 97],
        [585, s * 104, 53, 66, 88],
        [740, s * 92, 52, 63, 71],
      ]);
      b.pipe(
        iron,
        [
          [s * 66, 55, -71],
          [s * 127, 99, 46],
          [s * 145, 107, 211],
          [x + 149 * s, 132, 291],
          [x + 150 * s, 201, 393],
        ],
        26,
      );
      b.pipe(
        copper,
        [
          [s * 69, 67, -85],
          [s * 118, 119, 57],
          [s * 137, 128, 218],
          [x + 133 * s, 157, 275],
          [x + 134 * s, 204, 388],
        ],
        14,
      );
      b.pipe(
        light(0x3df7ba, 42),
        [
          [s * 75, 74, -86],
          [s * 112, 133, 77],
          [s * 134, 141, 221],
          [x + 129 * s, 171, 276],
          [x + 126 * s, 199, 385],
        ],
        8,
      );
      b.pipe(
        black,
        [
          [x + 169 * s, 219, 416],
          [x + 179 * s, 183, 462],
          [s * 145, 137, 587],
          [s * 119, 124, 705],
          [s * 73, 112, 825],
        ],
        22,
      );
      b.pipe(
        light(0x58ffc2, 42),
        [
          [x + 174 * s, 222, 410],
          [x + 180 * s, 193, 458],
          [s * 149, 158, 587],
          [s * 126, 141, 702],
          [s * 79, 127, 821],
        ],
        11,
      );
      if (!b.fine) return;
      b.plate(black, s * 134, 65, 92, 22, 71, 174);
      b.label(1, s * 147, 67, 86, 132, 39);
      for (let j = 0; j < 5; j++) b.plate(brass, s * 113, 137, 37 + 28 * j, 64, 19, 11);
    });
    b.tube(black, 63, 150, -125, 252, 58);
    b.tube(bronze, 63, 150, -81, 206, 61);
    b.tube(mint, 63, 150, -107, -54, 59);
    b.tube(steel, 63, 150, -132, -112, 54, 36);
    b.tube(light(0xffcb5b, 4), 63, 150, -143, -117, 31);
    b.plate(black, 63, 216, 109, 82, 33, 201);
    for (let j = 0; j < 6; j++) b.plate(light(0x58efaf, 42), 63, 232, 34 + 28 * j, 67, 9, 17);
    b.plate(iron, 0, 138, -46, 81, 47, 101);
    b.plate(black, 0, 165, -56, 76, 14, 78);
    pair((s) => b.plate(light(0xffdc6f, s < 0 ? 30 : 31), s * 17, 174, -56, 25, 9, 47));
  }

  function flash(id) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'),
      glow = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(0.14, '#ffffffde');
    glow.addColorStop(0.44, '#ffffff47');
    glow.addColorStop(1, '#ffffff00');
    g.fillStyle = glow;
    g.fillRect(0, 0, 128, 128);
    g.translate(64, 64);
    // Der Schockring und die geteilten Bögen der Fusion Link entstehen
    // einmalig in der gemeinsam genutzten Textur, auch bei niedriger Qualität.
    if (id === 4 || id === 5) {
      const arcs = id === 4 ? 1 : 3;
      radial(arcs, (_, __, a) => {
        g.beginPath();
        g.arc(0, 0, id === 4 ? 29 : 36, a, a + TAU / arcs - (arcs > 1 ? 0.51 : 0));
        g.lineWidth = id === 4 ? 2 : 5;
        g.strokeStyle = '#ffffffcc';
        g.stroke();
      });
    }
    radial(id === 9 ? 11 : id === 8 ? 9 : id === 5 ? 3 : 4, (_, __, a, i) => {
      g.save();
      g.rotate(a + 0.17);
      const ray = g.createLinearGradient(0, 0, 62, 0);
      ray.addColorStop(0, '#ffffff');
      ray.addColorStop(0.46, '#ffffffbc');
      ray.addColorStop(1, '#ffffff00');
      g.fillStyle = ray;
      const width = id === 9 ? 11 : id === 8 ? 4 : 6;
      g.beginPath();
      g.moveTo(0, -width);
      g.lineTo(i % 2 ? 39 : 61, 0);
      g.lineTo(0, width);
      g.fill();
      g.restore();
    });
    return new T.SpriteMaterial({
      color: id === 4 ? 0xf0aaff : id === 5 ? 0x55ffab : 0xff8a3d,
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
  }

  const stocks = { 4: 360, 5: 348, 8: 333, 9: 390 };
  const poses = {
    4: [0.333, -0.404, -0.655, -0.037, 0.167, -0.092],
    5: [0.415, -0.527, -0.658, -0.012, 0.218, -0.048],
    8: [0.42, -0.443, -0.719, -0.031, 0.189, -0.134],
    9: [0.403, -0.457, -0.821, -0.012, 0.225, -0.117],
  };
  const tips = { 4: [0, 232, 1244], 5: [0, 65, 936], 8: [0, 73, 890], 9: [0, 144, 1186] };
  function make(id, fine) {
    const pieces = Array.from({ length: 4 }, () => new Parts(fine)),
      hand = new Parts(true);
    ({ 4: shock, 5: link, 8: flak, 9: salvo })[id](...pieces);
    if (fine) gloves(hand, stocks[id]);
    const geometry = [...pieces, hand].map((part) => part.build());
    const bounds = geometry[0].boundingBox.clone();
    for (const g of geometry.slice(1, 4)) if (g) bounds.union(g.boundingBox);
    bounds.min.multiplyScalar(0.001);
    bounds.max.multiplyScalar(0.001);
    return { geometry, bounds, flash: flash(id), halo: fine ? bloom(id) : null };
  }
  M.heroWeapon = (id, fine) => {
    const key = id + (fine ? 100 : 0);
    if (!all.has(key)) all.set(key, make(id, fine));
    const { geometry, bounds, flash, halo } = all.get(key),
      material = coating(id, fine);
    const root = new T.Group(),
      frame = new T.Group();
    root.add(frame);
    frame.scale.setScalar(0.001);
    const state = new T.Vector4(),
      readout = new T.Vector4(1, 0, 0, 0);
    const apply = () => {
      material.uniforms.phase.value = state;
      material.uniforms.meter.value = readout;
      material.uniformsNeedUpdate = true;
    };
    const pieces = geometry.map((g, j) => {
      if (!g) return null;
      const mesh = new T.Mesh(g, material);
      mesh.onBeforeRender = apply;
      mesh.name = ['Gehäuse', 'Antrieb', 'Gegenlager', 'Zuführung', 'Handschuhe'][j];
      frame.add(mesh);
      return mesh;
    });
    const [, left, right, feed, hand] = pieces;
    if (hand) hand.visible = false;
    if (id === 5) feed.visible = false;
    if (halo) {
      const local = new T.Mesh(halo.geometry, halo.material);
      local.onBeforeRender = () => {
        halo.material.uniforms.phase.value = state;
        halo.material.uniformsNeedUpdate = true;
      };
      frame.add(local);
    }
    const flare = new T.Sprite(flash);
    flare.visible = false;
    flare.position.copy(pt(...tips[id]));
    frame.add(flare);
    let rotation = 0;
    root.userData = { side: 1, bounds, muzzle: flare };
    root.userData.pose = (s = 1) => {
      const [x, y, z, rx, ry, rz] = poses[id];
      return { x: x * s, y, z, rx, ry: ry * s, rz: rz * s };
    };
    const pivot = (part, x, y, angle) => {
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      part.rotation.z = angle;
      part.position.x = x * (1 - cos) + y * sin;
      part.position.y = y * (1 - cos) - x * sin;
    };
    root.userData.animate = (a = {}, time = 0, dt = 0.016) => {
      const k = a.kick || 0,
        q = a.charge || 0,
        swap = T.MathUtils.smoothstep(a.swap || 0, 0, 0.16);
      const alt = !!a.alt && !a.insta,
        links = id === 5 ? a.links || 0 : 0;
      const count = id === 9 ? (a.loaded ?? Math.round(q * 6)) : 0;
      const ratio = a.ammo?.[id] != null ? Math.min(1, a.ammo[id] / (M.weapons?.[id]?.max || 1)) : 1;
      if (hand) hand.visible = !!a.fp;
      const strength = id === 5 ? Math.min(1, 0.5 * links + (a.linking ? 0.5 : 0) + (alt ? k * 0.35 : 0)) : 0;
      state.set(time, k, id === 5 ? strength : id === 9 ? count / 6 : q, count);
      readout.set(
        ratio,
        links,
        Number(id === 5 ? !!a.linking : !!a.lock),
        Number(id === 5 ? alt && k > 0.01 : !!a.cluster),
      );
      const scale = a.fp ? 1 : 0.51;
      frame.position.set(
        (id === 4 ? -1 : 1) * swap * 0.096,
        -scale * (swap * 0.398 - k * 0.012),
        scale * (k * (id >= 8 ? 0.078 : 0.041) + swap * 0.087 + q * 0.015),
      );
      frame.rotation.set(
        scale * (k * { 4: 0.021, 5: 0.02, 8: 0.061, 9: 0.047 }[id] - swap * 0.487),
        k * 0.013,
        scale * (swap * (id === 5 ? -0.53 : 0.579) + k * (alt ? -0.039 : 0.022)),
      );
      if (id === 4) {
        pivot(feed, 0, 149, time * 0.78 + (alt ? -2.53 : 1.53) * k);
        feed.position.z = (alt ? -65 : 79) * k;
        const travel = (alt ? 53 : -31) * k;
        left.position.x = -travel;
        right.position.x = travel;
        left.position.z = right.position.z = (alt ? 96 : 39) * k;
      } else if (id === 5) {
        feed.visible = !alt && k > 0.02;
        feed.position.z = -165 * (1 - k);
        left.position.z = right.position.z = k * (alt ? -27 : 49);
        pivot(left, -181, 267, links >= 1 ? -1.17 : 0);
        pivot(right, 83, 267, links >= 2 ? 1.17 : 0);
      } else if (id === 8) {
        const spread = (alt ? 0.083 : 0.54) * k;
        pivot(left, -126, 113, spread);
        pivot(right, 126, 113, -spread);
        left.position.z = right.position.z = 69 * k + 13 * Math.sin(k * PI);
        const p = alt ? Math.sin(PI * k) : 0;
        feed.position.set(219 * p, 56 * p, -231 * p);
      } else {
        const target = (count * PI) / 3;
        const diff = Math.atan2(Math.sin(target - rotation), Math.cos(target - rotation));
        rotation += diff * (1 - Math.exp(-dt * 18));
        pivot(left, 0, 144, rotation + (alt ? -1.03 : 0.27) * k);
        left.position.z = k * 29 + Math.sin(k * PI) * 16;
        right.scale.x = a.cluster ? 0.55 : 1;
        right.position.z = a.cluster ? 27 : 0;
        right.position.y = alt ? k * 43 : 0;
      }
      const pulse = a.shotPulse ? 1 : k;
      const cutoff = id === 5 ? 0.59 : id === 4 ? 0.49 : 0.41;
      flare.visible = pulse > cutoff;
      if (flare.visible) {
        const diameter =
          (id === 9 ? 774 : id === 8 ? 758 : id === 5 ? 442 : 540) *
          Math.sqrt((pulse - cutoff) / (1 - cutoff)) *
          (a.calm ? 0.55 : 1) *
          (alt ? 1.22 : 1);
        flare.scale.set(diameter * (id === 8 && !alt ? 1.4 : 1), diameter, 1);
      }
    };
    return root;
  };

  function bloom(id) {
    const pos = [],
      uv = [],
      width = [],
      weights = [],
      indices = [];
    function dot(x, y, u, diameter, opacity) {
      const i = pos.length / 3;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        pos.push(x, y, -u);
        uv.push(a, b);
        width.push(diameter);
        weights.push(opacity);
      }
      indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    if (id === 4) {
      dot(0, 149, 571, 279, 0.62);
      pair((s) => dot(s * 66, 175, 673, 132, 0.31));
      dot(0, 103, -165, 79, 0.31);
    } else if (id === 5) {
      dot(-49, 261, 369, 291, 0.21);
      pair((s) => dot(-49 + s * 126, 267, 375, 158, 0.35));
      dot(0, 65, -174, 137, 0.42);
    } else if (id === 8) {
      dot(-225, 143, -83, 85, 0.32);
      dot(0, 73, 812, 193, 0.27);
    } else {
      dot(0, 155, 99, 205, 0.17);
      dot(0, 160, -74, 138, 0.26);
    }
    const g = new T.BufferGeometry();
    for (const [name, a, n] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['width', width, 1],
      ['intensity', weights, 1],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(a, n));
    g.setIndex(indices);
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        colour: { value: new T.Color(id === 4 ? 0xb83aff : id === 5 ? 0x35ff95 : id === 8 ? 0xffae31 : 0xff5323) },
        phase: { value: new T.Vector4() },
      },
      vertexShader: `
      attribute float width;
      attribute float intensity;
      varying vec2 vUv;
      varying float gain;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float span=width*length(modelViewMatrix[0].xyz);
        eye.xy+=uv*span*.5;
        eye.z+=span*.157;
        gl_Position=projectionMatrix*eye;
        vUv=uv;gain=intensity;
      }`,
      fragmentShader: `
      uniform vec3 colour;
      uniform vec4 phase;
      varying vec2 vUv;
      varying float gain;
      void main(){
        float r=length(vUv);
        float f=pow(max(0.,1.-r),3.);
        float s=.87+.12*sin(phase.x*5.)+.33*phase.y+.61*phase.z;
        gl_FragColor=vec4(colour,f*s*gain);
        #include <colorspace_fragment>
      }`,
    });
    return { geometry: g, material: mat };
  }
})();
