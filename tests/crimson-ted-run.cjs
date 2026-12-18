'use strict';
// Deterministische Eingaben eines einfachen Testspielers, ohne direkte Änderungen am Spielzustand.
for (const file of ['data', 'campaign', 'game', 'combat', 'horde', 'arsenal', 'bestiary', 'talents'])
  require('../crimson-ted/' + file);
const { dist, angle, vec, missions, Game } = CT;
const { sin, cos, PI } = Math;
function run(m, seed, mode = 0, Simulation = Game) {
  const g = new Simulation({ mode, mission: m.id, seed, difficulty: 1, day: '2026-12-17' });
  let danger = null;
  for (let frame = 0; frame < 60 * (mode ? 230 : 145); frame++) {
    if (g.state === 'perk') {
      const keys = [
        'nine',
        'glass',
        'double',
        'power',
        'blast',
        'shield',
        'leech',
        'tempo',
        'hp',
        'life',
        'chain',
        'burn',
        'vamp',
        'crit',
        'regen',
        'mag',
      ];
      let j = keys.map((k) => g.choices.findIndex((o) => o.key === k)).find((i) => i !== -1);
      g.select(j ?? 0);
    }
    if (g.state !== 'play') break;
    const p = g.p,
      o = g.ally,
      t = m.type;
    function closest(list, center = p) {
      let best,
        bestD = Infinity;
      for (const e of list) {
        const d = dist(e, center);
        if (d < bestD) {
          best = e;
          bestD = d;
        }
      }
      return best;
    }
    const active = g.enemies.filter((e) => !e.guard && !e.ghost),
      near = closest(active),
      focus = closest(active.filter((e) => e.id === m.focus));
    const nest = closest(active.filter((e) => e.nest)),
      allyTarget = o && closest(active, o);
    const enemy =
      near && dist(near, p) < 140
        ? near
        : allyTarget && dist(allyTarget, o) < 165
          ? allyTarget
          : nest || (t === 'hunt' && focus) || near;
    const aim = enemy ? angle(p, enemy) : 0;
    const target =
      t === 'escape'
        ? g.targets[0]
        : t === 'rescue' && !g.progress
          ? o
          : t === 'escort' || t === 'rescue'
            ? g.targets[0]
            : t === 'collect'
              ? closest(g.targets)
              : t === 'protect'
                ? o
                : t === 'defend'
                  ? g.targets[0]
                  : nest;
    let dir = g.time * 0.92,
      speed = 1;
    if (target) {
      dir = angle(p, target);
      if (t === 'protect') {
        dir = angle(p, o) + (dist(p, o) < 145 ? 1.74 : 0.74);
      } else if (t === 'defend' && seed > 1) {
        dir = angle(p, target) + (dist(p, target) < 116 ? 1.74 : 0.82);
      } else if (dist(p, target) < (t === 'defend' ? 90 : t === 'nest' ? 240 : 22)) speed = 0;
    } else if (near) {
      const d = dist(p, near);
      dir = d < 180 ? aim + PI * 0.81 : d < 325 ? aim + PI * (g.boss?.id === 30 ? 0.7 : 0.5) : aim;
      if (Math.hypot(p.x, p.y) > 830) dir = angle(p, { x: 0, y: 0 });
    }
    if (g.ally && (t === 'escort' || (t === 'rescue' && g.progress)) && dist(p, o) > 156) speed = 0;
    if (speed) {
      const obs = closest(g.props, vec(p, dir, 48));
      if (obs && dist(obs, vec(p, dir, 48)) < obs.r + 19)
        dir = angle(p, obs) + (sin(dir - angle(p, obs)) > 0 ? 1 : -1) * 1.46;
    }
    danger = near && dist(p, near) < 110;
    const dash =
      (g.boss?.id === 30 && near && dist(p, near) < 145) ||
      (t === 'escape' && dist(p, target) > 240) ||
      (!target && danger && g.p.hp < 50);
    g.step(1 / 60, {
      aim,
      fire: !!enemy,
      x: cos(dir) * speed,
      y: sin(dir) * speed,
      dash,
      special: danger,
      take: g.nearDrop && (mode ? g.id === 0 || g.nearDrop.rank > g.rank : g.nearDrop.rank >= 2 && g.rank < 2),
    });
  }
  return g;
}
module.exports = run;
if (require.main === module) {
  let wins = 0;
  for (const m of missions) {
    let g, seed;
    for (seed = 1; seed <= 4; seed++) {
      g = run(m, seed);
      if (g.state === 'won') {
        wins++;
        break;
      }
    }
    console.log(m.id + 1, m.type, g.state, g.time.toFixed(1), g.kills, Math.floor(g.progress), seed, g.reason);
  }
  console.log(wins, '/ 48');
  if (wins !== 48) process.exitCode = 1;

  for (let mode = 1; mode < 8; mode++) {
    const g = run({}, 9, mode);
    console.log(CT.modes[mode], g.state, Math.floor(g.time), 's', g.kills, 'K.O.', g.bossKills, 'Bosse');
    if (mode === 2 || mode === 4) {
      if (g.state !== 'won' || (mode === 4 && g.bossKills !== 8)) process.exitCode = 1;
    } else if (g.time < 180 || !g.bossKills) process.exitCode = 1;
  }
}
