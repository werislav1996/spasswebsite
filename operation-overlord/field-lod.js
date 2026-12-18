// Distant soldiers use articulated instance batches rather than hundreds of
// invisible skeletons. All distances still carry a weapon, a pose and a flash.
import { clamp } from './campaign.js';

const T = window.THREE;

export function fieldLOD(scene) {
  const matrix = new T.Matrix4(), body = new T.Matrix4(), part = new T.Object3D();
  const tint = new T.Color(), cloth = new T.MeshLambertMaterial();
  const boxes = new T.InstancedMesh(new T.BoxGeometry(), cloth, 2048);
  const round = new T.InstancedMesh(new T.SphereGeometry(.5, 8, 5), cloth, 768);
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  const c = glow.getContext('2d');
  const light = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [i, col] of [[0, '#ffffed'], [.13, '#fffce6'], [.29, '#ffbf43cc'], [.58, '#ff540b5c'], [1, '#ff590000']])
    light.addColorStop(i, col);
  c.fillStyle = light;
  c.fillRect(0, 0, 64, 64);
  c.fillStyle = '#ffe29a';
  for (let i = 0; i < 6; i++) {
    c.translate(32, 32);
    c.rotate(1.04);
    c.translate(-32, -32);
    c.beginPath();
    c.moveTo(30, 32); c.lineTo(32, i % 2 ? 17 : 8); c.lineTo(34, 32); c.fill();
  }
  const sparks = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(glow), blending: T.AdditiveBlending,
    transparent: true, depthWrite: false, fog: false, toneMapped: false,
  }), 128);
  sparks.renderOrder = 9;
  const batches = [boxes, round, sparks];
  for (const mesh of batches) {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    scene.add(mesh);
  }
  function begin() {
    for (const mesh of batches) mesh.count = 0;
  }
  function piece(mesh, colour, x, y, z, w, h, d, tilt = 0) {
    if (mesh.count === mesh.instanceMatrix.count) return;
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    part.rotation.set(tilt, 0, 0);
    part.updateMatrix();
    matrix.multiplyMatrices(body, part.matrix);
    mesh.setMatrixAt(mesh.count, matrix);
    mesh.setColorAt(mesh.count++, tint.setHex(colour));
  }
  function actor(a, distance, t) {
    const axis = a.side === 'axis';
    const coat = axis ? 0x444d49 : 0x73734a;
    const helmet = axis ? 0x2a3334 : 0x474d32;
    const down = !a.hp || a.pose === 'prone' || a.wounded || a.down > t;
    const travel = Math.sin(a.phase || 0) * clamp(a.speed / 2.8);
    const bend = down ? 0 : a.duck || 0;
    const shift = Math.abs(travel) * .04 - .43 * bend;
    part.position.set(a.x, a.y + (down ? .22 : 0), a.z);
    part.rotation.set(down ? -1.48 : 0, -a.yaw, 0, 'YXZ');
    part.scale.setScalar(1);
    part.updateMatrix();
    body.copy(part.matrix);
    const near = distance < 79, far = distance > 151;
    piece(boxes, coat, 0, 1.1 + shift, 0, .51, .66, .34, -.15 * bend);
    piece(near ? round : boxes, helmet, 0, 1.61 + shift, -.07, .37, .22, .38);
    piece(boxes, 0x9c684d, 0, 1.46 + shift, -.09, .24, .18, .23);
    if (far) piece(boxes, helmet, 0, .42 + shift / 2, 0, .42, .81 + shift, .32, travel * .22);
    else for (const sign of [-1, 1]) {
      const step = sign * travel;
      piece(boxes, helmet, sign * .123, .425 + shift / 2, step * .16, .201, .831 + shift, .236, step * .42);
      piece(near ? round : boxes, coat, sign * .257, 1.22 + shift, -.16, .172, .19, .52, -.3 + step * .18);
      if (near) piece(boxes, 0x342a21, sign * .123, .086, step * .29 - .04, .21, .17, .344);
    }
    if (!a.station && a.pose !== 'gun' && !a.wounded && a.side !== 'civil')
      piece(boxes, 0x251e19, .147, 1.31 + shift, -.426, .078, .113, .92, a.pitch || 0);
    if (near) {
      piece(boxes, 0x4d4532, 0, 1.14 + shift, .226, .42, .48, .24);
      piece(boxes, 0x312921, 0, .963 + shift, 0, .534, .095, .392);
      piece(round, helmet, 0, 1.565 + shift, -.069, .383, .062, .435);
    }
  }
  function flash(at, camera, distance, power) {
    if (sparks.count === sparks.instanceMatrix.count) return;
    part.position.copy(at);
    part.quaternion.copy(camera.quaternion);
    part.rotateZ(distance * 2 + power);
    part.scale.setScalar(Math.max(.31, Math.min(2.7, .021 * distance)) * power);
    part.updateMatrix();
    sparks.setMatrixAt(sparks.count++, part.matrix);
  }
  function finish() {
    for (const mesh of batches) {
      mesh.visible = !!mesh.count;
      if (mesh.visible) {
        for (const data of [mesh.instanceMatrix,mesh.instanceColor]) {
          if (!data) continue;
          data.clearUpdateRanges();
          data.addUpdateRange(0, mesh.count * data.itemSize);
          data.needsUpdate = true;
        }
      }
    }
  }
  return { begin, actor, flash, finish };
}
