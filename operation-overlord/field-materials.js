import { seeded } from './campaign.js';
const T = window.THREE;
const finishes = new Map();

// Each material covers a measured patch, independent of the size of its instances.
// Textures are created once per game, even if a section is unloaded and revisited.
function sheet(size) {
  const paper = document.createElement('canvas');
  paper.width = paper.height = size;
  return paper.getContext('2d', { willReadFrequently: true });
}
function repeat(tex) {
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
function relief(ctx, scale) {
  const n = ctx.canvas.width, mask = n - 1, a = ctx.getImageData(0, 0, n, n).data;
  const out = new Uint8Array(n * n * 4);
  const value = (x, y) => a[4 * ((x & mask) + n * (y & mask)) + 1];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = (value(x - 1, y) - value(x + 1, y)) * scale;
      const dy = (value(x, y + 1) - value(x, y - 1)) * scale;
      const k = 127 / Math.hypot(dx, dy, 1), i = 4 * (x + (n - y - 1) * n);
      out[i] = 128 + k * dx;
      out[i + 1] = 128 + k * dy;
      out[i + 2] = 128 + k;
      out[i + 3] = 255;
    }
  const map = new T.DataTexture(out, n, n);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  return repeat(map);
}
function grain(c, rand, n, count, max, colours) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = colours[i % colours.length];
    c.fillRect(rand() * n, rand() * n, 0.3 + rand() * max, 0.4 + rand() * max);
  }
}
function wallTexture(kind) {
  const n = 256, rand = seeded(832 + kind.length * 64), c = sheet(n);
  c.fillStyle = '#e4e0d6';
  c.fillRect(0, 0, n, n);
  if (kind === 'wood') {
    for (let j = 0; j < 8; j++) {
      const y = j * 32;
      c.fillStyle = j % 2 ? '#ffeedc' : '#d6c7b1';
      c.fillRect(0, y, n, 32);
      for (let k = 0; k < 40; k++) {
        c.strokeStyle = k % 3 ? '#3c180c39' : '#ffedcc99';
        c.lineWidth = rand() * 1.7;
        const u = rand() * 255, v = y + rand() * 32;
        c.beginPath();
        c.moveTo(u, v);
        c.bezierCurveTo(u - 33, v + rand() * 4, u - 49, v - rand() * 4, u - rand() * 171, v);
        c.stroke();
      }
      c.fillStyle = '#28190bb5';
      c.fillRect(0, y, n, 1.1);
      c.fillRect(8, y + 6, 2, 2);
      c.fillRect(8, y + 24, 2, 2);
      c.fillStyle = '#ffffffa3';
      c.fillRect(0, y + 1, n, 1);
    }
  } else if (kind === 'jute') {
    for (let y = 0; y < n; y += 4)
      for (let x = 0; x < n; x += 4) {
        c.fillStyle = '#7964459c';
        c.fillRect(x, y, 4, 1.3);
        c.fillRect(x, y, 1, 4);
        c.fillStyle = rand() > 0.4 ? '#fff6da' : '#f7ecd6c9';
        if ((x + y) % 8) c.fillRect(x + 1, y + 1, 2.3, 4);
        else c.fillRect(x, y + 1, 4, 2.4);
      }
    grain(c, rand, n, 900, 2, ['#5a37244a', '#f3dec785']);
  } else if (kind === 'metal') {
    for (let i = 0; i < 83; i++) {
      const x = rand() * n, y = rand() * n, r = 1 + rand() * 14;
      const spot = c.createRadialGradient(x, y, 0, x, y, r);
      spot.addColorStop(0, '#a34719e0');
      spot.addColorStop(1, '#a94d1730');
      c.fillStyle = spot;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 245; i++) {
      const x = rand() * n, y = rand() * n, len = rand() * 16;
      c.fillStyle = '#413d3947';
      c.fillRect(x, y, len, 1.4);
      c.fillStyle = '#ffffffba';
      c.fillRect(x, y + 1.4, len, 0.9);
    }
    grain(c, rand, n, 7300, 2, ['#57271651', '#dfd9cc6e', '#39272134']);
  } else {
    // Board marks, pits, tie holes and branching cracks in cast concrete.
    for (let row = 0; row < n; row += 32) {
      c.fillStyle = '#342f233b';
      c.fillRect(0, row, n, 1);
      c.fillStyle = '#ffffffca';
      c.fillRect(0, row + 1, n, 0.8);
      for (let i = 0; i < 56; i++) {
        c.fillStyle = i % 2 ? '#a69d8a54' : '#ffffff65';
        c.fillRect(rand() * n, row + rand() * 30, rand() * 72, 0.6 + rand() * 1.3);
      }
    }
    for (let i = 0; i < 41; i++) {
      c.fillStyle = '#3c3c2842';
      c.fillRect(rand() * n, rand() * n, 1 + rand() * 6, 3 + rand() * 28);
    }
    grain(c, rand, n, 11500, 2.1, ['#312d255e', '#ffffebac', '#534d4054']);
    for (let k = 0; k < 3; k++) {
      let x = rand() * n, y = rand() * n;
      c.beginPath();
      c.moveTo(x, y);
      for (let i = 0; i < 17; i++) c.lineTo((x += rand() * 9 - 5), (y += rand() * 5));
      c.strokeStyle = '#3a393291';
      c.lineWidth = 0.9;
      c.stroke();
    }
    for (const x of [39, 155]) for (const y of [49, 177]) {
      c.beginPath();
      c.arc(x, y, 2, 0, Math.PI * 2);
      c.fillStyle = '#443e349c';
      c.fill();
    }
  }
  return c;
}
export function fieldMaterial(kind) {
  if (finishes.has(kind)) return finishes.get(kind);
  const c = wallTexture(kind);
  const m = new T.MeshPhongMaterial({
    map: repeat(new T.CanvasTexture(c.canvas)),
    normalMap: relief(c, kind === 'jute' ? 0.006 : 0.004),
    shininess: kind === 'metal' ? 36 : 7,
    specular: kind === 'metal' ? 0x52524d : 0x10100d,
  });
  const metres = { wood: 1.93, stone: 2.2, jute: 0.68, metal: 1.27 }[kind];
  m.onBeforeCompile = (shader) => {
    shader.uniforms.patchSize = { value: metres };
    shader.vertexShader =
      'uniform float patchSize; varying vec3 surfaceLocal;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
        vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        surfaceLocal=position;
        vec3 pos=position*extent;
        vec3 weight=abs(normal);
        vec2 uvWorld=weight.y>max(weight.x,weight.z)?pos.xz:(weight.x>weight.z?pos.zy:pos.xy);
        vMapUv=uvWorld/patchSize+instanceMatrix[3].xz*.217;
        vNormalMapUv=vMapUv;`);
    const shade = kind === 'jute'
      ? 'diffuseColor.rgb*=.64+.40*smoothstep(-.4,.09,surfaceLocal.y); diffuseColor.rgb*=.7+.3*smoothstep(.006,.03,abs(surfaceLocal.y-.05));'
      : kind === 'metal'
        ? 'diffuseColor.rgb+=.065*smoothstep(.475,.5,min(abs(surfaceLocal.x),abs(surfaceLocal.y)));'
        : 'diffuseColor.rgb*=.76+.27*smoothstep(-.51,-.16,surfaceLocal.y);';
    shader.fragmentShader = 'varying vec3 surfaceLocal;\n' +
      shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + shade);
  };
  m.customProgramCacheKey = () => 'field-' + kind;
  finishes.set(kind, m);
  return m;
}

// Three independent tileable detail masks packed into one texture sample. Material
// weights come from the terrain, so changes of surface do not tile with the grain.
let earth;
export function earthMaterial() {
  if (earth) return earth;
  const rand = seeded(6412), size = 256, c = sheet(size);
  c.fillStyle = '#d4d4d4';
  c.fillRect(0, 0, size, size);
  const pixels = c.getImageData(0, 0, size, size);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] = 114 + rand() * 140;
    pixels.data[i + 1] = 132 + rand() * 100;
    pixels.data[i + 2] = 126 + rand() * 114;
  }
  c.putImageData(pixels, 0, 0);
  for (let j = 0; j < 1600; j++) {
    const x = rand() * size, y = rand() * size, r = 0.45 + rand() * 2.9;
    c.fillStyle = '#ba25bac2';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.69, rand() * 3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#c6f2b0da';
    c.fillRect(x - 0.52 * r, y - 0.49 * r, r, 0.86);
    c.fillStyle = j % 2 ? '#b5b3ffcc' : '#b2b225aa';
    c.fillRect(rand() * size, rand() * size, 0.82, 2 + rand() * 6);
  }
  earth = new T.MeshPhongMaterial({
    vertexColors: true, map: repeat(new T.CanvasTexture(c.canvas)),
    specular: 0x33352d, shininess: 21,
  });
  earth.onBeforeCompile = (shader) => {
    shader.vertexShader = 'attribute vec3 groundKind;varying vec3 kind;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nkind=groundKind;vMapUv=position.xz*.355;');
    shader.fragmentShader = 'varying vec3 kind;\n' + shader.fragmentShader
      .replace('#include <map_fragment>', `
        vec3 fine=texture2D(map,vMapUv).rgb;
        vec3 broad=texture2D(map,vMapUv.yx*0.27).rgb;
        vec3 detail=.51+.57*fine+.19*broad;
        diffuseColor.rgb*=mix(mix(detail.r,detail.g,kind.x),detail.b,kind.y);
      `)
      .replace('#include <specularmap_fragment>', 'float specularStrength=.035+.89*kind.z;');
  };
  return earth;
}
