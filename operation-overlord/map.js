import { dist, ground, road, clamp, mounts, active } from './campaign.js';
// Local field sketch derived from the playable terrain and surviving cover.
export function fieldMap(canvas, g) {
  const c = canvas.getContext('2d'),
    s = g.s,
    p = s.p,
    q = g.mission.target(),
    ted = s.actors[0];
  const order = active(s);
  const other = order.choice && (s.detour === order.choice.id ? order : order.choice.other);
  const ox = (p.x + q.x) / 2,
    oz = (p.z + q.z) / 2;
  const scale = Math.min(
    6.3,
    244 / (dist(q, p) + 14),
    other ? 365 / (Math.abs(other.x - ox) + 1) : Infinity,
    other ? 130 / (Math.abs(other.z - oz) + 1) : Infinity
  );
  const X = (x) => 440 + (x - ox) * scale,
    Y = (z) => 168 + (z - oz) * scale;
  const width = (canvas.width = 880),
    height = (canvas.height = 336);
  c.fillStyle = '#d6caab';
  c.fillRect(0, 0, width, height);
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4) {
      const u = ox + (x - 440) / scale,
        v = oz + (y - 168) / scale,
        h = ground(u, v);
      if (v > -4 || (v < -1060 && v > -1082 && Math.abs(u) > 4)) c.fillStyle = '#9badac';
      else if (Math.abs(u - road(v)) < 4 && v < -335) c.fillStyle = '#f3dfb7';
      else if (v < -106)
        c.fillStyle = Math.abs(h % 2) < 0.16 && Math.abs(h - 6) > 0.2 ? '#9c9570' : '#c3c2a0';
      else continue;
      c.fillRect(x, y, 4, 4);
    }
  c.strokeStyle = '#574c3640';
  c.lineWidth = 1;
  for (let u = -450; u < 450; u += 15) {
    c.beginPath();
    c.moveTo(X(u), 0);
    c.lineTo(X(u), height);
    c.stroke();
  }
  for (let z = -1455; z < 300; z += 15) {
    c.beginPath();
    c.moveTo(0, Y(z));
    c.lineTo(width, Y(z));
    c.stroke();
  }
  for (const b of g.world.solids) {
    if (s.broken[b.id] || Math.abs(Y(b.z) - 168) > 250 || b.minY > ground(b.x, b.z) + 2.25) continue;
    c.fillStyle = b.mat === 'wood' ? '#726f45' : b.mat === 'metal' ? '#535858' : '#786d59';
    c.fillRect(X(b.minX), Y(b.minZ), Math.max(2, b.w * scale), Math.max(2, b.d * scale));
  }
  c.strokeStyle = '#943d2e';
  c.lineWidth = 2.5;
  c.setLineDash([6, 8]);
  c.beginPath();
  c.moveTo(X(p.x), Y(p.z));
  if (g.opts.guide && !s.activity && !s.mount) for (const [x, z] of g.route || []) c.lineTo(X(x), Y(z));
  c.lineTo(X(q.x), Y(q.z));
  c.stroke();
  c.setLineDash([]);
  function dot(a, name, color, r = 8) {
    const x = X(a.x),
      y = Y(a.z);
    if (x < 4 || x > 876 || y < 4 || y > 332) return;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = '#fff3ca';
    c.lineWidth = 2;
    c.stroke();
    if (!name) return;
    c.font = 'bold 20px monospace';
    c.fillStyle = '#f2e5c9';
    const w = c.measureText(name).width + 8;
    const u = clamp(name === 'TED' ? x - w - 12 : x + 12, 3, width - w - 2),
      v = clamp(y + (name === 'MARTIN' ? 22 : -18), 16, height - 15);
    c.fillRect(u, v - 13, w, 25);
    c.fillStyle = color;
    c.fillText(name, u + 4, v + 6);
  }
  for (const a of s.actors) if (a.side === 'us' && a.hp > 0 && a !== ted) dot(a, '', '#3d624c', 4);
  for (const [key, m] of Object.entries(mounts)) if (key !== 'rear') dot(m, '', '#2b3132', 5);
  dot(ted, 'TED', '#395b34');
  dot(p, 'MARTIN', '#29476c');
  if (other) dot(other, 'WAHL', '#65502a', 7);
  dot(q, 'ZIEL', '#8a3128', 10);
  c.fillStyle = '#433925';
  c.font = 'bold 19px monospace';
  c.fillText('↑ N', 18, 29);
  c.fillRect(20, 307, 10 * scale, 4);
  c.fillText('10 m', 26 + 10 * scale, 316);
}
