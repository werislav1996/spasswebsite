// Adapted from last-boarding/navigation.js for a rolling local grid.
'use strict';
// A* on a 65 cm grid. Every shortcut and every integration step is checked against
// the current collision function. Scratch space is shared across successive searches.
export function navigation(open) {
  const pitch = 0.65,
    W = 135,
    H = 135,
    N = W * H;
  const cost = new Float32Array(N),
    score = new Float32Array(N),
    prev = new Int32Array(N);
  const heap = new Int32Array(N),
    slot = new Int32Array(N),
    cells = new Int8Array(N);
  let size = 0,
    origin = 0,
    left = 0;
  const x = (i) => (i % W) * pitch + left,
    z = (i) => Math.floor(i / W) * pitch + origin;
  function clear(a, b, u, v) {
    const length = Math.hypot(u - a, v - b);
    const steps = Math.max(1, Math.ceil(length * 6));
    // A long shortcut can graze a jamb before its first regular sample. Check
    // both ends more closely, including the final approach to a waypoint.
    if (length > 1) {
      for (const offset of [0.03, 0.09]) {
        const dx = ((u - a) * offset) / length,
          dz = ((v - b) * offset) / length;
        if (!open(a + dx, b + dz) || !open(u - dx, v - dz)) return false;
      }
    }
    for (let j = 1; j <= steps; j++)
      if (!open(a + ((u - a) * j) / steps, b + ((v - b) * j) / steps)) return false;
    return true;
  }
  function set(k, i) {
    heap[k] = i;
    slot[i] = k;
  }
  function push(i) {
    let k = slot[i] || ++size;
    while (k > 1 && score[i] < score[heap[k >> 1]]) {
      set(k, heap[k >> 1]);
      k >>= 1;
    }
    set(k, i);
  }
  function pop() {
    const top = heap[1],
      tail = heap[size--];
    slot[top] = -1;
    if (size) {
      let k = 1;
      while (2 * k <= size) {
        let child = 2 * k;
        if (child < size && score[heap[child + 1]] < score[heap[child]]) child++;
        if (score[tail] <= score[heap[child]]) break;
        set(k, heap[child]);
        k = child;
      }
      set(k, tail);
    }
    return top;
  }
  function route(a, b, u, v) {
    if (clear(a, b, u, v)) return [[u, v]];
    origin = b - 67 * pitch;
    left = a - 67 * pitch;
    size = 0;
    slot.fill(0);
    cells.fill(0);
    cost.fill(Infinity);
    const distance = (i) => Math.hypot(x(i) - u, z(i) - v);
    const start = Math.round((b - origin) / pitch) * W + Math.round((a - left) / pitch);
    let best = -1,
      least = Infinity;
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++) {
        const i = start + j * W + k;
        if (i < 0 || i >= N || !clear(a, b, x(i), z(i))) continue;
        cost[i] = Math.hypot(x(i) - a, z(i) - b);
        score[i] = cost[i] + distance(i);
        prev[i] = -1;
        push(i);
      }
    const offsets = [1, -1, W, -W, W + 1, W - 1, 1 - W, -W - 1];
    let exact = false,
      budget = 1400;
    while (size && budget--) {
      const i = pop(),
        d = distance(i);
      if (d < least) {
        least = d;
        best = i;
      }
      if (d < 0.58 && clear(x(i), z(i), u, v)) {
        best = i;
        exact = true;
        break;
      }
      if (d < 0.19) break;
      for (let n = 0; n < 8; n++) {
        const j = i + offsets[n];
        if (j < 0 || j >= N || slot[j] < 0 || cells[j] < 0 || Math.abs(x(i) - x(j)) > 0.66) continue;
        const g = cost[i] + pitch * (n < 4 ? 1 : Math.SQRT2);
        if (g >= cost[j] - 0.00001) continue;
        if (!cells[j]) cells[j] = open(x(j), z(j)) ? 1 : -1;
        if (cells[j] < 0 || !clear(x(i), z(i), x(j), z(j))) continue;
        cost[j] = g;
        score[j] = g + distance(j);
        prev[j] = i;
        push(j);
      }
    }
    if (best < 0) return [];
    const path = [];
    if (exact) path.push([u, v]);
    for (let i = best; i >= 0; i = prev[i]) path.push([x(i), z(i)]);
    // Pull the string around corners. An inaccessible target gets its closest reachable landing.
    const result = [];
    for (let j = path.length - 1; j >= 0;) {
      while (j > 0 && clear(a, b, ...path[j - 1])) j--;
      [a, b] = path[j--];
      result.push([a, b]);
    }
    return result;
  }
  return { route, clear };
}
