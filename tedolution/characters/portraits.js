// Landmark measurements from MARTIN & TED, faces.js (Nassfutter Studios).
const profiles = {
  Martin: {
    skin: 0xd69266,
    hair: 0x52321f,
    center: 250,
    scale: 455,
    top: 0.83,
    bottom: -0.295,
    eyes: [
      [141, 296, 52, 12],
      [354, 295, 51, 12],
    ],
    slopes: [-0.025, -0.02],
    lips: [235, 415, 131, 11],
    smile: [-5, 16],
    nose: [230, 365],
    rings: [
      [8, 0, 0, 0, 0],
      [10, 0.103, 0.098, -0.101, 0],
      [28, 0.244, 0.249, -0.271, 0],
      [69, 0.393, 0.364, -0.4, 0],
      [126, 0.486, 0.46, -0.478, 0],
      [172, 0.514, 0.448, -0.488, 0],
      [246, 0.507, 0.449, -0.479, 0],
      [294, 0.483, 0.43, -0.457, 0],
      [348, 0.474, 0.45, -0.404, 0.016],
      [398, 0.447, 0.444, -0.319, 0.049],
      [448, 0.361, 0.412, -0.19, 0.106],
      [483, 0.231, 0.365, 0.015, 0.184],
      [505, 0, 0.236, 0.236, 0.236],
    ],
  },
  Diana: {
    skin: 0xe6a992,
    hair: 0x392a29,
    center: 235,
    scale: 453,
    top: 0.854,
    bottom: -0.3,
    eyes: [
      [138, 382, 54, 20],
      [334, 372, 50, 21],
    ],
    slopes: [-0.04, -0.055],
    lips: [240, 586, 96, 12],
    smile: [0, 26],
    nose: [231, 513],
    rings: [
      [24, 0, 0, 0, 0],
      [26, 0.095, 0.093, -0.087, 0],
      [53, 0.248, 0.217, -0.261, 0],
      [104, 0.374, 0.34, -0.385, 0],
      [167, 0.433, 0.417, -0.444, 0],
      [256, 0.461, 0.448, -0.477, 0],
      [332, 0.442, 0.442, -0.468, 0],
      [381, 0.435, 0.419, -0.44, 0],
      [468, 0.434, 0.446, -0.396, 0.02],
      [543, 0.385, 0.433, -0.288, 0.053],
      [609, 0.289, 0.408, -0.13, 0.117],
      [659, 0.18, 0.346, 0.028, 0.19],
      [687, 0, 0.229, 0.229, 0.229],
    ],
  },
  Lara: {
    skin: 0xe6a58b,
    hair: 0x452a1b,
    center: 574,
    scale: 905,
    top: 0.852,
    bottom: -0.3,
    eyes: [
      [395, 737, 77, 26],
      [714, 686, 76, 27],
    ],
    slopes: [0.08, -0.29],
    lips: [606, 1043, 139, 21],
    smile: [-18, 27],
    nose: [570, 937],
    rings: [
      [83, 0, 0, 0, 0],
      [87, 0.097, 0.09, -0.104, 0],
      [139, 0.248, 0.215, -0.265, 0],
      [235, 0.376, 0.354, -0.39, 0],
      [354, 0.442, 0.421, -0.452, 0],
      [494, 0.461, 0.447, -0.479, 0],
      [623, 0.462, 0.445, -0.471, 0],
      [721, 0.458, 0.423, -0.436, 0],
      [842, 0.445, 0.445, -0.375, 0.012],
      [976, 0.403, 0.439, -0.317, 0.038],
      [1087, 0.32, 0.409, -0.18, 0.112],
      [1194, 0.187, 0.346, 0.024, 0.17],
      [1229, 0, 0.23, 0.23, 0.23],
    ],
  },
};
const T = THREE,
  cache = new Map();
