'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
global.Pain = {};
require('../assets/cast/three.min.js');
require('../max-pain/surfaces.js');
const { create, describe, forBlock, shader } = Pain.surfaces;
const texture = create(THREE);
const { width, height, depth, data } = texture.image;
assert.equal(texture.isDataArrayTexture, true);
assert.equal(texture.wrapS, THREE.RepeatWrapping);
assert.equal(texture.wrapT, THREE.RepeatWrapping);
assert.equal(texture.generateMipmaps, true);
assert.equal(texture.minFilter, THREE.LinearMipmapLinearFilter);
assert.deepEqual([width, height, depth], [256, 256, 11]);
assert.deepEqual(data, create(THREE).image.data, 'same material texels on reload');
const example = (finish, parent, shapeKey = 'box') => ({
  finish,
  parent,
  shapeKey,
  scale: new THREE.Vector3(1, 0.26, 0.61),
  tint: new THREE.Color(0x253445),
});
const finishes = [
  'oak',
  'steel',
  'enamel',
  'leather',
  'cloth',
  'concrete',
  'carton',
  'ceiling',
  'ice',
  'rubber',
  'glass',
];
const layers = new Set();
for (const finish of finishes) {
  const [layer, frequency] = describe(example(finish), 4);
  assert.ok(layer >= 1 && layer <= depth && frequency > 0);
  layers.add(layer);
  const start = (layer - 1) * width * height * 4;
  const low = [255, 255, 255, 255],
    high = [0, 0, 0, 0];
  for (let pos = start; pos < start + width * height * 4; pos += 4)
    for (let i = 0; i < 4; i++) {
      low[i] = Math.min(low[i], data[pos + i]);
      high[i] = Math.max(high[i], data[pos + i]);
    }
  assert.ok(high[0] - low[0] > 50 && high[1] > low[1] && high[3] > 0, finish);
  // The vertical streaks on glass only refract horizontally at 8 bits.
  if (finish === 'glass') assert.deepEqual([low[2], high[2]], [128, 128]);
  else assert.ok(high[2] > low[2], finish);
}
assert.equal(layers.size, depth);
const table = { finish: forBlock({ kind: 'table' }, 'diner') };
const top = example(undefined, table);
const oak = describe(top, 7);
assert.deepEqual(oak, describe(example('oak'), 7));
table.rotation = { x: Math.PI / 2 };
table.position = { x: 2, y: 0.8, z: -14 };
assert.deepEqual(describe(top, 7), oak);
assert.deepEqual(
  describe(example(undefined, { finish: 'carton', parent: table }), 7),
  describe(example('carton'), 7),
);
assert.equal(forBlock({ style: 'swing' }, 'diner'), 'enamel');
assert.equal(forBlock({ kind: 'pillar' }, 'garage'), 'concrete');
assert.equal(describe(example(undefined, { actorRole: 'martin' }), 0), null);
assert.ok(describe(example('cloth', { actorRole: 'martin' }, 'bar1.26'), 0)[0] < 0);
const program = { ...THREE.ShaderLib.lambert, uniforms: {} };
shader(program, texture);
assert.equal(program.uniforms.painPatterns.value, texture);
assert.match(program.vertexShader, /mat3\(instanceMatrix\)/);
assert.match(program.fragmentShader, /texture\(painPatterns,/);
assert.match(program.fragmentShader, /outgoingLight\+=painGloss/);
const html = fs.readFileSync(path.join(__dirname, '../max-pain/index.html'), 'utf8');
for (const file of ['surfaces', 'floors', 'walls']) {
  const src = html.indexOf('src="' + file + '.js"');
  assert.ok(src > 0 && src < html.indexOf('src="view.js"'));
}
console.log('MAX PAIN · 11 material layers, local coordinates, actor masks and Lambert hooks passed.');
