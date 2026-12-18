// Adapted from Nassfutter Studios' NINTENTEDS sculpt, with the stern eyelids,
// brow pigment, asymmetrical whisker rows and jaw line of CATGPT #05 and #15.
import { V, grid, mesh, curve, hairs, rng, clamp, abs, sin, cos, sqrt, exp, max, min, PI } from './fur.js';
const T = THREE,
  sq = (x) => x * x;
const bump = (x, y, a, b) => exp(-sq(x / a) - sq(y / b));
function radius(y) {
  return (
    0.158 *
    max(0, 1 - sq((y - 0.003) / 0.146)) ** 0.44 *
    (1 + 0.117 * bump(y + 0.018, 0, 0.048, 1) + 0.053 * bump(y + 0.083, 0, 0.038, 1))
  );
}
// Model the bridge, inset orbits, cheeks, whisker pads and chin on one continuous skull.
function relief(x, y) {
  const u = abs(x);
  return (
    0.019 * bump(x, y + 0.022, 0.028, 0.049) +
    0.045 * bump(u - 0.034, y + 0.062, 0.037, 0.034) -
    0.0055 * bump(x, y + 0.072, 0.008, 0.026) -
    0.0032 * bump(u - 0.064, y + 0.059 - 0.17 * u, 0.026, 0.005) +
    0.043 * bump(x, y + 0.11, 0.059, 0.033) +
    0.011 * bump(u - 0.106, y + 0.036, 0.05, 0.044) -
    0.012 * bump(u - 0.063, y - 0.009, 0.039, 0.028) +
    0.006 * bump(u - 0.064, y - 0.042, 0.043, 0.021)
  );
}
function front(x, y) {
  return (
    0.139 * sqrt(max(0, 1 - sq((y - 0.003) / 0.146))) * sqrt(max(0, 1 - sq(x / max(0.001, radius(y))))) +
    relief(x, y)
  );
}
function skull(u, v) {
  const phi = (u - 0.5) * 2 * PI,
    y = 0.003 - 0.146 * cos(PI * v),
    x = radius(y) * sin(phi),
    a = abs(x);
  const z = 0.139 * sin(PI * v) * cos(phi) + relief(x, y) * clamp(cos(phi) * 3);
  const spot = clamp(cos(phi) * 2);
  let l =
    0.92 +
    0.11 * sin(v * PI) +
    spot *
      (1.78 * bump(a - 0.039, y + 0.064, 0.046, 0.029) +
        1.67 * bump(x, y + 0.107, 0.071, 0.032) +
        0.4 * bump(a - 0.113, y + 0.027, 0.047, 0.048) -
        0.57 * bump(a - 0.064, y - 0.01, 0.037, 0.023) +
        0.59 * bump(a - 0.066, y - 0.017 - 0.33 * a, 0.044, 0.009) -
        0.22 * bump(a - 0.098, y + 0.005, 0.034, 0.011) -
        0.379 * bump(a - 0.029 + 0.003 * sin(y * 83), y - 0.086, 0.013, 0.053) +
        0.21 * bump(x, y - 0.053, 0.022, 0.056));
  if (z > 0 && y < -0.037 && y > -0.087) {
    for (let k = 0; k < 3; k++)
      l -= 1.83 * bump(a - 0.053, y + 0.058 + 0.012 * k - 0.217 * a + (x > 0 ? 0.003 : 0), 0.034, 0.0043);
  }
  const lock = 0.004 * sin(x * 107 + y * 68) + 0.0016 * cos(y * 212 - x * 61);
  l +=
    spot *
    (0.66 * bump(a - 0.029, y - 0.029 - 0.22 * a + lock, 0.027, 0.012) -
      0.395 * bump(a - 0.059, y - 0.093, 0.084, 0.068) -
      0.158 * bump(a - 0.047 + lock, y - 0.084, 0.006, 0.06) -
      0.214 * bump(a - 0.075 + lock, y - 0.076, 0.008, 0.049) -
      0.271 * bump(a - 0.107, y + 0.069 - 0.29 * a + lock, 0.034, 0.006) -
      0.202 * bump(a - 0.114, y + 0.095 - 0.36 * a + lock, 0.028, 0.005) -
      0.34 * bump(x, y + 0.021, 0.025, 0.035) -
      0.61 * bump(x, y + 0.085, 0.026, 0.009));
  const grain = 0.99 + 0.053 * sin(y * 294 + sin(x * 176)) + 0.047 * cos(155 * x + y * 71 + sin(x * 22));
  return [x, y, z, Math.max(0.065, l * grain)];
}
const irisVertex = `
varying vec2 st;
void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const irisFragment = `
uniform float openEye,side,pupil,light;
uniform vec2 gaze;
varying vec2 st;
void main(){
  float x=st.x*side,y=st.y-.214*x;
  float lid=pow(max(.0,1.-x*x),.65);
  float mid=(-.17*(1.-openEye)-.065)*lid-.045*lid*openEye;
  float edge=max(y-mid-lid*(.531*openEye),mid-y-lid*(.671*openEye))+.074*max(0.,-x)*openEye;
  float d=length(vec2(st.x,st.y*1.05)-gaze);
  if(edge>.044 || abs(x)>.99) discard;
  vec2 v=vec2(st.x,st.y*1.05)-gaze;
  float a=atan(v.y,v.x);
  float f=.06*sin(a*83.+d*5.)+.035*sin(a*149.-d*11.)+.02*sin(a*216.);
  vec3 amber=mix(vec3(.21,.062,.009),vec3(.94,.51,.073),smoothstep(.19,.64,d));
  float filaments=sin(a*118.+sin(5.*a-d*21.)+.39*sin(a*68.));
  amber+=f+.047*filaments+.048*sin(d*37.+.97*filaments);
  amber*=.94-.43*y;
  amber*=mix(.55,1.,smoothstep(-.16,-.085,-edge-.16));
  amber=mix(amber,vec3(.078,.046,.027),smoothstep(.69,.89,d));
  amber*=.52+.48*light;
  vec3 c=mix(vec3(.008,.007,.012),amber,smoothstep(.97,1.04,length(v/vec2(pupil,.71))));
  c+=vec3(.12,.145,.17)*smoothstep(.05,.65,st.y);
  vec2 glint=mat2(.88,-.47,.47,.88)*(st-.33*gaze-vec2(-.194,.211));
  c+=vec3(1.,.97,.9)*(1.-smoothstep(.061,.098,length(glint*vec2(.89,1.39))));
  c+=vec3(.17,.18,.24)*(1.-smoothstep(.017,.069,abs(length(glint+vec2(.031,.359))-.438)))*(1.-smoothstep(.04,.51,abs(glint.x)));
  c+=vec3(.7)*(1.-smoothstep(.034,.05,length(v-vec2(-.06,.335))));
  c+=vec3(.21)*(1.-smoothstep(.03,.052,length(v-vec2(.37,-.26))));
  c=mix(c,vec3(.021,.016,.02),smoothstep(-.034,.007,edge));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
function makeEye(parent, s) {
  const mat = new T.ShaderMaterial({
    vertexShader: irisVertex,
    fragmentShader: irisFragment,
    uniforms: {
      openEye: { value: 1 },
      pupil: { value: 0.32 },
      side: { value: s },
      gaze: { value: new T.Vector2() },
      light: { value: 1 },
    },
    side: T.DoubleSide,
  });
  const geo = grid(32, 26, (u, v) => {
    const a = u * 2 - 1,
      b = v * 2 - 1,
      x = 0.064 * s + a * 0.0305,
      y = 0.01 + b * 0.029;
    return [x, y, front(x, y) + 0.0013 + 0.012 * max(0, (1 - a * a) * (1 - b * b))];
  });
  const e = mesh(parent, geo, mat, 0, 0, 0, 'forehead');
  // Blend lids down over the cornea and flatten the closed-eye contour.
  const base = geo.attributes.position;
  const shut = base.clone();
  for (let i = 0; i < base.count; i++) shut.setZ(i, front(base.getX(i), base.getY(i)) + 0.0016);
  geo.morphAttributes.position = [shut];
  e.updateMorphTargets();
  mat.vertexShader = mat.vertexShader
    .replace('varying vec2 st;', 'varying vec2 st;\n#include <morphtarget_pars_vertex>\n')
    .replace('gl_Position=', 'vec3 transformed=position;\n#include <morphtarget_vertex>\n gl_Position=')
    .replace('vec4(position,', 'vec4(transformed,');
  return (open, gaze, pupil, light) => {
    mat.uniforms.openEye.value = open;
    mat.uniforms.gaze.value.copy(gaze);
    mat.uniforms.pupil.value = pupil;
    mat.uniforms.light.value = light;
    e.morphTargetInfluences[0] = 1 - open;
  };
}
function makeEar(head, s, fur) {
  const pivot = new T.Group();
  head.add(pivot);
  pivot.position.set(s * 0.095, 0.087, 0.007);
  const geo = grid(32, 23, (u, v) => {
    const a = 2 * PI * u,
      b = 1 - v,
      h = (s === 1 ? 0.101 : 0.094) * v,
      flank = sin(a),
      facing = cos(a);
    const w = 0.062 * b ** 0.44 * (1 - 0.13 * v);
    const x = s * (0.05 * v + 0.004 * sin(PI * v)) + flank * w;
    const y = h - 0.024 * b * abs(flank),
      z = 0.049 * facing * b ** 0.46 - 0.041 * max(0, facing) ** 2 * sin(PI * v) ** 0.46;
    const k = clamp((facing - 0.57) * 4) * sin(PI * v) ** 0.43;
    return [x, y, z, [1.14 - 0.72 * k, 1.15 - 0.9 * k, 1.16 - 0.9 * k]];
  });
  const ear = mesh(pivot, geo, fur, 0, 0, 0, 'ear');
  ear.castShadow = true;
  const r = rng(s + 321),
    p = [];
  for (let i = 0; i < 85; i++) {
    const v = r() * 0.79,
      x = (r() > 0.5 ? -1 : 1) * 0.049 * (1 - v) ** 0.56 + s * 0.043 * v;
    const y = 0.098 * v - 0.012,
      z = 0.024 * (1 - v) ** 0.6;
    p.push(x, y, z, x + 0.001, y, z, x * 0.85, y + r() * 0.021 + 0.004, z + r() * 0.012);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  mesh(pivot, g, new T.MeshBasicMaterial({ color: 0xb7b1aa, side: T.DoubleSide }));
  return pivot;
}
// Batch the individual whiskers and dark follicles, keeping their own joint.
function combine(parent, material) {
  const group = parent.children.filter((m) => m.material === material);
  if (group.length < 2) return;
  const vertices = [],
    indices = [];
  for (const m of group) {
    m.updateMatrix();
    const g = m.geometry,
      base = vertices.length / 3,
      v = V();
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m.matrix);
      vertices.push(v.x, v.y, v.z);
    }
    for (const i of g.index.array) indices.push(i + base);
    m.removeFromParent();
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  mesh(parent, g, material);
}
export function createHead(parent, fur) {
  const head = new T.Group();
  parent.add(head);
  const skullMesh = mesh(head, grid(154, 102, skull), fur, 0, 0, 0, 'head');
  skullMesh.castShadow = true;
  const fuzz = hairs(head, skullMesh, 15400, 0.0079, 449);
  // Shared jaw envelope keeps the short fur attached while the muzzle opens.
  for (const surface of [skullMesh, fuzz]) {
    const geometry = surface.geometry,
      rest = geometry.attributes.position,
      jaw = rest.clone();
    for (let i = 0; i < rest.count; i++) {
      const x = rest.getX(i),
        y = rest.getY(i),
        z = rest.getZ(i);
      const hinge = clamp((z - 0.038) / 0.069) * clamp((-y - 0.071) / 0.023) * exp(-sq(x / 0.066));
      jaw.setY(i, y - 0.021 * hinge);
      jaw.setZ(i, z - 0.009 * hinge);
    }
    geometry.morphAttributes.position = [jaw];
    surface.updateMorphTargets();
  }
  const dark = new T.MeshStandardMaterial({ color: 0x2b272b, roughness: 0.46, side: T.DoubleSide });
  const pink = new T.MeshStandardMaterial({ color: 0xb36671, side: T.DoubleSide });
  const nose = mesh(
    head,
    grid(44, 20, (u, v) => {
      const a = u * PI * 2,
        w = 0.023 * (0.11 + 0.89 * v ** 0.65) * sin(v * PI) ** 0.28;
      return [
        w * sin(a),
        -0.053 + 0.024 * v + 0.003 * sin(a) ** 2,
        0.162 + 0.014 * cos(a) * sin(v * PI) ** 0.5,
      ];
    }),
    dark,
    0,
    0,
    0,
    'head'
  );
  const line = new T.MeshBasicMaterial({ color: 0x241d21 });
  const jaw = new T.Group();
  head.add(jaw);
  jaw.position.set(0, -0.075, 0.144);
  // The upper edge follows the two whisker pads. Keep the lower arc on
  // the receding jaw, including when the head is seen in three-quarter view.
  function aperture(u, v, amount) {
    const n = 2 * u - 1,
      x = 0.032 * n,
      top = -0.068 - 0.014 * Math.pow(abs(n), 0.69);
    const span = amount * (1 - v) * Math.pow(max(0, 1 - n * n), 0.78);
    const y = top - 0.034 * span,
      z = front(x, top - 0.014 * span) + 0.0019 - 0.004 * span;
    const tongue = 0.54 * bump(x, v - 0.205, 0.018, 0.162),
      teeth = 0.88 * bump(abs(x) - 0.021, v - 0.861, 0.0027, 0.144);
    return [
      x,
      y + 0.075,
      z - 0.144,
      [
        0.017 + 0.26 * tongue + teeth,
        0.004 + 0.049 * tongue + 0.82 * teeth,
        0.007 + 0.067 * tongue + 0.64 * teeth,
      ],
    ];
  }
  const opening = grid(43, 18, (u, v) => aperture(u, v, 1));
  const lips = grid(43, 18, (u, v) => aperture(u, v, 0));
  lips.morphAttributes.position = [opening.attributes.position];
  const mouth = mesh(jaw, lips, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  const tongue = mesh(
    jaw,
    grid(18, 18, (u, v) => [
      (u - 0.5) * 0.029 * (1 - 0.34 * v),
      -0.033 * v + 0.006 * sin(u * PI),
      0.012 + 0.026 * v - 0.004 * cos(PI * 2 * u),
    ]),
    pink
  );
  const philtrum = curve(
    head,
    [
      [0, -0.05, front(0, -0.05) + 0.001],
      [0.0004, -0.059, front(0, -0.059) + 0.001],
      [0, -0.069, front(0, -0.069) + 0.001],
    ],
    0.00155,
    line
  );
  const whiskers = new T.Group();
  head.add(whiskers);
  const wm = new T.MeshBasicMaterial({ color: 0xe9e1d4, transparent: true, opacity: 0.59 });
  const ear = [],
    eye = [];
  const flecks = new T.MeshStandardMaterial({ color: 0x443f44, roughness: 1 });
  for (const s of [-1, 1]) {
    ear.push(makeEar(head, s, fur));
    eye.push(makeEye(head, s));
    curve(
      nose,
      [
        [s * 0.016, -0.036, 0.166],
        [s * 0.011, -0.037, 0.171],
        [s * 0.009, -0.041, 0.173],
      ],
      0.0019,
      line
    );
    const lip = [
      [0, -0.068],
      [0.01, -0.074],
      [0.021, -0.079],
      [0.032, -0.081],
    ].map(([x, y]) => [s * x, y, front(x, y) + 0.001]);
    curve(head, lip, 0.00077, line);
    const r = rng(55 + s);
    for (let i = 0; i < 12; i++) {
      const x = 0.027 + r() * 0.042,
        y = -0.048 - (i % 4) * 0.008 + r() * 0.006,
        z = front(x, y);
      const angle = (r() - 0.75) * 0.112;
      const pore = mesh(
        head,
        grid(6, 5, (u, v) => {
          const a = u * PI * 2;
          return [0.00165 * cos(a) * sin(v * PI), 0.001 * sin(a) * sin(v * PI), 0.0014 * cos(v * PI)];
        }),
        flecks,
        s * x,
        y,
        z + 0.0002
      );
      pore.rotation.z = s * 0.14;
      curve(
        whiskers,
        [
          [s * x, y, z],
          [s * 0.104, y + angle * 0.41, z + 0.02],
          [s * 0.172, y + angle * 0.77, z + 0.016],
          [s * (0.195 + r() * 0.061), y + angle - 0.017, z - 0.02 - r() * 0.05],
        ],
        0.00021 + r() * 0.00023,
        wm
      );
    }
    for (let i = 0; i < 3; i++)
      curve(
        whiskers,
        [
          [s * 0.074, 0.054, 0.112],
          [s * (0.1 + i * 0.01), 0.092, 0.134],
          [s * (0.116 + i * 0.018), 0.126 - i * 0.01, 0.145],
        ],
        0.00032,
        wm
      );
  }
  combine(whiskers, wm);
  combine(head, flecks);
  combine(nose, line);
  return {
    head,
    fuzz,
    update(p) {
      const { t, open, gaze, pupil, light, ears, meow, lick, sniff, sleep } = p;
      eye.forEach((fn) => fn(open, gaze, pupil, light));
      ear.forEach((e, i) => {
        const s = i * 2 - 1,
          flick = max(0, sin(t * (0.94 + i * 0.184) + i * 4)) ** 52 * sin(t * 21) * 0.28;
        e.rotation.set(
          0.04 + sleep * 0.14 - ears * 0.13 + flick,
          -s * (0.18 + sin(t * 1.28 + i) * 0.074 + flick + (i === 0 ? p.earTurn : 0)),
          s * (0.08 * ears - 0.16 * sleep + flick - 0.047 * i)
        );
      });
      whiskers.rotation.x = 0.018 * sin(t * 2.5) - ears * 0.07;
      nose.position.y = sniff * 0.0026 * sin(t * 19);
      philtrum.scale.y = 1 + sniff * 0.018 * sin(t * 19);
      skullMesh.morphTargetInfluences[0] = fuzz.morphTargetInfluences[0] = meow;
      jaw.rotation.z = 0.018 * meow * sin(t * 16);
      mouth.visible = meow > 0.03;
      mouth.morphTargetInfluences[0] = meow;
      mouth.scale.x = 0.93 + 0.07 * meow;
      tongue.visible = lick > 0.04;
      tongue.scale.z = lick;
      tongue.scale.y = 0.2 + lick + meow * 0.34;
      tongue.position.y = -meow * 0.024;
      tongue.position.z = 0.011 * meow;
      tongue.rotation.x = -lick * 0.36 + lick * (p.noseLick ? -0.91 : 0);
    },
  };
}
