'use strict';
// Deterministic input-only campaign runner. No state writes except camera rotation
// (the same two axes as mouse input), no damage shortcuts, no invulnerability.

for (const name of ['data', 'levels', 'radio', 'player', 'weapons', 'projectiles', 'enemies', 'waves'])
  require('../serious-ted/' + name + '.js');
const dt = 1 / 40;
function pilot(g, t) {
  const p = g.p,
    c = g.map.centres[g.area],
    to = (e) => ST.dist(p, e);
  const visible = (e) => g.map.trace(p, { x: e.x - p.x, z: e.z - p.z, y: e.y - p.y }, 1) === 1;
  const target = g.enemies
    .filter((e) => e.hp > 0 && visible(e))
    .sort((a, b) => to(a) - to(b) + (b.id === 16 ? 11 : 0) - (a.id === 16 ? 11 : 0))[0];
  let x, z;
  if (g.cleared > g.area) {
    const link = g.map.links[g.area] || g.map.exit;
    if (p.z > c.z - 39.5) {
      x = c.x;
      z = c.z - 40;
    } else if (Math.abs(link.x - p.x) > 0.6) {
      x = link.x;
      z = c.z - 40;
    } else {
      x = link.x;
      z = link.z - (g.area < 2 ? 24 : 0);
    }
  } else {
    // Stay in motion in the open centre. Collect the weapon on the way in.
    x = c.x + Math.sin(t * 0.96) * 8;
    z = c.z + Math.cos(t * 0.96) * 17;
    if (p.z > c.z + 21) {
      x = c.x;
      z = c.z + 20;
    }
  }
  const yaw = Math.atan2(x - p.x, p.z - z);
  if (target) {
    const desired = [14, 9, 6, 5, 4, 3, 1].find(
      (i) => p.owned[i] && (ST.weapons[i].pool < 0 || p.ammo[ST.weapons[i].pool] > 0),
    );
    ST.equip(g, desired);
    p.yaw = Math.atan2(target.x - p.x, p.z - target.z);
    p.pitch = Math.atan2((target.t.weak ?? target.y) - p.y, to(target));
  } else {
    p.yaw = yaw;
    p.pitch = 0;
  }
  const move = Math.min(1, Math.hypot(x - p.x, z - p.z) * 2);
  return {
    f: Math.cos(yaw - p.yaw) * move,
    s: Math.sin(yaw - p.yaw) * move,
    fire: !!target,
    special: !!target && to(target) < 28 && g.enemies.length > 3,
    use: g.cleared === 3,
    jump: !!target && to(target) < 4,
  };
}
for (let id = 0; id < 8; id++) {
  let g = ST.game({ id, difficulty: 0.55 });
  for (let i = 0; i < 40 * 510 && g.status === 'play'; i++) ST.update(g, pilot(g, i * dt), dt);
  console.log(
    id + 1,
    g.status,
    g.round,
    g.kills,
    Math.round(g.time) + ' s',
    g.p.hp + ' HP',
    g.status === 'won' ? '' : [g.p.x, g.p.z, g.enemies.length, g.enemies.slice(0, 3).map((e) => [e.id, e.x, e.z])],
  );
  if (g.status !== 'won') process.exitCode = 1;
}
