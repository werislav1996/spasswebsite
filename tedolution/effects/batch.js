// One instanced batch per material/shape. Billboard turbulence is evaluated
// in screen-facing local coordinates, avoiding camera-facing JS sprite updates.
const T = THREE,
  zAxis = new T.Vector3(0, 0, 1);
const pyroVertex = `
varying vec2 at;
varying vec3 dye;
varying float age;
varying float seed;
void main() {
  at=uv*2.-1.;
  dye=instanceColor;
  age=instanceMatrix[2].z;
  seed=instanceMatrix[2].x;
  vec4 p=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
  p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
  gl_Position=projectionMatrix*p;
}`;
const pyroFragment = `
varying vec2 at;
varying vec3 dye;
varying float age;
varying float seed;
float hash(vec2 p) {
  vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  float r=length(at);
  if(r>=1.)discard;
  vec2 uv=at*2.75+vec2(seed,-age*2.3);
  float a=noise(uv)*.62+noise(uv*2.2)*.27+noise(uv*4.25)*.11;
  float shell=clamp((1.-r)*1.35+(a-.5)*.78,0.,1.);
  float f=(1.-age)*(1.-smoothstep(.72,1.,r));
#ifdef ASH
  gl_FragColor=vec4(dye*(.5+.92*a), shell*.63*f);
#else
  float folds=smoothstep(.23,.72,a);
  vec3 c=dye*(.42+shell*.94)+vec3(.96,.42,.08)*pow(shell,7.)*.46;
  gl_FragColor=vec4(c,shell*shell*f*(.15+.38*folds));
#endif
  #include <colorspace_fragment>
}`;

export function batches(root) {
  const mat = new T.Matrix4(),
    q = new T.Quaternion(),
    scale = new T.Vector3(),
    colour = new T.Color(),
    direction = new T.Vector3(),
    center = new T.Vector3();
  const additive = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    blending: T.AdditiveBlending,
  });
  additive.forceSinglePass = true;
  const metal = new T.MeshStandardMaterial({ roughness: 0.51, metalness: 0.61, side: T.DoubleSide });
  function buffer(geo, material, n, order) {
    const mesh = new T.InstancedMesh(geo, material, n);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0, colour);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    root.add(mesh);
    return mesh;
  }
  function pyro(smoke) {
    const shader = new T.ShaderMaterial({
      vertexShader: pyroVertex,
      fragmentShader: pyroFragment,
      defines: smoke ? { ASH: 1 } : {},
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: smoke ? T.NormalBlending : T.AdditiveBlending,
    });
    return buffer(new T.PlaneGeometry(1, 1), shader, smoke ? 164 : 440, smoke ? 1 : 2);
  }
  const haze = pyro(true),
    flame = pyro(false);
  const beam = buffer(new T.CylinderGeometry(1, 1, 1, 5).rotateX(Math.PI / 2), additive, 820, 4);
  const lance = buffer(new T.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2), additive, 370, 3);
  const circle = buffer(new T.RingGeometry(0.978, 1, 52), additive, 120, 4);
  const orb = buffer(new T.IcosahedronGeometry(1, 1), additive, 164, 3);
  const chunks = buffer(new T.OctahedronGeometry(1), metal, 180, 0);
  const brass = buffer(new T.CylinderGeometry(0.7, 0.81, 2.8, 6), metal, 108, 0);
  const soot = new Uint8Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const u = x - 32,
        v = y - 32,
        r = Math.hypot(u, v) / 32,
        theta = Math.atan2(v, u);
      const edge = 0.72 + 0.13 * Math.sin(theta * 11) + 0.09 * Math.cos(theta * 23);
      const fleck = 0.61 + 0.2 * Math.cos(x * y * 0.47) + 0.19 * Math.sin(3 * x + y * 0.1);
      const shade = Math.max(0, Math.min(1, (edge - r) * 2.12)) * fleck;
      soot.set([255, 255, 255, Math.round(255 * shade)], 4 * (y * 64 + x));
    }
  const smudge = new T.DataTexture(soot, 64, 64);
  smudge.magFilter = T.LinearFilter;
  smudge.needsUpdate = true;
  const scorch = buffer(
    new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color: 0x1b1213,
      map: smudge,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
    48,
    0
  );
  const all = [haze, flame, beam, lance, circle, orb, chunks, brass, scorch];
  function add(mesh, c, intensity) {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    mesh.setMatrixAt(mesh.count, mat);
    mesh.setColorAt(mesh.count++, colour.setHex(c).multiplyScalar(intensity));
  }
  function puff(p, w, h, c, t, seed, smoke = false) {
    mat.makeScale(w, h, t);
    mat.elements[8] = seed;
    mat.setPosition(p);
    add(smoke ? haze : flame, c, 1);
  }
  function span(from, to, r, c, intensity = 1, taper = false) {
    direction.subVectors(to, from);
    const len = direction.length();
    if (len < 0.0001 || r <= 0) return;
    q.setFromUnitVectors(zAxis, direction.multiplyScalar(1 / len));
    mat.compose(center.copy(from).lerp(to, 0.5), q, scale.set(r, r, len));
    add(taper ? lance : beam, c, intensity);
  }
  function ring(p, normal, r, c, power = 1) {
    mat.compose(p, q.setFromUnitVectors(zAxis, normal), scale.set(r, r, r));
    add(circle, c, power);
  }
  function ball(p, size, c, intensity = 1) {
    mat.makeScale(size, size, size);
    mat.setPosition(p);
    add(orb, c, intensity);
  }
  function fragment(p, rotation, s, c, casing = false) {
    mat.compose(p, q.setFromEuler(rotation), scale.set(s, casing ? s : s * 0.54, casing ? s : s * 1.83));
    add(casing ? brass : chunks, c, 1);
  }
  function mark(p, size) {
    mat.makeScale(size, 1, size * 0.86).setPosition(p);
    add(scorch, 0xffffff, 1);
  }
  function begin() {
    for (const mesh of all) mesh.count = 0;
  }
  function end() {
    for (const mesh of all) {
      if (!mesh.count) continue;
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, mesh.count * a.itemSize);
        a.needsUpdate = true;
      }
    }
  }
  return { begin, end, puff, span, ball, ring, fragment, mark, all };
}
