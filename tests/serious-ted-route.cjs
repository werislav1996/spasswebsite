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
  if (route === 'workshop' && g.area === 1 && (!p.owned[16] || (p.x < 17 && p.z > -173))) {
    // Follow the ruts off the bridge, enter head-on, pick up the saw and leave by the far end.
    x = 2;
    z = p.z > -134 ? -135 : -174;
  } else if (task && !task.done && !(task.kind === 'guard' && task.started)) {
    x = task.x;
    z = task.z;
    if (route === 'delivery' && task.kind === 'guard' && g.area === 1) {
      if (p.z > -121) {
        x = 33;
        z = -122;
      } else if (p.x < 52) {
        x = 55;
        z = -138;
      }
    }
    if (route === 'gallery' && g.id === 2 && g.area === 1 && task.kind === 'key') {
      if (p.z > -134) {
        x = -42;
        z = -135;
      } else if (p.z > -157) {
        x = -71;
        z = -158;
      } else if (p.z > -176) {
        x = -77;
        z = -177;
      } else if (p.z > -205) {
        x = -77;
        z = -206;
      } else if (p.z > -220) {
        x = -73;
        z = -221;
      } else if (p.x < -53) {
        x = -52;
        z = -225;
      }
    }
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
    const alternate = ['delivery', 'channel', 'viaduct', 'service'].includes(route);
    const side = alternate && g.map.floors.find((a) => a.bypass && a.link === g.area + 1);
    const link = side || g.map.links[g.area] || g.map.exit;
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
    // Use the open width of the pass when the second flanks arrive.
    const flank = (route === 'workshop' && g.area === 1) || (['viaduct', 'service'].includes(route) && g.area === 2);
    const span = flank ? 16 : g.id === 4 && g.area === 2 ? 12 : 7;
    x = c.x + Math.sin(t * 0.96) * span;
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
    // On the summit pass the second wave crosses the bunkers. Use the
    // piercing laser along open ranks before spending rockets on cover.
    const pass = g.id === 4 && g.area === 2;
    const order =
      target === task
        ? [17]
        : target.t.boss
          ? [20, 14, 6, 5, 17]
          : g.enemies.length > 12
            ? [22, 14, ...(pass ? [9, 7] : [7, 9]), 6, 5, 4, 3, 18, 25, 17]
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
    use:
      g.cleared === 3 ||
      (!!task && to(task) < 3.25 && (!route || task.kind !== 'defend' || task.id === Number(route[g.defended.length]))),
    jump: task?.kind === 'ride' ? !task.started && to(task) < 5 : !!target && to(target) < 4,
  };
}
function play(id, route) {
  let g = ST.game({ id, difficulty });
  let loaded = false,
    crossed,
    gallery = false,
    sideTrips = 0;
  for (let i = 0; i < 40 * 510 && g.status === 'play'; i++) {
    ST.update(g, pilot(g, i * dt, route), dt);
    for (const a of g.map.floors)
      if (a.bypass && Math.abs(a.z - g.p.z) < 1 && g.map.inside(a, g.p.x, g.p.z)) sideTrips |= 1 << a.link;
    if (g.id === 2 && g.area === 1 && g.p.x < -73 && g.p.z < -176 && g.p.z > -207) gallery = true;
    if (route && g.flight && !loaded) {
      g = ST.game({ save: JSON.parse(JSON.stringify(g.save)) });
      loaded = true;
    }
    if (g.flight && g.task.crossed && crossed === undefined)
      crossed = g.map.runways.findIndex((lane) => g.map.inside(lane, g.p.x, g.p.z));
  }
  if (route === 'workshop' && !g.p.owned[16]) throw Error('Did not collect the workshop saw');
  if (['delivery', 'viaduct', 'channel', 'service'].includes(route)) {
    for (const a of g.map.floors.filter((a) => a.bypass))
      if (!(sideTrips & (1 << a.link))) throw Error('Missed alternate span ' + a.link);
  }
  if (id === 2 && route && gallery !== (route === 'gallery')) process.exitCode = 1;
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
if (process.argv[3] === 'explore') {
  ['workshop', 'channel', 'gallery', 'delivery', 'viaduct', '210', 'ramp', 'service'].forEach((route, id) =>
    play(id, route),
  );
} else if (process.argv[3] === 'pyramids') {
  for (const route of ['hall', 'gallery']) play(2, route);
} else if (process.argv[3] === 'routes') {
  for (const route of ['012', '021', '102', '120', '201', '210']) play(5, route);
  for (const route of ['ramp', 'express']) play(6, route);
} else for (let id = 0; id < 8; id++) play(id);
