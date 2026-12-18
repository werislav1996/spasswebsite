// Three primitive batches and a sculpted head per infantryman. Each textile or hard
// surface gets its own UV patch without additional meshes or draw calls.
import { clamp, seeded } from './campaign.js';

const T = window.THREE;
export const fabric = { skin: 0, wool: 1, webbing: 2, leather: 3, steel: 4, net: 5, brass: 6, gaiter: 7 };
// One continuous surface joins the jaw, cheeks, brow and nose. Depths are
// in metres so the eyes and chin strap meet the same profile at every scale.
function headShape() {
  const shape = new T.SphereGeometry(.5, 44, 32);
  const points = shape.attributes.position;
  const bell = (x, span) => Math.exp(-((x / span) ** 2));
  for (let i = 0; i < points.count; i++) {
    let x = points.getX(i) * .302, y = points.getY(i) * .397, z = points.getZ(i) * .332;
    const front = clamp(-z * 12), cheek = Math.abs(x);
    x *= 1 + .09 * bell(y + .118, .044) - .06 * bell(y - .027, .036);
    z -= front * (
      .053 * bell(y + .153, .052) * bell(x, .079) +
      .019 * bell(y + .088, .034) * bell(x, .065) +
      .018 * bell(y + .034, .045) * bell(cheek - .074, .049) +
      .014 * bell(y - .04, .017) * bell(cheek - .062, .049) -
      .009 * bell(y - .01, .017) * bell(cheek - .059, .027) +
      .032 * bell(y + .019, .058) * bell(x, .02) +
      .019 * bell(y + .04, .017) * bell(x, .036)
    );
    points.setXYZ(i, x, y, z);
  }
  shape.computeVertexNormals();
  return shape;
}

const forms = [
  new T.BoxGeometry(), new T.SphereGeometry(.5, 12, 8),
  new T.CylinderGeometry(.46, .5, 1, 12), headShape(),
];
const patterns = new Map();
const side = 192;

function finishAtlas() {
  // R = dye variation, G = dried mud, B = specular response, A = thread height.
  const pixels = new Uint8Array(side * side * 8 * 4), rnd = seeded(59592);
  for (let i = 0; i < 8; i++) {
    const sand = new Float32Array(side * side);
    const isBoot = i === fabric.gaiter;
    for (let j = 0; j < (isBoot ? 280 : 65); j++) {
      const x0 = rnd() * side, y0 = rnd() ** 2 * side, size = 1 + rnd() ** 4 * (isBoot ? 16 : 8);
      for (let y = Math.max(0, Math.floor(y0 - size)); y < Math.min(side, y0 + size); y++)
        for (let x = Math.max(0, Math.floor(x0 - size)); x < Math.min(side, x0 + size); x++)
          if ((x - x0) ** 2 + (y - y0) ** 2 < size ** 2 * (.65 + rnd() * .55))
            sand[y * side + x] = .15 + rnd() * .45;
    }
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const n = rnd() - .5, v = y / side, u = x / side;
        const uv = ((i >> 2) * side + y) * side * 4 + (i % 4) * side + x;
        let dye = 1 + n * .11, dirt = sand[y * side + x], shine = .13, relief = 0;
        if (i === fabric.skin) {
          const stubble = clamp((.4 - v) * 14) * clamp((.54 - Math.abs(u - .75)) * 7);
          dye = .94 + .06 * v + n * .085 - stubble * (.15 + n * .17);
          dirt *= .19;
        } else if (i === fabric.wool || i === fabric.webbing) {
          const coarse = i === fabric.webbing,
            warp = Math.sin(x * (coarse ? 1.58 : 2.1)),
            weft = Math.sin(y * (coarse ? 1.58 : 2.1)),
            seam = Math.min(x, side - x, y, side - y),
            fold = Math.sin(y * .23 + 1.65 * Math.sin(u * 9) + .04 * x);
          relief = (warp * weft * .23 + .17 * warp + .12 * weft) * (coarse ? 1 : .7);
          dye += relief + (coarse ? .045 : .12) * fold + Math.sin(x * .15 + y * .06) * .061;
          dye -= .13 * (1 - v) + Math.max(0, -fold - .75) * .5;
          if (seam < 4) dye *= .56;
          if (seam > 5 && seam < 8 && (x + y) % 9 < 6) dye += .36;
          shine = .065 + .09 * (1 - v);
        } else if (i === fabric.leather || isBoot) {
          const grain = Math.sin(.45 * y + Math.sin(x * .1 + y * .22) * 3 + n);
          relief = .15 * grain;
          dye += relief + Math.sin(u * 19 + v * 8) * .09;
          shine = .32 + n * .2;
          if (Math.min(x, y, side - x, side - y) < 7) dye *= 1.32;
        } else {
          const edge = Math.min(x, y, side - x, side - y) < 6;
          const scratch = Math.sin(.66 * x + y * 1.31 + Math.sin(x * .15)) > .96 && n > .24;
          dye += scratch || (edge && n > -.18) ? .43 : n * .2;
          shine = i === fabric.brass || scratch ? .87 : .35;
          if (i === fabric.net) {
            // A diamond cord net over chipped paint. Curved UVs follow the dome.
            const mesh = Math.min((x + 2 * y) % 32, (x + 2 * (side - y)) % 32);
            if (mesh < 4) {
              dye = mesh < 2 ? .45 : 1.39;
              relief = .45;
              shine = .08;
            }
          }
        }
        pixels[4 * uv] = clamp(dye * .61) * 255;
        pixels[4 * uv + 1] = dirt * 255;
        pixels[4 * uv + 2] = shine * 255;
        pixels[4 * uv + 3] = clamp(.5 + relief) * 255;
      }
  }
  const atlas = new T.DataTexture(pixels, 4 * side, 2 * side);
  atlas.magFilter = T.LinearFilter;
  atlas.minFilter = T.LinearMipmapLinearFilter;
  atlas.generateMipmaps = true;
  atlas.needsUpdate = true;
  return atlas;
}

let atlas;
const paint = new T.MeshPhongMaterial({ specular: 0x676455, shininess: 21 });
paint.onBeforeCompile = (shader) => {
  shader.uniforms.kitAtlas = { value: (atlas ??= finishAtlas()) };
  shader.vertexShader = 'attribute float swatch; varying vec2 kitUV;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
      kitUV=(vec2(mod(swatch,4.),floor(swatch/4.))+.019+.962*uv)/vec2(4.,2.);`
  );
  shader.fragmentShader = 'uniform sampler2D kitAtlas; varying vec2 kitUV;\n' + shader.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec4 fibre=texture2D(kitAtlas,kitUV);
      diffuseColor.rgb=mix(diffuseColor.rgb*(fibre.r/.61),vec3(.111,.079,.044),fibre.g);`)
    .replace('#include <specularmap_fragment>', 'float specularStrength=fibre.b;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal=normalize(normal+vec3(dFdx(fibre.a),dFdy(fibre.a),0.)*.28);`);
};

export function clothingBatch(type, list) {
  const swatches = list.map(part => part.finish);
  const id = type + ':' + swatches.join('');
  let geometry = patterns.get(id);
  if (!geometry) {
    geometry = new T.BufferGeometry();
    geometry.index = forms[type].index;
    Object.assign(geometry.attributes, forms[type].attributes);
    geometry.setAttribute('swatch', new T.InstancedBufferAttribute(new Float32Array(swatches), 1));
    patterns.set(id, geometry);
  }
  return new T.InstancedMesh(geometry, paint, list.length);
}
