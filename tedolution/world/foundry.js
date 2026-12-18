// Static parts share instanced geometry regardless of their tint.
// Local construction frames are folded into the instance matrices.
import { stone, normal, cloth, glass, finishMap } from './surfaces.js';
const T = THREE;
export const PALETTE = {
  basalt: 0x48434a,
  stone: 0x81776e,
  pale: 0xbcb1a0,
  soot: 0x211f26,
  night: 0x181c25,
  gold: 0xce9046,
  brass: 0x9f6840,
  steel: 0x515d6a,
  ash: 0x5c5755,
  coal: 0x353944,
  iron: 0x33323a,
  red: 0x8b2518,
  white: 0xf0d8ac,
  blue: 0x254563,
  rust: 0x754533,
  gCool: 0x7edbff,
  gHeat: 0xff7827,
  gRed: 0xff3114,
  gGold: 0xffbf63,
  gWhite: 0xfaf1da,
  glass: 0xffffff,
  flag: 0xffffff,
};
const metal = new Set(['gold', 'brass', 'steel', 'coal', 'iron', 'blue', 'rust', 'red', 'night', 'white']);
const shape = () => {
  const hanging = new T.PlaneGeometry(1, 1, 12, 7);
  const pos = hanging.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, 0.038 * Math.sin(pos.getX(i) * 23 + pos.getY(i) * 1.3) + 0.039 * Math.sin(pos.getY(i) * 6));
  hanging.computeVertexNormals();
  return {
    box: new T.BoxGeometry(),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    spike: new T.CylinderGeometry(0.022, 0.5, 1, 8),
    foot: new T.CylinderGeometry(0.35, 0.5, 1, 8),
    lump: new T.DodecahedronGeometry(0.56),
    plane: new T.PlaneGeometry(),
    hanging,
    ring: new T.TorusGeometry(0.47, 0.03, 5, 32),
  };
};
export function foundry(root, quality) {
  const shapes = shape();
  const patina = stone(),
    plate = stone(true),
    linen = cloth(),
    rose = glass();
  const stoneMat = new T.MeshStandardMaterial({ map: patina, roughness: 1 });
  const steelWear = finishMap(plate),
    steelNormal = normal(plate),
    stoneNormal = normal(patina);
  stoneMat.normalMap = stoneNormal;
  stoneMat.normalScale.set(0.29, 0.29);
  const metalMat = new T.MeshStandardMaterial({
    map: plate,
    roughness: 0.76,
    metalness: 0.51,
    normalMap: steelNormal,
    normalScale: new T.Vector2(0.36, 0.36),
    metalnessMap: steelWear,
    roughnessMap: steelWear,
  });
  const lamp = new T.MeshBasicMaterial();
  const categories = {
    stone: stoneMat,
    metal: metalMat,
    glow: lamp,
    flag: new T.MeshStandardMaterial({ map: linen, alphaTest: 0.42, side: T.DoubleSide, roughness: 1 }),
    glass: new T.MeshBasicMaterial({ map: rose, alphaTest: 0.5 }),
  };
  const wind = { value: 0 };
  categories.flag.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = wind;
    shader.vertexShader =
      'uniform float windTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float loose = .5-position.y;
      transformed.z += loose*(.065*sin(position.x*9.+windTime*1.73+position.y*4.)+.028*cos(windTime*2.48+loose*10.));
      transformed.x += loose*loose*.025*sin(windTime*1.23+position.y*4.);
    `
      );
  };
  const floorMaps = [];
  const warm = new T.Color();
  const matrix = new T.Matrix4();
  const scratch = new T.Object3D();
  const batches = new Map();
  let parent = root,
    frame = new T.Matrix4();
  function local(x, y, z, yaw, fn, scale = 1, pitch = 0, roll = 0) {
    const old = frame;
    scratch.position.set(x, y, z);
    scratch.scale.setScalar(scale);
    scratch.rotation.set(pitch, yaw, roll, 'YXZ');
    scratch.updateMatrix();
    frame = old.clone().multiply(scratch.matrix);
    fn();
    frame = old;
  }
  function assembly(x, y, z, fn) {
    const group = new T.Group(),
      old = parent,
      prev = frame;
    matrix.makeTranslation(x, y, z);
    matrix.premultiply(frame).decompose(group.position, group.quaternion, group.scale);
    parent.add(group);
    frame = new T.Matrix4();
    parent = group;
    fn();
    parent = old;
    frame = prev;
    return group;
  }
  function part(type, colour, x, y, z, w, h, d, yaw = 0, pitch = 0, roll = 0) {
    const mat =
      colour === 'glass' || colour === 'flag'
        ? colour
        : colour[0] === 'g' && colour !== 'gold'
          ? 'glow'
          : metal.has(colour)
            ? 'metal'
            : 'stone';
    const id = parent.id + '-' + type + '-' + mat;
    let b = batches.get(id);
    if (!b) {
      b = { type, mat, parent, data: [], colours: [] };
      batches.set(id, b);
    }
    scratch.rotation.set(pitch, yaw, roll, 'YXZ');
    scratch.position.set(x, y, z);
    scratch.scale.set(w, h, d);
    scratch.updateMatrix();
    matrix.multiplyMatrices(frame, scratch.matrix);
    b.data.push(...matrix.elements);
    warm.set(PALETTE[colour] ?? colour);
    if (mat === 'glow') warm.multiplyScalar(colour === 'gWhite' ? 3.2 : 2.15);
    b.colours.push(warm.r, warm.g, warm.b);
  }
  const box = (...a) => part('box', ...a),
    tube = (c, x, y, z, w, h, d = w, ...args) => part('tube', c, x, y, z, w, h, d, ...args);
  const ring = (c, x, y, z, w, d, yaw = 0, pitch = 0) => part('ring', c, x, y, z, w, w, d, yaw, pitch);
  function beam(c, x1, y1, z1, x2, y2, z2, w, d = w) {
    const dx = x2 - x1,
      dy = y2 - y1,
      dz = z2 - z1;
    const length = Math.hypot(dx, dy, dz);
    box(
      c,
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      (z1 + z2) / 2,
      w,
      length,
      d,
      Math.atan2(dx, dz),
      Math.acos(dy / length)
    );
  }
  function finish() {
    for (const b of batches.values()) {
      const obj = new T.InstancedMesh(shapes[b.type], categories[b.mat], b.data.length / 16);
      obj.instanceMatrix.array.set(b.data);
      obj.instanceColor = new T.InstancedBufferAttribute(new Float32Array(b.colours), 3);
      obj.receiveShadow = b.mat === 'stone' || b.mat === 'metal';
      obj.castShadow = obj.receiveShadow && b.parent === root && b.type === 'box';
      b.parent.add(obj);
    }
    batches.clear();
  }
  function deck(isMetal, tint, width, depth, z, y = 0) {
    const tex = stone(isMetal),
      bump = normal(tex),
      wear = finishMap(tex);
    tex.repeat.set(width / 5, depth / 5);
    bump.repeat.copy(tex.repeat);
    tex.anisotropy = quality >= 2 ? 8 : 2;
    wear.repeat.copy(tex.repeat);
    floorMaps.push(tex, bump, wear);
    const geo = new T.PlaneGeometry(width, depth);
    const material = new T.MeshStandardMaterial({
      map: tex,
      normalMap: bump,
      normalScale: new T.Vector2(0.5, 0.5),
      metalnessMap: wear,
      roughnessMap: wear,
      metalness: isMetal ? 0.48 : 0.08,
      roughness: isMetal ? 0.74 : 0.97,
      color: tint,
    });
    const mesh = new T.Mesh(geo, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, y, z);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  function dispose() {
    for (const x of [
      ...Object.values(shapes),
      ...Object.values(categories),
      ...floorMaps,
      patina,
      steelWear,
      steelNormal,
      stoneNormal,
      plate,
      linen,
      rose,
    ])
      x.dispose();
  }
  return { part, box, tube, ring, local, assembly, beam, finish, deck, dispose, wind, masonry: stoneMat };
}