const bell = (x, y) => Math.exp(-x * x - y * y);
export function portrait(kind) {
  if (cache.has(kind)) return instance(...cache.get(kind));
  const cfg = profiles[kind[0].toUpperCase() + kind.slice(1)],
    rows = cfg.rings;
  const [w, h] = kind === 'martin' ? [524, 524] : kind === 'lara' ? [1200, 1350] : [475, 711];
  const g = new T.BufferGeometry(),
    pos = [],
    uv = [],
    color = [],
    index = [],
    blend = [];
  const map = new T.TextureLoader().load(
    new URL('../../assets/cast/' + kind + '.webp', import.meta.url).href
  );
  map.colorSpace = T.SRGBColorSpace;
  const skin = new T.Color(cfg.skin),
    hair = new T.Color(cfg.hair);
  for (let j = 0; j <= 32; j++) {
    const v = j / 32,
      py = rows[0][0] + (rows.at(-1)[0] - rows[0][0]) * v;
    const hi = Math.max(
        1,
        rows.findIndex((r) => r[0] >= py)
      ),
      a = rows[hi - 1],
      b = rows[hi];
    const k = (py - a[0]) / (b[0] - a[0]),
      [, width, front, back, temple] = a.map((q, i) => q + k * (b[i] - q));
    for (let i = 0; i <= 44; i++) {
      const theta = (i / 44 - 0.5) * 2 * Math.PI,
        f = Math.cos(theta),
        x = Math.sin(theta) * width;
      const px = cfg.center + x * cfg.scale,
        dx = (px - cfg.nose[0]) / cfg.scale,
        dy = (py - cfg.nose[1]) / cfg.scale;
      const relief =
        0.087 * bell(dx / 0.075, dy / 0.052) +
        0.054 * bell(dx / 0.06, (dy + 0.08) / 0.14) +
        0.029 * bell((Math.abs(dx) - 0.197) / 0.108, dy / 0.124) -
        0.028 * bell((Math.abs(dx) - 0.19) / 0.107, (dy + 0.143) / 0.064);
      const z =
        f > 0 ? temple + (front - temple) * Math.pow(f, 0.75) + f * relief : temple + (temple - back) * f;
      pos.push(-x * 0.342, 0.215 - v * 0.407, -z * 0.417);
      uv.push(px / w, 1 - py / h);
      const brow = kind === 'martin' ? 0.283 : kind === 'lara' ? 0.21 : 0.141;
      const line = brow + (1 - f) * (kind === 'lara' ? 0.92 : 0.294);
      const c = skin.clone().lerp(hair, T.MathUtils.smoothstep(line - v, -0.021, 0.033));
      color.push(c.r, c.g, c.b);
      blend.push(
        T.MathUtils.smoothstep(f, 0.231, 0.752) *
          T.MathUtils.smoothstep(v, 0.036, 0.167) *
          (1 - T.MathUtils.smoothstep(v, 0.871, 0.987))
      );
      const m = j * 45 + i;
      if (j < 32 && i < 44) index.push(m, m + 45, m + 1, m + 1, m + 45, m + 46);
    }
  }
  for (const [key, data, n] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['color', color, 3],
    ['weight', blend, 1],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, n));
  g.setIndex(index);
  g.computeVertexNormals();
  const jaw = g.attributes.position.clone();
  for (let i = 0; i < jaw.count; i++) {
    const px = uv[i * 2] * w,
      py = (1 - uv[i * 2 + 1]) * h;
    const hinge =
      T.MathUtils.smoothstep(py, cfg.lips[1] - cfg.scale * 0.051, cfg.lips[1] + cfg.scale * 0.044) *
      Math.exp(-Math.pow((px - cfg.lips[0]) / (cfg.scale * 0.38), 2)) *
      T.MathUtils.smoothstep(-pos[i * 3 + 2], 0.034, 0.115);
    jaw.setY(i, jaw.getY(i) - 0.019 * hinge);
    jaw.setZ(i, jaw.getZ(i) + 0.0075 * hinge);
  }
  g.morphAttributes.position = [jaw];
  const raw = [g, map, cfg, w, h];
  cache.set(kind, raw);
  return instance(...raw);
}
function instance(g, map, cfg, w, h) {
  const expression = new T.Vector3();
  const mat = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.91 });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      expression: { value: expression },
      dimensions: { value: new T.Vector2(w, h) },
      lips: { value: new T.Vector4(...cfg.lips) },
      smile: { value: new T.Vector2(...cfg.smile) },
      leftEye: { value: new T.Vector4(...cfg.eyes[0]) },
      rightEye: { value: new T.Vector4(...cfg.eyes[1]) },
      slopes: { value: new T.Vector2(...cfg.slopes) },
    });
    shader.vertexShader =
      'attribute float weight; varying float frontBlend;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfrontBlend=weight;');
    shader.fragmentShader =
      `varying float frontBlend;
      uniform vec3 expression;
      uniform vec2 dimensions,smile,slopes;
      uniform vec4 lips,leftEye,rightEye;
      vec2 eyelid(vec2 p,vec4 eye,float slope) {
        vec2 q = (p-eye.xy)/eye.zw;
        q.y-=slope*q.x*eye.z/eye.w;
        float region=(1.-smoothstep(.48,1.,length(q*vec2(.88,.72))));
        p.x+=expression.y*region*eye.z*.13;
        p.y-=expression.z*region*eye.w*1.74;
        return p;
      }
      ` +
      shader.fragmentShader.replace('#include <map_fragment>', '').replace(
        '#include <color_fragment>',
        `#include <color_fragment>
          vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*dimensions;
          p=eyelid(eyelid(p,leftEye,slopes.x),rightEye,slopes.y);
          float x=(p.x-lips.x)/lips.z, speech=expression.x;
          float y=(p.y-lips.y-smile.x*x+smile.y*x*x)/lips.w;
          float falloff=max(0.,1.-x*x);
          float gap=speech*1.03*pow(falloff,1.57);
          float stretch=gap*(1.-smoothstep(.3,3.3,abs(y)));
          p.y-=lips.w*stretch*clamp((y-.21)*1.46,-.34,.72);
          vec4 face=texture2D(map,vec2(p.x/dimensions.x,1.-p.y/dimensions.y));
          float cavity=(1.-smoothstep(gap*.81,gap+.18,abs(y-.33*gap)))*smoothstep(.03,.22,gap);
          vec3 mouth=mix(vec3(.043,.009,.009),vec3(.186,.042,.044),smoothstep(.29,.81,y));
          mouth=mix(mouth,face.rgb*.67,smoothstep(.08,.34,-y));
          face.rgb=mix(face.rgb,mouth,cavity);
          diffuseColor.rgb=mix(diffuseColor.rgb,face.rgb,frontBlend*smoothstep(.81,1.,face.a));`
      );
  };
  const mesh = new T.Mesh(g, mat);
  mesh.castShadow = true;
  mesh.userData.express = (amount, gaze, blink) => {
    expression.set(amount, gaze, blink);
    mesh.morphTargetInfluences[0] = amount;
  };
  return mesh;
}
