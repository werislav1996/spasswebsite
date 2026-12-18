// Weighted strip simulation. Longitudinal waves lag changes in thrust and yaw.
const T = THREE,
  { sin, cos, abs, PI } = Math;
export function mantle(scout = false) {
  const g = new T.BufferGeometry(),
    cols = 32,
    rows = 24;
  const pos = new T.BufferAttribute(new Float32Array((cols + 1) * (rows + 1) * 3), 3);
  const colors = [],
    uv = [],
    indices = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        v = j / rows,
        k = j * (cols + 1) + i;
      const edge = Math.min(cols - i, i),
        thread =
          edge === 1 ||
          j === rows - 2 ||
          (j === rows - 4 && edge % 4 === 0) ||
          (j === rows - 5 && edge % 4 === 1);
      const c = new T.Color(
        thread
          ? 0xaf8646
          : scout
            ? sin(u * 31 + sin(v * 39)) * cos(v * 12 + u * 15) > 0.26
              ? 0x434d49
              : 0x2f3a39
            : 0x9e1526
      );
      c.multiplyScalar(0.77 + 0.19 * cos(9 * PI * u) - 0.19 * v + 0.062 * sin(55 * u + 8 * v));
      colors.push(c.r, c.g, c.b);
      uv.push(u, v);
      if (i < cols && j < rows) indices.push(k, k + 1, k + cols + 1, k + cols + 1, k + 1, k + cols + 2);
    }
  g.setAttribute('position', pos);
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  const mesh = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.98 })
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  let impulse = 0,
    lean = 0,
    prev = 0;
  function update(t, dt, speed, turn, hit) {
    impulse +=
      (Math.min(1.7, speed * 0.123 + hit * 0.6 + Math.max(0, prev - speed) * 0.2) - impulse) *
      (1 - Math.exp(-5 * dt));
    lean += (Math.max(-1, Math.min(1, turn * 0.33)) - lean) * (1 - Math.exp(-4 * dt));
    prev = speed;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows,
          f = u * 2 - 1,
          a = abs(f),
          drag = v * v;
        const fold = sin(11 * PI * u + v * 1.64 + 0.31 * sin(t * 3 - v * 4));
        const x = f * (0.401 + 0.094 * v) + drag * (0.069 * sin(t * 1.88 - 4 * v) + lean * 0.31);
        const y =
          0.216 +
          0.24 * a ** 4 -
          v * (scout ? 0.852 : 1.039) -
          v * 0.23 * a ** 4 +
          drag * (0.169 * impulse + 0.037 * sin(t * 3 + u * 6));
        const z =
          0.493 +
          0.056 * fold +
          0.11 * sin(v * PI) +
          0.451 * v * impulse +
          0.077 * v * sin(4 * t - 6 * v + u * 4);
        pos.setXYZ(j * (cols + 1) + i, x, y + (j === rows ? sin(172 * u) * 0.026 : 0), z);
      }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  }
  function reset() {
    impulse = lean = prev = 0;
    update(0, 0, 0, 0, 0);
  }
  reset();
  return { mesh, update, reset };
}
