'use strict';
// Deterministic input-only campaign runner. No state writes except camera rotation
// (the same two axes as mouse input), no damage shortcuts, no invulnerability.

for (const name of ['data', 'levels', 'radio', 'player', 'weapons', 'projectiles', 'enemies', 'encounters', 'waves'])
  require('../serious-ted/' + name + '.js');
const dt = 1 / 40;
const difficulty = Number(process.argv[2] || 0.55);
function pilot(g, t, route) {
  const p = g.p,
    c = g.map.centres[g.area],
    to = (e) => ST.dist(p, e);
  const visible = (e) => g.map.trace(p, { x: e.x - p.x, z: e.z - p.z, y: e.y - p.y }, 1) === 1;
  let target = g.enemies
    .filter((e) => e.hp > 0 && visible(e))
    .sort((a, b) => to(a) - to(b) + (b.id === 16 ? 11 : 0) - (a.id === 16 ? 11 : 0))[0];
  let x, z;
  const task = g.task;
  if (task && !task.done && !(task.kind === 'guard' && task.started)) {
    x = task.x;
    z = task.z;
    if (route && task.kind === 'defend' && !task.started) {
      const station = g.map.stations[Number(route[g.defended.length])];
      const next = to(station) < 4 ? station : g.flow(p, station);
      x = next.x;
      z = next.z;
    }
    if (route === 'ramp' && g.flight && !task.crossed) {
      const ramp = g.map.runways[1];
      x = ramp.x;
      z = Math.abs(p.x - x) > 2 ? ramp.z + 28 : ramp.z - 2;
    }
    if (task.kind === 'generator') {
      target = task;
      if (to(task) < 14 && visible(task)) {
        x = p.x;
        z = p.z;
      }
    }
  } else if (g.cleared > g.area) {
    const link = g.map.links[g.area] || g.map.exit;
    if (g.area === 2) {
      x = link.x;
      z = link.z;
    } else if (route && g.map.stations.length && g.area === 1 && p.z > c.z - c.d / 2 + 11) {
      const next = g.flow(p, { x: link.x, z: c.z - c.d / 2 + 7 });
      x = next.x;
      z = next.z;
    } else if (p.z > c.z - c.d / 2 + 8) {
      x = c.x;
      z = c.z - c.d / 2 + 7;
    } else if (Math.abs(link.x - p.x) > 0.6) {
      x = link.x;
      z = c.z - c.d / 2 + 7;
    } else {
      x = link.x;
      z = link.z - link.d / 2 - 6;
    }
  } else {
    x = c.x + Math.sin(t * 0.96) * 7;
    z = c.z + Math.cos(t * 0.96) * 17;
    if (p.z > c.z + 21) {
      x = c.x;
      z = c.z + 20;
    }
    if (g.enemies.length <= 3 && target && !target.t.boss && to(target) > 6) {
      // Do not run back behind cover immediately after peeking round a corner.
      x = p.x;
      z = p.z;
    } else if (g.enemies.length < 4 && !target && g.enemies.length) {
      const goal = g.flow(p, g.enemies[0]);
      x = goal.x;
      z = goal.z;
    }
  }
  const yaw = Math.atan2(x - p.x, p.z - z);
  if (target) {
    const order =
      target === task
        ? [17]
        : target.t.boss
          ? [20, 14, 6, 5, 17]
          : g.enemies.length > 12
            ? [22, 14, 7, 9, 6, 5, 4, 3, 18, 25, 17]
            : target.t.hp > 200
              ? [20, 6, 5, 9, 25, 17]
              : [6, 5, 9, 25, 17];
    const desired = order.find((i) => p.owned[i] && (ST.weapons[i].pool < 0 || p.ammo[ST.weapons[i].pool] > 0));
    ST.equip(g, desired);
    p.yaw = Math.atan2(target.x - p.x, p.z - target.z);
    p.pitch = Math.atan2((target.t?.boss ? target.y + target.t.weak - target.t.y : target.y) - p.y, to(target));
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
    use: g.cleared === 3 || (!!task && to(task) < 3.25 &&
      (!route || task.kind !== 'defend' || task.id === Number(route[g.defended.length]))),
    jump: task?.kind === 'ride' ? !task.started && to(task) < 5 : !!target && to(target) < 4,
  };
}
function play(id, route) {
  let g = ST.game({ id, difficulty });
  let loaded = false, crossed;
  for (let i = 0; i < 40 * 510 && g.status === 'play'; i++) {
    ST.update(g, pilot(g, i * dt, route), dt);
    if (route && g.flight && !loaded) {
      g = ST.game({ save: JSON.parse(JSON.stringify(g.save)) });
      loaded = true;
    }
    if (g.flight && g.task.crossed && crossed === undefined)
      crossed = g.map.runways.findIndex((lane) => g.map.inside(lane, g.p.x, g.p.z));
  }
  if (id === 5 && route && g.defended.join('') !== route) process.exitCode = 1;
  if (id === 6 && route && (!loaded || crossed !== Number(route === 'ramp'))) process.exitCode = 1;
  console.log(
    id + 1,
    route || '',
    g.status,
    g.round,
    g.kills,
    Math.round(g.time) + ' s',
    g.p.hp + ' HP',
    g.status === 'won'
      ? ''
      : [ST.objective(g), g.p.x, g.p.z, g.enemies.length, g.enemies.slice(0, 3).map((e) => [e.id, e.x, e.z])],
  );
  if (g.status !== 'won') process.exitCode = 1;
}
if (process.argv[3] === 'routes') {
  for (const route of ['012', '021', '102', '120', '201', '210']) play(5, route);
  for (const route of ['ramp', 'express']) play(6, route);
} else for (let id = 0; id < 8; id++) play(id);
